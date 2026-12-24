/* nembo: la pagina resta disponibile anche senza rete; i dati meteo passano sempre dalla rete. */
const CACHE = 'nembo-1.4.0';
const SHELL = ['./', 'manifest.webmanifest', 'icons/favicon.svg', 'icons/icon-192.png'];
/* I caratteri dei temi: se uno non arriva, l'installazione va avanti lo stesso */
const FONTS = ['nautica-500', 'nautica-700', 'nautica-800', 'nautica-titoli', 'manifesto', 'strumento-500', 'strumento-600', 'strumento-700'].map(f => 'fonts/' + f + '.woff2');
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(() => Promise.all(FONTS.map(f => c.add(f).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./')))
  );
});
