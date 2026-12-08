/**
 * ENJIN MENYURIH — API awam
 *
 *   const t = createTracer(containerEl, glyph, { colors, tolerance, blank, onEvent });
 *   blank: true → tiada garis panduan (mod Tiru), hanya titik mula & dakwat yang ditulis
 *   faint: true → garis panduan dipudarkan (Latih Tubi peringkat 'Pudar')
 *   t.reset(); t.demo(); t.destroy();
 *
 * Acara (onEvent(type, detail)):
 *   'badStart'   jari mula bukan di titik hijau
 *   'strokeStart'
 *   'off'        jari tersasar jauh (sekali setiap kali tersasar)
 *   'strokeDone' { index, count }
 *   'retry'      { retries }  — strok kurang tepat, cuba lagi
 *   'complete'   semua strok siap
 *
 * Tidak bergantung pada skrin lain; boleh digunakan semula oleh semua modul.
 */
import { createGlyphSession } from './session.js';
import { attachInput } from './input.js';
import { computeView, sizeCanvas, toBox, toPx, drawGuide, drawInk, clearInk } from './renderer.js';
import { dist } from './geometry.js';
import './tracer.css';

const DEFAULT_TOLERANCE = 9; // mod "Mudah": ~9% saiz kotak
// Bajet piksel setiap kanvas: elak kanvas gergasi pada tablet resolusi tinggi
// (rasterisasi perisian pada peranti murah). ~1.5 MP masih tajam.
const MAX_CANVAS_PX = 1.5e6;

