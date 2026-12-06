import { describe, it, expect } from 'vitest';
import { fitGlyph, strokePoints, validateGlyph } from '../../src/tracing/session.js';

const bbox = (g) => {
  const pts = g.strokes.flatMap(strokePoints);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

describe('fitGlyph', () => {
  const small = { strokes: [{ d: 'M40 40L60 40' }, { d: 'M40 40L40 50' }, { dot: [50, 55] }] };

  it('membesarkan glif kecil supaya dimensi terbesar = saiz sasaran', () => {
    const f = fitGlyph(small, { size: 80, maxScale: 10 });
    const b = bbox(f);
    expect(b.x1 - b.x0).toBeCloseTo(80, 5);
  });

  it('memusatkan glif di (50, 50)', () => {
    const b = bbox(fitGlyph(small, { size: 80, maxScale: 10 }));
    expect((b.x0 + b.x1) / 2).toBeCloseTo(50, 5);
    expect((b.y0 + b.y1) / 2).toBeCloseTo(50, 5);
  });

  it('mengekalkan nisbah (skala seragam)', () => {
    const b = bbox(fitGlyph(small, { size: 80, maxScale: 10 }));
    expect((b.y1 - b.y0) / (b.x1 - b.x0)).toBeCloseTo(15 / 20, 5);
  });

  it('menghadkan pembesaran kepada maxScale', () => {
    const b = bbox(fitGlyph(small, { size: 80, maxScale: 2 }));
    expect(b.x1 - b.x0).toBeCloseTo(40, 5);
  });

  it('mengekalkan urutan, arah strok dan jenis titik', () => {
    const f = fitGlyph(small, { size: 80, maxScale: 10 });
    expect(f.strokes).toHaveLength(3);
    expect(f.strokes[2].dot).toBeDefined();
    const s0 = strokePoints(f.strokes[0]);
    expect(s0[0][0]).toBeLessThan(s0.at(-1)[0]); // masih kiri → kanan
  });

  it('hasil kekal sah', () => {
    expect(validateGlyph(fitGlyph(small))).toBe(null);
  });
});
