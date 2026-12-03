// Offline support. App files: network first, so an update shows on the next open; the cache is
// only the fallback when there is no connection. Voice clips, fonts and the 3D model (three.js on
// jsDelivr) are cached the first time they are used and served from the cache after that.
const VERSION = 'pas-cu-pas-v4';
const KEEP = ['pas-cu-pas-font', 'pas-cu-pas-3d', 'pas-cu-pas-voice'];
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'data.js', 'pics.js', 'art.js', 'core.js', 'levels.js', 'garage3d.js', 'manifest.webmanifest', 'voice/index.json',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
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
