import { describe, it, expect } from 'vitest';
import { createStrokeEvaluator } from '../../src/tracing/evaluator.js';
import { resample } from '../../src/tracing/geometry.js';

// Garisan mendatar 10→90 pada y=50
const LINE = [[10, 50], [90, 50]];
const OPTS = { tolerance: 8, spacing: 4, completeRatio: 0.8 };

/** Gerakkan jari di sepanjang titik (padat, setiap 1 unit) */
function drag(ev, from, to, { dy = 0 } = {}) {
  let last;
  for (const p of resample([from, to], 1)) last = ev.move([p[0], p[1] + dy]);
  return last;
}

describe('createStrokeEvaluator', () => {
  it('menyurih penuh mengikut arah → selesai', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    expect(ev.begin([10, 50]).ok).toBe(true);
    const r = drag(ev, [10, 50], [90, 50]);
    expect(r.done).toBe(true);
    expect(ev.progress).toBe(1);
  });

  it('menerima jari yang sedikit tersasar dalam toleransi', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    expect(ev.begin([11, 56]).ok).toBe(true);
    expect(drag(ev, [10, 50], [90, 50], { dy: 6 }).done).toBe(true);
  });

  it('menolak permulaan yang jauh dari titik mula', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    expect(ev.begin([50, 50]).ok).toBe(false);
  });

  it('arah terbalik tidak bermula (perlu mula di titik hijau)', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    expect(ev.begin([90, 50]).ok).toBe(false);
  });

  it('tanpa begin, gerakan tidak menambah kemajuan', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    drag(ev, [10, 50], [90, 50]);
    expect(ev.progress).toBe(0);
  });

  it('jari diangkat di tengah — kemajuan dikekalkan dan boleh disambung', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    ev.begin([10, 50]);
    drag(ev, [10, 50], [50, 50]);
    ev.end();
    const kept = ev.progress;
    expect(kept).toBeGreaterThan(0.4);
    expect(kept).toBeLessThan(1);
    expect(ev.begin([50, 50]).ok).toBe(true); // sambung dari titik terakhir
    expect(drag(ev, [50, 50], [90, 50]).done).toBe(true);
  });

  it('gerakan jauh dari laluan ditandakan "off" dan tidak menambah kemajuan', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    ev.begin([10, 50]);
    const before = ev.progress;
    const r = ev.move([30, 85]);
    expect(r.off).toBe(true);
    expect(ev.progress).toBe(before);
  });

  it('melompat terlalu jauh ke hadapan tidak dikira', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    ev.begin([10, 50]);
    ev.move([90, 50]);
    expect(ev.progress).toBeLessThan(0.2);
  });

  it('sampai ke hujung tetapi banyak titik terlepas → cuba lagi, kemajuan diset semula', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    ev.begin([10, 57]);
    let r;
    // jari melompat-lompat & tersasar 7 unit: hanya setiap titik semak ke-4 tersentuh
    for (const [x, y] of ev.checkpoints.filter((_, i) => i % 4 === 0)) r = ev.move([x, y + 7]);
    expect(r.done).toBe(false);
    expect(r.retry).toBe(true);
    expect(ev.progress).toBe(0);
  });

  it('strok titik (contoh titik huruf ب) selesai dengan satu sentuhan berhampiran', () => {
    const ev = createStrokeEvaluator([[50, 80]], OPTS);
    const r = ev.begin([53, 83]);
    expect(r.ok).toBe(true);
    expect(r.done).toBe(true);
  });

  it('strok titik menolak sentuhan yang jauh', () => {
    const ev = createStrokeEvaluator([[50, 80]], OPTS);
    expect(ev.begin([50, 40]).ok).toBe(false);
  });

  it('reset mengosongkan kemajuan', () => {
    const ev = createStrokeEvaluator(LINE, OPTS);
    ev.begin([10, 50]);
    drag(ev, [10, 50], [40, 50]);
    ev.reset();
    expect(ev.progress).toBe(0);
  });

  it('bulatan tertutup: hujung = mula, tetap perlu dilalui sepenuhnya', () => {
    const circle = Array.from({ length: 41 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
      return [50 + 35 * Math.cos(a), 50 + 35 * Math.sin(a)];
    });
    const ev = createStrokeEvaluator(circle, OPTS);
    ev.begin([50, 15]);
    // sedikit sahaja kemudian kembali ke titik mula — tidak boleh dikira siap
    ev.move([55, 15.5]);
    const r = ev.move([50, 15]);
    expect(r.done).toBe(false);
    let last;
    for (const p of resample(circle, 1)) last = ev.move(p);
    expect(last.done).toBe(true);
  });
});
