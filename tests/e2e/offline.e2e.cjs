/**
 * Ujian e2e Fasa 6: simpanan kekal & mod tanpa internet, pada BINAAN PRODUKSI.
 *   npm run build && node tests/e2e/offline.e2e.cjs
 * Skrip ini memulakan `vite preview` sendiri (port 4173).
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '../..');
const URL = 'http://localhost:4173/';
let failures = 0;
const check = (name, ok, info = '') => {
  console.log(`${ok ? '✓' : '✗'} ${name}${info ? ` — ${info}` : ''}`);
  if (!ok) failures++;
};

async function waitServer() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(URL)).ok) return; } catch { /* belum */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('vite preview tidak bermula');
}

(async () => {
  const server = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], { cwd: ROOT, stdio: 'ignore' });
  const errors = [];
  try {
    await waitServer();
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });
    let page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));

    // ---------- Pemasangan Service Worker ----------
    await page.goto(URL);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    check('Service Worker aktif & mengawal halaman', true);
    const cached = await page.evaluate(async () => {
      const keys = await caches.keys();
      const c = await caches.open(keys.find((k) => k.startsWith('surih-')));
      return (await c.keys()).length;
    });
    check('Fail aplikasi disimpan dalam cache', cached >= 10, `${cached} fail`);

    // ---------- Kemajuan kekal selepas aplikasi ditutup ----------
    await page.goto(`${URL}#/tahniah/garisan/mendatar`);
    await page.waitForSelector('.earned-sticker .sticker');
    await page.close();
    page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${URL}#/utama`);
    await page.waitForSelector('.module-card');
    const stars = await page.$eval('.star-count span', (e) => e.textContent);
    check('Bintang kekal selepas aplikasi ditutup & dibuka', stars === '1', `bintang = ${stars}`);
    await page.goto(`${URL}#/modul/garisan`);
    await page.waitForTimeout(300);
    const doneTiles = await page.$$eval('.tile.is-done, [data-done="true"], .tile--done', (els) => els.length);
    check('Tanda siap aktiviti kekal', doneTiles >= 1, `${doneTiles} jubin siap`);
    await page.goto(`${URL}#/pelekat`);
    const earned = await page.$$eval('.album-item.is-earned', (els) => els.length);
    check('Pelekat kekal dalam koleksi', earned === 1, `${earned} pelekat`);

    // ---------- Tetapan ibu bapa kekal ----------
    await page.goto(`${URL}#/ibubapa`);
    for (let k = 0; k < 30 && !(await page.$('.parent-dash')); k++) {
      await page.click('.gate-opt >> nth=0');
      await page.waitForTimeout(50);
    }
    await page.uncheck('input[data-set="sound"]', { force: true });
    await page.selectOption('select[data-set="reminderMin"]', '20');
    await page.waitForTimeout(100);
    await page.reload();
    await page.goto(`${URL}#/ibubapa`);
    for (let k = 0; k < 30 && !(await page.$('.parent-dash')); k++) {
      await page.click('.gate-opt >> nth=0');
      await page.waitForTimeout(50);
    }
    const sound = await page.isChecked('input[data-set="sound"]');
    const rem = await page.$eval('select[data-set="reminderMin"]', (e) => e.value);
    check('Tetapan bunyi & peringatan kekal', sound === false && rem === '20', `bunyi=${sound} peringatan=${rem}`);
    const status = await page.$eval('.parent-dash', (e) => e.textContent.includes('Sedia digunakan tanpa internet'));
    check('Ruang ibu bapa memaparkan status offline', status);

    // ---------- Mod kapal terbang ----------
    await ctx.setOffline(true);
    await page.goto(`${URL}#/utama`);
    await page.reload();
    await page.waitForSelector('.module-card', { timeout: 5000 });
    check('Tanpa internet: aplikasi dibuka', true);
    await page.goto(`${URL}#/surih/hijaiyah/H2`);
    await page.waitForSelector('.tracer-ink', { timeout: 5000 });
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('700 20px Andika') && document.fonts.check('600 20px "Fredoka Variable"');
    });
    check('Tanpa internet: ruang menyurih & fon tersedia', fonts);
    await page.goto(`${URL}#/pelekat`);
    await page.waitForSelector('.album-grid');
    check('Tanpa internet: koleksi pelekat dibuka', true);
    await ctx.setOffline(false);

    check('Tiada ralat JavaScript', errors.length === 0, errors.join(' | '));
    await browser.close();
  } catch (e) {
    console.error(e);
    failures++;
  } finally {
    server.kill();
  }
  console.log(failures ? `\n${failures} gagal` : '\nSemua lulus');
  process.exit(failures ? 1 : 0);
})();
