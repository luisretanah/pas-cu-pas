'use strict';
// What he learns, in order. Each level has units (letters, syllables, words, facts) and
// make(unit, occ) builds one task. occ = how many times this unit has already come up
// in the round, so a new word is first read with full help, then with less (RESEARCH.md).

const LETTER_NAME_SAY = l => LETTER_NAME[l] || l;
const LT = Object.fromEntries(LETTERS.map(x => [x.l, x]));
const WT = Object.fromEntries(WORDS.map(x => [x.w, x]));
const sylOf = l => SYLLABLES.filter(s => s[0] === l).slice(0, 5);

/* ---------- small renderers used inside tasks ---------- */
// Pictures are real photos cut out on a clear background (pics/*.webp, PICS in pics.js); an emoji
// without a photo is drawn as it is. A sentence picture shows its photos side by side.
const photo = e => { const f = (typeof PICS !== 'undefined') && PICS[e]; return f ? `<img src="pics/${f}.webp" alt="" draggable="false">` : ''; };
const photos = e => (e.match(/\p{Extended_Pictographic}/gu) || []).map(photo).filter(Boolean);
// His vehicles as photos where one exists (the drawing stays as the fallback).
const VEH = { car: '🚗', moto: '🏍', atv: '🏍', truck: '🚚', bus: '🚌', tractor: '🚜' };
const veh = (kind, col) => photo(VEH[kind] || '') || ART.draw(kind, { col: col || S.paint });
const pic = (e, big) => { const p = photos(e);
  return `<span class="pic${big ? ' big' : ''}${p.length ? ' photo' + (p.length > 1 ? ' duo' : '') : ''}">${p.length ? p.join('') : e}</span>`; };
