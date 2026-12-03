'use strict';
// Turbo: reading, numbers and writing by ear, for a 9-year-old who loves real cars.
// A dark garage with a 3D car, rides that are short lessons (the car only moves between
// tasks), a workshop where he builds the car part by part, and a collection of real cars.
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
  },
};
const t = k => STR[L()][k] ?? STR.ro[k];
const PRAISE = [['Bravo!', 'Well done!'], ['Foarte bine!', 'Very good!'], ['Super!', 'Super!'], ['Ai reușit!', 'You did it!'], ['Excelent!', 'Excellent!'], ['Ca un campion!', 'Like a champion!']];
const TRY = [['Mai încearcă.', 'Try again.'], ['Aproape! Mai încearcă o dată.', 'Almost! Try once more.']];
const TRACK_SAY = { citire: 'Citim. Pornim!', matematica: 'Socotim. Pornim!', scriere: 'Scriem. Pornim!', atelier: 'Atelierul. Construim mașina.' };
const TRACK_IC = { citire: 'Aa', matematica: '12', scriere: '✎' };
const nm2 = pair => pair[L() === 'en' ? 1 : 0];
const carOf = id => CARS.find(c => c.id === id);
const de = n => (n % 100 >= 1 && n % 100 <= 19 ? '' : 'de '); // "570 de cai putere", "110 cai putere"
const carSay = c => [`${c.name}, din ${c.year}.`, `${c.cp} ${de(c.cp)}cai putere.`];
const fallbackCar = () => `<div class="fallback" aria-hidden="true">${ART.draw('car', { col: S.paint })}</div>`;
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
  const maxNew = lv.maxNew || (seen.length >= 3 ? 1 : 2);
  const fresh = unseen.slice(0, maxNew);
  let left = ROUND - nReview - fresh.length * 3;
  const score = u => { const st = S.units[ukey(lv, u)]; return st.b + (st.d > d ? 3 : 0) + Math.random(); };
  for (const u of seen.map(u => [u, score(u)]).sort((a, b) => a[1] - b[1]).map(x => x[0])) { if (left <= 0) break; body.push(mk(lv, u, 2, sub)); left--; }
  while (left > 0 && lv.units.length) { body.push(mk(lv, pick(seen.length ? seen : lv.units), 2, sub)); left--; }
  const seq = [...head];
  fresh.forEach(u => { if (lv.teachUnit) seq.push(Object.assign(lv.teachUnit(u), { sub })); seq.push(mk(lv, u, 0, sub)); });
  const rest = shuffle(body);
  fresh.forEach((u, j) => rest.splice(Math.min(rest.length, 1 + j), 0, mk(lv, u, 1, sub)));
  fresh.forEach(u => rest.push(mk(lv, u, 2, sub)));
  return [...seq, ...rest];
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
function advanceCollection() {
  const nextCar = CARS.find(c => !S.cars.includes(c.id));
  if (!nextCar) return { all: true };
  S.carRides = (S.carRides || 0) + 1;
  if (S.carRides >= RIDES_PER_CAR) { S.carRides = 0; S.cars.push(nextCar.id); return { won: nextCar }; }
  return { next: nextCar, k: S.carRides };
}
function carCard(c, opts = {}) {
  const own = S.cars.includes(c.id);
  return `<button type="button" class="card${own ? ' own' : ''}${opts.big ? ' big' : ''}" data-car="${c.id}">
    ${ART.silhouette(c.body, c.col, !own)}<span class="n">${esc(c.name)}</span><span class="y">${c.year}</span>
    ${opts.big && own ? `<span class="spec"><span>${c.year}</span><span>${esc(c.eng)}</span><span>${c.cp} CP</span></span>` : ''}
    ${opts.pips != null ? `<span class="pips" aria-hidden="true">${Array.from({ length: RIDES_PER_CAR }, (_, k) => `<i class="${k < opts.pips ? 'on' : ''}"></i>`).join('')}</span>` : ''}</button>`;
}
function bindCards() {
  $$('.card[data-car]').forEach(b => b.onclick = () => {
    const c = carOf(b.dataset.car); SFX.pop();
    speakSeq(S.cars.includes(c.id) ? carSay(c) : [c.name, 'O câștigi dacă mai faci curse.']);
  });
}
const partsRow = (cls = '') => `<div class="parts-row ${cls}" aria-hidden="true">${PARTS.map(x => `<span class="${S.build.parts.includes(x.id) ? 'on' : ''}" data-p="${x.id}">${ART.partIcon(x.id)}</span>`).join('')}</div>`;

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
document.addEventListener('click', e => { const w = e.target.closest('.w[data-say]'); if (w) { kick(); speak(w.dataset.say); } });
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
function renderHome() {
  R = null; document.body.dataset.sub = '';
  const f = carOf('f458'), nextCar = CARS.find(c => !S.cars.includes(c.id));
  view.innerHTML = `
    <header class="top">${mark()}${langPill()}</header>
    <section class="stage3d show" id="st3">${fallbackCar()}
      <div class="loading" data-t="loading">${t('loading')}</div>
      <div class="hint">${I.spin}<span data-t="spin">${t('spin')}</span></div>
      <div class="plate"><div class="name">${esc(f.name)}</div><div class="spec"><span>${f.year}</span><span>${f.eng}</span><span>${f.cp} CP</span></div></div>
      <button type="button" class="engine" id="engine" aria-label="${t('start')}">${I.power}</button>
    </section>
    <div class="paints" role="group">${PAINTS.map(([c, ro, en]) => `<button type="button" data-paint="${c}" style="--sw:${c}" aria-label="${esc(L() === 'en' ? en : ro)}" aria-pressed="${S.paint === c}"></button>`).join('')}</div>
    <a class="work-card" href="#/atelier"><span class="wc-txt"><b data-t="atelier">${t('atelier')}</b><small data-t="atelierSub">${t('atelierSub')}</small></span><span class="go" aria-hidden="true">${I.next}</span>${partsRow()}</a>
    <h2 data-t="pickRace">${t('pickRace')}</h2>
    <nav class="tracks">${SUBS.map(s => `<a class="track" data-s="${s}" href="#/cursa/${s}"><span class="bar"></span><span class="ic" aria-hidden="true">${TRACK_IC[s]}</span><span class="tt"><b data-t="${s}">${t(s)}</b><small data-t="${s}Sub">${t(s + 'Sub')}</small></span><span class="go" aria-hidden="true">${I.next}</span></a>`).join('')}</nav>
    <h2 data-t="collection">${t('collection')}</h2>
    <div class="shelf">${CARS.map(c => carCard(c, { pips: nextCar && c.id === nextCar.id ? S.carRides : null })).join('')}</div>
    <footer class="foot"><button type="button" id="adults" class="adults">${I.gear}<span data-t="adults">${t('adults')}</span></button>
      <p class="credit">3D: Ferrari 458 Italia, model by vicent091036 (Sketchfab), from the three.js examples. Photos: Wikimedia Commons, <a href="pics/credits.html">credits</a>.</p></footer>`;
  G3.show($('#st3'), 'show', { paint: S.paint });
  $('#engine').onclick = () => { SFX.rev(true); G3.call('drive', 2.8); bounce($('#engine')); };
  $$('[data-paint]').forEach(b => b.onclick = () => {
    S.paint = b.dataset.paint; save(); G3.call('paint', S.paint); SFX.pop();
    $$('[data-paint]').forEach(x => x.setAttribute('aria-pressed', x === b));
    const fb2 = $('#st3 .fallback'); if (fb2) fb2.innerHTML = ART.draw('car', { col: S.paint });
    speak(PAINTS.find(x => x[0] === S.paint)[1]);
  });
  bindCards();
  holdToOpen($('#adults'), () => { location.hash = '#/adulti'; });
}
function bounce(el) { if (reduceMotion || !el) return; el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); }
window.addEventListener('g3d-model', () => { $$('.stage3d').forEach(el => el.classList.add('live')); });

