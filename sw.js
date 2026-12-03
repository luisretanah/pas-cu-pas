// Offline support. App files: network first, so an update shows on the next open; the cache is
// only the fallback when there is no connection. Voice clips, fonts and the 3D model (three.js on
// jsDelivr) are cached the first time they are used and served from the cache after that.
const VERSION = 'pas-cu-pas-v5';
const KEEP = ['pas-cu-pas-font', 'pas-cu-pas-3d', 'pas-cu-pas-voice'];
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'data.js', 'pics.js', 'art.js', 'core.js', 'levels.js', 'garage3d.js', 'manifest.webmanifest', 'voice/index.json',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png'];
// Car and part photos and the recorded sounds: fetched in the background at install, so the showroom
// and the workshop also work without a connection. A missing file does not stop the install.
const CAR_IDS = 'f458 bmw2002 dacia1300 bmwm3 golf quattro bmwcsl aro p911 mini countach bmwm1 sl300 f40'.split(' ');
const PART_IDS = 'sasiu suspensie frana roata motor cutie esapament radiator rezervor baterie bord volan scaun caroserie geam stergator far stop'.split(' ');
const SOUNDS = 'engine_start rev accelerate wrench ratchet clunk air horn'.split(' ');
const EXTRA = [...CAR_IDS.map(x => `pics/cars/${x}.webp`), ...PART_IDS.map(x => `pics/parts/${x}.webp`), ...SOUNDS.map(x => `sfx/${x}.m4a`)];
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
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const cl = r.clone(); caches.open(VERSION).then(c => c.put(req, cl)); }
      return r;
    }).catch(() => caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true })).then(r => r || caches.match('index.html'))));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.host)) { e.respondWith(cacheFirst('pas-cu-pas-font', req)); return; }
  if (url.host === 'cdn.jsdelivr.net') e.respondWith(cacheFirst('pas-cu-pas-3d', req));
});
