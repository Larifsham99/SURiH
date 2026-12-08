/**
 * Penjana data strok: garisan, ABC (besar & kecil), nombor, bentuk.
 *   npm run glyphs
 *
 * FAIL INI IALAH SUMBER untuk garisan.json, abc.json, nombor.json, bentuk.json.
 * Ubah di sini, kemudian jana semula. (hijaiyah.json disunting terus.)
 *
 * Kotak 100×100, y ke bawah. Garis panduan (gaya KSPK, empat garisan):
 *   Huruf besar & nombor: atas 14, bawah 86
 *   Huruf kecil: menaik 10, ketinggian-x 38, garis dasar 72, menurun 94
 * Arah: atas → bawah, kiri → kanan. Bulatan & lengkung huruf: lawan arah jam.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { EXTRA_STROKES } from '../src/content/shapes-extra.js';
import { EXTRA_LINE_STROKES } from '../src/content/lines-extra.js';
import { MORE_STROKES } from '../src/content/shapes-more.js';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/content/glyphs');
const r1 = (v) => Math.round(v * 10) / 10;

/** Titik pada elips; sudut dalam darjah, 0 = kanan, 90 = bawah (koordinat skrin) */
function onEllipse(cx, cy, rx, ry, deg) {
  const a = (deg * Math.PI) / 180;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
}

/** Lengkok elips sebagai segmen C (tanpa M). a1 < a0 = lawan arah jam pada skrin. */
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
    out += `C${[c1, c2, p3].map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' ')}`;
  }
  return out;
}

/** Laluan lengkok lengkap bermula dengan M */
function arc(cx, cy, rx, ry, a0, a1) {
  const [x, y] = onEllipse(cx, cy, rx, ry, a0);
  return `M${r1(x)} ${r1(y)}${arcC(cx, cy, rx, ry, a0, a1)}`;
}

const S = (...ds) => ({ strokes: ds.map((d) => (Array.isArray(d) ? { dot: d } : { d })) });

// ---------------------------------------------------------------- GARISAN
const garisan = {
  mendatar: S('M15 50H85'),
  menegak: S('M50 15V85'),
  serong: S('M22 22L78 78'),
  lengkung: S('M14 70Q50 4 86 70'),
  zigzag: S('M12 68L30 32L48 68L66 32L84 68'),
  gelombang: S('M8 50C18 22 28 22 36 50C44 78 56 78 64 50C72 22 84 22 92 50'),
  bulatan: S(arc(50, 50, 34, 34, -90, -450)),
  // 193 garisan tambahan: src/content/lines-extra.js
  ...Object.fromEntries(Object.entries(EXTRA_LINE_STROKES).map(([k, v]) => [k, S(...v)])),
};

// ---------------------------------------------------------------- HURUF BESAR
const upper = {
  UA: S('M50 12L22 88', 'M50 12L78 88', 'M32 62H68'),
  UB: S('M30 14V86', 'M30 14H50C64 14 71 22 71 31C71 41 63 49 50 49C66 49 76 57 76 67C76 79 66 86 52 86H30'),
  UC: S(arc(54, 50, 30, 36, -40, -320)),
  UD: S('M28 14V86', 'M28 14H44C66 14 78 30 78 50C78 70 66 86 44 86H28'),
  UE: S('M30 14V86', 'M30 14H74', 'M30 50H66', 'M30 86H74'),
  UF: S('M32 14V86', 'M32 14H74', 'M32 50H66'),
  UG: S(`${arc(52, 50, 30, 36, -40, -340)}L80 50L60 50`),
  UH: S('M26 14V86', 'M74 14V86', 'M26 50H74'),
  UI: S('M50 14V86'),
  UJ: S('M62 14V66C62 80 54 87 44 87C34 87 28 80 27 72'),
  UK: S('M30 14V86', 'M74 14L32 54L76 86'),
  UL: S('M32 14V86H74'),
  UM: S('M20 14V86', 'M20 14L50 66L80 14V86'),
  UN: S('M26 14V86', 'M26 14L74 86V14'),
  UO: S(arc(50, 50, 30, 36, -90, -450)),
  UP: S('M30 14V86', 'M30 14H52C66 14 74 22 74 33C74 44 66 52 52 52H30'),
  UQ: S(arc(50, 48, 30, 34, -90, -450), 'M58 66L80 90'),
  UR: S('M30 14V86', 'M30 14H52C66 14 73 22 73 32C73 43 65 50 52 50H40L76 86'),
  US: S('M72 24C66 15 58 13 50 13C38 13 28 20 28 30C28 42 40 46 50 49C62 52 74 57 74 69C74 80 64 87 50 87C40 87 31 83 26 75'),
  UT: S('M22 14H78', 'M50 14V86'),
  UU: S('M26 14V60C26 76 36 86 50 86C64 86 74 76 74 60V14'),
  UV: S('M22 14L50 86L78 14'),
  UW: S('M14 14L32 86L50 30L68 86L86 14'),
  UX: S('M24 14L76 86', 'M76 14L24 86'),
  UY: S('M22 14L50 50', 'M78 14L50 50V86'),
  UZ: S('M24 14H76L24 86H76'),
};

