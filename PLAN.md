# Turbo (repo: pas-cu-pas): plan

## The learner
A 9-year-old Romanian-speaking boy, behind in reading, writing and arithmetic, with attention and retention difficulties. He basically cannot read yet: when he reads a word he forgets the first syllable by the time he reaches the last one, and he does not know what word he has just read. He loves real cars, especially old BMWs and fast cars, and collects model cars. (Name, device and who sits with him are still unknown; see open questions.)

## Version history
- **1.0 (2026-12-03):** "Pas cu pas", a calm lesson app with stickers. Feedback: not fun or visual enough, and not built on the methods used for children with learning difficulties.
- **2.0 (2026-12-03):** rebuilt as **Turbo**, a racing game, on the research in `RESEARCH.md`. The repo and URL keep the old name.
- **3.0 (2026-12-03):** Luis: far too childish for a 9-year-old; he wants real cars, realistic 3D "like a videogame". Rebuilt as a dark 3D garage with a real car model, a collection of real classic cars instead of cartoon vehicles and paint, the workshop (Atelierul, Luis's idea: learn to read and write by learning the parts of a car and how it is assembled), and a recorded neural voice instead of the device voice.
- **4.0 (2026-12-03):** a review from the boy's side found the garage silent and unreadable for him, the collection hidden at the bottom as flat drawings, and feedback banners covering the task. Luis: the workshop was "a fail" (icons, parts, intuitiveness), the sounds were bad, and, the decisive point, he must make the effort to read and write; if everything is spoken he listens and skips the text. Reading and writing come first, then numbers. Rebuilt: one Start button, a photo showroom, a workshop of eighteen real parts in six stations with a procedural chassis, engine and running gear in 3D, recorded sounds, and the read-first rules below.
- **5.0 (2026-12-03):** Luis: he should start with a small selection of cars, not one, and the collection needs more and cooler cars (BMW, Audi, Mercedes, Porsche, street classics that enthusiasts love); then a full review. See "Version 5.0" below.
- **5.1 (2026-12-03):** sound effects off by default.
- **6.0 (2026-12-03):** the garage is a place (pit box), his cars switch with arrows, a swipe or the row under the bay; the ride drives past the same wall.

## What the app is
A game that teaches, and that makes him read. The voice is help and confirmation, not a way around the text (see "He reads first").
- **The garage (home):** the 3D Ferrari 458 on a lit turntable (a tap starts the engine, a drag turns it), paint swatches, one red **Start** button, four tiles (Citim, Scriem, Atelierul, Socotim) and the showroom card. On the first touch the voice says where to press. Start picks the ride in a fixed rotation: reading, writing, workshop, reading, writing, numbers.
- **Three tracks:** Citim (reading), Scriem (writing), Socotim (numbers). A ride is about six tasks and opens with one he already knows (a warm-up). The 3D car sits in a side-view strip at the top and drives only between tasks. A piece of the lap turns gold when he solved the task alone on the first try; a ride of only gold pieces is a "Cursă perfectă".
- **Atelierul (the workshop):** the car stands on a lift as a blue blueprint and is built the way a real car is, in six stations: 1 the frame (șasiu, suspensie, frână, roată), 2 the power (motor, cutie, eșapament), 3 what the engine needs (radiator, rezervor, baterie), 4 the inside (bord, volan, scaun), 5 the body (caroserie, geam, ștergător), 6 the lights (far, stop). One session is one station. Every new part first gets a card: a real photo, its name in syllables for him to read, then the voice says the name and what the part does. A task then puts it on the 3D car (the camera turns to where it goes, with a real impact-wrench sound); the session ends with one or two "what does it do?" questions. The tasks grow with his levels: by ear only before he knows syllables, then first letter, first syllable, reading the name to find the part, choosing the written name, the syllable road, and writing it in crates. When the last light is on, the car comes down from the lift, the engine starts and it drives off. The chassis, suspension, engine, gearbox, exhaust, radiators, tank and battery are built in code (`garage3d.js`), because the Ferrari model has no such parts.
- **The showroom (Colecția mea):** fourteen real cars as cut-out photos. His cars are in colour; a tap shows one large and the voice reads name, year and horsepower. Cars still to win are dark outlines of the real photo. Every ride uncovers a third of the next car (BMW 2002 Turbo first, then Dacia 1300, BMW M3 E30, Golf GTI, Audi Quattro, BMW 3.0 CSL, ARO 240, Porsche 911, Mini, Countach, BMW M1, 300 SL, F40).
- **Breaks:** a short movement break in his world (pilot and mechanic training) after each ride.

## He reads first (Luis, 2026-12-03)
The earlier versions spoke everything, so he could play by listening. Now the text is the task and the voice comes second:
- The voice never reads a word, a part name or a sentence before he has answered. It says it after, as confirmation.
- Help is there when he asks: a tap on a syllable, a word or the readout says it. A task solved with help, or on a second try, counts as not yet known and comes back sooner; alone and first try earns the gold piece.
- Listening tasks stay spoken, because the voice is the task there: find the letter you hear, clap the syllables, dictation.
- An instruction is spoken only the first three times he meets it (`firstTimes` in `app.js`, counted per instruction in `capSeen`). After that he reads it, at every level, and the speaker button says it if he is stuck. A silent task is repeated by voice after 15 seconds without a tap. Numbers keep the spoken instruction at the early levels.
- Tightened the same day (4.1), after Luis said he will take the listening route because he is ashamed of reading: the workshop has no "listen and pick the photo" task any more, at any level. He reads the part's name (in coloured syllables, a tap on a syllable is the help) and picks the photo. A new part's card is silent until he presses "Am citit"; then the voice confirms the name and says what the part does. "What goes on next?" is answered with written names once he reads words, and "what does it do?" is a written question once he reads sentences. The missing-syllable task shows the picture and no longer says the word. Letter and syllable levels ask the reading way round three times out of four.
- `tools/e2e.py` fails if any workshop task is a listening task answered with photos, so this cannot come back unnoticed.
- The crates no longer say a syllable when he picks it up: he reads the crates.
- Reading and writing get four of every six rides from the Start button; numbers and the workshop one each, and the workshop is itself reading and writing.

## The app is quiet (Luis, 2026-12-03, version 4.2)
"An app talking out loud all the time will be annoying to people. It can't be the solution." So silence is the default (`quiet()` in `core.js`, `S.talk !== 'auto'`):
- Nothing is said unasked: no greeting, no instruction, no praise, no confirmation, no nudge. All of it is on screen as text, and the screens keep their rhythm in silence.
- The voice plays only on his tap (`asked()`): the speaker button, a syllable, a word, the readout, a car in the showroom. One short clip per tap.
- Listening tasks (dictation, find the letter you hear) show a pulsing speaker; he taps it to hear the word once.
- A new part's card has no "Am citit" step in quiet mode: the name is there to read and the speaker is the help.
- The adults page has the switch "Când vorbește": "Doar la atingere" (default) or "Singură" (the old behaviour, for use with headphones or alone).
- Sound effects (engine, tools, bells) are off by default too since 5.1 (Luis, 2026-12-03: "Yes, off"); the adults page turns them on (`S.mute`, `S.muteSet` once an adult has chosen). The one exception is the clap he asks for with "Bate cu mine", which is the lesson itself.
- `tools/e2e.py` walks the app with the voice on (to check every clip) and then asserts that quiet mode says nothing unasked and that the speaker still works.

## Version 5.0: his garage, his level (2026-12-03)
**The collection.** 66 real cars on shelves by make and country (`CAR_GROUPS` in `data.js`): BMW 11, Porsche 8, Mercedes-Benz 6, Audi 6, Volkswagen 2, Italy 12, Japan 5, America 5, England 5, France 4, Romania 2.
- He starts with four (`STARTERS`: Ferrari 458, BMW 2002 Turbo, Golf GTI, Dacia 1300) and the first ride already wins a fifth (`carRides` starts one ride short).
- In the showroom the cars still to win are their real photo in the dark, not a grey shape. A tap shows any car large at the top (the top stays in place while he scrolls); on a car he does not have, "Pe aceasta o vreau" makes it the car he rides for next (`S.want`). The rides already done count for it.
- A car goes in only with a clean photo of exactly that model, a usable license, and no people in it. Dropped for that reason: BMW Isetta (every clean photo had people in it; the Iso Isetta, the Italian original, is in instead) and the newer 911 GT3 RS (the 2003 one is in).
- The shelves load small pictures (`pics/cars/s/`, made by `tools/pics/thumbs.py`), the large one only for the car on show. `tools/e2e.py` starts with a check that `CARS`, the offline list in `sw.js`, both picture folders and the credits list agree.
- Two names carry a `say` field for the voice (Evo II, R/T).

**The first ride finds his level.** A boy who knows his letters should not start at "A a". The first ride on each track asks two tasks from each of the next four levels (`probeRound` in `app.js`), without saying so. A miss or a tap on help sets his level there and the ride goes on as a normal ride; if he answers everything alone the level moves up and the next ride keeps looking. Letter tracing is skipped for a boy who reads syllables (`skipIf`). The adults page still sets the level by hand.

**What the review of 77 screenshots of a first session changed.**
- Practice levels (counting, clapping syllables, short dictation) no longer repeat the same two items six times: `rep` on a level says how often a new item returns in the ride (1 = six different items).
- Counting pictures fill the stage when there are few, and each tapped object shows its number.
- "Atinge numărul" and "Bate cu mine" gave no cue in quiet mode; the first is now a listening task with the pulsing speaker, the second speaks because he tapped it.
- Letter plates were cut off at the right edge; the home collection card overlapped its own text; the workshop end screen pushed its buttons below the screen (they now stay at the bottom).
- The adults page said things that were no longer true.

## Version 6.0: the pit box (2026-12-03)
Luis on 5.1: "it's very plain and basic black bg, just grey blocks and some buttons. the car can't be changed simply with arrows or something? ... you have to scroll to the bottom to see your garage ... i still don't see the 3D version rotatable of the other models ... a temu version of a cool app."

- **One idea carries the look:** the garage is a lit room. A painted concrete wall with the car's short name on it as high as a person (`TAGS` in app.js: 458, 2002, GTI, 1300), one light strip, the three Turbo stripes along the wall, and a floor that mirrors all of it (`Reflector` under a coat of dark paint). The lettering is on its own sheet (layer 1), so the floor mirrors the wall and the light but not the letters. Built in garage3d.js, section "the pit box".
- **The camera stays, the car turns.** In the garage a sideways drag turns the 3D car (it also turns slowly by itself, not with reduced motion); a tap starts the engine and it turns side on, wheels spinning.
- **His car (`S.car`)** stands in the bay and rides with him. Arrows on the stage, a swipe on a photo car, or a tap in the row under the bay bring another of his cars (`setCar` in garage3d.js: one rolls out, the next rolls in). The car he just won is put in the bay. In the showroom, "Pe aceasta o conduc" puts one of his cars in the bay.
- **Cars without a 3D model stand in the bay as their photo** (a plane that faces the camera, with its mirror image in the floor and a soft shadow). They cannot turn and cannot be painted, so the paint chips show only for the Ferrari. `HAS3D` (app.js) and `MODELS` (garage3d.js) list the cars with a model: adding a model means a row in both and a loader for it.
- **His garage is on the home screen:** the row under the bay shows his cars, then the next car to win with its three pips, and "Toate" opens the showroom. Nothing to scroll for.
- **The ride** uses the same wall and floor; with the Ferrari the wall and its lights run past the car. A photo car stays in place and trembles when the engine is on (its wheels cannot spin).
- **The rest of the look:** the page has light from above and a fine grain instead of flat black; Start is a slanted red slab; the four tracks are tiles in their own colour; panels catch light at the top edge.
- **Still open:** rotatable 3D for the other cars needs models. Free ones exist on Sketchfab for most of the hero cars (search results kept out of the repo); downloading needs Luis's sign-in and his decision on licenses. The workshop still stands on its turntable in the dark.

## How the method shows up in the app (RESEARCH.md)
- **His exact problem, forgetting the first syllable:** the syllable road. A word is read piece by piece and what he has already read stays lit and grows on screen: ma, then mași, then mașină (cumulative blending, Gonzalez-Frey and Ehri 2021). He reads the pieces himself; the voice says a piece only when he taps it.
- **Not knowing what he read:** every word and sentence ends with "Ce ai citit?" and a choice of pictures. The wrong pictures start with the same letter, so he cannot guess from the first sound.
- **Order of teaching:** sounds that can be stretched (m, n, r, s, l, v, f, ș, z) and their syllables before stop sounds (c, t, p, d, b, g). Syllables are taught as whole units. Letter names ("che", "ghe") are used only on letter cards, never while blending.
- **Repetition:** a new letter or word comes up three times in its first ride, each time with less help. Leitner review over days (0, 1, 2, 4, 7, 14). A missed task comes back later in the same ride.
- **Success rate:** at most one or two new things per ride. Up a level at 80% right on the first try; quietly one level back below 60%, without telling him.
- **Numbers:** a numbered road he drives along like a board game (Siegler and Ramani 2008), counting on from the bigger number; parking lots of ten for making ten and crossing ten; wheels for the times tables. No time pressure.
- **Writing:** syllable clapping first, tracing, then loading syllable crates, then sound boxes where the voice says each syllable and he places its letters.
- **Attention:** one task per screen, feedback shown over the car and never over the task, a repeat after 15 to 25 seconds of no taps, no timers, lives, rivals or leaderboards, no animation or sound during a question. Rewards are predictable and part of the game (parts, cars), not random prizes.
- **Not included on purpose:** working-memory training games (no transfer to reading or math, Melby-Lervåg and Hulme 2013).

## Levels
- Citire: 1 first letters (a m u n e i r o), 2 first syllables (m n r), 3 new letters, 4 their syllables, 5 first words (stretchable sounds only), 6 the last letters, 7 all syllables, 8 words, 9 long words, 10 ce ci che chi ge gi ghe ghi, 11 sentences.
- Numere: 1 how many (dice patterns and counting), 2 the number road 0 to 10, 3 making 10, 4 adding to 10, 5 taking away to 10, 6 numbers to 20, 7 crossing 10, 8 numbers to 100, 9 sums to 100, 10 times tables 2, 4, 10, 5, 3, 11 times tables 6 to 9.
- Scriere: 1 clap the syllables, 2 capital letters, 3 small letters, 4 load the syllables, 5 sound boxes, 6 sentences.

## The voice
Every phrase the app can say is recorded ahead of time with Azure's Romanian neural voice ro-RO-EmilNeural and shipped as small AAC clips in `voice/` (index: `voice/index.json`, phrase hash to file). Sentences built from pieces ("Am montat" plus the part) are played as fixed recorded pieces in a row. A phrase without a clip falls back to the device voice. The Azure resource is a free F0 tier on the Stiftung subscription (resource group rg-personal-voice, region Germany West Central); the key lives only on Luis's Mac in `~/.config/azure-speech/`.
- After any change to the spoken text: `python3 tools/harvest.py` (collects every phrase from the task makers), then `python3 tools/make_voice.py` (records only the new ones, deletes clips nobody uses). The e2e walk lists any phrase that has no clip ("NO CLIP").
- Another voice: `python3 tools/make_voice.py --voice ro-RO-AlinaNeural` after deleting `voice/`.

## Sounds
Engine start, rev, pull-away, ratchet, air tool (wheels only), clunk, lift air and horn are real recordings in `sfx/` (sources and licenses in `sfx/credits.html`, list in `tools/sfx.json`, built with `tools/make_sfx.py`). `core.js` plays them through Web Audio and falls back to the old synthesized sounds while a clip is loading or missing. The answer chimes stay synthesized (a soft two-note bell). `idle.m4a` (a loop, `loopStart` 0.1 and `loopEnd` 1.9 in `tools/sfx.json`) is in the folder but not played yet. Nobody has listened to the clips: they were chosen by title, description and measurement, so the first thing to do after a release is to hear them on the phone. Alternates per clip are listed in `tools/sfx.json`.

## Pictures
Every word picture, counting object and vehicle is a real photo (Luis, 2026-12-03: "redraw them as realistic pictures"): the lead image of each word's Wikipedia article, cut out on the Mac with Vision's subject lifting, or for landscapes (cloud, sea, rain, road, tree, eye, bedroom, sunset) a rounded photo tile. 93 pictures, about 1.1 MB, in `pics/`, mapped from the old emoji in `pics.js`, so data.js keeps its emoji as keys and any emoji without a photo still shows. Licenses are CC BY, CC BY-SA, public domain or CC0 (Luis approved attribution licenses with credits); credits in `pics/credits.html`, linked from the home footer. Pipeline and how to add a picture: `tools/pics/README.md`. Version 4 adds the fourteen showroom cars (`pics/cars/<id>.webp`) and the eighteen workshop parts (`pics/parts/<id>.webp`), same sources and licenses, listed in `tools/pics/extra.json`. The tracing vehicle is now the motorcycle photo, so its lines say "motocicleta" instead of "ATV-ul".

## Demo English
`DEMO_EN` in `core.js` adds an RO/EN switch for adults reviewing the demo. English changes only the screen text; the voice always speaks Romanian. Set it to `false` to remove English.

## Files
`data.js` letters, words, sentences, stations, parts, cars, paints, breaks. `art.js` line icons and the fallback drawings. `core.js` state, voice clips, sounds, the 3D bridge. `garage3d.js` the 3D scene (three.js). `levels.js` the levels and task makers, including the workshop. `app.js` screens and game flow. `tools/e2e.py` the test walk, `tools/harvest.py` and `tools/make_voice.py` the voice, `tools/make_icons.py` the icons.

## Romanian review
1.0: c is named "che", i is taught with inimă, number agreement fixed, tracing says "mare"/"mică", confusable pictures never side by side. q, w and y are left out on purpose. 3.0: parts, plurals, syllable splits, the "de" rule with horsepower and the workshop lines checked by a native-level review; two lines polished ("stau mult pe vine", the wipers added to the order rule).

## Open questions
1. Which device: Android tablet, iPad or phone? The 3D garage needs WebGL (any recent device); without it the app shows drawn cars.
2. Where does he really stand? Since 5.0 the first ride on each track finds it; the adults page (hold the button for one second) can still set it per track.
3. Does his school use cursive? Tracing uses print letters.
4. Who sits with him? For the first rides an adult beside him helps.

## Next steps
- A trial with him, then tune: speech speed, starting levels, how fast the voice steps back.
- More 3D models (a BMW) once a free, licensed model is found; until then the other cars are photos.
- Speaking practice (he reads aloud, an adult taps right or wrong) if the adult beside him wants it; the app cannot hear him, by design.
- Listening stories (listen, then answer with a picture) once words are steady.

## Next: more cars in 3D (started 2026-12-03, waiting for downloads)

Luis agreed to free Sketchfab models, CC BY only. The loader and the fitting tool are in; no model is downloaded yet, because downloading needs Luis signed in to Sketchfab in Chrome.

- **In the app:** `models.js` lists the cars with a model (`window.M3D`), `garage3d.js` fetches `models/<id>.glb` the first time the car is chosen (its photo stands in until then), turns it, spins its wheels, paints it (`S.paints[id]`, each car its own colour), and keeps three models in memory. `sw.js` keeps fetched models in the cache `pas-cu-pas-models`.
- **Fitting tool:** `tools/fit/fit.py inspect <id>` and `build <id>` (settings per car in `tools/fit/cars.json`; raw downloads in `~/Developer/turbo-models/<id>/model.glb`, outside the repo). It writes `models/<id>.glb`, `models.js` and `models/credits.html`. Tested on the Ferrari: 359,000 triangles down to 39,000, 1.6 MB.
- **First set, checked on Sketchfab for license and origin** (author's own work, CC BY): Dacia 1300 (solid3ddd `11ca7a926045419b93af0f87da295c84` or constantin.sagneanu `f2ff7b13806f49ffbc62ce237ed26fe0`), BMW M3 E30 (TinoD2 `ac3c7013434e403e8faff87948caf422`), Beetle (aleksey.matveenko `f03e5ba5e81b4562958645fe27565f3a`), Mustang (kristian123 `05f2a294087541ab82f681136d134344` or David_Holiday `7e93cc22b96a4788897a513374ef4486`), Audi Quattro (RDoman `b9ccdd8ddc154ee99ab153794042fd07`), Mazda RX-7 (Lexyc16 `d35ff630df614771b82e7b2f59035b1e`), Mini (ivan-wsk `0b032262d5a34360ae55390eb23b36f7`), Lancia Delta (begemot.988888 `85614131e0dc4613a948472aaa935fc7`), Skyline R34 (Lexyc16 `ff8fb2251dfa4bb9979e7022c5a6666c`), Countach (sinnik `525b7214f99247758f6532e4e8f79605`).
- **Second set:** 300 SL (Lexyc16 `505241c829c540a4921533000736904e`), NSX (Lexyc16 `1cc15628a00a4739a6b6c01128927c8d`), 911 Turbo 930 (lionsharp `8568d9d14a994b9cae59499f0dbed21e`), Fiat 500 (freeReef `0d1548037b7641f2b8fb32da8556018e`), 190E Evo (betier `15e5576f4b724f2db357165caed3492b`), M3 E36 (TinoD2 `762b90efd3dc413cb61c3e3c8097b8ac`), Charger (Ilya_1392 `5d0a26841d5145289b72b7198469d872`).
- **Left out on purpose:** uploads that look taken from games or re-uploaded from a non-commercial original (supercarmodels, ddiaz-design, tangwang920, huntrixhalo, heynic). That leaves no clean model yet for the BMW 2002, the Golf GTI and the F40.
