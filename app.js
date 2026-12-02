'use strict';
// Pas cu pas: reading, numbers and writing by ear, for a child who is catching up.
// Everything is spoken in Romanian. DEMO_EN adds an English switch so adults who
// do not read Romanian can follow the demo; set it to false to remove English.
const DEMO_EN = true;
const APP_VERSION = '1.0';
const KEY = 'pcp:';
const ROUND = 6;            // questions per round: short enough to hold attention
const NEW_PER_ROUND = 2;    // new things per round: few, so they stick

/* ---------- state ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* private mode: keep going */ } },
};
const FRESH = () => ({ lv: { citire: 0, matematica: 0, scriere: 0 }, units: {}, hist: {}, seenLevel: {}, stickers: [], rate: 'slow', lang: 'ro', rounds: 0 });
let S = Object.assign(FRESH(), store.get('state', {}));
const save = () => store.set('state', S);
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
const L = () => (DEMO_EN && S.lang === 'en' ? 'en' : 'ro');

/* ---------- words on screen ---------- */
const STR = {
  ro: {
    start: 'Hai să învățăm', citire: 'Citire', matematica: 'Numere', scriere: 'Scriere',
    hello: 'Bună! Apasă pe mine și îți spun ce facem.', home: 'Acasă', again: 'Încă o rundă',
    gotit: 'Am înțeles', listenAgain: 'Ascultă din nou', listen: 'Ascultă', clear: 'Șterge', next: 'Mai departe',
    adults: 'Pentru adulți', hold: 'Ține apăsat', collection: 'Colecția mea', emptyShelf: 'Aici vin abțibildurile tale.',
    newSticker: 'Ai câștigat un abțibild nou!', newLevel: 'Nivel nou!', pause: 'Pauză', bravo: 'Bravo!',
    longBreak: 'Ai lucrat mult azi. Acum fă o pauză mai lungă.',
    newLetter: 'Literă nouă', learn: 'Învățăm ceva nou', noVoice: 'Nu găsesc o voce în limba română pe acest aparat.',
  },
  en: {
    start: "Let's learn", citire: 'Reading', matematica: 'Numbers', scriere: 'Writing',
    hello: 'Hi! Tap me and I will tell you what we do.', home: 'Home', again: 'One more round',
    gotit: 'Got it', listenAgain: 'Listen again', listen: 'Listen', clear: 'Clear', next: 'Next',
    adults: 'For adults', hold: 'Press and hold', collection: 'My collection', emptyShelf: 'Your stickers will go here.',
    newSticker: 'You earned a new sticker!', newLevel: 'New level!', pause: 'Break', bravo: 'Well done!',
    longBreak: 'You worked a lot today. Time for a longer break.',
    newLetter: 'New letter', learn: 'Something new', noVoice: 'No Romanian voice found on this device.',
  },
};
const t = k => STR[L()][k] ?? STR.ro[k];
const PRAISE = [['Bravo!', 'Well done!'], ['Foarte bine!', 'Very good!'], ['Super!', 'Super!'], ['Excelent!', 'Excellent!'], ['Ai reușit!', 'You did it!'], ['Minunat!', 'Wonderful!']];
const TRY = [['Mai încearcă.', 'Try again.'], ['Aproape! Mai încearcă o dată.', 'Almost! Try once more.']];

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const view = document.getElementById('view');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sample = (a, n) => shuffle(a).slice(0, n);
const up = s => s.toLocaleUpperCase('ro-RO');
const cap1 = s => up(s[0]) + s.slice(1);
const nm = l => LETTER_NAME[l] || l;
const LT = Object.fromEntries(LETTERS.map(x => [x.l, x]));
const WT = Object.fromEntries(WORDS.map(x => [x.w, x]));
function seeded(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let r = Math.imul(seed ^ seed >>> 15, 1 | seed); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const I = {
  speaker: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};

/* ---------- voice ---------- */
const Voice = { v: null };
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices().filter(v => /^ro([-_]|$)/i.test(v.lang));
    Voice.v = vs.find(v => /ioana/i.test(v.name)) || vs.find(v => v.localService) || vs[0] || null;
  } catch (e) { Voice.v = null; }
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
let speakToken = 0;
// Speaks Romanian. Resolves true when it finished, false when something else interrupted it.
function speak(text, rate = 1) {
  return new Promise(res => {
    if (!text || !('speechSynthesis' in window)) return res(true);
    const my = ++speakToken;
    let done = false;
    const fin = () => { if (done) return; done = true; clearTimeout(tm); document.body.classList.remove('speaking'); res(my === speakToken); };
    const tm = setTimeout(fin, 1500 + text.length * 110);
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ro-RO'; if (Voice.v) u.voice = Voice.v;
      u.rate = (S.rate === 'slow' ? 0.82 : 0.97) * rate;
      u.onend = fin; u.onerror = fin;
      document.body.classList.add('speaking');
      speechSynthesis.speak(u);
    } catch (e) { fin(); }
  });
}
function hush() { speakToken++; document.body.classList.remove('speaking'); try { speechSynthesis.cancel(); } catch (e) { /* none */ } }
// iOS only allows speech after a touch: say nothing on the first touch to unlock it.
document.addEventListener('pointerdown', () => { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* none */ } }, { once: true });

let actx;
function tone(kind) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const now = actx.currentTime;
    const notes = kind === 'good' ? [[660, 0], [880, 0.12]] : [[220, 0]];
    for (const [f, d] of notes) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = kind === 'good' ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + d);
      g.gain.exponentialRampToValueAtTime(kind === 'good' ? 0.16 : 0.1, now + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.3);
      o.connect(g).connect(actx.destination); o.start(now + d); o.stop(now + d + 0.32);
    }
  } catch (e) { /* no audio */ }
}

/* ---------- building blocks for the screens ---------- */
const pic = e => `<span class="pic">${e}</span>`;
const glyph = l => `<span class="glyph">${esc(up(l))}<span class="lo">${esc(l)}</span></span>`;
const num = n => `<span class="num">${n}</span>`;
const sylls = s => `<span class="word-big">${s.map(x => `<span class="syl">${esc(x)}</span>`).join('<span class="dash">-</span>')}</span>`;
const say = (ro, en) => ({ ro, en: en || ro });
function objs(n, e, opts = {}) {
  let h = '';
  for (let i = 0; i < n; i++) h += `<button type="button" class="obj${opts.gone && i >= n - opts.gone ? ' gone' : ''}${opts.cls ? ' ' + opts.cls : ''}" aria-label="${i + 1}">${e}</button>`;
  return `<div class="objs${n > 10 ? ' small' : ''}">${h}</div>`;
}
function frames(a, b = 0, gone = 0) {
  // Two ten-frames: a dots first, then b dots in the second colour, the last `gone` faded.
  const total = a + b; let h = '';
  for (let f = 0; f < 2; f++) {
    h += '<div class="tf">';
    for (let i = f * 10; i < f * 10 + 10; i++) {
      const cls = i < a ? 'd a' : i < total ? 'd b' : '';
      h += `<span class="cell"><span class="${cls}${i < total && i >= total - gone ? ' gone' : ''}"></span></span>`;
    }
    h += '</div>';
    if (total <= 10 && f === 0) break;
  }
  return `<div class="tfs">${h}</div>`;
}
function blocks(n) {
  const tens = Math.floor(n / 10), ones = n % 10;
  return `<div class="blocks">${'<span class="bar"></span>'.repeat(tens)}<span class="ones">${'<span class="cube"></span>'.repeat(ones)}</span></div>`;
}
function groupsOf(k, n) {
  return `<div class="groups${k * n > 30 ? ' tight' : ''}">${Array.from({ length: k }, () => `<span class="grp">${'<span class="gd"></span>'.repeat(n)}</span>`).join('')}</div>`;
}
const sentence = s => `<p class="sent">${s.split(' ').map(w => `<button type="button" class="w" data-say="${esc(w.replace(/[.,!?]/g, ''))}">${esc(w)}</button>`).join(' ')}</p>`;
function near(n, lo, hi, extra = []) {
  // Two plausible wrong answers close to n.
  const c = shuffle([...extra, n + 1, n - 1, n + 2, n - 2, n + 10, n - 10].filter(x => x >= lo && x <= hi && x !== n));
  const out = [...new Set(c)].slice(0, 2);
  while (out.length < 2) { const x = lo + rnd(hi - lo + 1); if (x !== n && !out.includes(x)) out.push(x); }
  return out;
}
const numOpts = (n, wrong) => shuffle([n, ...wrong]).map(x => ({ id: String(x), html: num(x) }));

