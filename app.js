'use strict';
// Turbo: reading, writing and numbers for a 9-year-old who loves real cars.
// One loop: a vehicle stands on the lift in his workshop. Every part is a job (a short lesson in reading,
// numbers or writing, the work that part takes); the job done, the part goes on. The finished vehicle drives
// off the lift into his garage, and he picks the next one, a little bigger.
// Method and sources: RESEARCH.md. Plan: PLAN.md.

const ROUND = 6; // tasks per ride: short enough to hold attention (RESEARCH.md d)

/* ---------- words on screen ---------- */
const STR = {
  ro: {
    citire: 'Citim', matematica: 'Socotim', scriere: 'Scriem', atelier: 'Atelierul',
    citireSub: 'Litere, silabe, cuvinte', matematicaSub: 'Numere, adunare, scădere', scriereSub: 'Litere, cuvinte, propoziții', atelierSub: 'Construiește mașina, piesă cu piesă',
    home: 'Garaj', again: 'Încă o cursă', gotit: 'Am înțeles', listenAgain: 'Ascultă din nou', pickRace: 'Alege cursa', collection: 'Colecția mea',
    adults: 'Pentru adulți', hold: 'Ține apăsat', here: 'Aici', gas: 'Accelerează', clear: 'Șterge', clapWithMe: 'Bate cu mine', start: 'Pornește motorul', spin: 'Rotește cu degetul',
    finished: 'Cursă terminată', newCar: 'Mașină nouă în colecție', nextCar: 'Următoarea mașină', carDone: 'Gata de drum!', allCars: 'Ai toată colecția.',
    newLevel: 'Nivel nou', pause: 'Pauză', longBreak: 'Ai condus mult azi. Acum fă o pauză mai lungă.',
    newLetter: 'Literă nouă', learn: 'Învățăm ceva nou', workshop: 'Atelierul', whatRead: 'Ce ai citit?', where: 'Unde a ajuns?',
    noVoice: 'Nu găsesc o voce în limba română pe acest aparat.', loading: 'Se încarcă garajul',
    go: 'Start', winParts: 'Joacă și câștigă piesele.', honk: 'Claxon', done: 'Gata', g_pista: 'Cursa', g_magazin: 'Magazinul de piese', g_fabrica: 'Fabrica de plăcuțe', g_boxe: 'La boxe', playToday: 'Ce jucăm azi?', menu: 'Alege un joc', playAgain: 'Încă o dată', youWon: 'Ai câștigat', inGarage: 'E în garajul tău.', myVehicles: 'Vehiculele mele', end_pista: 'Ai terminat cursa!', end_magazin: 'Comanda e gata!', end_fabrica: 'Plăcuțele sunt gata!', end_boxe: 'Roțile sunt schimbate!', myGarage: 'Garajul meu', pickNext: 'Ce construim acum?', partOn: 'Piesă montată', shop: 'Atelierul', toShop: 'La atelier', allBuilt: 'Ai construit toate mașinile.', newPart: 'Piesă nouă', perfect: 'Cursă perfectă', stationDone: 'Etapă terminată', tapCar: 'Atinge mașina', garage: 'Garaj', next: 'Mai departe', iRead: 'Am citit', yours: 'E a ta', want: 'Pe aceasta o vreau', drive: 'Pe aceasta o conduc', allCars: 'Toate', prevCar: 'Mașina dinainte', nextCar: 'Mașina următoare', target: 'Următoarea ta mașină', listen: 'Ascultă',
  },
  en: {
    citire: 'Reading', matematica: 'Numbers', scriere: 'Writing', atelier: 'The workshop',
    citireSub: 'Letters, syllables, words', matematicaSub: 'Counting, adding, taking away', scriereSub: 'Letters, words, sentences', atelierSub: 'Build the car, part by part',
    home: 'Garage', again: 'One more ride', gotit: 'Got it', listenAgain: 'Listen again', pickRace: 'Pick a race', collection: 'My collection',
    adults: 'For adults', hold: 'Press and hold', here: 'Here', gas: 'Throttle', clear: 'Clear', clapWithMe: 'Clap with me', start: 'Start the engine', spin: 'Spin it with a finger',
    finished: 'Race finished', newCar: 'New car in the collection', nextCar: 'Next car', carDone: 'Ready to ride!', allCars: 'You have the whole collection.',
    newLevel: 'New level', pause: 'Break', longBreak: 'You drove a lot today. Time for a longer break.',
    newLetter: 'New letter', learn: 'Something new', workshop: 'The workshop', whatRead: 'What did you read?', where: 'Where did it stop?',
    noVoice: 'No Romanian voice found on this device.', loading: 'Loading the garage',
    go: 'Start', winParts: 'Play to win the parts.', honk: 'Horn', done: 'Done', g_pista: 'The race', g_magazin: 'Parts shop', g_fabrica: 'Plate factory', g_boxe: 'Pit stop', playToday: 'What do we play today?', menu: 'Pick a game', playAgain: 'Once more', youWon: 'You won', inGarage: 'It is in your garage.', myVehicles: 'My vehicles', end_pista: 'You finished the race!', end_magazin: 'The order is ready!', end_fabrica: 'The plates are ready!', end_boxe: 'The tires are changed!', myGarage: 'My garage', pickNext: 'What do we build next?', partOn: 'Part fitted', shop: 'The workshop', toShop: 'To the workshop', allBuilt: 'You have built every car.', newPart: 'New part', perfect: 'Perfect ride', stationDone: 'Stage finished', tapCar: 'Tap the car', garage: 'Garage', next: 'Next', iRead: 'I read it', yours: 'It is yours', want: 'I want this one', drive: 'I drive this one', allCars: 'All', prevCar: 'Previous car', nextCar: 'Next car', target: 'Your next car', listen: 'Listen',
  },
};
const t = k => STR[L()][k] ?? STR.ro[k];
const PRAISE = [['Bravo!', 'Well done!'], ['Foarte bine!', 'Very good!'], ['Super!', 'Super!'], ['Ai reușit!', 'You did it!'], ['Excelent!', 'Excellent!'], ['Ca un campion!', 'Like a champion!']];
const TRY = [['Mai încearcă.', 'Try again.'], ['Aproape! Mai încearcă o dată.', 'Almost! Try once more.']];
// Turbo 8: each kind of work is its own game, and every game wins a part for the vehicle on the lift.
const GAME_LIST = ['pista', 'magazin', 'fabrica', 'boxe'];
const GAME_SUB = { pista: 'matematica', magazin: 'citire', fabrica: 'scriere', boxe: 'matematica' };
const GAME_SAY = { pista: 'Pe pistă. Pornim!', magazin: 'Magazinul de piese. Citim comanda.', fabrica: 'Fabrica de plăcuțe. Scriem.', boxe: 'La boxe. Schimbăm roțile.' };
const END_SAY = { pista: 'Ai terminat cursa!', magazin: 'Comanda e gata!', fabrica: 'Plăcuțele sunt gata!', boxe: 'Roțile sunt schimbate!' };
// the vehicle his games show: the one he is building, else the last one he built
const gameCar = () => (S.proj ? S.proj.v : S.garage[S.garage.length - 1] || LADDER[0].id);
// What a game wins besides its own finish: a part still missing on the vehicle he is building, first one of the game's own subject.
function prizeFor(g) {
  if (!S.proj || projDone()) return null;
  const left = projList().filter(p => !S.proj.parts.includes(p));
  return left.find(p => JOB[p] === GAME_SUB[g]) || left[0] || null;
}
// his vehicle seen from the side (nose right) and from behind, rendered from its 3D model (tools/pics/render3d.py)
const sideOf = id => `<img src="pics/side/${id}.webp" alt="" draggable="false">`, rearOf = id => `<img src="pics/rear/${id}.webp" alt="" draggable="false">`;
const TRACK_SAY = { citire: 'Citim. Pornim!', matematica: 'Socotim. Pornim!', scriere: 'Scriem. Pornim!', atelier: 'Atelierul. Construim mașina.' };
/* ---------- the workshop project ---------- */
const ladderOf = id => LADDER.find(v => v.id === id);
const projList = () => { const v = S.proj && ladderOf(S.proj.v); return v ? v.parts.slice().sort((a, b) => PARTS.findIndex(x => x.id === a) - PARTS.findIndex(x => x.id === b)) : []; };
const nextPart = () => (S.proj ? projList().find(p => !S.proj.parts.includes(p)) || null : null);
const projDone = () => !!S.proj && !nextPart();
// the next vehicles he can choose from: the two after what he has built
const choices = () => LADDER.filter(v => !S.garage.includes(v.id)).slice(0, 2);
const EN_PL = { roata: 'wheels', frana: 'brakes', scaun: 'seats', geam: 'windows', stergator: 'wipers', far: 'headlights', stop: 'tail lights' };
const partName = p => (L() === 'en' ? EN_PL[p] || PT[p].en : PT[p].the);
// the part's photo on a light tile, as on a parts shelf
const partTile = (p, cls = '') => `<span class="ptile ${cls}"><img src="pics/parts/${p}.webp" alt="" draggable="false"></span>`;
function projRow(cls = '') {
  const nx = nextPart();
  const now = cls === 'home' || cls === 'gg' ? null : R && R.job ? R.job : nx;
  return `<div class="proj-row ${cls}" aria-hidden="true">${projList().map(p => partTile(p, S.proj.parts.includes(p) ? 'on' : p === now ? 'now' : '')).join('')}</div>`;
}
// He reads the instruction himself once he reads sentences; before that, and whenever the voice is the task, it is spoken.
// He reads first. The voice reads a written instruction only the first three times he meets it;
// after that the instruction is his to read and the speaker button is the help. Listening tasks
// (it.hear) always speak, because there the voice is the task. Math keeps its voice at the early
// levels: there the push is on the numbers, not on the sentence.
const AUTO_TIMES = 3;
function firstTimes(key) { const seen = S.capSeen || (S.capSeen = {}), n = seen[key] || 0; if (n >= AUTO_TIMES) return false; seen[key] = n + 1; save(); return true; }
function autoFor(it) { return it.hear ? true : R && R.sub === 'matematica' ? S.lv.citire < 7 : firstTimes(it.say); }
const autoSay = it => (R && R.autoIt === it ? R.auto : !!it.hear);
const nm2 = pair => pair[L() === 'en' ? 1 : 0];
const carOf = id => CARS.find(c => c.id === id);
// The car he drives now: it stands in the garage and rides with him. Always one of his.
const myCar = () => carOf(S.garage.includes(S.car) ? S.car : S.garage[S.garage.length - 1] || (S.proj && S.proj.v) || 'f458');
// Cars with a 3D model: the Ferrari, and the fitted models listed in models.js (the rest are photos). canPaint: its panels take a colour.
const M3 = window.M3D || {};
const has3d = id => id === 'f458' || !!M3[id];
const canPaint = id => id === 'f458' || !!(M3[id] && M3[id].paint);
const paintOf = id => (id === 'f458' ? S.paint : S.paints[id] || null);
// What is painted on the garage wall behind each car: the short name enthusiasts use.
const TAGS = {
  f458: '458', bmw2002: '2002', golf: 'GTI', dacia1300: '1300', kart: 'KART', crf450: 'CRF', quadzilla: 'QUAD', bmwm3: 'M3', beetle: 'BEETLE', mustang: 'MUSTANG', quattro: 'QUATTRO', rx7: 'RX-7', p911: '911', mini: 'MINI',
  delta: 'DELTA', bmwcsl: 'CSL', gtr34: 'GT-R', fiat500: '500', evo2: 'EVO II', countach: 'COUNTACH', aro: '240', auditt: 'TT', corvette: 'CORVETTE', p944: '944', p205: '205', nsx: 'NSX',
  bmwm3e36: 'M3', isetta: 'ISETTA', charger: 'R/T', rs2: 'RS2', testarossa: 'TESTAROSSA', ds: 'DS', supra: 'SUPRA', pagoda: '280 SL', bmwm1: 'M1', escort: 'COSWORTH', p356: '356',
  impreza: '22B', delorean: 'DMC-12', bmwm5e28: 'M5', etype: 'E-TYPE', r5turbo: '5 TURBO', sportquattro: 'QUATTRO', diablo: 'DIABLO', giulia: 'GTA', bmwm3e46: 'M3', e500: '500 E',
  cobra: '427', p930: 'TURBO', stratos: 'STRATOS', bmw850: '850', sl300: '300 SL', audir8: 'R8', db5: 'DB5', bmwm5e39: 'M5', rs27: 'RS 2.7', miura: 'MIURA', g63: 'G 63', bmw507: '507',
  sls: 'SLS', gt3rs: 'GT3 RS', bmwz8: 'Z8', p959: '959', rs6: 'RS6', f40: 'F40', gto250: 'GTO', cgt: 'GT', mclarenf1: 'F1', veyron: 'VEYRON',
};
const wallTag = c => TAGS[c.id] || c.name.split(' ').slice(1).join(' ').toUpperCase();
// "Ferrari 458 Italia" -> ["Ferrari", "458 Italia"]: the make small, the model big
function carParts(c) {
  const two = ['Alfa Romeo', 'Aston Martin'].find(b => c.name.startsWith(b + ' '));
  const i = two ? two.length : c.name.indexOf(' ');
  return i < 0 ? ['', c.name] : [c.name.slice(0, i), c.name.slice(i + 1)];
}
const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const GRID = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="currentColor"/></svg>';
const de = n => (n % 100 >= 1 && n % 100 <= 19 ? '' : 'de '); // "570 de cai putere", "110 cai putere"
const carName = c => c.say || c.name; // say: how the voice reads a name it would otherwise spell out wrongly
const carSay = c => [`${carName(c)}, din ${c.year}.`, `${c.cp} ${de(c.cp)}cai putere.`];
// what stands in the bay until the 3D view is ready, and instead of it where WebGL is missing: the drawn Ferrari, or the car's photo
const fallbackCar = c => (c && c.id !== 'f458' ? `<div class="fallback photo" aria-hidden="true"><img src="pics/cars/${c.id}.webp" alt="" draggable="false"></div>` : `<div class="fallback" aria-hidden="true">${ART.draw('car', { col: S.paint })}</div>`);
I.back = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
I.next = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
I.power = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M6.3 6.6a8 8 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
I.spin = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>';
const mark = () => '<span class="mark"><span class="stripes" aria-hidden="true"><i></i><i></i><i></i></span>TURBO</span>';

