/**
 * Ujian hujung-ke-hujung enjin menyurih dalam Chromium sebenar.
 *
 *   npm run dev            (terminal 1)
 *   node tests/e2e/trace.e2e.cjs [http://localhost:5173]
 *
 * Memerlukan Playwright (tidak dipasang sebagai kebergantungan projek).
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:5173';
const SHOTS = process.env.SHOTS || '';
const glyphs = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '../../src/content/glyphs', f), 'utf8'));

let failures = 0;
function check(name, cond, extra = '') {
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? ` — ${extra}` : ''}`);
  if (!cond) failures++;
}

async function setup(page, hash) {
  await page.goto(`${BASE}/#${hash}`);
  await page.waitForSelector('.tracer-ink');
  await page.waitForTimeout(250);
  const r = await page.$eval('.tracer-ink', (el) => {
    const b = el.getBoundingClientRect();
    return { x: b.left, y: b.top, w: b.width, h: b.height };
  });
  const size = Math.min(r.w, r.h) * 0.88;
  const scale = size / 100;
  const ox = r.x + (r.w - size) / 2;
  const oy = r.y + (r.h - size) / 2;
  return ([bx, by]) => [ox + bx * scale, oy + by * scale];
}

function densify(pts, step = 1.5) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

/** Sentuhan jari sebenar melalui CDP */
async function touchTrace(cdp, toPx, pts, id = 1) {
  const d = densify(pts);
  const tp = (p) => { const [x, y] = toPx(p); return [{ x, y, id }]; };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(d[0]) });
  for (const p of d.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(p) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

/** Stylus: PointerEvent pointerType=pen (sintetik) */
async function penTrace(page, toPx, pts, { palmAt } = {}) {
  const d = densify(pts).map(toPx);
  await page.evaluate(({ d, palm }) => {
    const el = document.querySelector('.tracer-ink');
    const fire = (type, [x, y], extra = {}) => el.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 7, pointerType: 'pen', isPrimary: true, button: 0, pressure: 0.5, ...extra,
    }));
    fire('pointerdown', d[0]);
    d.slice(1).forEach((p, i) => {
      fire('pointermove', p);
      // tapak tangan menyentuh skrin di tengah-tengah strok
      if (palm && i === Math.floor(d.length / 2)) {
        fire('pointerdown', palm, { pointerId: 99, pointerType: 'touch', isPrimary: false });
        fire('pointermove', [palm[0] + 30, palm[1] + 30], { pointerId: 99, pointerType: 'touch', isPrimary: false });
        fire('pointerup', [palm[0] + 30, palm[1] + 30], { pointerId: 99, pointerType: 'touch', isPrimary: false });
      }
    });
    fire('pointerup', d.at(-1));
  }, { d, palm: palmAt ? toPx(palmAt) : null });
}

