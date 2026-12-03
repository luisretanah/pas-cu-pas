# Word pictures

Real photos for the word pictures: each Wikipedia article's lead image (Wikimedia Commons), cut out on the Mac with Vision's subject lifting (`lift.swift`, the same request Photos uses for "lift subject") or, for landscapes, cropped into a rounded tile. `lead.json` holds the chosen file, author and license per word; `final.py` writes `pics/*.webp`, `pics.js` (emoji to file) and `pics/credits.html`. GFDL images are skipped (they need the full license text).

Run in a scratch folder, not in the repo (originals are downloaded there):
1. `python3 words.py` lists the words that need a picture (from data.js).
2. `python3 wiki.py` finds each article's lead image and license; `round2.py` swaps articles for words whose picture is wrong (edit its R2 table; 1 = landscape tile).
3. `swiftc -O lift.swift -o lift`, then `python3 process.py` downloads, cuts out and draws contact sheets; `python3 review.py out.png word,word` compares original and cut-out.
4. `python3 final.py` builds the app files. Then run the e2e walk and the WebKit check.

Collector cars, car parts and single replaced word pictures (`pics/cars/<id>.webp`, `pics/parts/<id>.webp`, `pics/<word>.webp`) are listed in `extra.json`: Commons file, author, license, download address and the cut-out options (crop, trim, rotate, ellipse or poly outline, holes, mirrored).
`python3 -I extra.py [id ...]` (in the scratch folder, with the compiled `lift` beside it) downloads, cuts out and writes them; `--sheet out.png` draws a contact sheet to look at, `--credits` puts their rows into `pics/credits.html`.
`python3 tools/pics/thumbs.py` then writes the small shelf picture of every car into `pics/cars/s/`. A car photo must show exactly the named model, with no people in or around it.
`final.py` reads `extra.json` too, so a rebuild keeps those credit rows and leaves a replaced word picture (set `words`) alone. Wikimedia throttles original files hard: the `src` in `extra.json` is a standard thumbnail size (960, 1280 or 1920 px) wherever the photo is wider than one.
