/**
 * 50 bentuk tambahan untuk modul Bentuk.
 * Satu sumber untuk ikon jubin (modules.js) dan data strok (tools/build-glyphs.mjs → bentuk.json).
 * Kotak 100×100, y ke bawah. Kebanyakan bentuk satu strok, mula di atas.
 */
const r1 = (v) => Math.round(v * 10) / 10;
const P = ([x, y]) => `${r1(x)} ${r1(y)}`;
const pt = (cx, cy, rx, ry, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
};
const poly = (pts) => `M${pts.map(P).join('L')}Z`;
/** Poligon sekata, bucu pertama di atas, bergerak lawan arah jam */
const reg = (n, r, cx = 50, cy = 50, rot = 0) =>
  poly(Array.from({ length: n }, (_, k) => pt(cx, cy, r, r, -90 + rot - (360 * k) / n)));
/** Bintang n bucu */
const star = (n, R, r, cx = 50, cy = 50) =>
  poly(Array.from({ length: 2 * n }, (_, k) => pt(cx, cy, k % 2 ? r : R, k % 2 ? r : R, -90 - (180 * k) / n)));

/** Segmen lengkok elips (C sahaja, tanpa M) */
function arcC(cx, cy, rx, ry, a0, a1) {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90));
  const step = (a1 - a0) / n;
  let out = '';
  for (let i = 0; i < n; i++) {
    const t1 = ((a0 + i * step) * Math.PI) / 180;
    const t2 = ((a0 + (i + 1) * step) * Math.PI) / 180;
    const k = (4 / 3) * Math.tan((t2 - t1) / 4);
    const p0 = [cx + rx * Math.cos(t1), cy + ry * Math.sin(t1)];
    const p3 = [cx + rx * Math.cos(t2), cy + ry * Math.sin(t2)];
    const c1 = [p0[0] - k * rx * Math.sin(t1), p0[1] + k * ry * Math.cos(t1)];
    const c2 = [p3[0] + k * rx * Math.sin(t2), p3[1] - k * ry * Math.cos(t2)];
    out += `C${[c1, c2, p3].map(P).join(' ')}`;
  }
  return out;
}
const arc = (cx, cy, rx, ry, a0, a1) => `M${P(pt(cx, cy, rx, ry, a0))}${arcC(cx, cy, rx, ry, a0, a1)}`;

// Bulan sabit: lengkok luar (pusat 50,50 j38) + lengkok dalam melalui kedua-dua hujung
function crescent() {
  const outer = arc(50, 50, 38, 38, -60, -300);
  const [tx, ty] = pt(50, 50, 38, 38, 60);
  const cx = 82;
  const r = Math.hypot(tx - cx, ty - 50);
  const a = (Math.atan2(ty - 50, tx - cx) * 180) / Math.PI;
  return outer + arcC(cx, 50, r, r, a, 360 - a);
}

// Pangkah: tanda tambah diputar 45°
function cross() {
  const plus = [[38, 12], [62, 12], [62, 38], [88, 38], [88, 62], [62, 62], [62, 88], [38, 88], [38, 62], [12, 62], [12, 38], [38, 38]];
  const c = Math.SQRT1_2;
  return poly(plus.map(([x, y]) => {
    const dx = (x - 50) * 0.92, dy = (y - 50) * 0.92;
    return [50 + dx * c - dy * c, 50 + dx * c + dy * c];
  }));
}

// Lingkaran (spiral) dari tengah ke luar, 2.5 pusingan
function spiral() {
  const pts = [];
  for (let d = 0; d <= 900; d += 20) {
    const r = 3 + (35 * d) / 900;
    pts.push(pt(50, 50, r, r, -90 - d));
  }
  return `M${pts.map(P).join('L')}`;
}

// Bunga 5 kelopak, satu strok dari tengah
function flower() {
  let d = 'M50 50';
  for (let k = 0; k < 5; k++) {
    const th = -90 - k * 72;
    d += `C${P(pt(50, 50, 50, 50, th + 30))} ${P(pt(50, 50, 50, 50, th - 30))} 50 50`;
  }
  return d;
}

// Payung: kanopi + lekuk bawah, kemudian pemegang
const umbrella = `${arc(50, 52, 38, 38, 180, 360)}Q78.5 42 69 52Q59.5 42 50 52Q40.5 42 31 52Q21.5 42 12 52`;

