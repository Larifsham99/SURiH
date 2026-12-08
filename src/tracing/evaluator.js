/**
 * Penilai strok — teras "tidak menghukum".
 *
 * Strok ditukar kepada titik semak berjarak sama. Jari mesti melalui
 * titik semak MENGIKUT URUTAN (jadi arah & titik mula dihormati), dalam
 * radius toleransi. Tiada markah dipaparkan:
 *   - jari terangkat  → kemajuan dikekalkan, boleh disambung
 *   - tersasar jauh   → `off` (UI beri petunjuk lembut), tiada kemajuan
 *   - sampai hujung tetapi banyak titik terlepas → `retry` (cuba lagi)
 */
import { resample, dist, distToSegment } from './geometry.js';

const DEFAULTS = {
  tolerance: 8,       // radius (unit kotak 100) untuk "kena" titik semak
  spacing: 4,         // jarak antara titik semak
  completeRatio: 0.8, // nisbah titik semak yang mesti dikena
  lookahead: 4,       // berapa titik semak boleh dilangkau sekali gus
  startFactor: 1.25,  // titik mula lebih pemurah
  offFactor: 2,       // > tolerance*offFactor dari laluan = tersasar
};

export function createStrokeEvaluator(points, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const cps = points.length === 1 ? [[...points[0]]] : resample(points, o.spacing);
  const n = cps.length;
  let next = 0;   // indeks titik semak seterusnya
  let hits = 0;   // titik semak yang benar-benar dikena
  let active = false;

  const state = (extra = {}) => ({ progress: next / n, off: false, done: next >= n, retry: false, ...extra });

  function offPath(p) {
    if (n === 1) return dist(p, cps[0]) > o.tolerance * o.offFactor;
    const from = Math.max(0, next - 2);
    const to = Math.min(n - 1, next + o.lookahead);
    let best = Infinity;
    for (let k = from; k < to; k++) best = Math.min(best, distToSegment(p, cps[k], cps[k + 1]));
    return best > o.tolerance * o.offFactor;
  }

  function advance(p) {
    const to = Math.min(n - 1, next + o.lookahead);
    let j = -1;
    for (let k = next; k <= to; k++) if (dist(p, cps[k]) <= o.tolerance) j = k;
    if (j < 0) return state({ off: offPath(p) });

    for (let k = next; k <= j; k++) if (dist(p, cps[k]) <= o.tolerance) hits++;
    next = j + 1;

    if (next < n) return state();
    active = false;
    if (hits / n >= o.completeRatio) return state({ done: true });
    reset();
    return state({ retry: true });
  }

  function reset() {
    next = 0;
    hits = 0;
    active = false;
  }

  return {
    checkpoints: cps,
    get progress() { return next / n; },
    get index() { return next; },
    get isDone() { return next >= n; },

    /** Jari mula menyentuh. ok=false jika bukan di titik mula / titik sambungan. */
    begin(p) {
      if (next >= n) return state({ ok: false });
      const anchor = cps[Math.max(0, next - 1)];
      const tol = o.tolerance * o.startFactor;
      if (dist(p, anchor) > tol && dist(p, cps[next]) > tol) return { ...state(), ok: false };
      active = true;
      return { ...advance(p), ok: true };
    },

    move(p) {
      if (!active) return state();
      return advance(p);
    },

    end() {
      active = false;
      return state();
    },

    reset,
  };
}

/**
 * Penilai BEBAS (tulisan Arab, atas arahan pemilik): tidak mewajibkan titik mula,
 * arah atau urutan. Setiap titik semak yang dilalui jari (dalam toleransi) ditanda;
 * strok siap bila hampir semua (>= 95%) dilalui termasuk kedua-dua hujung. Tiada `retry`.
 */
export function createFreeStrokeEvaluator(points, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const cps = points.length === 1 ? [[...points[0]]] : resample(points, o.spacing);
  const n = cps.length;
  const covered = new Array(n).fill(false);
  let count = 0;
  let done = false;
  let active = false;

  const state = (extra = {}) => ({ progress: done ? 1 : count / n, off: false, done, retry: false, ...extra });

  function distance(p) {
    if (n === 1) return dist(p, cps[0]);
    let best = Infinity;
    for (let k = 0; k < n - 1; k++) best = Math.min(best, distToSegment(p, cps[k], cps[k + 1]));
    return best;
  }

  function mark(p) {
    for (let k = 0; k < n; k++) {
      if (!covered[k] && dist(p, cps[k]) <= o.tolerance) {
        covered[k] = true;
        count++;
      }
    }
    // Mesti benar-benar lengkap: >= 95% dilalui DAN kedua-dua hujung strok disentuh
    if (!done && count / n >= Math.max(o.completeRatio, 0.95) && covered[0] && covered[n - 1]) {
      done = true;
      active = false;
      covered.fill(true);
      count = n;
      return state();
    }
    return state({ done: false, off: distance(p) > o.tolerance * o.offFactor });
  }

  function reset() {
    covered.fill(false);
    count = 0;
    done = false;
    active = false;
  }

  return {
    checkpoints: cps,
    covered,
    distance,
    get progress() { return done ? 1 : count / n; },
    get index() { return done ? n : 0; },
    get isDone() { return done; },

    /** Sentuhan di mana-mana berhampiran laluan diterima. */
    begin(p) {
      if (done) return state({ ok: false });
      if (distance(p) > o.tolerance * o.offFactor) return { ...state(), ok: false };
      active = true;
      return { ...mark(p), ok: true };
    },
    move(p) {
      if (!active || done) return { ...state(), done: false };
      return mark(p);
    },
    end() {
      active = false;
      return { ...state(), done: false };
    },
    reset,
  };
}
