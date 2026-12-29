# wiktorbuczak.eu

Portfolio of Wiktor Buczak: satellite radar projects with pictures, physics and code.

Plain HTML, CSS and JavaScript. The texts live in `projects.js` (projects, English) and `i18n.js` (page texts and translations), the page layout in `template.html`.

After changing any of them, run `node build.mjs`. It writes `index.html`, `pl/index.html`, `de/index.html` a folder for every project in each language, and `sitemap.xml`; do not edit those by hand. Every picture needs a `.jpg` and an `.avif` file. Sounds are synthesised in `sound.js`.
