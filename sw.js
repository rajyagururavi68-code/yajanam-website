/* Yajanam app (PWA): the site is always taken fresh from the network when online (so every update shows at once);
   the last copy is kept so the app also opens without internet. */
const C = 'yj-app-v1';
const CORE = ['/', '/index.html', '/manifest.webmanifest', '/img/logo-mark.png', '/img/acharya.jpg', '/img/app-192.png', '/app/', '/img/app-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match(r, { ignoreSearch: true })).then(m => m || (r.mode === 'navigate' ? caches.match('/index.html', { ignoreSearch: true }) : Response.error()))));
});
