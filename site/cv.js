// CV text format -> structure -> HTML. No DOM, so it runs in Node too.

const HEADS = /^(#{1,3})\s+(.+)$/;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * The format is plain text you can keep anywhere:
 *   # Name            (first line, then a line with your job title and contact lines)
 *   ## Section
 *   ### Role | Company | Dates
 *   - bullet
 */
export function parse(text) {
  const cv = { name: '', title: '', contact: [], sections: [] };
  let section = null;
  let entry = null;
  let para = null;
  const into = () => {
    if (!entry) section.entries.push((entry = { title: '', org: '', dates: '', blocks: [] }));
    return entry.blocks;
  };
  for (const raw of String(text).replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) {
      para = null;
      continue;
    }
    const h = HEADS.exec(line);
    if (h) {
      para = null;
      if (h[1] === '#') cv.name = h[2].trim();
      else if (h[1] === '##') {
        cv.sections.push((section = { title: h[2].trim(), entries: [] }));
        entry = null;
      } else {
        if (!section) cv.sections.push((section = { title: 'Experience', entries: [] }));
        const [title = '', org = '', dates = ''] = h[2].split('|').map((s) => s.trim());
        section.entries.push((entry = { title, org, dates, blocks: [] }));
      }
      continue;
    }
    if (!section) {
      if (!cv.title && !/[@:/]|\d{5}/.test(line)) cv.title = line;
      else cv.contact.push(...line.split('|').map((s) => s.trim()).filter(Boolean));
      continue;
    }
    const li = /^[-*•]\s+(.+)$/.exec(line);
    const blocks = into();
    if (li) {
      para = null;
      const last = blocks[blocks.length - 1];
      if (last?.items) last.items.push(li[1]);
      else blocks.push({ items: [li[1]] });
    } else if (para) para.text += ` ${line}`;
    else blocks.push((para = { text: line }));
  }
  return cv;
}

function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>');
}

function contact(s) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return `<a href="mailto:${esc(s)}">${esc(s)}</a>`;
  if (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s)) return `<a href="${esc(/^https?:/.test(s) ? s : `https://${s}`)}">${esc(s.replace(/^https?:\/\//, ''))}</a>`;
  return inline(s);
}

/** Simple semantic HTML in reading order: one column, real headings, real text. */
export function toHtml(cv) {
  const out = [`<header><h1>${esc(cv.name || 'Your name')}</h1>`];
  if (cv.title) out.push(`<p class="title">${inline(cv.title)}</p>`);
  if (cv.contact.length) out.push(`<p class="contact">${cv.contact.map((c) => `<span>${contact(c)}</span>`).join(' ')}</p>`);
  out.push('</header>');
  for (const s of cv.sections) {
    out.push(`<section><h2>${esc(s.title)}</h2>`);
    for (const e of s.entries) {
      out.push('<div class="entry">');
      if (e.title) out.push(`<h3><span>${inline(e.title)}${e.org ? `, <em>${inline(e.org)}</em>` : ''}</span>${e.dates ? ` <time>${esc(e.dates)}</time>` : ''}</h3>`);
      for (const b of e.blocks) out.push(b.items ? `<ul>${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>` : `<p>${inline(b.text)}</p>`);
      out.push('</div>');
    }
    out.push('</section>');
  }
  return out.join('');
}

/** Problems that commonly cost people interviews. Only things that can be checked for certain. */
export function review(cv) {
  const tips = [];
  const all = cv.sections.flatMap((s) => s.entries.flatMap((e) => e.blocks.flatMap((b) => b.items || [b.text])));
  const words = all.join(' ').split(/\s+/).filter(Boolean).length;
  if (!cv.name) tips.push('Add your name on the first line: "# Your Name".');
  if (!cv.contact.some((c) => c.includes('@'))) tips.push('There is no email address.');
  if (!cv.contact.some((c) => c.replace(/\D/g, '').length >= 7)) tips.push('There is no phone number.');
  if (words > 900) tips.push(`It has ${words} words. Most one or two page CVs stay under 900.`);
  const long = all.filter((t) => t.split(/\s+/).length > 45);
  if (long.length) tips.push(`${long.length} point${long.length > 1 ? 's are' : ' is'} longer than 45 words: "${long[0].slice(0, 40)}…"`);
  const undated = cv.sections.filter((s) => s.entries.some((e) => e.dates)).flatMap((s) => s.entries.filter((e) => e.title && !e.dates));
  if (undated.length) tips.push(`No dates on "${undated[0].title}".`);
  const holes = all.concat(cv.name, cv.title).filter((t) => /lorem ipsum|\bTODO\b|\bXX+\b|\[your/i.test(t));
  if (holes.length) tips.push(`Unfinished text: "${holes[0].slice(0, 40)}"`);
  return tips;
}