const glyph = l => `<span class="glyph">${esc(up(l))}<span class="lo">${esc(l)}</span></span>`;
const num = n => `<span class="num">${n}</span>`;
// a word to read, syllable by syllable; a tap on a syllable says it (help he asks for)
const sylls = s => `<span class="word-big${s.join('').length >= 8 ? ' long' : ''}">${s.map(x => `<span class="syl" data-say="${esc(x)}">${esc(x)}</span>`).join('<span class="dash">-</span>')}</span>`;
function objs(n, e, opts = {}) {
  let h = '';
  for (let i = 0; i < n; i++) h += `<button type="button" class="obj${opts.gone && i >= n - opts.gone ? ' gone' : ''}" aria-label="${i + 1}">${photo(e.replace(/\uFE0F/g, '')) || e}</button>`;
  return `<div class="objs${n > 8 ? ' small' : n <= 2 ? ' two' : n <= 4 ? ' few' : ''}">${h}</div>`;
}
function dice(n) { // dot patterns he can see at a glance (subitizing), like a die
  const P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8] };
  return `<div class="die">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<span${P[n].includes(i) ? ' class="on"' : ''}></span>`).join('')}</div>`;
}
// A parking lot of ten spots (a ten-frame). `cars` parked, the last `gone` driving away.
function parking(cars, extra = 0, gone = 0) {
  const lots = cars + extra > 10 ? 2 : 1; let h = '';
  for (let f = 0; f < lots; f++) {
    h += '<div class="lot">';
    for (let i = f * 10; i < f * 10 + 10; i++) {
      const cls = i < cars ? 'p a' : i < cars + extra ? 'p b' : '';
      h += `<span class="spot">${cls ? `<span class="${cls}${i >= cars + extra - gone && i < cars + extra ? ' gone' : ''}">${photo('🚗') || '🚗'}</span>` : ''}</span>`;
    }
    h += '</div>';
  }
  return `<div class="lots">${h}</div>`;
}
function blocks(n) {
  const tens = Math.floor(n / 10), ones = n % 10;
  return `<div class="blocks">${'<span class="bar"></span>'.repeat(tens)}<span class="ones">${'<span class="cube"></span>'.repeat(ones)}</span></div>`;
}
function groupsOf(k, n) {
  return `<div class="groups${k * n > 30 ? ' tight' : ''}">${Array.from({ length: k }, () => `<span class="grp">${'<span class="gd"></span>'.repeat(n)}</span>`).join('')}</div>`;
}
function near(n, lo, hi, extra = []) {
  const c = shuffle([...extra, n + 1, n - 1, n + 2, n - 2, n + 10, n - 10].filter(x => x >= lo && x <= hi && x !== n));
  const out = [...new Set(c)].slice(0, 2);
  while (out.length < 2) { const x = lo + rnd(hi - lo + 1); if (x !== n && !out.includes(x)) out.push(x); }
  return out;
}
const numOpts = (n, wrong) => shuffle([n, ...wrong]).map(x => ({ id: String(x), html: num(x) }));
// Distractor words he cannot rule out from the picture alone: same first letter first.
function lookalikes(x, pool, n = 2) {
  const p = pool.filter(y => y.w !== x.w && y.e !== x.e && !confusable(x.w, y.w));
  const same = shuffle(p.filter(y => y.w[0] === x.w[0])), rest = shuffle(p.filter(y => y.w[0] !== x.w[0]));
  return [...same, ...rest].slice(0, n);
}
const CONFUSE = [['fulg', 'gheață'], ['apă', 'lapte'], ['copac', 'floare'], ['casă', 'ușă'], ['urs', 'miere'], ['nor', 'nori'], ['mare', 'peste'], ['taxi', 'mașină'], ['motocicletă', 'bicicletă'], ['camion', 'tractor']];
const confusable = (a, b) => CONFUSE.some(p => p.includes(a) && p.includes(b));
const sentence = s => `<p class="sent">${s.split(' ').map(w => `<button type="button" class="w" data-say="${esc(w.replace(/[.,!?]/g, ''))}">${esc(w)}</button>`).join(' ')}</p>`;

/* ---------- task makers ---------- */
function letterTeach(x) {
  const N = LETTER_NAME_SAY(x.l), syl = sylOf(x.l);
  const lines = [say(`Aceasta este litera ${N}.`, `This is the letter ${up(x.l)}.`), say(`${cap1(N)}, ca în ${x.w}.`, `${up(x.l)}, as in ${x.w} (${x.en}).`)];
  if (syl.length && !'aeiouăâî'.includes(x.l)) lines.push(say(`Cu ea citim: ${syl.join(', ')}.`, `With it we read: ${syl.join(', ')}.`));
  return { kind: 'teach', kicker: 'newLetter', visual: `<div class="t-letter">${glyph(x.l)}</div><div class="t-word">${pic(x.e)}<span class="word">${esc(x.w)}</span></div>`, lines };
}
function letterTask(u, known) {
  const x = LT[u], N = LETTER_NAME_SAY(u), pool = known.filter(y => y.l !== u);
  if (!x.mid && Math.random() < 0.75) { // read the letter, no voice names it
    const others = sample(pool.filter(y => !y.mid && y.w[0] !== x.w[0]), 2);
    return { kind: 'choice', say: 'Care cuvânt începe cu litera aceasta?', help: `${cap1(N)}.`, cap: say('Care cuvânt începe cu litera aceasta?', 'Which word starts with this letter?'),
      stage: glyph(u), opts: shuffle([x, ...others]).map(y => ({ id: y.l, html: pic(y.e) })), ans: u, reveal: `${cap1(N)}, ca în ${x.w}.` };
  }
  return { kind: 'choice', signs: true, hear: true, say: `Unde este litera ${N}? ${cap1(N)}, ca în ${x.w}.`, cap: say('Unde este litera? Ascultă.', 'Where is the letter? Listen.'),
    stage: pic(x.e, true), opts: shuffle([x, ...sample(pool, 2)]).map(y => ({ id: y.l, html: glyph(y.l) })), ans: u, reveal: `Aceasta este litera ${N}.` };
}
function syllableTask(u, pool) {
  const c = u[0], v = u.slice(1);
  const sameC = pool.filter(s => s[0] === c && s !== u), sameV = pool.filter(s => s.slice(1) === v && s !== u);
  const w1 = pick(sameC.length ? sameC : pool.filter(s => s !== u));
  const w2 = pick((sameV.length ? sameV : pool).filter(s => s !== u && s !== w1)) || pick(SYLLABLES.filter(s => s !== u && s !== w1));
  return { kind: 'choice', signs: true, hear: true, say: `Atinge silaba ${u}.`, cap: say('Ascultă și atinge silaba.', 'Listen and tap the syllable.'),
    stage: '', opts: shuffle([u, w1, w2]).map(s => ({ id: s, html: `<span class="wd">${esc(s)}</span>` })), ans: u, reveal: `Aici scrie ${u}.` };
}
// Read the syllable, then find the word that starts with it. No voice says the syllable first.
function sylPicTask(u) {
  const x = pick(WORDS.filter(w => w.s[0] === u && w.s.length > 1)); if (!x) return null;
  const others = shuffle(WORDS.filter(w => w.s[0] !== u && w.e !== x.e && !confusable(x.w, w.w)));
  const o = [...others.filter(w => w.w[0] === u[0]), ...others.filter(w => w.w[0] !== u[0])].slice(0, 2);
  return { kind: 'choice', say: 'Citește silaba. Care cuvânt începe cu ea?', cap: say('Citește silaba. Care cuvânt începe cu ea?', 'Read the syllable. Which word starts with it?'),
    stage: `<span class="word-big"><span class="syl">${esc(u)}</span></span>`, opts: shuffle([x, ...o]).map(y => ({ id: y.w, html: pic(y.e) })), ans: x.w,
    help: `${u}.`, after: `${cap1(u)}, ca în ${x.w}.`, reveal: `${cap1(u)}, ca în ${x.w}.` };
}
// The syllable road: the word is built piece by piece and what he has read stays lit.
function roadTask(x, pool, model) {
  const others = lookalikes(x, pool);
  return { kind: 'road', segs: x.s, join: '', model, word: x.w, pic: x.e,
    say: model ? 'Citim împreună. Apasă pe accelerație.' : 'Citește tu, bucată cu bucată.',
    cap: model ? say('Citim împreună. Apasă pe accelerație.', `We read together. Press the throttle. (${x.en})`) : say('Citește tu, apoi apasă pe accelerație.', `You read, then press the throttle. (${x.en})`),
    opts: shuffle([x, ...others]).map(y => ({ id: y.w, html: pic(y.e) })), ans: x.w, reveal: `Ai citit ${x.w}.` };
}
function gapTask(x, pool) {
  const k = rnd(x.s.length), miss = x.s[k];
  const wrong = shuffle([...new Set(pool.flatMap(y => y.s).filter(s => s !== miss && s.length <= miss.length + 1))]).slice(0, 2);
  const shown = x.s.map((s, i) => i === k ? '<span class="syl gap">?</span>' : `<span class="syl">${esc(s)}</span>`).join('<span class="dash">-</span>');
  return { kind: 'choice', signs: true, say: 'Ce silabă lipsește?', help: `${cap1(x.w)}.`, cap: say('Ce silabă lipsește?', `Which syllable is missing? (${x.en})`),
    stage: `${pic(x.e)}<span class="word-big">${shown}</span>`, opts: shuffle([miss, ...wrong]).map(s => ({ id: s, html: `<span class="wd">${esc(s)}</span>` })), ans: miss, reveal: `${x.s.join(', ')}. ${x.w}.` };
}
function readPicTask(x, pool) {
  const others = lookalikes(x, pool);
  return { kind: 'choice', say: 'Citește cuvântul și alege imaginea.', cap: say('Citește cuvântul și alege imaginea.', `Read the word and pick the picture. (${x.en})`),
    stage: sylls(x.s), opts: shuffle([x, ...others]).map(y => ({ id: y.w, html: pic(y.e) })), ans: x.w, help: `${x.s.join(', ')}. ${x.w}.`, reveal: `Scrie ${x.w}.` };
}
function wordLevel(id, ro, en, words, need = 8) {
  return {
    id, ro, en, units: words.map(x => x.w), need,
    teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="road-demo">${roadDemo(['ma', 'și', 'nă'])}</div><div class="t-word">${pic('🚗')}</div>`,
      // the demo moves: each piece lights up as the voice reads it, and stays lit
      lines: [say('Citim cuvântul bucată cu bucată.', 'We read the word piece by piece.'),
        { ro: 'ma', en: 'ma', hl: 0, quiet: true }, { ro: 'mași', en: 'mași', hl: 1, quiet: true }, { ro: 'Mașină.', en: 'Mașină.', hl: 2, quiet: true },
        say('Ce ai citit rămâne aprins, ca să nu uiți.', 'What you read stays lit, so you do not forget it.'),
        say('Acum citești tu. Eu te ajut doar dacă atingi o bucată.', 'Now you read. I help only if you tap a piece.')] }),
    make(u, occ) {
      const x = WT[u];
      if (occ === 0) return roadTask(x, words, false); // he reads first; the voice confirms after his answer
      if (occ === 1) return x.s.length > 1 && Math.random() < 0.5 ? gapTask(x, words) : roadTask(x, words, false);
      return Math.random() < 0.5 ? readPicTask(x, words) : roadTask(x, words, false);
    },
  };
}
function roadDemo(segs) { return `<span class="road-segs">${segs.map(s => `<span class="seg" data-step>${esc(s)}</span>`).join('')}</span>`; }

