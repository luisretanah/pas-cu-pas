'use strict';
// Turbo: reading, numbers and writing by ear, as a racing game for a boy who loves
// cars, motorcycles and ATVs. Every ride is a short lesson: the vehicle only moves
// forward between tasks, and every finished ride adds a part to the vehicle he builds.
// Method and sources: RESEARCH.md. Plan: PLAN.md.

const ROUND = 6; // tasks per ride: short enough to hold attention (RESEARCH.md d)

/* ---------- words on screen ---------- */
const STR = {
  ro: {
    citire: 'Drumul literelor', matematica: 'Cursa numerelor', scriere: 'Traseul de scris',
    home: 'Garaj', garage: 'Garajul', again: 'Încă o cursă', gotit: 'Am înțeles', listenAgain: 'Ascultă din nou',
    adults: 'Pentru adulți', hold: 'Ține apăsat', gas: 'Accelerează', clear: 'Șterge', clapWithMe: 'Bate cu mine',
    paint: 'Vopsitorie', building: 'Construim', choose: 'Ce construim acum?', full: 'Ai construit tot. Garajul e plin!',
    finished: 'Ai terminat cursa!', newPart: 'Piesă nouă', built: 'Gata! E în garajul tău.', gift: 'Cadou: o culoare, un model și jante noi.',
    newLevel: 'Nivel nou!', pause: 'Pauză', longBreak: 'Ai condus mult azi. Acum fă o pauză mai lungă.',
    newLetter: 'Literă nouă', learn: 'Învățăm ceva nou', whatRead: 'Ce ai citit?', where: 'Unde a ajuns?',
    noVoice: 'Nu găsesc o voce în limba română pe acest aparat.', locked: 'Se câștigă construind',
  },
  en: {
    citire: 'The letter road', matematica: 'The number race', scriere: 'The writing trail',
    home: 'Garage', garage: 'The garage', again: 'One more ride', gotit: 'Got it', listenAgain: 'Listen again',
    adults: 'For adults', hold: 'Press and hold', gas: 'Throttle', clear: 'Clear', clapWithMe: 'Clap with me',
    paint: 'Paint shop', building: 'Building', choose: 'What do we build next?', full: 'You built everything. The garage is full!',
    finished: 'You finished the ride!', newPart: 'New part', built: 'Done! It is in your garage.', gift: 'Gift: a new color, a new pattern and new rims.',
    newLevel: 'New level!', pause: 'Break', longBreak: 'You drove a lot today. Time for a longer break.',
    newLetter: 'New letter', learn: 'Something new', whatRead: 'What did you read?', where: 'Where did it stop?',
    noVoice: 'No Romanian voice found on this device.', locked: 'Earned by building',
  },
};
const t = k => STR[L()][k] ?? STR.ro[k];
const PRAISE = [['Bravo!', 'Well done!'], ['Foarte bine!', 'Very good!'], ['Super!', 'Super!'], ['Ai reușit!', 'You did it!'], ['Excelent!', 'Excellent!'], ['Ca un campion!', 'Like a champion!']];
const TRY = [['Mai încearcă.', 'Try again.'], ['Aproape! Mai încearcă o dată.', 'Almost! Try once more.']];
const TRACK_SAY = { citire: 'Drumul literelor. Aici citim.', matematica: 'Cursa numerelor. Aici socotim.', scriere: 'Traseul de scris. Aici scriem.' };
const VEH = {
  car: ['Mașina', 'Car'], moto: ['Motocicleta', 'Motorcycle'], atv: ['ATV-ul', 'ATV'], truck: ['Monster truck', 'Monster truck'],
  buggy: ['Buggy de nisip', 'Dune buggy'], tractor: ['Tractorul', 'Tractor'], police: ['Mașina de poliție', 'Police car'], racer: ['Mașina de curse', 'Race car'],
};
const COLOR_NAME = {
  '#E0483D': ['roșu', 'red'], '#2C6BE0': ['albastru', 'blue'], '#F2A93B': ['portocaliu', 'orange'], '#2E9B5A': ['verde', 'green'], '#8E5BD9': ['mov', 'purple'],
  '#111827': ['negru', 'black'], '#FF6FB5': ['roz', 'pink'], '#F2F4F7': ['alb', 'white'], '#14B8C4': ['turcoaz', 'turquoise'],
  '#B8C0CC': ['argintiu', 'silver'], '#FFD33D': ['auriu', 'gold'], '#22262E': ['negru', 'black'],
};
const DECO_NAME = { none: ['simplu', 'plain'], stripe: ['dungi', 'stripes'], flame: ['flăcări', 'flames'], star: ['stea', 'star'], number: ['număr', 'number'] };
const veh = (kind, extra) => ART.draw(kind, Object.assign({}, S.look[kind] || {}, extra || {}));
const nm2 = pair => pair[L() === 'en' ? 1 : 0];
I.brush = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3.5 20.5 10l-7.8 7.8a2 2 0 0 1-2.8 0l-3.7-3.7a2 2 0 0 1 0-2.8z" fill="currentColor"/><path d="M6.5 15.5c-2 .4-3 1.8-3 5 2.6 0 4.6-.8 5.4-2.6" fill="currentColor"/></svg>';
I.trail = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18c3-9 6 3 9-5s5-6 7-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 4.5"/></svg>';
I.back = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
I.next = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TRACK_SIGN = { citire: '<span class="ts-txt">Aa</span>', matematica: '<span class="ts-txt">123</span>', scriere: I.trail };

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

