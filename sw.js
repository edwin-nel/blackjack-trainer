// Network first, so updates show up straight away; the cache only serves when offline.
// Cache the page on install so it works offline after the very first visit.
self.addEventListener('install', e => e.waitUntil(caches.open('bj-trainer').then(c => c.add('./')).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open('bj-trainer').then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
