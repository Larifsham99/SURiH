/**
 * 193 garisan tambahan untuk modul Garisan (jumlah 200 bersama 7 asal).
 * Bertema kehidupan kanak-kanak: rumah, sekolah, taman, alam, haiwan, kenderaan, makanan.
 * Satu sumber untuk ikon jubin (modules.js) dan data strok (tools/build-glyphs.mjs → garisan.json).
 * Kotak 100×100, y ke bawah. Strok bergerak kiri → kanan / atas → bawah.
 */
const r1 = (v) => Math.round(v * 10) / 10;
const P = ([x, y]) => `${r1(x)} ${r1(y)}`;
const TAU = 2 * Math.PI;
const lerp = (a, b, t) => a + (b - a) * t;

/** Garis lurus melalui titik-titik */
const ln = (...pts) => `M${pts.map(P).join('L')}`;

/** Lengkung licin (Catmull-Rom → Bezier kubik) melalui titik-titik */
function smooth(pts) {
  let d = `M${P(pts[0])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${P(c1)} ${P(c2)} ${P(p2)}`;
  }
  return d;
}
const fn = (f, n) => smooth(Array.from({ length: n + 1 }, (_, i) => f(i / n)));

// ---------------------------------------------------------------- PEMBINA
/** Gelombang mendatar: k kitaran, amplitud A */
const wave = (k, A, y = 50, x0 = 12, x1 = 88) =>
  fn((t) => [lerp(x0, x1, t), y - A * Math.sin(TAU * k * t)], Math.max(8, Math.round(k * 12)));
/** Gelombang menegak (atas → bawah) */
const vwave = (k, A, x = 50, y0 = 12, y1 = 88) =>
  fn((t) => [x + A * Math.sin(TAU * k * t), lerp(y0, y1, t)], Math.max(8, Math.round(k * 12)));
/** Gelombang serong dari (x0,y0) ke (x1,y1) */
function dwave(k, A, x0, y0, x1, y1) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const nx = -(y1 - y0) / len;
  const ny = (x1 - x0) / len;
  return fn((t) => {
    const s = A * Math.sin(TAU * k * t);
    return [lerp(x0, x1, t) + nx * s, lerp(y0, y1, t) + ny * s];
  }, Math.max(8, Math.round(k * 12)));
}
/** Zigzag mendatar: k puncak */
const zig = (k, A, y = 50, x0 = 12, x1 = 88) =>
  ln(...Array.from({ length: 2 * k + 1 }, (_, i) => [lerp(x0, x1, i / (2 * k)), y + (i % 2 ? -A : A)]));
/** Zigzag menegak */
const vzig = (k, A, x = 50, y0 = 12, y1 = 88) =>
  ln(...Array.from({ length: 2 * k + 1 }, (_, i) => [x + (i % 2 ? A : -A), lerp(y0, y1, i / (2 * k))]));