/* ---------- levels ---------- */
function letterTeach(x) {
  const N = nm(x.l);
  return {
    kind: 'teach', kicker: 'newLetter',
    visual: `<div class="t-letter">${glyph(x.l)}</div><div class="t-word">${pic(x.e)}<span class="word">${esc(x.w)}</span></div>`,
    lines: [say(`Aceasta este litera ${N}.`, `This is the letter ${up(x.l)}.`), say(`${cap1(N)}, ca în ${x.w}.`, `${up(x.l)}, as in ${x.w} (${x.en}).`), say(`Spune și tu: ${x.w}.`, `Say it too: ${x.w}.`)],
  };
}
function letterLevel(id, from, to, ro, en) {
  const set = LETTERS.slice(from, to), known = LETTERS.slice(0, to);
  return {
    id, ro, en, units: set.map(x => x.l), teachUnit: u => letterTeach(LT[u]),
    make(u) {
      const x = LT[u], pool = known.filter(y => y.l !== u);
      if (!x.mid && Math.random() < 0.45) {
        const others = sample(pool.filter(y => !y.mid && y.w[0] !== x.w[0]), 2);
        return { kind: 'choice', say: `Care cuvânt începe cu litera ${nm(u)}?`, cap: say('Care cuvânt începe cu litera aceasta?', 'Which word starts with this letter?'),
          stage: glyph(u), opts: shuffle([x, ...others]).map(y => ({ id: y.l, html: pic(y.e) })), ans: u, reveal: `${cap1(nm(u))}, ca în ${x.w}.` };
      }
      return { kind: 'choice', say: `Unde este litera ${nm(u)}? ${cap1(nm(u))}, ca în ${x.w}.`, cap: say('Unde este litera? Ascultă.', 'Where is the letter? Listen.'),
        stage: `<span class="pic big">${x.e}</span>`, opts: shuffle([x, ...sample(pool, 2)]).map(y => ({ id: y.l, html: glyph(y.l) })), ans: u, reveal: `Aceasta este litera ${nm(u)}.` };
    },
  };
}
function wordLevel(id, words, ro, en) {
  return {
    id, ro, en, units: words.map(x => x.w),
    make(u) {
      const x = WT[u];
      const others = sample(WORDS.filter(y => y.w !== u && Math.abs(y.w.length - u.length) <= 2 && y.e !== x.e && !confusable(u, y.w)), 2);
      if (Math.random() < 0.5) {
        return { kind: 'choice', words: true, say: `Unde scrie ${u}?`, cap: say('Unde scrie cuvântul? Ascultă.', `Where does it say the word? Listen. (${x.en})`),
          stage: `<span class="pic big">${x.e}</span>`, opts: shuffle([x, ...others]).map(y => ({ id: y.w, html: `<span class="wd">${esc(y.w)}</span>` })), ans: u, reveal: `Aici scrie ${u}.` };
      }
      return { kind: 'choice', say: 'Citește cuvântul și alege imaginea.', cap: say('Citește cuvântul și alege imaginea.', `Read the word and pick the picture. (${x.en})`),
        stage: sylls(x.s), opts: shuffle([x, ...others]).map(y => ({ id: y.w, html: pic(y.e) })), ans: u,
        help: `${x.s.join(', ')}. ${u}.`, reveal: `Aici scrie ${u}.` };
    },
  };
}
// Pictures a child could mix up are never offered side by side.
const CONFUSE = [['fulg', 'gheață'], ['apă', 'lapte'], ['copac', 'floare'], ['casă', 'ușă'], ['urs', 'miere']];
const confusable = (a, b) => CONFUSE.some(p => p.includes(a) && p.includes(b));
const shortWords = WORDS.filter(x => x.s.length <= 2 && x.w.length <= 5 && !/ch|gh|ce|ci|ge|gi/.test(x.w));
const longWords = WORDS.filter(x => !shortWords.includes(x) && !/ch|gh/.test(x.w));
const mathFacts = (gen, n, seed) => { const r = seeded(seed), out = new Set(); let guard = 0; while (out.size < n && guard++ < 5000) out.add(gen(r)); return [...out]; };

