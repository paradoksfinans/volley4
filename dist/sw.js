const CACHE = 'volley4-pwa-v1';
const PRECACHE = [
  "./",
  "./BC.woff2",
  "./Barlow-LICENSE.txt",
  "./I.woff2",
  "./Inter-LICENSE.txt",
  "./app.js",
  "./atmosphere.js",
  "./career.js",
  "./crests/ACM.png",
  "./crests/ARS.png",
  "./crests/B04.png",
  "./crests/BAR.png",
  "./crests/BJK.png",
  "./crests/BVB.png",
  "./crests/FCB.png",
  "./crests/FEN.png",
  "./crests/GAL.png",
  "./crests/INT.png",
  "./crests/LIV-shirt.png",
  "./crests/LIV.png",
  "./crests/MCI.png",
  "./crests/PSG.png",
  "./crests/RMA.png",
  "./crests/TS.png",
  "./crests/VFB.png",
  "./crests/sources.json",
  "./data.js",
  "./free.webp",
  "./freekick.js",
  "./graphics.js",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons.js",
  "./index.html",
  "./kick.webp",
  "./kit.js",
  "./manifest.webmanifest",
  "./match.js",
  "./mesh.js",
  "./modes.webp",
  "./office.css",
  "./office.js",
  "./players.js",
  "./pwa.js",
  "./scene.js",
  "./stadion.mp3",
  "./stadium-light.js",
  "./studio.js",
  "./style.css",
  "./terrace.webp",
  "./tunnel.webp",
  "./turf.webp"
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('volley4-pwa-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      try { return await fetch(request); } catch { return (await cache.match('./index.html')) || Response.error(); }
    }
    const cached = await cache.match(request, {ignoreSearch: true});
    if (cached) return cached;
    return fetch(request);
  })());
});
