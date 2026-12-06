/**
 * Sesi glif — mengurus beberapa strok mengikut urutan.
 * Glif: { id, dir?, strokes: [ { d: 'M.. L..' } | { dot: [x, y] } ] }
 */
import { parsePath } from './geometry.js';
import { createStrokeEvaluator } from './evaluator.js';

export function strokePoints(stroke) {
  return stroke.dot ? [stroke.dot] : parsePath(stroke.d);
}

export function createGlyphSession(glyph, options = {}) {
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
