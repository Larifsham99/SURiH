/**
 * Sesi glif — mengurus beberapa strok mengikut urutan.
 * Glif: { id, dir?, strokes: [ { d: 'M.. L..' } | { dot: [x, y] } ] }
 */
import { parsePath } from './geometry.js';
import { createStrokeEvaluator, createFreeStrokeEvaluator } from './evaluator.js';

export function strokePoints(stroke) {
  return stroke.dot ? [stroke.dot] : parsePath(stroke.d);
}

export function createGlyphSession(glyph, options = {}) {
  if (options.free) return createFreeGlyphSession(glyph, options);
  const strokes = glyph.strokes.map((s) => createStrokeEvaluator(strokePoints(s), options));
  let idx = 0;
  let retries = 0;
  let needBegin = false; // strok baharu belum dimulakan dalam gerak isyarat ini

  const cur = () => strokes[idx];

  function wrap(r) {
    const out = { ...r, strokeIndex: idx, strokeDone: false, glyphDone: false };
    if (r.retry) retries++;
    if (r.done) {
      out.strokeDone = true;
      out.doneIndex = idx;
      retries = 0;
      if (idx < strokes.length - 1) {
        idx++;
        needBegin = true;
      }
      else out.glyphDone = true;
    }
    out.progress = progress();
    return out;
  }

  function progress() {
    const doneCount = strokes.filter((s) => s.isDone).length;
    const partial = strokes[idx].isDone ? 0 : strokes[idx].progress;
    return (doneCount + partial) / strokes.length;
  }

  return {
    get strokeIndex() { return idx; },
    get strokeCount() { return strokes.length; },
    get retries() { return retries; },
    get isDone() { return strokes.every((s) => s.isDone); },
    get progress() { return progress(); },
    get currentCheckpoints() { return cur().checkpoints; },
    /** Kemajuan setiap strok (0..1) dan titik semak — untuk pelukis */
    get strokes() { return strokes; },

    begin(p) {
      if (this.isDone) return { ok: false };
      needBegin = false;
      const r = cur().begin(p);
      if (!r.ok) return { ok: false, strokeIndex: idx };
      return { ok: true, ...wrap(r) };
    },
    move(p) {
      if (this.isDone) return { progress: 1 };
      if (needBegin) {
        // sambung terus ke strok seterusnya hanya jika jari berada di titik mulanya
        const r = cur().begin(p);
        if (!r.ok) return { progress: progress(), strokeIndex: idx };
        needBegin = false;
        return wrap(r);
      }
      return wrap(cur().move(p));
    },
    end() {
      if (this.isDone) return {};
      needBegin = false;
      return wrap(cur().end());
    },
    reset() {
      strokes.forEach((s) => s.reset());
      idx = 0;
      retries = 0;
      needBegin = false;
    },
  };
}

/**
 * Sesi BEBAS: strok boleh disurih mengikut apa-apa urutan dan arah.
 * Sentuhan dihalakan ke strok belum siap yang paling hampir.
 */
