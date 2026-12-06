import { describe, it, expect } from 'vitest';
import { allGlyphs, getGlyph } from '../../src/content/glyphs/index.js';
import { validateGlyph, strokePoints } from '../../src/tracing/session.js';

describe('validateGlyph', () => {
  it('menolak strok di luar kotak 100×100', () => {
    expect(validateGlyph({ strokes: [{ d: 'M0 0L120 50' }] })).toMatch(/luar kotak/);
  });
  it('menolak glif tanpa strok', () => {
    expect(validateGlyph({ strokes: [] })).toMatch(/tiada strok/);
  });
  it('menolak laluan relatif', () => {
    expect(validateGlyph({ strokes: [{ d: 'm10 10l20 20' }] })).toMatch(/relatif/);
  });
  it('menerima glif yang sah', () => {
    expect(validateGlyph({ strokes: [{ d: 'M10 10L90 90' }, { dot: [50, 50] }] })).toBe(null);
  });
});

describe('data glif', () => {
  for (const g of allGlyphs()) {
    it(`${g.module}/${g.id} sah`, () => expect(validateGlyph(g)).toBe(null));
  }
});

describe('getGlyph (paparan aplikasi)', () => {
  const span = (g) => {
    const pts = g.strokes.flatMap(strokePoints);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  };

  it('membesarkan hijaiyah supaya mudah disurih', () => {
    for (const id of ['H2', 'H10', 'H29']) {
      const raw = allGlyphs().find((g) => g.module === 'hijaiyah' && g.id === id);
      const shown = getGlyph('hijaiyah', id);
      expect(span(shown)).toBeGreaterThan(span(raw) * 1.2);
      expect(validateGlyph(shown)).toBe(null);
    }
  });

  it('tidak mengubah glif rumi (garis panduan KSPK kekal)', () => {
    const raw = allGlyphs().find((g) => g.module === 'abc' && g.id === 'La');
    expect(getGlyph('abc', 'La').strokes).toEqual(raw.strokes);
  });
});
