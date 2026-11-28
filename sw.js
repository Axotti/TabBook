// Keeps Tab Book working offline. Bump VERSION when you upload a new index.html.
const VERSION = 'tabbook-v7'; // keep in step with APPVER in index.html
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first (so updates show up), cache as fallback when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin && !u.host.endsWith('fonts.googleapis.com') && !u.host.endsWith('fonts.gstatic.com')) return;
  e.respondWith(
    // same-origin: 'no-cache' makes the browser re-check with the server, so GitHub Pages'
    // 10-minute HTTP cache can't hand back an old index.html after an update
    fetch(u.origin === self.location.origin ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
