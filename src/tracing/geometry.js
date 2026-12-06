/**
 * Geometri asas enjin menyurih. Tiada kebergantungan DOM —
 * boleh diuji dalam Node.
 *
 * Titik = [x, y] dalam kotak glif 100×100.
 */

const CURVE_STEPS = 24;

function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

function quad(p0, p1, p2, t) {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
}

/**
 * Tukar rentetan laluan SVG (mutlak sahaja: M L H V Q C Z) kepada polyline.
 * Dihadkan dengan sengaja supaya data strok mudah dibaca dan disemak.
 */
export function parsePath(d) {
  const tokens = d.match(/[MLHVQCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) || [];
  const pts = [];
  let i = 0;
  let cmd = '';
  let cur = [0, 0];
  let start = [0, 0];
  const num = () => parseFloat(tokens[i++]);
  const isCmd = (t) => /^[A-Za-z]$/.test(t);

  while (i < tokens.length) {
    if (isCmd(tokens[i])) {
      cmd = tokens[i++].toUpperCase();
      if (/[mlhvqc]/.test(tokens[i - 1])) throw new Error(`Arahan relatif tidak disokong: ${tokens[i - 1]}`);
    }
    switch (cmd) {
      case 'M':
        cur = [num(), num()];
        start = cur;
        pts.push(cur);
        cmd = 'L'; // koordinat tersirat selepas M = L
        break;
      case 'L':
        cur = [num(), num()];
        pts.push(cur);
        break;
      case 'H':
        cur = [num(), cur[1]];
        pts.push(cur);
        break;
      case 'V':
        cur = [cur[0], num()];
        pts.push(cur);
        break;
      case 'Q': {
        const c1 = [num(), num()];
        const end = [num(), num()];
        for (let s = 1; s <= CURVE_STEPS; s++) pts.push(s === CURVE_STEPS ? end : quad(cur, c1, end, s / CURVE_STEPS));
        cur = end;
        break;
      }
      case 'C': {
        const c1 = [num(), num()];
        const c2 = [num(), num()];
        const end = [num(), num()];
        for (let s = 1; s <= CURVE_STEPS; s++) pts.push(s === CURVE_STEPS ? end : cubic(cur, c1, c2, end, s / CURVE_STEPS));
        cur = end;
        break;
      }
      case 'Z':
        cur = start;
        pts.push(start);
        cmd = '';
        break;
      default:
        throw new Error(`Laluan tidak sah: ${d}`);
    }
  }
  return pts;
}

export function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

export function polylineLength(pts) {
  let len = 0;
  for (let k = 1; k < pts.length; k++) len += dist(pts[k - 1], pts[k]);
  return len;
}

/** Sampel semula polyline kepada titik berjarak `spacing` (hujung sentiasa disertakan). */
export function resample(pts, spacing) {
  if (pts.length < 2) return pts.map((p) => [...p]);
  const total = polylineLength(pts);
  const n = Math.max(1, Math.round(total / spacing));
  const step = total / n;
  const out = [[...pts[0]]];
  let seg = 1;
  let segStart = 0; // jarak kumulatif pada pts[seg-1]
  let segLen = dist(pts[0], pts[1]);
  for (let k = 1; k < n; k++) {
    const target = k * step;
    while (segStart + segLen < target && seg < pts.length - 1) {
      segStart += segLen;
      seg++;
      segLen = dist(pts[seg - 1], pts[seg]);
    }
    const t = segLen === 0 ? 0 : (target - segStart) / segLen;
    const a = pts[seg - 1];
    const b = pts[seg];
    out.push([round(a[0] + (b[0] - a[0]) * t), round(a[1] + (b[1] - a[1]) * t)]);
  }
  out.push([...pts.at(-1)]);
  return out;
}

function round(v) {
  return Math.round(v * 1000) / 1000;
}

export function distToSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return dist(p, a);
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}
