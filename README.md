# Turbo

A free Romanian learning game for a child who is catching up on reading, numbers and writing. The child reads first: the voice confirms after the answer and helps only when asked. The home screen is a 3D garage with a real car and one Start button; lessons are rides; the workshop teaches reading and writing through eighteen real parts of a car, installed station by station on a lift; finished rides uncover real classic cars in a photo showroom.

Live: https://luisretanah.github.io/pas-cu-pas/ (the repo keeps its first name).

- Static files only: `index.html`, `app.css`, `data.js`, `art.js`, `core.js`, `levels.js`, `app.js`, `garage3d.js`, `sw.js`, `voice/`, `pics/`, `sfx/`. No build step, no account and no tracking. Progress stays in the browser's `localStorage`; the adults page can export and import it.
- 3D: three.js 0.160 from jsDelivr. Car model: "Ferrari 458 Italia" by vicent091036, loaded from the three.js examples (r160), credited as three.js credits it; three.js names no license for it and the original Sketchfab page is no longer online. For a private family app this is fine; replace the model before any public or paid use. Without WebGL the app shows drawn cars.
- Voice: recorded ahead of time with Azure's Romanian neural voice (ro-RO-EmilNeural) into `voice/` with `tools/harvest.py` and `tools/make_voice.py`; the device voice is the fallback. Sound effects are real recordings in `sfx/` (credits in `sfx/credits.html`), with synthesized sounds as the fallback.
- To install: on iPhone or iPad, open it in Safari, then Share, then "Add to Home Screen". Android Chrome offers "Install".
- Pictures: photos from Wikimedia Commons (Wikipedia lead images), cut out or cropped and resized, each under its original license (CC BY, CC BY-SA, public domain, CC0); credits in `pics/credits.html`, pipeline in `tools/pics/`. The collection has 66 real cars; adding one means a row in `CARS` (`data.js`), its id in `CAR_IDS` (`sw.js`), a photo through `tools/pics/extra.py` and `tools/pics/thumbs.py`; the test refuses a list that does not agree.
- Fonts: Andika (SIL Open Font License), designed for beginning readers, for everything the child reads; Barlow Condensed (OFL) for the game interface.
- `DEMO_EN` in `core.js` turns on the English demo switch (screen text only).
- Method and sources: `RESEARCH.md`. Design, levels and the voice pipeline: `PLAN.md`.
- Tests: run `python3 -m http.server 8771 --bind 127.0.0.1`, then `python3 tools/e2e.py <out_dir>`. It rides every level of every track and the workshop to the finish and must end with `ERRORS: none`; it lists any spoken phrase that has no recorded clip.