/* ---------- build project ---------- */
function ensureProject() {
  if (S.project && !S.owned.veh.includes(S.project.id)) return S.project;
  S.project = null; return null;
}
function addPart() {
  const pj = ensureProject() || (() => { const p = PROJECTS.find(x => !S.owned.veh.includes(x.id)); if (!p) return null; S.project = { id: p.id, parts: 0 }; return S.project; })();
  if (!pj) return null;
  pj.parts = Math.min(PARTS.length, pj.parts + 1);
  const out = { id: pj.id, k: pj.parts, done: pj.parts >= PARTS.length };
  if (out.done) {
    S.owned.veh.push(pj.id); S.project = null; S.gifts++;
    const nx = (all, have) => all.find(x => !have.includes(x));
    [['paint', PAINTS], ['deco', DECOS], ['rim', RIMS]].forEach(([k, all]) => { const n = nx(all, S.owned[k]); if (n) S.owned[k].push(n); });
  }
  save(); return out;
}
// Stages of a vehicle being built: outline, frame, engine, paint, finished.
function buildStage(id, k) {
  const gray = { col: '#A3ABB8', rim: '#A3ABB8', deco: 'none' };
  const look = k >= 4 ? S.look[id] : k === 3 ? Object.assign({}, S.look[id], { deco: 'none' }) : gray;
  return `<span class="bstage s${k}">${ART.draw(id, look)}</span>`;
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
  const owned = S.owned.veh; if (!owned.includes(S.raceVeh)) S.raceVeh = owned[0];
  const pj = ensureProject(), left = PROJECTS.filter(p => !owned.includes(p.id));
  let proj;
  if (pj) {
    const p = PROJECTS.find(x => x.id === pj.id);
    proj = `<section class="project"><div class="pj-art">${buildStage(pj.id, pj.parts)}</div><div class="pj-txt"><p class="kicker" data-t="building">${t('building')}</p>
      <p class="pj-name">${esc(nm2([p.ro, p.en]))}</p><div class="pips" aria-hidden="true">${PARTS.map((_, k) => `<span class="${k < pj.parts ? 'on' : ''}"></span>`).join('')}</div></div></section>`;
  } else if (left.length) {
    const two = left.slice(0, 2);
    proj = `<section class="project pick"><p class="kicker" data-t="choose">${t('choose')}</p><div class="pj-opts">${two.map(p => `<button type="button" class="pj-opt" data-pj="${p.id}">${buildStage(p.id, 0)}<span>${esc(nm2([p.ro, p.en]))}</span></button>`).join('')}</div></section>`;
  } else proj = `<section class="project"><p class="pj-name" data-t="full">${t('full')}</p></section>`;
  view.innerHTML = `
    <header class="top"><div class="brand"><span class="logo" aria-hidden="true">${ART.draw('moto', S.look.moto)}</span>Turbo</div>${langPill()}</header>
    <section class="garage">
      <button type="button" class="g-veh" id="gveh" aria-label="${esc(nm2(VEH[S.raceVeh]))}">${veh(S.raceVeh)}</button>
      ${owned.length > 1 ? `<button type="button" class="g-arrow prev" id="gprev" aria-label="‹">${I.back}</button><button type="button" class="g-arrow next" id="gnext" aria-label="›">${I.next}</button>` : ''}
      <a class="g-paint" href="#/vopsea" aria-label="${t('paint')}">${I.brush}</a>
    </section>
    ${proj}
    <nav class="tracks">${SUBS.map(s => `<a class="track" data-s="${s}" href="#/cursa/${s}"><span class="t-sign" aria-hidden="true">${ART.sign(TRACK_SIGN[s])}</span><span class="t-name" data-t="${s}">${t(s)}</span><span class="t-go" aria-hidden="true">${I.gas}</span></a>`).join('')}</nav>
    <footer class="foot"><button type="button" id="adults" class="adults">${I.gear}<span data-t="adults">${t('adults')}</span></button></footer>`;
  $('#gveh').onclick = () => { SFX.rev(); bounce($('#gveh')); speak(`Bună! ${VEH[S.raceVeh][0]} ta e gata. Alege un drum: literele, numerele sau scrisul.`); };
  const cycle = dir => { const k = owned.indexOf(S.raceVeh); S.raceVeh = owned[(k + dir + owned.length) % owned.length]; save(); renderHome(); SFX.rev(); speak(VEH[S.raceVeh][0]); };
  if ($('#gprev')) { $('#gprev').onclick = () => cycle(-1); $('#gnext').onclick = () => cycle(1); }
  $$('.pj-opt').forEach(b => b.onclick = () => { S.project = { id: b.dataset.pj, parts: 0 }; save(); SFX.horn(); renderHome(); speak(`Construim: ${PROJECTS.find(p => p.id === b.dataset.pj).ro}.`); });
  const pjArt = $('.project .pj-art'); if (pjArt && pj) pjArt.onclick = () => speak(`Construim ${PROJECTS.find(p => p.id === pj.id).ro}. La fiecare cursă primești o piesă.`);
  holdToOpen($('#adults'), () => { location.hash = '#/adulti'; });
}
function bounce(el) { if (reduceMotion || !el) return; el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); }

