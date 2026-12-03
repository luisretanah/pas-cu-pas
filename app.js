'use strict';
// Turbo: reading, writing and numbers for a 9-year-old who loves real cars.
// A dark garage with a 3D car and one Start button, rides that are short lessons (the car only
// moves between tasks), a workshop where he builds the car station by station, and a showroom
// of real cars. He reads first: the voice confirms after his answer and helps only when asked.
// Method and sources: RESEARCH.md. Plan: PLAN.md.

const ROUND = 6; // tasks per ride: short enough to hold attention (RESEARCH.md d)

/* ---------- words on screen ---------- */
const STR = {
  ro: {
    citire: 'Citim', matematica: 'Socotim', scriere: 'Scriem', atelier: 'Atelierul',
    citireSub: 'Litere, silabe, cuvinte', matematicaSub: 'Numere, adunare, scădere', scriereSub: 'Litere, cuvinte, propoziții', atelierSub: 'Construiește mașina, piesă cu piesă',
    home: 'Garaj', again: 'Încă o cursă', gotit: 'Am înțeles', listenAgain: 'Ascultă din nou', pickRace: 'Alege cursa', collection: 'Colecția mea',
    adults: 'Pentru adulți', hold: 'Ține apăsat', gas: 'Accelerează', clear: 'Șterge', clapWithMe: 'Bate cu mine', start: 'Pornește motorul', spin: 'Rotește cu degetul',
    finished: 'Cursă terminată', newCar: 'Mașină nouă în colecție', nextCar: 'Următoarea mașină', carDone: 'Mașina e gata!', allCars: 'Ai toată colecția.',
    newLevel: 'Nivel nou', pause: 'Pauză', longBreak: 'Ai condus mult azi. Acum fă o pauză mai lungă.',
    newLetter: 'Literă nouă', learn: 'Învățăm ceva nou', workshop: 'Atelierul', whatRead: 'Ce ai citit?', where: 'Unde a ajuns?',
    noVoice: 'Nu găsesc o voce în limba română pe acest aparat.', loading: 'Se încarcă garajul',
    go: 'Start', newPart: 'Piesă nouă', perfect: 'Cursă perfectă', stationDone: 'Etapă terminată', tapCar: 'Atinge mașina', garage: 'Garaj', next: 'Mai departe', iRead: 'Am citit', yours: 'E a ta', want: 'Pe aceasta o vreau', drive: 'Pe aceasta o conduc', allCars: 'Toate', prevCar: 'Mașina dinainte', nextCar: 'Mașina următoare', target: 'Următoarea ta mașină',
  },
  en: {
    citire: 'Reading', matematica: 'Numbers', scriere: 'Writing', atelier: 'The workshop',
    citireSub: 'Letters, syllables, words', matematicaSub: 'Counting, adding, taking away', scriereSub: 'Letters, words, sentences', atelierSub: 'Build the car, part by part',
    home: 'Garage', again: 'One more ride', gotit: 'Got it', listenAgain: 'Listen again', pickRace: 'Pick a race', collection: 'My collection',
    adults: 'For adults', hold: 'Press and hold', gas: 'Throttle', clear: 'Clear', clapWithMe: 'Clap with me', start: 'Start the engine', spin: 'Spin it with a finger',
    finished: 'Race finished', newCar: 'New car in the collection', nextCar: 'Next car', carDone: 'The car is ready!', allCars: 'You have the whole collection.',
    newLevel: 'New level', pause: 'Break', longBreak: 'You drove a lot today. Time for a longer break.',
    newLetter: 'New letter', learn: 'Something new', workshop: 'The workshop', whatRead: 'What did you read?', where: 'Where did it stop?',
    noVoice: 'No Romanian voice found on this device.', loading: 'Loading the garage',
    go: 'Start', newPart: 'New part', perfect: 'Perfect ride', stationDone: 'Stage finished', tapCar: 'Tap the car', garage: 'Garage', next: 'Next', iRead: 'I read it', yours: 'It is yours', want: 'I want this one', drive: 'I drive this one', allCars: 'All', prevCar: 'Previous car', nextCar: 'Next car', target: 'Your next car',
  },
};
const t = k => STR[L()][k] ?? STR.ro[k];
const PRAISE = [['Bravo!', 'Well done!'], ['Foarte bine!', 'Very good!'], ['Super!', 'Super!'], ['Ai reușit!', 'You did it!'], ['Excelent!', 'Excellent!'], ['Ca un campion!', 'Like a champion!']];
const TRY = [['Mai încearcă.', 'Try again.'], ['Aproape! Mai încearcă o dată.', 'Almost! Try once more.']];
const TRACK_SAY = { citire: 'Citim. Pornim!', matematica: 'Socotim. Pornim!', scriere: 'Scriem. Pornim!', atelier: 'Atelierul. Construim mașina.' };
const TRACK_IC = { citire: 'Aa', scriere: ART.icon('pencil'), atelier: ART.icon('wrench'), matematica: '12' };
const HOME_ORDER = ['citire', 'scriere', 'atelier', 'matematica']; // reading and writing first
// The Start button picks the ride: reading and writing twice as often as the workshop and numbers.
const nextRide = () => ['citire', 'scriere', 'atelier', 'citire', 'scriere', 'matematica'][S.rides % 6];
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
const myCar = () => carOf(S.cars.includes(S.car) ? S.car : S.cars[0]);
// Cars with a 3D model: the Ferrari, and the fitted models listed in models.js (the rest are photos). canPaint: its panels take a colour.
const M3 = window.M3D || {};
const has3d = id => id === 'f458' || !!M3[id];
const canPaint = id => id === 'f458' || !!(M3[id] && M3[id].paint);
const paintOf = id => (id === 'f458' ? S.paint : S.paints[id] || null);
// What is painted on the garage wall behind each car: the short name enthusiasts use.
const TAGS = {
  f458: '458', bmw2002: '2002', golf: 'GTI', dacia1300: '1300', bmwm3: 'M3', beetle: 'BEETLE', mustang: 'MUSTANG', quattro: 'QUATTRO', rx7: 'RX-7', p911: '911', mini: 'MINI',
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
function pickRound(sub) {
  const idx = curIdx(sub), lv = LEVELS[sub][idx], d = today(), head = [], body = [];
  if (!S.seenLevel[lv.id] && lv.teach) head.push(Object.assign(lv.teach(), { levelTeach: lv.id, sub }));
  const due = [];
  for (let j = 0; j < idx; j++) { const L2 = LEVELS[sub][j]; for (const u of L2.units) { const st = S.units[ukey(L2, u)]; if (st && st.d <= d) due.push([L2, u, st.b]); } }
  const nReview = Math.min(due.length, Math.random() < 0.5 ? 1 : 2);
  shuffle(due).sort((a, b) => a[2] - b[2]).slice(0, nReview).forEach(([L2, u]) => body.push(mk(L2, u, 1, sub)));
  const seen = lv.units.filter(u => S.units[ukey(lv, u)]), unseen = lv.units.filter(u => !S.units[ukey(lv, u)]);
  const rep = lv.rep || 3; // how often a new unit comes up in its first ride; 1 = a practice level, every task a different item
  const maxNew = lv.maxNew || (rep === 1 ? ROUND : rep === 2 ? 3 : seen.length >= 3 ? 1 : 2);
  const fresh = (rep === 1 ? shuffle(unseen.slice(0, ROUND + 2)) : unseen).slice(0, Math.max(1, Math.min(maxNew, Math.floor((ROUND - nReview) / rep))));
  let left = ROUND - nReview - fresh.length * rep;
  const score = u => { const st = S.units[ukey(lv, u)]; return st.b + (st.d > d ? 3 : 0) + Math.random(); };
  for (const u of seen.map(u => [u, score(u)]).sort((a, b) => a[1] - b[1]).map(x => x[0])) { if (left <= 0) break; body.push(mk(lv, u, 2, sub)); left--; }
  while (left > 0 && lv.units.length) { body.push(mk(lv, pick(seen.length ? seen : lv.units), 2, sub)); left--; }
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
// Two tasks from each level, in the form with the least help, up to PROBE_LEVELS levels in one ride. The first
// task he misses or asks help for sets his level and the ride goes on there as a normal ride; nothing tells him
// he was tested. All solved alone: he starts above those levels and the next ride goes on looking.
const PROBE_LEVELS = 4;
function probeRound(sub) {
  const P = S.placed || (S.placed = {}), top = LEVELS[sub].length - 1, out = [];
  if (P[sub] || S.lv[sub] >= top) return null;
  for (let j = S.lv[sub], n = 0; j < top && n < PROBE_LEVELS; j++) {
    const lv = LEVELS[sub][j];
    if (lv.skipIf && lv.skipIf()) continue; // letter tracing cannot be failed: a reader passes it, anyone else starts there
    if (lv.noProbe) break;
    sample(lv.probe || lv.units, 2).forEach(u => out.push(Object.assign(mk(lv, u, 2, sub), { probe: j })));
    n++;
  }
  if (!out.length) { P[sub] = true; if (LEVELS[sub][S.lv[sub]].skipIf && LEVELS[sub][S.lv[sub]].skipIf()) { while (S.lv[sub] < top && LEVELS[sub][S.lv[sub]].skipIf && LEVELS[sub][S.lv[sub]].skipIf()) S.lv[sub]++; } save(); return null; }
  return out;
}
function probed(it, alone) {
  const sub = it.sub, top = LEVELS[sub].length - 1;
  if (!alone) { // this is his level: the ride continues here as a normal ride
    S.lv[sub] = it.probe; S.placed[sub] = true; S.hist[it.lv] = []; save();
    R.items = R.items.slice(0, R.i + 1).concat(pickRound(sub)); return;
  }
  if (R.items.slice(R.i + 1).some(x => x.probe === it.probe)) return; // the level's second task is still to come
  const nxt = R.items.slice(R.i + 1).find(x => x.probe != null);
  S.lv[sub] = Math.min(top, nxt ? nxt.probe : it.probe + 1);
  while (!nxt && S.lv[sub] < top && LEVELS[sub][S.lv[sub]].skipIf && LEVELS[sub][S.lv[sub]].skipIf()) S.lv[sub]++;
  if (S.lv[sub] >= top || (!nxt && LEVELS[sub][S.lv[sub]].noProbe)) S.placed[sub] = true;
  save();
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
// Up at 80% of the last ten with enough of the level seen; quietly one step back below 60%.
function adjustLevel(sub) {
  const lv = LEVELS[sub][curIdx(sub)], h = S.hist[lv.id] || [];
  const ok = h.reduce((a, b) => a + b, 0);
  if (h.length >= 10 && ok < 6 && S.lv[sub] > 0) { S.hist[lv.id] = []; S.lv[sub]--; save(); return null; }
  if (S.lv[sub] >= LEVELS[sub].length - 1 || h.length < 8) return null;
  const seen = lv.units.filter(u => S.units[ukey(lv, u)]).length;
  if (seen < Math.min(lv.units.length, lv.need || 8) || ok < Math.ceil(h.length * 0.8)) return null;
  S.lv[sub]++; save(); return LEVELS[sub][curIdx(sub)];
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
document.addEventListener('click', e => { const w = e.target.closest('.w[data-say]'); if (w) { kick(); helped(); asked(() => speak(w.dataset.say)); } });
// Asking the voice for the text he is meant to read is fine, but the task then comes back another day.
function helped() { const it = R && cur(); if (it && !it.hear && !R.locked) R.helped = true; }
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

/* ---------- garage (home) ---------- */
let greeted = false;
function renderHome() {
  R = null; document.body.dataset.sub = '';
  let c = myCar();
  const nextCar = nextCarOf();
  const plate = () => { const [b, m] = carParts(c); return `<span class="brand">${esc(b)}</span><div class="name${m.length > 12 ? ' long' : ''}">${esc(m)}</div><div class="spec"><span>${c.year}</span><span>${esc(c.eng)}</span><span>${c.cp} CP</span></div>`; };
  view.innerHTML = `
    <section class="stage3d show" id="st3">${fallbackCar(c)}
      <div class="loading" data-t="loading">${t('loading')}</div>
      <header class="top">${mark()}${langPill()}</header>
      <button type="button" class="nav prev" id="prev" aria-label="${t('prevCar')}">${CHEV}</button>
      <button type="button" class="nav next" id="next" aria-label="${t('nextCar')}">${CHEV}</button>
      <div class="hud">
        <div class="plate" id="plate">${plate()}</div>
        <div class="paints" id="paints" role="group"${canPaint(c.id) ? '' : ' hidden'}>${PAINTS.map(([col, ro, en]) => `<button type="button" data-paint="${col}" style="--sw:${col}" aria-label="${esc(L() === 'en' ? en : ro)}" aria-pressed="${paintOf(c.id) === col}"></button>`).join('')}</div>
      </div>
    </section>
    <div class="mycars"><div class="mc-scroll" id="mycars">${S.cars.map(id => `<button type="button" class="mc${id === c.id ? ' on' : ''}" data-mc="${id}" aria-label="${esc(carOf(id).name)}" aria-pressed="${id === c.id}">${carPic(carOf(id), 1, true)}</button>`).join('')}${nextCar ? `<a class="mc nxt" href="#/colectie" aria-label="${t('target')}">${carPic(nextCar, carFrac(nextCar), true)}<span class="pips" aria-hidden="true">${Array.from({ length: RIDES_PER_CAR }, (_, k) => `<i class="${k < S.carRides ? 'on' : ''}"></i>`).join('')}</span></a>` : ''}</div><a class="mc all" href="#/colectie">${GRID}<b data-t="allCars">${t('allCars')}</b></a></div>
    <a class="go-btn" id="go" href="#/pornim"><span class="go-ring" aria-hidden="true">${I.gas}</span><b data-t="go">${t('go')}</b></a>
    <nav class="home-tiles">${HOME_ORDER.map(s => `<a class="tile-nav" data-s="${s}" href="${s === 'atelier' ? '#/atelier' : '#/cursa/' + s}"><span class="ic" aria-hidden="true">${TRACK_IC[s]}</span><b data-t="${s}">${t(s)}</b></a>`).join('')}</nav>
    <footer class="foot"><button type="button" id="adults" class="adults">${I.gear}<span data-t="adults">${t('adults')}</span></button></footer>`;
  G3.show($('#st3'), 'show', { paint: S.paint, paints: S.paints, car: c.id, tag: wallTag(c) });
  const st = $('#st3');
  // another of his cars rolls into the bay: from the arrows, a swipe on a photo, or its picture below
  const pick = (id, dir) => {
    if (id === c.id || !S.cars.includes(id)) return;
    c = carOf(id); S.car = id; save(); SFX.pop();
    const pl = $('#plate'); pl.innerHTML = plate(); if (!reduceMotion) { pl.classList.remove('in'); void pl.offsetWidth; pl.style.setProperty('--from', dir < 0 ? '-26px' : '26px'); pl.classList.add('in'); }
    $('#paints').hidden = !canPaint(id); $$('[data-paint]').forEach(x => x.setAttribute('aria-pressed', x.dataset.paint === paintOf(id)));
    const fb = $('#st3 .fallback'); if (fb) fb.outerHTML = fallbackCar(c);
    $$('[data-mc]').forEach(b => { const on = b.dataset.mc === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on) b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); });
    if (G3.want) G3.want.opts = Object.assign({}, G3.want.opts, { car: id, tag: wallTag(c) });
    G3.call('setCar', id, dir, wallTag(c)); speakSeq(carSay(c));
  };
  const step = d => { const i = S.cars.indexOf(c.id), n = S.cars.length; pick(S.cars[(i + d + n) % n], d); };
  $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
  homeSwipe = step;
  $$('[data-mc]').forEach(b => b.onclick = () => pick(b.dataset.mc, S.cars.indexOf(b.dataset.mc) < S.cars.indexOf(c.id) ? -1 : 1));
  const on = $('.mc.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  // tapping the car starts its engine; a drag only turns it
  let down = null;
  st.addEventListener('pointerdown', e => { down = e.target.closest('button, a') ? null : [e.clientX, e.clientY, Date.now()]; });
  st.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10 || Date.now() - down[2] > 500) return;
    SFX.rev(true); G3.call('drive', 2.8);
  });
  // the garage speaks once, on the first touch that is not already a choice
  view.addEventListener('pointerdown', e => {
    if (greeted || e.target.closest('a, button')) return; greeted = true;
    setTimeout(() => { if (!R && !location.hash.replace(/^#\/?/, '')) speakSeq(['Bine ai venit în garajul tău!', 'Apasă pe butonul roșu și pornim.']); }, 1500);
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
}
let homeSwipe = null;
window.addEventListener('g3d-swipe', e => { if (homeSwipe && $('#mycars')) homeSwipe(e.detail); });

/* ---------- showroom: every car as a real photo; the ones still to win are dark outlines ---------- */
function renderShowroom() {
  R = null; document.body.dataset.sub = '';
  let sel = myCar();
  const pips = () => `<span class="pips" aria-hidden="true">${Array.from({ length: RIDES_PER_CAR }, (_, k) => `<i class="${k < (S.carRides || 0) ? 'on' : ''}"></i>`).join('')}</span>`;
  const show = () => {
    const own = S.cars.includes(sel.id), nx = nextCarOf(), isNext = !!nx && nx.id === sel.id;
    $('#showcase').innerHTML = `${carPic(sel, carFrac(sel))}<div class="sc-txt"><div class="name">${esc(sel.name)}</div>${own ? `<div class="spec"><span>${sel.year}</span><span>${esc(sel.eng)}</span><span>${sel.cp} CP</span></div>${sel.id !== myCar().id ? `<button type="button" class="btn want" id="drive">${I.gas}<span data-t="drive">${t('drive')}</span></button>` : ''}`
      : isNext ? `<p class="kicker gold" data-t="target">${t('target')}</p>${pips()}`
      : `<button type="button" class="btn want" id="want">${I.gas}<span data-t="want">${t('want')}</span></button>`}</div>`;
    $$('.card[data-car]').forEach(b => b.classList.toggle('sel', b.dataset.car === sel.id));
    // he picks the car he rides for; the rides already done count for it
    const w = $('#want'); if (w) w.onclick = () => { S.want = sel.id; save(); SFX.good(); draw(); };
    // one of his own: it goes to the bay and he is back in the garage with it
    const d = $('#drive'); if (d) d.onclick = () => { S.car = sel.id; save(); SFX.good(); location.hash = '#/'; };
  };
  const draw = () => {
    const y = window.scrollY;
    view.innerHTML = `
    <header class="rtop pin"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.back}</a><span class="r-title" data-t="collection">${t('collection')}</span>${langPill()}</header>
    <section class="showcase" id="showcase"></section>
    ${CAR_GROUPS.map(([g, ro, en]) => { const cs = CARS.filter(c => c.g === g); return cs.length ? `<h2 class="g-title">${esc(L() === 'en' ? en || ro : ro)}</h2><div class="grid">${cs.map(c => carCard(c)).join('')}</div>` : ''; }).join('')}
    <a class="go-btn small" href="#/pornim"><span class="go-ring" aria-hidden="true">${I.gas}</span><b data-t="go">${t('go')}</b></a>`;
    show();
    bindCards(c => { sel = c; show(); });
    window.scrollTo(0, y);
  };
  draw();
}
function bounce(el) { if (reduceMotion || !el) return; el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); }

/* ---------- a ride ---------- */
let R = null;
let sessionRides = 0;
const cur = () => (R && R.items ? R.items[R.i] : null);
function startRide(sub) {
  hush(); clearIdle();
  const work = sub === 'atelier';
  R = { sub, work, items: work ? workRound() : probeRound(sub) || pickRound(sub), i: 0, requeued: new Set(), done: [], res: {} };
  if (work) R.station = PARTS[Math.min(S.build.parts.length, PARTS.length - 1)].st;
  const my = R;
  document.body.dataset.sub = sub;
  view.innerHTML = `<div class="ride${work ? ' work' : ''}">
    <header class="rtop"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.back}</a><span class="r-title" data-t="${sub}">${t(sub)}</span>${langPill()}</header>
    <div class="stage3d ${work ? 'lift' : 'strip'}" id="st3" aria-hidden="true">${fallbackCar(work ? null : myCar())}
      ${work ? stationStrip() : ''}<div class="lap" id="lap"></div>
      <div class="lights" id="lights"><span></span><span></span><span></span></div>
      <div class="fb" id="fb" role="status" aria-live="polite"></div></div>
    <section class="task" id="task"></section></div>`;
  G3.show($('#st3'), work ? 'lift' : 'strip', { paint: S.paint, paints: S.paints, parts: work ? S.build.parts : null, car: work ? 'f458' : myCar().id });
  lap();
  intro(my).then(() => { if (R === my) renderCard(); });
}
function lap() {
  const el = $('#lap'); if (!el || !R) return;
  el.innerHTML = R.items.map((_, k) => `<i class="${k < R.i ? 'on' : ''}${R.res[k] ? ' gold' : ''}"></i>`).join(''); // gold = read or solved alone, first try
}
async function intro(my) {
  const lights = $('#lights'), ls = $$('#lights span');
  let skip = false; lights.onclick = () => { skip = true; };
  lights.classList.add('on');
  speak(TRACK_SAY[my.sub]);
  for (let k = 0; k < 3 && !skip; k++) { await sleep(reduceMotion ? 200 : 600); if (R !== my) return; ls[k].classList.add('red'); SFX.beep(); }
  await sleep(skip ? 0 : 500); if (R !== my) return;
  ls.forEach(l => { l.classList.remove('red'); l.classList.add('green'); }); SFX.beep(true); if (!my.work) SFX.away();
  await sleep(450); if (R !== my) return;
  lights.classList.remove('on');
}
// Between tasks only: the car drives a stretch and the lap bar fills one more segment.
function drive() {
  lap();
  if (!R || !R.work) { SFX.rev(); G3.call('drive', reduceMotion ? 0.5 : 1.1); }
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
function renderCard() {
  clearIdle(); hideFb();
  if (!R) return;
  if (R.i >= R.items.length) return finishRide();
  const it = cur(); R.tries = 0; R.locked = false; R.idleUsed = false; R.autoTrace = null; R.helped = false;
  const task = $('#task'); task.className = `task k-${it.kind}${it.stage || it.kind !== 'choice' ? '' : ' bare'}`;
  if (it.kind !== 'teach' && it.kind !== 'meet') { R.auto = autoFor(it); R.autoIt = it; }
  ({ teach: renderTeach, meet: renderMeet, choice: renderChoice, road: renderRoad, line: renderLine, build: renderBuild, trace: renderTrace })[it.kind](it);
  if (it.kind === 'teach' || it.kind === 'meet') return;
  if (R.work && it.part) G3.call('focus', it.part);
  $('#sayBtn').onclick = () => { kick(); asked(() => speak(it.say)); };
  $('#sayBtn').classList.toggle('need', quiet() && !!it.hear); // a listening task in quiet mode: the speaker asks to be tapped
  if (it.kind !== 'road' && it.kind !== 'build' && autoSay(it)) setTimeout(() => { if (cur() === it) speak(it.say); }, 350);
  armIdle();
}
function next(it) {
  if (!R || cur() !== it) return;
  const my = R; R.i++; R.locked = true; hideFb(); drive();
  setTimeout(() => { if (R === my) renderCard(); }, reduceMotion ? 150 : 750);
}
function fb(pair, cls = 'try') { const el = $('#fb'); if (!el) return; el.className = `fb on ${cls}`; el.textContent = L() === 'en' ? pair[1] : pair[0]; }
function hideFb() { const el = $('#fb'); if (el) el.className = 'fb'; }
function tryAgain(it) {
  R.tries++; SFX.soft();
  const tr = pick(TRY); fb(tr);
  speak(tr[0]).then(ok => { if (ok && it.help && cur() === it) speak(it.help, 0.85); });
}
async function success(it, before) {
  clearIdle(); SFX.good(); R.locked = true;
  const p = pick(PRAISE); fb(p, 'good');
  const alone = R.tries === 0 && !R.helped; if (before == null) before = it.before;
  record(it, alone); R.done.push(alone); if (alone) R.res[R.i] = 1;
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
  record(it, false); R.done.push(false);
  if (it.probe != null) probed(it, false);
  else if (!R.requeued.has(it.key) && it.level) { R.requeued.add(it.key); R.items.push(mk(it.level, it.unit, 0, it.sub)); }
  if (it.claps) await playClaps(it.claps);
  if (it.part) installPart(it.part);
  await speakSeq(['Uite răspunsul.', it.reveal]); await sleep(600);
  next(it);
}

/* a new part in the workshop: he reads the name first, then the voice says it and what the part does */
function renderMeet(it) {
  const x = PT[it.part0];
  $('#task').innerHTML = `<div class="meet"><p class="kicker" data-t="newPart">${t('newPart')}</p>
    <div class="m-photo">${partPic(x.id, true)}</div>
    <div class="m-word" id="mword">${it.segs.map((sg, k) => `<span class="sy${k % 2 ? ' alt' : ''}">${esc(sg)}</span>`).join('')}</div>
    <p class="m-does">${esc(x.does)}${L() === 'en' ? ` <span class="muted">(${esc(x.en)})</span>` : ''}</p>
    <div class="t-actions"><button type="button" class="say small" id="replay" aria-label="${t('listenAgain')}" hidden>${I.speaker}</button><button type="button" class="btn primary" id="ok">${I.gas}<span data-t="iRead">${t('iRead')}</span></button></div></div>`;
  G3.call('focus', x.id);
  const play = async loud => {
    const run = R.teachRun = (R.teachRun || 0) + 1, sy = $$('#mword .sy');
    for (let k = 0; k < sy.length; k++) { if (!R || R.teachRun !== run || cur() !== it) return; sy.forEach((el, j) => el.classList.toggle('lit', j <= k)); await sleep(reduceMotion ? 60 : 420); }
    if (!R || R.teachRun !== run || cur() !== it) return;
    await (loud ? asked(() => speakSeq(it.lines)) : speakSeq(it.lines));
  };
  $('#replay').onclick = () => play(true);
  // silent at first: he reads the name. "Am citit" brings the voice as the confirmation, then the button moves on.
  let heard = quiet(); // quiet mode: nothing is said unasked, so there is nothing to wait for; the speaker is the help
  if (heard) { const sp = $('#ok span'); sp.dataset.t = 'next'; sp.textContent = t('next'); $('#replay').hidden = false; }
  $('#ok').onclick = () => {
    if (!heard) { heard = true; hush(); const sp = $('#ok span'); sp.dataset.t = 'next'; sp.textContent = t('next'); $('#replay').hidden = false; play(false); return; }
    hush(); S.partSeen[x.id] = (S.partSeen[x.id] || 0) + 1; save(); next(it);
  };
  if (!quiet() && firstTimes('meet')) setTimeout(() => { if (cur() === it && !heard) speak('Citește numele piesei. Apoi apasă pe buton.'); }, 600);
}

/* teach cards */
function renderTeach(it) {
  $('#task').innerHTML = `<div class="teach"><p class="kicker" data-t="${it.kicker || 'learn'}">${t(it.kicker || 'learn')}</p>${it.visual ? `<div class="t-visual">${it.visual}</div>` : ''}
    <ol class="t-lines">${it.lines.map((ln, k) => ln.quiet ? '' : `<li data-k="${k}">${esc(ln[L()])}</li>`).join('')}</ol>
    <div class="t-actions"><button type="button" class="say small" id="replay" aria-label="${t('listenAgain')}">${I.speaker}</button><button type="button" class="btn primary" id="ok">${I.gas}<span data-t="gotit">${t('gotit')}</span></button></div></div>`;
  $('#replay').onclick = () => playTeach(it, true);
  $('#replay').classList.toggle('need', quiet());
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
  $('#task').innerHTML = `${promptRow(it)}${it.stage ? `<div class="stage">${it.stage}</div>` : ''}
    ${it.claps ? `<button type="button" class="btn ghost clap-btn" id="clapBtn"><span class="beats" aria-hidden="true"><i></i><i></i></span><span data-t="clapWithMe">${t('clapWithMe')}</span></button>` : ''}
    <div class="opts${signs ? ' signs' : ' cards'}${stack ? ' stack' : ''}">${it.opts.map(o => `<button type="button" class="opt" data-id="${esc(o.id)}">${signs ? ART.sign(o.html) : o.html}</button>`).join('')}</div>`;
  $$('.opt').forEach(b => b.onclick = () => choose(b, it));
  if (it.claps) $('#clapBtn').onclick = () => { kick(); playClaps(it.claps, true); };
  if (it.count) { let k = 0; $$('.stage .obj:not(.gone)').forEach(o => o.onclick = () => { kick(); if (o.classList.contains('lit')) return; o.classList.add('lit'); k++; o.dataset.n = k; speak(String(k)); }); }
}
function choose(btn, it, before) {
  if (R.locked || btn.disabled) return; kick();
  if (btn.dataset.id === String(it.ans)) { btn.classList.add('good'); return success(it, before); }
  btn.classList.add('bad'); btn.disabled = true;
  if (R.tries >= 1) { R.tries++; const ok = $$('.opt').find(b => b.dataset.id === String(it.ans)); if (ok) ok.classList.add('show'); SFX.soft(); return reveal(it); }
  tryAgain(it);
}
async function playClaps(sylls, loud) {
  for (const s of sylls) { if (!R) return; SFX.clap(loud); bounce($('.stage .pic')); await (loud ? asked(() => speak(s, 0.9)) : speak(s, 0.9)); await sleep(180); }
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
    $('#sayBtn').onclick = () => { kick(); asked(() => speak(it.say)); };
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
    <div class="nline" style="--n:${n}"><div class="nl-road"></div>${stops.map(k => `<button type="button" class="stop" data-k="${k}"${it.mode !== 'find' ? ' disabled' : ''}>${k}</button>`).join('')}
      <span class="nl-car" id="nlcar" style="--k:${R.pos}" aria-hidden="true">${veh('car')}</span></div>
    ${it.mode !== 'find' ? `<button type="button" class="gas" id="gas">${I.gas}<span data-t="gas">${t('gas')}</span></button>` : ''}`;
  const car = $('#nlcar');
  const move = k => { R.pos = k; car.style.setProperty('--k', k); car.classList.add('driving'); setTimeout(() => car.classList.remove('driving'), 500); };
  const stopsEl = $$('.stop');
  stopsEl.forEach(b => b.onclick = () => {
    if (R.locked || b.disabled) return; kick();
    const k = +b.dataset.k;
    if (String(k) === it.ans) { b.classList.add('good'); if (it.mode === 'find') move(k); $('#lres') && ($('#lres').textContent = k); return success(it, String(k) + '.'); }
    b.classList.add('bad'); b.disabled = true;
    if (R.tries >= 1) { R.tries++; SFX.soft(); const ok = stopsEl[+it.ans]; ok.classList.add('show'); if (it.mode === 'find') move(+it.ans); return reveal(it); }
    tryAgain(it);
  });
  if (it.mode !== 'find') $('#gas').onclick = async () => {
    if (R.hopsLeft <= 0 || R.locked) return; kick(); SFX.pop();
    R.hopsLeft--; move(R.pos + it.step);
    $$('#hops span')[it.hops - R.hopsLeft - 1].classList.add('on');
    await speak(String(R.pos));
    if (R.hopsLeft === 0 && cur() === it) {
      $('#gas').remove(); stopsEl.forEach(b => { b.disabled = false; });
      const q = $('.ask') || document.createElement('p'); q.className = 'ask'; q.dataset.t = 'where'; q.textContent = t('where'); $('.nline').after(q);
      if (autoSay(it)) speak('Unde a ajuns mașina? Atinge numărul.');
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
    $('#build').innerHTML = `<div class="trailer${it.words ? ' words' : ''}${it.letters ? ' letters' : ''}${!it.words && !it.letters && it.target.length >= 5 ? ' many' : ''}"><div class="slots">${html}</div><div class="axle" aria-hidden="true"><i></i><i></i></div></div>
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
  $('#task').innerHTML = `${promptRow(it)}<div class="trace" id="trace"><canvas id="cv" aria-label="${esc(it.glyph)}"></canvas><span class="atv" id="atv" aria-hidden="true">${veh('atv', '#F2A93B')}</span></div>
    <div class="t-actions"><button type="button" class="btn ghost" id="clr"><span data-t="clear">${t('clear')}</span></button></div>`;
  const cv = $('#cv'), size = Math.min(300, $('#task').clientWidth - 24, Math.round(innerHeight * 0.42)), dpr = window.devicePixelRatio || 1;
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
  const paint = () => { g.clearRect(0, 0, size, size); g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = mud; g.fillText(it.glyph, size / 2, y); };
  paint();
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
    if (off > 0.35 && samples > 20) { R.tries++; SFX.soft(); fb(['Rămâi pe traseu. Mai încearcă.', 'Stay on the trail. Try again.']); speak('Rămâi pe traseu. Mai încearcă.'); setTimeout(reset, 500); return; }
    if (cov >= (strokes > 8 ? 0.62 : 0.72)) success(it);
  };
  cv.addEventListener('pointerdown', e => { if (R.locked) return; e.preventDefault(); kick(); cv.setPointerCapture(e.pointerId); drawing = true; last = pos(e); seg(last, last); });
  cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); seg(last, p); last = p; });
  const end = () => { if (!drawing) return; drawing = false; judge(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  $('#clr').onclick = () => { kick(); reset(); };
  R.autoTrace = () => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < step * 3) seg(a, b); else seg(b, b); } judge(); }; // used by the test walk
}

/* end of a ride: the lap is complete, the collection moves on, a movement break */
function finishRide() {
  clearIdle(); S.rides++; sessionRides++;
  const sub = R.sub, work = R.work, station = R.station;
  const perfect = !work && R.done.length >= 3 && R.done.every(Boolean);
  const stDone = work && PARTS.filter(x => x.st === station).every(x => S.build.parts.includes(x.id));
  let carDone = false;
  if (work && S.build.parts.length >= PARTS.length) { carDone = true; S.build.done++; }
  const col = advanceCollection(), up = work ? null : adjustLevel(sub);
  save();
  const many = sessionRides >= 3, br = pick(BREAKS);
  lap(); SFX.fanfare();
  // the finished car comes down from the lift, the engine starts and it drives off
  if (carDone) { G3.call('lower'); SFX.air(); setTimeout(() => { SFX.rev(true); G3.call('drive', 2.8); }, 1600); }
  const title = carDone ? t('carDone') : work && stDone ? t('stationDone') : perfect ? t('perfect') : t('finished');
  const draw = () => {
    $('#task').className = 'task k-end';
    $('#task').innerHTML = `<div class="end"><p class="kicker${perfect ? ' gold' : ''}">${work && !carDone ? esc(STATIONS[station][L()]) : t(sub)}</p><h1>${title}</h1>
      ${col.won ? `<div class="reward won"><p class="kicker gold">${t('newCar')}</p>${carCard(col.won, { big: true })}</div>`
        : col.next ? `<div class="reward"><p class="kicker">${t('nextCar')}</p>${carCard(col.next, { pips: col.k })}</div>`
        : `<p class="muted">${t('allCars')}</p>`}
      ${up ? `<p class="lvl">${t('newLevel')}: <strong>${esc(up[L()])}</strong></p>` : ''}
      <div class="break"><span class="b-ic" aria-hidden="true">${ART.icon(br.ic)}</span><div><p class="kicker">${t('pause')}</p><p>${esc(many ? t('longBreak') : br[L()])}</p></div></div>
      <div class="actions"><button type="button" class="btn primary" id="again">${I.gas}<span>${t('again')}</span></button><a class="btn ghost" href="#/">${t('home')}</a></div></div>`;
    $('#again').onclick = () => { hush(); startRide(nextRide()); };
    const lp = $('.lang'); if (lp) lp.outerHTML = langPill();
    bindCards();
  };
  R.items = []; R.i = 0; R.endDraw = draw;
  draw();
  if (carDone) { S.build.parts = []; save(); } // the next workshop ride starts a new car
  const colSay = col.won ? [`Mașină nouă în colecție!`, ...carSay(col.won)] : col.next ? ['Încă puțin și primești o mașină nouă.'] : [];
  const head = carDone ? 'Mașina e gata! Ai construit-o tu.' : work && stDone ? 'Etapă terminată!' : perfect ? 'Cursă perfectă! Ai făcut totul singur.' : 'Cursă terminată!';
  speakSeq([head, ...colSay, up ? 'Ai trecut la un nivel nou.' : '', 'Acum, o pauză.', many ? 'Ai condus mult azi. Fă o pauză mai lungă.' : br.ro]);
}

/* idle nudge: if nothing happens for a while, say the task once more */
function armIdle() { clearIdle(); if (!R) return; const it = cur(); if (!it) return; R.idleT = setTimeout(() => { if (cur() === it && !R.idleUsed && !R.locked) { R.idleUsed = true; speakSeq(autoSay(it) ? ['Ascultă din nou.', it.say] : [it.say]); } }, it.kind === 'meet' || it.kind === 'teach' ? 60000 : autoSay(it) ? 25000 : 15000); }
function clearIdle() { if (R && R.idleT) clearTimeout(R.idleT); }
function kick() { if (R && !R.idleUsed) armIdle(); }

/* ---------- adults ---------- */
function renderAdults() {
  R = null; document.body.dataset.sub = '';
  const en = L() === 'en';
  const T = en
    ? { title: 'For adults', where: 'Where he is', whereHelp: 'The first ride on each track looks for his level: it climbs for as long as he answers alone, first try. After that the app moves up by itself at 80% right answers and steps back quietly below 60%. You can choose another level here.', speed: 'Voice speed', slow: 'Slow', normal: 'Normal', sound: 'Sound effects', soundHelp: 'Engine, tools and bells are off until you turn them on here.', on: 'On', off: 'Off', talk: 'When it talks', talkHelp: 'Quiet is the default: the voice plays only when he taps the speaker, a syllable or a word. With headphones nobody else hears even that.', talkAsk: 'Only on a tap', talkAuto: 'By itself', voice: 'Voice', test: 'Test the voice', how: 'How it works', backup: 'Backup', exp: 'Save progress', imp: 'Load progress', reset: 'Start from the beginning', resetQ: 'Delete all progress and cars on this device?' }
    : { title: 'Pentru adulți', where: 'Unde a ajuns', whereHelp: 'Prima cursă de pe fiecare pistă îi caută nivelul: urcă atât timp cât răspunde singur, din prima încercare. După aceea aplicația trece singură la nivelul următor la 80% răspunsuri corecte și coboară discret un nivel sub 60%. Aici puteți alege alt nivel.', speed: 'Viteza vocii', slow: 'Încet', normal: 'Normal', sound: 'Efecte sonore', soundHelp: 'Motorul, sculele și clopoțeii nu se aud până nu le pornești aici.', on: 'Pornite', off: 'Oprite', talk: 'Când vorbește', talkHelp: 'În mod normal aplicația tace: vocea se aude doar când copilul atinge difuzorul, o silabă sau un cuvânt. Cu căști nu o aude nimeni altcineva.', talkAsk: 'Doar la atingere', talkAuto: 'Singură', voice: 'Vocea', test: 'Ascultă vocea', how: 'Cum funcționează', backup: 'Copie de siguranță', exp: 'Salvează progresul', imp: 'Încarcă progresul', reset: 'Începe de la zero', resetQ: 'Ștergeți tot progresul și mașinile de pe acest aparat?' };
  const how = en
    ? ['The app is quiet. The voice plays only when he taps the speaker, a syllable or a word; everything else is on screen to read. The points below about the voice describe the setting "By itself".', 'He reads first. The voice never reads a word or sentence before he has answered; it says it after, as confirmation. Only listening tasks (find the letter you hear, dictation) are spoken straight away.',
      'Help is there when he asks: a tap on a syllable or word says it. A task solved with help or on a second try comes back sooner; a task read alone turns its piece of the lap gold.',
      'A new instruction is spoken at most three times (in the setting "By itself"); after that he reads it, and the speaker button says it if he is stuck.',
      'Reading goes piece by piece: each syllable he reads stays lit and the word grows (ma, mași, mașină), so he does not lose the first part. Every word ends with "what did you read?" and a picture.',
      'The Start button picks the ride: reading and writing come twice as often as the workshop and numbers. A ride is about six short tasks, then a movement break. Three rides uncover the next real car, and in the collection he picks the car he rides for.',
      'In the workshop he builds the 3D car in six stages, eighteen parts, in the order a real car is built. Each new part shows its photo, its name to read, and what it does.',
      'A new letter or word comes up three times in its first ride, with less help each time. Practice tasks (counting, clapping syllables) show a different item every time. Mistakes come back in the same ride and on the next days.',
      'No timers, no lives, no scores against others, no ads, no account. Everything stays on this device.']
    : ['Aplicația tace. Vocea se aude doar când el atinge difuzorul, o silabă sau un cuvânt; restul este scris pe ecran, de citit. Ce urmează despre voce descrie setarea „Singură”.', 'Citește întâi el. Vocea nu citește niciodată un cuvânt sau o propoziție înaintea lui; o spune după răspuns, ca întărire. Doar sarcinile de ascultare (găsește litera pe care o auzi, dictare) sunt spuse de la început.',
      'Ajutorul vine când îl cere: o atingere pe o silabă sau pe un cuvânt o spune cu voce tare. O sarcină rezolvată cu ajutor sau din a doua încercare revine mai repede; una citită singur colorează bucata de tur în auriu.',
      'O instrucțiune nouă este spusă cel mult de trei ori (în setarea „Singură”); apoi o citește el, iar butonul cu difuzor o spune dacă se blochează.',
      'Cititul merge bucată cu bucată: fiecare silabă citită rămâne aprinsă și cuvântul crește (ma, mași, mașină), ca să nu uite începutul. Fiecare cuvânt se încheie cu „ce ai citit?” și o imagine.',
      'Butonul Start alege cursa: cititul și scrisul vin de două ori mai des decât atelierul și numerele. O cursă are cam șase sarcini scurte, apoi o pauză de mișcare. Trei curse descoperă următoarea mașină adevărată, iar în colecție își alege singur mașina pentru care merge.',
      'În atelier construiește mașina 3D în șase etape, optsprezece piese, în ordinea în care se construiește o mașină adevărată. Fiecare piesă nouă își arată fotografia, numele de citit și la ce folosește.',
      'O literă sau un cuvânt nou apare de trei ori în prima cursă, de fiecare dată cu mai puțin ajutor. La exerciții (numărat, bătut silabele) fiecare sarcină are alt cuvânt sau alt număr. Greșelile revin în aceeași cursă și în zilele următoare.',
      'Fără cronometru, fără vieți, fără clasamente, fără reclame, fără cont. Totul rămâne pe acest aparat.'];
  const voiceLine = Clips.map ? (en ? 'Recorded Romanian voice (Azure, Emil). The device voice is only a fallback.' : 'Voce românească înregistrată (Azure, Emil). Vocea aparatului e doar de rezervă.') : Voice.v ? `${esc(Voice.v.name)} (${esc(Voice.v.lang)})` : `<span class="warn">${t('noVoice')}</span> ${en ? 'On Android: Settings, Google text-to-speech, install Romanian. On iPhone or iPad: Settings, Accessibility, Spoken Content, Voices, Romanian.' : 'Pe Android: Setări, Google Text-to-speech, instalați limba română. Pe iPhone sau iPad: Setări, Accesibilitate, Conținut vorbit, Voci, Română.'}`;
  const SUBN = en ? { citire: 'Reading', matematica: 'Numbers', scriere: 'Writing' } : { citire: 'Citire', matematica: 'Numere', scriere: 'Scriere' };
  view.innerHTML = `
    <header class="top"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.back}</a>${langPill()}</header>
    <section class="adults-page"><h1>${T.title}</h1>
      <h2>${T.where}</h2><p class="muted">${T.whereHelp}</p>
      ${SUBS.map(s => `<label class="row"><span>${SUBN[s]}</span><select data-sub="${s}">${LEVELS[s].map((lv, k) => `<option value="${k}"${k === S.lv[s] ? ' selected' : ''}>${k + 1}. ${esc(lv[L()])}</option>`).join('')}</select></label>`).join('')}
      <h2>${T.speed}</h2><div class="segctl" role="group"><button type="button" data-rate="slow" aria-pressed="${S.rate === 'slow'}">${T.slow}</button><button type="button" data-rate="normal" aria-pressed="${S.rate !== 'slow'}">${T.normal}</button></div>
      <h2>${T.sound}</h2><p class="muted">${T.soundHelp}</p><div class="segctl" role="group"><button type="button" data-mute="0" aria-pressed="${!S.mute}">${T.on}</button><button type="button" data-mute="1" aria-pressed="${!!S.mute}">${T.off}</button></div>
      <h2>${T.talk}</h2><p class="muted">${T.talkHelp}</p><div class="segctl" role="group"><button type="button" data-talk="ask" aria-pressed="${S.talk !== 'auto'}">${T.talkAsk}</button><button type="button" data-talk="auto" aria-pressed="${S.talk === 'auto'}">${T.talkAuto}</button></div>
      <h2>${T.voice}</h2><p>${voiceLine}</p><button type="button" class="btn ghost" id="test">${I.speaker}<span>${T.test}</span></button>
      <h2>${T.how}</h2><ul class="how">${how.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h2>${T.backup}</h2><div class="btns"><button type="button" class="btn ghost" id="exp">${T.exp}</button><label class="btn ghost">${T.imp}<input type="file" id="imp" accept="application/json" hidden></label></div>
      <button type="button" class="btn danger" id="reset">${T.reset}</button>
      <p class="muted small">Turbo ${APP_VERSION}</p>
      <p class="credit">3D cars: models shared by their authors on Sketchfab (CC BY), <a href="models/credits.html">credits</a>. Photos: Wikimedia Commons, <a href="pics/credits.html">credits</a>. Sounds: <a href="sfx/credits.html">credits</a>.</p>
    </section>`;
  $$('select[data-sub]').forEach(sel => sel.onchange = () => { const s = sel.dataset.sub; S.lv[s] = +sel.value; (S.placed || (S.placed = {}))[s] = true; S.hist[levelOf(s).id] = []; save(); toast('✓'); });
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
  if (p === 'cursa' && SUBS.includes(a)) return startRide(a);
  if (p === 'atelier') return startRide('atelier');
  if (p === 'pornim') return startRide(nextRide());
  if (p === 'colectie') return renderShowroom();
  if (p === 'adulti') return renderAdults();
  renderHome();
}
window.addEventListener('hashchange', route);
route();
window.PCP = { get R() { return R; }, get S() { return S; }, LEVELS, pickRound, cur, G3, nextRide };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
