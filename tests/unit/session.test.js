import { describe, it, expect } from 'vitest';
import { createGlyphSession } from '../../src/tracing/session.js';
import { resample } from '../../src/tracing/geometry.js';

const A = {
  id: 'abc/UA',
  strokes: [{ d: 'M50 10L20 90' }, { d: 'M50 10L80 90' }, { d: 'M32 60H68' }],
};
const BA = {
  id: 'hijaiyah/H2',
  strokes: [{ d: 'M85 40C85 70 15 70 15 40' }, { dot: [50, 82] }],
};
const OPTS = { tolerance: 8 };

/** Surih satu gerak isyarat; kumpul semua acara penting */
function trace(s, pts) {
  const first = s.begin(pts[0]);
  if (!first.ok) return first;
  const seen = { ok: true, strokeDone: first.strokeDone, glyphDone: first.glyphDone };
  for (const p of resample(pts, 1)) {
    const r = s.move(p);
    seen.strokeDone ||= r.strokeDone;
    seen.glyphDone ||= r.glyphDone;
  }
  s.end();
  return seen;
}

describe('createGlyphSession', () => {
  it('strok kedua tidak boleh dimulakan sebelum strok pertama siap', () => {
    const s = createGlyphSession(A, OPTS);
    expect(s.begin([32, 60]).ok).toBe(false);
    expect(s.strokeIndex).toBe(0);
  });

  it('menyelesaikan huruf A mengikut urutan strok', () => {
    const s = createGlyphSession(A, OPTS);
    expect(trace(s, [[50, 10], [20, 90]]).strokeDone).toBe(true);
    expect(s.strokeIndex).toBe(1);
    expect(trace(s, [[50, 10], [80, 90]]).strokeDone).toBe(true);
    const last = trace(s, [[32, 60], [68, 60]]);
    expect(last.glyphDone).toBe(true);
    expect(s.isDone).toBe(true);
  });

  it('kemajuan keseluruhan meningkat ikut strok', () => {
    const s = createGlyphSession(A, OPTS);
    trace(s, [[50, 10], [20, 90]]);
    expect(s.progress).toBeCloseTo(1 / 3, 2);
  });

  it('huruf ب: lengkung dahulu, kemudian titik', () => {
    const s = createGlyphSession(BA, OPTS);
    expect(s.begin([50, 82]).ok).toBe(false); // titik belum boleh
    trace(s, [[85, 40], [80, 58], [50, 62], [20, 58], [15, 40]]);
    expect(s.strokeIndex).toBe(1);
    const r = s.begin([51, 80]);
    expect(r.ok).toBe(true);
    expect(r.glyphDone).toBe(true);
  });

  it('mengira percubaan "cuba lagi" bagi strok semasa', () => {
    const s = createGlyphSession(A, OPTS);
    const cps = s.currentCheckpoints;
    for (let attempt = 0; attempt < 2; attempt++) {
      s.begin([cps[0][0] + 7, cps[0][1]]);
      for (const [x, y] of cps.filter((_, i) => i % 4 === 0 || i === cps.length - 1)) s.move([x + 7, y]);
      s.end();
    }
    expect(s.retries).toBe(2);
  });

  it('selepas strok siap, gerakan seterusnya tidak mengganggu strok baharu kecuali bermula di titik mulanya', () => {
    const L = { strokes: [{ d: 'M20 20V80' }, { d: 'M20 80H80' }, { d: 'M80 20V50' }] };
    const s = createGlyphSession(L, OPTS);
    // satu gerak isyarat: turun kemudian terus ke kanan (huruf L tanpa angkat jari)
    const r = trace(s, [[20, 20], [20, 80], [80, 80]]);
    expect(r.strokeDone).toBe(true);
    expect(s.strokeIndex).toBe(2); // strok 2 bersambung tanpa angkat jari
    // strok 3 bermula jauh — melintas di situ tanpa begin di titik mula tidak dikira
    const s2 = createGlyphSession(L, OPTS);
    trace(s2, [[20, 20], [20, 80], [40, 50], [80, 30]]);
    expect(s2.strokeIndex).toBe(1);
    expect(s2.strokes[2].progress).toBe(0);
    expect(s2.progress).toBeLessThan(0.5);
  });

  it('reset kembali ke strok pertama', () => {
    const s = createGlyphSession(A, OPTS);
    trace(s, [[50, 10], [20, 90]]);
    s.reset();
    expect(s.strokeIndex).toBe(0);
    expect(s.progress).toBe(0);
  });
});

describe('sesi bebas (tulisan Arab)', () => {
  const glyph = { strokes: [{ d: 'M10 50L90 50' }, { dot: [50, 80] }] };
  const trace = (s, from, to) => {
    for (let t = 0; t <= 1.0001; t += 0.02) {
      const p = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
      if (t === 0) s.begin(p); else s.move(p);
    }
    return s.end();
  };

  it('terima arah terbalik dan urutan strok berbeza', () => {
    const s = createGlyphSession(glyph, { free: true, tolerance: 8 });
    expect(s.begin([50, 80]).ok).toBe(true); // titik dahulu
    s.end();
    trace(s, [90, 50], [10, 50]); // kiri ke kanan terbalik
    expect(s.isDone).toBe(true);
  });

  it('boleh mula di tengah strok', () => {
    const s = createGlyphSession(glyph, { free: true, tolerance: 8 });
    trace(s, [50, 50], [10, 50]);
    trace(s, [50, 50], [90, 50]);
    expect(s.strokes[0].isDone).toBe(true);
  });

  it('tolak sentuhan jauh dari laluan', () => {
    const s = createGlyphSession(glyph, { free: true, tolerance: 8 });
    expect(s.begin([50, 10]).ok).toBe(false);
  });

  it('belum siap jika hujung strok belum disentuh', () => {
    const s = createGlyphSession(glyph, { free: true, tolerance: 8 });
    trace(s, [20, 50], [75, 50]); // tidak sampai kedua-dua hujung
    expect(s.strokes[0].isDone).toBe(false);
    trace(s, [75, 50], [90, 50]);
    trace(s, [20, 50], [10, 50]);
    expect(s.strokes[0].isDone).toBe(true);
  });
});