/* ---------- choosing what to practise ---------- */
const curIdx = sub => Math.min(S.lv[sub], LEVELS[sub].length - 1);
const ukey = (lv, u) => `${lv.id}:${u}`;
const mk = (level, u, occ, sub) => Object.assign(level.make(u, occ), { key: ukey(level, u), lv: level.id, sub, unit: u, level, occ });
// A new unit comes up three times in its first ride, each time with less help (RESEARCH.md b).
// size: fewer tasks, for the rest of a ride that began as something else (finding his level, a ride he left halfway).
function pickRound(sub, size = ROUND) {
  const idx = curIdx(sub), lv = LEVELS[sub][idx], d = today(), head = [], body = [];
  if (!S.seenLevel[lv.id] && lv.teach) head.push(Object.assign(lv.teach(), { levelTeach: lv.id, sub }));
  const due = [];
  for (let j = 0; j < idx; j++) { const L2 = LEVELS[sub][j]; for (const u of L2.units) { const st = S.units[ukey(L2, u)]; if (st && st.d <= d) due.push([L2, u, st.b]); } }
  const nReview = Math.min(due.length, size < 5 || Math.random() < 0.5 ? 1 : 2);
  shuffle(due).sort((a, b) => a[2] - b[2]).slice(0, nReview).forEach(([L2, u]) => body.push(mk(L2, u, 1, sub)));
  const seen = lv.units.filter(u => S.units[ukey(lv, u)]), unseen = lv.units.filter(u => !S.units[ukey(lv, u)]);
  const rep = lv.rep || 3; // how often a new unit comes up in its first ride; 1 = a practice level, every task a different item
  const maxNew = lv.maxNew || (rep === 1 ? size : rep === 2 ? 3 : seen.length >= 3 ? 1 : 2);
  // a very short rest of a ride practises what he has met; there is no room in it to bring a new unit three times
  const nNew = rep > 1 && size < 4 && seen.length ? 0 : Math.max(1, Math.min(maxNew, Math.floor((size - nReview) / rep)));
  const fresh = (rep === 1 ? shuffle(unseen.slice(0, size + 2)) : unseen).slice(0, nNew);
  let left = size - nReview - fresh.length * rep;
  const score = u => { const st = S.units[ukey(lv, u)]; return st.b + (st.d > d ? 3 : 0) + Math.random(); };
  for (const u of seen.map(u => [u, score(u)]).sort((a, b) => a[1] - b[1]).map(x => x[0])) { if (left <= 0) break; body.push(mk(lv, u, 2, sub)); left--; }
  while (left > 0 && lv.units.length && (seen.length || size >= ROUND)) { body.push(mk(lv, pick(seen.length ? seen : lv.units), 2, sub)); left--; }
  const seq = [...head];
  fresh.forEach(u => { if (lv.teachUnit) seq.push(Object.assign(lv.teachUnit(u), { sub })); seq.push(mk(lv, u, 0, sub)); });
  const rest = shuffle(body);
  if (rep > 1) fresh.forEach((u, j) => rest.splice(Math.min(rest.length, 1 + j), 0, mk(lv, u, 1, sub)));
  if (rep > 2) fresh.forEach(u => rest.push(mk(lv, u, 2, sub)));
  // warm-up lap: the ride opens with the task he knows best, so it starts with a success
  const box = x => (S.units[x.key] || { b: 0 }).b, warm = rest.filter(x => box(x) >= 1).sort((a, b) => box(b) - box(a))[0];
  if (warm) { rest.splice(rest.indexOf(warm), 1); return [warm, ...seq, ...rest]; }
  return [...seq, ...rest];
}

/* ---------- qualifying: the first ride on a track finds his level ---------- */
// Two tasks from each level, in the form with the least help, up to PROBE_LEVELS levels in one ride (three levels
// solved alone are a ride of six tasks). A level is passed with two right answers in a row, alone. Two misses at a
// level (a second try or a tap on help counts as a miss) end the search: he starts on that level, or one lower when
// he came to it over a shaky pass of the level below (a pass with a miss in it).
// The ride goes on at his level, shorter, as a normal ride; nothing tells him he was tested, and the first ride
// after it confirms the level or takes it back (stepBack, adjustLevel). All solved alone: he starts above those levels and
// the next ride goes on looking. Where these rules come from: tools/panel. One miss used to be enough, and one
// careless tap sent a boy who reads words back to the first letters; passing on two of three let a lucky guess
// carry a boy two levels too high; forgiving the first miss at every new kind of task did the same.
const PROBE_LEVELS = 3;
function probeRound(sub, levels = PROBE_LEVELS) {
  const P = S.placed || (S.placed = {}), top = LEVELS[sub].length - 1, out = [];
  if (P[sub] || S.lv[sub] >= top) return null;
  for (let j = S.lv[sub], n = 0; j < top && n < levels; j++) {
    const lv = LEVELS[sub][j];
    if (lv.skipIf && lv.skipIf()) continue; // letter tracing cannot be failed: a reader passes it, anyone else starts there
    if (lv.noProbe) break;
    const pool = lv.probe || lv.units, untaught = pool.filter(u => !S.units[ukey(lv, u)]); // when the app looks again later, what he was not taught tells more
    sample(untaught.length >= 2 ? untaught : pool, 2).forEach(u => out.push(Object.assign(mk(lv, u, 2, sub), { probe: j })));
    n++;
  }
  if (!out.length) { P[sub] = true; if (LEVELS[sub][S.lv[sub]].skipIf && LEVELS[sub][S.lv[sub]].skipIf()) { while (S.lv[sub] < top && LEVELS[sub][S.lv[sub]].skipIf && LEVELS[sub][S.lv[sub]].skipIf()) S.lv[sub]++; } save(); return null; }
  return out;
}
function probed(it, alone) {
  const o = R.lead || 0, sub = it.sub, top = LEVELS[sub].length - 1, j = it.probe, st = R.pr[j] || (R.pr[j] = { ok: 0, bad: 0, run: 0 });
  const coming = R.items.slice(R.i + 1).some(x => x.probe === j); // another task of this level is still to come
  const one = () => { // one more task from this level, with something he has not had in this ride
    const lv = LEVELS[sub][j], had = R.items.filter(x => x.probe === j).map(x => x.unit), pool = (lv.probe || lv.units).filter(u => !had.includes(u));
    R.items.splice(R.i + 1, 0, Object.assign(mk(lv, pick(pool.length ? pool : lv.units), 2, sub), { probe: j }));
  };
  if (alone) { st.ok++; st.run++; } else { st.bad++; st.run = 0; }
  // Two misses at a level end the search; so does one miss when the ride is already long.
  if (st.bad >= 2 || (st.bad && st.run < 2 && !coming && R.items.length - o >= (R.size || ROUND) + 3)) {
    // He starts on the level he missed, or, when he came to it over a shaky pass of the level below, on that lower level.
    const sh = (S.shaky || {})[sub], at = sh && sh[1] === j ? sh[0] : j;
    S.lv[sub] = at; S.placed[sub] = true; (S.shaky || (S.shaky = {}))[sub] = null; (S.prov || (S.prov = {}))[sub] = true;
    S.hist[it.lv] = []; if (at !== j) S.hist[LEVELS[sub][at].id] = [];
    // what he missed here was never taught: it comes back in its turn with its card, not as something he already met
    R.items.forEach(x => { if ((x.probe === j || x.probe === at) && S.units[x.key] && !S.units[x.key].b) delete S.units[x.key]; });
    save();
    // the ride goes on at his level as a normal, shorter ride; one that has already been a whole ride ends here
    R.items = R.items.slice(0, R.i + 1).concat(R.i - o + 1 >= (R.size || ROUND) ? [] : pickRound(sub, Math.max(4, (R.size || ROUND) - (R.i - o)))); return;
  }
  if (coming) return;
  if (st.run < 2) { one(); return; } // the level stays until two in a row are right
  const nxt = R.items.slice(R.i + 1).find(x => x.probe != null);
  S.lv[sub] = Math.min(top, nxt ? nxt.probe : j + 1);
  while (!nxt && S.lv[sub] < top && LEVELS[sub][S.lv[sub]].skipIf && LEVELS[sub][S.lv[sub]].skipIf()) S.lv[sub]++;
  (S.shaky || (S.shaky = {}))[sub] = st.bad ? [j, S.lv[sub]] : null; // passed with a miss in it: remembered for the level above
  if (S.lv[sub] >= top || (!nxt && LEVELS[sub][S.lv[sub]].noProbe)) S.placed[sub] = true;
  // room left in this ride (letter tracing stood in the way, or was skipped): it goes on looking from where he is now, or,
  // where there is nothing left to look for, goes on at his level, instead of ending after two tasks
  // a boy who has answered everything alone so far gets one more level in this ride: he is far above where it started
  const room = (R.size || ROUND) - (R.items.length - o), flying = room <= 0 && R.items.length - o < (R.size || ROUND) + 2 && !Object.keys(R.pr).some(k => R.pr[k].bad);
  if (!nxt && (room > 0 || flying)) {
    const more = S.placed[sub] ? null : flying ? probeRound(sub, 1) : room >= 2 ? probeRound(sub, Math.floor(room / 2)) : [];
    R.items = R.items.concat(more || (room > 0 ? pickRound(sub, room) : []));
  }
  save();
}
// Letter tracing is for a boy who does not read yet. One who has become a reader since then leaves it, and the ride
// looks for his level after it (tools/panel: boys who read words sat on tracing because their first reading ride had
// one miss in it). A level an adult chose by hand stays.
function leaveTracing(sub) {
  const top = LEVELS[sub].length - 1, skip = () => { const lv = LEVELS[sub][S.lv[sub]]; return S.lv[sub] < top && lv.skipIf && lv.skipIf(); };
  if ((S.byHand || {})[sub] || !skip()) return;
  while (skip()) S.lv[sub]++;
  (S.placed || (S.placed = {}))[sub] = false; save();
}

/* ---------- recording ---------- */
function record(it, firstTry) {
  const st = S.units[it.key] || { b: 0, d: 0, n: 0 };
  st.n++; st.b = firstTry ? Math.min(5, st.b + 1) : 0; st.d = today() + [0, 1, 2, 4, 7, 14][st.b];
  S.units[it.key] = st;
  const h = (S.hist[it.lv] || []).concat(firstTry ? 1 : 0).slice(-10); S.hist[it.lv] = h;
  if (h.length >= 4 && h.slice(-4).every(x => !x)) S.seenLevel[it.lv] = false; // four misses in a row: explain again
  save();
}
// One level back, quietly: below six right of his last ten, or a level that is plainly too hard (two right of the
// first six; three while the level is fresh from the search). Asked when a ride ends and again before the next one
// starts, because a boy who is in over his head does not finish the ride (tools/panel: a boy placed three levels
// too high left two rides after misses in a row, and the level never moved).
// mid: asked in the middle of a ride, after a miss. Only one thing counts there: a level fresh from the search
// where his first three tasks all went wrong.
function stepBack(sub, mid) {
  const lv = LEVELS[sub][curIdx(sub)], h = S.hist[lv.id] || [], ok = h.reduce((a, b) => a + b, 0);
  const below = S.lv[sub] > 0 && LEVELS[sub][S.lv[sub] - 1]; // a reader does not step back into letter tracing
  const fresh = !!(S.prov || {})[sub];
  const hard = (fresh && h.length >= 3 && !ok) || (!mid && ((h.length >= 10 && ok < 6) || (h.length >= 6 && ok <= (fresh ? 3 : 2))));
  if (!hard || !below || (below.skipIf && below.skipIf() && !(S.byHand || {})[sub])) return false;
  S.hist[lv.id] = []; S.lv[sub]--; save(); return true;
}
// In the middle of a ride: the level goes down now and the rest of the ride comes from the level below, short, so
// the ride ends on tasks he can do.
function easeOff(it) {
  if (R.work || it.probe != null || !(S.placed || {})[it.sub] || it.lv !== LEVELS[it.sub][curIdx(it.sub)].id || !stepBack(it.sub, true)) return false;
  R.items = R.items.slice(0, R.i + 1).concat(pickRound(it.sub, Math.max(2, Math.min(4, R.items.length - R.i - 1))));
  return true;
}
// A miss is known at the first wrong tap or the first tap on help, and it is written down then, not when the task
// ends: a boy who is in over his head leaves in the middle of a task, and that miss used to be lost (tools/panel).
function noteMiss(it) {
  if (!it || !it.key || R.noted === R.i) return;
  R.noted = R.i; record(it, false); easeOff(it);
}
// Up at 80% of the last ten with enough of the level seen.
// A level the search has just set is not sure yet (two tasks a level cannot be): the first ride on it confirms it
// with four right of the first six, or takes it back one level (S.prov).
// Nine of his last ten alone, before he has seen enough of the level to move up: he may be above it (placed too low, or he
// learns fast). The next ride on this track then looks again for his level, once per level, starting with what he
// was not taught. Not on the letter tracing levels: those are practised, not passed.
function adjustLevel(sub) {
  if (stepBack(sub)) return null;
  const lv = LEVELS[sub][curIdx(sub)], h = S.hist[lv.id] || [];
  const ok = h.reduce((a, b) => a + b, 0);
  if ((S.prov || {})[sub] && h.length >= 6) { S.prov[sub] = false; save(); }
  if (S.lv[sub] >= LEVELS[sub].length - 1 || h.length < 8) return null;
  const seen = lv.units.filter(u => S.units[ukey(lv, u)]).length;
  if (seen >= Math.min(lv.units.length, lv.need || 8) && ok >= Math.ceil(h.length * 0.8)) { S.lv[sub]++; save(); return LEVELS[sub][curIdx(sub)]; }
  const looked = S.looked || (S.looked = {});
  if (!lv.noProbe && h.length >= 10 && ok >= h.length - 1 && !looked[lv.id]) { looked[lv.id] = true; (S.placed || (S.placed = {}))[sub] = false; save(); }
  return null;
}

