/* Network first, saved copy when offline. Other apps share this github.io address, so only our own caches are touched. */
const PREFIX = 'miq-weight-loss-', CACHE = PREFIX + 'v16';
const FILES = ['./', 'index.html', 'styles.css', 'core.js', 'art.js', 'library.js', 'app.js', 'manifest.webmanifest', 'icons/miq-belt-192.png', 'icons/miq-belt-512.png', 'icons/miq-belt-180.png',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2',
  'fonts/barlow-condensed-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(cache.put(e.request.url, r.clone())); return r; });
    const slow = new Promise((_, no) => setTimeout(no, 3000, new Error('slow')));
    try { return await Promise.race([net, slow]); }
    catch {
      const hit = await cache.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await cache.match('index.html'));
      return hit || net;
    }
  })());
});