/* ---------- a ride ---------- */
let R = null;
let sessionRides = 0;
const cur = () => (R && R.items ? R.items[R.i] : null);
function startRide(sub) {
  hush(); clearIdle();
  const work = sub === 'atelier';
  R = { sub, work, items: work ? workRound() : pickRound(sub), i: 0, requeued: new Set(), done: [] };
  const my = R;
  document.body.dataset.sub = sub;
  view.innerHTML = `<div class="ride${work ? ' work' : ''}">
    <header class="rtop"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.back}</a><span class="r-title" data-t="${sub}">${t(sub)}</span>${langPill()}</header>
    <div class="stage3d ${work ? 'lift' : 'strip'}" id="st3" aria-hidden="true">${fallbackCar()}
      ${work ? partsRow('on-stage') : '<div class="lap" id="lap"></div>'}
      <div class="lights" id="lights"><span></span><span></span><span></span></div></div>
    <section class="task" id="task"></section>
    <div class="fb" id="fb" role="status" aria-live="polite"></div></div>`;
  G3.show($('#st3'), work ? 'lift' : 'strip', { paint: S.paint, parts: work ? S.build.parts : null });
  lap();
  intro(my).then(() => { if (R === my) renderCard(); });
}
function workRound() {
  const out = [];
  if (!S.seenWork) out.push(Object.assign(workTeach(), { sub: 'atelier', workTeach: true }));
  for (let k = S.build.parts.length, n = 0; k < PARTS.length && n < 6; k++, n++) out.push(workTask(k, n));
  return out;
}
function lap() {
  const el = $('#lap'); if (!el || !R) return;
  el.innerHTML = R.items.map((_, k) => `<i class="${k < R.i ? 'on' : ''}"></i>`).join('');
}
async function intro(my) {
  const lights = $('#lights'), ls = $$('#lights span');
  let skip = false; lights.onclick = () => { skip = true; };
  lights.classList.add('on');
  speak(TRACK_SAY[my.sub]);
  for (let k = 0; k < 3 && !skip; k++) { await sleep(reduceMotion ? 200 : 600); if (R !== my) return; ls[k].classList.add('red'); SFX.beep(); }
  await sleep(skip ? 0 : 500); if (R !== my) return;
  ls.forEach(l => { l.classList.remove('red'); l.classList.add('green'); }); SFX.beep(true);
  await sleep(450); if (R !== my) return;
  lights.classList.remove('on');
}
// Between tasks only: the car drives a stretch and the lap bar fills one more segment.
function drive() {
  lap(); SFX.rev();
  if (!R || !R.work) G3.call('drive', reduceMotion ? 0.5 : 1.1);
}
// Workshop: the part goes on the car with a rattle and a clunk.
function installPart(id) {
  if (!S.build.parts.includes(id)) { S.build.parts.push(id); save(); }
  SFX.clunk();
  const el = $(`.parts-row [data-p="${id}"]`); if (el) el.classList.add('on');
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
  const it = cur(); R.tries = 0; R.locked = false; R.idleUsed = false; R.autoTrace = null;
  const task = $('#task'); task.className = `task k-${it.kind}`;
  ({ teach: renderTeach, choice: renderChoice, road: renderRoad, line: renderLine, build: renderBuild, trace: renderTrace })[it.kind](it);
  if (it.kind === 'teach') return;
  $('#sayBtn').onclick = () => { kick(); speak(it.say); };
  if (it.kind !== 'road' && it.kind !== 'build') setTimeout(() => { if (cur() === it) speak(it.say); }, 350);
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
  record(it, R.tries === 0); R.done.push(R.tries === 0);
  if (it.claps) await playClaps(it.claps);
  const inst = it.part ? installPart(it.part) : null;
  await Promise.race([speakSeq([before, p[0], it.after]), sleep(5200)]);
  if (inst) await Promise.race([inst, sleep(1200)]);
  await sleep(250);
  next(it);
}
async function reveal(it) {
  clearIdle(); R.locked = true; fb(['Uite răspunsul.', 'Here is the answer.'], 'show');
  record(it, false); R.done.push(false);
  if (!R.requeued.has(it.key) && it.level) { R.requeued.add(it.key); R.items.push(mk(it.level, it.unit, 0, it.sub)); }
  if (it.claps) await playClaps(it.claps);
  if (it.part) installPart(it.part);
  await speakSeq(['Uite răspunsul.', it.reveal]); await sleep(600);
  next(it);
}