/* ---------- rewards: the collection and the workshop car ---------- */
// Every finished ride brings the next real car closer; RIDES_PER_CAR rides earn it.
// The car he rides for: the one he chose in the showroom, or else the next in the list.
const nextCarOf = () => (S.want && !S.cars.includes(S.want) && carOf(S.want)) || CARS.find(c => !S.cars.includes(c.id));
function advanceCollection() {
  const nextCar = nextCarOf();
  if (!nextCar) return { all: true };
  S.carRides = (S.carRides || 0) + 1;
  if (S.carRides >= RIDES_PER_CAR) { S.carRides = 0; S.cars.push(nextCar.id); S.car = nextCar.id; S.want = null; return { won: nextCar }; } // the car he just won waits in the bay
  return { next: nextCar, k: S.carRides };
}
// A car photo. frac = how much of it is uncovered: 1 = his, 0 = a dark outline, between = the next one.
// small = the light picture for the shelves (pics/cars/s), loaded only when it scrolls near the screen.
function carPic(c, frac, small) {
  const src = `pics/cars/${small ? 's/' : ''}${c.id}.webp`, lazy = small ? ' loading="lazy" decoding="async"' : '';
  return `<span class="carpic${frac >= 1 ? ' own' : ''}"><img class="sil" src="${src}" alt="" draggable="false"${lazy}>${frac > 0 && frac < 1 ? `<img class="col" src="${src}" alt="" draggable="false"${lazy} style="clip-path:inset(0 ${Math.round((1 - frac) * 100)}% 0 0)">` : ''}</span>`;
}
const carFrac = c => (S.cars.includes(c.id) ? 1 : c === nextCarOf() ? (S.carRides || 0) / RIDES_PER_CAR : 0);
function carCard(c, opts = {}) {
  const own = S.cars.includes(c.id);
  return `<button type="button" class="card${own ? ' own' : ''}${opts.big ? ' big' : ''}" data-car="${c.id}">
    ${carPic(c, carFrac(c), !opts.big)}<span class="n">${esc(c.name)}</span>
    ${opts.big && own ? `<span class="spec"><span>${c.year}</span><span>${esc(c.eng)}</span><span>${c.cp} CP</span></span>` : ''}
    ${opts.pips != null ? `<span class="pips" aria-hidden="true">${Array.from({ length: RIDES_PER_CAR }, (_, k) => `<i class="${k < opts.pips ? 'on' : ''}"></i>`).join('')}</span>` : ''}</button>`;
}
function bindCards(onPick) {
  $$('.card[data-car]').forEach(b => b.onclick = () => {
    const c = carOf(b.dataset.car), own = S.cars.includes(c.id);
    if (own) SFX.rev(); else SFX.pop();
    if (onPick) onPick(c, own);
    asked(() => speakSeq(own ? carSay(c) : [`${carName(c)}.`, 'O câștigi dacă mai faci curse.']));
  });
}
// The station on the lift: its parts as photos, lit once they are on the car.
function stationStrip() {
  const k = Math.min(S.build.parts.length, PARTS.length - 1), st = PARTS[k].st;
  return `<div class="st-strip" aria-hidden="true"><span class="st-dots">${STATIONS.map((_, j) => `<i class="${j < st ? 'done' : j === st ? 'now' : ''}"></i>`).join('')}</span>
    <span class="st-parts">${PARTS.filter(x => x.st === st).map(x => `<span class="${S.build.parts.includes(x.id) ? 'on' : ''}" data-p="${x.id}"><img src="pics/parts/${x.id}.webp" alt="" draggable="false"></span>`).join('')}</span></div>`;
}

