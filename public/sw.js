// StreamVault · service worker mínimo
// - Permite instalar la app (celular y PC).
// - NO guarda la app en caché: siempre se carga la última versión publicada.
// - Sin internet, las pantallas muestran una página amable en lugar del error del navegador.
const CACHE = 'sv-offline-v1'
const OFFLINE = '/offline.html'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([OFFLINE, '/icons/icon-192.png'])).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return   // lo demás va directo a la red
  e.respondWith(fetch(e.request).catch(() => caches.match(OFFLINE)))
})