/** [id, label, ...strok] */
const LIST = [
  ['pentagon', 'Pentagon', reg(5, 38, 50, 54)],
  ['heksagon', 'Heksagon', reg(6, 38)],
  ['oktagon', 'Oktagon', reg(8, 38, 50, 50, 22.5)],
  ['trapezium', 'Trapezium', 'M68 26L32 26L14 76L86 76Z'],
  ['selari', 'Segi empat selari', 'M86 26L38 26L14 76L62 76Z'],
  ['separuh', 'Separuh bulatan', `${arc(50, 66, 36, 36, 180, 360)}Z`],
  ['sukuan', 'Suku bulatan', `M20 20L20 80L80 80${arcC(20, 80, 60, 60, 0, -90)}`],
  ['cincin', 'Cincin', arc(50, 50, 38, 38, -90, -450), arc(50, 50, 20, 20, -90, -450)],
  ['terbalik', 'Segi tiga terbalik', 'M14 18L86 18L50 84Z'],
  ['segitigategak', 'Segi tiga tegak', 'M20 16L20 82L84 82Z'],
  ['layang', 'Layang-layang', 'M50 10L22 40L50 90L78 40Z'],
  ['bintang4', 'Bintang empat', star(4, 40, 14)],
  ['bintang6', 'Bintang enam', star(6, 40, 22)],
  ['bintang8', 'Bintang lapan', star(8, 40, 24)],
  ['sabit', 'Bulan sabit', crescent()],
  ['panah', 'Anak panah', 'M12 40L56 40L56 24L88 50L56 76L56 60L12 60Z'],
  ['panahatas', 'Panah ke atas', 'M50 12L24 44L40 44L40 88L60 88L60 44L76 44Z'],
  ['tambah', 'Tambah', 'M38 12L38 38L12 38L12 62L38 62L38 88L62 88L62 62L88 62L88 38L62 38L62 12Z'],
  ['pangkah', 'Pangkah', cross()],
  ['awan', 'Awan', 'M24 72C10 72 10 52 24 52C22 36 42 30 50 40C56 26 80 30 76 48C92 48 92 72 76 72Z'],
  ['titisan', 'Titisan air', 'M50 12C42 26 22 46 22 62C22 78 35 88 50 88C65 88 78 78 78 62C78 46 58 26 50 12Z'],
  ['daun', 'Daun', 'M84 16C46 16 18 40 18 82C58 82 84 58 84 16Z', 'M18 82L66 34'],
  ['lingkaran', 'Lingkaran', spiral()],
  ['telur', 'Telur', 'M50 12C30 12 18 44 18 62C18 78 32 88 50 88C68 88 82 78 82 62C82 44 70 12 50 12Z'],
  ['rumah', 'Rumah', 'M50 12L14 46L14 88L86 88L86 46Z'],
  ['kilat', 'Kilat', 'M60 8L24 54L48 54L38 92L78 42L54 42Z'],
  ['aiskrim', 'Aiskrim', `${arc(50, 44, 28, 28, 180, 360)}L50 92Z`],
  ['loceng', 'Loceng', 'M50 12C30 12 26 30 26 46C26 62 20 70 12 76L88 76C80 70 74 62 74 46C74 30 70 12 50 12Z', [50, 86]],
  ['perisai', 'Perisai', 'M50 10L16 22C16 56 28 76 50 90C72 76 84 56 84 22Z'],
  ['mahkota', 'Mahkota', 'M50 22L32 50L14 30L14 80L86 80L86 30L68 50Z'],
  ['ikan', 'Ikan', 'M70 50C58 30 30 28 12 50C30 72 58 70 70 50L88 32L88 68Z'],
  ['bunga', 'Bunga', flower()],
  ['cawan', 'Cawan', 'M18 24L26 82L66 82L74 24Z', 'M73 36C92 36 92 64 70 64'],
  ['payung', 'Payung', umbrella, 'M50 52L50 80C50 90 36 90 36 80'],
  ['pokok', 'Pokok', 'M50 8L28 36L40 36L20 62L44 62L44 88L56 88L56 62L80 62L60 36L72 36Z'],
  ['epal', 'Epal', 'M50 30C40 22 18 22 18 48C18 70 34 88 50 82C66 88 82 70 82 48C82 22 60 22 50 30Z', 'M50 30C50 22 54 16 60 12'],
  ['pir', 'Pir', 'M50 12C40 12 40 28 38 38C34 52 20 60 20 72C20 84 34 90 50 90C66 90 80 84 80 72C80 60 66 52 62 38C60 28 60 12 50 12Z'],
  ['bendera', 'Bendera', 'M24 10L24 90', 'M24 14L80 14L66 32L80 50L24 50'],
  ['tangga', 'Tangga', 'M12 86L12 68L32 68L32 50L52 50L52 32L72 32L72 14L88 14'],
  ['gunung', 'Gunung', 'M34 30L8 82L92 82L66 34L50 56Z'],
  ['pelangi', 'Pelangi', arc(50, 80, 40, 40, 180, 360), arc(50, 80, 29, 29, 180, 360), arc(50, 80, 18, 18, 180, 360)],
  ['belon', 'Belon', arc(50, 40, 28, 32, -90, -450), 'M50 72C44 80 56 84 50 92'],
  ['hadiah', 'Hadiah', 'M16 36L16 86L84 86L84 36Z', 'M50 36L50 86', 'M50 36C38 16 22 30 50 36C78 30 62 16 50 36'],
  ['kubah', 'Kubah', 'M50 26C30 26 14 44 14 70L14 82L86 82L86 70C86 44 70 26 50 26Z', 'M50 26L50 10'],
  ['ketupat', 'Ketupat', 'M50 10L14 50L50 90L86 50Z', 'M32 30L68 70', 'M68 30L32 70'],
  ['sampul', 'Sampul surat', 'M12 24L12 76L88 76L88 24Z', 'M12 24L50 54L88 24'],
  ['jampasir', 'Jam pasir', 'M22 12L78 12L50 50L78 88L22 88L50 50Z'],
  ['pintu', 'Pintu gerbang', 'M50 16C36 16 24 28 24 44L24 90L76 90L76 44C76 28 64 16 50 16Z'],
  ['tingkap', 'Tingkap', 'M16 16L16 84L84 84L84 16Z', 'M50 16L50 84', 'M16 50L84 50'],
  ['perahu', 'Perahu', 'M10 58L26 82L74 82L90 58Z', 'M50 58L50 12L80 50L50 50'],
];

/** Untuk modules.js: { id, label, kind, d } — d = semua strok digabung untuk ikon */
export const EXTRA_SHAPES = LIST.map(([id, label, ...strokes]) => ({
  id, label, kind: 'path',
  d: strokes.filter((s) => typeof s === 'string').join(''),
}));

/** Untuk build-glyphs: { id: [strok...] } (strok = laluan 'd' atau [x, y] titik) */
export const EXTRA_STROKES = Object.fromEntries(LIST.map(([id, , ...strokes]) => [id, strokes]));
