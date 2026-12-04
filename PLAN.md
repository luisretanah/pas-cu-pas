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
- **6.1 (2026-12-04):** ten cars turn in 3D; a played-through panel of 100 imagined children (`tools/panel`) showed where the quiet app left a child without knowing what a task asks and where one tap decided his level, and both were rebuilt. See "Version 6.1" below.
- **7.0 (2026-12-04):** Luis: the app had the pieces but no logic ("what is Start?"). Rebuilt around one loop, his own workshop, with the method taken from the research rather than from his ideas (he asked us to think as a centre for children with learning difficulties would). See "Version 7.0" below.

## Version 7.0: his own workshop (2026-12-04)
One loop, nothing random. A vehicle stands on the lift as an x-ray of itself. Every part is a job, and the job is the work that part takes in a real workshop: reading (engine, radiator, battery, dashboard, lights, chassis plate), numbers (wheels, brakes, suspension, fuel tank, gearbox), writing (seat, steering wheel, body, exhaust, wipers). The one red button names the next part ("Montează roțile"). A job opens with its part (the work card the first two times: photo, name in syllables, what it does; then a task with its name), then about five lesson tasks at his level, then a movement break. The part goes on the 3D vehicle. The last part brings it down off the lift and it drives into his garage; he then picks the next vehicle from two, each a little bigger (`LADDER` in `data.js`: Dacia 1300 with three parts, so he finishes it in his first sitting, up to the Ferrari with ten). Every vehicle mixes all three kinds of work (`tools/e2e.py` checks it).
- Gone: Start and its rotation, the four track tiles, the 56 photo cars won by counting rides, the old Ferrari-only workshop. Practice rides on one track stay reachable as `#/cursa/<track>` (adults and tests); they fit no part.
- His garage (`#/garaj`) holds only what he built, all in 3D, with paint where a model allows it.
- Method, from RESEARCH.md: new items modelled first (teaching cards, the work card), guided, then alone; instructions and number questions can always be heard, so reading never blocks maths; a syllable of a word he reads can be tapped to hear it (help, except the first time he meets the item); after two misses the answer is shown and he taps it himself before going on (model, then he does it), and the task comes back later; listening tasks keep their voice; the app stays quiet unless tapped (the environment rule).
- For the adult or teacher: where he is in the workshop, what he built, and the letter levels list their letters, so a level can be matched to his class.
- First vehicle kept short: its jobs are four tasks and skip the part's own task, so a first sitting can end with the Dacia in his garage.
- Panel of 100 imagined children (tools/panel), 6.1 against 7.0: lost (did not know what was asked in more than four tasks of ten) 16 against 9; finished a vehicle in the first sitting 30 (new measure); second sitting 66, third 51 against 64 in 6.1. Coming back on the third day is the number to watch: the loop has to pull him back to a half-built vehicle.
- Next: smaller vehicles first (pit bike, quad, kart; the models wait for Luis's OK to download); number jobs framed in the workshop (bolts, litres, tyre pressure) instead of loose counting; the number road showing his vehicle; placement still puts many math levels two or more too low (39 of 74 imagined children).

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

**The first ride finds his level.** A boy who knows his letters should not start at "A a". The first ride on each track asks two tasks from each of the next levels (`probeRound` in `app.js`), without saying so. In 5.0 a miss or a tap on help set his level there; 6.1 changed the rules of the search (see "Version 6.1"). The ride goes on as a normal ride; if he answers everything alone the level moves up and the next ride keeps looking. Letter tracing is skipped for a boy who reads syllables (`skipIf`). The adults page still sets the level by hand.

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
- **Still open after 6.0:** rotatable 3D for the other cars (nine came with 6.1, see below). The workshop still stands on its turntable in the dark.

## Version 6.1: ten cars in 3D, and 100 imagined children (2026-12-04)
Luis: "after the download give it a last overall review and see where you can do finetuning and add beauty details", then "imagine 100 children of the target audience played it and gave you their feedback on what works and what doesnt. run the scenarios and apply the improvements."

**Ten cars in 3D.** The Ferrari 458 and nine fitted Sketchfab models (CC BY 4.0, in `models/`, credits in `models/credits.html`): Dacia 1300, BMW M3 E30, Ford Mustang, Audi Quattro, Mazda RX-7, Mini, Lancia Delta Integrale, Nissan Skyline GT-R R34, Lamborghini Countach. Five take paint (Ferrari, M3, RX-7, GT-R, Countach), each its own colour (`S.paints`). The other 56 cars stand in the bay as their photo. See "Cars in 3D" at the end for how a model gets in and which ones could follow.

**The panel (`tools/panel/panel.py`).** Imagined children play the real app in a headless browser, up to three sittings each, and the script writes down what the app did with them. A child is a handful of numbers: how far he reads, counts and writes, how often he taps before he looked, how many misses in a row he bears, how readily he asks the voice, which device he holds, whether the sound is on, who sits next to him. The screens, tasks, level changes and rewards are real; the children are assumptions (written at the top of the file). `PANEL_BASE=<url>` plays another copy of the app, so the same children can be compared on two versions. It is not a study: it answers "what does this app do to a child like that", not "how many children are like that". `tools/panel/walk.py` photographs one first session screen by screen for a design review.

**What the run on 6.0 showed and what 6.1 does about it.** Numbers are 6.0, then 6.1: the same 100 children, seed 7.
- **Listening tasks were answered without listening:** 45% of them, now 6%. The app is quiet and nothing kept a child from tapping an answer first. Now the answers of a listening task wait, dimmed, until the voice has said it once (`listens`, `R.gate`, `openGate`). In the quiet app that is his own tap on the speaker, which calls for it with a ring (`invite`); a tap on a waiting answer points at the speaker (`nudge`) and a second tap plays the voice. With "Singură" the voice opens the answers when it has finished.
- **Teaching cards were driven past:** 40% were listened to, now 68%. On a card he cannot read yet, the wide button is "Ascultă" and the way on is the small one until he has heard it (`listenFirst`).
- **After a miss nothing pointed to help.** The speaker now beats again after a miss, and it says the hint that belongs to the task (in the quiet app nothing else gives it).
- **One careless tap decided his level.** Reading on 6.0: 31 of 81 within one level, 46 two or more too low, 4 two or more too high. On 6.1: 43 of 83 within one level, 33 two or more too low, 7 two or more too high. The search (`probed`): a level is passed with two right answers in a row; two misses end the search; he starts on the level he missed, or one lower when he came to it over a shaky pass (a pass with a miss in it, `S.shaky`). The level is not sure yet (`S.prov`): the first ride on it confirms it with four right of the first six, or takes it back one level. Two right of the first six step back at any time (it used to take ten tasks). That question is asked when a ride ends and again before the next one starts, because a boy who is in over his head does not finish the ride; and a fresh level where his first three tasks all go wrong goes down in the middle of the ride, the rest of the ride coming from the level below (`stepBack`, `easeOff`). A miss is written down at the first wrong tap or the first tap on help, not when the task ends (`noteMiss`): a boy who left after the wrong tap used to leave no trace. Nine right of the last ten make the app look again further up, once per level. A boy who answers everything alone gets a fourth level in the same ride. Numbers: 16 of 37 within one level, 19 two or more too low, 2 two or more too high on 6.0, 34 of 58 within one level, 22 two or more too low, 2 two or more too high on 6.1. Writing: 46 of 77 within one level, 31 two or more too low, 0 two or more too high on 6.0, 55 of 77 within one level, 19 two or more too low, 3 two or more too high on 6.1.
- **Tried and taken out again:** not counting a miss the first time he meets a kind of task. Nearly every level brings a new kind of task, so it forgave one miss per level, let guesses through, and did not help the children it was meant for.
- **Numbers came too late:** the Start button now brings them fourth, not sixth (most sittings end before a sixth ride).
- **A ride he left was lost:** it now goes on where it stopped, the same day (`S.half`); the lap bar shows the part already driven.
- **A reader sat on letter tracing:** a boy who has become a reader leaves it and the ride looks for his level after it (`leaveTracing`).
- **For the adult:** the adults page shows rides today and in the last seven days, and what he keeps missing (`S.days`).
- **Details:** the car's name is one line in the bay on a narrow phone (`fitName`); the letter to trace is larger on a tablet; the buttons at the foot stay on screen and get a floor behind them only when the page is taller than the screen (`footFade`, `.over`); the ring around the speaker stays clear of the caption.
- **A design review of screenshots at four screen sizes** (phone 390 and 360 wide, tablet 1024, laptop 1280; `tools/panel/walk.py` takes them) found six defects, all fixed: the letter to trace was nearly invisible and the motorcycle only showed at the first touch (the letter now has a bright edge and the motorcycle waits at its start); the numbers on the number road stand too close on a phone for a tap to count at once, so a tap now chooses a number and the button "Aici" answers; his cars under the bay are whole tiles, three at a time, never a sliced one; the light strip of the pit box hangs above the picture and no longer runs through the lettering; the ride view sits further back so a tall car's roof stays under the lap bar on a small phone. Also: syllables take turns in color again, a picture alone on the stage is larger, the start lights hang in a gantry, the car he wins stands in a lit box, the end screen no longer repeats the track name.

**The two runs side by side.** Knew what the task asked: 70% of all tasks in the first sitting, now 87%. Right alone at the first try (the middle child): 67%, now 76%. Children who did not know what was asked in more than four tasks of ten: 34, now 16. Gave up after misses in a row in the first sitting: 13, now 10. Came back for a third sitting: 56, now 64. Rides in all: 446, now 495. Finished the first ride: 88, now 89.

**Still open after 6.1.**
- **A phone with the sound off:** 13 of the 16 children who stayed lost. A web page cannot read the volume; an adult has to check it once.
- **A boy who cannot read yet, alone, in the quiet app** still has to guess what some tasks want (did not know what was asked: 36% of his tasks on 6.0, 21% on 6.1). The plain fix is the voice saying a new kind of task by itself the first few times, for children below the syllable level only. That bends the quiet rule, so it is Luis's decision.
- **Finding his level is rough by nature:** two tasks a level with three answers to choose from cannot tell neighbouring levels apart. The rides after the search correct it. A child who reads words needs two or three reading rides before the app has climbed to him.
- **Children who tap before they look** are the ones who give up. The app does not slow them down.
- All of it is a model. The first real test is still him.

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
`data.js` letters, words, sentences, stations, parts, cars, paints, breaks. `art.js` line icons and the fallback drawings. `core.js` state, voice clips, sounds, the 3D bridge. `models.js` the cars with a 3D model, `pics.js` the picture list. `garage3d.js` the 3D scene (three.js). `levels.js` the levels and task makers, including the workshop. `app.js` screens and game flow. `tools/e2e.py` the test walk, `tools/panel/` the played-through panel and the screenshot walk, `tools/fit/` the 3D fitting tool, `tools/harvest.py` and `tools/make_voice.py` the voice, `tools/make_icons.py` the icons.

## Romanian review
1.0: c is named "che", i is taught with inimă, number agreement fixed, tracing says "mare"/"mică", confusable pictures never side by side. q, w and y are left out on purpose. 3.0: parts, plurals, syllable splits, the "de" rule with horsepower and the workshop lines checked by a native-level review; two lines polished ("stau mult pe vine", the wipers added to the order rule).

## Open questions
1. Which device: Android tablet, iPad or phone? The 3D garage needs WebGL (any recent device); without it the app shows drawn cars.
2. Where does he really stand? Since 5.0 the first ride on each track finds it; the adults page (hold the button for one second) can still set it per track.
3. Does his school use cursive? Tracing uses print letters.
4. Who sits with him? For the first rides an adult beside him helps.

## Next steps
- A trial with him, then tune: speech speed, starting levels, how fast the voice steps back. Watch the first ride: does he find the speaker, and where does the search put him.
- Luis's decision: should the voice say a new kind of task by itself for a boy below the syllable level (see "Still open after 6.1").
- More 3D models on a new OK: a plain Beetle and the second set (see "Cars in 3D"). Still no clean model for the BMW 2002 Turbo and the Golf GTI.
- Car identity: he wins a car as a photo in one color and may meet it in 3D in another (the M3 photo is silver, the model red); the car on the number road is always the same Porsche. Both could follow his own car.
- Task pictures are 256 px wide. Cut them again at 512 px before showing them larger than about 200 px.
- Speaking practice (he reads aloud, an adult taps right or wrong) if the adult beside him wants it; the app cannot hear him, by design.
- Listening stories (listen, then answer with a picture) once words are steady.

## Cars in 3D: what is in, what could follow

Luis agreed to free Sketchfab models, CC BY only (2026-12-03), and signed in for the first set. Any further download needs a new OK.

- **In the app:** `models.js` lists the cars with a model (`window.M3D`), `garage3d.js` fetches `models/<id>.glb` the first time the car is chosen (its photo stands in until then), turns it, spins its wheels, paints it (`S.paints[id]`, each car its own colour), and keeps three models in memory. `sw.js` keeps fetched models in the cache `pas-cu-pas-models`.
- **Fitting tool:** `tools/fit/fit.py inspect <id>` and `build <id>` (settings per car in `tools/fit/cars.json`; raw downloads in `~/Developer/turbo-models/<id>/model.glb`, outside the repo). It makes the model light for a phone (fewer triangles, smaller pictures: 0.2 to 0.9 MB each), turns and scales it, finds the wheels and the paint, and writes `models/<id>.glb`, `models.js` and `models/credits.html`. Look at a model before fitting it.
- **In (first set, each checked on its Sketchfab page for license and origin):** Dacia 1300, BMW M3 E30, Ford Mustang, Audi Quattro, Mazda RX-7, Mini, Lancia Delta Integrale, Nissan Skyline GT-R R34, Lamborghini Countach. Authors and links: `models/credits.html`.
- **Not in:** the Beetle. The model that was downloaded (aleksey.matveenko, "Junkyard Herbie") is a decorated car (the white film Beetle with number and stripes) with the decoration in its texture. A plain one exists (robinmikart, "KDF Typ 38", `7a246b187ad84b9583548b60a4348ea4`); it still has to be checked and downloaded.
- **The Ferrari 458** is the three.js example model (vicent091036). three.js names no license for it and its Sketchfab page is gone; the credits page says so. Replace it before any public or paid use.
- **Second set, found but not downloaded:** 300 SL (Lexyc16 `505241c829c540a4921533000736904e`), NSX (Lexyc16 `1cc15628a00a4739a6b6c01128927c8d`), 911 Turbo 930 (lionsharp `8568d9d14a994b9cae59499f0dbed21e`), Fiat 500 (freeReef `0d1548037b7641f2b8fb32da8556018e`), 190E Evo (betier `15e5576f4b724f2db357165caed3492b`), M3 E36 (TinoD2 `762b90efd3dc413cb61c3e3c8097b8ac`), Charger (Ilya_1392 `5d0a26841d5145289b72b7198469d872`), DeLorean (`fd1742be45ff42d2b922fea2e61846a1`).
- **Left out on purpose:** uploads that look taken from games or re-uploaded from a non-commercial original (supercarmodels, ddiaz-design, tangwang920, huntrixhalo, heynic). That leaves no clean model yet for the BMW 2002 Turbo, the Golf GTI and the F40.
