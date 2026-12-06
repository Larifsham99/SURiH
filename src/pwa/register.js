/**
 * Daftar Service Worker (versi produksi sahaja) dan urus kemas kini.
 * Versi baharu tidak menggantikan versi semasa secara tiba-tiba ketika anak
 * sedang menyurih: ia aktif apabila aplikasi ditutup & dibuka semula, atau
 * apabila ibu bapa menekan "Kemas kini" di ruang ibu bapa.
 */
export const pwa = {
  supported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
  waiting: null,               // ServiceWorker baharu yang menunggu
  get offlineReady() { return Boolean(this.supported && navigator.serviceWorker.controller); },
  applyUpdate() { this.waiting?.postMessage('SKIP_WAITING'); },
};

export function registerSW() {
  if (!pwa.supported || !import.meta.env.PROD) return;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Jangan muat semula ketika anak sedang menyurih
    if (!reloading && pwa.waiting && !location.hash.startsWith('#/surih')) { reloading = true; location.reload(); }
  });
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      const check = () => { if (reg.waiting && navigator.serviceWorker.controller) pwa.waiting = reg.waiting; };
      check();
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => w.state === 'installed' && check());
      });
      // Semak versi baharu apabila aplikasi dibuka semula
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    } catch { /* tanpa SW: aplikasi tetap berfungsi dalam talian */ }
  });
}
