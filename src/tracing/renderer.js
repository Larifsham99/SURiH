/**
 * Pelukis kanvas. Semua lukisan dalam unit kotak glif (100×100);
 * `view` memetakan kotak ke piksel kanvas.
 *
 * Lapisan panduan (dilukis semula hanya bila kemajuan berubah):
 *   trek lembut → strok siap (padu) → strok semasa: bahagian siap (padu)
 *   + baki bertitik + anak panah arah → strok akan datang (bertitik pudar)
 * Lapisan dakwat: kesan jari kanak-kanak (sementara).
 */

const TRACK_W = 13;
const SOLID_W = 7;
const DOT_W = 2.6;
const INK_W = 5;

export function computeView(w, h, dpr, box) {
  const size = Math.min(w, h) * 0.88;
  const view = { w, h, dpr, scale: size / 100, ox: (w - size) / 2, oy: (h - size) / 2 };
  if (!box) return view;
  // Perkataan lebar: besarkan guna lebar papan, tinggi tidak melebihi had asal (80 unit)
  const pad = 7;
  const [x0, y0, x1, y1] = box;
  const cw = x1 - x0 + pad * 2;
  const ch = Math.max(y1 - y0 + pad * 2, 1);
  const base = view.scale;
  const k = Math.max(base, Math.min((w * 0.9) / cw, (base * 88) / ch, base * 1.6));
  return { ...view, scale: k, ox: w / 2 - ((x0 + x1) / 2) * k, oy: h / 2 - ((y0 + y1) / 2) * k };
}

export function toPx(view, [x, y]) {
  return [view.ox + x * view.scale, view.oy + y * view.scale];
}

export function toBox(view, [px, py]) {
  return [(px - view.ox) / view.scale, (py - view.oy) / view.scale];
}

export function sizeCanvas(canvas, view) {
  canvas.width = Math.round(view.w * view.dpr);
  canvas.height = Math.round(view.h * view.dpr);
  canvas.style.width = `${view.w}px`;
  canvas.style.height = `${view.h}px`;
}

function boxTransform(ctx, view) {
  const k = view.dpr * view.scale;
  ctx.setTransform(k, 0, 0, k, view.dpr * view.ox, view.dpr * view.oy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function polyline(ctx, pts, from = 0, to = pts.length - 1) {
  if (to - from < 1) return;
  ctx.beginPath();
  ctx.moveTo(pts[from][0], pts[from][1]);
  for (let k = from + 1; k <= to; k++) ctx.lineTo(pts[k][0], pts[k][1]);
  ctx.stroke();
}

function arrowHead(ctx, a, b, color, lw = 1) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  ctx.save();
  ctx.translate(a[0], a[1]);
  ctx.rotate(ang);
  ctx.scale(lw, lw);
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(3.6, 0);
  ctx.lineTo(-2.4, -3.2);
  ctx.lineTo(-1.2, 0);
  ctx.lineTo(-2.4, 3.2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

/**
 * @param strokes [{ checkpoints, isDone, index, isDot }]
 * @param current indeks strok semasa
 * @param colors { main, deep, soft }
 */
/** Mod "Tiru": tiada panduan — lukis hanya bahagian yang sudah ditulis anak. */
function drawWritten(ctx, strokes, current, colors, lw = 1) {
  ctx.strokeStyle = colors.main;
  ctx.fillStyle = colors.main;
  ctx.lineWidth = SOLID_W * lw;
  strokes.forEach((s, i) => {
    const pts = s.checkpoints;
    if (s.isDot) {
      if (!s.isDone) return;
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], 4.6 * lw, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const reached = s.isDone ? pts.length - 1 : i === current ? s.index - 1 : 0;
    if (reached > 0) polyline(ctx, pts, 0, reached);
  });
}

export function drawGuide(ctx, view, strokes, current, colors, blank = false) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  boxTransform(ctx, view);
  const lw = view.lw ?? 1; // skala ketebalan band (glif kecil = garisan lebih nipis)
  const lg = Math.min(1, Math.max(0.75, lw * 1.6)); // arahan (anak panah, garis titik) kekal jelas
  const ld = Math.min(1, Math.max(0.5, lw * 1.3)); // bulatan titik huruf: kecil sedikit supaya titik rapat tidak bertindih
  if (blank) return drawWritten(ctx, strokes, current, colors, lw);

  // 1. Trek lembut semua strok
  ctx.strokeStyle = colors.soft;
  ctx.fillStyle = colors.soft;
  ctx.lineWidth = TRACK_W * lw;
  for (const s of strokes) {
    if (s.isDot) {
      ctx.beginPath();
      ctx.arc(s.checkpoints[0][0], s.checkpoints[0][1], Math.max(TRACK_W * lw, 4.6 * ld * 2) / 2, 0, Math.PI * 2);
      ctx.fill();
    } else polyline(ctx, s.checkpoints);
  }

  // 2. Setiap strok mengikut keadaan
  strokes.forEach((s, i) => {
    const pts = s.checkpoints;
    if (s.isDot) {
      const [x, y] = pts[0];
      ctx.beginPath();
      ctx.arc(x, y, (s.isDone ? 4.6 : 3.6) * ld, 0, Math.PI * 2);
      if (s.isDone) {
        ctx.fillStyle = colors.main;
        ctx.fill();
      } else {
        ctx.setLineDash([0.1, 2.6 * ld]);
        ctx.strokeStyle = colors.main;
        ctx.globalAlpha = i === current ? 1 : 0.4;
        ctx.lineWidth = 1.6 * ld;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
      }
      return;
    }
    if (s.isDone) {
      ctx.strokeStyle = colors.main;
      ctx.lineWidth = SOLID_W * lw;
      polyline(ctx, pts);
      return;
    }
    const reached = s.covered ? 0 : i === current ? s.index - 1 : 0; // titik semak terakhir yang dikena
    if (s.covered) {
      // mod bebas: lukis bahagian yang sudah dilalui (apa-apa arah/urutan)
      ctx.strokeStyle = colors.main;
      ctx.lineWidth = SOLID_W * lw;
      ctx.beginPath();
      for (let k = 0; k < pts.length - 1; k++) {
        if (!s.covered[k] || !s.covered[k + 1]) continue;
        ctx.moveTo(pts[k][0], pts[k][1]);
        ctx.lineTo(pts[k + 1][0], pts[k + 1][1]);
      }
      ctx.stroke();
    } else if (reached > 0) {
      ctx.strokeStyle = colors.main;
      ctx.lineWidth = SOLID_W * lw;
      polyline(ctx, pts, 0, reached);
    }
    ctx.globalAlpha = i === current ? 1 : 0.35;
    ctx.setLineDash([0.1, 4 * lg]);
    ctx.strokeStyle = colors.main;
    ctx.lineWidth = DOT_W * lg;
    polyline(ctx, pts, Math.max(0, reached), pts.length - 1);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    if (i === current) {
      // Anak panah arah: 3 di hadapan kemajuan semasa
      let count = 0;
      for (let k = Math.max(reached, 0) + 3; k < pts.length - 2 && count < 3; k += 6, count++) {
        arrowHead(ctx, pts[k], pts[k + 1], colors.deep, lg);
      }
    }
  });
}

export function clearInk(ctx) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

export function drawInk(ctx, view, a, b, color) {
  boxTransform(ctx, view);
  ctx.strokeStyle = color;
  ctx.lineWidth = INK_W * (view.lw ?? 1);
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.stroke();
}
