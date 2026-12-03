'use strict';
// Shared plumbing: state, words on screen, voice, sounds, small helpers.
// DEMO_EN shows an RO/EN switch for adults reviewing the demo. Set it to false to remove English.
const DEMO_EN = true;
const APP_VERSION = '2.0';
const KEY = 'turbo:';

/* ---------- state ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* private mode: keep going */ } },
};
const FRESH = () => ({
  lv: { citire: 0, matematica: 0, scriere: 0 }, units: {}, hist: {}, seenLevel: {}, rate: 'slow', lang: 'ro', mute: false,
  rides: 0, gifts: 0, trophies: [],
  owned: { paint: ['#E0483D', '#2C6BE0', '#F2A93B', '#2E9B5A', '#111827'], deco: ['none', 'stripe', 'flame'], rim: ['#B8C0CC', '#FFD33D'], veh: ['car', 'moto', 'atv'] },
  look: { car: { col: '#E0483D', deco: 'none', rim: '#B8C0CC' }, moto: { col: '#2C6BE0', deco: 'none', rim: '#B8C0CC' }, atv: { col: '#F2A93B', deco: 'none', rim: '#B8C0CC' },
    truck: { col: '#2E9B5A', deco: 'none', rim: '#B8C0CC' }, buggy: { col: '#8E5BD9', deco: 'none', rim: '#B8C0CC' },
    tractor: { col: '#2E9B5A', deco: 'none', rim: '#F2A93B' }, police: { col: '#F2F4F7', deco: 'none', rim: '#B8C0CC' }, racer: { col: '#E0483D', deco: 'number', rim: '#22262E' } },
  raceVeh: 'car', project: { id: 'truck', parts: 0 },
});
let S = (() => { const f = FRESH(), s = store.get('state', {}); return Object.assign(f, s, { owned: Object.assign(f.owned, s.owned || {}), look: Object.assign(f.look, s.look || {}) }); })();
const save = () => store.set('state', S);
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
const L = () => (DEMO_EN && S.lang === 'en' ? 'en' : 'ro');

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const view = document.getElementById('view');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sample = (a, n) => shuffle(a).slice(0, n);
const up = s => s.toLocaleUpperCase('ro-RO');
const cap1 = s => up(s[0]) + s.slice(1);
const say = (ro, en) => ({ ro, en: en || ro });
function seeded(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let r = Math.imul(seed ^ seed >>> 15, 1 | seed); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Numbers said with a feminine noun: "o mașină, două mașini".
const FEM = ['zero', 'o', 'două', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă', 'zece'];
const MASC = ['zero', 'un', 'doi', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă', 'zece'];

const I = {
  speaker: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
  gas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6v12l8.5-6zM12 6v12l8.5-6z" fill="currentColor"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 3.5a5 5 0 0 0-4.7 6.6L3.6 16.3a2 2 0 0 0 2.8 2.8l6.2-6.2a5 5 0 0 0 6.6-4.7l-2.9 2.9-2.8-.7-.7-2.8z" fill="currentColor"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="m15.5 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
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

/* ---------- sounds, made in the browser ---------- */
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(freq, dur, type = 'sine', vol = .1, when = 0, slide) {
  const a = ac(); if (!a || S.mute) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
const SFX = {
  // engine rev: a low growl that climbs, for every step forward
  rev() { tone(70, .7, 'sawtooth', .05, 0, 190); tone(35, .7, 'square', .03, 0, 95); },
  good() { tone(660, .16, 'triangle', .09); tone(990, .22, 'triangle', .09, .11); },
  soft() { tone(230, .22, 'triangle', .07, 0, 170); },
  beep(hi) { tone(hi ? 880 : 440, hi ? .45 : .16, 'square', .05); },
  horn() { tone(392, .25, 'square', .05); tone(494, .25, 'square', .04); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .32, 'triangle', .09, i * .13)); },
  pop() { tone(500, .12, 'sine', .08, 0, 900); },
  clap() {
    const a = ac(); if (!a || S.mute) return;
    const len = a.sampleRate * .09, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'bandpass'; f.frequency.value = 1400; g.gain.value = .5; s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start();
  },
};

let toastT;
function toast(msg) { const el = $('#toast'); if (!el) return; el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1600); }
