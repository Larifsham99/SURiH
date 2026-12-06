/**
 * Jana ikon PNG ke public/icons/ (perlukan `npm run dev` berjalan, Playwright,
 * dan Python + Pillow untuk pemampatan).
 *   node tools/make-icons.cjs
 */
const { chromium } = require('playwright');
const path = require('path');
const OUT = path.join(__dirname, '../public/icons');
const JOBS = [
  ['icon-192.png', 192, false], ['icon-512.png', 512, false],
  ['maskable-512.png', 512, true], ['apple-touch-icon.png', 180, true], ['favicon-32.png', 32, false],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 600, height: 600 } });
  for (const [name, size, mask] of JOBS) {
    await p.goto(`http://localhost:5173/tools/icon.html?size=${size}${mask ? '&mask' : ''}`);
    await p.waitForLoadState('networkidle');
    await p.waitForSelector('#icon svg');
    await (await p.$('#icon svg')).screenshot({ path: path.join(OUT, name), omitBackground: true });
    console.log(name);
  }
  await b.close();
  require('child_process').execFileSync('python3', [path.join(__dirname, 'optimize-icons.py')], { stdio: 'inherit' });
})();