/* ---------- paint shop ---------- */
function renderPaint() {
  R = null; document.body.dataset.sub = '';
  const k = S.raceVeh, look = S.look[k];
  const row = (ic, key, all, have, cell) => `<div class="p-row"><span class="p-ic" aria-hidden="true">${ic}</span><div class="p-cells">${all.map(v => {
    const own = have.includes(v), on = look[key] === v;
    return `<button type="button" class="p-cell${key === 'deco' ? ' wide' : ''}${on ? ' on' : ''}${own ? '' : ' locked'}" data-k="${key}" data-v="${v}" aria-pressed="${on}" aria-label="${esc(key === 'deco' ? nm2(DECO_NAME[v]) : nm2(COLOR_NAME[v] || [v, v]))}">${cell(v)}</button>`;
  }).join('')}</div></div>`;
  view.innerHTML = `
    <header class="top"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.back}</a><span class="r-title" data-t="paint">${t('paint')}</span>${langPill()}</header>
    <section class="shop"><div class="shop-veh" id="pveh">${veh(k)}</div>
      ${row('🎨', 'col', PAINTS, S.owned.paint, v => `<span class="sw" style="background:${v}"></span>`)}
      ${row('✨', 'deco', DECOS, S.owned.deco, v => `<span class="dc">${veh(k, { deco: v })}</span>`)}
      ${row('🛞', 'rim', RIMS, S.owned.rim, v => `<span class="sw rim" style="background:${v}"></span>`)}
    </section>`;
  $$('.p-cell').forEach(b => b.onclick = () => {
    const key = b.dataset.k, v = b.dataset.v;
    if (b.classList.contains('locked')) { SFX.soft(); toast(t('locked')); speak('Pe aceasta o câștigi când termini de construit un vehicul.'); return; }
    S.look[k] = Object.assign({}, S.look[k], { [key]: v }); save(); SFX.pop();
    renderPaint(); bounce($('#pveh'));
    speak(key === 'deco' ? DECO_NAME[v][0] : (COLOR_NAME[v] || [''])[0]);
  });
}