function createFreeGlyphSession(glyph, options = {}) {
  const strokes = glyph.strokes.map((s) => createFreeStrokeEvaluator(strokePoints(s), options));
  const tol = options.tolerance ?? 8;
  let idx = 0;
  let needBegin = false;

  const doneCount = () => strokes.filter((s) => s.isDone).length;
  const progress = () => strokes.reduce((a, s) => a + s.progress, 0) / strokes.length;
  const nearest = (p) => {
    let bi = -1;
    let bd = Infinity;
    strokes.forEach((s, i) => {
      if (s.isDone) return;
      const d = s.distance(p);
      if (d < bd) { bd = d; bi = i; }
    });
    return bi;
  };
  function tryBegin(p) {
    const i = nearest(p);
    if (i < 0) return null;
    const r = strokes[i].begin(p);
    if (!r.ok) return null;
    idx = i;
    return r;
  }
  function wrap(r) {
    const out = { ...r, strokeIndex: idx, strokeDone: false, glyphDone: false };
    if (r.done) {
      out.strokeDone = true;
      out.doneIndex = doneCount() - 1; // bilangan siap (bukan kedudukan) — "bukan terakhir" kekal betul
      const nx = strokes.findIndex((s) => !s.isDone);
      if (nx < 0) out.glyphDone = true;
      else { idx = nx; needBegin = true; }
    }
    out.progress = progress();
    return out;
  }

  return {
    get strokeIndex() { return idx; },
    get strokeCount() { return strokes.length; },
    get retries() { return 0; },
    get isDone() { return strokes.every((s) => s.isDone); },
    get progress() { return progress(); },
    get currentCheckpoints() { return strokes[idx].checkpoints; },
    get strokes() { return strokes; },

    begin(p) {
      if (this.isDone) return { ok: false };
      needBegin = false;
      const r = tryBegin(p);
      if (!r) return { ok: false, strokeIndex: idx };
      return { ok: true, ...wrap(r) };
    },
    move(p) {
      if (this.isDone) return { progress: 1 };
      if (needBegin) {
        const r = tryBegin(p);
        if (!r) return { progress: progress(), strokeIndex: idx };
        needBegin = false;
        return wrap(r);
      }
      // jari beralih ke strok lain yang belum siap: teruskan di situ
      const i = nearest(p);
      if (i >= 0 && i !== idx && strokes[i].distance(p) <= tol && strokes[idx].distance(p) > tol) {
        strokes[idx].end();
        const r = strokes[i].begin(p);
        if (r.ok) { idx = i; return wrap(r); }
      }
      return wrap(strokes[idx].move(p));
    },
    end() {
      if (this.isDone) return {};
      needBegin = false;
      return wrap(strokes[idx].end());
    },
    reset() {
      strokes.forEach((s) => s.reset());
      idx = 0;
      needBegin = false;
    },
  };
}

/** Semak data glif. Pulangkan mesej ralat, atau null jika sah. */
export function validateGlyph(glyph) {
  if (!glyph?.strokes?.length) return 'tiada strok';
  for (const [i, s] of glyph.strokes.entries()) {
    let pts;
    try {
      pts = strokePoints(s);
    } catch (e) {
      return `strok ${i + 1}: ${e.message}`;
    }
    if (!pts.length) return `strok ${i + 1}: kosong`;
    if (pts.some(([x, y]) => !(x >= 0 && x <= 100 && y >= 0 && y <= 100))) return `strok ${i + 1}: titik di luar kotak 100×100`;
  }
  return null;
}

/**
 * Muatkan glif ke tengah kotak: skala seragam supaya dimensi terbesar
 * = size (dihadkan maxScale), dipusatkan di (50, 50). Untuk hijaiyah,
 * yang dikarang pada saiz fon dan perlu dibesarkan untuk disurih.
 */
export function fitGlyph(glyph, { size = 80, maxScale = 1.8, wide = false } = {}) {
  const pts = glyph.strokes.flatMap(strokePoints);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const span = Math.max(x1 - x0, y1 - y0) || 1;
  const k = Math.min(maxScale, size / span);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const r = (v) => Math.round(v * 100) / 100;
  const tx = (x) => r(50 + (x - cx) * k);
  const ty = (y) => r(50 + (y - cy) * k);
  const mapD = (d) => d.replace(/([MLHVQCZ])([^MLHVQCZ]*)/gi, (_, cmd, args) => {
    const n = (args.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number);
    const C = cmd.toUpperCase();
    if (C === 'H') return `H${n.map(tx).join(' ')}`;
    if (C === 'V') return `V${n.map(ty).join(' ')}`;
    return C + n.map((v, i) => (i % 2 ? ty(v) : tx(v))).join(' ');
  });
  // Ketebalan garisan tulisan Arab: nipis supaya laluan jelas (pemilik: jangan tebal),
  // dan lebih nipis lagi bagi sambungan/perkataan yang hurufnya kecil (em × skala)
  const lineScale = r(0.58 * Math.min(1, Math.max(0.7, Math.sqrt(((glyph.em || 72) * k) / 130))));
  return {
    ...glyph,
    lineScale,
    // Kotak kandungan: tracer boleh guna ruang mendatar untuk perkataan lebar
    ...(wide ? { box: [tx(x0), ty(y0), tx(x1), ty(y1)] } : {}),
    strokes: glyph.strokes.map((s) => (s.dot ? { ...s, dot: [tx(s.dot[0]), ty(s.dot[1])] } : { ...s, d: mapD(s.d) })),
  };
}
