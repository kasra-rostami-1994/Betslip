const C = 'betslip-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));

self.addEventListener('fetch', (e) => {
  const request = e.request;
  const url = new URL(request.url);

  // Never intercept browser-extension or other cross-origin requests.
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.includes('/api/')
  ) return;

  e.respondWith(
    fetch(request).then((response) => {
      // Cache writes are best-effort; they must never break the page request.
      if (response.ok && response.type === 'basic') {
        const copy = response.clone();
        e.waitUntil(
          caches.open(C)
            .then((cache) => cache.put(request, copy))
            .catch(() => {})
        );
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      return Response.error();
    })
  );
});
