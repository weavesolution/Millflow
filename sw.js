/* Millflow service worker — network first, offline fallback. Bump CACHE with every release. */
const CACHE = 'millflow-1.0.0';
const FILES = ['./', 'index.html', 'gate.html', 'weighbridge.html', 'godam.html', 'admin.html', 'core.js', 'manifest.json', 'images/icon-192.png', 'images/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Apps Script & logo go straight to network
  e.respondWith(fetch(e.request).then(r => { if (r.ok && !u.search) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