/** Gigi gergaji: naik serong, turun tegak */
function saw(k, A, y = 50, x0 = 12, x1 = 88) {
  const pts = [[x0, y + A]];
  for (let i = 1; i <= k; i++) {
    const x = lerp(x0, x1, i / k);
    pts.push([x, y - A], [x, y + A]);
  }
  return ln(...pts);
}
/** Petak (gelombang segi empat) */
function square(k, A, y = 50, x0 = 12, x1 = 88) {
  const w = (x1 - x0) / (2 * k);
  const pts = [[x0, y + A]];
  for (let i = 0; i < k; i++) {
    const x = x0 + 2 * i * w;
    pts.push([x, y - A], [x + w, y - A], [x + w, y + A], [x + 2 * w, y + A]);
  }
  return ln(...pts);
}
/** Tangga naik dari kiri bawah ke kanan atas */
function stairs(k, x0 = 14, y0 = 86, x1 = 86, y1 = 14) {
  const pts = [[x0, y0]];
  for (let i = 1; i <= k; i++) {
    const y = lerp(y0, y1, i / k);
    const xPrev = lerp(x0, x1, (i - 1) / k);
    pts.push([xPrev, y], [lerp(x0, x1, i / k), y]);
  }
  return ln(...pts);
}
/** Bonggol (lompat): k lengkung naik setinggi h di atas garis y; h < 0 = lengkung turun */
function bumps(k, h, y = 64, x0 = 12, x1 = 88) {
  let d = `M${P([x0, y])}`;
  for (let i = 0; i < k; i++) {
    const a = lerp(x0, x1, i / k);
    const b = lerp(x0, x1, (i + 1) / k);
    d += `Q${P([(a + b) / 2, y - 2 * h])} ${P([b, y])}`;
  }
  return d;
}
/** Bonggol mengecil (bola melantun) */
function bounce(k, h, y = 84, x0 = 12, x1 = 88) {
  let d = `M${P([x0, y - 2 * h])}`;
  let a = x0;
  const total = Array.from({ length: k }, (_, i) => 0.7 ** i).reduce((s, v) => s + v, 0) + 0.5;
  let x = lerp(x0, x1, 0.5 / total);
  d += `Q${P([x0 + (x - x0) * 0.6, y - 2 * h])} ${P([x, y])}`;
  for (let i = 0; i < k; i++) {
    a = x;
    x = a + ((x1 - x0) * 0.7 ** i) / total;
    d += `Q${P([(a + x) / 2, y - 2 * h * 0.7 ** (i + 1) * 1.4])} ${P([x, y])}`;
  }
  return d;
}
/** Gegelung bersambung (seperti tulisan sambung): k gelung, jejari b */
function loops(k, b, y = 56, x0 = 14, x1 = 86) {
  const c = (x1 - x0) / (TAU * k);
  return fn((t) => {
    const s = TAU * k * t;
    return [x0 + c * s + b * Math.sin(s) * 0.8, y + b * Math.cos(s) - b];
  }, k * 14);
}
/** Gegelung menegak (atas → bawah) */
function vloops(k, b, x = 50, y0 = 14, y1 = 86) {
  const c = (y1 - y0) / (TAU * k);
  return fn((t) => {
    const s = TAU * k * t;
    return [x - b * Math.cos(s) + b, y0 + c * s + b * Math.sin(s) * 0.8];
  }, k * 14);
}
/** Lingkaran (pilin) ke dalam, mula di atas, ikut arah jam */
const spiral = (turns, R, cx = 50, cy = 50, r0 = 4) =>
  fn((t) => {
    const a = -Math.PI / 2 + TAU * turns * t;
    const r = lerp(R, r0, t);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }, Math.round(turns * 16));
/** Lengkung ∩ (kiri → kanan) */
const arcUp = (cx, cy, rx, ry) => fn((t) => [cx - rx * Math.cos(Math.PI * t), cy - ry * Math.sin(Math.PI * t)], 12);
/** Lengkung ∪ (kiri → kanan) */
const arcDown = (cx, cy, rx, ry) => fn((t) => [cx - rx * Math.cos(Math.PI * t), cy + ry * Math.sin(Math.PI * t)], 12);
/** Lengkung C (buka ke kanan), atas → bawah */
const arcC = (cx, cy, rx, ry) => fn((t) => [cx - rx * Math.sin(Math.PI * t), cy - ry * Math.cos(Math.PI * t)], 12);
/** Lengkung terbalik (buka ke kiri), atas → bawah */
const arcR = (cx, cy, rx, ry) => fn((t) => [cx + rx * Math.sin(Math.PI * t), cy - ry * Math.cos(Math.PI * t)], 12);
/** Tali kendur */
const sag = (x0, x1, y, dip) => `M${P([x0, y])}Q${P([(x0 + x1) / 2, y + 2 * dip])} ${P([x1, y])}`;
/** Beberapa garis mendatar selari */
const rows = (n, y0 = 24, y1 = 76, x0 = 14, x1 = 86) =>
  Array.from({ length: n }, (_, i) => ln([x0, lerp(y0, y1, n > 1 ? i / (n - 1) : 0.5)], [x1, lerp(y0, y1, n > 1 ? i / (n - 1) : 0.5)]));
/** Beberapa garis menegak selari */
const cols = (n, x0 = 24, x1 = 76, y0 = 14, y1 = 86) =>
  Array.from({ length: n }, (_, i) => ln([lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5), y0], [lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5), y1]));