const LEVELS = {
  citire: [
    letterLevel('c1', 0, 8, 'Primele litere', 'First letters'),
    letterLevel('c2', 8, 16, 'Alte litere', 'More letters'),
    letterLevel('c3', 16, LETTERS.length, 'Ultimele litere', 'The last letters'),
    {
      id: 'c4', ro: 'Silabe', en: 'Syllables', units: SYLLABLES,
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: '<div class="t-eq"><span>M</span><span class="op">+</span><span>A</span><span class="op">=</span><span class="hl">MA</span></div>',
        lines: [say('Când spunem m și a împreună, iese ma.', 'When we say M and A together, we get MA.'), say('Ma este o silabă.', 'MA is a syllable.'), say('Ascultă: ma, me, mi, mo, mu.', 'Listen: ma, me, mi, mo, mu.')] }),
      make(u) {
        const c = u[0], v = u.slice(1);
        const sameC = SYLLABLES.filter(s => s[0] === c && s !== u), sameV = SYLLABLES.filter(s => s.slice(1) === v && s !== u);
        const wrong = [pick(sameC.length ? sameC : SYLLABLES.filter(s => s !== u))];
        wrong.push(pick((sameV.length ? sameV : SYLLABLES).filter(s => s !== u && s !== wrong[0])));
        return { kind: 'choice', say: `Atinge silaba ${u}. ${u}.`, cap: say('Ascultă și atinge silaba.', 'Listen and tap the syllable.'),
          stage: '', opts: shuffle([u, ...wrong]).map(s => ({ id: s, html: `<span class="wd">${esc(s)}</span>` })), ans: u, reveal: `Aici scrie ${u}.` };
      },
    },
    wordLevel('c5', shortWords, 'Cuvinte scurte', 'Short words'),
    wordLevel('c6', longWords, 'Cuvinte lungi', 'Long words'),
    {
      id: 'c7', ro: 'Grupuri de litere', en: 'Letter groups', units: GROUPS.map(x => x.g),
      teachUnit(u) {
        const x = GROUPS.find(y => y.g === u);
        const vis = `<div class="t-letter"><span class="glyph lgroup">${esc(up(u))}<span class="lo">${esc(u)}</span></span></div><div class="t-word">${pic(x.e)}<span class="word">${esc(x.w)}</span></div>`;
        const names = [...u].map(nm), list = names.slice(0, -1).join(', ') + ' și ' + names[names.length - 1];
        return { kind: 'teach', kicker: 'learn', visual: vis, lines: [say(`Literele ${list} se citesc împreună: ${u}.`, `The letters ${[...u].map(up).join(', ')} are read together: ${u}.`), say(`${cap1(u)}, ca în ${x.w}.`, `${u}, as in ${x.w}.`)] };
      },
      make(u) {
        const x = GROUPS.find(y => y.g === u), wrong = sample(GROUPS.filter(y => y.fam === x.fam && y.g !== u), 2).map(y => y.g);
        return { kind: 'choice', say: `Cum începe cuvântul ${x.w}? ${x.w}.`, cap: say('Cum începe cuvântul? Ascultă.', `How does the word start? Listen. (${WT[x.w].en})`),
          stage: `<span class="pic big">${x.e}</span>`, opts: shuffle([u, ...wrong]).map(g => ({ id: g, html: `<span class="wd">${esc(g)}</span>` })), ans: u, reveal: `${cap1(x.w)} începe cu ${u}.` };
      },
    },
    {
      id: 'c8', ro: 'Propoziții', en: 'Sentences', units: SENTENCES.map((_, i) => String(i)),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: sentence('Pisica bea lapte.'),
        lines: [say('Acum citim propoziții.', 'Now we read sentences.'), say('Dacă un cuvânt e greu, apasă pe el și îl auzi.', 'If a word is hard, tap it to hear it.')] }),
      make(u) {
        const x = SENTENCES[+u], others = sample(SENTENCES.filter(y => y !== x), 2);
        return { kind: 'choice', say: 'Citește propoziția și alege imaginea.', cap: say('Citește propoziția și alege imaginea.', `Read the sentence and pick the picture. (${x.en})`),
          stage: sentence(x.t), opts: shuffle([x, ...others]).map(y => ({ id: y.t, html: pic(y.e) })), ans: x.t, help: x.t, reveal: x.t };
      },
    },
  ],
  matematica: [
    {
      id: 'm1', ro: 'Numărăm până la 10', en: 'Counting to 10', units: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: objs(5, '🍎'),
        lines: [say('Hai să numărăm împreună. Atinge fiecare măr.', "Let's count together. Touch each apple."), ...[1, 2, 3, 4, 5].map(i => ({ ro: String(i), en: String(i), hl: i - 1, quiet: true })), say('Sunt cinci mere.', 'There are five apples.')] }),
      make(u) {
        const n = +u, th = pick(THINGS);
        return { kind: 'choice', count: true, say: `${th.q} ${th.pl} sunt? Numără-${th.cl}.`, cap: say(`${th.q} ${th.pl} sunt? Numără-${th.cl}.`, `How many ${th.en}? Count them.`),
          stage: objs(n, th.e), opts: numOpts(n, near(n, 1, 10)), ans: u, reveal: `Răspunsul este ${n}.` };
      },
    },
    {
      id: 'm2', ro: 'Numere până la 20', en: 'Numbers to 20', units: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: frames(10, 3),
        lines: [say('Aici sunt zece buline.', 'Here are ten dots.'), say('Și încă trei.', 'And three more.'), say('Zece și trei fac 13.', 'Ten and three make 13.')] }),
      make(u) {
        const n = +u;
        if (Math.random() < 0.5) return { kind: 'choice', say: `Atinge numărul ${n}.`, cap: say('Ascultă și atinge numărul.', 'Listen and tap the number.'), stage: '', opts: numOpts(n, near(n, 1, 20, [n - 10])), ans: u, reveal: `Acesta este numărul ${n}.` };
        return { kind: 'choice', say: 'Câte buline sunt?', cap: say('Câte buline sunt?', 'How many dots are there?'), stage: frames(10, n - 10), opts: numOpts(n, near(n, 1, 20)), ans: u, reveal: `Zece și ${n - 10} fac ${n}.` };
      },
    },
    {
      id: 'm3', ro: 'Adunăm până la 10', en: 'Adding to 10',
      units: (() => { const u = []; for (let s = 2; s <= 10; s++) for (let a = 1; a < s; a++) u.push(`${a}+${s - a}`); return u; })(),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="sum">${objs(3, '🍎')}<span class="op">+</span>${objs(2, '🍎')}</div>`,
        lines: [say('Adunarea înseamnă să punem lucrurile împreună.', 'Adding means putting things together.'), say('Avem trei mere și mai punem două.', 'We have three apples and add two more.'),
          ...[1, 2, 3, 4, 5].map(i => ({ ro: String(i), en: String(i), hl: i - 1, quiet: true })), say('Trei plus doi fac cinci.', 'Three plus two make five.')] }),
      make(u) {
        const [a, b] = u.split('+').map(Number), th = pick(THINGS);
        return { kind: 'choice', count: true, say: `Cât fac ${a} plus ${b}?`, cap: say(`Cât fac ${a} + ${b}?`, `What is ${a} + ${b}?`),
          stage: `<div class="sum">${objs(a, th.e)}<span class="op">+</span>${objs(b, th.e)}</div><div class="eq">${a} + ${b} = ?</div>`, opts: numOpts(a + b, near(a + b, 1, 10)), ans: String(a + b), reveal: `${a} plus ${b} fac ${a + b}.` };
      },
    },
    {
      id: 'm4', ro: 'Scădem până la 10', en: 'Taking away to 10',
      units: (() => { const u = []; for (let a = 2; a <= 10; a++) for (let b = 1; b < a; b++) u.push(`${a}-${b}`); return u; })(),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: objs(5, '🎈', { gone: 2 }),
        lines: [say('Scăderea înseamnă să luăm ceva deoparte.', 'Taking away means removing something.'), say('Avem cinci baloane. Două baloane zboară.', 'We have five balloons. Two fly away.'), say('Au rămas trei. Cinci minus doi fac trei.', 'Three are left. Five minus two make three.')] }),
      make(u) {
        const [a, b] = u.split('-').map(Number), th = pick(THINGS);
        return { kind: 'choice', count: true, say: `Cât fac ${a} minus ${b}?`, cap: say(`Cât fac ${a} − ${b}?`, `What is ${a} − ${b}?`),
          stage: `${objs(a, th.e, { gone: b })}<div class="eq">${a} − ${b} = ?</div>`, opts: numOpts(a - b, near(a - b, 0, 10)), ans: String(a - b), reveal: `${a} minus ${b} fac ${a - b}.` };
      },
    },
    {
      id: 'm5', ro: 'Adunăm și scădem până la 20', en: 'Adding and taking away to 20',
      units: (() => { const u = []; for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) if (a + b > 10) u.push(`${a}+${b}`); for (let a = 11; a <= 18; a++) for (const b of [2, 3, 4, 5, 6, 7, 8, 9]) if (a - b < 10 && a - b > 0) u.push(`${a}-${b}`); return mathFacts(r => u[Math.floor(r() * u.length)], 36, 7); })(),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: frames(8, 5),
        lines: [say('Când trecem peste zece, întâi completăm până la zece.', 'When we go past ten, we first fill up to ten.'), say('8 plus 2 fac 10.', '8 plus 2 make 10.'), say('Mai rămân 3. 10 plus 3 fac 13.', '3 are left. 10 plus 3 make 13.'), say('Deci 8 plus 5 fac 13.', 'So 8 plus 5 make 13.')] }),
      make(u) {
        if (u.includes('+')) {
          const [a, b] = u.split('+').map(Number);
          return { kind: 'choice', say: `Cât fac ${a} plus ${b}?`, cap: say(`Cât fac ${a} + ${b}?`, `What is ${a} + ${b}?`), stage: `${frames(a, b)}<div class="eq">${a} + ${b} = ?</div>`, opts: numOpts(a + b, near(a + b, 2, 20)), ans: String(a + b), reveal: `${a} plus ${b} fac ${a + b}.` };
        }
        const [a, b] = u.split('-').map(Number);
        return { kind: 'choice', say: `Cât fac ${a} minus ${b}?`, cap: say(`Cât fac ${a} − ${b}?`, `What is ${a} − ${b}?`), stage: `${frames(Math.min(a, 10), Math.max(0, a - 10), b)}<div class="eq">${a} − ${b} = ?</div>`, opts: numOpts(a - b, near(a - b, 0, 20)), ans: String(a - b), reveal: `${a} minus ${b} fac ${a - b}.` };
      },
    },
    {
      id: 'm6', ro: 'Numere până la 100', en: 'Numbers to 100', units: mathFacts(r => String(21 + Math.floor(r() * 79)), 30, 11),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: blocks(34),
        lines: [say('Fiecare bară lungă înseamnă zece.', 'Each long bar means ten.'), say('Fiecare pătrățel mic înseamnă unu.', 'Each small square means one.'), say('Trei bare și patru pătrățele fac 34.', 'Three bars and four squares make 34.')] }),
      make(u) {
        const n = +u, sw = Number(String(n).split('').reverse().join('')), extra = sw !== n && sw > 9 ? [sw] : [];
        if (Math.random() < 0.5) return { kind: 'choice', say: 'Ce număr este acesta?', cap: say('Ce număr este acesta?', 'What number is this?'), stage: blocks(n), opts: numOpts(n, near(n, 10, 99, extra)), ans: u, reveal: `Răspunsul este ${n}.` };
        return { kind: 'choice', say: `Atinge numărul ${n}.`, cap: say('Ascultă și atinge numărul.', 'Listen and tap the number.'), stage: '', opts: numOpts(n, near(n, 10, 99, extra)), ans: u, reveal: `Acesta este numărul ${n}.` };
      },
    },
    {
      id: 'm7', ro: 'Calcule până la 100', en: 'Sums to 100',
      units: mathFacts(r => {
        const a = 11 + Math.floor(r() * 78), at = Math.floor(a / 10), ao = a % 10;
        if (r() < 0.55) { const bt = Math.floor(r() * (10 - at)), bo = Math.floor(r() * (10 - ao)), b = bt * 10 + bo; return b > 0 ? `${a}+${b}` : `${a}+1`; }
        const b = Math.floor(r() * (at + 1)) * 10 + Math.floor(r() * (ao + 1)); return b > 0 && b < a ? `${a}-${b}` : `${a}-${Math.min(ao, 1) || 10}`;
      }, 40, 23),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: '<div class="eq">23 + 14 = 37</div><div class="cols"><span>3 + 4 = 7</span><span>20 + 10 = 30</span></div>',
        lines: [say('Adunăm unitățile cu unitățile și zecile cu zecile.', 'We add ones with ones and tens with tens.'), say('3 plus 4 fac 7.', '3 plus 4 make 7.'), say('20 plus 10 fac 30.', '20 plus 10 make 30.'), say('Deci 23 plus 14 fac 37.', 'So 23 plus 14 make 37.')] }),
      make(u) {
        const add = u.includes('+'), [a, b] = u.split(/[+-]/).map(Number), r = add ? a + b : a - b, op = add ? 'plus' : 'minus', sym = add ? '+' : '−';
        return { kind: 'choice', say: `Cât fac ${a} ${op} ${b}?`, cap: say(`Cât fac ${a} ${sym} ${b}?`, `What is ${a} ${sym} ${b}?`), stage: `<div class="eq big">${a} ${sym} ${b} = ?</div>`, opts: numOpts(r, near(r, 0, 100)), ans: String(r), reveal: `${a} ${op} ${b} fac ${r}.` };
      },
    },
    {
      id: 'm8', ro: 'Înmulțirea cu 2, 10, 5, 3 și 4', en: 'Times tables 2, 10, 5, 3 and 4',
      units: [2, 10, 5, 3, 4].flatMap(n => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => `${k}x${n}`)),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `${groupsOf(3, 2)}<div class="eq">3 × 2 = 2 + 2 + 2 = 6</div>`,
        lines: [say('Înmulțirea este o adunare care se repetă.', 'Multiplying is adding the same number again and again.'), say('3 ori 2 înseamnă de 3 ori câte 2.', '3 times 2 means 2, three times.'), say('2 plus 2 plus 2 fac 6. Deci 3 ori 2 fac 6.', '2 plus 2 plus 2 make 6. So 3 times 2 make 6.')] }),
      make: u => timesItem(u),
    },
    {
      id: 'm9', ro: 'Înmulțirea cu 6, 7, 8 și 9', en: 'Times tables 6 to 9',
      units: [6, 7, 8, 9].flatMap(n => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => `${k}x${n}`)),
      make: u => timesItem(u),
    },
  ],
  scriere: [
    {
      id: 's1', ro: 'Litere mari', en: 'Capital letters', units: LETTERS.map(x => x.l), maxNew: 3, need: 16,
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: '<div class="t-letter"><span class="glyph">A</span></div>',
        lines: [say('Acum scriem cu degetul.', 'Now we write with a finger.'), say('Pune degetul pe literă și mergi pe ea, încet, până o acoperi toată.', 'Put your finger on the letter and follow it slowly until it is all covered.')] }),
      make: u => traceItem(up(u), u, true),
    },
    { id: 's2', ro: 'Litere mici', en: 'Small letters', units: LETTERS.map(x => x.l), maxNew: 3, need: 16, make: u => traceItem(u, u, false) },
    {
      id: 's3', ro: 'Cuvinte din silabe', en: 'Words from syllables', units: WORDS.filter(x => x.s.length >= 2).map(x => x.w),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="t-word">${pic('🏠')}</div><div class="slots demo"><span class="slot filled">ca</span><span class="slot filled">să</span></div>`,
        lines: [say('Cuvintele sunt făcute din silabe.', 'Words are made of syllables.'), say('Casă: ca, să.', 'Casă (house): ca, să.'), say('Ascultă cuvântul și pune silabele în ordine.', 'Listen to the word and put the syllables in order.')] }),
      make(u) {
        const x = WT[u], extra = pick(WORDS.filter(y => y.w !== u).flatMap(y => y.s).filter(s => !x.s.includes(s)));
        return { kind: 'build', say: `Scrie cuvântul ${u}. ${x.s.join(', ')}.`, cap: say('Pune silabele în ordine.', `Put the syllables in order. (${x.en})`),
          stage: `<span class="pic big">${x.e}</span>`, target: x.s, tiles: shuffle([...x.s, extra]), speakTiles: true, join: '', reveal: `${x.s.join(', ')}. ${u}.` };
      },
    },
    {
      id: 's4', ro: 'Dictare', en: 'Spelling', units: WORDS.filter(x => x.w.length <= 5 && x.w.length >= 3).map(x => x.w),
      teach: () => ({ kind: 'teach', kicker: 'learn', visual: `<div class="t-word">${pic('🐴')}</div><div class="slots demo"><span class="slot filled">c</span><span class="slot filled">a</span><span class="slot filled">l</span></div>`,
        lines: [say('Acum scriem cuvinte cu litere.', 'Now we write words with letters.'), say('Ascultă cuvântul încet: che, a, le. Cal.', 'Listen to the word slowly: c, a, l. Cal (horse).'), say('Pune literele în ordine.', 'Put the letters in order.')] }),
      make(u) {
        const x = WT[u], letters = [...u], extra = sample('aeioumnrstlpcă'.split('').filter(c => !letters.includes(c)), 2);
        return { kind: 'build', say: `Scrie cuvântul ${u}. ${x.s.join(', ')}.`, cap: say('Scrie cuvântul cu literele.', `Spell the word with the letters. (${x.en})`),
          stage: `<span class="pic big">${x.e}</span>`, target: letters, tiles: shuffle([...letters, ...extra]), speakTiles: false, join: '', help: `${x.s.join(', ')}. ${u}.`, reveal: `${u}.` };
      },
    },
    {
      id: 's5', ro: 'Propoziții', en: 'Sentences', units: SENTENCES.map((x, i) => [x, i]).filter(([x]) => x.t.split(' ').length <= 5).map(([, i]) => String(i)),
      make(u) {
        const x = SENTENCES[+u], words = x.t.replace(/\.$/, '').split(' ');
        return { kind: 'build', say: `Ascultă și pune cuvintele în ordine. ${x.t}`, cap: say('Pune cuvintele în ordine.', `Put the words in order. (${x.en})`),
          stage: `<span class="pic">${x.e}</span>`, target: words, tiles: shuffle(words), speakTiles: true, join: ' ', words: true, reveal: x.t };
      },
    },
  ],
};
function timesItem(u) {
  const [k, n] = u.split('x').map(Number), r = k * n;
  return { kind: 'choice', say: `Cât fac ${k} ori ${n}?`, cap: say(`Cât fac ${k} × ${n}?`, `What is ${k} × ${n}?`), stage: `${groupsOf(k, n)}<div class="eq">${k} × ${n} = ?</div>`,
    opts: numOpts(r, near(r, 1, 100, [r + n, r - n])), ans: String(r), reveal: `${k} ori ${n} fac ${r}.` };
}
function traceItem(g, l, big) {
  const x = LT[l], size = big ? 'mare' : 'mică';
  return { kind: 'trace', glyph: g, say: `Scrie cu degetul litera ${nm(l)} ${size}. ${cap1(nm(l))}, ca în ${x.w}.`,
    cap: big ? say('Scrie litera mare cu degetul.', 'Trace the capital letter with your finger.') : say('Scrie litera mică cu degetul.', 'Trace the small letter with your finger.'), reveal: '' };
}
const SUBS = ['citire', 'matematica', 'scriere'];
const SUB_IC = { citire: '📖', matematica: '🔢', scriere: '✏️' };
const levelOf = sub => LEVELS[sub][Math.min(S.lv[sub], LEVELS[sub].length - 1)];

