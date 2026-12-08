import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { matchSketch } from '../../src/tracing/sketch-match.js';
import { strokePoints } from '../../src/tracing/session.js';

const G = JSON.parse(readFileSync(new URL('../../src/content/glyphs/hijaiyah.json', import.meta.url), 'utf8'));
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// Lakaran "kanak-kanak": lebih kecil, teralih, senget sedikit, bergoyang
function kid(glyph, rnd, { scale = 0.6, dx = 12, dy = 8, tilt = 0.12 } = {}) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  return glyph.strokes.map((st) => strokePoints(st).map(([x, y]) => {
    const X = (x - 50) * scale, Y = (y - 50) * scale;
    return [50 + dx + X * c - Y * s + (rnd() - 0.5) * 2, 50 + dy + X * s + Y * c + (rnd() - 0.5) * 2];
  }));
}

describe('matchSketch (lakaran bebas, longgar)', () => {
  it('menerima huruf yang dilukis kecil, teralih & senget', () => {
    for (const id of ['H1', 'H2', 'H5', 'H11', 'H24', 'H27', 'H30']) {
      expect(matchSketch(G[id], kid(G[id], seeded(id.length * 31))).ok, id).toBe(true);
    }
  });

  it('menolak huruf yang jauh berbeza', () => {
    expect(matchSketch(G.H1, kid(G.H2, seeded(3))).ok).toBe(false); // Ba bukan Alif
    expect(matchSketch(G.H2, kid(G.H1, seeded(3))).ok).toBe(false); // Alif bukan Ba
    expect(matchSketch(G.H5, kid(G.H24, seeded(3))).ok).toBe(false);
  });

  it('menolak contengan memenuhi kotak', () => {
    const rnd = seeded(9);
    const scribble = [Array.from({ length: 200 }, () => [rnd() * 100, rnd() * 100])];
    expect(matchSketch(G.H2, scribble).ok).toBe(false);
  });

  it('kosong / titik kecil = belum melukis', () => {
    expect(matchSketch(G.H2, []).empty).toBe(true);
    expect(matchSketch(G.H2, [[[50, 50], [52, 51]]]).empty).toBe(true);
  });
});
