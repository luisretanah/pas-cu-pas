'use strict';
// Shared plumbing: state, words on screen, voice, sounds, small helpers.
// DEMO_EN shows an RO/EN switch for adults reviewing the demo. Set it to false to remove English.
const DEMO_EN = true;
const APP_VERSION = '9.0';
const KEY = 'turbo:';

/* ---------- state ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* private mode: keep going */ } },
};
const FRESH = () => ({
  lv: { citire: 0, matematica: 0, scriere: 0 }, units: {}, hist: {}, seenLevel: {}, rate: 'slow', lang: 'ro', mute: true,
  rides: 0, paint: '#E1261C', paints: {}, cars: STARTERS.slice(), carRides: RIDES_PER_CAR - 1, want: null, placed: {}, build: { parts: [], done: 0, k: 0 }, seenWork: false, partSeen: {}, capSeen: {}, half: null, days: {}, looked: {}, byHand: {}, shaky: {}, prov: {}, v: 7,
  proj: { v: LADDER[0].id, parts: [] }, garage: [], jobs: 0, // Turbo 7: the vehicle on the lift and the parts on it; the vehicles he has built
});
let S = (() => {
  const f = FRESH(), s = store.get('state', {}); delete s.owned; delete s.look; delete s.project; delete s.raceVeh;
  // version 7: the workshop is the app. Nothing carries over from the old garage: the cars there were given, not built.
  if (s.v !== 7) { delete s.proj; s.garage = []; s.jobs = 0; s.half = null; s.v = 7; }
  // version 5: a starter garage of four cars, and the first ride on a track finds his level (not for someone already riding)
  if (s.cars) s.cars = [...new Set([...STARTERS, ...s.cars])].filter(id => CARS.some(c => c.id === id));
  if (s.rides && !s.placed) s.placed = { citire: true, matematica: true, scriere: true };
  // version 5.1: sound effects are off until an adult turns them on (muteSet = the adult has chosen)
  if (!s.muteSet) s.mute = true;
  return Object.assign(f, s, { build: Object.assign(f.build, s.build || {}) });
})();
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
// Recorded Romanian voice (tools/make_voice.py). Every phrase the app can say is a short clip,
// found by a hash of its text. A phrase without a clip falls back to the device voice.
const Clips = { map: null, au: null, url: null };
const vnorm = t => String(t).replace(/\s+/g, ' ').trim();
function vkey(t) { let h = 0x811c9dc5; for (const c of vnorm(t)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
fetch('voice/index.json').then(r => (r.ok ? r.json() : null)).then(m => { Clips.map = m; }).catch(() => {});
try { Clips.au = new Audio(); Clips.au.preload = 'auto'; } catch (e) { Clips.au = null; }
// Quiet is the default (Luis, 2026-12-03: an app that talks all the time annoys the people around
// him, and it is the easy route past the text). The voice plays only when he asks for it: a tap on
// the speaker, a syllable, a word, a car. Everything else that used to be spoken is on screen to read
// and passes in silence at reading pace, so the screens keep their rhythm. S.talk === 'auto' (adults
// page) brings back the voice that speaks by itself.
let ASKED = false;
const quiet = () => S.talk !== 'auto';
function asked(fn) { ASKED = true; try { return fn(); } finally { ASKED = false; } }
// Speaks Romanian. Resolves true when it finished, false when something else interrupted it.
function speak(text, rate = 1) {
  return new Promise(res => {
    if (!text) return res(true);
    if (quiet() && !ASKED) { const at = speakToken; return setTimeout(() => res(at === speakToken), window.__fastVoice ? 20 : Math.min(1500, 300 + 45 * String(text).length)); }
    const my = ++speakToken;
    const file = Clips.map && Clips.map[vkey(text)];
    if (window.__fastVoice) { window.__said = (window.__said || []).concat(vnorm(text)); if (!file) window.__noClip = (window.__noClip || []).concat(vnorm(text)); return setTimeout(() => res(my === speakToken), 20); }
    let done = false;
    const fin = () => { if (done) return; done = true; clearTimeout(tm); document.body.classList.remove('speaking'); res(my === speakToken); };
    const tm = setTimeout(fin, 2500 + text.length * 120);
    try { speechSynthesis.cancel(); } catch (e) { /* none */ }
    document.body.classList.add('speaking');
    if (file && Clips.au) {
      // fetched as a blob: Safari will not play media a service worker serves without range support
      fetch('voice/' + file).then(r => (r.ok ? r.blob() : null)).then(bl => {
        if (my !== speakToken) return fin();
        if (!bl) return device();
        const a = Clips.au;
        if (Clips.url) URL.revokeObjectURL(Clips.url);
        Clips.url = URL.createObjectURL(bl);
        a.onended = fin; a.onerror = () => { if (!done && my === speakToken) device(); else fin(); };
        a.src = Clips.url; a.playbackRate = (S.rate === 'slow' ? 0.9 : 1) * rate;
        const pr = a.play(); if (pr && pr.catch) pr.catch(() => { if (my === speakToken) device(); });
      }).catch(() => { if (my === speakToken) device(); else fin(); });
      return;
    }
    device();
    function device() {
      if (!('speechSynthesis' in window)) return fin();
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ro-RO'; if (Voice.v) u.voice = Voice.v;
        u.rate = (S.rate === 'slow' ? 0.82 : 0.97) * rate;
        u.onend = fin; u.onerror = fin;
        speechSynthesis.speak(u);
      } catch (e) { fin(); }
    }
  });
}
// Several recorded pieces one after the other; stops when something else starts speaking.
async function speakSeq(parts, rate = 1) {
  const loud = ASKED; // a sequence he asked for stays spoken to its end
  for (const x of parts.filter(Boolean)) { if (!(await (loud ? asked(() => speak(x, rate)) : speak(x, rate)))) return false; }
  return true;
}
function hush() { speakToken++; document.body.classList.remove('speaking'); try { speechSynthesis.cancel(); } catch (e) { /* none */ } try { Clips.au && Clips.au.pause(); } catch (e) { /* none */ } }
// iOS only allows sound after a touch: play silence on the first touch to unlock voice and clips.
document.addEventListener('pointerdown', () => {
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* none */ }
  try { if (Clips.au && !Clips.au.src) { Clips.au.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='; Clips.au.play().catch(() => {}); } } catch (e) { /* none */ }
}, { once: true });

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
// Recorded sounds (sfx/*.m4a, credits in sfx/credits.html): real engines and tools. Each is fetched
// once and decoded; until it is there, or when a clip is missing, the synth below plays instead.
const CLIPS = {};
['engine_start', 'rev', 'accelerate', 'wrench', 'ratchet', 'clunk', 'air', 'horn'].forEach(n => { CLIPS[n] = { buf: null, tried: false }; });
function loadClip(n) {
  const c = CLIPS[n], a = ac(); if (!c || c.tried || !a) return; c.tried = true;
  fetch(`sfx/${n}.m4a`).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => b && new Promise((res, rej) => a.decodeAudioData(b, res, rej))).then(buf => { c.buf = buf || null; }).catch(() => {});
}
function clip(n, vol = 0.8, when = 0, force = false) {
  const a = ac(), c = CLIPS[n]; if (!a || (S.mute && !force) || !c) return true;
  if (!c.buf) { loadClip(n); return false; }
  const s = a.createBufferSource(), g = a.createGain(); g.gain.value = vol; s.buffer = c.buf; s.connect(g).connect(a.destination); s.start(a.currentTime + when); return true;
}
// decode them on the first touch, so the first engine start is already the real one
document.addEventListener('pointerdown', () => Object.keys(CLIPS).forEach(loadClip), { once: true });
const SFX = {
  // engine: the recorded start-up or a short blip; the synth growl is the fallback. big = the full start-up.
  rev(big) {
    if (clip(big ? 'engine_start' : 'rev', big ? 0.9 : 0.55)) return;
    const a = ac(); if (!a || S.mute) return;
    const t = a.currentTime, len = big ? 2.8 : 1.1, top = big ? 1.1 : .45;
    const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 900;
    o.frequency.setValueAtTime(55, t); o.frequency.exponentialRampToValueAtTime(big ? 210 : 150, t + top); o.frequency.exponentialRampToValueAtTime(big ? 120 : 90, t + len - .3);
    o2.frequency.setValueAtTime(27, t); o2.frequency.exponentialRampToValueAtTime(big ? 105 : 75, t + top); o2.frequency.exponentialRampToValueAtTime(big ? 60 : 45, t + len - .3);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(big ? .09 : .07, t + .1); g.gain.setValueAtTime(big ? .09 : .07, t + len - .6); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(f); o2.connect(f); f.connect(g).connect(a.destination); o.start(t); o2.start(t); o.stop(t + len + .1); o2.stop(t + len + .1);
  },
  // a part going on: the ratchet (the air tool for a wheel), then a solid clunk.
  // The levels differ per clip because the recordings do: the quiet ones play at full level.
  clunk(air) {
    if (clip(air ? 'wrench' : 'ratchet', air ? 0.7 : 1)) { clip('clunk', 0.9, air ? 0.6 : 0.85); return; }
    const a = ac(); if (!a || S.mute) return;
    for (let k = 0; k < 6; k++) tone(1800 + rnd(400), .03, 'square', .03, k * .045);
    tone(140, .25, 'sine', .14, .3, 60); tone(900, .08, 'triangle', .05, .3);
  },
  // a soft two-note bell
  good() { [[784, 0], [1175, .09]].forEach(([f, w]) => { tone(f, .5, 'sine', .09, w); tone(f * 2, .3, 'sine', .025, w); }); },
  air() { clip('air', 1); },
  away() { if (!clip('accelerate', 0.7)) this.rev(); },
  soft() { tone(230, .22, 'triangle', .07, 0, 170); },
  beep(hi) { tone(hi ? 880 : 440, hi ? .45 : .16, 'square', .05); },
  horn(force) { if (S.mute && !force) return; if (clip('horn', 0.35, 0, force)) return; const m = S.mute; S.mute = false; tone(392, .25, 'square', .05); tone(494, .25, 'square', .04); S.mute = m; },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .32, 'triangle', .09, i * .13)); },
  pop() { tone(620, .09, 'sine', .06, 0, 880); },
  // force: the clap he asked for with "Bate cu mine" is the lesson itself, so it sounds even with the effects off
  clap(force) {
    const a = ac(); if (!a || (S.mute && !force)) return;
    const len = a.sampleRate * .09, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'bandpass'; f.frequency.value = 1400; g.gain.value = .5; s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start();
  },
};

// The 3D view loads as a module after this script. G3 remembers where it should be shown
// and hands over once it is ready; until then each place shows its drawn car.
const G3 = {
  api: null, want: null, failed: false,
  show(el, mode, opts) { this.want = { el, mode, opts }; if (this.api && el) this.api.show(el, mode, opts); },
  call(fn, ...a) { return this.api && this.api[fn] ? this.api[fn](...a) : undefined; },
};
window.addEventListener('g3d-ready', () => { G3.api = window.G3D; const w = G3.want; if (w && document.body.contains(w.el)) G3.api.show(w.el, w.mode, w.opts); });
window.addEventListener('g3d-fail', () => { G3.failed = true; document.body.classList.add('no3d'); });

let toastT;
function toast(msg) { const el = $('#toast'); if (!el) return; el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1600); }