/* ---------- choosing what to practise ---------- */
// Returns blocks: each block is a list of cards (a teach card, then its question).
function pickBlocks(sub, n, maxNew) {
  const idx = Math.min(S.lv[sub], LEVELS[sub].length - 1), lv = LEVELS[sub][idx], d = today(), first = [], rest = [];
  const mk = (level, u) => Object.assign(level.make(u), { key: `${level.id}:${u}`, lv: level.id, sub, unit: u, level });
  if (!S.seenLevel[lv.id] && lv.teach) first.push([Object.assign(lv.teach(), { levelTeach: lv.id, sub })]);
  // Spaced review: things from earlier levels that are due today.
  const due = [];
  for (let j = 0; j < idx; j++) { const L2 = LEVELS[sub][j]; for (const u of L2.units) { const st = S.units[`${L2.id}:${u}`]; if (st && st.d <= d) due.push([L2, u, st.b]); } }
  const nReview = Math.min(due.length, n >= ROUND ? 2 : (Math.random() < 0.5 ? 1 : 0));
  shuffle(due).sort((a, b) => a[2] - b[2]).slice(0, nReview).forEach(([L2, u]) => rest.push([mk(L2, u)]));
  const nCur = n - nReview;
  const unseen = lv.units.filter(u => !S.units[`${lv.id}:${u}`]);
  const seen = lv.units.filter(u => S.units[`${lv.id}:${u}`]);
  const score = u => { const st = S.units[`${lv.id}:${u}`]; return st.b + (st.d > d ? 3 : 0) + Math.random(); };
  const fresh = unseen.slice(0, Math.min(maxNew, nCur));
  for (const u of fresh) first.push(lv.teachUnit ? [Object.assign(lv.teachUnit(u), { sub }), mk(lv, u)] : [mk(lv, u)]);
  const practice = seen.map(u => [u, score(u)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  let left = nCur - fresh.length;
  for (const u of practice) { if (left <= 0) break; rest.push([mk(lv, u)]); left--; }
  // Early on there is little to practise: repeat today's new things once, then add more new ones.
  for (const u of fresh) { if (left <= 0) break; rest.push([mk(lv, u)]); left--; }
  for (const u of unseen.slice(fresh.length)) { if (left <= 0) break; rest.push([mk(lv, u)]); left--; }
  while (left > 0 && lv.units.length) { rest.push([mk(lv, pick(lv.units))]); left--; }
  return [...first, ...shuffle(rest)];
}
function buildRound(mode) {
  if (SUBS.includes(mode)) return pickBlocks(mode, ROUND, levelOf(mode).maxNew || NEW_PER_ROUND).flat();
  const lists = shuffle(SUBS).map(s => pickBlocks(s, 2, 1)), out = [];
  for (let i = 0; lists.some(l => l[i]); i++) for (const l of lists) if (l[i]) out.push(...l[i]);
  return out;
}

/* ---------- recording ---------- */
function record(it, firstTry) {
  const st = S.units[it.key] || { b: 0, d: 0, n: 0 };
  st.n++; st.b = firstTry ? Math.min(5, st.b + 1) : 0; st.d = today() + [0, 1, 2, 4, 7, 14][st.b];
  S.units[it.key] = st;
  const h = (S.hist[it.lv] || []).concat(firstTry ? 1 : 0).slice(-10); S.hist[it.lv] = h;
  // Four misses in a row at a level: show its explanation again next round.
  if (h.length >= 4 && h.slice(-4).every(x => !x)) S.seenLevel[it.lv] = false;
  save();
}
function levelUp(sub) {
  const lv = levelOf(sub), h = S.hist[lv.id] || [];
  if (S.lv[sub] >= LEVELS[sub].length - 1 || h.length < 8) return null;
  const seen = lv.units.filter(u => S.units[`${lv.id}:${u}`]).length;
  if (seen < Math.min(lv.units.length, lv.need || 8) || h.reduce((a, b) => a + b, 0) < Math.ceil(h.length * 0.8)) return null;
  S.lv[sub]++; save(); return levelOf(sub);
}

/* ---------- screens ---------- */
function langPill() {
  if (!DEMO_EN) return '';
  return `<div class="lang" role="group" aria-label="Language"><button type="button" data-lang="ro" aria-pressed="${L() === 'ro'}">RO</button><button type="button" data-lang="en" aria-pressed="${L() === 'en'}">EN</button></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]'); if (!b) return;
  S.lang = b.dataset.lang; save();
  if (R && R.rerender) R.rerender(); else route();
});
document.addEventListener('click', e => {
  const w = e.target.closest('.w[data-say]'); if (w) { kick(); speak(w.dataset.say); }
});

function renderHome() {
  R = null; document.body.dataset.sub = '';
  const shelf = S.stickers.length
    ? S.stickers.slice(-14).map(s => `<span class="st">${s}</span>`).join('')
    : `${'<span class="st empty"></span>'.repeat(5)}<p class="muted">${t('emptyShelf')}</p>`;
  view.innerHTML = `
    <header class="top"><div class="brand"><span class="mark" aria-hidden="true">🦉</span>Pas cu pas</div>${langPill()}</header>
    <section class="hello"><button type="button" class="owl" id="owl" aria-label="${t('listen')}">🦉</button><p class="bubble">${t('hello')}</p></section>
    <a class="go" href="#/runda/mix">${I.play}<span>${t('start')}</span></a>
    <nav class="subjects">${SUBS.map(s => `<a class="sub" data-s="${s}" href="#/runda/${s}"><span class="sub-ic" aria-hidden="true">${SUB_IC[s]}</span><span>${t(s)}</span></a>`).join('')}</nav>
    <section class="shelf"><h2>${t('collection')}</h2><div class="stickers">${shelf}</div></section>
    <footer class="foot"><button type="button" id="adults" class="adults">${I.gear}<span>${t('adults')}</span></button></footer>`;
  $('#owl').onclick = () => speak('Bună! Apasă pe butonul mare și învățăm împreună. Sau alege tu: cartea pentru citit, numerele pentru socoteli, creionul pentru scris.');
  holdToOpen($('#adults'), () => { location.hash = '#/adulti'; });
}
function holdToOpen(btn, fn) {
  let tm;
  const start = e => { e.preventDefault(); btn.classList.add('holding'); tm = setTimeout(() => { btn.classList.remove('holding'); fn(); }, 1000); };
  const stop = () => { clearTimeout(tm); if (btn.classList.contains('holding')) { btn.classList.remove('holding'); toast(t('hold')); } };
  btn.addEventListener('pointerdown', start); btn.addEventListener('pointerup', stop); btn.addEventListener('pointerleave', stop);
  btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') fn(); });
}
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1600); }

/* ---------- a round ---------- */
let R = null;
let sessionRounds = 0;
function startRound(mode) {
  const items = buildRound(mode);
  R = { mode, items, i: 0, requeued: new Set(), subs: new Set(items.map(x => x.sub)), done: [] };
  renderCard();
}
const cur = () => R.items[R.i];
function dots() {
  return `<div class="dots" aria-hidden="true">${R.items.map((_, k) => `<span class="${k < R.i ? 'done' : k === R.i ? 'now' : ''}"></span>`).join('')}</div>`;
}
function frame(inner) {
  return `<header class="rtop"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.home}</a>${dots()}${langPill()}</header>${inner}<div class="fb" id="fb" role="status" aria-live="polite"></div>`;
}
function capText(it) { return esc(it.cap ? it.cap[L()] : it.say); }
function promptRow(it) {
  return `<div class="prompt"><button type="button" class="say" id="sayBtn" aria-label="${t('listenAgain')}">${I.speaker}</button><p class="cap">${capText(it)}</p></div>`;
}
function renderCard() {
  clearIdle();
  if (R.i >= R.items.length) return finishRound();
  const it = cur(); R.tries = 0; R.locked = false; R.idleUsed = false; R.rerender = null;
  document.body.dataset.sub = it.sub || '';
  if (it.kind === 'teach') return renderTeach(it);
  if (it.kind === 'choice') renderChoice(it);
  else if (it.kind === 'build') renderBuild(it);
  else if (it.kind === 'trace') renderTrace(it);
  $('#sayBtn').onclick = () => { kick(); speak(it.say); };
  setTimeout(() => { if (R && cur() === it) speak(it.say); }, 350);
  armIdle();
}
function renderChoice(it) {
  view.innerHTML = frame(`<section class="card">${promptRow(it)}<div class="stage">${it.stage}</div>
    <div class="opts${it.words ? ' words' : ''}">${it.opts.map(o => `<button type="button" class="opt" data-id="${esc(o.id)}">${o.html}</button>`).join('')}</div></section>`);
  R.rerender = () => { const c = $('.cap'); if (c) c.innerHTML = capText(it); const lp = $('.lang'); if (lp) lp.outerHTML = langPill(); };
  view.querySelectorAll('.opt').forEach(b => b.onclick = () => choose(b, it));
  if (it.count) { // touching an object counts it aloud
    let k = 0;
    view.querySelectorAll('.stage .obj:not(.gone)').forEach(o => o.onclick = () => { kick(); if (o.classList.contains('lit')) return; o.classList.add('lit'); k++; speak(String(k)); });
  }
}
function choose(btn, it) {
  if (R.locked || btn.disabled) return; kick();
  if (btn.dataset.id === String(it.ans)) { btn.classList.add('good'); R.locked = true; return success(it); }
  R.tries++; btn.classList.add('bad'); btn.disabled = true; tone('bad');
  if (R.tries >= 2) { R.locked = true; const ok = [...view.querySelectorAll('.opt')].find(b => b.dataset.id === String(it.ans)); if (ok) ok.classList.add('show'); return reveal(it); }
  const tr = pick(TRY); fb(tr);
  speak(tr[0]).then(ok => { if (ok && it.help && R && cur() === it) speak(it.help, 0.85); });
}
function fb(pair, cls = 'try') { const el = $('#fb'); if (!el) return; el.className = `fb on ${cls}`; el.textContent = L() === 'en' ? pair[1] : pair[0]; }
async function success(it) {
  clearIdle(); tone('good');
  const p = pick(PRAISE); fb(p, 'good');
  record(it, R.tries === 0); R.done.push(R.tries === 0);
  await Promise.race([speak(p[0]), sleep(2600)]); await sleep(350);
  if (R && cur() === it) { R.i++; renderCard(); }
}
async function reveal(it) {
  clearIdle(); fb(['Uite răspunsul corect.', 'Here is the right answer.'], 'show');
  record(it, false); R.done.push(false);
  if (!R.requeued.has(it.key)) { R.requeued.add(it.key); R.items.push(Object.assign(it.level.make(it.unit), { key: it.key, lv: it.lv, sub: it.sub, unit: it.unit, level: it.level })); }
  await speak(`Uite răspunsul corect. ${it.reveal || ''}`); await sleep(700);
  if (R && cur() === it) { R.i++; renderCard(); }
}

/* teach cards */
function renderTeach(it) {
  const draw = () => {
    view.innerHTML = frame(`<section class="card teach"><p class="kicker">${t(it.kicker || 'learn')}</p><div class="t-visual">${it.visual}</div>
      <ol class="t-lines">${it.lines.map((ln, k) => ln.quiet ? '' : `<li data-k="${k}">${esc(ln[L()])}</li>`).join('')}</ol>
      <div class="t-actions"><button type="button" class="say small" id="replay" aria-label="${t('listenAgain')}">${I.speaker}</button><button type="button" class="btn primary" id="ok">${t('gotit')}</button></div></section>`);
    $('#replay').onclick = () => playTeach(it);
    $('#ok').onclick = () => { hush(); if (it.levelTeach) { S.seenLevel[it.levelTeach] = true; save(); } R.i++; renderCard(); };
  };
  draw(); R.rerender = () => { draw(); };
  setTimeout(() => { if (R && cur() === it) playTeach(it); }, 350);
}
async function playTeach(it) {
  const run = R.teachRun = (R.teachRun || 0) + 1;
  const objsEl = [...view.querySelectorAll('.t-visual .obj')];
  objsEl.forEach(o => o.classList.remove('lit'));
  for (let k = 0; k < it.lines.length; k++) {
    if (!R || R.teachRun !== run || cur() !== it) return;
    const ln = it.lines[k];
    view.querySelectorAll('.t-lines li').forEach(li => li.classList.toggle('on', +li.dataset.k === k));
    if (ln.hl != null && objsEl[ln.hl]) objsEl[ln.hl].classList.add('lit');
    const ok = await speak(ln.ro);
    if (!ok) return;
    await sleep(ln.quiet ? 120 : 260);
  }
  view.querySelectorAll('.t-lines li').forEach(li => li.classList.remove('on'));
}

/* build: put tiles in order */
function renderBuild(it) {
  R.slots = it.target.map(() => null); R.fixed = it.target.map(() => false);
  const draw = () => {
    const used = new Set(R.slots.filter(x => x != null));
    $('#build').innerHTML = `<div class="slots${it.words ? ' words' : ''}">${R.slots.map((ti, k) => `<button type="button" class="slot${ti != null ? ' filled' : ''}${R.fixed[k] ? ' fixed' : ''}" data-k="${k}">${ti != null ? esc(it.tiles[ti]) : ''}</button>`).join('')}</div>
      <div class="tiles">${it.tiles.map((x, k) => `<button type="button" class="tile${used.has(k) ? ' used' : ''}" data-t="${k}" ${used.has(k) ? 'tabindex="-1" aria-hidden="true"' : ''}>${esc(x)}</button>`).join('')}</div>`;
    view.querySelectorAll('.tile').forEach(b => b.onclick = () => {
      if (R.locked) return; kick(); const k = +b.dataset.t; if (used.has(k)) return;
      const s = R.slots.indexOf(null); if (s < 0) return; R.slots[s] = k; if (it.speakTiles) speak(it.tiles[k]); draw();
      if (!R.slots.includes(null)) setTimeout(() => checkBuild(it, draw), 380);
    });
    view.querySelectorAll('.slot').forEach(b => b.onclick = () => {
      const k = +b.dataset.k; if (R.locked || R.fixed[k] || R.slots[k] == null) return; kick(); R.slots[k] = null; draw();
    });
  };
  view.innerHTML = frame(`<section class="card">${promptRow(it)}<div class="stage small">${it.stage}</div><div id="build"></div></section>`);
  R.rerender = () => { const c = $('.cap'); if (c) c.innerHTML = capText(it); const lp = $('.lang'); if (lp) lp.outerHTML = langPill(); };
  draw();
}
function checkBuild(it, draw) {
  if (!R || cur() !== it || R.locked) return;
  const got = R.slots.map(k => it.tiles[k]);
  if (got.every((x, k) => x === it.target[k])) { R.fixed = R.fixed.map(() => true); draw(); R.locked = true; return success(it); }
  R.tries++; tone('bad');
  got.forEach((x, k) => { if (x === it.target[k]) R.fixed[k] = true; });
  view.querySelectorAll('.slot').forEach((b, k) => { if (!R.fixed[k]) b.classList.add('wrong'); });
  if (R.tries >= 3) {
    R.locked = true;
    setTimeout(() => { R.slots = it.target.map(x => it.tiles.indexOf(x)); R.fixed = R.fixed.map(() => true); draw(); view.querySelectorAll('.slot').forEach(b => b.classList.add('show')); reveal(it); }, 600);
    return;
  }
  const tr = pick(TRY); fb(tr);
  setTimeout(() => { if (!R || cur() !== it) return; R.slots = R.slots.map((x, k) => (R.fixed[k] ? x : null)); draw(); }, 650);
  speak(tr[0]).then(ok => { if (ok && it.help && R && cur() === it) speak(it.help, 0.85); });
}

/* trace: follow the letter with a finger */
async function renderTrace(it) {
  view.innerHTML = frame(`<section class="card">${promptRow(it)}<div class="trace"><canvas id="cv" aria-label="${esc(it.glyph)}"></canvas></div>
    <div class="t-actions"><button type="button" class="btn ghost" id="clr">${t('clear')}</button></div></section>`);
  R.rerender = () => { const c = $('.cap'); if (c) c.innerHTML = capText(it); const lp = $('.lang'); if (lp) lp.outerHTML = langPill(); $('#clr').textContent = t('clear'); };
  const cv = $('#cv'), size = Math.min(320, view.clientWidth - 40), dpr = window.devicePixelRatio || 1;
  cv.style.width = cv.style.height = size + 'px'; cv.width = cv.height = Math.round(size * dpr);
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const font = `700 ${Math.round(size * 0.74)}px Andika, "Trebuchet MS", sans-serif`;
  try { await Promise.race([document.fonts.load(font, it.glyph), sleep(1500)]); } catch (e) { /* fallback font */ }
  if (!R || cur() !== it) return;
  const m = document.createElement('canvas'); m.width = m.height = size; const mg = m.getContext('2d');
  mg.font = font; mg.textAlign = 'center'; mg.textBaseline = 'alphabetic';
  const met = mg.measureText(it.glyph), y = size / 2 + ((met.actualBoundingBoxAscent || size * 0.5) - (met.actualBoundingBoxDescent || 0)) / 2;
  mg.fillText(it.glyph, size / 2, y);
  const data = mg.getImageData(0, 0, size, size).data, pts = [], step = 5;
  for (let py = 0; py < size; py += step) for (let px = 0; px < size; px += step) if (data[(py * size + px) * 4 + 3] > 120) pts.push([px, py]);
  const covered = new Uint8Array(pts.length), brush = size * 0.105, reach = size * 0.09;
  const css = getComputedStyle(document.body), guide = css.getPropertyValue('--guide').trim() || '#E9E1D6', ink = css.getPropertyValue('--accent').trim() || '#24936A';
  let samples = 0, outside = 0, strokes = 0, last = null, drawing = false;
  const paint = () => {
    g.clearRect(0, 0, size, size); g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = guide; g.fillText(it.glyph, size / 2, y);
  };
  paint();
  const mark = (x, yy) => {
    samples++; let nearAny = false;
    for (let i = 0; i < pts.length; i++) { const dx = pts[i][0] - x, dy = pts[i][1] - yy, d2 = dx * dx + dy * dy; if (d2 < reach * reach) covered[i] = 1; if (d2 < (size * 0.12) ** 2) nearAny = true; }
    if (!nearAny) outside++;
  };
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const seg = (a, b) => {
    g.strokeStyle = ink; g.lineWidth = brush; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
    for (let k = 1; k <= n; k++) mark(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n);
  };
  const reset = () => { covered.fill(0); samples = outside = 0; paint(); };
  const judge = () => {
    if (!R || cur() !== it || R.locked) return;
    strokes++;
    const cov = covered.reduce((a, b) => a + b, 0) / Math.max(1, pts.length), off = outside / Math.max(1, samples);
    if (off > 0.35 && samples > 20) { R.tries++; tone('bad'); fb(['Rămâi pe literă. Mai încearcă.', 'Stay on the letter. Try again.']); speak('Rămâi pe literă. Mai încearcă.'); setTimeout(reset, 500); return; }
    if (cov >= (strokes > 8 ? 0.62 : 0.72)) { R.locked = true; success(it); }
  };
  cv.addEventListener('pointerdown', e => { if (R.locked) return; e.preventDefault(); kick(); cv.setPointerCapture(e.pointerId); drawing = true; last = pos(e); seg(last, last); });
  cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); seg(last, p); last = p; });
  const end = () => { if (!drawing) return; drawing = false; judge(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  $('#clr').onclick = () => { kick(); reset(); };
  R.autoTrace = () => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < step * 3) seg(a, b); else seg(b, b); } judge(); }; // used by the test walk
}

/* end of a round */
function finishRound() {
  clearIdle(); S.rounds++;
  const pool = STICKERS.filter(s => !S.stickers.includes(s)), st = pick(pool.length ? pool : STICKERS);
  S.stickers.push(st); save();
  const ups = [...R.subs].map(s => [s, levelUp(s)]).filter(x => x[1]);
  sessionRounds++;
  const many = sessionRounds >= 3, br = pick(BREAKS), mode = R.mode; // after three rounds, a longer break
  const draw = () => {
    view.innerHTML = `<header class="rtop"><a class="icon-btn" href="#/" aria-label="${t('home')}">${I.home}</a><span></span>${langPill()}</header>
      <section class="end"><div class="sticker">${st}</div><h1>${t('bravo')}</h1><p class="lead">${t('newSticker')}</p>
      ${ups.map(([s, lv]) => `<p class="lvl">${SUB_IC[s]} ${t('newLevel')} <strong>${esc(lv[L()])}</strong></p>`).join('')}
      <div class="break"><span class="b-ic" aria-hidden="true">${br.e}</span><div><p class="kicker">${t('pause')}</p><p>${esc(many ? t('longBreak') : br[L()])}</p></div></div>
      <div class="actions"><button type="button" class="btn primary" id="again">${t('again')}</button><a class="btn ghost" href="#/">${t('home')}</a></div></section>`;
    $('#again').onclick = () => { hush(); startRound(mode); };
  };
  R.rerender = draw; draw();
  const lvSay = ups.length ? ' Ai trecut la un nivel nou.' : '';
  speak(`Bravo! Ai câștigat un abțibild nou.${lvSay} Acum, o pauză. ${many ? 'Ai lucrat mult azi. Fă o pauză mai lungă.' : br.ro}`);
  R.items = []; R.i = 0;
}

/* idle nudge: if nothing happens for a while, say the question once more */
function armIdle() { clearIdle(); if (!R) return; const it = cur(); R.idleT = setTimeout(() => { if (R && cur() === it && !R.idleUsed && !R.locked) { R.idleUsed = true; speak(`Ascultă din nou. ${it.say}`); } }, 25000); }
function clearIdle() { if (R && R.idleT) clearTimeout(R.idleT); }
function kick() { if (R && !R.idleUsed) armIdle(); }

/* ---------- adults ---------- */
function renderAdults() {
  R = null; document.body.dataset.sub = '';
  const en = L() === 'en';
  const T = en
    ? { title: 'For adults', where: 'Where he is', whereHelp: 'The app moves up by itself when a level is mastered. Change it here to start higher or to look at a level.', speed: 'Voice speed', slow: 'Slow', normal: 'Normal', voice: 'Voice', test: 'Test the voice', how: 'How it works', backup: 'Backup', exp: 'Save progress', imp: 'Load progress', reset: 'Start from the beginning', resetQ: 'Delete all progress and stickers on this device?', back: 'Back' }
    : { title: 'Pentru adulți', where: 'Unde a ajuns', whereHelp: 'Aplicația trece singură la nivelul următor când copilul stăpânește nivelul. Aici puteți alege alt nivel, ca să începeți mai sus sau ca să vedeți cum arată un nivel.', speed: 'Viteza vocii', slow: 'Încet', normal: 'Normal', voice: 'Vocea', test: 'Ascultă vocea', how: 'Cum funcționează', backup: 'Copie de siguranță', exp: 'Salvează progresul', imp: 'Încarcă progresul', reset: 'Începe de la zero', resetQ: 'Ștergeți tot progresul și abțibildurile de pe acest aparat?', back: 'Înapoi' };
  const how = en
    ? ['Every instruction is spoken, so he does not need to read to use the app. The speaker button repeats it.', 'A round is six short questions, then a sticker and a movement break.', 'At most two new things per round. Each new thing is explained first.', 'Mistakes come back later in the same round and again on the next days, until they stick.', 'No timers, no scores, no ads, no account. Everything stays on this device.']
    : ['Fiecare instrucțiune este spusă cu voce tare, deci copilul nu trebuie să citească ca să folosească aplicația. Butonul cu difuzor o repetă.', 'O rundă are șase întrebări scurte, apoi un abțibild și o pauză de mișcare.', 'Cel mult două lucruri noi într-o rundă. Fiecare lucru nou este explicat întâi.', 'Greșelile revin mai târziu în aceeași rundă și în zilele următoare, până se fixează.', 'Fără cronometru, fără punctaje, fără reclame, fără cont. Totul rămâne pe acest aparat.'];
  const voiceLine = Voice.v ? `${esc(Voice.v.name)} (${esc(Voice.v.lang)})` : `<span class="warn">${t('noVoice')}</span> ${en ? 'On Android: Settings, Google text-to-speech, install Romanian. On iPhone or iPad: Settings, Accessibility, Spoken Content, Voices, Romanian.' : 'Pe Android: Setări, Google Text-to-speech, instalați limba română. Pe iPhone sau iPad: Setări, Accesibilitate, Conținut vorbit, Voci, Română.'}`;
  view.innerHTML = `
    <header class="top"><a class="icon-btn" href="#/" aria-label="${T.back}">${I.home}</a>${langPill()}</header>
    <section class="adults-page"><h1>${T.title}</h1>
      <h2>${T.where}</h2><p class="muted">${T.whereHelp}</p>
      ${SUBS.map(s => `<label class="row"><span>${SUB_IC[s]} ${t(s)}</span><select data-sub="${s}">${LEVELS[s].map((lv, k) => `<option value="${k}"${k === S.lv[s] ? ' selected' : ''}>${k + 1}. ${esc(lv[L()])}</option>`).join('')}</select></label>`).join('')}
      <h2>${T.speed}</h2><div class="seg" role="group"><button type="button" data-rate="slow" aria-pressed="${S.rate === 'slow'}">${T.slow}</button><button type="button" data-rate="normal" aria-pressed="${S.rate !== 'slow'}">${T.normal}</button></div>
      <h2>${T.voice}</h2><p>${voiceLine}</p><button type="button" class="btn ghost" id="test">${I.speaker}<span>${T.test}</span></button>
      <h2>${T.how}</h2><ul class="how">${how.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h2>${T.backup}</h2><div class="btns"><button type="button" class="btn ghost" id="exp">${T.exp}</button><label class="btn ghost">${T.imp}<input type="file" id="imp" accept="application/json" hidden></label></div>
      <button type="button" class="btn danger" id="reset">${T.reset}</button>
      <p class="muted small">Pas cu pas ${APP_VERSION}</p>
    </section>`;
  view.querySelectorAll('select[data-sub]').forEach(sel => sel.onchange = () => { const s = sel.dataset.sub; S.lv[s] = +sel.value; S.hist[levelOf(s).id] = []; save(); toast('✓'); });
  view.querySelectorAll('[data-rate]').forEach(b => b.onclick = () => { S.rate = b.dataset.rate; save(); renderAdults(); speak('Așa vorbesc acum.'); });
  $('#test').onclick = () => speak('Bună! Eu sunt vocea care te ajută să înveți. Unu, doi, trei.');
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'pas-cu-pas-progres.json'; a.click(); };
  $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(txt => { try { const d = JSON.parse(txt); if (d && d.lv && d.units) { S = Object.assign(FRESH(), d); save(); toast('✓'); renderAdults(); } } catch (err) { toast('✗'); } }); };
  $('#reset').onclick = () => { if (confirm(T.resetQ)) { const lang = S.lang; S = FRESH(); S.lang = lang; save(); location.hash = '#/'; } };
}

/* ---------- routing ---------- */
function route() {
  hush(); clearIdle();
  const [p, a] = location.hash.replace(/^#\/?/, '').split('/');
  if (p === 'runda') return startRound(SUBS.includes(a) ? a : 'mix');
  if (p === 'adulti') return renderAdults();
  renderHome();
}
window.addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.PCP = { get R() { return R; }, get S() { return S; }, LEVELS, buildRound }; // for the test walk
