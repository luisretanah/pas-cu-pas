# Turbo

A free Romanian learning game for a child who is catching up on reading, numbers and writing. Every instruction is spoken, so the child does not need to read to play. Lessons are rides: a car, motorcycle or ATV drives forward between tasks, and every finished ride adds a part to a vehicle the child builds in the garage.

Live: https://luisretanah.github.io/pas-cu-pas/ (the repo keeps its first name).

- Static files only: `index.html`, `app.css`, `data.js`, `art.js`, `core.js`, `levels.js`, `app.js`, `sw.js`. No build step, no framework, no account and no tracking. Progress stays in the browser's `localStorage`; the adults page can export and import it.
- Speech uses the device's Romanian voice (`speechSynthesis`, `ro-RO`). Sound effects are generated in the browser.
- To install: on iPhone or iPad, open it in Safari, then Share, then "Add to Home Screen". Android Chrome offers "Install".
- Font: Andika (SIL Open Font License), a typeface designed for beginning readers. Vehicle drawings are original SVG in `art.js`.
- `DEMO_EN` in `core.js` turns on the English demo switch (screen text only).
- Method and sources: `RESEARCH.md`. Design and levels: `PLAN.md`.
- Tests: run `python3 -m http.server 8771 --bind 127.0.0.1`, then `python3 tools/e2e.py <out_dir>`. It rides every level of every track to the finish and must end with `ERRORS: none`.
