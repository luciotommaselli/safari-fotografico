// Service worker: rende il safari installabile e giocabile anche senza rete.
// Prima prova la rete, poi usa la copia salvata: un ambiente già aperto una volta funziona offline.
const CACHE = 'safari-612e046158';
const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./ai.js",
  "./audio.js",
  "./biomes.js",
  "./biomes2.js",
  "./fauna.js",
  "./fauna2.js",
  "./fauna3.js",
  "./fly.js",
  "./geyser.js",
  "./gl.js",
  "./jeep.js",
  "./main.js",
  "./rig.js",
  "./species.js",
  "./tracks.js",
  "./world.js",
  "./e/info.json",
  "./h/artico.jpg",
  "./h/bosco.jpg",
  "./h/deserto.jpg",
  "./h/giungla.jpg",
  "./h/savana.jpg",
  "./h/tundra.jpg",
  "./h/yellowstone.jpg"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('safari-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok && !u.search) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
