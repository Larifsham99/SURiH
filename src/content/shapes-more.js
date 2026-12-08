/**
 * 142 bentuk tambahan (jumlah 200 bersama 58 sedia ada) untuk modul Bentuk.
 * Bertema kehidupan kanak-kanak, 8 tab × 25: asas, rumah, sekolah, taman, alam, haiwan, kenderaan, makanan.
 * Satu sumber untuk ikon jubin (modules.js) dan data strok (tools/build-glyphs.mjs → bentuk.json).
 * Kotak 100×100, y ke bawah.
 */
const r1 = (v) => Math.round(v * 10) / 10;
const P = ([x, y]) => `${r1(x)} ${r1(y)}`;
const K = 0.5523;

/** Elips tertutup, mula di atas, ikut arah jam */
const ell = (cx, cy, rx, ry) => {
  const kx = rx * K;
  const ky = ry * K;
  return `M${P([cx, cy - ry])}`
    + `C${P([cx + kx, cy - ry])} ${P([cx + rx, cy - ky])} ${P([cx + rx, cy])}`
    + `C${P([cx + rx, cy + ky])} ${P([cx + kx, cy + ry])} ${P([cx, cy + ry])}`
    + `C${P([cx - kx, cy + ry])} ${P([cx - rx, cy + ky])} ${P([cx - rx, cy])}`
    + `C${P([cx - rx, cy - ky])} ${P([cx - kx, cy - ry])} ${P([cx, cy - ry])}Z`;
};
const circ = (cx, cy, r) => ell(cx, cy, r, r);
/** Garis terbuka */
const ln = (...pts) => `M${pts.map(P).join('L')}`;
/** Poligon tertutup */
const poly = (pts) => `${ln(...pts)}Z`;
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
/** Segi empat bucu bulat */
const rrect = (x, y, w, h, r) =>
  `M${P([x + r, y])}L${P([x + w - r, y])}Q${P([x + w, y])} ${P([x + w, y + r])}`
  + `L${P([x + w, y + h - r])}Q${P([x + w, y + h])} ${P([x + w - r, y + h])}`
  + `L${P([x + r, y + h])}Q${P([x, y + h])} ${P([x, y + h - r])}`
  + `L${P([x, y + r])}Q${P([x, y])} ${P([x + r, y])}Z`;
const pt = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
/** Bintang n bucu */
const star = (n, R, r, cx = 50, cy = 50) =>
  poly(Array.from({ length: 2 * n }, (_, k) => pt(cx, cy, k % 2 ? r : R, -90 + (180 * k) / n)));
/** Kelopak bunga: n kelopak keluar dari pusat */
function petals(n, R, cx = 50, cy = 50) {
  let d = `M${P([cx, cy])}`;
  const w = 270 / n;
  for (let k = 0; k < n; k++) {
    const th = -90 + (360 * k) / n;
    d += `C${P(pt(cx, cy, R, th - w))} ${P(pt(cx, cy, R, th + w))} ${P([cx, cy])}`;
  }
  return d;
}
/** Pilin ke dalam */
function spiral(turns, R, cx = 50, cy = 50) {
  const pts = [];
  const n = Math.round(turns * 18);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(pt(cx, cy, R - (R - 3) * t, -90 + 360 * turns * t));
  }
  return ln(...pts);
}

// ---------------------------------------------------------------- KUMPULAN BENTUK SEDIA ADA (58)
export const SHAPE_GROUP = {
  asas: ['bulatan', 'segitiga', 'segiempat', 'segiempattepat', 'bintang', 'bujur', 'wajik', 'hati',
    'pentagon', 'heksagon', 'oktagon', 'trapezium', 'selari', 'separuh', 'sukuan', 'cincin', 'terbalik',
    'segitigategak', 'bintang4', 'bintang6', 'bintang8', 'panah', 'panahatas', 'tambah', 'pangkah'],
  rumah: ['rumah', 'cawan', 'payung', 'loceng', 'pintu', 'tingkap', 'jampasir', 'kubah'],
  sekolah: ['bendera', 'sampul', 'perisai'],
  taman: ['layang', 'belon', 'hadiah', 'mahkota', 'tangga'],
  alam: ['awan', 'titisan', 'daun', 'sabit', 'kilat', 'pokok', 'gunung', 'pelangi', 'bunga', 'lingkaran'],
  haiwan: ['ikan'],
  kenderaan: ['perahu'],
  makanan: ['epal', 'pir', 'aiskrim', 'telur', 'ketupat'],
};

