> **Note:** This project is no longer actively developed. The code and releases stay available.

# cv-desk

[![CI](https://github.com/z00mggwp/cv-desk/actions/workflows/ci.yml/badge.svg)](https://github.com/z00mggwp/cv-desk/actions/workflows/ci.yml)

**A CV maker that is still free when you press download.**

**[Open cv-desk →](https://z00mggwp.github.io/cv-desk/)**

You spend an hour filling in a "free" CV builder, press download, and it asks for a card number. cv-desk has no account, no payment and no server.

- Write plain text on the left, see the page on the right
- Save as PDF through your browser's print window: real, selectable text in one column with normal headings, so software that reads CVs has the easiest layout to work with
- Three styles, A4 or Letter, three text sizes
- A checklist for things people miss: no phone number, missing dates, leftover "TODO", points that run too long
- Your CV is a small text file you own. Keep it, edit it, open it again next year
- Everything stays in your browser

## The text format

```
# Your Name
Job title
you@example.com | +1 555 010 0199 | City

## Experience
### Role | Company | 2022 - now
- What you did, with a **number** if you have one
```

## Develop

```sh
npm test
npm run serve   # http://localhost:8122
```

`site/cv.js` turns the text into HTML, `site/app.css` holds the page styles. No dependencies.

## License

MIT