/* teach cards */
function renderTeach(it) {
  $('#task').innerHTML = `<div class="teach"><p class="kicker" data-t="${it.kicker || 'learn'}">${t(it.kicker || 'learn')}</p>${it.visual ? `<div class="t-visual">${it.visual}</div>` : ''}
    <ol class="t-lines">${it.lines.map((ln, k) => ln.quiet ? '' : `<li data-k="${k}">${esc(ln[L()])}</li>`).join('')}</ol>
    <div class="t-actions"><button type="button" class="say small" id="replay" aria-label="${t('listenAgain')}">${I.speaker}</button><button type="button" class="btn primary" id="ok">${I.gas}<span data-t="gotit">${t('gotit')}</span></button></div></div>`;
  $('#replay').onclick = () => playTeach(it);
  $('#ok').onclick = () => { hush(); if (it.levelTeach) { S.seenLevel[it.levelTeach] = true; save(); } if (it.workTeach) { S.seenWork = true; save(); } next(it); };
  setTimeout(() => { if (cur() === it) playTeach(it); }, 350);
}
async function playTeach(it) {
  const run = R.teachRun = (R.teachRun || 0) + 1;
  const objsEl = $$('.t-visual .obj');
  objsEl.forEach(o => o.classList.remove('lit'));
  for (let k = 0; k < it.lines.length; k++) {
    if (!R || R.teachRun !== run || cur() !== it) return;
    const ln = it.lines[k];
    $$('.t-lines li').forEach(li => li.classList.toggle('on', +li.dataset.k === k));
    if (ln.hl != null && objsEl[ln.hl]) objsEl[ln.hl].classList.add('lit');
    if (!(await speak(ln.ro))) return;
    await sleep(ln.quiet ? 120 : 260);
  }
  $$('.t-lines li').forEach(li => li.classList.remove('on'));
}

