/**
 * PAD LAKARAN BEBAS — Latih & Uji hijaiyah (peringkat Tiru, Sendiri, soalan Tulis)
 *
 *   const pad = createSketch(containerEl, glyph, { colors, onEvent });
 *   pad.check()  → { ok, score, empty }  (padanan longgar, lihat sketch-match.js)
 *   pad.clear(); pad.hint(); pad.destroy(); pad.empty
 *
 * Tiada titik mula, tiada garis panduan, tiada urutan strok: anak lukis di mana-mana.
 * Acara: onEvent('draw') pada setiap strok baharu.
 */
import { attachInput } from './input.js';
import { computeView, sizeCanvas, toBox, clearInk } from './renderer.js';
import { strokePoints } from './session.js';
import { matchSketch } from './sketch-match.js';
import './tracer.css';

const MAX_CANVAS_PX = 1.5e6;
const INK_W = 6;
const HINT_W = 12;

export function createSketch(container, glyph, opts = {}) {
  const colors = { main: '#7b3fe4', soft: 'rgba(123,63,228,.14)', ...opts.colors };
  const emit = opts.onEvent || (() => {});

  container.classList.add('tracer', 'sketch');
  container.innerHTML = `
    <canvas class="tracer-guide" aria-hidden="true"></canvas>
    <canvas class="tracer-ink" aria-label="Ruang melukis huruf" role="img"></canvas>`;
  const guide = container.querySelector('.tracer-guide');
  const ink = container.querySelector('.tracer-ink');
  const gctx = guide.getContext('2d');
  const ictx = ink.getContext('2d');

  let view = null;
  let strokes = [];   // [[ [x,y], ... ], ...] dalam unit kotak
  let cur = null;
  let hinted = false;

  function pen(ctx, color, width) {
    const k = view.dpr * view.scale;
    ctx.setTransform(k, 0, 0, k, view.dpr * view.ox, view.dpr * view.oy);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
  }

  function line(ctx, pts, width) {
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], width / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.stroke();
  }

  function redraw() {
    if (!view) return;
    clearInk(ictx);
    pen(ictx, colors.main, INK_W);
    for (const s of strokes) line(ictx, s, INK_W);
    clearInk(gctx);
    if (hinted) {
      pen(gctx, colors.soft, HINT_W);
      for (const s of glyph.strokes) line(gctx, strokePoints(s), s.dot ? HINT_W * 1.3 : HINT_W);
    }
  }

  function layout() {
    const r = container.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const budget = Math.sqrt(MAX_CANVAS_PX / (r.width * r.height));
    view = computeView(r.width, r.height, Math.max(1, Math.min(window.devicePixelRatio || 1, 2, budget)));
    sizeCanvas(guide, view);
    sizeCanvas(ink, view);
    redraw();
  }
  const ro = new ResizeObserver(layout);
  ro.observe(container);
  layout();

  const detach = attachInput(ink, {
    down(px) {
      if (!view) return;
      cur = [toBox(view, px)];
      strokes.push(cur);
      pen(ictx, colors.main, INK_W);
      line(ictx, cur, INK_W);
      emit('draw', { count: strokes.length });
    },
    move(px) {
      if (!view || !cur) return;
      const p = toBox(view, px);
      const a = cur.at(-1);
      cur.push(p);
      pen(ictx, colors.main, INK_W);
      line(ictx, [a, p], INK_W);
    },
    up() {
      cur = null;
    },
  });

  return {
    get empty() { return strokes.length === 0; },
    check: () => matchSketch(glyph, strokes),
    clear() {
      strokes = [];
      cur = null;
      redraw();
    },
    /** Tunjuk bentuk huruf pudar sebagai bantuan (selepas beberapa cubaan) */
    hint() {
      hinted = true;
      redraw();
    },
    destroy() {
      ro.disconnect();
      detach();
      container.classList.remove('tracer', 'sketch');
      container.innerHTML = '';
    },
  };
}