const only = re => WORDS.filter(x => re.test(x.w));
const firstWords = WORDS.filter(x => [...x.w].every(c => STRETCH.has(c)) && x.s.length >= 2 && x.s.length <= 3);
const plainWords = WORDS.filter(x => x.s.length === 2 && !/ch|gh|ce|ci|ge|gi/.test(x.w) && !firstWords.includes(x));
const longWords = WORDS.filter(x => x.s.length >= 3 && !/ch|gh/.test(x.w) && !firstWords.includes(x));
// A fixed shuffle: the clapping words come mixed (one, two, three syllables), in the same order on every device.
const shuffleSeed = (a, seed) => { const r = seeded(seed); a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mathFacts = (gen, n, seed) => { const r = seeded(seed), out = new Set(); let guard = 0; while (out.size < n && guard++ < 5000) out.add(gen(r)); return [...out]; };

function letterLevel(id, from, to, ro, en) {
  const set = LETTERS.slice(from, to), known = LETTERS.slice(0, to);
  return { id, ro, en, units: set.map(x => x.l), teachUnit: u => letterTeach(LT[u]), make: u => letterTask(u, known) };
}
function syllableLevel(id, ro, en, filter) {
  const pool = SYLLABLES.filter(filter);
  return {
    id, ro, en, units: pool,
    teach: () => ({ kind: 'teach', kicker: 'learn', visual: '<div class="t-eq"><span>M</span><span class="op">+</span><span>A</span><span class="op">=</span><span class="hl">MA</span></div>',
      lines: [say('Când spunem m și a împreună, iese ma.', 'When we say M and A together, we get MA.'), say('Ma este o silabă. Citim silaba dintr-o dată: ma.', 'MA is a syllable. We read it in one go: ma.')] }),
    make: u => (Math.random() < 0.75 && sylPicTask(u)) || syllableTask(u, pool),
  };
}

/* ---------- number tasks ---------- */
function lineTask(mode, a, b, max = 10) {
  // The numbered road, like a board game: the car moves along the numbers.
  const target = mode === 'find' ? a : mode === 'fwd' ? a + b : a - b;
  const pas = n => (n === 1 ? 'un pas' : `${n} pași`);
  // he is the driver, whatever he drives (a kart, a bike, a car)
  const sayTxt = mode === 'find' ? `Mergi la numărul ${a}.` : mode === 'fwd' ? `Ești la ${a}. Mergi înainte ${pas(b)}. Unde ajungi?` : `Ești la ${a}. Dai înapoi ${pas(b)}. Unde ajungi?`;
  const capEn = mode === 'find' ? `Drive to number ${a}.` : mode === 'fwd' ? `You are at ${a}. Drive ${b} forward. Where do you stop?` : `You are at ${a}. Back up ${b}. Where do you stop?`;
  return { kind: 'line', mode, start: mode === 'find' ? 0 : a, step: mode === 'back' ? -1 : 1, hops: mode === 'find' ? 0 : b, max, ans: String(target),
    say: sayTxt, cap: say(mode === 'find' ? `Mergi la ${a}.` : mode === 'fwd' ? `${a} + ${b} = ?` : `${a} − ${b} = ?`, capEn),
    reveal: mode === 'find' ? `Aici este ${a}.` : `${a} ${mode === 'fwd' ? 'plus' : 'minus'} ${b} fac ${target}.` };
}
// A vehicle with one tire per wheel under it: a car shows two wheels from the side but has four.
const wheelsPic = (kind, n) => `<span class="vr">${veh(kind)}<span class="tires">${'<i></i>'.repeat(n)}</span></span>`;
function wheelsTask(k, n) {
  const what = n === 2 ? { one: 'o motocicletă', many: 'motociclete', k: 'moto', en: 'motorcycles' } : { one: 'o mașină', many: 'mașini', k: 'car', en: 'cars' };
  const r = k * n, cnt = k === 1 ? what.one : `${FEM[k] || k} ${what.many}`;
  return { kind: 'choice', say: `Câte roți au ${cnt}? ${k} ori ${n}.`, cap: say(`${k} × ${n} = ?`, `How many wheels do ${k} ${what.en} have? ${k} × ${n}`),
    stage: `<div class="vehrow${k > 4 ? ' many' : ''}">${Array.from({ length: k }, () => wheelsPic(what.k, n)).join('')}</div><div class="eq">${k} × ${n} = ?</div>`,
    opts: numOpts(r, near(r, 1, 100, [r + n, r - n])), ans: String(r), reveal: `${k} ori ${n} fac ${r}.` };
}
function timesTask(u) {
  const [k, n] = u.split('x').map(Number), r = k * n;
  if ((n === 2 || n === 4) && k <= 6) return wheelsTask(k, n);
  return { kind: 'choice', say: `Cât fac ${k} ori ${n}?`, cap: say(`${k} × ${n} = ?`, `What is ${k} × ${n}?`), stage: `${groupsOf(k, n)}<div class="eq">${k} × ${n} = ?</div>`,
    opts: numOpts(r, near(r, 1, 100, [r + n, r - n])), ans: String(r), reveal: `${k} ori ${n} fac ${r}.` };
}

/* ---------- writing tasks ---------- */
// One lit bar per clap, like the shift lights on a steering wheel.
const beats = (k, big) => `<span class="beats${big ? ' big' : ''}">${'<i></i>'.repeat(k)}</span>`;
function traceTask(g, l, big) {
  const x = LT[l], size = big ? 'mare' : 'mică';
  return { kind: 'trace', hear: true, glyph: g, say: `Condu motocicleta pe litera ${LETTER_NAME_SAY(l)} ${size}. ${cap1(LETTER_NAME_SAY(l))}, ca în ${x.w}.`,
    cap: big ? say('Condu motocicleta pe literă.', 'Ride the motorcycle along the letter.') : say('Condu motocicleta pe litera mică.', 'Ride the motorcycle along the small letter.'), reveal: '',
    fab: { say: `Vopsește litera ${LETTER_NAME_SAY(l)} ${size}. ${cap1(LETTER_NAME_SAY(l))}, ca în ${x.w}.`, cap: big ? say('Vopsește litera pe plăcuță.', 'Paint the letter on the plate.') : say('Vopsește litera mică pe plăcuță.', 'Paint the small letter on the plate.') } };
}
function clapTask(x) {
  const n = x.s.length;
  return { kind: 'choice', hear: true, claps: x.s, say: `${cap1(x.w)}. Câte silabe are? Bate din palme cu mine.`, cap: say('Câte silabe are cuvântul?', `How many syllables? (${x.en})`),
    fab: { kind: 'horn', say: `${cap1(x.w)}. Claxonează o dată la fiecare silabă.`, cap: say('Claxonează la fiecare silabă.', `Honk once for each syllable. (${x.en})`) },
    stage: pic(x.e, true), opts: shuffle([1, 2, 3, 4].filter(k => k !== n).slice(0, 2).concat(n)).map(k => ({ id: String(k), html: beats(k) })), ans: String(n), reveal: `${x.s.join(', ')}. ${cap1(FEM[n] === 'o' ? 'o silabă' : FEM[n] + ' silabe')}.` };
}

/* ---------- the levels ---------- */
const LEVELS = {
  citire: [
    letterLevel('c1', 0, 8, 'Primele litere', 'First letters'),
    syllableLevel('c2', 'Primele silabe', 'First syllables', s => 'mnr'.includes(s[0])),
    letterLevel('c3', 8, 17, 'Litere noi', 'New letters'),
    syllableLevel('c4', 'Silabe noi', 'New syllables', s => 'slvfșz'.includes(s[0])),
    wordLevel('c5', 'Primele cuvinte', 'First words', firstWords, 8),
    letterLevel('c6', 17, LETTERS.length, 'Ultimele litere', 'The last letters'),
    syllableLevel('c7', 'Toate silabele', 'All syllables', s => 'ctpdbgț'.includes(s[0])),
    wordLevel('c8', 'Cuvinte', 'Words', plainWords, 10),
    wordLevel('c9', 'Cuvinte lungi', 'Long words', longWords, 10),
    {
      id: 'c10', ro: 'Grupuri de litere', en: 'Letter groups', units: GROUPS.map(x => x.g),
      teachUnit(u) {
        const x = GROUPS.find(y => y.g === u), names = [...u].map(LETTER_NAME_SAY), list = names.slice(0, -1).join(', ') + ' și ' + names[names.length - 1];
        return { kind: 'teach', kicker: 'learn', visual: `<div class="t-letter"><span class="glyph lgroup">${esc(up(u))}<span class="lo">${esc(u)}</span></span></div><div class="t-word">${pic(x.e)}<span class="word">${esc(x.w)}</span></div>`,
          lines: [say(`Literele ${list} se citesc împreună: ${u}.`, `The letters ${[...u].map(up).join(', ')} are read together: ${u}.`), say(`${cap1(u)}, ca în ${x.w}.`, `${u}, as in ${x.w}.`)] };
      },
      make(u) {
        const x = GROUPS.find(y => y.g === u), wrong = sample(GROUPS.filter(y => y.fam === x.fam && y.g !== u), 2).map(y => y.g);
        return { kind: 'choice', signs: true, hear: true, say: `Cum începe cuvântul ${x.w}? ${x.w}.`, cap: say('Cum începe cuvântul? Ascultă.', `How does the word start? Listen. (${WT[x.w].en})`),
          stage: pic(x.e, true), opts: shuffle([u, ...wrong]).map(g => ({ id: g, html: `<span class="wd">${esc(g)}</span>` })), ans: u, reveal: `${cap1(x.w)} începe cu ${u}.` };
      },
    },
    {
      id: 'c11', ro: 'Propoziții', en: 'Sentences', units: SENTENCES.map((_, i) => String(i)),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: sentence('Pisica bea lapte.'),
        lines: [say('Acum citim propoziții, cuvânt cu cuvânt.', 'Now we read sentences, word by word.'), say('Citește tu întâi. Dacă un cuvânt e prea greu, apasă pe el.', 'Read it yourself first. If a word is too hard, tap it.')] }),
      make(u, occ) {
        const x = SENTENCES[+u], others = sample(SENTENCES.filter(y => y !== x), 2), words = x.t.replace(/\.$/, '').split(' ');
        const opts = shuffle([x, ...others]).map(y => ({ id: y.t, html: pic(y.e) }));
        if (occ === 0 || Math.random() < 0.5) return { kind: 'road', segs: words, join: ' ', model: false, word: x.t, pic: x.e, say: 'Citește propoziția, cuvânt cu cuvânt.', cap: say('Citește propoziția, apoi alege imaginea.', `Read the sentence, then pick the picture. (${x.en})`), opts, ans: x.t, reveal: x.t };
        return { kind: 'choice', say: 'Citește propoziția și alege imaginea.', cap: say('Citește propoziția și alege imaginea.', `Read the sentence and pick the picture. (${x.en})`), stage: sentence(x.t), opts, ans: x.t, help: x.t, reveal: x.t };
      },
    },
  ],
  matematica: [
    {
      id: 'm1', ro: 'Câte sunt?', en: 'How many?', units: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], rep: 1, probe: ['6', '7', '8', '9'],
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: objs(5, '🚗'),
        lines: [say('Hai să numărăm mașinile. Atinge fiecare mașină.', "Let's count the cars. Touch each car."), ...[1, 2, 3, 4, 5].map(i => ({ ro: String(i), en: String(i), hl: i - 1, quiet: true })), say('Sunt cinci mașini.', 'There are five cars.')] }),
      make(u) {
        const n = +u, th = pick(THINGS);
        if (n <= 5 && Math.random() < 0.5) return { kind: 'choice', say: 'Câte puncte vezi?', cap: say('Câte puncte vezi?', 'How many dots do you see?'), stage: dice(n), opts: numOpts(n, near(n, 1, 6)), ans: u, reveal: `Sunt ${n}.` };
        return { kind: 'choice', count: true, say: `${th.q} ${th.pl} sunt? Numără-${th.cl}.`, cap: say(`${th.q} ${th.pl} sunt?`, `How many ${th.en}? Count them.`), stage: objs(n, th.e), opts: numOpts(n, near(n, 1, 10)), ans: u, reveal: `Răspunsul este ${n}.` };
      },
    },
    {
      id: 'm2', ro: 'Drumul cu numere', en: 'The number road', units: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], rep: 1, probe: ['6', '7', '8', '9'],
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="t-line">${[0, 1, 2, 3, 4, 5].map(i => `<span>${i}</span>`).join('')}</div>`,
        lines: [say('Pe drum sunt numere, ca la un joc.', 'The road has numbers on it, like a board game.'), say('Cu cât mergi mai departe, cu atât numărul e mai mare.', 'The further you drive, the bigger the number.')] }),
      make: u => lineTask('find', +u, 0),
    },
    {
      id: 'm3', ro: 'Facem 10', en: 'Making 10', units: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], rep: 2,
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: parking(7),
        lines: [say('Parcarea are zece locuri.', 'The car park has ten spaces.'), say('Sunt 7 mașini. Mai sunt 3 locuri libere.', 'There are 7 cars. 3 spaces are free.'), say('7 și 3 fac 10.', '7 and 3 make 10.')] }),
      make(u) { const k = +u; return { kind: 'choice', say: `În parcare sunt ${k === 1 ? 'o mașină' : `${FEM[k]} mașini`}. Câte locuri sunt libere?`, cap: say(`${k} + ? = 10`, `${k} cars are parked. How many spaces are free?`), stage: parking(k), opts: numOpts(10 - k, near(10 - k, 0, 10)), ans: String(10 - k), reveal: `${k} și ${10 - k} fac 10.` }; },
    },
    {
      id: 'm4', ro: 'Adunăm până la 10', en: 'Adding to 10', rep: 2,
      units: (() => { const u = []; for (let s = 2; s <= 10; s++) for (let a = 1; a < s; a++) u.push(`${a}+${s - a}`); return u; })(),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="t-line">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<span${i === 5 ? ' class="hl"' : ''}>${i}</span>`).join('')}</div>`,
        lines: [say('Când adunăm, pornim de la numărul mare.', 'When we add, we start from the big number.'), say('5 plus 3: pornim de la 5 și mergem 3 pași: 6, 7, 8.', '5 plus 3: start at 5 and move 3 steps: 6, 7, 8.'), say('5 plus 3 fac 8.', '5 plus 3 make 8.')] }),
      make(u) {
        const [a, b] = u.split('+').map(Number);
        if (Math.random() < 0.55) return lineTask('fwd', Math.max(a, b), Math.min(a, b));
        const th = pick(THINGS);
        return { kind: 'choice', count: true, say: `Cât fac ${a} plus ${b}?`, cap: say(`${a} + ${b} = ?`, `What is ${a} + ${b}?`), stage: `<div class="sum">${objs(a, th.e)}<span class="op">+</span>${objs(b, th.e)}</div>`, opts: numOpts(a + b, near(a + b, 1, 10)), ans: String(a + b), reveal: `${a} plus ${b} fac ${a + b}.` };
      },
    },
    {
      id: 'm5', ro: 'Scădem până la 10', en: 'Taking away to 10', rep: 2,
      units: (() => { const u = []; for (let a = 2; a <= 10; a++) for (let b = 1; b < a; b++) u.push(`${a}-${b}`); return u; })(),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: parking(5, 0, 2),
        lines: [say('Scăderea înseamnă că pleacă ceva.', 'Taking away means something leaves.'), say('Sunt cinci mașini. Pleacă două.', 'There are five cars. Two drive away.'), say('Au rămas trei. Cinci minus doi fac trei.', 'Three are left. Five minus two make three.')] }),
      make(u) {
        const [a, b] = u.split('-').map(Number);
        if (Math.random() < 0.5) return lineTask('back', a, b);
        return { kind: 'choice', say: `Sunt ${a} mașini. Pleacă ${b}. Câte rămân? ${a} minus ${b}.`, cap: say(`${a} − ${b} = ?`, `${a} cars, ${b} leave. How many are left?`), stage: parking(a, 0, b), opts: numOpts(a - b, near(a - b, 0, 10)), ans: String(a - b), reveal: `${a} minus ${b} fac ${a - b}.` };
      },
    },
    {
      id: 'm6', ro: 'Numere până la 20', en: 'Numbers to 20', units: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20'], rep: 1,
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: parking(10, 3),
        lines: [say('O parcare plină are zece mașini.', 'A full car park has ten cars.'), say('Și încă trei în a doua parcare.', 'And three more in the second one.'), say('Zece și trei fac 13.', 'Ten and three make 13.')] }),
      make(u) {
        const n = +u;
        if (Math.random() < 0.5) return { kind: 'choice', hear: true, say: `Atinge numărul ${n}.`, cap: say('Ascultă și atinge numărul.', 'Listen and tap the number.'), stage: '', opts: numOpts(n, near(n, 1, 20, [n - 10])), ans: u, reveal: `Acesta este numărul ${n}.` };
        return { kind: 'choice', say: 'Câte mașini sunt în parcări?', cap: say('Câte mașini sunt?', 'How many cars are there?'), stage: parking(10, n - 10), opts: numOpts(n, near(n, 1, 20)), ans: u, reveal: `Zece și ${n - 10} fac ${n}.` };
      },
    },
    {
      id: 'm7', ro: 'Trecem peste 10', en: 'Crossing 10', rep: 2,
      units: (() => { const u = []; for (let a = 9; a >= 5; a--) for (let b = 2; b <= 9; b++) if (a + b > 10 && b <= a) u.push(`${a}+${b}`); return u; })(),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: parking(8, 5),
        lines: [say('Când trecem peste zece, întâi completăm până la zece.', 'When we go past ten, we first fill up to ten.'), say('8 plus 2 fac 10.', '8 plus 2 make 10.'), say('Mai rămân 3. 10 plus 3 fac 13. Deci 8 plus 5 fac 13.', '3 are left. 10 plus 3 make 13. So 8 plus 5 make 13.')] }),
      make(u) {
        const [a, b] = u.split('+').map(Number);
        return { kind: 'choice', say: `Cât fac ${a} plus ${b}?`, cap: say(`${a} + ${b} = ?`, `What is ${a} + ${b}?`), stage: `${parking(a, b)}<div class="eq">${a} + ${b} = ?</div>`, opts: numOpts(a + b, near(a + b, 10, 20)), ans: String(a + b), reveal: `${a} plus ${10 - a} fac 10, plus ${b - (10 - a)} fac ${a + b}.` };
      },
    },
    {
      id: 'm8', ro: 'Numere până la 100', en: 'Numbers to 100', rep: 1, units: mathFacts(r => String(21 + Math.floor(r() * 79)), 30, 11),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: blocks(34),
        lines: [say('Fiecare bară lungă înseamnă zece.', 'Each long bar means ten.'), say('Fiecare pătrățel mic înseamnă unu.', 'Each small square means one.'), say('Trei bare și patru pătrățele fac 34.', 'Three bars and four squares make 34.')] }),
      make(u) {
        const n = +u, sw = Number(String(n).split('').reverse().join('')), extra = sw !== n && sw > 9 ? [sw] : [];
        if (Math.random() < 0.5) return { kind: 'choice', say: 'Ce număr este acesta?', cap: say('Ce număr este acesta?', 'What number is this?'), stage: blocks(n), opts: numOpts(n, near(n, 10, 99, extra)), ans: u, reveal: `Răspunsul este ${n}.` };
        return { kind: 'choice', hear: true, say: `Atinge numărul ${n}.`, cap: say('Ascultă și atinge numărul.', 'Listen and tap the number.'), stage: '', opts: numOpts(n, near(n, 10, 99, extra)), ans: u, reveal: `Acesta este numărul ${n}.` };
      },
    },
    {
      id: 'm9', ro: 'Calcule până la 100', en: 'Sums to 100', rep: 2,
      units: mathFacts(r => {
        const a = 11 + Math.floor(r() * 78), at = Math.floor(a / 10), ao = a % 10;
        if (r() < 0.55) { const b = Math.floor(r() * (10 - at)) * 10 + Math.floor(r() * (10 - ao)); return b > 0 ? `${a}+${b}` : `${a}+1`; }
        const b = Math.floor(r() * (at + 1)) * 10 + Math.floor(r() * (ao + 1)); return b > 0 && b < a ? `${a}-${b}` : `${a}-${Math.min(ao, 1) || 10}`;
      }, 40, 23),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: '<div class="eq">23 + 14 = 37</div><div class="cols"><span>3 + 4 = 7</span><span>20 + 10 = 30</span></div>',
        lines: [say('Adunăm unitățile cu unitățile și zecile cu zecile.', 'We add ones with ones and tens with tens.'), say('3 plus 4 fac 7. 20 plus 10 fac 30.', '3 plus 4 make 7. 20 plus 10 make 30.'), say('Deci 23 plus 14 fac 37.', 'So 23 plus 14 make 37.')] }),
      make(u) {
        const add = u.includes('+'), [a, b] = u.split(/[+-]/).map(Number), r = add ? a + b : a - b, op = add ? 'plus' : 'minus', sym = add ? '+' : '−';
        return { kind: 'choice', say: `Cât fac ${a} ${op} ${b}?`, cap: say(`${a} ${sym} ${b} = ?`, `What is ${a} ${sym} ${b}?`), stage: `<div class="eq big">${a} ${sym} ${b} = ?</div>`, opts: numOpts(r, near(r, 0, 100)), ans: String(r), reveal: `${a} ${op} ${b} fac ${r}.` };
      },
    },
    {
      id: 'm10', ro: 'Înmulțirea cu 2, 4, 10, 5 și 3', en: 'Times tables 2, 4, 10, 5 and 3', rep: 2,
      units: [2, 4, 10, 5, 3].flatMap(n => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => `${k}x${n}`)),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="vehrow">${wheelsPic('moto', 2).repeat(3)}</div><div class="eq">3 × 2 = 6</div>`,
        lines: [say('O motocicletă are două roți.', 'A motorcycle has two wheels.'), say('Trei motociclete au 2, 4, 6 roți.', 'Three motorcycles have 2, 4, 6 wheels.'), say('3 ori 2 înseamnă de 3 ori câte 2. Fac 6.', '3 times 2 means 2, three times. That makes 6.')] }),
      make: u => timesTask(u),
    },
    {
      id: 'm11', ro: 'Înmulțirea cu 6, 7, 8 și 9', en: 'Times tables 6 to 9', rep: 2,
      units: [6, 7, 8, 9].flatMap(n => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => `${k}x${n}`)),
      make: u => timesTask(u),
    },
  ],
  scriere: [
    {
      id: 's1', ro: 'Bate din palme', en: 'Clap the syllables', rep: 1, units: shuffleSeed(WORDS.filter(x => x.s.length <= 4).map(x => x.w), 7),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="t-word">${pic('🚗')}<span class="word">ma-și-nă</span></div>${beats(3, true)}`,
        lines: [say('Bătem din palme la fiecare silabă.', 'We clap once for each syllable.'), say('Ma, și, nă. Trei bătăi. Mașina are trei silabe.', 'Ma, și, nă. Three claps. Mașină has three syllables.')],
        fab: { lines: [say('Claxonăm o dată la fiecare silabă.', 'We honk once for each syllable.'), say('Ma, și, nă. Trei claxoane. Mașina are trei silabe.', 'Ma, și, nă. Three honks. Mașină has three syllables.')] } }),
      make: u => clapTask(WT[u]),
    },
    {
      id: 's2', ro: 'Litere mari', en: 'Capital letters', units: LETTERS.map(x => x.l), maxNew: 3, need: 16, noProbe: true, skipIf: () => S.lv.citire >= 4,
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="t-letter"><span class="glyph trail">A</span></div>`,
        lines: [say('Litera este un traseu de noroi.', 'The letter is a mud trail.'), say('Pune degetul pe motocicletă și condu-o pe tot traseul, încet.', 'Put your finger on the motorcycle and ride it along the whole trail, slowly.')],
        fab: { visual: '<div class="t-letter"><span class="glyph paint">A</span></div>', lines: [say('Vopsim litera pe plăcuță.', 'We paint the letter on the plate.'), say('Pune degetul pe pistolul de vopsit și vopsește toată litera, încet.', 'Put your finger on the spray gun and paint the whole letter, slowly.')] } }),
      make: u => traceTask(up(u), u, true),
    },
    { id: 's3', ro: 'Litere mici', en: 'Small letters', units: LETTERS.map(x => x.l), maxNew: 3, need: 16, noProbe: true, skipIf: () => S.lv.citire >= 4, make: u => traceTask(u, u, false) },
    {
      id: 's4', ro: 'Încarcă silabele', en: 'Load the syllables', rep: 2, units: WORDS.filter(x => x.s.length >= 2 && x.s.length <= 4).map(x => x.w),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="t-word">${pic('🚗')}</div><div class="slots demo"><span class="slot filled">ma</span><span class="slot filled">și</span><span class="slot filled">nă</span></div>`,
        lines: [say('Scriem cuvântul din silabe.', 'We write the word from its syllables.'), say('Ascultă cuvântul. Citește silabele și pune-le în ordine.', 'Listen to the word. Read the syllables and put them in order.')] }),
      make(u) {
        const x = WT[u], extra = pick(WORDS.filter(y => y.w !== u).flatMap(y => y.s).filter(s => !x.s.includes(s)));
        return { kind: 'build', hear: true, say: `Scrie cuvântul ${u}.`, cap: say('Citește silabele și pune-le în ordine.', `Read the syllables and put them in order. (${x.en})`),
          stage: pic(x.e, true), target: x.s, groups: x.s.map(() => 1), tiles: shuffle([...x.s, extra]), speakTiles: false, help: `${x.s.join(', ')}.`, reveal: `${x.s.join(', ')}. ${u}.` };
      },
    },
    {
      id: 's5', ro: 'Cutii cu sunete', en: 'Sound boxes', rep: 2, units: WORDS.filter(x => x.w.length <= 6 && x.w.length >= 2 && !/ch|gh/.test(x.w)).map(x => x.w),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="t-word">${pic('🐴')}</div><div class="slots demo"><span class="slot filled">c</span><span class="slot filled">a</span><span class="slot filled">l</span></div>`,
        lines: [say('Fiecare sunet are cutia lui.', 'Each sound has its own box.'), say('Scriem silabă cu silabă. Eu îți spun silaba, tu pui literele.', 'We write syllable by syllable. I say the syllable, you put in the letters.')] }),
      make(u) {
        const x = WT[u], letters = [...u], extra = sample('aeioumnrstlpcă'.split('').filter(c => !letters.includes(c)), 2);
        return { kind: 'build', hear: true, say: `Scrie cuvântul ${u}.`, cap: say('Pune literele în cutii.', `Put the letters in the boxes. (${x.en})`),
          stage: pic(x.e, true), target: letters, groups: x.s.map(s => s.length), sylls: x.s, tiles: shuffle([...letters, ...extra]), speakTiles: false, letters: true, help: `${x.s.join(', ')}. ${u}.`, reveal: `${u}.` };
      },
    },
    {
      id: 's6', ro: 'Propoziții', en: 'Sentences', rep: 2, units: SENTENCES.map((x, i) => [x, i]).filter(([x]) => x.t.split(' ').length <= 5).map(([, i]) => String(i)),
      make(u) {
        const x = SENTENCES[+u], words = x.t.replace(/\.$/, '').split(' ');
        return { kind: 'build', hear: true, say: `Ascultă și pune cuvintele în ordine. ${x.t}`, cap: say('Citește cuvintele și pune-le în ordine.', `Read the words and put them in order. (${x.en})`),
          stage: pic(x.e), target: words, groups: words.map(() => 1), tiles: shuffle(words), speakTiles: false, words: true, help: x.t, reveal: x.t };
      },
    },
  ],
};
const SUBS = ['citire', 'matematica', 'scriere'];

