/* SURiH Service Worker — dijana semasa bina (tools/pwa-plugin.mjs). Jangan sunting dist/sw.js. */
/* global self, caches */
const VERSION = __VERSION__;
const PRECACHE = __PRECACHE__;
const CACHE = `surih-${VERSION}`;

// Pasang: simpan semua fail aplikasi supaya berfungsi tanpa internet, kemudian
// terus aktif. register.js memuat semula halaman secara automatik (kecuali
// ketika anak sedang menyurih / di skrin tahniah).
self.addEventListener('install', (e) => {
  // cache: 'reload' — ambil terus dari pelayan, bukan cache HTTP pelayar. Tanpanya,
  // index.html lama (merujuk CSS/JS lama yang sudah dibuang) boleh tersimpan
  // bersama fail baharu → halaman tanpa gaya selepas deploy.
  const reqs = PRECACHE.map((u) => new Request(u, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(reqs)).then(() => self.skipWaiting()));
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
