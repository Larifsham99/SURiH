/**
 * Lembaran semakan strok (alat dalaman).
 *   /tools/glyph-sheet.html?m=abc   (garisan | abc | nombor | hijaiyah | bentuk)
 * Setiap kad: huruf rujukan fon (samar), garis panduan, strok bernombor
 * dengan titik mula dan anak panah arah. Untuk pengesahan bentuk & urutan.
 */
import '@fontsource/andika/latin-700.css';
import '@fontsource/noto-naskh-arabic/arabic-700.css';
import '../src/styles/tokens.css';
import { allGlyphs } from '../src/content/glyphs/index.js';
import { MODULES } from '../src/content/modules.js';
import { strokePoints } from '../src/tracing/session.js';
import { resample } from '../src/tracing/geometry.js';
import { loadRefFonts, refText } from './ref.js';

const COLORS = ['#7b3fe4', '#e8344e', '#14b8c4', '#ff8a2b', '#3d7bf0'];
const q = new URLSearchParams(location.search);
const m = q.get('m') || 'abc';
const GRID = q.has('grid'); // grid 10 unit untuk mengukur bentuk
const SIZE = Number(q.get('size')) || 150;
const mod = MODULES.find((x) => x.id === m);
const have = allGlyphs().filter((g) => g.module === m);
// ?all — paparkan juga item yang belum ada data (untuk mengarang)
const list = q.has('all')
  ? mod.items.map((it) => have.find((g) => g.id === it.id) || { module: m, id: it.id, strokes: [] })
  : have;

function gridLines() {
  let out = '';
  for (let v = 0; v <= 100; v += 10) {
    const a = v % 50 ? 0.08 : 0.2;
    out += `<line x1="${v}" x2="${v}" y1="0" y2="100" stroke="rgba(43,35,80,${a})" stroke-width=".3"/>`;
    out += `<line y1="${v}" y2="${v}" x1="0" x2="100" stroke="rgba(43,35,80,${a})" stroke-width=".3"/>`;
  }
  return out;
}

function card(g) {
  const item = mod.items.find((i) => i.id === g.id);
  const ref = refText(item, GRID ? 0.32 : 0.12);
  const lower = g.id.startsWith('L');
  const lines = m === 'abc'
    ? (lower ? [10, 38, 72, 94] : [14, 86]).map((y) => `<line x1="0" x2="100" y1="${y}" y2="${y}" stroke="rgba(43,35,80,.12)" stroke-width=".4"/>`).join('')
    : '';
  const strokes = g.strokes.map((s, i) => {
    const c = COLORS[i % COLORS.length];
    const pts = strokePoints(s);
    if (s.dot) return `<circle cx="${s.dot[0]}" cy="${s.dot[1]}" r="3.4" fill="${c}"/>${num(s.dot, i, c)}`;
    const d = `M${pts.map((p) => p.join(' ')).join('L')}`;
    const rs = resample(pts, 3);
    const arrows = [0.35, 0.7].map((f) => {
      const k = Math.min(rs.length - 2, Math.floor(rs.length * f));
      const [a, b] = [rs[k], rs[k + 1]];
      const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      return `<path d="M3 0L-2 -2.8L-1 0L-2 2.8Z" fill="${c}" transform="translate(${a[0]} ${a[1]}) rotate(${ang})"/>`;
    }).join('');
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>${arrows}${num(pts[0], i, c)}`;
  }).join('');
  return `<figure><svg viewBox="-4 -4 108 108">${GRID ? gridLines() : ""}${lines}${ref}${strokes}</svg>
    <figcaption>${item?.name || item?.label || g.id} <small>${g.strokes.length} strok</small></figcaption></figure>`;
}
const num = ([x, y], i, c) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${c}" stroke="#fff" stroke-width="1"/><text x="${x}" y="${y + 0.2}" font-size="5.4" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#fff" font-family="system-ui">${i + 1}</text>`;

await loadRefFonts();
document.getElementById('sheet').innerHTML = `
<style>
  body { margin: 0; padding: 16px; font: 14px system-ui, sans-serif; color: #2b2350; background: #f4f1fb; }
  nav a { margin-right: 12px; color: #5a24b8; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(${SIZE}px, 1fr)); gap: 10px; margin-top: 12px; }
  figure { margin: 0; background: #fff; border-radius: 12px; padding: 6px; }
  svg { width: 100%; display: block; }
  figcaption { text-align: center; font-weight: 600; } small { color: #6a6290; font-weight: 400; }
</style>
<nav>${MODULES.filter((x) => x.id !== 'cabaran').map((x) => `<a href="?m=${x.id}">${x.name}</a>`).join('')}</nav>
<h2>${mod.name}: ${have.length} glif berdata / ${mod.items.length} item</h2>
<div class="grid" ${m === 'hijaiyah' ? 'dir="rtl"' : ''}>${list.map(card).join('')}</div>`;
