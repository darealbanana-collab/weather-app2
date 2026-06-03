const CACHE = 'weather-v1';
const STATIC = ['./index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(STATIC)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  // Network-first for API calls, cache-first for static assets
  const url = new URL(e.request.url);
  const isAPI = url.hostname.includes('open-meteo') || url.hostname.includes('openweathermap') ||
                url.hostname.includes('met.no') || url.hostname.includes('ip-api') ||
                url.hostname.includes('ipwho') || url.hostname.includes('ipinfo');
  if (isAPI) {
    e.respondWith(
      fetch(e.request).catch(() => caches.match(e.request))
    );
  } else {
    e.respondWith(
      caches.match(e.request).then(r => r || fetch(e.request))
    );
  }
});
