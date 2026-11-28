const C = 'betslip-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || (u.protocol !== 'http:' && u.protocol !== 'https:') || u.pathname.includes('/api/')) return;
  e.respondWith(fetch(r).then((x) => {
    if (x && x.ok && x.type !== 'opaque') {
      const c = x.clone();
      caches.open(C).then((k) => k.put(r, c)).catch(() => {});
    }
    return x;
  }).catch(async () => (await caches.match(r)) || Response.error()));
});