const bubble = (page) => page.$eval('.coach-bubble', (e) => e.textContent.trim());
const hash = (page) => page.evaluate(() => location.hash);
const startLabel = (page) => page.$eval('.tracer-start span', (e) => e.textContent);
const shot = (page, n) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${n}.png`) });

(async () => {
  const browser = await chromium.launch();
  const errors = [];

  // ---------- Tablet landskap, sentuhan jari ----------
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  const cdp = await ctx.newCDPSession(page);

  // Huruf A
  let toPx = await setup(page, '/surih/abc/UA');
  const A = glyphs('abc.json').UA.strokes;

  await touchTrace(cdp, toPx, [[50, 50], [70, 70]]);
  check('A: mula di tempat salah → "Mula di titik hijau!"', (await bubble(page)) === 'Mula di titik hijau!');

  await touchTrace(cdp, toPx, [[50, 12], [22, 88]]);
  check('A: strok 1 siap dengan jari → titik mula beralih ke strok 2', (await startLabel(page)) === '2');
  await shot(page, 'e2e-A-stroke1');

  // jari kedua semasa strok 2 — mesti diabaikan
  const d2 = densify([[50, 12], [78, 88]]);
  const tp = (p, id) => { const [x, y] = toPx(p); return { x, y, id }; };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tp(d2[0], 1)] });
  for (const [k, p] of d2.slice(1).entries()) {
    const pts = [tp(p, 1)];
    if (k > 10 && k < 20) pts.push(tp([10, 10 + k], 2)); // jari kedua di penjuru
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  check('A: jari kedua diabaikan, strok 2 tetap siap', (await startLabel(page)) === '3');

  // strok 3 tetapi angkat jari di tengah, kemudian sambung
  await touchTrace(cdp, toPx, [[32, 62], [50, 62]]);
  check('A: angkat jari di tengah palang — belum selesai', (await hash(page)).includes('/surih/'));
  await touchTrace(cdp, toPx, [[50, 62], [68, 62]]);
  await page.waitForTimeout(1200);
  check('A: sambung palang → skrin tahniah', (await hash(page)).startsWith('#/tahniah/abc/UA'), await hash(page));

  // ---------- Kurang tepat: cuba lagi + demo ----------
  toPx = await setup(page, '/surih/garisan/zigzag');
  // ikut sudut-sudut sahaja, jari melompat dan sedikit tersasar (seperti kanak-kanak tergesa-gesa)
  const zig = [[12, 68], [30, 32], [48, 68], [66, 32], [84, 68]];
  const sloppy = async () => {
    const jumpy = [];
    for (const p of densify(zig, 6)) jumpy.push([p[0] + 7, p[1]]);
    // hantar titik jarang (tanpa pemadatan) dengan sentuhan sebenar
    const t = (p) => { const [x, y] = toPx(p); return [{ x, y, id: 1 }]; };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: t([12, 68]) });
    for (const p of jumpy) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: t(p) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await sloppy();
  const b1 = await bubble(page);
  check('Zigzag: strok tersasar → tiada "gagal", hanya galakan', ['Hampir berjaya!', 'Hebat, cuba lagi!', 'Ikut garisan ya!'].includes(b1), b1);
  check('Zigzag: masih di ruang menyurih (tiada penalti)', (await hash(page)).includes('/surih/'));
  await touchTrace(cdp, toPx, zig);
  await page.waitForTimeout(1200);
  check('Zigzag: cubaan kemas → tahniah', (await hash(page)).startsWith('#/tahniah/garisan/zigzag'));

  // ---------- Stylus + tapak tangan: bulatan ----------
  toPx = await setup(page, '/surih/bentuk/bulatan');
  const circle = Array.from({ length: 49 }, (_, i) => {
    const a = -Math.PI / 2 - (i / 48) * Math.PI * 2; // lawan arah jam dari atas
    return [50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a)];
  });
  await penTrace(page, toPx, circle, { palmAt: [80, 80] });
  await page.waitForTimeout(1200);
  check('Bulatan: stylus + tapak tangan menyentuh → tetap selesai', (await hash(page)).startsWith('#/tahniah/bentuk/bulatan'), await hash(page));

  toPx = await setup(page, '/surih/bentuk/bulatan');
  await penTrace(page, toPx, [...circle].reverse());
  check('Bulatan: arah jam (terbalik) tidak dikira', (await hash(page)).includes('/surih/'));

  // ---------- Hijaiyah ب: badan + titik (koordinat selepas dimuatkan) ----------
  const { fitGlyph, strokePoints } = await import(path.join(__dirname, '../../src/tracing/session.js'));
  const ba = fitGlyph(glyphs('hijaiyah.json').H2, { size: 80, maxScale: 1.8 });
  const baBody = strokePoints(ba.strokes[0]);
  const baDot = ba.strokes[1].dot;
  toPx = await setup(page, '/surih/hijaiyah/H2');
  await touchTrace(cdp, toPx, [baDot, [baDot[0] + 2, baDot[1]]]);
  check('ب: titik dahulu ditolak', (await hash(page)).includes('/surih/'));
  await touchTrace(cdp, toPx, baBody);
  await shot(page, 'e2e-ba-body');
  await touchTrace(cdp, toPx, [baDot, [baDot[0] + 0.5, baDot[1] + 0.5]]);
  await page.waitForTimeout(1200);
  check('ب: badan kemudian titik → tahniah', (await hash(page)).startsWith('#/tahniah/hijaiyah/H2'), await hash(page));

  // ---------- Cabaran: 5 surihan berturut-turut ----------
  toPx = await setup(page, '/surih/cabaran/C1');
  const files = { garisan: 'garisan.json', abc: 'abc.json', nombor: 'nombor.json', hijaiyah: 'hijaiyah.json', bentuk: 'bentuk.json' };
  const seen = [];
  for (let k = 0; k < 5; k++) {
    const ref = await page.$eval('#slate', (el) => el.dataset.glyph);
    seen.push(ref);
    const [gm, gid] = ref.split('/');
    let g = glyphs(files[gm])[gid];
    if (gm === 'hijaiyah') g = fitGlyph(g, { size: 80, maxScale: 1.8 });
    for (const s of g.strokes) {
      await touchTrace(cdp, toPx, s.dot ? [s.dot, [s.dot[0] + 0.5, s.dot[1] + 0.5]] : strokePoints(s));
    }
    if (k === 1) await shot(page, 'e2e-cabaran');
    await page.waitForTimeout(1200);
  }
  check('Cabaran: 5 glif berbeza', new Set(seen).size === 5, seen.join(' '));
  check('Cabaran: siap kelima-lima → tahniah', (await hash(page)).startsWith('#/tahniah/cabaran/C1'), await hash(page));

  // ---------- Ulang semula ----------
  toPx = await setup(page, '/surih/abc/UA');
  await touchTrace(cdp, toPx, [[50, 12], [22, 88]]);
  await page.click('[data-action="redo"]');
  await page.waitForTimeout(100);
  check('Ulang semula: kembali ke strok 1', (await startLabel(page)) === '1');
  await ctx.close();

  // ---------- Telefon potret: nombor 3 ----------
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 3 });
  const pp = await phone.newPage();
  pp.on('pageerror', (e) => errors.push(e.message));
  const pcdp = await phone.newCDPSession(pp);
  toPx = await setup(pp, '/surih/nombor/N3');
  const { parsePath } = await import(path.join(__dirname, '../../src/tracing/geometry.js'));
  const three = parsePath(glyphs('nombor.json').N3.strokes[0].d);
  await touchTrace(pcdp, toPx, three.slice(0, 30));
  await shot(pp, 'e2e-3-half');
  await touchTrace(pcdp, toPx, three.slice(29));
  await pp.waitForTimeout(1200);
  check('Telefon: nombor 3 (angkat jari di tengah) → tahniah', (await hash(pp)).startsWith('#/tahniah/nombor/N3'), await hash(pp));
  await phone.close();

  check('Tiada ralat JavaScript', errors.length === 0, errors.join(' | '));
  await browser.close();
  console.log(failures ? `\n${failures} gagal` : '\nSemua lulus');
  process.exit(failures ? 1 : 0);
})();
