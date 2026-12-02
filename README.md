# Pas cu pas

A free Romanian learning app for a child who is catching up on reading, numbers and writing. Every instruction is spoken, so the child does not need to read to use it.

Live: https://luisretanah.github.io/pas-cu-pas/

- Static files only (`index.html`, `app.css`, `app.js`, `data.js`, `sw.js`). There is no build step, no framework, no account and no tracking. Progress stays in the browser's `localStorage`, and the adults page can export and import it.
- Speech uses the device's Romanian voice (`speechSynthesis`, `ro-RO`).
- To install: on iPhone or iPad, open it in Safari, then Share, then "Add to Home Screen". Android Chrome offers "Install".
- Font: Andika (SIL Open Font License), a typeface designed for beginning readers.
- `DEMO_EN` in `app.js` turns on the English demo switch.
- Tests: run `python3 -m http.server 8771 --bind 127.0.0.1`, then `python3 tools/e2e.py <out_dir>`. The run must end with `ERRORS: none`.

See `PLAN.md` for the learner, the design choices and the open questions.
