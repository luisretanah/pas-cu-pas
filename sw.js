// Offline support. App files: network first, so an update shows on the next open; the cache is
// only the fallback when there is no connection. Voice clips, fonts, three.js with the Ferrari (on
// jsDelivr) and the other 3D cars (models/) are cached the first time they are used and served from the cache after that.
const VERSION = 'pas-cu-pas-v15';
const KEEP = ['pas-cu-pas-font', 'pas-cu-pas-3d', 'pas-cu-pas-voice', 'pas-cu-pas-models'];
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'data.js', 'models.js', 'pics.js', 'art.js', 'core.js', 'levels.js', 'garage3d.js', 'manifest.webmanifest', 'voice/index.json',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png'];
// Car and part photos and the recorded sounds: fetched in the background at install, so the showroom
// and the workshop also work without a connection. A missing file does not stop the install.
const CAR_IDS = 'f458 bmw2002 golf dacia1300 kart crf450 quadzilla bmwm3 beetle mustang quattro rx7 p911 mini delta bmwcsl gtr34 fiat500 evo2 countach aro auditt corvette p944 p205 nsx bmwm3e36 isetta charger rs2 testarossa ds supra pagoda bmwm1 escort p356 impreza delorean bmwm5e28 etype r5turbo sportquattro diablo giulia bmwm3e46 e500 cobra p930 stratos bmw850 sl300 audir8 db5 bmwm5e39 rs27 miura g63 bmw507 sls gt3rs bmwz8 p959 rs6 f40 gto250 cgt mclarenf1 veyron'.split(' ');
const PART_IDS = 'sasiu suspensie frana roata motor cutie esapament radiator rezervor baterie bord volan scaun caroserie geam stergator far stop'.split(' ');
const SOUNDS = 'engine_start rev accelerate wrench ratchet clunk air horn'.split(' ');
const LADDER_IDS = 'kart crf450 quadzilla dacia1300 mini mustang quattro delta bmwm3 rx7 gtr34 countach f458'.split(' '); // side and rear views: the games
const EXTRA = [...LADDER_IDS.map(x => `pics/side/${x}.webp`), ...LADDER_IDS.map(x => `pics/rear/${x}.webp`), ...CAR_IDS.map(x => `pics/cars/s/${x}.webp`), ...CAR_IDS.map(x => `pics/cars/${x}.webp`), ...PART_IDS.map(x => `pics/parts/${x}.webp`), ...SOUNDS.map(x => `sfx/${x}.m4a`)];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL).then(() => { Promise.allSettled(EXTRA.map(u => c.add(u))); })).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const cacheFirst = (name, req) => caches.open(name).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.status === 200 || r.type === 'opaque') c.put(req, r.clone()); return r; })));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.includes('/voice/') && url.pathname.endsWith('.m4a')) { e.respondWith(cacheFirst('pas-cu-pas-voice', req)); return; }
    // a 3D car is asked for as models/<id>.glb?v=<its version>: kept once fetched, and an older version of the same car makes room
    if (url.pathname.includes('/models/') && url.pathname.endsWith('.glb')) {
      e.respondWith(caches.open('pas-cu-pas-models').then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
        if (r.status === 200) { c.keys().then(ks => ks.forEach(k => { const u = new URL(k.url); if (u.pathname === url.pathname && u.search !== url.search) c.delete(k); })); c.put(req, r.clone()); }
        return r;
      }))));
      return;
    }
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const cl = r.clone(); caches.open(VERSION).then(c => c.put(req, cl)); }
      return r;
    }).catch(() => caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true })).then(r => r || caches.match('index.html'))));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.host)) { e.respondWith(cacheFirst('pas-cu-pas-font', req)); return; }
  if (url.host === 'cdn.jsdelivr.net') e.respondWith(cacheFirst('pas-cu-pas-3d', req));
});