/** Garis serong pendek berulang (hujan, krayon) */
const slants = (n, len, dx, x0 = 22, x1 = 78, y0 = 20, y1 = 60) =>
  Array.from({ length: n }, (_, i) => {
    const x = lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5);
    const y = lerp(y0, y1, (i % 2) * 0.5 + (n > 1 ? 0 : 0.25));
    return ln([x, y], [x + dx, y + len]);
  });
/** Gelombang bertingkat */
const waveRows = (n, k, A, y0 = 28, y1 = 72) =>
  Array.from({ length: n }, (_, i) => wave(k, A, lerp(y0, y1, n > 1 ? i / (n - 1) : 0.5)));
/** Sinar dari pusat */
const rays = (n, cx, cy, r0, r1, a0 = 180, a1 = 360) =>
  Array.from({ length: n }, (_, i) => {
    const a = (lerp(a0, a1, n > 1 ? i / (n - 1) : 0.5) * Math.PI) / 180;
    return ln([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)], [cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]);
  });
/** Sengkang pendek menegak (lintasan, titisan) */
const dashes = (n, len, y = 40, x0 = 20, x1 = 80) =>
  Array.from({ length: n }, (_, i) => ln([lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5), y], [lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5), y + len]));

// ---------------------------------------------------------------- SENARAI
// [id, label, kumpulan, ...strok]
const LIST = [
  // ===== ASAS (18 + 7 asal = 25)
  ['serongkiri', 'Serong kiri', 'asas', ln([78, 22], [22, 78])],
  ['mendatar2', 'Dua mendatar', 'asas', ...rows(2, 34, 66)],
  ['menegak2', 'Dua menegak', 'asas', ...cols(2, 34, 66)],
  ['lengkungbawah', 'Lengkung bawah', 'asas', arcDown(50, 30, 36, 42)],
  ['lengkungkiri', 'Lengkung kiri', 'asas', arcC(66, 50, 40, 36)],
  ['lengkungkanan', 'Lengkung kanan', 'asas', arcR(34, 50, 40, 36)],
  ['zigzagtegak', 'Zigzag menegak', 'asas', vzig(3, 18)],
  ['gelombangtegak', 'Gelombang menegak', 'asas', vwave(2, 18)],
  ['gelombangkecil', 'Gelombang kecil', 'asas', wave(4, 8)],
  ['zigzagkecil', 'Zigzag kecil', 'asas', zig(4, 8)],
  ['gegelung', 'Gegelung', 'asas', loops(4, 14)],
  ['pilin', 'Pilin', 'asas', spiral(2, 36)],
  ['bucu', 'Bucu', 'asas', ln([24, 16], [24, 80], [84, 80])],
  ['bucuatas', 'Bucu atas', 'asas', ln([16, 24], [76, 24], [76, 84])],
  ['gergaji', 'Gigi gergaji', 'asas', saw(3, 16)],
  ['petak', 'Petak-petak', 'asas', square(2, 16)],
  ['tangganaik', 'Tangga naik', 'asas', stairs(4)],
  ['tanggaturun', 'Tangga turun', 'asas', ln([14, 14], [32, 14], [32, 32], [50, 32], [50, 50], [68, 50], [68, 68], [86, 68], [86, 86])],

  // ===== RUMAH (25)
  ['jemuran', 'Tali jemuran', 'rumah', sag(10, 90, 30, 18), ...dashes(3, 14, 44, 30, 70)],
  ['langsir', 'Langsir tingkap', 'rumah', vwave(3, 6, 34), vwave(3, 6, 66)],
  ['wapteh', 'Wap teh panas', 'rumah', vwave(1, 6, 32, 20, 70), vwave(1, 6, 50, 14, 64), vwave(1, 6, 68, 20, 70)],
  ['tanggarumah', 'Tangga rumah', 'rumah', stairs(5, 12, 88, 88, 12)],
  ['bumbung', 'Bumbung rumah', 'rumah', ln([10, 70], [50, 22], [90, 70])],
  ['pagarrumah', 'Pagar rumah', 'rumah', square(3, 14, 56)],
  ['rakbuku', 'Rak buku', 'rumah', ...rows(3, 22, 78)],
  ['kipas', 'Kipas berpusing', 'rumah', spiral(2, 34)],
  ['wayar', 'Wayar telefon', 'rumah', loops(4, 15, 54)],
  ['benang', 'Gulung benang', 'rumah', loops(3, 18, 62)],
  ['paip', 'Air paip menitis', 'rumah', ln([50, 14], [50, 30]), ln([50, 44], [50, 60]), ln([50, 74], [50, 90])],
  ['selimut', 'Selimut berlipat', 'rumah', zig(2, 22)],
  ['bantal', 'Bantal gebu', 'rumah', bumps(3, 14, 66)],
  ['penyangkut', 'Penyangkut baju', 'rumah', `${arcR(50, 22, 10, 10)}`, ln([50, 32], [14, 72], [86, 72], [50, 32])],
  ['talikasut', 'Tali kasut', 'rumah', zig(3, 17)],
  ['tikar', 'Tikar anyaman', 'rumah', zig(4, 10, 30), zig(4, 10, 70)],
  ['jarumjam', 'Jarum jam', 'rumah', ln([50, 14], [50, 56], [82, 56])],
  ['jubin', 'Lantai jubin', 'rumah', ...rows(2, 38, 62, 12, 88), ...cols(2, 38, 62, 12, 88)],
  ['asapperiuk', 'Asap periuk', 'rumah', vwave(2, 10, 50, 12, 80)],
  ['almari', 'Pintu almari', 'rumah', ...cols(2, 30, 70)],
  ['nako', 'Tingkap nako', 'rumah', ...rows(4, 20, 80, 20, 80)],
  ['lampu', 'Lampu siling', 'rumah', ln([50, 8], [50, 44]), arcDown(50, 52, 22, 22)],
  ['tangkaicawan', 'Tangkai cawan', 'rumah', arcR(40, 50, 34, 30)],
  ['kabelcas', 'Kabel cas', 'rumah', wave(2, 14, 50, 10, 90)],
  ['buihsabun', 'Buih sabun', 'rumah', vloops(3, 16, 40)],

  // ===== SEKOLAH (25)
  ['jalansekolah', 'Jalan ke sekolah', 'sekolah', vwave(1.5, 22)],
  ['bukulatihan', 'Garis buku latihan', 'sekolah', ...rows(4, 20, 80)],
  ['pembaris', 'Pembaris', 'sekolah', ln([10, 40], [90, 40]), ...dashes(5, 14, 40, 18, 82)],
  ['matapensel', 'Mata pensel', 'sekolah', ln([20, 20], [50, 84], [80, 20])],
  ['tandabetul', 'Tanda betul', 'sekolah', ln([16, 50], [40, 78], [86, 20])],
  ['tambah', 'Tanda tambah', 'sekolah', ln([50, 14], [50, 86]), ln([14, 50], [86, 50])],
  ['papanhitam', 'Lap papan hitam', 'sekolah', zig(2, 26)],
  ['kapur', 'Contengan kapur', 'sekolah', loops(3, 16, 60)],
  ['talibeg', 'Tali beg', 'sekolah', arcDown(50, 22, 30, 56)],
  ['bassekolah', 'Laluan bas sekolah', 'sekolah', ln([12, 20], [70, 20], [70, 50], [30, 50], [30, 80], [88, 80])],
  ['loceng', 'Bunyi loceng', 'sekolah', arcR(30, 50, 8, 12), arcR(30, 50, 22, 26), arcR(30, 50, 36, 40)],
  ['bendera', 'Bendera berkibar', 'sekolah', ln([20, 10], [20, 90]), wave(1, 8, 26, 20, 86)],
  ['tanggasekolah', 'Tangga sekolah', 'sekolah', stairs(3)],
  ['lompatgetah', 'Lompat getah', 'sekolah', zig(2, 30)],
  ['barisan', 'Barisan murid', 'sekolah', bumps(6, 7, 62)],
  ['potongkertas', 'Potong kertas', 'sekolah', zig(4, 10, 50)],
  ['klipkertas', 'Klip kertas', 'sekolah', 'M66 22L66 76Q66 90 50 90Q34 90 34 76L34 26Q34 12 43 12Q52 12 52 26L52 70'],
  ['pemadam', 'Gosok pemadam', 'sekolah', vzig(2, 22)],
  ['garisbawah', 'Garis bawah', 'sekolah', ln([12, 40], [88, 40]), wave(3, 6, 66)],
  ['tulisansambung', 'Tulisan sambung', 'sekolah', loops(4, 14, 58)],
  ['lukispelangi', 'Lukis pelangi', 'sekolah', arcUp(50, 80, 40, 40), arcUp(50, 80, 26, 26), arcUp(50, 80, 12, 12)],
  ['krayon', 'Krayon berwarna', 'sekolah', ...slants(3, 50, 20, 22, 62, 20, 20)],
  ['zip', 'Zip kotak pensel', 'sekolah', ln([10, 40], [90, 40]), zig(4, 6, 60)],
  ['kipaskertas', 'Lipat kipas kertas', 'sekolah', vzig(3, 16)],
  ['bulatkanjawapan', 'Bulatkan jawapan', 'sekolah', spiral(1, 34, 50, 50, 30)],

  // ===== TAMAN (25)
  ['gelongsor', 'Gelongsor', 'taman', 'M12 14L60 70Q70 82 88 82'],
  ['buaian', 'Buaian', 'taman', ln([30, 10], [30, 60]), ln([70, 10], [70, 60]), arcDown(50, 60, 20, 16)],
  ['jongkang', 'Jongkang-jongket', 'taman', ln([10, 70], [90, 30]), ln([36, 84], [50, 50], [64, 84])],
  ['lompattali', 'Lompat tali', 'taman', arcUp(50, 84, 38, 66)],
  ['bolamelantun', 'Bola melantun', 'taman', bounce(3, 34)],
  ['layanglayang', 'Tali layang-layang', 'taman', dwave(3, 6, 14, 86, 86, 14)],
  ['kejar', 'Main kejar-kejar', 'taman', loops(3, 20, 66)],
  ['tengteng', 'Main teng-teng', 'taman', bumps(4, 18, 70)],
  ['basikal', 'Kayuh basikal', 'taman', ln([8, 60], [92, 60])],
  ['tanggamonyet', 'Tangga monyet', 'taman', ...cols(2, 30, 70), ...rows(3, 30, 70, 30, 70)],
  ['pusing', 'Pusing-pusing', 'taman', spiral(2, 38)],
  ['berliku', 'Laluan berliku', 'taman', ln([12, 18], [88, 18], [88, 42], [12, 42], [12, 66], [88, 66], [88, 88])],
  ['belonterbang', 'Belon terbang', 'taman', vwave(2.5, 10, 50, 10, 90)],
  ['istanapasir', 'Istana pasir', 'taman', square(2, 12, 60)],
  ['batuloncat', 'Batu loncatan', 'taman', bumps(5, 10, 66)],
  ['jambatankayu', 'Jambatan kayu', 'taman', ln([8, 70], [92, 70]), arcUp(50, 70, 34, 30)],
  ['taligayut', 'Tali gayut', 'taman', ln([50, 8], [50, 60]), spiral(1, 14, 50, 74, 6)],
  ['gasing', 'Gasing berpusing', 'taman', spiral(1.5, 28)],
  ['wisel', 'Bunyi wisel', 'taman', loops(3, 17, 54)],
  ['treklari', 'Trek larian', 'taman', arcUp(50, 84, 38, 56), arcUp(50, 84, 24, 40)],
  ['terowongmain', 'Terowong mainan', 'taman', arcUp(50, 80, 36, 50)],
  ['bolagolek', 'Bola bergolek', 'taman', wave(2, 6, 70)],
  ['guli', 'Guli bergolek', 'taman', 'M10 20Q40 20 52 52Q64 84 90 84'],
  ['wau', 'Wau terbang', 'taman', dwave(1.5, 12, 14, 86, 86, 14)],
  ['hulahup', 'Gelung hula', 'taman', vloops(3, 18, 32)],

  // ===== ALAM (25)
  ['hujanrenyai', 'Hujan renyai', 'alam', ...slants(4, 22, -8, 26, 80, 18, 48)],
  ['hujanlebat', 'Hujan lebat', 'alam', ...slants(5, 40, -12, 20, 86, 14, 34)],
  ['rumput', 'Rumput hijau', 'alam', zig(3, 14, 66)],
  ['ombak', 'Ombak laut', 'alam', wave(3, 12)],
  ['ombakbesar', 'Ombak besar', 'alam', wave(1.5, 28)],
  ['matahariterbit', 'Matahari terbit', 'alam', ln([8, 76], [92, 76]), arcUp(50, 76, 24, 24)],
  ['sinar', 'Sinar matahari', 'alam', ...rays(5, 50, 84, 18, 42)],
  ['pelangi', 'Pelangi', 'alam', arcUp(50, 82, 40, 50), arcUp(50, 82, 26, 34)],
  ['bukit', 'Bukit-bukau', 'alam', bumps(3, 18, 76)],
  ['gunung', 'Gunung tinggi', 'alam', ln([8, 84], [32, 24], [50, 58], [70, 16], [92, 84])],
  ['kilat', 'Kilat', 'alam', ln([60, 8], [36, 44], [62, 50], [38, 92])],
  ['angin', 'Angin bertiup', 'alam', wave(1, 6, 28, 14, 80), wave(1, 6, 50, 20, 88), wave(1, 6, 72, 14, 80)],
  ['sungai', 'Sungai mengalir', 'alam', vwave(1.5, 26)],
  ['airterjun', 'Air terjun', 'alam', ...cols(3, 30, 70)],
  ['dahan', 'Dahan pokok', 'alam', ln([50, 90], [50, 14]), ln([50, 56], [22, 30]), ln([50, 42], [78, 20])],
  ['daungugur', 'Daun gugur', 'alam', vzig(3, 16, 50, 10, 90)],
  ['awan', 'Awan berarak', 'alam', bumps(4, 10, 56)],
  ['kerlip', 'Bintang berkelip', 'alam', ln([50, 14], [50, 86]), ln([18, 32], [82, 68]), ln([82, 32], [18, 68])],
  ['bulansabit', 'Bulan sabit', 'alam', arcC(64, 50, 40, 38)],
  ['embun', 'Titisan embun', 'alam', ...dashes(4, 14, 24), ...dashes(3, 14, 58, 30, 70)],
  ['riak', 'Riak kolam', 'alam', arcDown(50, 30, 12, 12), arcDown(50, 30, 26, 26), arcDown(50, 30, 40, 40)],
  ['pantai', 'Pasir pantai', 'alam', wave(2, 6, 60, 8, 92)],
  ['batusungai', 'Batu sungai', 'alam', bumps(6, 8, 70)],
  ['sawah', 'Batas sawah', 'alam', ...rows(3, 26, 74, 10, 90)],
  ['pusaranangin', 'Pusaran angin', 'alam', spiral(2.25, 40)],

  // ===== HAIWAN (25)
  ['ular', 'Ular menjalar', 'haiwan', wave(2, 16)],
  ['ularkecil', 'Ular kecil', 'haiwan', vwave(3, 10)],
  ['katak', 'Katak melompat', 'haiwan', bumps(3, 24, 82)],
  ['arnab', 'Arnab melompat', 'haiwan', bumps(5, 12, 72)],
  ['lebah', 'Lebah terbang', 'haiwan', loops(4, 14, 54)],
  ['ramarama', 'Rama-rama terbang', 'haiwan', loops(2, 22, 68)],
  ['siput', 'Rumah siput', 'haiwan', spiral(2, 36, 50, 56)],
  ['ekormimi', 'Ekor Mimi', 'haiwan', 'M20 86Q20 50 50 50Q80 50 80 14'],
  ['cacing', 'Cacing tanah', 'haiwan', wave(3, 8, 60, 20, 80)],
  ['semut', 'Semut berbaris', 'haiwan', bumps(8, 5, 60)],
  ['ikan', 'Ikan berenang', 'haiwan', wave(1.5, 10, 50)],
  ['burung', 'Burung terbang', 'haiwan', `${arcUp(32, 56, 18, 18).slice(0)}${arcUp(68, 56, 18, 18).replace(/^M[^C]+/, '')}`],
  ['kawanburung', 'Kawan burung', 'haiwan', `${arcUp(26, 34, 10, 10)}${arcUp(46, 34, 10, 10).replace(/^M[^C]+/, '')}`, `${arcUp(54, 70, 10, 10)}${arcUp(74, 70, 10, 10).replace(/^M[^C]+/, '')}`],
  ['ekormonyet', 'Ekor monyet', 'haiwan', ln([14, 20], [50, 20]), spiral(1.25, 26, 60, 46, 8)],
  ['jejakayam', 'Jejak ayam', 'haiwan', ln([50, 86], [50, 30]), ln([50, 50], [24, 20]), ln([50, 50], [76, 20])],
  ['labahlabah', 'Benang labah-labah', 'haiwan', ln([50, 8], [50, 64]), spiral(1, 16, 50, 76, 4)],
  ['itik', 'Itik berenang', 'haiwan', bumps(3, 8, 60)],
  ['buaya', 'Gigi buaya', 'haiwan', zig(3, 16)],
  ['landak', 'Duri landak', 'haiwan', zig(3, 12, 60)],
  ['belalang', 'Belalang melompat', 'haiwan', bumps(2, 30, 84)],
  ['kurakura', 'Kura-kura berjalan', 'haiwan', bumps(7, 5, 70)],
  ['kambing', 'Kambing ke padang', 'haiwan', 'M12 30Q30 10 44 34Q58 58 70 50Q82 42 88 80'],
  ['tanduklembu', 'Tanduk lembu', 'haiwan', arcC(40, 50, 26, 30), arcR(60, 50, 26, 30)],
  ['zirafah', 'Leher zirafah', 'haiwan', 'M40 90L40 30Q40 12 58 12L76 12'],
  ['ulatbulu', 'Ulat bulu', 'haiwan', bumps(9, 4, 56)],

  // ===== KENDERAAN (25)
  ['jalanraya', 'Jalan raya', 'kenderaan', ...rows(2, 32, 68, 8, 92)],
  ['jalanberliku', 'Jalan berliku', 'kenderaan', vwave(1, 28)],
  ['landasan', 'Landasan kereta api', 'kenderaan', ...rows(2, 38, 62, 8, 92), ...dashes(5, 36, 32, 16, 84)],
  ['berlepas', 'Kapal terbang berlepas', 'kenderaan', 'M10 82L46 82Q70 82 90 18'],
  ['mendarat', 'Kapal terbang mendarat', 'kenderaan', 'M10 18Q30 82 54 82L90 82'],
  ['keretabukit', 'Kereta naik bukit', 'kenderaan', bumps(2, 22, 76)],
  ['botlaju', 'Bot laju', 'kenderaan', wave(5, 6)],
  ['ombakbot', 'Ombak kapal', 'kenderaan', zig(3, 10, 60)],
  ['roda', 'Roda berpusing', 'kenderaan', spiral(1.75, 32)],
  ['helikopter', 'Kipas helikopter', 'kenderaan', ln([12, 30], [88, 30]), ln([50, 30], [50, 82])],
  ['roket', 'Roket ke angkasa', 'kenderaan', ln([50, 10], [50, 56]), vwave(1.5, 8, 50, 62, 92)],
  ['basikalkedai', 'Basikal ke kedai', 'kenderaan', wave(1, 18)],
  ['lampuisyarat', 'Tiang lampu isyarat', 'kenderaan', ln([50, 10], [50, 90]), ln([30, 90], [70, 90])],
  ['zebra', 'Lintasan zebra', 'kenderaan', ...dashes(5, 40, 30)],
  ['jambatan', 'Jambatan', 'kenderaan', arcUp(50, 76, 42, 46), ln([8, 76], [92, 76])],
  ['terowong', 'Terowong', 'kenderaan', arcUp(50, 86, 36, 64)],
  ['bulatanjalan', 'Bulatan jalan', 'kenderaan', spiral(1.25, 36, 50, 50, 16)],
  ['litar', 'Litar lumba', 'kenderaan', loops(2, 24, 72)],
  ['asapekzos', 'Asap ekzos', 'kenderaan', loops(2, 16, 50, 40, 90)],
  ['kapalselam', 'Kapal selam', 'kenderaan', 'M8 20L40 20Q60 20 66 50Q72 80 90 84'],
  ['eskalator', 'Eskalator', 'kenderaan', ln([10, 84], [28, 84], [72, 20], [90, 20])],
  ['lif', 'Lif naik turun', 'kenderaan', ...cols(2, 36, 64, 10, 90)],
  ['jejaktayar', 'Jejak tayar', 'kenderaan', zig(4, 6, 36), zig(4, 6, 64)],
  ['keretakabel', 'Kereta kabel', 'kenderaan', sag(8, 92, 24, 14), ln([50, 38], [50, 70])],
  ['belonudara', 'Belon udara panas', 'kenderaan', vwave(2, 14, 50, 88, 12)],

  // ===== MAKANAN (25)
  ['mi', 'Mi goreng', 'makanan', ...waveRows(3, 3, 5, 22, 78)],
  ['spageti', 'Spageti', 'makanan', ...waveRows(2, 4, 8, 30, 70)],
  ['roticanai', 'Roti canai', 'makanan', spiral(1.75, 36)],
  ['kuihlapis', 'Kuih lapis', 'makanan', ...rows(5, 16, 84)],
  ['aiskrimcair', 'Aiskrim cair', 'makanan', bumps(3, -12, 40)],
  ['coklatcair', 'Coklat cair', 'makanan', vwave(2, 12, 50, 10, 90)],
  ['biskut', 'Tepi biskut', 'makanan', zig(4, 7)],
  ['sostomato', 'Sos tomato', 'makanan', loops(3, 16, 56)],
  ['sate', 'Cucuk sate', 'makanan', ln([14, 86], [86, 14])],
  ['krimkek', 'Krim kek', 'makanan', bumps(4, 12, 62)],
  ['airsirap', 'Tuang air sirap', 'makanan', 'M14 14Q70 14 70 88'],
  ['straw', 'Straw minuman', 'makanan', ln([30, 90], [30, 40], [70, 12])],
  ['jeli', 'Jeli bergoyang', 'makanan', wave(4, 4, 50)],
  ['pisang', 'Pisang', 'makanan', arcDown(50, 30, 36, 40)],
  ['tembikai', 'Tembikai', 'makanan', arcDown(50, 34, 40, 44), ln([10, 34], [90, 34])],
  ['daunpisang', 'Lipat daun pisang', 'makanan', vzig(2, 28)],
  ['ketupat', 'Anyaman ketupat', 'makanan', ln([20, 20], [80, 80]), ln([80, 20], [20, 80]), ln([50, 10], [50, 90])],
  ['kerepek', 'Kerepek beralun', 'makanan', wave(6, 6)],
  ['senduk', 'Senduk', 'makanan', ln([80, 10], [52, 50]), arcDown(36, 56, 18, 22)],
  ['madu', 'Madu menitis', 'makanan', vwave(1.5, 6, 50, 10, 70), ln([50, 80], [50, 90])],
  ['rotijala', 'Roti jala', 'makanan', loops(4, 14, 38), loops(4, 14, 82)],
  ['bertih', 'Bertih jagung', 'makanan', bumps(5, 8, 50), bumps(4, 8, 76, 22, 78)],
  ['cili', 'Cili merah', 'makanan', 'M30 12Q30 30 40 50Q50 70 70 88'],
  ['lolipop', 'Lolipop', 'makanan', spiral(1.25, 26, 50, 36), ln([50, 62], [50, 92])],
  ['tehtarik', 'Teh tarik', 'makanan', ln([40, 10], [50, 90]), ln([60, 10], [50, 90])],
];

export const LINE_GROUPS = [
  { id: 'asas', label: 'Asas' },
  { id: 'rumah', label: 'Rumah' },
  { id: 'sekolah', label: 'Sekolah' },
  { id: 'taman', label: 'Taman' },
  { id: 'alam', label: 'Alam' },
  { id: 'haiwan', label: 'Haiwan' },
  { id: 'kenderaan', label: 'Kenderaan' },
  { id: 'makanan', label: 'Makanan' },
];

/** Untuk modules.js: { id, label, kind, group, d } — d = semua strok digabung untuk ikon */
export const EXTRA_LINES = LIST.map(([id, label, group, ...strokes]) => ({
  id, label, kind: 'path', group, d: strokes.join(''),
}));

/** Untuk tools/build-glyphs.mjs: { id: [strok, …] } */
export const EXTRA_LINE_STROKES = Object.fromEntries(LIST.map(([id, , , ...strokes]) => [id, strokes]));