/* choice: road signs or picture cards */
const isSignOpt = o => /class="(num|wd|glyph)/.test(o.html);
function renderChoice(it) {
  const signs = isSignOpt(it.opts[0]);
  $('#task').innerHTML = `${promptRow(it)}${it.stage ? `<div class="stage">${it.stage}</div>` : ''}
    ${it.claps ? `<button type="button" class="btn ghost clap-btn" id="clapBtn"><span aria-hidden="true">👏</span><span data-t="clapWithMe">${t('clapWithMe')}</span></button>` : ''}
    <div class="opts${signs ? ' signs' : ' cards'}">${it.opts.map(o => `<button type="button" class="opt" data-id="${esc(o.id)}">${signs ? ART.sign(o.html) : o.html}</button>`).join('')}</div>`;
  $$('.opt').forEach(b => b.onclick = () => choose(b, it));
  if (it.claps) $('#clapBtn').onclick = () => { kick(); playClaps(it.claps); };
  if (it.count) { let k = 0; $$('.stage .obj:not(.gone)').forEach(o => o.onclick = () => { kick(); if (o.classList.contains('lit')) return; o.classList.add('lit'); k++; speak(String(k)); }); }
}
function choose(btn, it, before) {
  if (R.locked || btn.disabled) return; kick();
  if (btn.dataset.id === String(it.ans)) { btn.classList.add('good'); return success(it, before); }
  btn.classList.add('bad'); btn.disabled = true;
  if (R.tries >= 1) { R.tries++; const ok = $$('.opt').find(b => b.dataset.id === String(it.ans)); if (ok) ok.classList.add('show'); SFX.soft(); return reveal(it); }
  tryAgain(it);
}
async function playClaps(sylls) {
  for (const s of sylls) { if (!R) return; SFX.clap(); bounce($('.stage .pic')); await speak(s, 0.9); await sleep(180); }
}

