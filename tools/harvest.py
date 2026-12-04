# Collects every phrase the app can say, from the app's own task makers, into tools/phrases.json.
# It opens the app headless, runs every level's task maker many times at every reading and
# writing level (the workshop depends on them), and adds the fixed phrases of the screens.
# The e2e walk's spoken log (said.json), when given, is merged in as a safety net.
# Usage: python3 tools/harvest.py [path/to/said.json]   (server on 127.0.0.1:8771)
import asyncio, sys, json, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
HARVEST = r"""
() => {
  const out = new Set(), add = x => { if (x && typeof x === 'string') out.add(x.replace(/\s+/g, ' ').trim()); };
  const take = it => {
    if (!it) return;
    if (it.fab) take(it.fab); // the plate factory's own words for the same task
    ['say', 'reveal', 'help', 'after', 'before'].forEach(k => add(it[k]));
    (it.lines || []).forEach(l => add(l.ro || l));
    if (it.kind === 'road') {
      add(it.word); add(`${cap1(it.word)}.`);
      it.segs.forEach((s, k) => { add(s); add(it.segs.slice(0, k + 1).join(it.join)); });
      if (!it.join) add(`${it.segs.join(', ')}. ${it.word}.`); else add(it.word);
    }
    if (it.kind === 'build') { (it.tiles || []).forEach(add); (it.sylls || []).forEach(add); }
    if (it.claps) it.claps.forEach(add);
  };
  const lv0 = JSON.parse(JSON.stringify(S.lv));
  for (const [sub, levels] of Object.entries(LEVELS)) for (const lv of levels) {
    if (lv.teach) take(lv.teach());
    for (const u of lv.units) {
      if (lv.teachUnit) take(lv.teachUnit(u));
      for (let occ = 0; occ < 3; occ++) for (let r = 0; r < 30; r++) { try { take(lv.make(u, occ)); } catch (e) { add('ERR ' + lv.id + ' ' + u + ' ' + e.message); } }
    }
  }
  // the workshop asks differently at every reading and writing level
  take(workTeach());
  PARTS.forEach(x => { take(meetCard(x)); [0, 8].forEach(c => { S.lv.citire = c; take(funcTask(x, PARTS)); }); x.q.split(' ').forEach(w => add(w.replace(/[.,!?]/g, ''))); });
  for (let c = 0; c <= 10; c++) for (let w = 0; w <= 5; w++) {
    S.lv.citire = c; S.lv.scriere = w;
    for (let done = 0; done < 4; done++) { S.build.done = done; for (let k = 0; k < PARTS.length; k++) for (let n = 0; n < 6; n++) for (let r = 0; r < 4; r++) take(workTask(k, n)); }
  }
  S.lv = lv0; S.build.done = 0;
  // Turbo 7: the workshop loop names each job, and every syllable of a word he reads can be tapped to hear it
  PARTS.forEach(x => { add(`Montăm ${x.the}.`); add(`${cap1(x.w)}.`); x.s.forEach(add); });
  WORDS.forEach(x => x.s.forEach(add));
  ['Bine ai venit în atelier!', 'Ce construim acum?'].forEach(add);
  // fixed phrases of the screens
  [...PRAISE, ...TRY].forEach(p => add(p[0]));
  Object.values(TRACK_SAY).forEach(add);
  BREAKS.forEach(b => add(b.ro));
  PAINTS.forEach(p => add(p[1]));
  CARS.forEach(c => { carSay(c).forEach(add); add(`${carName(c)}.`); });
  ['Bine ai venit în garajul tău!', 'Apasă pe butonul roșu și pornim.', 'Etapă terminată!', 'Cursă perfectă! Ai făcut totul singur.', 'Mașină nouă în colecție!',
   'O câștigi dacă mai faci curse.', 'Uite răspunsul.', 'Ce ai citit? Alege imaginea.', 'Unde ai ajuns? Atinge numărul.', 'Alege un joc.', 'Acesta este kartul tău.', 'Acesta este vehiculul tău.', 'Dar îi lipsesc piesele.', 'Ai câștigat piesa!', 'Pe pistă. Pornim!', 'Magazinul de piese. Citim comanda.', 'Fabrica de plăcuțe. Scriem.', 'Rămâi pe traseu. Mai încearcă.',
   'Gata de drum! Ai construit totul tu.', 'Cursă terminată!', 'Încă puțin și primești o mașină nouă.', 'Ai trecut la un nivel nou.', 'Acum, o pauză.',
   'Ai condus mult azi. Fă o pauză mai lungă.', 'Citește numele piesei. Apoi apasă pe buton.', 'Ascultă din nou.', 'Așa vorbesc acum.', 'Bună! Eu sunt vocea care te ajută să înveți. Unu, doi, trei.'].forEach(add);
  for (let n = 0; n <= 100; n++) { add(String(n)); add(`${n}.`); }
  SENTENCES.forEach(x => x.t.split(' ').forEach(w => add(w.replace(/[.,!?]/g, ''))));
  return [...out].filter(Boolean).sort();
}
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        await pg.add_init_script('window.__fastVoice = true;')
        await pg.goto('http://127.0.0.1:8771/'); await pg.wait_for_timeout(500)
        phrases = set(await pg.evaluate(HARVEST))
        await b.close()
    if len(sys.argv) > 1:
        phrases |= set(json.load(open(sys.argv[1])))
    bad = [x for x in phrases if x.startswith('ERR ')]
    if bad: print('MAKER ERRORS:', bad[:5])
    phrases = sorted(x for x in phrases if not x.startswith('ERR '))
    (ROOT / 'tools/phrases.json').write_text(json.dumps(phrases, ensure_ascii=False, indent=0))
    print(len(phrases), 'phrases,', sum(len(x) for x in phrases), 'characters')
asyncio.run(main())
