// iRun offline cache: serve the app shell from cache, refresh it in the background.
const CACHE = 'irun-v4';
const FILES = ['./', 'index.html', 'three.min.js', 'assets.js?v=4', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(hit => {
    if(hit && /assets\.js|three\.min/.test(e.request.url)) return hit; // large and versioned: no need to download again
    const net = fetch(e.request).then(r => { if(r.ok) caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r }).catch(() => hit);
    return hit || net;
  }));
});