/* road: read the word piece by piece; what has been read stays lit (cumulative blending) */
function renderRoad(it) {
  R.step = 0; R.roadDone = false;
  it.help = it.help || (it.join ? it.word : `${it.segs.join(', ')}. ${it.word}.`);
  const sofar = () => it.segs.slice(0, R.step + 1).join(it.join);
  const draw = () => {
    $('#task').innerHTML = `${promptRow(it)}
      <button type="button" class="readout${it.join ? ' sent' : ''}" id="readout">${esc(R.roadDone ? it.word : sofar())}</button>
      <div class="sroad${it.join ? ' words' : ''}">${it.segs.map((s, k) => `<button type="button" class="seg${k <= R.step ? ' lit' : ''}${k === R.step && !R.roadDone ? ' now' : ''}" data-k="${k}"${k > R.step ? ' disabled' : ''}>${k === R.step && !R.roadDone ? `<span class="mini" aria-hidden="true">${veh('car')}</span>` : ''}<span class="sg">${k <= R.step ? esc(s) : ''}</span></button>`).join('')}<span class="s-flag" aria-hidden="true">🏁</span></div>
      ${R.roadDone
        ? `<p class="ask" data-t="whatRead">${t('whatRead')}</p><div class="opts cards">${it.opts.map(o => `<button type="button" class="opt" data-id="${esc(o.id)}">${o.html}</button>`).join('')}</div>`
        : `<button type="button" class="gas" id="gas">${I.gas}<span data-t="gas">${t('gas')}</span></button>`}`;
    $('#sayBtn').onclick = () => { kick(); speak(it.say); };
    $('#readout').onclick = () => { kick(); speak(R.roadDone ? it.word : sofar()); };
    $$('.seg').forEach(b => b.onclick = () => { kick(); if (!b.disabled) speak(it.segs[+b.dataset.k]); });
    if (R.roadDone) $$('.opt').forEach(b => b.onclick = () => choose(b, it, it.model ? '' : `${cap1(it.word)}.`));
    else $('#gas').onclick = gas;
  };
  const gas = async () => {
    if (R.locked) return; kick(); SFX.rev();
    if (R.step < it.segs.length - 1) {
      R.step++; draw();
      if (it.model) await speakSeq(it.join ? [it.segs[R.step]] : [it.segs[R.step], sofar()], 0.9);
    } else {
      R.roadDone = true; draw();
      if (it.model) await speakSeq([`${cap1(it.word)}.`, 'Ce ai citit? Alege imaginea.']);
      else speak('Ce ai citit? Alege imaginea.');
    }
  };
  draw();
  setTimeout(async () => { if (cur() !== it) return; const ok = await speak(it.say); if (ok && it.model && cur() === it && R.step === 0) speak(it.segs[0], 0.9); }, 350);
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
      speak('Unde a ajuns mașina? Atinge numărul.');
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
    $('#build').innerHTML = `<div class="trailer${it.words ? ' words' : ''}${it.letters ? ' letters' : ''}"><div class="slots">${html}</div><div class="axle" aria-hidden="true"><i></i><i></i></div></div>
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
  setTimeout(async () => { if (cur() !== it) return; const ok = await speak(it.say); if (ok && it.sylls && cur() === it) speak(it.sylls[0], 0.9); }, 350);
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
  const sub = R.sub, work = R.work;
  let carDone = false;
  if (work && S.build.parts.length >= PARTS.length) { carDone = true; S.build.done++; }
  const col = advanceCollection(), up = work ? null : adjustLevel(sub);
  save();
  const many = sessionRides >= 3, br = pick(BREAKS);
  lap(); SFX.fanfare();
  if (carDone) { setTimeout(() => { SFX.rev(true); G3.call('drive', 2.8); }, 700); }
  const draw = () => {
    $('#task').className = 'task k-end';
    $('#task').innerHTML = `<div class="end"><p class="kicker">${t(sub)}</p><h1>${carDone ? t('carDone') : t('finished')}</h1>
      ${col.won ? `<div class="reward won"><p class="kicker gold">${t('newCar')}</p>${carCard(col.won, { big: true })}</div>`
        : col.next ? `<div class="reward"><p class="kicker">${t('nextCar')}</p>${carCard(col.next, { pips: col.k })}</div>`
        : `<p class="muted">${t('allCars')}</p>`}
      ${up ? `<p class="lvl">${t('newLevel')}: <strong>${esc(up[L()])}</strong></p>` : ''}
      <div class="break"><span class="b-ic" aria-hidden="true">${br.e}</span><div><p class="kicker">${t('pause')}</p><p>${esc(many ? t('longBreak') : br[L()])}</p></div></div>
      <div class="actions"><button type="button" class="btn primary" id="again">${I.gas}<span>${t('again')}</span></button><a class="btn ghost" href="#/">${t('home')}</a></div></div>`;
    $('#again').onclick = () => { hush(); startRide(sub); };
    const lp = $('.lang'); if (lp) lp.outerHTML = langPill();
    bindCards();
  };
  R.items = []; R.i = 0; R.endDraw = draw;
  draw();
  if (carDone) S.build.parts = [], save(); // the next workshop ride starts a new car
  const colSay = col.won ? `Mașină nouă în colecție: ${col.won.name}, din ${col.won.year}!` : col.next ? 'Încă puțin și primești o mașină nouă.' : '';
  speakSeq([carDone ? 'Mașina e gata! Ai construit-o tu.' : 'Cursă terminată!', colSay, up ? 'Ai trecut la un nivel nou.' : '', 'Acum, o pauză.', many ? 'Ai condus mult azi. Fă o pauză mai lungă.' : br.ro]);
}

/* idle nudge: if nothing happens for a while, say the task once more */
function armIdle() { clearIdle(); if (!R) return; const it = cur(); if (!it) return; R.idleT = setTimeout(() => { if (cur() === it && !R.idleUsed && !R.locked) { R.idleUsed = true; speakSeq(['Ascultă din nou.', it.say]); } }, 25000); }
function clearIdle() { if (R && R.idleT) clearTimeout(R.idleT); }
function kick() { if (R && !R.idleUsed) armIdle(); }

/* ---------- adults ---------- */
function renderAdults() {
  R = null; document.body.dataset.sub = '';
  const en = L() === 'en';
  const T = en
    ? { title: 'For adults', where: 'Where he is', whereHelp: 'The app moves up by itself at 80% right answers and steps back quietly below 60%. Change it here to start higher or to look at a level.', speed: 'Voice speed', slow: 'Slow', normal: 'Normal', sound: 'Sound effects', on: 'On', off: 'Off', voice: 'Voice', test: 'Test the voice', how: 'How it works', backup: 'Backup', exp: 'Save progress', imp: 'Load progress', reset: 'Start from the beginning', resetQ: 'Delete all progress and cars on this device?' }
    : { title: 'Pentru adulți', where: 'Unde a ajuns', whereHelp: 'Aplicația trece singură la nivelul următor la 80% răspunsuri corecte și coboară discret un nivel sub 60%. Aici puteți alege alt nivel, ca să începeți mai sus sau ca să vedeți un nivel.', speed: 'Viteza vocii', slow: 'Încet', normal: 'Normal', sound: 'Efecte sonore', on: 'Pornite', off: 'Oprite', voice: 'Vocea', test: 'Ascultă vocea', how: 'Cum funcționează', backup: 'Copie de siguranță', exp: 'Salvează progresul', imp: 'Încarcă progresul', reset: 'Începe de la zero', resetQ: 'Ștergeți tot progresul și mașinile de pe acest aparat?' };
  const how = en
    ? ['Every instruction is spoken, so he does not need to read to use the app. The speaker button repeats it.',
      'Reading goes piece by piece: each syllable he reads stays lit and the word grows (ma, mași, mașină), so he does not lose the first part. Every word ends with "what did you read?" and a picture.',
      'A ride is about six short tasks, then a movement break. Every few rides he earns a real car for his collection. In the workshop he builds the 3D car part by part, naming, reading and writing the parts.',
      'A new letter or word comes up three times in its first ride, with less help each time. Mistakes come back in the same ride and on the next days.',
      'No timers, no lives, no scores against others, no ads, no account. Everything stays on this device.']
    : ['Fiecare instrucțiune este spusă cu voce tare, deci copilul nu trebuie să citească ca să folosească aplicația. Butonul cu difuzor o repetă.',
      'Cititul merge bucată cu bucată: fiecare silabă citită rămâne aprinsă și cuvântul crește (ma, mași, mașină), ca să nu uite începutul. Fiecare cuvânt se încheie cu „ce ai citit?” și o imagine.',
      'O cursă are cam șase sarcini scurte, apoi o pauză de mișcare. La câteva curse câștigă o mașină adevărată pentru colecție. În atelier construiește mașina 3D piesă cu piesă, numind, citind și scriind piesele.',
      'O literă sau un cuvânt nou apare de trei ori în prima cursă, de fiecare dată cu mai puțin ajutor. Greșelile revin în aceeași cursă și în zilele următoare.',
      'Fără cronometru, fără vieți, fără clasamente, fără reclame, fără cont. Totul rămâne pe acest aparat.'];
  const voiceLine = Clips.map ? (en ? 'Recorded Romanian voice (Azure, Emil). The device voice is only a fallback.' : 'Voce românească înregistrată (Azure, Emil). Vocea aparatului e doar de rezervă.') : Voice.v ? `${esc(Voice.v.name)} (${esc(Voice.v.lang)})` : `<span class="warn">${t('noVoice')}</span> ${en ? 'On Android: Settings, Google text-to-speech, install Romanian. On iPhone or iPad: Settings, Accessibility, Spoken Content, Voices, Romanian.' : 'Pe Android: Setări, Google Text-to-speech, instalați limba română. Pe iPhone sau iPad: Setări, Accesibilitate, Conținut vorbit, Voci, Română.'}`;
  const SUBN = en ? { citire: 'Reading', matematica: 'Numbers', scriere: 'Writing' } : { citire: 'Citire', matematica: 'Numere', scriere: 'Scriere' };
  view.innerHTML = `
    <header class="top"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.back}</a>${langPill()}</header>
    <section class="adults-page"><h1>${T.title}</h1>
      <h2>${T.where}</h2><p class="muted">${T.whereHelp}</p>
      ${SUBS.map(s => `<label class="row"><span>${SUBN[s]}</span><select data-sub="${s}">${LEVELS[s].map((lv, k) => `<option value="${k}"${k === S.lv[s] ? ' selected' : ''}>${k + 1}. ${esc(lv[L()])}</option>`).join('')}</select></label>`).join('')}
      <h2>${T.speed}</h2><div class="segctl" role="group"><button type="button" data-rate="slow" aria-pressed="${S.rate === 'slow'}">${T.slow}</button><button type="button" data-rate="normal" aria-pressed="${S.rate !== 'slow'}">${T.normal}</button></div>
      <h2>${T.sound}</h2><div class="segctl" role="group"><button type="button" data-mute="0" aria-pressed="${!S.mute}">${T.on}</button><button type="button" data-mute="1" aria-pressed="${!!S.mute}">${T.off}</button></div>
      <h2>${T.voice}</h2><p>${voiceLine}</p><button type="button" class="btn ghost" id="test">${I.speaker}<span>${T.test}</span></button>
      <h2>${T.how}</h2><ul class="how">${how.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h2>${T.backup}</h2><div class="btns"><button type="button" class="btn ghost" id="exp">${T.exp}</button><label class="btn ghost">${T.imp}<input type="file" id="imp" accept="application/json" hidden></label></div>
      <button type="button" class="btn danger" id="reset">${T.reset}</button>
      <p class="muted small">Turbo ${APP_VERSION}</p>
    </section>`;
  $$('select[data-sub]').forEach(sel => sel.onchange = () => { const s = sel.dataset.sub; S.lv[s] = +sel.value; S.hist[levelOf(s).id] = []; save(); toast('✓'); });
  $$('[data-rate]').forEach(b => b.onclick = () => { S.rate = b.dataset.rate; save(); renderAdults(); speak('Așa vorbesc acum.'); });
  $$('[data-mute]').forEach(b => b.onclick = () => { S.mute = b.dataset.mute === '1'; save(); renderAdults(); SFX.horn(); });
  $('#test').onclick = () => speak('Bună! Eu sunt vocea care te ajută să înveți. Unu, doi, trei.');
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
  if (p === 'adulti') return renderAdults();
  renderHome();
}
window.addEventListener('hashchange', route);
route();
window.PCP = { get R() { return R; }, get S() { return S; }, LEVELS, pickRound, cur, G3 };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