// ---------------------------------------------------------------- HURUF KECIL
const bowl = (cx) => arc(cx, 55, 16, 17, -40, -400); // bulatan a/d/g/q: mula di "pukul 1", lawan jam
const bowlR = (cx) => arc(cx, 55, 16, 17, 180, 540); // mangkuk b/p: dari batang, ikut jam
const lower = {
  La: S(bowl(48), 'M64 38V72'),
  Lb: S('M34 10V72', bowlR(50)),
  Lc: S(arc(50, 55, 17, 17, -40, -320)),
  Ld: S(bowl(48), 'M64 10V72'),
  Le: S('M34 55H66C66 45 59 38 50 38C41 38 34 45 34 55C34 66 41 72 51 72C57 72 62 69 65 65'),
  Lf: S('M66 14C62 10 58 9 55 9C47 9 43 14 43 22V72', 'M32 38H58'),
  Lg: S(bowl(48), 'M64 38V84C64 92 57 95 49 95C42 95 37 92 34 88'),
  Lh: S('M34 10V72', 'M34 50C38 42 44 38 51 38C60 38 66 44 66 52V72'),
  Li: S('M50 38V72', [50, 24]),
  Lj: S('M54 38V86C54 92 49 95 43 95C38 95 35 93 33 90', [54, 24]),
  Lk: S('M34 10V72', 'M64 38L36 58L66 72'),
  Ll: S('M50 10V72'),
  Lm: S('M24 38V72', 'M24 48C27 41 32 38 37 38C44 38 49 43 49 50V72', 'M49 48C52 41 57 38 62 38C69 38 74 43 74 50V72'),
  Ln: S('M34 38V72', 'M34 48C38 41 44 38 51 38C60 38 66 44 66 52V72'),
  Lo: S(arc(50, 55, 16, 17, -90, -450)),
  Lp: S('M34 38V94', bowlR(50)),
  Lq: S(bowl(48), 'M64 38V94'),
  Lr: S('M38 38V72', 'M38 50C42 42 48 38 55 38C59 38 62 39 64 41'),
  Ls: S('M63 42C60 39 55 38 50 38C42 38 37 42 37 47C37 53 43 55 50 56C58 57 64 60 64 65C64 70 58 73 50 73C44 73 39 71 36 68'),
  Lt: S('M46 20V64C46 70 50 72 55 72C58 72 61 71 63 69', 'M34 38H62'),
  Lu: S('M34 38V58C34 67 40 72 49 72C58 72 64 66 64 56V38', 'M64 38V72'),
  Lv: S('M32 38L50 72L68 38'),
  Lw: S('M24 38L36 72L50 46L64 72L76 38'),
  Lx: S('M34 38L66 72', 'M66 38L34 72'),
  Ly: S('M32 38L50 72', 'M68 38L38 94'),
  Lz: S('M34 38H66L34 72H66'),
};

// ---------------------------------------------------------------- NOMBOR
const nombor = {
  N0: S(arc(50, 50, 24, 36, -90, -450)),
  N1: S('M38 26L52 14V86'),
  N2: S('M28 28C30 18 40 13 50 13C61 13 70 20 70 31C70 42 62 50 52 58L28 86H74'),
  N3: S('M30 24C38 10 70 10 70 30C70 44 58 49 46 49C60 49 74 55 74 70C74 92 38 94 27 79'),
  N4: S('M50 14L24 62H78', 'M62 34V86'),
  N5: S('M32 14L29 47C34 43 41 41 48 41C62 41 72 51 72 64C72 77 62 87 48 87C39 87 31 83 27 77', 'M32 14H70'),
  N6: S('M66 18C62 14 56 13 51 13C36 13 28 30 28 52C28 74 37 87 51 87C64 87 72 78 72 66C72 54 64 46 52 46C41 46 32 52 29 62'),
  N7: S('M26 14H74L42 86'),
  N8: S('M64 24C61 17 56 13 50 13C41 13 34 19 34 28C34 37 42 43 50 47C60 52 68 58 68 68C68 79 60 87 50 87C40 87 32 79 32 68C32 58 40 52 50 47C58 43 66 37 66 28C66 26 65 25 64 24'),
  N9: S(`${arc(50, 34, 20, 21, 0, -360)}V86`),
};

// ---------------------------------------------------------------- BENTUK
const bentuk = {
  bulatan: S(arc(50, 50, 36, 36, -90, -450)),
  segitiga: S('M50 14L14 82H86Z'),
  segiempat: S('M22 22V78H78V22Z'),
  segiempattepat: S('M12 30V72H88V30Z'),
  bintang: S('M50 10L39 38L9 39L33 57L24 86L50 69L76 86L67 57L91 39L61 38Z'),
  bujur: S(arc(50, 50, 38, 26, -90, -450)),
  wajik: S('M50 10L18 50L50 90L82 50Z'),
  hati: S('M50 32C46 22 40 18 32 18C22 18 15 26 15 36C15 54 34 68 50 84C66 68 85 54 85 36C85 26 78 18 68 18C60 18 54 22 50 32'),
  // 50 bentuk tambahan: src/content/shapes-extra.js
  ...Object.fromEntries(Object.entries(EXTRA_STROKES).map(([k, v]) => [k, S(...v)])),
  // 142 bentuk bertema: src/content/shapes-more.js
  ...Object.fromEntries(Object.entries(MORE_STROKES).map(([k, v]) => [k, S(...v)])),
};

const files = { 'garisan.json': garisan, 'abc.json': { ...upper, ...lower }, 'nombor.json': nombor, 'bentuk.json': bentuk };
for (const [name, data] of Object.entries(files)) {
  const body = Object.entries(data)
    .map(([k, v]) => `  ${JSON.stringify(k)}: { "strokes": [\n${v.strokes.map((s) => `    ${JSON.stringify(s)}`).join(',\n')}\n  ] }`)
    .join(',\n');
  writeFileSync(path.join(OUT, name), `{\n${body}\n}\n`);
  console.log(`${name}: ${Object.keys(data).length} glif`);
}
