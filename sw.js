// Offline support. App files: network first, so an update shows on the next open;
// the cache is only the fallback when there is no connection. The font is cached once.
const VERSION = 'pas-cu-pas-v2';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'data.js', 'art.js', 'core.js', 'levels.js', 'manifest.webmanifest',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'pas-cu-pas-font').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const cl = r.clone(); caches.open(VERSION).then(c => c.put(req, cl)); }
      return r;
    }).catch(() => caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true })).then(r => r || caches.match('index.html'))));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.host)) {
    e.respondWith(caches.open('pas-cu-pas-font').then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }))));
  }
});
