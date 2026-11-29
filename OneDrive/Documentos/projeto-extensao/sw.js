const CACHE_NAME = 'extensao-cache-v2'; 
const URLS_TO_CACHE = [ 
  './', 
  './index.html', 
  './main.js', 
  './icon192.png',
  './icon512.png',
  './manifest.webmanifest',
]; 
 
self.addEventListener('install', (event) => { 
  event.waitUntil( 
    caches.open(CACHE_NAME).then((cache) => cache.addAll(URLS_TO_CACHE)) 
  ); 
  self.skipWaiting(); 
}); 
 
self.addEventListener('activate', (event) => { 
  event.waitUntil( 
    caches.keys().then(keys => 
      Promise.all(keys.map(k => (k !== CACHE_NAME ? caches.delete(k) : undefined))) 
    ) 
  ); 
  self.clients.claim(); 
}); 
 
self.addEventListener('fetch', (event) => { 
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== 'GET' || requestUrl.origin !== self.location.origin) return;

  event.respondWith( 
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).catch(() => {
        return caches.match(event.request).then(fallback => {
          if (fallback) return fallback;

          if (event.request.mode === 'navigate') {
            return caches.match('./index.html').then(
              page => page || new Response('Conteúdo indisponível offline.', {
                status: 503,
                statusText: 'Service Unavailable'
              })
            );
          }

          return new Response('Conteúdo indisponível offline.', {
            status: 503,
            statusText: 'Service Unavailable'
          });
        });
      });
    })
  ); 
}); 