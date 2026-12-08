/**
 * Padanan lakaran bebas (longgar) — untuk Latih & Uji hijaiyah.
 * Anak melukis di mana-mana, sebarang saiz, sebarang urutan & arah strok.
 *   1. Lakaran & glif dinormalkan: pusat jisim → 0, sisihan piawai setiap paksi → 1
 *      (paksi nipis dihadkan bawah, supaya Alif tidak "meletup")
 *   2. Lakaran dicuba pada beberapa sudut condong kecil
 *   3. Skor = jarak purata dua hala (glif→dakwat & dakwat→glif); kecil = serupa
 * Bentuk "seakan-akan" sudah memadai: huruf yang hanya berbeza titik (ب ت ث)
 * mungkin turut diterima — itu disengajakan.
 */
import { resample, dist } from './geometry.js';
import { strokePoints } from './session.js';

export const SKETCH_RULES = {
  maxScore: 0.3,           // ambang terima (unit sisihan piawai)
  angles: [-0.2, 0, 0.2],  // radian: tulisan senget sedikit pun diterima
  axisFloor: 0.35,         // paksi nipis tidak diskala lebih daripada ini
  minSize: 10,             // saiz lakaran minimum (unit kotak 100) — elak satu titik kecil
};

const SPACING = 1.5;

/** Ratakan strok kepada titik bersampel; strok satu titik (ketik) kekal satu titik */
function sample(strokes) {
  const out = [];
  for (const s of strokes) {
    if (!s.length) continue;
    if (s.length === 1) out.push([...s[0]]);
    else out.push(...resample(s, SPACING));
  }
  return out;
}

function extent(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
    x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return Math.max(x1 - x0, y1 - y0);
}

function normalize(pts, floor) {
  const n = pts.length;
  let mx = 0, my = 0;
  for (const [x, y] of pts) { mx += x; my += y; }
  mx /= n; my /= n;
  let vx = 0, vy = 0;
  for (const [x, y] of pts) { vx += (x - mx) ** 2; vy += (y - my) ** 2; }
  let sx = Math.sqrt(vx / n);
  let sy = Math.sqrt(vy / n);
  const m = Math.max(sx, sy) || 1;
  sx = Math.max(sx, floor * m);
  sy = Math.max(sy, floor * m);
  return pts.map(([x, y]) => [(x - mx) / sx, (y - my) / sy]);
}

const rotate = (pts, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};

function meanNearest(from, to) {
  let sum = 0;
  for (const p of from) {
    let best = Infinity;
    for (const q of to) {
      const d = dist(p, q);
      if (d < best) best = d;
    }
    sum += best;
  }
  return sum / from.length;
}

/**
 * @param glyph  { strokes: [{ d } | { dot }] }
 * @param drawn  [[ [x,y], ... ], ...]  strok lakaran dalam unit kotak (0–100)
 * @returns { ok, score, empty }
 */
export function matchSketch(glyph, drawn, rules = SKETCH_RULES) {
  const ink = sample(drawn);
  if (!ink.length || extent(ink) < rules.minSize) return { ok: false, score: Infinity, empty: true };
  const ref = normalize(sample(glyph.strokes.map(strokePoints)), rules.axisFloor);
  let score = Infinity;
  for (const a of rules.angles) {
    const got = normalize(rotate(ink, a), rules.axisFloor);
    score = Math.min(score, Math.max(meanNearest(ref, got), meanNearest(got, ref)));
  }
  return { ok: score <= rules.maxScore, score, empty: false };
}
