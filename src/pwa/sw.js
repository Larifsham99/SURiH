/* SURiH Service Worker — dijana semasa bina (tools/pwa-plugin.mjs). Jangan sunting dist/sw.js. */
/* global self, caches */
const VERSION = __VERSION__;
const PRECACHE = __PRECACHE__;
const CACHE = `surih-${VERSION}`;

// Pasang: simpan semua fail aplikasi supaya berfungsi tanpa internet, kemudian
// terus aktif — versi baharu dipakai pada kali seterusnya aplikasi dibuka/dimuat
// semula (halaman yang sedang dibuka tidak dimuat semula secara paksa).
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

// Butang "Kemas kini" di ruang ibu bapa (jika versi baharu masih menunggu)
self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('surih-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Offline dahulu: cache → rangkaian. Navigasi sentiasa mendapat index.html dari cache.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then((r) => r || fetch(req)));
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  })());
});
