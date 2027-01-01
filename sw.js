const PREFIX = 'life-stats-2027:' + self.registration.scope + ':';
const CACHE = PREFIX + 'pwa-v4';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png', './apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(path => new Request(path, {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put('./index.html', response.clone());
          return response;
        }
        throw new Error('Navigation unavailable');
      } catch {
        return (await caches.match('./index.html', {cacheName: CACHE})) || Response.error();
      }
    })());
  } else {
    event.respondWith((async () => {
      const cached = await caches.match(request, {cacheName:CACHE});
      if (cached) return cached;
      return fetch(request);
    })());
  }
});