/* ---------- the workshop: build a real car part by part ---------- */
// Six stations, eighteen parts, each a real photo. A new part is first shown with its name and what
// it does; then a task puts it on the 3D car. The tasks ask him to read and write the part's name
// as soon as he can: by ear only before he knows syllables, then first letter, first syllable,
// reading the name to find the part, choosing the written name, the syllable road, and writing it.
// The voice names the part after his answer, never before a reading task.
const PT = Object.fromEntries(PARTS.map(x => [x.id, x]));
const partPic = (id, big) => `<span class="pic photo part${big ? ' big' : ''}"><img src="pics/parts/${id}.webp" alt="" draggable="false"></span>`;
const ORDER_RULE = 'Întâi scheletul și roțile. Apoi motorul și ce îi trebuie. Apoi interiorul. La sfârșit caroseria și luminile.';
function workTeach() {
  return { kind: 'teach', kicker: 'workshop', visual: '', // the lift is the picture
    lines: [say('Construim o mașină adevărată, piesă cu piesă.', 'We build a real car, part by part.'),
      say('Întâi scheletul și roțile. Apoi motorul și ce îi trebuie.', 'First the frame and the wheels. Then the engine and what it needs.'),
      say('Apoi interiorul. La sfârșit caroseria și luminile.', 'Then the inside. Last the body and the lights.'),
      say('Citește numele fiecărei piese, ca un mecanic adevărat.', 'Read the name of every part, like a real mechanic.')] };
}
// A new part: its photo, its name to read, and what it does.
function meetCard(x) {
  return { kind: 'meet', part0: x.id, sub: 'atelier', word: x.w, segs: x.s, lines: [`${cap1(x.w)}.`, x.does], en: x.en };
}
function workTypes() {
  const r = S.lv.citire, w = S.lv.scriere, t = ['label']; // reading the name is there at every level
  if (r < 5) t.push('letter');
  if (r >= 2) t.push('label', 'syl');
  if (r >= 4) t.push('road', 'name', 'label');
  if (w >= 3) t.push('crates');
  return t;
}
const partOpts = (x, pool) => shuffle([x, ...sample(pool.filter(y => y.id !== x.id), 2)]).map(y => ({ id: y.id, html: partPic(y.id) }));
function workTask(k, n, force) {
  const x = PARTS[k], later = PARTS.slice(k + 1), others = PARTS.filter(y => y.id !== x.id);
  // wrong answers come from the same stations first, so he cannot rule them out by where they go
  const near = others.filter(y => Math.abs(y.st - x.st) <= 1), pool = near.length >= 2 ? near : others;
  const base = { part: x.id, key: `work:${x.id}`, lv: 'work', sub: 'atelier', after: `Am montat ${x.the}.` };
  const types = workTypes();
  let type = force || (n % 3 === 2 && later.length >= 2 ? 'order' : types[(k + n + S.build.done) % types.length]);
  if ((type === 'crates' || type === 'syl' || type === 'road') && x.s.length < 2) type = S.lv.citire >= 2 ? 'label' : types[0];
  if (type === 'order') {
    const txt = S.lv.citire >= 4; // once he reads words, the answers are the written names
    return Object.assign(base, { kind: 'choice', signs: txt, say: 'Ce montăm acum?', cap: say('Ce montăm acum?', 'What goes on next?'),
      stage: '', opts: txt ? shuffle([x, ...sample(later, 2)]).map(y => ({ id: y.id, html: `<span class="wd">${esc(y.w)}</span>` })) : partOpts(x, later),
      ans: x.id, help: ORDER_RULE, reveal: `Acum montăm ${x.the}.` });
  }
  if (type === 'letter') {
    const first = x.w[0], known = LETTERS.slice(0, S.lv.citire >= 5 ? LETTERS.length : 17);
    const wrong = sample(known.filter(y => y.l !== first), 2);
    return Object.assign(base, { kind: 'choice', signs: true, hear: true, say: `${cap1(x.w)}. Cu ce literă începe?`, cap: say('Cu ce literă începe?', `Which letter does it start with? (${x.en})`),
      stage: partPic(x.id, true), opts: shuffle([first, ...wrong.map(y => y.l)]).map(l => ({ id: l, html: glyph(l) })), ans: first, reveal: `${cap1(x.w)} începe cu litera ${LETTER_NAME_SAY(first)}.` });
  }
  if (type === 'syl') {
    const wrong = sample([...new Set(others.filter(y => y.s.length > 1).map(y => y.s[0]))].filter(q => q !== x.s[0]), 2);
    return Object.assign(base, { kind: 'choice', signs: true, hear: true, say: `${cap1(x.w)}. Cu ce silabă începe?`, cap: say('Cu ce silabă începe?', `Which syllable does it start with? (${x.en})`),
      stage: partPic(x.id, true), opts: shuffle([x.s[0], ...wrong]).map(q => ({ id: q, html: `<span class="wd">${esc(q)}</span>` })), ans: x.s[0], reveal: `${cap1(x.w)} începe cu ${x.s[0]}.` });
  }
  if (type === 'name') return Object.assign(base, { kind: 'choice', signs: true, say: 'Cum se numește piesa? Citește și alege.', cap: say('Cum se numește piesa? Citește și alege.', `What is the part called? Read and pick. (${x.en})`),
    stage: partPic(x.id, true), opts: shuffle([x, ...sample(pool, 2)]).map(y => ({ id: y.id, html: `<span class="wd">${esc(y.w)}</span>` })), ans: x.id, before: `${cap1(x.w)}.`, reveal: `Aceasta este piesa: ${x.w}.` });
  if (type === 'road') return Object.assign(base, { kind: 'road', segs: x.s, join: '', model: false, word: x.w, pic: '',
    say: 'Citește numele piesei, bucată cu bucată.', cap: say('Citește numele piesei.', `Read the name of the part. (${x.en})`), opts: partOpts(x, pool), ans: x.id, reveal: `Ai citit ${x.w}.` });
  if (type === 'crates') {
    const extra = pick(others.flatMap(y => y.s).filter(q => !x.s.includes(q)));
    return Object.assign(base, { kind: 'build', hear: true, say: `Scrie numele piesei: ${x.w}.`, cap: say('Citește silabele și pune-le în ordine.', `Read the syllables and put them in order. (${x.en})`),
      stage: partPic(x.id, true), target: x.s, groups: x.s.map(() => 1), tiles: shuffle([...x.s, extra]), speakTiles: false, help: `${x.s.join(', ')}.`, reveal: `${x.s.join(', ')}. ${x.w}.` });
  }
  return Object.assign(base, { kind: 'choice', say: 'Citește numele și alege piesa.', cap: say('Citește numele și alege piesa.', `Read the name and pick the part. (${x.en})`),
    stage: sylls(x.s), opts: partOpts(x, pool), ans: x.id, help: `${x.s.join(', ')}.`, before: `${cap1(x.w)}.`, reveal: `Scrie ${x.w}.` });
}
// What does it do? Asked about parts that are already on the car.
function funcTask(x, pool) {
  if (S.lv.citire >= 7) return { kind: 'choice', key: `workq:${x.id}`, lv: 'work', sub: 'atelier', say: 'Citește întrebarea și alege piesa.',
    cap: say('Citește întrebarea și alege piesa.', `Read the question and pick the part. (${x.en})`),
    stage: sentence(x.q), opts: partOpts(x, pool), ans: x.id, help: x.q, after: x.does, reveal: x.does };
  return { kind: 'choice', hear: true, key: `workq:${x.id}`, lv: 'work', sub: 'atelier', say: x.q, cap: say(x.q, `What does it do? (${x.en})`),
    stage: '', opts: partOpts(x, pool), ans: x.id, after: x.does, reveal: x.does };
}
// Turbo 7: a job opens with its part. The work card the first two times he meets the part, then the part's own task:
// a reading job reads its name (the form grows with his reading level), a writing job puts the name together from
// syllables (or finds its first letter while he is still on letters). Number jobs go straight to their lesson.
function jobLead(p, short) {
  const x = PT[p], k = PARTS.indexOf(x), out = [], r = S.lv.citire, w = S.lv.scriere, two = x.s.length > 1;
  if (((S.partSeen || {})[p] || 0) < 2) out.push(meetCard(x));
  const type = JOB[p] === 'scriere' ? (w >= 3 && two ? 'crates' : r < 5 ? 'letter' : 'label')
    : JOB[p] === 'citire' ? (r >= 4 ? (two ? pick(['road', 'name']) : 'name') : r >= 2 && two ? pick(['label', 'syl']) : 'label') : null;
  if (type && !short) out.push(Object.assign(workTask(k, 0, type), { part: null, after: `${cap1(x.w)}.`, lead: true }));
  return out;
}
// One workshop session is one station: its parts, then one or two questions about what they do.
function workRound() {
  const out = [], done = S.build.parts.length;
  if (!S.seenWork) out.push(Object.assign(workTeach(), { sub: 'atelier', workTeach: true }));
  if (done >= PARTS.length) return out;
  const st = PARTS[done].st, todo = PARTS.filter((x, k) => x.st === st && k >= done), on = PARTS.filter(y => y.st <= st);
  todo.forEach((x, n) => { if (((S.partSeen || {})[x.id] || 0) < 2) out.push(meetCard(x)); out.push(workTask(PARTS.indexOf(x), n)); });
  sample(todo, Math.min(2, todo.length)).forEach(x => out.push(funcTask(x, on.length >= 3 ? on : PARTS)));
  return out;
}
const levelOf = sub => LEVELS[sub][Math.min(S.lv[sub], LEVELS[sub].length - 1)];
