import { describe, it, expect } from 'vitest';
import { allGlyphs } from '../../src/content/glyphs/index.js';
import { validateGlyph } from '../../src/tracing/session.js';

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