/* ---------- shared bits ---------- */
function langPill() {
  if (!DEMO_EN) return '';
  return `<div class="lang" role="group" aria-label="Language"><button type="button" data-lang="ro" aria-pressed="${L() === 'ro'}">RO</button><button type="button" data-lang="en" aria-pressed="${L() === 'en'}">EN</button></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]'); if (!b) return;
  S.lang = b.dataset.lang; save();
  if (R && R.endDraw) R.endDraw(); else if (R) retext(); else route();
});
document.addEventListener('click', e => { const w = e.target.closest('.w[data-say], .syl[data-say]'); if (w && R) { kick(); helped(); asked(() => speak(w.dataset.say)); } });
// Asking the voice for the text he is meant to read is fine, but the task then comes back another day. The first time
// he meets a new item it is guided practice: help then is part of learning it, not a miss.
function helped() { const it = R && cur(); if (it && !it.hear && !R.locked) { R.helped = true; if (it.occ !== 0) noteMiss(it); } }
function retext() {
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  const lp = $('.lang'); if (lp) lp.outerHTML = langPill();
  const it = R && cur(); if (!it) return;
  const c = $('.cap'); if (c) c.textContent = capText(it);
  if (it.kind === 'teach') $$('.t-lines li').forEach(li => { li.textContent = it.lines[+li.dataset.k][L()]; });
}
function holdToOpen(btn, fn) {
  let tm;
  const start = e => { e.preventDefault(); btn.classList.add('holding'); tm = setTimeout(() => { btn.classList.remove('holding'); fn(); }, 1000); };
  const stop = () => { clearTimeout(tm); if (btn.classList.contains('holding')) { btn.classList.remove('holding'); toast(t('hold')); } };
  btn.addEventListener('pointerdown', start); btn.addEventListener('pointerup', stop); btn.addEventListener('pointerleave', stop);
  btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') fn(); });
}

/* ---------- the workshop (home): the vehicle on the lift and the next job ---------- */
// The pit stop: a fuel pump, and a tyre beside it on the menu.
const PUMP = '<svg class="pump" viewBox="0 0 64 92" aria-hidden="true"><rect x="6" y="6" width="40" height="78" rx="7" fill="#1A1F29"/><rect x="12" y="13" width="28" height="17" rx="3" fill="#F5C542"/><rect x="14" y="16" width="14" height="4" rx="1" fill="#1A1F29" opacity=".55"/><rect x="12" y="36" width="28" height="5" rx="2.5" fill="#3A4252"/><rect x="12" y="45" width="28" height="5" rx="2.5" fill="#3A4252"/><rect x="2" y="82" width="48" height="8" rx="3" fill="#10131A"/><path d="M46 26h5q7 0 7 8v30q0 6-5 6" fill="none" stroke="#1A1F29" stroke-width="4.5" stroke-linecap="round"/><path d="M45 62h10l2 9H45z" fill="#1A1F29"/></svg>';
const TYRE = '<svg class="tyre" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#14171D"/><circle cx="32" cy="32" r="25" fill="none" stroke="#2A2F38" stroke-width="5" stroke-dasharray="4 4"/><circle cx="32" cy="32" r="17" fill="#C9D0DB"/><circle cx="32" cy="32" r="12" fill="#9AA4B4"/><circle cx="32" cy="32" r="4.5" fill="#5B6475"/></svg>';
// What each game looks like on its tile: his vehicle on the track, a shelf of parts with the order slip, number plates, the pump.
function tileArt(g) {
  if (g === 'pista') return `<span class="ta-track">${sideOf(gameCar())}</span><i class="ta-flag"></i>`;
  if (g === 'magazin') return `<span class="ta-shelf">${['roata', 'motor', 'volan'].map(p => `<img src="pics/parts/${p}.webp" alt="" draggable="false">`).join('')}</span><span class="ta-slip"><i></i><i></i><i></i></span>`;
  if (g === 'fabrica') return '<span class="ta-plate back"><i>RO</i><b>CJ 23 RTA</b></span><span class="ta-plate"><i>RO</i><b>B 09 TRB</b></span>';
  return `<span class="ta-pit">${PUMP}${TYRE}</span>`;
}
// The menu: four games he can see and pick, each saying what it is; his garage below.
function renderHome() {
  R = null; document.body.dataset.sub = ''; document.body.dataset.game = '';
  const building = S.proj && !projDone();
  view.innerHTML = `
    <header class="top">${mark()}${langPill()}</header>
    <section class="menu">
      <div class="m-ask"><button type="button" class="say small" id="homeSay" aria-label="${t('listen')}">${I.speaker}</button><h1 data-t="playToday">${t('playToday')}</h1></div>
      <nav class="gtiles">${GAME_LIST.map(g => `<a class="gtile g-${g}" href="#/joc/${g}" data-game="${g}"><span class="gt-art" aria-hidden="true">${tileArt(g)}</span><span class="gt-txt"><b data-t="g_${g}">${t('g_' + g)}</b><small data-t="${GAME_SUB[g]}">${t(GAME_SUB[g])}</small></span></a>`).join('')}</nav>
      <a class="gtile garage" href="#/garaj"><span class="gg-car" aria-hidden="true">${sideOf(gameCar())}</span><span class="gt-txt"><b data-t="myGarage">${t('myGarage')}</b>${building ? projRow('gg') : `<small data-t="pickNext">${t('pickNext')}</small>`}</span>${CHEV}</a>
    </section>
    <footer class="foot"><button type="button" id="adults" class="adults">${I.gear}<span data-t="adults">${t('adults')}</span></button></footer>`;
  $('#homeSay').onclick = () => asked(() => speakSeq(['Ce jucăm azi?', 'Alege un joc.']));
  holdToOpen($('#adults'), () => { location.hash = '#/adulti'; });
}
// His garage: the vehicle he is building on the lift with the parts he has won, and the vehicles he has built.
function renderWorkshop() {
  R = null; document.body.dataset.sub = ''; document.body.dataset.game = '';
  if (!S.proj || projDone()) return renderChoose();
  const v = carOf(S.proj.v), [b, m] = carParts(v);
  view.innerHTML = `
    <section class="stage3d show shop" id="st3">${fallbackCar(v)}
      <div class="loading" data-t="loading">${t('loading')}</div>
      <header class="top"><a class="icon-btn" href="#/" aria-label="${t('menu')}">${I.back}</a>${langPill()}</header>
      <div class="hud"><div class="plate" id="plate"><span class="brand">${esc(b)}</span><div class="name${m.length > 12 ? ' long' : ''}">${esc(m)}</div></div></div>
    </section>
    ${projRow('home')}
    <p class="d-hint" data-t="winParts">${t('winParts')}</p>
    <a class="btn primary to-menu" href="#/">${I.gas}<span data-t="menu">${t('menu')}</span></a>
    ${S.garage.length ? `<h2 class="mv-h" data-t="myVehicles">${t('myVehicles')}</h2><div class="mycars"><div class="mc-scroll">${S.garage.map(id => `<a class="mc" href="#/garaj/${id}" aria-label="${esc(carOf(id).name)}">${carPic(carOf(id), 1, true)}</a>`).join('')}</div></div>` : ''}
    <footer class="foot"><button type="button" id="adults" class="adults">${I.gear}<span data-t="adults">${t('adults')}</span></button></footer>`;
  G3.show($('#st3'), 'lift', { paint: S.paint, paints: S.paints, car: v.id, build: { have: S.proj.parts, all: projList() } });
  holdToOpen($('#adults'), () => { location.hash = '#/adulti'; });
  fitName(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);
}
// The next vehicle: he picks one of two, each a little bigger than the last.
function renderChoose() {
  R = null; document.body.dataset.sub = '';
  const opts = choices();
  if (!opts.length) { if (S.proj) { S.proj = null; save(); } return renderGarage(); }
  view.innerHTML = `
    <header class="top"><a class="icon-btn" href="#/" aria-label="${t('menu')}">${I.back}</a>${langPill()}</header>
    <section class="choose"><h1 data-t="pickNext">${t('pickNext')}</h1>
      ${opts.map(x => { const c = carOf(x.id); return `<button type="button" class="card big own pick" data-car="${c.id}">${carPic(c, 1)}<span class="n">${esc(c.name)}</span>
        <span class="spec"><span>${c.year}</span><span>${esc(c.eng)}</span><span>${c.cp} CP</span></span>
        <span class="proj-row mini" aria-hidden="true">${x.parts.map(p => partTile(p)).join('')}</span></button>`; }).join('')}
    </section>
    ${S.garage.length ? `<a class="btn ghost garage-btn" href="#/garaj/${S.garage[S.garage.length - 1]}">${ART.icon('wrench')}<span data-t="myVehicles">${t('myVehicles')}</span></a>` : ''}
    <footer class="foot"><button type="button" id="adults" class="adults">${I.gear}<span data-t="adults">${t('adults')}</span></button></footer>`;
  $$('.card.pick').forEach(btn => btn.onclick = () => {
    const c = carOf(btn.dataset.car);
    S.proj = { v: c.id, parts: [] }; save(); SFX.good(); speakSeq(carSay(c));
    if (location.hash.replace(/^#\/?/, '') !== 'garaj') location.hash = '#/garaj'; else renderWorkshop(); // the new vehicle stands on the lift
  });
  holdToOpen($('#adults'), () => { location.hash = '#/adulti'; });
  speak('Ce construim acum?');
}
/* ---------- his garage: the vehicles he has built, in 3D ---------- */
function renderGarage(id) {
  R = null; document.body.dataset.sub = ''; document.body.dataset.game = '';
  if (!S.garage.length) { location.hash = '#/garaj'; return; }
  if (id && S.garage.includes(id)) S.car = id;
  let c = myCar();
  const many = S.garage.length > 1, allDone = !choices().length;
  const plate = () => { const [b, m] = carParts(c); return `<span class="brand">${esc(b)}</span><div class="name${m.length > 12 ? ' long' : ''}">${esc(m)}</div><div class="spec"><span>${c.year}</span><span>${esc(c.eng)}</span><span>${c.cp} CP</span></div>`; };
  view.innerHTML = `
    <section class="stage3d show" id="st3">${fallbackCar(c)}
      <div class="loading" data-t="loading">${t('loading')}</div>
      <header class="top"><a class="icon-btn" href="#/garaj" aria-label="${t('myGarage')}">${I.back}</a>${langPill()}</header>
      ${many ? `<button type="button" class="nav prev" id="prev" aria-label="${t('prevCar')}">${CHEV}</button>
      <button type="button" class="nav next" id="next" aria-label="${t('nextCar')}">${CHEV}</button>` : ''}
      <div class="hud">
        <div class="plate" id="plate">${plate()}</div>
        <div class="paints" id="paints" role="group"${canPaint(c.id) ? '' : ' hidden'}>${PAINTS.map(([col, ro, en]) => `<button type="button" data-paint="${col}" style="--sw:${col}" aria-label="${esc(L() === 'en' ? en : ro)}" aria-pressed="${paintOf(c.id) === col}"></button>`).join('')}</div>
      </div>
    </section>
    ${many ? `<div class="mycars"><div class="mc-scroll" id="mycars">${S.garage.map(id => `<button type="button" class="mc${id === c.id ? ' on' : ''}" data-mc="${id}" aria-label="${esc(carOf(id).name)}" aria-pressed="${id === c.id}">${carPic(carOf(id), 1, true)}</button>`).join('')}</div></div>` : ''}
    ${allDone ? `<p class="muted center" data-t="allBuilt">${t('allBuilt')}</p>` : ''}
    <footer class="foot"><button type="button" id="adults" class="adults">${I.gear}<span data-t="adults">${t('adults')}</span></button></footer>`;
  G3.show($('#st3'), 'show', { paint: S.paint, paints: S.paints, car: c.id, tag: wallTag(c) });
  const st = $('#st3');
  // another of his vehicles rolls into the bay: from the arrows, a swipe, or its picture below
  const pick = (id, dir) => {
    if (id === c.id || !S.garage.includes(id)) return;
    c = carOf(id); S.car = id; save(); SFX.pop();
    const pl = $('#plate'); pl.innerHTML = plate(); if (!reduceMotion) { pl.classList.remove('in'); void pl.offsetWidth; pl.style.setProperty('--from', dir < 0 ? '-26px' : '26px'); pl.classList.add('in'); }
    $('#paints').hidden = !canPaint(id); $$('[data-paint]').forEach(x => x.setAttribute('aria-pressed', x.dataset.paint === paintOf(id)));
    fitName();
    const fb = $('#st3 .fallback'); if (fb) fb.outerHTML = fallbackCar(c);
    $$('[data-mc]').forEach(b => { const on = b.dataset.mc === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on) b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); });
    if (G3.want) G3.want.opts = Object.assign({}, G3.want.opts, { car: id, tag: wallTag(c) });
    G3.call('setCar', id, dir, wallTag(c)); speakSeq(carSay(c));
  };
  const step = d => { const i = S.garage.indexOf(c.id), n = S.garage.length; pick(S.garage[(i + d + n) % n], d); };
  if (many) { $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); }
  homeSwipe = step;
  $$('[data-mc]').forEach(b => b.onclick = () => pick(b.dataset.mc, S.garage.indexOf(b.dataset.mc) < S.garage.indexOf(c.id) ? -1 : 1));
  const on = $('.mc.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  // tapping the car starts its engine; a drag only turns it
  let down = null;
  st.addEventListener('pointerdown', e => { down = e.target.closest('button, a') ? null : [e.clientX, e.clientY, Date.now()]; });
  st.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10 || Date.now() - down[2] > 500) return;
    SFX.rev(true); G3.call('drive', 2.8);
  });
  $$('[data-paint]').forEach(b => b.onclick = () => {
    const col = b.dataset.paint;
    if (c.id === 'f458') { S.paint = col; G3.call('paint', col); } else { S.paints[c.id] = col; G3.call('paint', col, c.id); }
    save(); SFX.pop();
    $$('[data-paint]').forEach(x => x.setAttribute('aria-pressed', x === b));
    const fb2 = $('#st3 .fallback'); if (fb2 && c.id === 'f458') fb2.outerHTML = fallbackCar(c);
    speak(PAINTS.find(x => x[0] === col)[1]);
  });
  holdToOpen($('#adults'), () => { location.hash = '#/adulti'; });
  fitName(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);
}
// The car's name is one line in the bay, as large as the room beside the paint chips allows (a long name on a
// narrow phone used to run under the chips or push the whole label up over the car).
function fitName() {
  const n = $('#plate .name'), hud = $('.hud'); if (!n || !hud) return;
  n.style.fontSize = '';
  const chips = $('#paints'), cs = getComputedStyle(hud);
  const room = hud.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (chips && !chips.hidden ? chips.offsetWidth + 14 : 0);
  const rg = document.createRange(); rg.selectNodeContents(n); const w = rg.getBoundingClientRect().width;
  if (room > 0 && w > room) n.style.fontSize = Math.max(22, Math.floor(parseFloat(getComputedStyle(n).fontSize) * room / w)) + 'px';
}
window.addEventListener('resize', fitName);
let homeSwipe = null;
window.addEventListener('g3d-swipe', e => { if (homeSwipe && $('#plate .spec')) homeSwipe(e.detail); });
function bounce(el) { if (reduceMotion || !el) return; el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); }

/* ---------- a ride ---------- */
let R = null;
let sessionRides = 0;
const cur = () => (R && R.items ? R.items[R.i] : null);
function startRide(sub, job = null, game = null) {
  hush(); clearIdle();
  const work = sub === 'atelier', lift = work || (!!job && !game); if (!work) { leaveTracing(sub); if ((S.placed || {})[sub]) stepBack(sub); }
  // a job is short: about six tasks with its part; on his first vehicle the work card and three tasks, so he finishes it in his first sitting;
  // its level search looks at two levels at a time and goes on in the next job of the same kind
  // a game is about six tasks; his very first one is four, so he finishes it in his first sitting
  const first = game && !S.rides, size = first ? 4 : ROUND;
  const probe = work ? null : probeRound(sub, game ? 2 : PROBE_LEVELS);
  // a ride he left today goes on where it stopped: the lap bar shows the part already driven and only the rest is asked
  const pre = !work && !probe && S.half && S.half.sub === sub && (S.half.g || null) === game && S.half.d === today() ? Math.min(S.half.n, ROUND - 2) : 0;
  const lead = [];
  R = { sub, work, job, game, items: work ? workRound() : [...lead, ...(probe || pickRound(sub, Math.max(3, size - pre - lead.length)))], i: 0, pre, lead: lead.length, size: Math.max(3, size - lead.length), requeued: new Set(), done: [], res: {}, pr: {} };
  if (work) R.station = PARTS[Math.min(S.build.parts.length, PARTS.length - 1)].st;
  const my = R;
  document.body.dataset.sub = sub; document.body.dataset.game = game || '';
  view.innerHTML = `<div class="ride${work ? ' work' : ''}${job ? ' job' : ''}${game ? ` game g-${game}` : ''}">
    <header class="rtop"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.back}</a>${game ? `<span class="r-title job"><span data-t="g_${game}">${t('g_' + game)}</span>${job ? partTile(job) : ''}</span>` : `<span class="r-title" data-t="${sub}">${t(sub)}</span>`}${langPill()}</header>
    ${game ? gameScene(game) : `<div class="stage3d ${lift ? 'lift' : 'strip'}" id="st3" aria-hidden="true">${fallbackCar(work ? null : job ? carOf(S.proj.v) : myCar())}
      ${work ? stationStrip() : job ? projRow('on-lift') : ''}<div class="lap" id="lap"></div>
      <div class="lights" id="lights"><span></span><span></span><span></span></div>
      <div class="fb" id="fb" role="status" aria-live="polite"></div></div>`}
    <section class="task" id="task"></section></div>`;
  if (!game) G3.show($('#st3'), lift ? 'lift' : 'strip', { paint: S.paint, paints: S.paints, parts: work ? S.build.parts : null, car: work ? 'f458' : job ? S.proj.v : myCar().id,
    build: job ? { have: S.proj.parts, all: projList() } : null });
  lap();
  intro(my).then(() => { if (R === my) renderCard(); });
}
function lap() {
  const el = $('#lap'); if (!el || !R) return;
  el.innerHTML = '<i class="on"></i>'.repeat(R.pre || 0) + R.items.map((_, k) => `<i class="${k < R.i ? 'on' : ''}${R.res[k] ? ' gold' : ''}"></i>`).join(''); // gold = read or solved alone, first try
}
async function intro(my) {
  const lights = $('#lights'), ls = $$('#lights span');
  if (!lights) { speak(GAME_SAY[my.game] || ''); await sleep(reduceMotion ? 100 : 500); return; }
  let skip = false; lights.onclick = () => { skip = true; };
  lights.classList.add('on');
  speak(my.game ? GAME_SAY[my.game] : my.job ? `Montăm ${PT[my.job].the}.` : TRACK_SAY[my.sub]);
  for (let k = 0; k < 3 && !skip; k++) { await sleep(reduceMotion ? 200 : 600); if (R !== my) return; ls[k].classList.add('red'); SFX.beep(); }
  await sleep(skip ? 0 : 500); if (R !== my) return;
  ls.forEach(l => { l.classList.remove('red'); l.classList.add('green'); }); SFX.beep(true); if (!my.work && !my.job) SFX.away();
  await sleep(450); if (R !== my) return;
  lights.classList.remove('on');
}
// Between tasks only: the car drives a stretch and the lap bar fills one more segment.
function drive() {
  lap();
  if (R && R.game) return gameStep();
  if (!R || (!R.work && !R.job)) { SFX.rev(); G3.call('drive', reduceMotion ? 0.5 : 1.1); }
}
// Workshop: the part goes on the car with a ratchet (wheels: the air tool) and a clunk.
function installPart(id) {
  if (!S.build.parts.includes(id)) { S.build.parts.push(id); save(); }
  SFX.clunk(id === 'roata');
  const el = $(`.st-parts [data-p="${id}"]`); if (el) el.classList.add('on');
  return G3.api && G3.api.ready() ? G3.call('install', id) : sleep(400);
}
function capText(it) { return it.cap ? it.cap[L()] : it.say; }
function promptRow(it) {
  return `<div class="prompt"><button type="button" class="say" id="sayBtn" aria-label="${t('listenAgain')}">${I.speaker}</button><p class="cap">${esc(capText(it))}</p></div>`;
}
// A listening task (the voice names what to find) cannot be answered before it was heard: its answers wait, dimmed,
// until the voice has said it once. With the quiet default that is his own tap on the speaker, which calls for it;
// a tap on a waiting answer points at the speaker. (tools/panel: nearly half of these tasks were answered unheard.)
const listens = it => !!it.hear && it.kind === 'choice';
function openGate(it) {
  if (!R || cur() !== it || !R.gate) return;
  R.gate = false; const o = $('.opts'); if (o) o.classList.remove('wait');
  const b = $('#sayBtn'); if (b) b.classList.remove('call');
  armIdle();
}
// The speaker says the task, and after a miss the hint that belongs to it (in quiet mode nothing else would give it).
function sayTask(it) {
  kick();
  const p = asked(() => speakSeq([it.say, R.tries > 0 && !R.locked ? it.help : '']));
  if (R.gate) { p.then(ok => { if (ok) openGate(it); }); setTimeout(() => openGate(it), 4500); }
}
// Where the voice would have spoken by itself, the quiet app lets the speaker beat three times instead.
function invite() {
  const b = $('#sayBtn') || $('#replay'); if (!b || !quiet() || b.classList.contains('call')) return;
  b.classList.remove('need'); void b.offsetWidth; b.classList.add('need');
}
function nudge() { const b = $('#sayBtn'); if (!b) return; b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }
// The way on (the buttons at the foot of a card or of the end screen) stays on screen when the page is taller than
// the screen. Only then it gets a dark fade behind it; on a page that fits, the fade would show as a band.
function footFade() {
  const tall = document.documentElement.scrollHeight > innerHeight + 4;
  $$('.t-actions, .k-end .actions').forEach(a => a.classList.toggle('over', tall));
}
window.addEventListener('resize', footFade);
if (window.ResizeObserver) new ResizeObserver(footFade).observe($('#view'));
function renderCard() {
  clearIdle(); hideFb();
  if (!R) return;
  if (R.i >= R.items.length) return finishRide();
  const it = cur(); if (R.game === 'fabrica' && it.fab) { Object.assign(it, it.fab); delete it.fab; }
  R.tries = 0; R.locked = false; R.idleUsed = false; R.autoTrace = null; R.helped = false; R.gate = listens(it); R.gateTaps = 0;
  const task = $('#task'); task.className = `task k-${it.kind}${it.stage || it.kind !== 'choice' ? '' : ' bare'}`;
  if (it.kind !== 'teach' && it.kind !== 'meet') { R.auto = autoFor(it); R.autoIt = it; }
  ({ teach: renderTeach, meet: renderMeet, choice: renderChoice, road: renderRoad, line: renderLine, build: renderBuild, trace: renderTrace, horn: renderHorn })[it.kind](it);
  footFade();
  if (it.kind === 'teach' || it.kind === 'meet') return;
  if (R.work && it.part) G3.call('focus', it.part);
  $('#sayBtn').onclick = () => sayTask(it);
  if (R.gate) { $('.opts').classList.add('wait'); $('#sayBtn').classList.toggle('call', quiet()); }
  else if (R.auto) invite();
  if (it.kind !== 'road' && it.kind !== 'build' && autoSay(it)) setTimeout(() => {
    if (cur() !== it) return;
    const p = speak(it.say);
    if (R.gate && !quiet()) { p.then(ok => { if (ok) openGate(it); }); setTimeout(() => openGate(it), 4500); } // the voice that speaks by itself opens the answers when it has finished
  }, 350);
  armIdle();
}
function next(it) {
  if (!R || cur() !== it) return;
  const my = R; R.i++; R.locked = true; hideFb(); drive();
  if (!R.work) { S.half = { sub: R.sub, g: R.game || null, n: (R.pre || 0) + R.i, d: today() }; save(); }
  setTimeout(() => { if (R === my) renderCard(); }, reduceMotion ? 150 : 750);
}
function fb(pair, cls = 'try') { const el = $('#fb'); if (!el) return; el.className = `fb on ${cls}`; el.textContent = L() === 'en' ? pair[1] : pair[0]; }
function hideFb() { const el = $('#fb'); if (el) el.className = 'fb'; }
function tryAgain(it) {
  R.tries++; SFX.soft(); noteMiss(it);
  const tr = pick(TRY); fb(tr); invite();
  speak(tr[0]).then(ok => { if (ok && it.help && cur() === it) speak(it.help, 0.85); });
}
async function success(it, before) {
  clearIdle(); SFX.good(); R.locked = true;
  const p = pick(PRAISE); fb(p, 'good');
  const alone = R.tries === 0 && !R.helped; if (before == null) before = it.before;
  if (R.noted !== R.i) record(it, alone); // a miss was written down when it happened
  R.done.push(alone); if (alone) R.res[R.i] = 1;
  if (it.probe != null) probed(it, alone);
  if (it.claps) await playClaps(it.claps);
  const inst = it.part ? installPart(it.part) : null;
  if (quiet()) await sleep(1100);
  else await Promise.race([speakSeq([before, p[0], it.after]), sleep(4200 + 80 * ((before || '') + (it.after || '')).length)]);
  if (inst) await Promise.race([inst, sleep(1200)]);
  await sleep(250);
  next(it);
}
async function reveal(it) {
  clearIdle(); R.locked = true; fb(['Uite răspunsul.', 'Here is the answer.'], 'show');
  if (R.noted !== R.i) record(it, false);
  R.done.push(false);
  if (it.probe != null) probed(it, false);
  // a task he was shown comes back once in the same ride, unless the ride has just moved to the level below it
  else if (!R.requeued.has(it.key) && it.level && LEVELS[it.sub].indexOf(it.level) <= curIdx(it.sub)) { R.requeued.add(it.key); R.items.push(mk(it.level, it.unit, 0, it.sub)); }
  if (it.claps) await playClaps(it.claps);
  if (it.part) installPart(it.part);
  await speakSeq(['Uite răspunsul.', it.reveal]);
  // Model, then he does it: the right answer stays lit and the ride goes on when he has tapped it himself.
  const ok = $$('.opt').find(b => b.dataset.id === String(it.ans));
  if (ok && cur() === it) {
    $$('.opt').forEach(b => { if (b !== ok) b.disabled = true; });
    ok.classList.add('show', 'tapme'); R.fixing = true;
    await new Promise(res => { ok.onclick = () => { if (!R || cur() !== it) return; ok.classList.remove('tapme'); ok.classList.add('good'); SFX.good(); gameHit(ok, true); res(); }; });
    R.fixing = false; await sleep(350);
  } else await sleep(600);
  next(it);
}

/* a new part in the workshop: he reads the name first, then the voice says it and what the part does */
function renderMeet(it) {
  const x = PT[it.part0];
  $('#task').innerHTML = `<div class="meet"><p class="kicker" data-t="newPart">${t('newPart')}</p>
    <div class="m-photo">${partPic(x.id, true)}</div>
    <div class="m-word" id="mword">${it.segs.map((sg, k) => `<span class="sy${k % 2 ? ' alt' : ''}">${esc(sg)}</span>`).join('')}</div>
    <p class="m-does">${esc(x.does)}${L() === 'en' ? ` <span class="muted">(${esc(x.en)})</span>` : ''}</p>
    <div class="t-actions"><button type="button" class="say small" id="replay" aria-label="${t('listenAgain')}" hidden>${I.speaker}<span data-t="listen">${t('listen')}</span></button><button type="button" class="btn primary" id="ok">${I.gas}<span data-t="iRead">${t('iRead')}</span></button></div></div>`;
  G3.call('focus', x.id);
  const play = async loud => {
    const run = R.teachRun = (R.teachRun || 0) + 1, sy = $$('#mword .sy');
    for (let k = 0; k < sy.length; k++) { if (!R || R.teachRun !== run || cur() !== it) return; sy.forEach((el, j) => el.classList.toggle('lit', j <= k)); await sleep(reduceMotion ? 60 : 420); }
    if (!R || R.teachRun !== run || cur() !== it) return;
    await (loud ? asked(() => speakSeq(it.lines)) : speakSeq(it.lines));
  };
  $('#replay').onclick = () => play(true).then(() => listenFirst(it, false));
  // silent at first: he reads the name. "Am citit" brings the voice as the confirmation, then the button moves on.
  let heard = quiet(); // quiet mode: nothing is said unasked, so there is nothing to wait for; the speaker is the help
  if (heard) { const sp = $('#ok span'); sp.dataset.t = 'next'; sp.textContent = t('next'); $('#replay').hidden = false; listenFirst(it, true); }
  $('#ok').onclick = () => {
    if (!heard) { heard = true; hush(); const sp = $('#ok span'); sp.dataset.t = 'next'; sp.textContent = t('next'); $('#replay').hidden = false; play(false); return; }
    hush(); S.partSeen[x.id] = (S.partSeen[x.id] || 0) + 1; save(); next(it);
  };
  if (!quiet() && firstTimes('meet')) setTimeout(() => { if (cur() === it && !heard) speak('Citește numele piesei. Apoi apasă pe buton.'); }, 600);
}

/* teach cards */
// A card he cannot read yet, in the quiet app: listening is the wide button, and the way on is the small one until he
// has heard it. (tools/panel: two of three cards were passed without being heard.)
function listenFirst(it, on) { const a = $('.t-actions'); if (a && cur() === it) a.classList.toggle('listen-first', on && quiet() && S.lv.citire < 7); }
function renderTeach(it) {
  $('#task').innerHTML = `<div class="teach"><p class="kicker" data-t="${it.kicker || 'learn'}">${t(it.kicker || 'learn')}</p>${it.visual ? `<div class="t-visual">${it.visual}</div>` : ''}
    <ol class="t-lines">${it.lines.map((ln, k) => ln.quiet ? '' : `<li data-k="${k}">${esc(ln[L()])}</li>`).join('')}</ol>
    <div class="t-actions"><button type="button" class="say small" id="replay" aria-label="${t('listenAgain')}">${I.speaker}<span data-t="listen">${t('listen')}</span></button><button type="button" class="btn primary" id="ok">${I.gas}<span data-t="gotit">${t('gotit')}</span></button></div></div>`;
  $('#replay').onclick = () => playTeach(it, true).then(() => listenFirst(it, false));
  listenFirst(it, true); invite();
  $('#ok').onclick = () => { hush(); if (it.levelTeach) { S.seenLevel[it.levelTeach] = true; save(); } if (it.workTeach) { S.seenWork = true; save(); } next(it); };
  setTimeout(() => { if (cur() === it) playTeach(it); }, 350);
}
async function playTeach(it, loud) {
  const run = R.teachRun = (R.teachRun || 0) + 1;
  const objsEl = $$('.t-visual .obj, .t-visual [data-step]');
  objsEl.forEach(o => o.classList.remove('lit'));
  for (let k = 0; k < it.lines.length; k++) {
    if (!R || R.teachRun !== run || cur() !== it) return;
    const ln = it.lines[k];
    $$('.t-lines li').forEach(li => li.classList.toggle('on', +li.dataset.k === k));
    if (ln.hl != null && objsEl[ln.hl]) objsEl[ln.hl].classList.add('lit');
    if (!(await (loud ? asked(() => speak(ln.ro)) : speak(ln.ro)))) return;
    await sleep(ln.quiet ? 120 : 260);
  }
  $$('.t-lines li').forEach(li => li.classList.remove('on'));
}

/* choice: road signs or picture cards */
const isSignOpt = o => /class="(num|wd|glyph)/.test(o.html);
function renderChoice(it) {
  const signs = isSignOpt(it.opts[0]);
  const lens = it.opts.map(o => o.html.replace(/<[^>]+>/g, '').length);
  const stack = signs && (Math.max(...lens) > 6 || lens.reduce((a, b) => a + b, 0) > 14);
  const gates = R.game === 'pista' && signs && !stack && it.opts.length === 3;
  if (R.game === 'magazin' && !it.claps) return renderShop(it, signs, stack);
  if (R.game === 'boxe' && signs && !stack && it.opts.length <= 4) return renderPit(it);
  $('#task').innerHTML = `${promptRow(it)}${it.stage ? `<div class="stage">${it.stage}</div>` : ''}
    ${it.claps ? `<button type="button" class="btn ghost clap-btn" id="clapBtn"><span class="beats" aria-hidden="true"><i></i><i></i></span><span data-t="clapWithMe">${t('clapWithMe')}</span></button>` : ''}
    <div class="opts${signs ? ' signs' : ' cards'}${stack ? ' stack' : ''}${gates ? ' gates' : ''}">${it.opts.map(o => `<button type="button" class="opt" data-id="${esc(o.id)}">${signs ? ART.sign(o.html) : o.html}</button>`).join('')}${gates ? `<span class="g-kart" aria-hidden="true">${rearOf(gameCar())}</span>` : ''}</div>`;
  $$('.opt').forEach(b => b.onclick = () => choose(b, it));
  if (it.claps) $('#clapBtn').onclick = () => { kick(); playClaps(it.claps, true).then(() => openGate(it)); };
  bindCount(it);
}
// counting tasks: each thing he taps lights up and says its number
function bindCount(it) { if (it.count) { let k = 0; $$('.stage .obj:not(.gone)').forEach(o => o.onclick = () => { kick(); if (o.classList.contains('lit')) return; o.classList.add('lit'); k++; o.dataset.n = k; speak(String(k)); }); } }
function choose(btn, it, before) {
  if (R.locked || btn.disabled) return; kick();
  if (R.gate) { if (++R.gateTaps >= 2) sayTask(it); else nudge(); return; } // waiting answers: the first tap points at the speaker, the second brings the voice
  if (btn.dataset.id === String(it.ans)) { btn.classList.add('good'); gameHit(btn, true); return success(it, before); }
  btn.classList.add('bad'); btn.disabled = true; gameHit(btn, false);
  if (R.tries >= 1) { R.tries++; const ok = $$('.opt').find(b => b.dataset.id === String(it.ans)); if (ok) ok.classList.add('show'); SFX.soft(); return reveal(it); }
  tryAgain(it);
}
async function playClaps(sylls, loud) {
  const horn = R && R.game === 'fabrica', hb = $('#hbeats'); if (horn && hb) hb.innerHTML = '';
  for (const s of sylls) { if (!R) return; if (horn) { SFX.horn(true); if (hb) hb.insertAdjacentHTML('beforeend', '<i class="on"></i>'); } else SFX.clap(loud); bounce($('.stage .pic')); await (loud ? asked(() => speak(s, 0.9)) : speak(s, 0.9)); await sleep(180); }
}

/* horn: in the plate factory he honks once for each syllable of the word, then presses Gata */
const HORN = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="5"/><path d="M32 3v19M5 40l20-6M59 40l-20-6" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="11" fill="currentColor"/></svg>';
function renderHorn(it) {
  R.honks = 0;
  $('#task').innerHTML = `${promptRow(it)}<div class="stage">${it.stage}</div>
    <div class="horn-box"><span class="beats big" id="hbeats" aria-hidden="true"></span><button type="button" class="horn" id="horn" aria-label="${t('honk')}">${HORN}</button></div>
    <div class="t-actions"><button type="button" class="btn ghost" id="hclr"><span data-t="clear">${t('clear')}</span></button><button type="button" class="btn primary" id="hok" disabled><span data-t="done">${t('done')}</span></button></div>`;
  const draw = () => { $('#hbeats').innerHTML = '<i class="on"></i>'.repeat(R.honks); $('#hok').disabled = !R.honks; };
  $('#horn').onclick = () => { if (R.locked || R.honks >= 6) return; kick(); R.honks++; SFX.horn(true); bounce($('.stage .pic')); const h = $('#horn'); h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit'); draw(); };
  $('#hclr').onclick = () => { if (R.locked) return; kick(); R.honks = 0; draw(); };
  $('#hok').onclick = () => {
    if (R.locked || !R.honks) return; kick();
    if (String(R.honks) === String(it.ans)) { $('#hbeats').classList.add('good'); return success(it); }
    R.honks = 0; draw(); $('#hbeats').classList.remove('good');
    if (R.tries >= 1) { R.tries++; SFX.soft(); return reveal(it); }
    tryAgain(it);
  };
}

/* road: read the word piece by piece; what has been read stays lit (cumulative blending) */
function renderRoad(it) {
  R.step = 0; R.roadDone = false;
  it.help = it.help || (it.join ? it.word : `${it.segs.join(', ')}. ${it.word}.`);
  const sofar = () => it.segs.slice(0, R.step + 1).join(it.join);
  const draw = () => {
    $('#task').innerHTML = `${promptRow(it)}
      <button type="button" class="readout${it.join ? ' sent' : ''}" id="readout">${esc(R.roadDone ? it.word : sofar())}</button>
      <div class="sroad${it.join ? ' words' : ''}">${it.segs.map((s, k) => `<button type="button" class="seg${k <= R.step ? ' lit' : ''}${k === R.step && !R.roadDone ? ' now' : ''}" data-k="${k}"${k > R.step ? ' disabled' : ''}>${k === R.step && !R.roadDone ? `<span class="mini" aria-hidden="true">${veh('car')}</span>` : ''}<span class="sg">${k <= R.step ? esc(s) : ''}</span></button>`).join('')}<span class="s-flag" aria-hidden="true"></span></div>
      ${R.roadDone
        ? `<p class="ask" data-t="whatRead">${t('whatRead')}</p><div class="opts cards">${it.opts.map(o => `<button type="button" class="opt" data-id="${esc(o.id)}">${o.html}</button>`).join('')}</div>`
        : `<button type="button" class="gas" id="gas">${I.gas}<span data-t="gas">${t('gas')}</span></button>`}`;
    $('#sayBtn').onclick = () => sayTask(it);
    $('#readout').onclick = () => { kick(); helped(); asked(() => speak(R.roadDone ? it.word : sofar())); };
    $$('.seg').forEach(b => b.onclick = () => { kick(); if (!b.disabled) { helped(); asked(() => speak(it.segs[+b.dataset.k])); } });
    if (R.roadDone) $$('.opt').forEach(b => b.onclick = () => choose(b, it, it.model ? '' : `${cap1(it.word)}.`));
    else $('#gas').onclick = gas;
  };
  const gas = async () => {
    if (R.locked) return; kick(); SFX.pop();
    if (R.step < it.segs.length - 1) {
      R.step++; draw();
      if (it.model) await speakSeq(it.join ? [it.segs[R.step]] : [it.segs[R.step], sofar()], 0.9);
    } else {
      R.roadDone = true; draw();
      if (it.model) await speakSeq([`${cap1(it.word)}.`, 'Ce ai citit? Alege imaginea.']);
      else if (autoSay(it)) speak('Ce ai citit? Alege imaginea.');
    }
  };
  draw();
  setTimeout(async () => { if (cur() !== it || !(it.model || autoSay(it))) return; const ok = await speak(it.say); if (ok && it.model && cur() === it && R.step === 0) speak(it.segs[0], 0.9); }, 350);
}

/* number road: the car moves along 0 to 10 like a board game piece */
function renderLine(it) {
  R.pos = it.start; R.hopsLeft = it.hops;
  const n = it.max + 1, stops = Array.from({ length: n }, (_, k) => k);
  const sym = it.step > 0 ? '+' : '−';
  $('#task').innerHTML = `${promptRow(it)}
    ${it.mode !== 'find' ? `<div class="eq big">${it.start} ${sym} ${it.hops} = <span id="lres">?</span></div><div class="hops" id="hops">${'<span></span>'.repeat(it.hops)}</div>` : ''}
    <div class="nline" id="nline" style="--n:${n};--k:${R.pos}"><div class="nl-road" aria-hidden="true"></div>${stops.map(k => `<button type="button" class="stop" data-k="${k}"${it.mode !== 'find' ? ' disabled' : ''}>${k}</button>`).join('')}
      <span class="nl-car${R.game ? ' side' : ''}" id="nlcar" aria-hidden="true">${R.game ? sideOf(gameCar()) : veh('car')}</span><i class="nl-pin" aria-hidden="true"></i></div>
    ${it.mode !== 'find' ? `<button type="button" class="gas" id="gas">${I.gas}<span data-t="gas">${t('gas')}</span></button>` : ''}
    <button type="button" class="gas here" id="here" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span data-t="here">${t('here')}</span></button>`;
  const car = $('#nlcar'), road = $('#nline');
  const move = k => { R.pos = k; road.style.setProperty('--k', k); car.classList.add('driving'); setTimeout(() => car.classList.remove('driving'), 500); };
  const stopsEl = $$('.stop'), here = $('#here');
  let sel = null;
  // The numbers stand too close on a phone for a tap to count at once (a finger lands on the neighbour): a tap
  // chooses a number, the button below answers.
  stopsEl.forEach(b => b.onclick = () => {
    if (R.locked || b.disabled) return; kick();
    sel = +b.dataset.k; stopsEl.forEach(x => x.classList.toggle('sel', x === b));
    if (it.mode === 'find') move(sel);
    here.hidden = false;
  });
  here.onclick = () => {
    if (R.locked || sel == null) return; kick();
    const k = sel, b = stopsEl[k]; sel = null; b.classList.remove('sel'); here.hidden = true;
    if (String(k) === it.ans) { b.classList.add('good'); if (it.mode === 'find') move(k); $('#lres') && ($('#lres').textContent = k); return success(it, String(k) + '.'); }
    b.classList.add('bad'); b.disabled = true;
    if (R.tries >= 1) { R.tries++; SFX.soft(); const ok = stopsEl[+it.ans]; ok.classList.add('show'); if (it.mode === 'find') move(+it.ans); return reveal(it); }
    tryAgain(it);
  };
  if (it.mode !== 'find') $('#gas').onclick = async () => {
    if (R.hopsLeft <= 0 || R.locked) return; kick(); SFX.pop();
    R.hopsLeft--; move(R.pos + it.step);
    $$('#hops span')[it.hops - R.hopsLeft - 1].classList.add('on');
    await speak(String(R.pos));
    if (R.hopsLeft === 0 && cur() === it && $('#gas')) {
      $('#gas').remove(); stopsEl.forEach(b => { b.disabled = false; });
      const q = $('.ask') || document.createElement('p'); q.className = 'ask'; q.dataset.t = 'where'; q.textContent = t('where'); $('.nline').after(q);
      if (autoSay(it)) speak('Unde ai ajuns? Atinge numărul.');
    }
  };
}

/* build: load the crates on the trailer in order */
function renderBuild(it) {
  R.slots = it.target.map(() => null); R.fixed = it.target.map(() => false);
  const starts = []; (it.groups || it.target.map(() => 1)).reduce((a, g) => { starts.push(a); return a + g; }, 0);
  const groupOf = k => starts.filter(s => s <= k).length - 1;
  const draw = () => {
    const used = new Set(R.slots.filter(x => x != null));
    let html = '';
    starts.forEach((s, g) => {
      const end = starts[g + 1] ?? it.target.length;
      html += `<span class="sgroup">${R.slots.slice(s, end).map((ti, j) => { const k = s + j; return `<button type="button" class="slot${ti != null ? ' filled' : ''}${R.fixed[k] ? ' fixed' : ''}" data-k="${k}">${ti != null ? esc(it.tiles[ti]) : ''}</button>`; }).join('')}</span>`;
    });
    const plate = R.game === 'fabrica';
    $('#build').innerHTML = `<div class="trailer${plate ? ' numplate' : ''}${it.words ? ' words' : ''}${it.letters ? ' letters' : ''}${!it.words && !it.letters && it.target.length >= 5 ? ' many' : ''}">${plate ? '<i class="eu" aria-hidden="true">RO</i>' : ''}<div class="slots">${html}</div>${plate ? '' : '<div class="axle" aria-hidden="true"><i></i><i></i></div>'}</div>
      <div class="tiles${it.words ? ' words' : ''}">${it.tiles.map((x, k) => `<button type="button" class="tile${used.has(k) ? ' used' : ''}" data-ti="${k}" ${used.has(k) ? 'tabindex="-1" aria-hidden="true"' : ''}>${esc(x)}</button>`).join('')}</div>`;
    $$('.tile').forEach(b => b.onclick = () => {
      if (R.locked) return; kick(); const k = +b.dataset.ti; if (used.has(k)) return;
      const s = R.slots.indexOf(null); if (s < 0) return; R.slots[s] = k; SFX.pop(); if (it.speakTiles) speak(it.tiles[k]); draw();
      const nx = R.slots.indexOf(null);
      if (nx < 0) setTimeout(() => checkBuild(it, draw), 380);
      else if (it.sylls && starts.includes(nx) && !it.speakTiles) speak(it.sylls[groupOf(nx)], 0.9);
    });
    $$('.slot').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (R.locked || R.fixed[k] || R.slots[k] == null) return; kick(); R.slots[k] = null; draw(); });
  };
  $('#task').innerHTML = `${promptRow(it)}<div class="stage small">${it.stage}</div><div id="build"></div>`;
  draw();
  setTimeout(async () => { if (cur() !== it || !autoSay(it)) return; const ok = await speak(it.say); if (ok && it.sylls && cur() === it) speak(it.sylls[0], 0.9); }, 350);
}
function checkBuild(it, draw) {
  if (!R || cur() !== it || R.locked) return;
  const got = R.slots.map(k => it.tiles[k]);
  if (got.every((x, k) => x === it.target[k])) { R.fixed = R.fixed.map(() => true); draw(); return success(it); }
  got.forEach((x, k) => { if (x === it.target[k]) R.fixed[k] = true; });
  $$('.slot').forEach((b, k) => { if (!R.fixed[k]) b.classList.add('wrong'); });
  if (R.tries >= 2) {
    R.tries++; R.locked = true; SFX.soft();
    setTimeout(() => { R.slots = it.target.map(x => it.tiles.indexOf(x)); R.fixed = R.fixed.map(() => true); draw(); $$('.slot').forEach(b => b.classList.add('show')); reveal(it); }, 600);
    return;
  }
  tryAgain(it);
  setTimeout(() => { if (!R || cur() !== it) return; R.slots = R.slots.map((x, k) => (R.fixed[k] ? x : null)); draw(); }, 650);
}

/* trace: ride the motorcycle along the mud trail of the letter */
async function renderTrace(it) {
  $('#task').innerHTML = `${promptRow(it)}<div class="trace" id="trace"><canvas id="cv" aria-label="${esc(it.glyph)}"></canvas><span class="atv${R.game === 'fabrica' ? ' spray' : ''}" id="atv" aria-hidden="true">${R.game === 'fabrica' ? '<i class="gun"></i>' : veh('atv', '#F2A93B')}</span></div>
    <div class="t-actions"><button type="button" class="btn ghost" id="clr"><span data-t="clear">${t('clear')}</span></button></div>`;
  const wide = innerWidth >= 700, side = wide && innerWidth > innerHeight; // a tablet has room for a larger letter
  const cv = $('#cv'), size = Math.min(wide ? 440 : 340, $('#task').clientWidth - 24, Math.round(innerHeight * (side ? 0.5 : 0.42))), dpr = window.devicePixelRatio || 1;
  cv.style.width = cv.style.height = size + 'px'; cv.width = cv.height = Math.round(size * dpr);
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const font = `700 ${Math.round(size * 0.74)}px Andika, "Trebuchet MS", sans-serif`;
  try { await Promise.race([document.fonts.load(font, it.glyph), sleep(1500)]); } catch (e) { /* fallback font */ }
  if (cur() !== it) return;
  const m = document.createElement('canvas'); m.width = m.height = size; const mg = m.getContext('2d');
  mg.font = font; mg.textAlign = 'center'; mg.textBaseline = 'alphabetic';
  const met = mg.measureText(it.glyph), y = size / 2 + ((met.actualBoundingBoxAscent || size * 0.5) - (met.actualBoundingBoxDescent || 0)) / 2;
  mg.fillText(it.glyph, size / 2, y);
  const data = mg.getImageData(0, 0, size, size).data, pts = [], step = 5;
  for (let py = 0; py < size; py += step) for (let px = 0; px < size; px += step) if (data[(py * size + px) * 4 + 3] > 120) pts.push([px, py]);
  const covered = new Uint8Array(pts.length), brush = size * 0.105, reach = size * 0.09;
  const css = getComputedStyle(document.body), mud = css.getPropertyValue('--mud').trim() || '#D9C2A0', track = css.getPropertyValue('--track').trim() || '#6B4A2B';
  const atv = $('#atv');
  let samples = 0, outside = 0, strokes = 0, last = null, drawing = false;
  // the letter is a dirt trail with a bright edge, like the one on the teaching card; the motorcycle waits where the letter begins
  const paint = () => { g.clearRect(0, 0, size, size); g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.lineWidth = Math.max(3, size * 0.012); g.strokeStyle = track; g.strokeText(it.glyph, size / 2, y); g.fillStyle = mud; g.fillText(it.glyph, size / 2, y); };
  paint();
  if (pts.length) { atv.style.transform = `translate(${pts[0][0]}px, ${pts[0][1]}px) translate(-50%, -78%)`; atv.classList.add('on'); }
  const mark = (x, yy) => {
    samples++; let nearAny = false;
    for (let i = 0; i < pts.length; i++) { const dx = pts[i][0] - x, dy = pts[i][1] - yy, d2 = dx * dx + dy * dy; if (d2 < reach * reach) covered[i] = 1; if (d2 < (size * 0.12) ** 2) nearAny = true; }
    if (!nearAny) outside++;
  };
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const seg = (a, b) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = track; g.lineWidth = brush; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
    for (let k = 1; k <= n; k++) mark(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n);
    atv.style.transform = `translate(${b[0]}px, ${b[1]}px) translate(-50%, -78%)`; atv.classList.add('on');
  };
  const reset = () => { covered.fill(0); samples = outside = 0; paint(); atv.classList.remove('on'); };
  const judge = () => {
    if (cur() !== it || R.locked) return;
    strokes++;
    const cov = covered.reduce((a, b) => a + b, 0) / Math.max(1, pts.length), off = outside / Math.max(1, samples);
    if (off > 0.35 && samples > 20) { R.tries++; noteMiss(it); SFX.soft(); fb(['Rămâi pe traseu. Mai încearcă.', 'Stay on the trail. Try again.']); speak('Rămâi pe traseu. Mai încearcă.'); setTimeout(reset, 500); return; }
    if (cov >= (strokes > 8 ? 0.62 : 0.72)) success(it);
  };
  cv.addEventListener('pointerdown', e => { if (R.locked) return; e.preventDefault(); kick(); cv.setPointerCapture(e.pointerId); drawing = true; last = pos(e); seg(last, last); });
  cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); seg(last, p); last = p; });
  const end = () => { if (!drawing) return; drawing = false; judge(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  $('#clr').onclick = () => { kick(); reset(); };
  R.autoTrace = () => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < step * 3) seg(a, b); else seg(b, b); } judge(); }; // used by the test walk
}

/* end of a ride: the lap is complete; a job puts its part on the vehicle; a movement break */
function finishRide() {
  clearIdle(); S.rides++; sessionRides++; S.half = null;
  const day = today(); S.days = S.days || {}; S.days[day] = (S.days[day] || 0) + 1; // for the adults page: rides per day, a month back
  Object.keys(S.days).forEach(k => { if (day - k > 31) delete S.days[k]; });
  const sub = R.sub, work = R.work, job = R.job, station = R.station, game = R.game;
  const perfect = !work && R.done.length >= 3 && R.done.every(Boolean);
  const stDone = work && PARTS.filter(x => x.st === station).every(x => S.build.parts.includes(x.id));
  let carDone = false, built = null;
  if (work && S.build.parts.length >= PARTS.length) { carDone = true; S.build.done++; }
  // the part he won goes to his garage; with the last one the vehicle is built
  if (job && S.proj) {
    if (!S.proj.parts.includes(job)) S.proj.parts.push(job);
    S.jobs = (S.jobs || 0) + 1;
    if (projDone()) { carDone = true; built = carOf(S.proj.v); if (!S.garage.includes(built.id)) S.garage.push(built.id); S.car = built.id; }
  }
  const up = work ? null : adjustLevel(sub);
  save();
  const many = sessionRides >= 3, br = pick(BREAKS);
  lap(); SFX.fanfare();
  if (game) { const gs = $('#gs'); if (gs) gs.classList.add('won'); }
  else if (carDone) { G3.call('lower'); SFX.air(); setTimeout(() => { SFX.rev(true); G3.call('drive', 2.8); }, 1600); }
  const tkey = game ? 'end_' + game : carDone ? 'carDone' : work && stDone ? 'stationDone' : perfect ? 'perfect' : 'finished';
  const draw = () => {
    $('#task').className = 'task k-end';
    const acts = game
      ? `${built ? `<a class="btn primary" href="#/garaj/${built.id}">${ART.icon('wrench')}<span data-t="myGarage">${t('myGarage')}</span></a>` : `<a class="btn primary" id="tomenu" href="#/">${I.gas}<span data-t="menu">${t('menu')}</span></a>`}<button type="button" class="btn ghost" id="again" data-t="playAgain">${t('playAgain')}</button>`
      : `<button type="button" class="btn primary" id="again">${I.gas}<span>${t('again')}</span></button><a class="btn ghost" href="#/">${t('home')}</a>`;
    $('#task').innerHTML = `<div class="end">${work && !carDone ? `<p class="kicker${perfect ? ' gold' : ''}">${esc(STATIONS[station][L()])}</p>` : ''}<h1 data-t="${tkey}">${t(tkey)}</h1>
      ${job ? `<div class="fitted won-part">${partTile(job, 'on big')}<div><p class="kicker" data-t="youWon">${t('youWon')}</p><p class="wp-name">${esc(cap1(partName(job)))}</p><p class="wp-where" data-t="inGarage">${t('inGarage')}</p></div></div>` : ''}
      ${built ? `<p class="kicker gold" data-t="carDone">${t('carDone')}</p><div class="reward won"><div class="card big own">${carPic(built, 1)}<span class="n">${esc(built.name)}</span><span class="spec"><span>${built.year}</span><span>${esc(built.eng)}</span><span>${built.cp} CP</span></span></div></div>` : ''}
      ${up ? `<p class="lvl">${t('newLevel')}: <strong>${esc(up[L()])}</strong></p>` : ''}
      <div class="break"><span class="b-ic" aria-hidden="true">${ART.icon(br.ic)}</span><div><p class="kicker">${t('pause')}</p><p>${esc(many ? t('longBreak') : br[L()])}</p></div></div>
      <div class="actions${game ? ' stack' : ''}">${acts}</div></div>`;
    const ag = $('#again'); if (ag) ag.onclick = () => { hush(); if (game) startRide(sub, prizeFor(game), game); else startRide(sub); };
    const lp = $('.lang'); if (lp) lp.outerHTML = langPill();
    footFade();
  };
  R.items = []; R.i = 0; R.endDraw = draw;
  draw();
  if (work && carDone) { S.build.parts = []; save(); } // the next workshop ride starts a new car
  const head = game ? END_SAY[game] : carDone ? 'Gata de drum! Ai construit totul tu.' : work && stDone ? 'Etapă terminată!' : perfect ? 'Cursă perfectă! Ai făcut totul singur.' : 'Cursă terminată!';
  speakSeq([head, job ? `Ai câștigat ${PT[job].the}.` : '', job ? 'E în garajul tău.' : '', built ? 'Gata de drum! Ai construit totul tu.' : '', built ? carSay(built)[0] : '',
    up ? 'Ai trecut la un nivel nou.' : '', 'Acum, o pauză.', many ? 'Ai condus mult azi. Fă o pauză mai lungă.' : br.ro]);
}

/* ---------- the games ---------- */
// What stands above the task: the track with his vehicle on its lap, the parts shop with its delivery crate, the plate
// factory with its belt. --k is how far the game has come (it never shows a number).
function gameScene(g) {
  const v = gameCar(), k = R ? R.i / Math.max(1, R.items.length) : 0;
  const inner = g === 'pista' ? `<i class="gs-stands"></i><i class="gs-road"><i class="gs-dash"></i></i><i class="gs-start"></i><i class="gs-finish"></i><span class="gs-car">${sideOf(v)}</span>`
    : g === 'magazin' ? `<span class="gs-shelves">${PARTS.slice(0, 12).map(x => `<img src="pics/parts/${x.id}.webp" alt="" draggable="false">`).join('')}</span><i class="gs-counter"></i><span class="gs-crate" id="crate"></span>`
    : g === 'fabrica' ? `<i class="gs-press"><i></i></i><i class="gs-belt"></i><span class="gs-plates" id="plates"></span>`
    : `<i class="pb-box"></i><span class="pb-pump">${PUMP}</span><span class="pb-car">${sideOf(v)}<i class="pb-jack"></i></span><span class="pb-gauge"><i></i></span>`;
  return `<div class="gscene ${g}" id="gs" style="--k:${k}" aria-hidden="true">${inner}
    ${g === 'pista' ? '<div class="lights" id="lights"><span></span><span></span><span></span></div>' : ''}<div class="fb" id="fb" role="status" aria-live="polite"></div></div>`;
}
function gameStep() {
  const gs = $('#gs'); if (!gs || !R) return;
  gs.style.setProperty('--k', Math.min(1, R.i / Math.max(1, R.items.length)));
  if (R.game === 'pista') { gs.classList.remove('go'); void gs.offsetWidth; gs.classList.add('go'); SFX.rev(); }
  if (R.game === 'magazin') { const c = $('#crate'); if (c && R.done.length > c.children.length) { c.insertAdjacentHTML('beforeend', '<i></i>'); SFX.pop(); } }
  if (R.game === 'boxe') { gs.classList.remove('go'); void gs.offsetWidth; gs.classList.add('go'); SFX.clunk(true); }
  if (R.game === 'fabrica') { const c = $('#plates'); if (c && R.done.length > c.children.length) { gs.classList.remove('stamp'); void gs.offsetWidth; gs.classList.add('stamp'); setTimeout(() => { if (c.isConnected) c.insertAdjacentHTML('beforeend', '<i><b>RO</b></i>'); }, reduceMotion ? 0 : 260); SFX.clunk(); } }
}
// The parts shop: the order slip on the counter is what he reads; the shelf holds the items; the crate takes the one he
// carries over. A tap sends it flying there, so a child who does not drag is never stuck.
function renderShop(it, signs, stack) {
  $('#task').innerHTML = `${promptRow(it)}
    <div class="shop">
      <div class="opts shelf${signs ? ' signs' : ' cards'}${stack ? ' stack' : ''}">${it.opts.map(o => `<button type="button" class="opt" data-id="${esc(o.id)}">${signs ? ART.sign(o.html) : o.html}</button>`).join('')}</div>
      <div class="counter"><div class="slip${it.stage ? '' : ' heard'}">${it.stage || I.speaker}</div><div class="drop" id="drop"><span class="crate-ic" aria-hidden="true"></span></div></div>
    </div>`;
  bindCarry('.opts.shelf .opt', it);
}
// The pit stop: the question above, three tyres with numbers, and the empty hub. He puts the right tyre on (drag or tap).
function renderPit(it) {
  $('#task').innerHTML = `${promptRow(it)}${it.stage ? `<div class="stage">${it.stage}</div>` : ''}
    <div class="pit"><div class="opts tires">${it.opts.map(o => `<button type="button" class="opt" data-id="${esc(o.id)}"><span class="tn">${o.html}</span></button>`).join('')}</div>
      <div class="drop hub" id="drop"><span class="hub-arch" aria-hidden="true"></span><span class="hub-spot" aria-hidden="true"><i></i></span></div></div>`;
  bindCarry('.opts.tires .opt', it);
  bindCount(it);
}
// Dragging an answer onto the target; a tap sends it flying there, so a child who does not drag is never stuck.
function bindCarry(sel, it) {
  const drop = $('#drop'), over = e => { const r = drop.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 20 && e.clientY <= r.bottom; };
  $$(sel).forEach(b => {
    let st = null, ghost = null;
    b.onpointerdown = e => { if (R.locked || b.disabled) return; st = { x: e.clientX, y: e.clientY }; try { b.setPointerCapture(e.pointerId); } catch (x) { /* none */ } };
    b.onpointermove = e => {
      if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!ghost && Math.hypot(dx, dy) > 10) { const r = b.getBoundingClientRect(); ghost = b.cloneNode(true); ghost.className = 'opt ghost'; Object.assign(ghost.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.appendChild(ghost); b.classList.add('lifted'); kick(); }
      if (ghost) { ghost.style.transform = `translate(${dx}px, ${dy}px) scale(1.06) rotate(${Math.max(-8, Math.min(8, dx / 12))}deg)`; drop.classList.toggle('over', over(e)); }
    };
    const end = e => {
      if (!st) return; st = null; if (!ghost) return;
      const hit = over(e); ghost.remove(); ghost = null; b.classList.remove('lifted'); drop.classList.remove('over'); b.dragged = true;
      if (hit) { b.carried = true; choose(b, it); }
    };
    b.onpointerup = end; b.onpointercancel = end;
    b.onclick = () => { if (b.dragged) { b.dragged = false; return; } choose(b, it); };
  });
}
// The item goes into the crate: carried there already, or flown there from the shelf after a tap. A wrong one hops back out.
function shopHit(btn, ok) {
  const drop = $('#drop'); if (!drop) return;
  const land = () => { if (!drop.isConnected) return; drop.classList.remove('nope', 'got'); void drop.offsetWidth;
    if (ok) { drop.innerHTML = `${drop.classList.contains('hub') ? '<span class="hub-arch" aria-hidden="true"></span>' : ''}<span class="held">${btn.innerHTML}</span>`; drop.classList.add('got'); } else drop.classList.add('nope'); };
  if (btn.carried || reduceMotion) { btn.carried = false; return land(); }
  const a = btn.getBoundingClientRect(), z = drop.getBoundingClientRect(), f = btn.cloneNode(true);
  f.className = 'opt ghost fly'; Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.appendChild(f);
  requestAnimationFrame(() => { f.style.transform = `translate(${z.left + z.width / 2 - a.left - a.width / 2}px, ${z.top + z.height / 2 - a.top - a.height / 2}px) scale(.7)`; });
  setTimeout(() => { f.remove(); land(); }, 380);
}
// The answer he picked, acted out: on the track the kart steers into that lane and drives through, or bumps the cone.
function gameHit(btn, ok) {
  if (R && (R.game === 'magazin' || R.game === 'boxe')) return shopHit(btn, ok);
  const k = $('.g-kart'), lane = $$('.opts.gates .opt').indexOf(btn); if (!k || lane < 0) return;
  k.classList.remove('thru', 'bump'); k.style.setProperty('--lane', lane);
  setTimeout(() => {
    if (!k.isConnected) return; k.classList.add(ok ? 'thru' : 'bump');
    if (!ok) setTimeout(() => { if (k.isConnected) { k.classList.remove('bump'); k.style.setProperty('--lane', 1); } }, 650);
  }, reduceMotion ? 0 : 280);
}
/* idle nudge: if nothing happens for a while, say the task once more */
function armIdle() { clearIdle(); if (!R) return; const it = cur(); if (!it) return; R.idleT = setTimeout(() => { if (cur() === it && !R.idleUsed && !R.locked) { R.idleUsed = true; if (quiet()) invite(); else speakSeq(autoSay(it) ? ['Ascultă din nou.', it.say] : [it.say]); } }, it.kind === 'meet' || it.kind === 'teach' ? 60000 : autoSay(it) ? 25000 : 15000); }
function clearIdle() { if (R && R.idleT) clearTimeout(R.idleT); }
function kick() { if (R && !R.idleUsed) armIdle(); }

/* ---------- adults ---------- */
function renderAdults() {
  R = null; document.body.dataset.sub = '';
  const en = L() === 'en';
  const T = en
    ? { title: 'For adults', where: 'Where he is', whereHelp: 'The first job of each kind looks for his level: it climbs while he answers alone and stops at the level where he misses twice. After that the app moves up by itself at 80% right answers and steps back quietly below 60%. To match his class, choose the level here: the letter levels list their letters.', speed: 'Voice speed', slow: 'Slow', normal: 'Normal', sound: 'Sound effects', soundHelp: 'Engine, tools and bells are off until you turn them on here.', on: 'On', off: 'Off', talk: 'When it talks', talkHelp: 'Quiet is the default: the voice plays only when he taps the speaker, a syllable or a word. With headphones nobody else hears even that.', talkAsk: 'Only on a tap', talkAuto: 'By itself', voice: 'Voice', test: 'Test the voice', how: 'How it works', backup: 'Backup', exp: 'Save progress', imp: 'Load progress', reset: 'Start from the beginning', resetQ: 'Delete all progress and vehicles on this device?' }
    : { title: 'Pentru adulți', where: 'Unde a ajuns', whereHelp: 'Prima lucrare de fiecare fel îi caută nivelul: urcă atât timp cât răspunde singur și se oprește la nivelul la care greșește de două ori. După aceea aplicația trece singură la nivelul următor la 80% răspunsuri corecte și coboară discret un nivel sub 60%. Ca să se potrivească cu clasa lui, alegeți nivelul aici: nivelurile cu litere își arată literele.', speed: 'Viteza vocii', slow: 'Încet', normal: 'Normal', sound: 'Efecte sonore', soundHelp: 'Motorul, sculele și clopoțeii nu se aud până nu le pornești aici.', on: 'Pornite', off: 'Oprite', talk: 'Când vorbește', talkHelp: 'În mod normal aplicația tace: vocea se aude doar când copilul atinge difuzorul, o silabă sau un cuvânt. Cu căști nu o aude nimeni altcineva.', talkAsk: 'Doar la atingere', talkAuto: 'Singură', voice: 'Vocea', test: 'Ascultă vocea', how: 'Cum funcționează', backup: 'Copie de siguranță', exp: 'Salvează progresul', imp: 'Încarcă progresul', reset: 'Începe de la zero', resetQ: 'Ștergeți tot progresul și mașinile de pe acest aparat?' };
  const how = en
    ? ['The app is quiet. The voice plays only when he taps the speaker, a syllable or a word; everything else is on screen to read. The points below about the voice describe the setting "By itself".',
      'When the speaker beats three times, the app is offering help. In a listening task (find the letter you hear) the answers wait, dimmed, until he has tapped the speaker and listened. If nothing can be heard, check the media volume of the device.',
      'He reads first. The voice never reads a word or sentence before he has answered; it says it after, as confirmation. Only listening tasks (find the letter you hear, dictation) are spoken straight away.',
      'Help is there when he asks: a tap on a syllable or word says it. A task solved with help or on a second try comes back sooner; a task read alone turns its piece of the lap gold.',
      'A new instruction is spoken at most three times (in the setting "By itself"); after that he reads it, and the speaker button says it if he is stuck.',
      'Reading goes piece by piece: each syllable he reads stays lit and the word grows (ma, mași, mașină), so he does not lose the first part. Every word ends with "what did you read?" and a picture.',
      'The app opens on a menu of four games, each its own way of playing, and he picks one. The race is numbers: his vehicle drives a lap and every answer is a lane he steers into. The parts shop is reading: he reads the order slip and carries the right item into the crate. The plate factory is writing: he stamps words onto a number plate, paints letters with the spray gun and honks once for each syllable. The pit stop is numbers too: he puts the tyre with the right number on the hub. A game is about six short tasks and ends with its own finish and a movement break. Each finished game also wins a part for the vehicle he is building in his garage; with all its parts the vehicle is his, and he picks the next one, a little bigger. A game he leaves halfway goes on from the same place if he comes back the same day.',
      'Each job opens with its part: the photo, the name to read in syllables, and what it does (the first two times), then a task with its name. A task he misses twice shows the answer, and he taps it himself before going on; it comes back later.',
      'A new letter or word comes up three times in its first ride, with less help each time. Practice tasks (counting, clapping syllables) show a different item every time. Mistakes come back in the same ride and on the next days.',
      'No timers, no lives, no scores against others, no ads, no account. Everything stays on this device.']
    : ['Aplicația tace. Vocea se aude doar când el atinge difuzorul, o silabă sau un cuvânt; restul este scris pe ecran, de citit. Ce urmează despre voce descrie setarea „Singură”.',
      'Când difuzorul bate de trei ori, aplicația îi oferă ajutor. La sarcinile de ascultare (găsește litera pe care o auzi) răspunsurile așteaptă, estompate, până când atinge difuzorul și ascultă. Dacă nu se aude nimic, verificați volumul media al aparatului.',
      'Citește întâi el. Vocea nu citește niciodată un cuvânt sau o propoziție înaintea lui; o spune după răspuns, ca întărire. Doar sarcinile de ascultare (găsește litera pe care o auzi, dictare) sunt spuse de la început.',
      'Ajutorul vine când îl cere: o atingere pe o silabă sau pe un cuvânt o spune cu voce tare. O sarcină rezolvată cu ajutor sau din a doua încercare revine mai repede; una citită singur colorează bucata de tur în auriu.',
      'O instrucțiune nouă este spusă cel mult de trei ori (în setarea „Singură”); apoi o citește el, iar butonul cu difuzor o spune dacă se blochează.',
      'Cititul merge bucată cu bucată: fiecare silabă citită rămâne aprinsă și cuvântul crește (ma, mași, mașină), ca să nu uite începutul. Fiecare cuvânt se încheie cu „ce ai citit?” și o imagine.',
      'Aplicația se deschide cu un meniu de patru jocuri, fiecare jucat altfel, iar el alege unul. Cursa înseamnă numere: vehiculul lui face un tur, iar fiecare răspuns este o bandă în care virează. Magazinul de piese înseamnă citit: citește comanda și duce piesa potrivită în ladă. Fabrica de plăcuțe înseamnă scris: pune cuvinte pe o plăcuță de înmatriculare, vopsește litere și claxonează o dată la fiecare silabă. La boxe înseamnă tot numere: pune pe butuc roata cu numărul potrivit. Un joc are cam șase sarcini scurte și se încheie cu propriul final și o pauză de mișcare. Fiecare joc terminat câștigă și o piesă pentru vehiculul pe care îl construiește în garajul lui; cu toate piesele vehiculul este al lui și își alege următorul, puțin mai mare. Un joc lăsat la jumătate continuă din același loc dacă revine în aceeași zi.',
      'Fiecare lucrare începe cu piesa ei: fotografia, numele de citit pe silabe și la ce folosește (primele două dăți), apoi o sarcină cu numele ei. Când greșește o sarcină de două ori, apare răspunsul, iar el îl atinge singur înainte să meargă mai departe; sarcina revine mai târziu.',
      'O literă sau un cuvânt nou apare de trei ori în prima cursă, de fiecare dată cu mai puțin ajutor. La exerciții (numărat, bătut silabele) fiecare sarcină are alt cuvânt sau alt număr. Greșelile revin în aceeași cursă și în zilele următoare.',
      'Fără cronometru, fără vieți, fără clasamente, fără reclame, fără cont. Totul rămâne pe acest aparat.'];
  const voiceLine = Clips.map ? (en ? 'Recorded Romanian voice (Azure, Emil). The device voice is only a fallback.' : 'Voce românească înregistrată (Azure, Emil). Vocea aparatului e doar de rezervă.') : Voice.v ? `${esc(Voice.v.name)} (${esc(Voice.v.lang)})` : `<span class="warn">${t('noVoice')}</span> ${en ? 'On Android: Settings, Google text-to-speech, install Romanian. On iPhone or iPad: Settings, Accessibility, Spoken Content, Voices, Romanian.' : 'Pe Android: Setări, Google Text-to-speech, instalați limba română. Pe iPhone sau iPad: Setări, Accesibilitate, Conținut vorbit, Voci, Română.'}`;
  const SUBN = en ? { citire: 'Reading', matematica: 'Numbers', scriere: 'Writing' } : { citire: 'Citire', matematica: 'Numere', scriere: 'Scriere' };
  // what he did: rides today and in the last seven days, and what he keeps missing (missed the last time, met at least twice)
  const d0 = today(), days = S.days || {};
  let n7 = 0, act = 0; for (let k = 0; k < 7; k++) { const v = days[d0 - k] || 0; n7 += v; if (v) act++; }
  const cnt = (n, one, many) => `${n} ${n === 1 ? one : (!en && n >= 20 && !(n % 100 >= 1 && n % 100 <= 19) ? 'de ' : '') + many}`;
  const didLine = !Object.keys(days).length
    ? (S.rides ? (en ? `Rides finished so far: ${S.rides}.` : `Curse terminate până acum: ${S.rides}.`) : (en ? 'No ride finished yet.' : 'Încă nu a terminat nicio cursă.'))
    : en ? `Today: ${cnt(days[d0] || 0, 'ride', 'rides')}. In the last seven days: ${cnt(n7, 'ride', 'rides')}, on ${cnt(act, 'day', 'days')}.`
      : `Azi: ${cnt(days[d0] || 0, 'cursă', 'curse')}. În ultimele șapte zile: ${cnt(n7, 'cursă', 'curse')}, în ${cnt(act, 'zi', 'zile')}.`;
  const pv = S.proj && carOf(S.proj.v), built = S.garage.map(id => carOf(id).name).join(', ');
  const shopLine = (pv ? (en ? `On the lift: ${pv.name}, ${S.proj.parts.length} of ${projList().length} parts fitted.` : `Pe elevator: ${pv.name}, ${S.proj.parts.length} din ${projList().length} piese montate.`) : '')
    + (built ? (en ? ` Built: ${built}.` : ` Construite: ${built}.`) : '');
  const weak = [];
  SUBS.forEach(s => { const had = new Set(); LEVELS[s].forEach(lv => lv.units.forEach(u => {
    const st = S.units[ukey(lv, u)], x = String(u);
    if (st && st.b === 0 && st.n >= 2 && !/^\d+$/.test(x) && !had.has(x) && weak.length < 8) { had.add(x); weak.push([s, s === 'matematica' ? x.replace('x', ' × ').replace('+', ' + ').replace('-', ' − ') : x]); }
  })); });
  const weakLine = SUBS.filter(s => weak.some(w => w[0] === s)).map(s => `${weak.filter(w => w[0] === s).map(w => esc(w[1])).join(', ')} (${SUBN[s]})`).join('; ');
  const note = s => {
    const h = S.hist[levelOf(s).id] || [], ok = h.reduce((a, b) => a + b, 0);
    if (!(S.placed || {})[s] && S.lv[s] < LEVELS[s].length - 1) return en ? 'The app is still looking for his level.' : 'Aplicația încă îi caută nivelul.';
    return h.length < 3 ? '' : en ? `${ok} of the last ${h.length} tasks solved alone, first try.` : `Din ultimele ${h.length} sarcini, ${ok} rezolvate singur, din prima.`;
  };
  view.innerHTML = `
    <header class="top"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.back}</a>${langPill()}</header>
    <section class="adults-page"><h1>${T.title}</h1>
      <h2>${en ? 'What he did' : 'Ce a făcut'}</h2><p>${didLine}</p><p>${shopLine}</p>${weakLine ? `<p class="muted">${en ? 'Still practising' : 'Mai are de exersat'}: ${weakLine}.</p>` : ''}
      <h2>${T.where}</h2><p class="muted">${T.whereHelp}</p>
      ${SUBS.map(s => `<label class="row lv"><span>${SUBN[s]}</span><select data-sub="${s}">${LEVELS[s].map((lv, k) => `<option value="${k}"${k === S.lv[s] ? ' selected' : ''}>${k + 1}. ${esc(lv[L()])}${lv.teachUnit && lv.units.every(u => u.length <= 2) ? ': ' + esc(lv.units.map(up).join(' ')) : ''}</option>`).join('')}</select></label><p class="row-note">${note(s)}</p>`).join('')}
      <h2>${T.speed}</h2><div class="segctl" role="group"><button type="button" data-rate="slow" aria-pressed="${S.rate === 'slow'}">${T.slow}</button><button type="button" data-rate="normal" aria-pressed="${S.rate !== 'slow'}">${T.normal}</button></div>
      <h2>${T.sound}</h2><p class="muted">${T.soundHelp}</p><div class="segctl" role="group"><button type="button" data-mute="0" aria-pressed="${!S.mute}">${T.on}</button><button type="button" data-mute="1" aria-pressed="${!!S.mute}">${T.off}</button></div>
      <h2>${T.talk}</h2><p class="muted">${T.talkHelp}</p><div class="segctl" role="group"><button type="button" data-talk="ask" aria-pressed="${S.talk !== 'auto'}">${T.talkAsk}</button><button type="button" data-talk="auto" aria-pressed="${S.talk === 'auto'}">${T.talkAuto}</button></div>
      <h2>${T.voice}</h2><p>${voiceLine}</p><button type="button" class="btn ghost" id="test">${I.speaker}<span>${T.test}</span></button>
      <details class="howbox"><summary><h2>${T.how}</h2></summary><ul class="how">${how.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
      <h2>${T.backup}</h2><div class="btns"><button type="button" class="btn ghost" id="exp">${T.exp}</button><label class="btn ghost">${T.imp}<input type="file" id="imp" accept="application/json" hidden></label></div>
      <button type="button" class="btn danger" id="reset">${T.reset}</button>
      <p class="muted small ver">Turbo ${APP_VERSION}</p>
      <p class="credit">${en
        ? '3D cars: models shared by their authors on Sketchfab (CC BY), <a href="models/credits.html">credits</a>. Photos: Wikimedia Commons, <a href="pics/credits.html">credits</a>. Sounds: <a href="sfx/credits.html">credits</a>.'
        : 'Mașini 3D: modele publicate de autorii lor pe Sketchfab (CC BY), <a href="models/credits.html">lista autorilor</a>. Fotografii: Wikimedia Commons, <a href="pics/credits.html">lista autorilor</a>. Sunete: <a href="sfx/credits.html">lista autorilor</a>.'}</p>
    </section>`;
  $$('select[data-sub]').forEach(sel => sel.onchange = () => { const s = sel.dataset.sub; S.lv[s] = +sel.value; (S.placed || (S.placed = {}))[s] = true; (S.byHand || (S.byHand = {}))[s] = true; (S.prov || (S.prov = {}))[s] = false; (S.shaky || (S.shaky = {}))[s] = null; S.hist[levelOf(s).id] = []; save(); toast('✓'); });
  $$('[data-rate]').forEach(b => b.onclick = () => { S.rate = b.dataset.rate; save(); renderAdults(); asked(() => speak('Așa vorbesc acum.')); });
  $$('[data-talk]').forEach(b => b.onclick = () => { S.talk = b.dataset.talk; save(); renderAdults(); });
  $$('[data-mute]').forEach(b => b.onclick = () => { S.mute = b.dataset.mute === '1'; S.muteSet = true; save(); renderAdults(); SFX.horn(); });
  $('#test').onclick = () => asked(() => speak('Bună! Eu sunt vocea care te ajută să înveți. Unu, doi, trei.'));
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'turbo-progres.json'; a.click(); };
  $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(txt => { try { const d = JSON.parse(txt); if (d && d.lv && d.units) { const fr = FRESH(); S = Object.assign(fr, d, { build: Object.assign(fr.build, d.build || {}) }); save(); toast('✓'); renderAdults(); } } catch (err) { toast('✗'); } }); };
  $('#reset').onclick = () => { if (confirm(T.resetQ)) { const lang = S.lang; S = FRESH(); S.lang = lang; save(); location.hash = '#/'; } };
}

/* ---------- routing ---------- */
function route() {
  hush(); clearIdle();
  const [p, a] = location.hash.replace(/^#\/?/, '').split('/');
  if (p === 'cursa' && SUBS.includes(a)) return startRide(a); // a practice ride on one track (adults, tests)
  if (p === 'joc' && GAME_SUB[a]) return startRide(GAME_SUB[a], prizeFor(a), a); // a game from the menu, and the part it wins
  if (p === 'alege') return renderChoose();
  if (p === 'garaj') return a ? renderGarage(a) : renderWorkshop();
  if (p === 'adulti') return renderAdults();
  renderHome();
}
window.addEventListener('hashchange', route);
route();
window.PCP = { get R() { return R; }, get S() { return S; }, LEVELS, pickRound, cur, G3, nextPart, projList };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
