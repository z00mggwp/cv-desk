import { parse, review, toHtml } from './cv.js';

const $ = (id) => document.getElementById(id);
const KEY = 'cv-desk';
const SAMPLE = `# Alex Example
Warehouse Team Lead
alex@example.com | +1 555 010 0199 | Springfield

## Summary
Team lead with six years in busy warehouses. Known for calm shifts, clear handovers and stock counts that match.

## Experience
### Team Lead | Example Logistics | 2022 - now
- Lead a team of **12** on the evening shift
- Cut picking errors by a third with a two-person check on mixed pallets
- Train every new starter and keep the training notes up to date

### Warehouse Operative | Sample Foods | 2019 - 2022
- Picked and packed chilled orders to a two-hour deadline
- Forklift certified since 2020

## Education
### Logistics Certificate | Springfield College | 2019

## Skills
Stock systems, forklift, first aid, English, Spanish
`;

let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(KEY) || '{}');
} catch {}
$('text').value = saved.text ?? SAMPLE;
if (saved.look) $('look').value = saved.look;
if (saved.paper) $('paper').value = saved.paper;
if (saved.size) $('size').value = saved.size;

const pageRule = document.head.appendChild(document.createElement('style'));

function render() {
  const cv = parse($('text').value);
  $('page').innerHTML = toHtml(cv);
  $('page').className = `page ${$('look').value} ${$('paper').value}`;
  $('page').style.setProperty('--size', `${$('size').value}pt`);
  pageRule.textContent = `@page { size: ${$('paper').value === 'a4' ? 'A4' : 'letter'}; margin: 15mm; }`;
  document.title = cv.name ? `${cv.name} CV` : 'cv-desk'; // browsers use this as the PDF file name
  const tips = review(cv);
  $('tips').replaceChildren(...(tips.length ? tips : ['No problems found.']).map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  try {
    localStorage.setItem(KEY, JSON.stringify({ text: $('text').value, look: $('look').value, paper: $('paper').value, size: $('size').value }));
  } catch {}
}

// Shrink the preview to the space available. Printing ignores this (see app.css).
const fit = () => {
  const main = document.querySelector('main');
  const room = main.clientWidth - 48;
  $('page').style.zoom = 1;
  $('page').style.zoom = innerWidth > 900 ? Math.min(1, room / $('page').offsetWidth) : 1;
};
addEventListener('resize', fit);
document.querySelector('.edit').addEventListener('input', () => {
  render();
  fit();
});
$('print').onclick = () => print();
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([$('text').value], { type: 'text/markdown' }));
  a.download = 'cv.md';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('open').onchange = async (e) => {
  const f = e.target.files[0];
  if (f) $('text').value = await f.text();
  e.target.value = '';
  render();
};
render();
fit();
