# Turbo (repo: pas-cu-pas): plan

## The learner
A 9-year-old Romanian-speaking boy, behind in reading, writing and arithmetic, with attention and retention difficulties. He basically cannot read yet: when he reads a word he forgets the first syllable by the time he reaches the last one, and he does not know what word he has just read. He loves real cars, especially old BMWs and fast cars, and collects model cars. (Name, device and who sits with him are still unknown; see open questions.)

## Version history
- **1.0 (2026-12-03):** "Pas cu pas", a calm lesson app with stickers. Feedback: not fun or visual enough, and not built on the methods used for children with learning difficulties.
- **2.0 (2026-12-03):** rebuilt as **Turbo**, a racing game, on the research in `RESEARCH.md`. The repo and URL keep the old name.
- **3.0 (2026-12-03):** Luis: far too childish for a 9-year-old; he wants real cars, realistic 3D "like a videogame". Rebuilt as a dark 3D garage with a real car model, a collection of real classic cars instead of cartoon vehicles and paint, the workshop (Atelierul, Luis's idea: learn to read and write by learning the parts of a car and how it is assembled), and a recorded neural voice instead of the device voice.

## What the app is
A game that teaches. Everything is spoken in Romanian, so he never has to read an instruction.
- **The garage (home):** a 3D Ferrari 458 he can spin with a finger, an engine button that revs it and drives it, paint swatches (the voice names each colour), the workshop card, the three tracks and his collection of real cars.
- **Three tracks:** Citim (reading), Socotim (numbers), Scriem (writing). A ride is about six tasks. The 3D car sits in a side-view strip at the top and drives only between tasks, never while he is thinking.
- **Atelierul (the workshop):** the car stands on a lift as a blue blueprint. Every right answer installs one real part (șasiu, roți, scaune, volan, caroserie, geamuri, faruri, stopuri, ștergătoare), bottom to top, with an impact-wrench sound. The tasks grow with his levels: find the part by its picture; from reading level 2 its first letter; from level 4 read its name on the syllable road; from writing level 3 load its syllables into crates; every other task "Ce montăm acum?" asks which part goes next (the rule: bottom, wheels, inside, body, glass, lights, wipers). Nine parts make a finished car.
- **The collection:** every three rides (or one finished workshop car) add a real classic to his shelf: Dacia 1300, BMW 2002 Turbo, BMW M3 E30, ARO 240, Audi Quattro, Lamborghini Countach, VW Golf GTI, Porsche 911, Mini Cooper, BMW M1, Mercedes 300 SL, Ferrari F40. The voice reads each card: name, year, horsepower.
- **Breaks:** a short movement break in his world (pilot and mechanic training) after each ride.

## How the method shows up in the app (RESEARCH.md)
- **His exact problem, forgetting the first syllable:** the syllable road. A word is read piece by piece and what he has already read stays lit and grows on screen: ma, then mași, then mașină (cumulative blending, Gonzalez-Frey and Ehri 2021). The voice reads with him at first and steps back once he has the word twice in a row.
- **Not knowing what he read:** every word and sentence ends with "Ce ai citit?" and a choice of pictures. The wrong pictures start with the same letter, so he cannot guess from the first sound.
- **Order of teaching:** sounds that can be stretched (m, n, r, s, l, v, f, ș, z) and their syllables before stop sounds (c, t, p, d, b, g). Syllables are taught as whole units. Letter names ("che", "ghe") are used only on letter cards, never while blending.
- **Repetition:** a new letter or word comes up three times in its first ride, each time with less help. Leitner review over days (0, 1, 2, 4, 7, 14). A missed task comes back later in the same ride.
- **Success rate:** at most one or two new things per ride. Up a level at 80% right on the first try; quietly one level back below 60%, without telling him.
- **Numbers:** a numbered road he drives along like a board game (Siegler and Ramani 2008), counting on from the bigger number; parking lots of ten for making ten and crossing ten; wheels for the times tables. No time pressure.
- **Writing:** syllable clapping first, tracing, then loading syllable crates, then sound boxes where the voice says each syllable and he places its letters.
- **Attention:** one task per screen, every instruction spoken and repeatable, a repeat after 25 seconds of no taps, no timers, lives, rivals or leaderboards, no animation or sound during a question. Rewards are predictable and part of the game (parts, cars), not random prizes.
- **Not included on purpose:** working-memory training games (no transfer to reading or math, Melby-Lervåg and Hulme 2013).

## Levels
- Citire: 1 first letters (a m u n e i r o), 2 first syllables (m n r), 3 new letters, 4 their syllables, 5 first words (stretchable sounds only), 6 the last letters, 7 all syllables, 8 words, 9 long words, 10 ce ci che chi ge gi ghe ghi, 11 sentences.
- Numere: 1 how many (dice patterns and counting), 2 the number road 0 to 10, 3 making 10, 4 adding to 10, 5 taking away to 10, 6 numbers to 20, 7 crossing 10, 8 numbers to 100, 9 sums to 100, 10 times tables 2, 4, 10, 5, 3, 11 times tables 6 to 9.
- Scriere: 1 clap the syllables, 2 capital letters, 3 small letters, 4 load the syllables, 5 sound boxes, 6 sentences.

## The voice
Every phrase the app can say is recorded ahead of time with Azure's Romanian neural voice ro-RO-EmilNeural and shipped as small AAC clips in `voice/` (index: `voice/index.json`, phrase hash to file). Sentences built from pieces ("Am montat" plus the part) are played as fixed recorded pieces in a row. A phrase without a clip falls back to the device voice. The Azure resource is a free F0 tier on the Stiftung subscription (resource group rg-personal-voice, region Germany West Central); the key lives only on Luis's Mac in `~/.config/azure-speech/`.
- After any change to the spoken text: `python3 tools/harvest.py` (collects every phrase from the task makers), then `python3 tools/make_voice.py` (records only the new ones, deletes clips nobody uses). The e2e walk lists any phrase that has no clip ("NO CLIP").
- Another voice: `python3 tools/make_voice.py --voice ro-RO-AlinaNeural` after deleting `voice/`.

## Pictures
Every word picture, counting object and vehicle is a real photo (Luis, 2026-12-03: "redraw them as realistic pictures"): the lead image of each word's Wikipedia article, cut out on the Mac with Vision's subject lifting, or for landscapes (cloud, sea, rain, road, tree, eye, bedroom, sunset) a rounded photo tile. 93 pictures, about 1.1 MB, in `pics/`, mapped from the old emoji in `pics.js`, so data.js keeps its emoji as keys and any emoji without a photo still shows. Licenses are CC BY, CC BY-SA, public domain or CC0 (Luis approved attribution licenses with credits); credits in `pics/credits.html`, linked from the home footer. Pipeline and how to add a picture: `tools/pics/README.md`. The tracing vehicle is now the motorcycle photo, so its lines say "motocicleta" instead of "ATV-ul".

## Demo English
`DEMO_EN` in `core.js` adds an RO/EN switch for adults reviewing the demo. English changes only the screen text; the voice always speaks Romanian. Set it to `false` to remove English.

## Files
`data.js` letters, words, sentences, parts, cars, paints, breaks. `art.js` part icons, car silhouettes and the fallback drawings. `core.js` state, voice clips, sounds, the 3D bridge. `garage3d.js` the 3D scene (three.js). `levels.js` the levels and task makers, including the workshop. `app.js` screens and game flow. `tools/e2e.py` the test walk, `tools/harvest.py` and `tools/make_voice.py` the voice, `tools/make_icons.py` the icons.

## Romanian review
1.0: c is named "che", i is taught with inimă, number agreement fixed, tracing says "mare"/"mică", confusable pictures never side by side. q, w and y are left out on purpose. 3.0: parts, plurals, syllable splits, the "de" rule with horsepower and the workshop lines checked by a native-level review; two lines polished ("stau mult pe vine", the wipers added to the order rule).

## Open questions
1. Which device: Android tablet, iPad or phone? The 3D garage needs WebGL (any recent device); without it the app shows drawn cars.
2. Where does he really stand? The adults page (hold the button for one second) sets the starting level per track.
3. Does his school use cursive? Tracing uses print letters.
4. Who sits with him? For the first rides an adult beside him helps.

## Next steps
- A trial with him, then tune: speech speed, starting levels, how fast the voice steps back.
- More 3D models (a BMW) once a free, licensed model is found.
- Listening stories (listen, then answer with a picture) once words are steady.
