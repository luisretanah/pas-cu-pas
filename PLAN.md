# Pas cu pas: plan

## The learner
A 9-year-old boy who speaks Romanian and is behind in the basics: reading, writing and arithmetic. He has trouble with attention, retention and concentration, and he cannot yet read well enough to follow written instructions. (Name, school, device and who helps him are still unknown, see the open questions below.)

## What the app is
Unlike Wort für Wort and Pilot, this app teaches the basics themselves. It is not a support tool for a course, because the request was to teach these topics. Everything is spoken in Romanian (ro-RO system voice), so he never has to read in order to use it.

## Design choices (and why)
- **Audio first.** Every question is spoken as soon as it appears. The big speaker button repeats it, and in sentences any word can be tapped to hear it.
- **Short rounds.** Six questions, then a sticker and a movement break. After three rounds, he is told to take a longer break. There are no timers, scores, streaks or counts.
- **Few new things at once.** At most two new items per round (three when tracing letters). A short spoken explanation card comes before each new item.
- **Retention.** Leitner boxes per item (review after 0, 1, 2, 4, 7 and 14 days). Earlier levels come back as review items, and a missed item returns once more in the same round. Four misses in a row bring the level's explanation back.
- **Concentration.** One task per screen, big targets, calm colors. A gentle nudge repeats the question once after 25 seconds without a tap. Feedback is never harsh: amber for "try again", and after two misses the right answer is shown and spoken.
- **Hands on.** He can tap the objects to count them aloud, trace letters with a finger, and build words from syllable and letter tiles.
- **Moves up by itself.** A level is done when he has seen enough of it and got at least 8 of the last 10 right on the first try. Adults can set the level by hand (the "Pentru adulți" button, hold for one second).

## Levels
- Citire (reading): 1 to 3 the 28 letters in Abecedar order, 4 syllables, 5 short words, 6 long words, 7 the groups ce, ci, che, chi, ge, gi, ghe and ghi, 8 sentences.
- Numere (numbers): 1 counting to 10, 2 numbers to 20 with ten-frames, 3 adding to 10, 4 taking away to 10, 5 crossing ten (to 20), 6 tens and ones to 100, 7 adding and taking away to 100 without carrying, 8 times tables 2, 10, 5, 3 and 4, 9 times tables 6 to 9.
- Scriere (writing): 1 tracing capital letters, 2 tracing small letters, 3 words from syllables, 4 spelling with letter tiles, 5 putting the words of a sentence in order.

## Demo English
`DEMO_EN` at the top of `app.js` shows an RO/EN switch. English changes the screen text only; the voice always speaks Romanian. To remove English, set `DEMO_EN = false`. The `en` fields in `data.js` can stay or be deleted.

## Romanian review (2026-12-03)
A native-level reviewer checked the content. These fixes were applied:
- i is taught with inimă (iepure starts with a glide).
- c is named "che", to match "ghe".
- The syllable definition no longer says "two letters".
- Number agreement in the tens-and-ones answer is fixed.
- The group explanations are built from the letter names.
- Tracing names "mare" (capital) or "mică" (small).
- The teaching cards use school wording for crossing ten and for multiplication.
- Pictures that could be named with another word are kept out of "which word starts with ...".
- Confusable pictures are never shown side by side.

q, w and y are left out on purpose.

## Open questions for Luis
1. Who is he, and who sits with him (a parent, a teacher)? Does he live in Romania or Moldova, and what grade is he in?
2. Which device will he use: an Android tablet, an iPad or a phone? The device needs a Romanian voice. iPad has Ioana built in. On Android, the Romanian voice has to be installed in Google text-to-speech.
3. Does his school use cursive (scriere de mână)? Tracing currently uses print letters.
4. Where does he really stand? The adults page sets the starting level per subject.

## Next steps
- Run a trial with him and adjust the starting levels and the speech speed.
- Possibly add recorded audio by a real voice for the letter sounds, if the system voice sounds wrong on his device.
- Possibly add short listening stories (listen, then answer a picture question) as a reading level.
