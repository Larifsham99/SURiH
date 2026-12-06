import { describe, it, expect } from 'vitest';
import { parsePath, polylineLength, resample, distToSegment } from '../../src/tracing/geometry.js';

const close = (a, b, eps = 0.01) => Math.abs(a - b) < eps;

describe('parsePath', () => {
  it('menukar garisan lurus M/L kepada titik hujung', () => {
    expect(parsePath('M10 20 L90 20')).toEqual([[10, 20], [90, 20]]);
  });

  it('memahami H dan V', () => {
    expect(parsePath('M10 10H50V40')).toEqual([[10, 10], [50, 10], [50, 40]]);
  });

  it('menyokong koordinat tersirat selepas L (tanpa huruf berulang)', () => {
    expect(parsePath('M0 0L10 0 10 10')).toEqual([[0, 0], [10, 0], [10, 10]]);
  });

  it('mensampel lengkung kubik C dari titik mula ke titik akhir', () => {
    const pts = parsePath('M0 0C0 50 100 50 100 0');
    expect(pts[0]).toEqual([0, 0]);
    expect(pts.at(-1)).toEqual([100, 0]);
    expect(pts.length).toBeGreaterThan(8);
    // titik tengah lengkung simetri berada pada x=50, y=37.5
    const mid = pts[Math.floor(pts.length / 2)];
    expect(close(mid[0], 50, 3)).toBe(true);
  });

  it('mensampel lengkung kuadratik Q', () => {
    const pts = parsePath('M0 0Q50 100 100 0');
    expect(pts.at(-1)).toEqual([100, 0]);
    expect(Math.max(...pts.map((p) => p[1]))).toBeGreaterThan(45);
  });

  it('Z menutup bentuk kembali ke titik mula', () => {
    expect(parsePath('M0 0H10V10Z').at(-1)).toEqual([0, 0]);
  });
});

describe('polylineLength', () => {
  it('mengira jumlah panjang', () => {
    expect(polylineLength([[0, 0], [3, 4], [3, 10]])).toBe(11);
  });
});

describe('resample', () => {
  it('menghasilkan titik berjarak sama termasuk kedua-dua hujung', () => {
    const pts = resample([[0, 0], [100, 0]], 10);
    expect(pts.length).toBe(11);
    expect(pts[0]).toEqual([0, 0]);
    expect(pts.at(-1)).toEqual([100, 0]);
    expect(close(pts[3][0], 30)).toBe(true);
  });

  it('mengikut selekoh polyline', () => {
    const pts = resample([[0, 0], [10, 0], [10, 10]], 5);
    expect(pts.length).toBe(5);
    expect(pts[2]).toEqual([10, 0]);
  });

  it('satu titik sahaja kekal satu titik', () => {
    expect(resample([[5, 5]], 4)).toEqual([[5, 5]]);
  });
});

describe('distToSegment', () => {
  it('jarak tegak lurus ke tengah segmen', () => {
    expect(distToSegment([5, 3], [0, 0], [10, 0])).toBe(3);
  });
  it('jarak ke hujung jika di luar segmen', () => {
    expect(distToSegment([13, 4], [0, 0], [10, 0])).toBe(5);
  });
});
