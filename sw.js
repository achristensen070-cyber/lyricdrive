// LyricDrive service worker: always try the network first so updates reach everyone,
// and fall back to the saved copy only when offline.
const CACHE = 'lyricdrive-v3';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;   // never touch Spotify, YouTube or lyrics requests
  const key = req.mode === 'navigate' ? './index.html' : req;   // the page can open with ?code=... after login
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
        return res;
      })
      .catch(() => caches.match(key).then(hit => hit || caches.match('./index.html')))
  );
});