export function createTracer(container, glyph, opts = {}) {
  const colors = { main: '#7b3fe4', deep: '#5a24b8', soft: 'rgba(123,63,228,.14)', ink: 'rgba(123,63,228,.45)', inkOff: 'rgba(43,35,80,.18)', ...opts.colors };
  const emit = opts.onEvent || (() => {});
  const tolerance = opts.tolerance ?? DEFAULT_TOLERANCE;
  const session = createGlyphSession(glyph, { tolerance, ...(opts.completeRatio ? { completeRatio: opts.completeRatio } : {}), ...(opts.free ? { free: true } : {}) });

  // --- DOM ---
  container.classList.add('tracer');
  container.innerHTML = `
    <canvas class="tracer-guide" aria-hidden="true"></canvas>
    <canvas class="tracer-ink" aria-label="Ruang menyurih" role="img"></canvas>
    <div class="tracer-start" aria-hidden="true"><span></span></div>
    <div class="tracer-hand" aria-hidden="true"></div>`;
  const guide = container.querySelector('.tracer-guide');
  const ink = container.querySelector('.tracer-ink');
  const startEl = container.querySelector('.tracer-start');
  const handEl = container.querySelector('.tracer-hand');
  const gctx = guide.getContext('2d');
  const ictx = ink.getContext('2d');
  if (opts.faint) guide.style.opacity = '0.35';

  let view = null;
  let last = null;     // titik dakwat terakhir (unit kotak)
  let off = false;
  let dirty = true;
  let raf = 0;
  let demoRaf = 0;
  let destroyed = false;

  function strokeStates() {
    return session.strokes.map((s) => ({
      checkpoints: s.checkpoints,
      isDone: s.isDone,
      index: s.index,
      covered: s.covered, // mod bebas: titik semak yang sudah dilalui
      isDot: s.checkpoints.length === 1,
    }));
  }

  function placeStart() {
    if (session.isDone || !view) {
      startEl.hidden = true;
      return;
    }
    const s = session.strokes[session.strokeIndex];
    const at = s.checkpoints[Math.max(0, s.index - 1)];
    const [x, y] = toPx(view, at);
    startEl.hidden = false;
    startEl.style.transform = `translate(${x}px, ${y}px)`;
    startEl.querySelector('span').textContent = s.index === 0 && session.strokeCount > 1 ? String(session.strokeIndex + 1) : '';
    startEl.classList.toggle('is-resume', s.index > 0);
  }

  function render() {
    raf = 0;
    if (!dirty || !view || destroyed) return;
    dirty = false;
    drawGuide(gctx, view, strokeStates(), session.strokeIndex, colors, !!opts.blank);
    placeStart();
  }
  const schedule = () => {
    dirty = true;
    if (!raf) raf = requestAnimationFrame(render);
  };

  function layout() {
    const r = container.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const budget = Math.sqrt(MAX_CANVAS_PX / (r.width * r.height));
    view = computeView(r.width, r.height, Math.max(1, Math.min(window.devicePixelRatio || 1, 2, budget)), glyph.box);
    view.lw = glyph.lineScale ?? 1; // ketebalan garisan ikut saiz huruf
    sizeCanvas(guide, view);
    sizeCanvas(ink, view);
    clearInk(ictx);
    schedule();
  }
  const ro = new ResizeObserver(layout);
  ro.observe(container);
  layout();

  // --- Pengendalian hasil sesi ---
  let lastIndex = -1;
  function handle(r) {
    if (!r) return;
    if (r.strokeDone) {
      clearInk(ictx);
      emit('strokeDone', { index: r.doneIndex, count: session.strokeCount });
    }
    if (r.glyphDone) {
      last = null;
      emit('complete', {});
    }
    if (r.retry) {
      clearInk(ictx);
      last = null;
      emit('retry', { retries: session.retries });
    }
    if (r.off && !off) emit('off', {});
    off = !!r.off;
    const idx = session.strokeIndex * 1000 + Math.round((session.strokes[session.strokeIndex]?.progress ?? 0) * 999);
    if (idx !== lastIndex || r.strokeDone || r.retry) {
      lastIndex = idx;
      schedule();
    }
  }

  function feedTo(p) {
    // Padatkan pergerakan laju supaya tiada titik semak "terlompat"
    const step = tolerance / 2;
    const d = last ? dist(last, p) : 0;
    const n = Math.max(1, Math.ceil(d / step));
    for (let k = 1; k <= n; k++) {
      const q = last ? [last[0] + ((p[0] - last[0]) * k) / n, last[1] + ((p[1] - last[1]) * k) / n] : p;
      handle(session.move(q));
      if (session.isDone) break;
    }
  }

  const detach = attachInput(ink, {
    down(px) {
      if (!view || session.isDone) return;
      stopDemo();
      const p = toBox(view, px);
      const r = session.begin(p);
      if (!r.ok) {
        last = null;
        startEl.classList.remove('is-nudge');
        void startEl.offsetWidth; // mulakan semula animasi
        startEl.classList.add('is-nudge');
        emit('badStart', {});
        return;
      }
      last = p;
      off = false;
      emit('strokeStart', { index: session.strokeIndex });
      handle(r);
    },
    move(px) {
      if (!view || !last || session.isDone) return;
      const p = toBox(view, px);
      const prev = last;
      feedTo(p);
      if (last) drawInk(ictx, view, prev, p, off ? colors.inkOff : colors.ink);
      if (last) last = p;
    },
    up() {
      if (!last) return;
      last = null;
      clearInk(ictx);
      handle(session.end());
      schedule();
    },
  });

  // --- Demo tangan bayang: tunjuk cara menyurih strok semasa ---
  function stopDemo() {
    if (demoRaf) cancelAnimationFrame(demoRaf);
    demoRaf = 0;
    handEl.classList.remove('is-on');
  }

  function demo() {
    if (!view || session.isDone) return;
    stopDemo();
    const cps = session.currentCheckpoints;
    const dur = Math.max(900, cps.length * 55);
    const t0 = performance.now();
    handEl.classList.add('is-on');
    const tick = (t) => {
      const f = Math.min(1, (t - t0) / dur);
      const pos = cps[Math.min(cps.length - 1, Math.floor(f * (cps.length - 1)))];
      const [x, y] = toPx(view, pos);
      handEl.style.transform = `translate(${x}px, ${y}px)`;
      if (f < 1) demoRaf = requestAnimationFrame(tick);
      else setTimeout(stopDemo, 350);
    };
    demoRaf = requestAnimationFrame(tick);
  }

  return {
    session,
    demo,
    reset() {
      stopDemo();
      session.reset();
      last = null;
      clearInk(ictx);
      schedule();
    },
    destroy() {
      destroyed = true;
      stopDemo();
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      detach();
      container.classList.remove('tracer');
      container.innerHTML = '';
    },
  };
}