/* ---------- a ride ---------- */
let R = null;
let sessionRides = 0;
const cur = () => (R && R.items ? R.items[R.i] : null);
function startRide(sub) {
  hush(); clearIdle();
  R = { sub, items: pickRound(sub), i: 0, requeued: new Set(), done: [] };
  const my = R;
  document.body.dataset.sub = sub;
  view.innerHTML = `<div class="ride">
    <header class="rtop"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.back}</a><span class="r-title" data-t="${sub}">${t(sub)}</span>${langPill()}</header>
    <div class="scene" id="scene" aria-hidden="true"><div class="hills"></div><div class="road"></div><span class="flag">🏁</span>
      <div class="racer" id="racer" style="--p:0">${veh(S.raceVeh)}</div>
      <div class="lights" id="lights"><span></span><span></span><span></span></div></div>
    <section class="task" id="task"></section>
    <div class="fb" id="fb" role="status" aria-live="polite"></div></div>`;
  intro(my).then(() => { if (R === my) renderCard(); });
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
function drive(p) {
  const c = $('#racer'); if (!c) return;
  c.style.setProperty('--p', Math.min(1, p)); SFX.rev();
  c.classList.add('driving'); setTimeout(() => c.classList.remove('driving'), reduceMotion ? 50 : 1000);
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
  const my = R; R.i++; R.locked = true; hideFb(); drive(R.i / R.items.length);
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
  await Promise.race([speak(before ? `${before} ${p[0]}` : p[0]), sleep(3200)]); await sleep(250);
  next(it);
}
async function reveal(it) {
  clearIdle(); R.locked = true; fb(['Uite răspunsul.', 'Here is the answer.'], 'show');
  record(it, false); R.done.push(false);
  if (!R.requeued.has(it.key) && it.level) { R.requeued.add(it.key); R.items.push(mk(it.level, it.unit, 0, it.sub)); }
  if (it.claps) await playClaps(it.claps);
  await speak(`Uite răspunsul. ${it.reveal || ''}`); await sleep(600);
  next(it);
}

/* teach cards */
function renderTeach(it) {
  $('#task').innerHTML = `<div class="teach"><p class="kicker" data-t="${it.kicker || 'learn'}">${t(it.kicker || 'learn')}</p><div class="t-visual">${it.visual}</div>
    <ol class="t-lines">${it.lines.map((ln, k) => ln.quiet ? '' : `<li data-k="${k}">${esc(ln[L()])}</li>`).join('')}</ol>
    <div class="t-actions"><button type="button" class="say small" id="replay" aria-label="${t('listenAgain')}">${I.speaker}</button><button type="button" class="btn primary" id="ok">${I.gas}<span data-t="gotit">${t('gotit')}</span></button></div></div>`;
  $('#replay').onclick = () => playTeach(it);
  $('#ok').onclick = () => { hush(); if (it.levelTeach) { S.seenLevel[it.levelTeach] = true; save(); } next(it); };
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
      <div class="sroad${it.join ? ' words' : ''}">${it.segs.map((s, k) => `<button type="button" class="seg${k <= R.step ? ' lit' : ''}${k === R.step && !R.roadDone ? ' now' : ''}" data-k="${k}"${k > R.step ? ' disabled' : ''}>${k === R.step && !R.roadDone ? `<span class="mini" aria-hidden="true">${veh(S.raceVeh)}</span>` : ''}<span class="sg">${k <= R.step ? esc(s) : ''}</span></button>`).join('')}<span class="s-flag" aria-hidden="true">🏁</span></div>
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
      if (it.model) await speak(it.join ? it.segs[R.step] : `${it.segs[R.step]}. ${sofar()}`, 0.9);
    } else {
      R.roadDone = true; draw();
      if (it.model) await speak(`${cap1(it.word)}. Ce ai citit? Alege imaginea.`);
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
      <span class="nl-car" id="nlcar" style="--k:${R.pos}" aria-hidden="true">${veh(S.raceVeh)}</span></div>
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

/* trace: drive the ATV along the mud trail of the letter */
async function renderTrace(it) {
  $('#task').innerHTML = `${promptRow(it)}<div class="trace" id="trace"><canvas id="cv" aria-label="${esc(it.glyph)}"></canvas><span class="atv" id="atv" aria-hidden="true">${veh('atv')}</span></div>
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

/* end of a ride: trophy, a new part, a movement break */
function finishRide() {
  clearIdle(); S.rides++; sessionRides++;
  const sub = R.sub, part = addPart(), up = adjustLevel(sub);
  save();
  const many = sessionRides >= 3, br = pick(BREAKS);
  drive(1); SFX.fanfare();
  const draw = () => {
    const pj = part && PROJECTS.find(p => p.id === part.id);
    $('#task').className = 'task k-end';
    $('#task').innerHTML = `<div class="end"><div class="trophy" aria-hidden="true">🏆</div><h1 data-t="finished">${t('finished')}</h1>
      ${part ? `<div class="part"><div class="pj-art">${buildStage(part.id, part.k)}</div><div><p class="kicker">${part.done ? esc(nm2([pj.ro, pj.en])) : t('newPart')}</p>
        <p class="pj-name">${part.done ? t('built') : esc(nm2(PARTS[part.k - 1]))}</p>${part.done ? `<p class="small muted">${t('gift')}</p>` : ''}</div></div>` : ''}
      ${up ? `<p class="lvl">${t('newLevel')} <strong>${esc(up[L()])}</strong></p>` : ''}
      <div class="break"><span class="b-ic" aria-hidden="true">${br.e}</span><div><p class="kicker">${t('pause')}</p><p>${esc(many ? t('longBreak') : br[L()])}</p></div></div>
      <div class="actions"><button type="button" class="btn primary" id="again">${I.gas}<span>${t('again')}</span></button><a class="btn ghost" href="#/">${t('home')}</a></div></div>`;
    $('#again').onclick = () => { hush(); startRide(sub); };
    const lp = $('.lang'); if (lp) lp.outerHTML = langPill();
  };
  R.items = []; R.i = 0; R.endDraw = draw;
  draw();
  const partSay = !part ? '' : part.done ? ` ${PROJECTS.find(p => p.id === part.id).ro} e gata! Uite-l în garaj.` : ` Ai primit o piesă nouă: ${PARTS[part.k - 1][0].toLowerCase()}.`;
  speak(`Ai terminat cursa!${partSay}${up ? ' Ai trecut la un nivel nou.' : ''} Acum, o pauză. ${many ? 'Ai condus mult azi. Fă o pauză mai lungă.' : br.ro}`);
}

/* idle nudge: if nothing happens for a while, say the task once more */
function armIdle() { clearIdle(); if (!R) return; const it = cur(); if (!it) return; R.idleT = setTimeout(() => { if (cur() === it && !R.idleUsed && !R.locked) { R.idleUsed = true; speak(`Ascultă din nou. ${it.say}`); } }, 25000); }
function clearIdle() { if (R && R.idleT) clearTimeout(R.idleT); }
function kick() { if (R && !R.idleUsed) armIdle(); }

/* ---------- adults ---------- */
function renderAdults() {
  R = null; document.body.dataset.sub = '';
  const en = L() === 'en';
  const T = en
    ? { title: 'For adults', where: 'Where he is', whereHelp: 'The app moves up by itself at 80% right answers and steps back quietly below 60%. Change it here to start higher or to look at a level.', speed: 'Voice speed', slow: 'Slow', normal: 'Normal', sound: 'Sound effects', on: 'On', off: 'Off', voice: 'Voice', test: 'Test the voice', how: 'How it works', backup: 'Backup', exp: 'Save progress', imp: 'Load progress', reset: 'Start from the beginning', resetQ: 'Delete all progress and vehicles on this device?' }
    : { title: 'Pentru adulți', where: 'Unde a ajuns', whereHelp: 'Aplicația trece singură la nivelul următor la 80% răspunsuri corecte și coboară discret un nivel sub 60%. Aici puteți alege alt nivel, ca să începeți mai sus sau ca să vedeți un nivel.', speed: 'Viteza vocii', slow: 'Încet', normal: 'Normal', sound: 'Efecte sonore', on: 'Pornite', off: 'Oprite', voice: 'Vocea', test: 'Ascultă vocea', how: 'Cum funcționează', backup: 'Copie de siguranță', exp: 'Salvează progresul', imp: 'Încarcă progresul', reset: 'Începe de la zero', resetQ: 'Ștergeți tot progresul și vehiculele de pe acest aparat?' };
  const how = en
    ? ['Every instruction is spoken, so he does not need to read to use the app. The speaker button repeats it.',
      'Reading goes piece by piece: each syllable he reads stays lit and the word grows (ma, mași, mașină), so he does not lose the first part. Every word ends with "what did you read?" and a picture.',
      'A ride is about six short tasks, then a trophy, a part for the vehicle he is building and a movement break.',
      'A new letter or word comes up three times in its first ride, with less help each time. Mistakes come back in the same ride and on the next days.',
      'No timers, no lives, no scores against others, no ads, no account. Everything stays on this device.']
    : ['Fiecare instrucțiune este spusă cu voce tare, deci copilul nu trebuie să citească ca să folosească aplicația. Butonul cu difuzor o repetă.',
      'Cititul merge bucată cu bucată: fiecare silabă citită rămâne aprinsă și cuvântul crește (ma, mași, mașină), ca să nu uite începutul. Fiecare cuvânt se încheie cu „ce ai citit?” și o imagine.',
      'O cursă are cam șase sarcini scurte, apoi o cupă, o piesă pentru vehiculul pe care îl construiește și o pauză de mișcare.',
      'O literă sau un cuvânt nou apare de trei ori în prima cursă, de fiecare dată cu mai puțin ajutor. Greșelile revin în aceeași cursă și în zilele următoare.',
      'Fără cronometru, fără vieți, fără clasamente, fără reclame, fără cont. Totul rămâne pe acest aparat.'];
  const voiceLine = Voice.v ? `${esc(Voice.v.name)} (${esc(Voice.v.lang)})` : `<span class="warn">${t('noVoice')}</span> ${en ? 'On Android: Settings, Google text-to-speech, install Romanian. On iPhone or iPad: Settings, Accessibility, Spoken Content, Voices, Romanian.' : 'Pe Android: Setări, Google Text-to-speech, instalați limba română. Pe iPhone sau iPad: Setări, Accesibilitate, Conținut vorbit, Voci, Română.'}`;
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
  $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(txt => { try { const d = JSON.parse(txt); if (d && d.lv && d.units) { const fr = FRESH(); S = Object.assign(fr, d, { owned: Object.assign(fr.owned, d.owned || {}), look: Object.assign(fr.look, d.look || {}) }); save(); toast('✓'); renderAdults(); } } catch (err) { toast('✗'); } }); };
  $('#reset').onclick = () => { if (confirm(T.resetQ)) { const lang = S.lang; S = FRESH(); S.lang = lang; save(); location.hash = '#/'; } };
}

/* ---------- routing ---------- */
function route() {
  hush(); clearIdle();
  const [p, a] = location.hash.replace(/^#\/?/, '').split('/');
  if (p === 'cursa' && SUBS.includes(a)) return startRide(a);
  if (p === 'vopsea') return renderPaint();
  if (p === 'adulti') return renderAdults();
  renderHome();
}
window.addEventListener('hashchange', route);
route();
window.PCP = { get R() { return R; }, get S() { return S; }, LEVELS, pickRound, cur };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
