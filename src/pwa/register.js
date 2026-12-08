/**
 * Daftar Service Worker (versi produksi sahaja) dan urus kemas kini.
 * Auto kemas kini: setiap kali aplikasi dibuka (atau kembali ke depan), ia
 * menyemak versi baharu. Jika ada, versi baharu dipasang di latar dan aplikasi
 * dimuat semula sendiri — tetapi TIDAK ketika anak sedang menyurih atau di
 * skrin tahniah; muat semula ditangguh sehingga anak keluar dari skrin itu.
 */
export const pwa = {
  supported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
  waiting: null,               // ServiceWorker baharu yang menunggu
  get offlineReady() { return Boolean(this.supported && navigator.serviceWorker.controller); },
  applyUpdate() { this.waiting?.postMessage('SKIP_WAITING'); },
};

export function registerSW() {
  if (!pwa.supported || !import.meta.env.PROD) return;
  const hadController = Boolean(navigator.serviceWorker.controller);
  const busy = () => /\/(surih|tahniah)\//.test(location.hash);
  let pending = false;
  let reloading = false;
  const reload = () => { if (!reloading) { reloading = true; location.reload(); } };

  // Versi baharu mengambil alih → muat semula (kecuali pemasangan kali pertama)
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    if (busy()) pending = true; else reload();
  });
  // Muat semula yang ditangguh: sebaik sahaja anak keluar dari skrin menyurih/tahniah
  window.addEventListener('hashchange', () => { if (pending && !busy()) reload(); });

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' });
      const check = () => { if (reg.waiting && navigator.serviceWorker.controller) pwa.waiting = reg.waiting; };
      check();
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => w.state === 'installed' && check());
      });
      // Semak versi baharu semasa dibuka, dan setiap kali aplikasi kembali ke depan
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    } catch { /* tanpa SW: aplikasi tetap berfungsi dalam talian */ }
  });
}
