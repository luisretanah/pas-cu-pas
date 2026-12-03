# Turbo (repo: pas-cu-pas): plan

## The learner
A 9-year-old Romanian-speaking boy, behind in reading, writing and arithmetic, with attention and retention difficulties. He basically cannot read yet: when he reads a word he forgets the first syllable by the time he reaches the last one, and he does not know what word he has just read. He loves cars, motorcycles and ATVs. (Name, device and who sits with him are still unknown; see open questions.)

## Version history
- **1.0 (2026-12-03):** "Pas cu pas", a calm lesson app with stickers. Feedback: not fun or visual enough, and not built on the methods used for children with learning difficulties.
- **2.0 (2026-12-03):** rebuilt as **Turbo**, a racing game, on the research in `RESEARCH.md`. The repo and URL keep the old name.

## What the app is
A game that teaches. Everything is spoken in Romanian, so he never has to read an instruction. Three tracks start from the garage:
- **Drumul literelor** (reading), **Cursa numerelor** (numbers), **Traseul de scris** (writing).
- A ride is about six tasks. His vehicle drives along a road at the top of the screen and moves forward only between tasks, never while he is thinking.
- At the end: a trophy, one new part for the vehicle he is building in the garage (four parts per vehicle, he picks the next one), and a movement break in his world ("be a biker: brrrm three times").
- The paint shop lets him color his vehicles; finishing a vehicle unlocks a new color, pattern and rims.

## How the method shows up in the app (RESEARCH.md)
- **His exact problem, forgetting the first syllable:** the syllable road. A word is read piece by piece and what he has already read stays lit and grows on screen: ma, then mași, then mașină (cumulative blending, Gonzalez-Frey and Ehri 2021). The voice reads with him at first and steps back once he has the word twice in a row.
- **Not knowing what he read:** every word and sentence ends with "Ce ai citit?" and a choice of pictures. The wrong pictures start with the same letter, so he cannot guess from the first sound.
- **Order of teaching:** sounds that can be stretched (m, n, r, s, l, v, f, ș, z) and their syllables before stop sounds (c, t, p, d, b, g). The first words use only stretchable sounds (mare, lună, nori). Syllables are taught as whole units. Letter names ("che", "ghe") are used only on letter cards, never while blending.
- **Repetition:** a new letter or word comes up three times in its first ride, each time with less help. Leitner review over days (0, 1, 2, 4, 7, 14). A missed task comes back later in the same ride.
- **Success rate:** at most one or two new things per ride. Up a level at 80% right on the first try; quietly one level back below 60%, without telling him.
- **Numbers:** a numbered road he drives along like a board game (Siegler and Ramani 2008), counting on from the bigger number; parking lots of ten for making ten and crossing ten; wheels for the times tables (two per motorcycle, four per car). No time pressure.
- **Writing:** syllable clapping first, tracing as an ATV on a mud trail, then loading syllable crates on a trailer, then sound boxes where the voice says each syllable and he places its letters.
- **Attention:** one task per screen, every instruction spoken and repeatable, a repeat after 25 seconds of no taps, no timers, lives, rivals or leaderboards, no animation or sound during a question. Rewards are predictable and part of the game (parts, paint), not random prizes.
- **Not included on purpose:** working-memory training games (no transfer to reading or math, Melby-Lervåg and Hulme 2013).

## Levels
- Citire: 1 first letters (a m u n e i r o), 2 first syllables (m n r), 3 new letters, 4 their syllables, 5 first words (stretchable sounds only), 6 the last letters, 7 all syllables, 8 words, 9 long words, 10 ce ci che chi ge gi ghe ghi, 11 sentences.
- Numere: 1 how many (dice patterns and counting), 2 the number road 0 to 10, 3 making 10, 4 adding to 10, 5 taking away to 10, 6 numbers to 20, 7 crossing 10, 8 numbers to 100, 9 sums to 100, 10 times tables 2, 4, 10, 5, 3, 11 times tables 6 to 9.
- Scriere: 1 clap the syllables, 2 capital letters, 3 small letters, 4 load the syllables, 5 sound boxes, 6 sentences.

## Demo English
`DEMO_EN` in `core.js` adds an RO/EN switch for adults reviewing the demo. English changes only the screen text; the voice always speaks Romanian. Set it to `false` to remove English.

## Files
`data.js` letters, words with syllables, sentences, rewards. `art.js` the vehicle drawings. `core.js` state, voice, sounds. `levels.js` the levels and task makers. `app.js` screens and game flow. `tools/e2e.py` the test walk, `tools/make_icons.py` the icons.

## Romanian review (1.0, still applies)
c is named "che", i is taught with inimă, number agreement fixed, tracing says "mare"/"mică", confusable pictures never side by side. q, w and y are left out on purpose.

## Open questions
1. Which device: Android tablet, iPad or phone? It needs a Romanian voice (built in on iPad; on Android install Romanian in Google text-to-speech).
2. Where does he really stand? The adults page (hold the button for one second) sets the starting level per track.
3. Does his school use cursive? Tracing uses print letters.
4. Who sits with him? For the first rides an adult beside him helps (reading aloud with him on the syllable road).

## Next steps
- A trial with him, then tune: speech speed, starting levels, how fast the voice steps back.
- Recorded human audio for letter sounds if the device voice sounds wrong.
- Listening stories (listen, then answer with a picture) once words are steady.