// ---------------------------------------------------------------- SENARAI BAHARU
// [id, label, kumpulan, ...strok]
const LIST = [
  // ===== RUMAH (17)
  ['katil', 'Katil', 'rumah', poly([[12, 82], [12, 34], [24, 34], [24, 56], [88, 56], [88, 82]]), rrect(30, 44, 20, 12, 5)],
  ['meja', 'Meja', 'rumah', ln([10, 40], [90, 40]), ln([20, 40], [20, 84]), ln([80, 40], [80, 84])],
  ['kerusi', 'Kerusi', 'rumah', ln([30, 12], [30, 86]), ln([30, 52], [72, 52], [72, 86])],
  ['lampumeja', 'Lampu meja', 'rumah', poly([[36, 16], [64, 16], [78, 46], [22, 46]]), ln([50, 46], [50, 82]), ln([32, 84], [68, 84])],
  ['tv', 'Televisyen', 'rumah', rrect(12, 22, 76, 52, 6), ln([36, 88], [50, 74], [64, 88])],
  ['jamdinding', 'Jam dinding', 'rumah', circ(50, 50, 38), ln([50, 26], [50, 50], [68, 60])],
  ['bantal', 'Bantal', 'rumah', rrect(14, 28, 72, 44, 14)],
  ['cerek', 'Cerek', 'rumah', ell(48, 62, 30, 24), 'M34 40C34 18 62 18 62 40', ln([74, 54], [90, 38])],
  ['pinggan', 'Pinggan', 'rumah', circ(50, 50, 40), circ(50, 50, 24)],
  ['baldi', 'Baldi', 'rumah', poly([[20, 32], [80, 32], [72, 86], [28, 86]]), 'M20 32C20 8 80 8 80 32'],
  ['sabun', 'Sabun', 'rumah', rrect(18, 34, 64, 34, 14)],
  ['berusgigi', 'Berus gigi', 'rumah', rrect(10, 56, 60, 12, 6), rect(70, 40, 20, 16)],
  ['tuala', 'Tuala', 'rumah', rect(26, 14, 48, 72), ln([26, 70], [74, 70])],
  ['kunci', 'Kunci', 'rumah', circ(28, 50, 16), ln([44, 50], [90, 50], [90, 64]), ln([76, 50], [76, 62])],
  ['bakul', 'Bakul', 'rumah', poly([[12, 42], [88, 42], [78, 86], [22, 86]]), 'M24 42C24 12 76 12 76 42'],
  ['penyapu', 'Penyapu', 'rumah', ln([50, 8], [50, 56]), poly([[32, 56], [68, 56], [82, 90], [18, 90]])],
  ['cermin', 'Cermin', 'rumah', ell(50, 40, 28, 32), ln([50, 72], [50, 88]), ln([34, 90], [66, 90])],

  // ===== SEKOLAH (22)
  ['buku', 'Buku', 'sekolah', rect(14, 18, 72, 64), ln([30, 18], [30, 82])],
  ['bukuterbuka', 'Buku terbuka', 'sekolah', 'M50 26Q30 14 10 22V78Q30 70 50 82Q70 70 90 78V22Q70 14 50 26Z', ln([50, 26], [50, 82])],
  ['pensel', 'Pensel', 'sekolah', poly([[10, 40], [70, 40], [90, 50], [70, 60], [10, 60]]), ln([70, 40], [70, 60])],
  ['pembaris', 'Pembaris', 'sekolah', rect(8, 36, 84, 28), ln([24, 36], [24, 48]), ln([40, 36], [40, 48]), ln([56, 36], [56, 48]), ln([72, 36], [72, 48])],
  ['pemadam', 'Pemadam', 'sekolah', rrect(20, 32, 60, 36, 6), ln([44, 32], [44, 68])],
  ['begsekolah', 'Beg sekolah', 'sekolah', rrect(20, 30, 60, 58, 12), 'M36 30C36 12 64 12 64 30', rect(32, 54, 36, 20)],
  ['gunting', 'Gunting', 'sekolah', circ(24, 30, 12), circ(24, 70, 12), ln([34, 36], [88, 60]), ln([34, 64], [88, 40])],
  ['kotakpensel', 'Kotak pensel', 'sekolah', rrect(10, 34, 80, 32, 10), ln([10, 50], [90, 50])],
  ['papantulis', 'Papan tulis', 'sekolah', rect(12, 16, 76, 54), ln([30, 70], [22, 90]), ln([70, 70], [78, 90])],
  ['jamloceng', 'Jam loceng', 'sekolah', circ(50, 54, 32), ln([50, 34], [50, 54], [64, 62]), ln([26, 82], [18, 90]), ln([74, 82], [82, 90])],
  ['glob', 'Glob dunia', 'sekolah', circ(50, 42, 32), ell(50, 42, 14, 32), ln([50, 74], [50, 88]), ln([32, 90], [68, 90])],
  ['gam', 'Gam', 'sekolah', rrect(32, 34, 36, 54, 8), rect(40, 16, 20, 18)],
  ['krayon', 'Krayon', 'sekolah', poly([[50, 8], [64, 30], [64, 90], [36, 90], [36, 30]]), ln([36, 30], [64, 30])],
  ['kalkulator', 'Kalkulator', 'sekolah', rrect(24, 10, 52, 80, 6), rect(32, 18, 36, 16)],
  ['botolair', 'Botol air', 'sekolah', rrect(30, 28, 40, 62, 10), rect(38, 12, 24, 16)],
  ['kotakbekal', 'Kotak bekal', 'sekolah', rrect(12, 36, 76, 44, 8), ln([12, 50], [88, 50])],
  ['piala', 'Piala', 'sekolah', 'M30 14H70V40C70 56 60 62 50 62C40 62 30 56 30 40Z', ln([50, 62], [50, 78]), rect(32, 78, 36, 10)],
  ['pingat', 'Pingat', 'sekolah', circ(50, 64, 24), ln([38, 43], [26, 8]), ln([62, 43], [74, 8])],
  ['fail', 'Fail', 'sekolah', poly([[10, 24], [38, 24], [46, 32], [90, 32], [90, 82], [10, 82]])],
  ['komputerriba', 'Komputer riba', 'sekolah', rect(20, 20, 60, 40), poly([[20, 60], [80, 60], [90, 76], [10, 76]])],
  ['paletwarna', 'Palet warna', 'sekolah', 'M50 12C80 12 92 36 88 58C84 80 60 88 40 84C24 80 34 66 24 62C10 58 8 46 14 36C22 20 36 12 50 12Z', circ(62, 36, 7)],
  ['beruslukis', 'Berus lukis', 'sekolah', ln([18, 88], [60, 44]), poly([[56, 38], [74, 16], [84, 26], [62, 46]])],

  // ===== TAMAN & MAINAN (20)
  ['bola', 'Bola', 'taman', circ(50, 50, 38), ln([12, 50], [88, 50])],
  ['bolapantai', 'Bola pantai', 'taman', circ(50, 50, 38), 'M50 12Q30 50 50 88', 'M50 12Q70 50 50 88'],
  ['beruang', 'Patung beruang', 'taman', circ(50, 34, 18), ell(50, 72, 22, 18), circ(34, 18, 7), circ(66, 18, 7)],
  ['blok', 'Blok mainan', 'taman', rect(16, 46, 34, 34), rect(50, 46, 34, 34), rect(33, 12, 34, 34)],
  ['gasing', 'Gasing', 'taman', poly([[50, 90], [16, 46], [50, 28], [84, 46]]), ln([50, 28], [50, 10])],
  ['yoyo', 'Yoyo', 'taman', circ(50, 62, 26), circ(50, 62, 8), ln([50, 8], [50, 36])],
  ['buaian', 'Buaian', 'taman', ln([16, 90], [30, 10], [70, 10], [84, 90]), ln([40, 10], [40, 62]), ln([60, 10], [60, 62]), rect(36, 62, 28, 8)],
  ['gelongsor', 'Gelongsor', 'taman', ln([14, 88], [14, 26], [34, 26], [86, 88]), ln([14, 50], [26, 50])],
  ['istana', 'Istana pasir', 'taman', poly([[14, 88], [14, 40], [26, 40], [26, 50], [38, 50], [38, 30], [62, 30], [62, 50], [74, 50], [74, 40], [86, 40], [86, 88]])],
  ['penyodok', 'Penyodok pasir', 'taman', ell(50, 30, 20, 22), ln([50, 52], [50, 90])],
  ['kapalkertas', 'Kapal terbang kertas', 'taman', poly([[10, 46], [90, 20], [52, 86], [44, 56]]), ln([44, 56], [90, 20])],
  ['kincir', 'Kincir angin', 'taman', poly([[50, 50], [50, 14], [74, 26], [50, 50], [86, 50], [74, 74], [50, 50], [50, 86], [26, 74], [50, 50], [14, 50], [26, 26]])],
  ['dram', 'Dram', 'taman', ell(50, 30, 34, 10), 'M16 30V70Q50 90 84 70V30'],
  ['topi', 'Topi hari jadi', 'taman', poly([[50, 12], [78, 84], [22, 84]]), ln([36, 48], [64, 48])],
  ['kek', 'Kek hari jadi', 'taman', rect(16, 52, 68, 36), rect(26, 32, 48, 20), ln([50, 32], [50, 14])],
  ['raket', 'Raket', 'taman', ell(40, 36, 26, 28), ln([58, 58], [86, 88])],
  ['bulutangkis', 'Bulu tangkis', 'taman', poly([[30, 12], [70, 12], [58, 64], [42, 64]]), circ(50, 76, 11)],
  ['talilompat', 'Tali lompat', 'taman', rect(14, 14, 10, 26), rect(76, 14, 10, 26), 'M19 40C19 96 81 96 81 40'],
  ['guli', 'Guli', 'taman', circ(50, 50, 30), 'M30 42Q50 56 70 42'],
  ['hulahup', 'Gelung hula', 'taman', ell(50, 50, 40, 20), ell(50, 50, 28, 12)],

  // ===== ALAM (15)
  ['matahari', 'Matahari', 'alam', star(10, 40, 28), circ(50, 50, 18)],
  ['batu', 'Batu', 'alam', 'M14 76C10 50 30 30 50 34C70 22 92 46 86 76Z'],
  ['cendawan', 'Cendawan', 'alam', 'M10 54C10 18 90 18 90 54Z', rect(38, 54, 24, 32)],
  ['bungamatahari', 'Bunga matahari', 'alam', petals(8, 34, 50, 38), ln([50, 38], [50, 92])],
  ['kaktus', 'Kaktus', 'alam', 'M40 90V24C40 12 60 12 60 24V90Z', ln([40, 58], [28, 58], [28, 40]), ln([60, 50], [72, 50], [72, 34])],
  ['kelapa', 'Pokok kelapa', 'alam', 'M50 90Q44 60 54 34', 'M54 34Q34 14 14 30', 'M54 34Q74 14 90 30', 'M54 34Q36 32 28 52', 'M54 34Q72 34 80 54'],
  ['gunungberapi', 'Gunung berapi', 'alam', poly([[10, 88], [38, 32], [62, 32], [90, 88]]), 'M44 30Q38 14 50 10Q62 14 56 30'],
  ['pulau', 'Pulau', 'alam', 'M10 76Q50 48 90 76Z', 'M50 62Q48 42 56 26', 'M56 26Q40 18 30 30', 'M56 26Q72 18 82 30'],
  ['tulip', 'Bunga tulip', 'alam', 'M30 20L40 34L50 18L60 34L70 20V44C70 58 30 58 30 44Z', ln([50, 54], [50, 90])],
  ['kayubalak', 'Kayu balak', 'alam', rrect(10, 36, 80, 28, 14), ell(78, 50, 7, 13)],
  ['awanhujan', 'Awan hujan', 'alam', 'M24 56C10 56 10 36 24 36C22 20 42 14 50 24C56 10 80 14 76 32C92 32 92 56 76 56Z', ln([34, 66], [30, 82]), ln([52, 66], [48, 82]), ln([70, 66], [66, 82])],
  ['bintangjatuh', 'Bintang jatuh', 'alam', star(5, 22, 9, 66, 34), ln([12, 88], [48, 52])],
  ['bulanpenuh', 'Bulan penuh', 'alam', circ(50, 50, 38), circ(38, 40, 8), circ(62, 64, 6)],
  ['bungaraya', 'Bunga raya', 'alam', petals(5, 40), ln([50, 50], [68, 28])],
  ['cengkerang', 'Cengkerang', 'alam', 'M50 86L14 44C20 16 80 16 86 44Z', ln([50, 86], [50, 22]), ln([50, 86], [30, 26]), ln([50, 86], [70, 26])],

  // ===== HAIWAN (24)
  ['kucing', 'Kucing', 'haiwan', circ(50, 58, 30), ln([26, 42], [26, 12], [44, 30]), ln([56, 30], [74, 12], [74, 42])],
  ['arnab', 'Arnab', 'haiwan', circ(50, 64, 24), ell(40, 24, 7, 18), ell(60, 24, 7, 18)],
  ['tikus', 'Tikus', 'haiwan', circ(50, 58, 28), circ(24, 28, 12), circ(76, 28, 12)],
  ['anakayam', 'Anak ayam', 'haiwan', circ(50, 64, 24), circ(50, 28, 14), poly([[64, 26], [76, 30], [64, 34]])],
  ['itik', 'Itik', 'haiwan', ell(46, 64, 34, 20), circ(66, 30, 14), poly([[80, 28], [92, 32], [80, 36]])],
  ['penyu', 'Penyu', 'haiwan', ell(46, 50, 32, 24), circ(84, 50, 8)],
  ['siput', 'Siput', 'haiwan', spiral(2, 28, 50, 52), ln([10, 82], [90, 82])],
  ['ramarama', 'Rama-rama', 'haiwan', ell(32, 34, 18, 16), ell(68, 34, 18, 16), ell(36, 66, 14, 12), ell(64, 66, 14, 12), ln([50, 20], [50, 82])],
  ['lebah', 'Lebah', 'haiwan', ell(50, 58, 30, 20), ell(40, 26, 10, 12), ell(60, 26, 10, 12), ln([42, 40], [42, 76]), ln([58, 40], [58, 76])],
  ['paus', 'Ikan paus', 'haiwan', 'M12 54C12 30 70 26 78 50L90 36V70L78 60C70 80 12 80 12 54Z'],
  ['bintanglaut', 'Bintang laut', 'haiwan', star(5, 40, 16)],
  ['oborobor', 'Obor-obor', 'haiwan', 'M14 50C14 14 86 14 86 50Z', 'M30 50Q24 66 32 86', 'M50 50Q44 66 52 86', 'M70 50Q64 66 72 86'],
  ['ketam', 'Ketam', 'haiwan', ell(50, 62, 28, 18), circ(18, 32, 10), circ(82, 32, 10)],
  ['burung', 'Burung', 'haiwan', ell(44, 58, 30, 22), circ(72, 34, 12), poly([[83, 31], [93, 35], [83, 39]])],
  ['katak', 'Katak', 'haiwan', ell(50, 64, 36, 24), circ(34, 36, 10), circ(66, 36, 10)],
  ['ular', 'Ular', 'haiwan', 'M16 82C16 62 50 62 50 74C50 88 84 88 84 66C84 54 70 48 70 48', circ(70, 38, 9)],
  ['gajah', 'Gajah', 'haiwan', circ(56, 44, 28), ell(24, 44, 12, 20), 'M60 72Q58 90 74 88'],
  ['lembu', 'Lembu', 'haiwan', rrect(28, 26, 44, 56, 20), ell(50, 70, 14, 9), ln([28, 36], [12, 28]), ln([72, 36], [88, 28])],
  ['burunghantu', 'Burung hantu', 'haiwan', ell(50, 56, 30, 34), circ(38, 42, 9), circ(62, 42, 9), ln([46, 56], [50, 64], [54, 56])],
  ['ulat', 'Ulat', 'haiwan', circ(18, 62, 9), circ(34, 58, 9), circ(50, 62, 9), circ(66, 58, 9), circ(82, 50, 10)],
  ['singa', 'Singa', 'haiwan', star(12, 40, 30), circ(50, 50, 20)],
  ['ikanemas', 'Ikan emas', 'haiwan', 'M12 50C28 24 62 24 72 50C62 76 28 76 12 50Z', poly([[72, 50], [90, 34], [90, 66]]), circ(30, 46, 4)],
  ['panda', 'Panda', 'haiwan', circ(50, 56, 30), circ(26, 28, 10), circ(74, 28, 10), ell(38, 52, 6, 9), ell(62, 52, 6, 9)],
  ['labahlabah', 'Labah-labah', 'haiwan', circ(50, 50, 16), ln([12, 28], [88, 72]), ln([12, 72], [88, 28]), ln([10, 50], [90, 50])],

  // ===== KENDERAAN (24)
  ['kereta', 'Kereta', 'kenderaan', 'M10 70V54L24 52L34 34H64L76 52L90 54V70Z', circ(28, 72, 9), circ(72, 72, 9)],
  ['bas', 'Bas', 'kenderaan', rrect(8, 24, 84, 48, 6), ln([8, 44], [92, 44]), circ(26, 76, 9), circ(74, 76, 9)],
  ['lori', 'Lori', 'kenderaan', rect(8, 30, 54, 40), poly([[62, 40], [80, 40], [90, 54], [90, 70], [62, 70]]), circ(24, 76, 9), circ(74, 76, 9)],
  ['basikal', 'Basikal', 'kenderaan', circ(24, 64, 16), circ(76, 64, 16), ln([24, 64], [44, 38], [62, 64], [24, 64]), ln([44, 38], [70, 36], [76, 64])],
  ['motosikal', 'Motosikal', 'kenderaan', circ(22, 68, 14), circ(78, 68, 14), poly([[22, 68], [40, 46], [66, 46], [78, 68]]), ln([66, 46], [72, 28], [82, 28])],
  ['keretaapi', 'Kereta api', 'kenderaan', rect(10, 42, 50, 30), rect(60, 24, 30, 48), circ(24, 80, 8), circ(48, 80, 8), circ(76, 80, 8)],
  ['kapalterbang', 'Kapal terbang', 'kenderaan', 'M10 50L40 44L56 14H66L60 44L90 46V54L60 56L66 86H56L40 56Z'],
  ['helikopter', 'Helikopter', 'kenderaan', ell(46, 58, 30, 18), ln([10, 24], [82, 24]), ln([46, 24], [46, 40]), ln([76, 58], [92, 48])],
  ['roket', 'Roket', 'kenderaan', 'M50 8C66 22 66 56 62 74H38C34 56 34 22 50 8Z', circ(50, 36, 7), poly([[38, 56], [24, 84], [38, 74]]), poly([[62, 56], [76, 84], [62, 74]])],
  ['kapal', 'Kapal', 'kenderaan', poly([[8, 62], [92, 62], [80, 84], [20, 84]]), rect(30, 40, 40, 22), rect(44, 22, 12, 18)],
  ['botlaju', 'Bot laju', 'kenderaan', 'M8 58H92Q86 80 70 80H24Z', poly([[40, 58], [48, 40], [72, 40], [80, 58]])],
  ['kapalselam', 'Kapal selam', 'kenderaan', rrect(10, 40, 80, 32, 16), rect(40, 24, 18, 16), circ(32, 56, 5), circ(52, 56, 5)],
  ['belonudara', 'Belon udara panas', 'kenderaan', ell(50, 38, 30, 30), ln([28, 58], [40, 78]), ln([72, 58], [60, 78]), rect(40, 78, 20, 12)],
  ['ambulans', 'Ambulans', 'kenderaan', rect(8, 30, 58, 42), poly([[66, 40], [82, 40], [92, 56], [92, 72], [66, 72]]), ln([37, 40], [37, 62]), ln([26, 51], [48, 51]), circ(24, 78, 8), circ(76, 78, 8)],
  ['teksi', 'Teksi', 'kenderaan', 'M10 72V56L24 54L34 36H64L76 54L90 56V72Z', rect(42, 24, 16, 12), circ(28, 74, 9), circ(72, 74, 9)],
  ['traktor', 'Traktor', 'kenderaan', rect(14, 42, 42, 28), rect(56, 22, 28, 48), circ(30, 74, 14), circ(76, 80, 9)],
  ['skuter', 'Skuter', 'kenderaan', ln([20, 80], [70, 80], [78, 30]), ln([70, 30], [88, 30]), circ(20, 82, 8), circ(80, 82, 8)],
  ['papanluncur', 'Papan luncur', 'kenderaan', rrect(10, 50, 80, 14, 7), circ(26, 74, 7), circ(74, 74, 7)],
  ['lampuisyarat', 'Lampu isyarat', 'kenderaan', rrect(32, 8, 36, 80, 8), circ(50, 26, 9), circ(50, 48, 9), circ(50, 70, 9)],
  ['tayar', 'Tayar', 'kenderaan', circ(50, 50, 38), circ(50, 50, 14)],
  ['stereng', 'Stereng', 'kenderaan', circ(50, 50, 38), circ(50, 50, 10), ln([12, 50], [40, 50]), ln([60, 50], [88, 50])],
  ['piringterbang', 'Piring terbang', 'kenderaan', ell(50, 60, 40, 14), 'M30 54C30 26 70 26 70 54'],
  ['keretakabel', 'Kereta kabel', 'kenderaan', ln([8, 14], [92, 30]), ln([50, 22], [50, 38]), rrect(30, 38, 40, 40, 8)],
  ['papantanda', 'Papan tanda', 'kenderaan', poly([[50, 10], [82, 62], [18, 62]]), ln([50, 62], [50, 92])],

  // ===== MAKANAN (20)
  ['pisang', 'Pisang', 'makanan', 'M14 28C24 70 64 88 88 62C64 66 34 54 24 22Z'],
  ['tembikai', 'Tembikai', 'makanan', 'M10 40H90C90 62 72 84 50 84C28 84 10 62 10 40Z', 'M22 40C22 58 34 72 50 72C66 72 78 58 78 40'],
  ['oren', 'Oren', 'makanan', circ(50, 56, 32), 'M50 24Q58 8 74 14Q64 26 50 24'],
  ['strawberi', 'Strawberi', 'makanan', 'M50 88C20 70 14 40 24 28C34 20 66 20 76 28C86 40 80 70 50 88Z', ln([30, 26], [40, 14], [50, 24], [60, 14], [70, 26])],
  ['anggur', 'Anggur', 'makanan', circ(40, 34, 10), circ(60, 34, 10), circ(30, 54, 10), circ(50, 54, 10), circ(70, 54, 10), circ(50, 74, 10), ln([50, 24], [54, 10])],
  ['ceri', 'Ceri', 'makanan', circ(30, 72, 14), circ(70, 72, 14), 'M30 58Q38 22 60 12', 'M70 58Q64 30 60 12'],
  ['donat', 'Donat', 'makanan', circ(50, 50, 36), circ(50, 50, 12)],
  ['roti', 'Roti', 'makanan', 'M20 84V44C8 40 10 16 30 16H70C90 16 92 40 80 44V84Z'],
  ['sandwic', 'Sandwic', 'makanan', poly([[10, 30], [90, 30], [50, 86]]), ln([20, 44], [80, 44])],
  ['piza', 'Piza', 'makanan', poly([[10, 22], [90, 22], [50, 90]]), 'M10 22Q50 6 90 22', circ(40, 36, 6), circ(58, 50, 6)],
  ['burger', 'Burger', 'makanan', 'M12 44C12 14 88 14 88 44Z', rrect(10, 48, 80, 12, 6), 'M12 64H88V72C88 82 12 82 12 72Z'],
  ['kekpotong', 'Sepotong kek', 'makanan', poly([[14, 42], [86, 26], [86, 80], [14, 80]]), ln([14, 58], [86, 48])],
  ['kekcawan', 'Kek cawan', 'makanan', poly([[24, 50], [76, 50], [68, 88], [32, 88]]), 'M20 50C14 30 34 16 50 18C66 16 86 30 80 50Z'],
  ['lolipop', 'Lolipop', 'makanan', circ(50, 34, 24), ln([50, 58], [50, 92])],
  ['gulagula', 'Gula-gula', 'makanan', ell(50, 50, 20, 16), poly([[30, 50], [12, 36], [12, 64]]), poly([[70, 50], [88, 36], [88, 64]])],
  ['jagung', 'Jagung', 'makanan', 'M50 10C68 10 72 40 70 60C68 76 58 82 50 82C42 82 32 76 30 60C28 40 32 10 50 10Z', 'M30 60C20 70 26 86 40 90', 'M70 60C80 70 74 86 60 90'],
  ['lobak', 'Lobak merah', 'makanan', poly([[30, 26], [70, 26], [50, 92]]), ln([40, 26], [34, 8]), ln([50, 26], [50, 6]), ln([60, 26], [66, 8])],
  ['nasilemak', 'Bungkus nasi lemak', 'makanan', poly([[50, 14], [88, 78], [12, 78]]), ln([50, 14], [50, 78])],
  ['kotaksusu', 'Kotak susu', 'makanan', rect(28, 32, 44, 58), ln([28, 32], [50, 12], [72, 32])],
  ['mangkukmi', 'Mangkuk mi', 'makanan', 'M10 44H90C90 70 72 86 50 86C28 86 10 70 10 44Z', ln([60, 10], [40, 40]), ln([76, 12], [54, 40])],
];

export const SHAPE_GROUPS = [
  { id: 'asas', label: 'Asas' },
  { id: 'rumah', label: 'Rumah' },
  { id: 'sekolah', label: 'Sekolah' },
  { id: 'taman', label: 'Mainan' },
  { id: 'alam', label: 'Alam' },
  { id: 'haiwan', label: 'Haiwan' },
  { id: 'kenderaan', label: 'Kenderaan' },
  { id: 'makanan', label: 'Makanan' },
];

/** id bentuk sedia ada → kumpulan */
export const GROUP_OF = Object.fromEntries(Object.entries(SHAPE_GROUP).flatMap(([g, ids]) => ids.map((id) => [id, g])));

/** Untuk modules.js: { id, label, kind, group, d } */
export const MORE_SHAPES = LIST.map(([id, label, group, ...strokes]) => ({
  id, label, kind: 'path', group, d: strokes.join(''),
}));

/** Untuk tools/build-glyphs.mjs: { id: [strok, …] } */
export const MORE_STROKES = Object.fromEntries(LIST.map(([id, , , ...strokes]) => [id, strokes]));
