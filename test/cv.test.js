import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parse, review, toHtml } from '../site/cv.js';

const CV = `# Ayşe Örnek
Nurse
ayse@example.com | +90 555 010 01 99 | example.com/ayse

## Summary
First line
second line.

New paragraph.

## Experience
### Nurse | City Hospital | 2020 - now
- Cared for **20** patients a shift
- Read [my paper](https://example.com/p)

### Intern | Clinic
- Helped
`;

test('reads the text format', () => {
  const cv = parse(CV.replace(/\n/g, '\r\n'));
  assert.equal(cv.name, 'Ayşe Örnek');
  assert.equal(cv.title, 'Nurse');
  assert.deepEqual(cv.contact, ['ayse@example.com', '+90 555 010 01 99', 'example.com/ayse']);
  assert.deepEqual(cv.sections[0].entries[0].blocks, [{ text: 'First line second line.' }, { text: 'New paragraph.' }]);
  assert.deepEqual(cv.sections[1].entries.map((e) => [e.title, e.org, e.dates]), [['Nurse', 'City Hospital', '2020 - now'], ['Intern', 'Clinic', '']]);
  assert.equal(cv.sections[1].entries[0].blocks[0].items.length, 2);
});

test('writes headings, links and lists in reading order', () => {
  const html = toHtml(parse(CV));
  assert.match(html, /<h1>Ayşe Örnek<\/h1>/);
  assert.match(html, /<a href="mailto:ayse@example\.com">/);
  assert.match(html, /<a href="https:\/\/example\.com\/ayse">example\.com\/ayse<\/a>/);
  assert.match(html, /<strong>20<\/strong>/);
  assert.match(html, /<a href="https:\/\/example\.com\/p">my paper<\/a>/);
  assert.ok(html.indexOf('Summary') < html.indexOf('Experience'));
});

test('text can never become markup', () => {
  const html = toHtml(parse('# <img src=x onerror=alert(1)>\nx\n## <script>\n### "a" | <b>\n- [x](javascript:alert(1))\n- <i>hi</i>'));
  assert.ok(!/<(img|script|b|i)[ >]/.test(html));
  assert.ok(!html.includes('href="javascript'));
});

test('finds real problems only', () => {
  assert.deepEqual(review(parse(CV)), ['No dates on "Intern".']);
  const tips = review(parse(`## Work\n### A | B | 2020\n- ${'word '.repeat(50)}\n- TODO add more`)).join(' ');
  for (const part of ['your name', 'no email', 'no phone', 'longer than 45', 'Unfinished']) assert.match(tips, new RegExp(part));
  assert.doesNotThrow(() => toHtml(parse('')));
});
