// Diario del maquinista: la página se pide siempre primero a la red (así cada versión nueva llega sola);
// sin señal se usa la guardada. Mapas, satélite y servidor van siempre a la red.
const VERSION = '1.0.0';
const CACHE = 'maquinas-diario-' + VERSION;
const FILES = ['./', './index.html', './geo.js', './lib/qrcode.js', './lib/jsqr.js', './lib/leaflet.js', './lib/leaflet.css', './manifest.webmanifest', './logo.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('maquinas-diario-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || /(sw\.js|version\.json)$/.test(url.pathname)) return;
  const pagina = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (pagina) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put('./index.html', c)); } return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; })));
});
