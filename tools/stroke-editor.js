/**
 * Penyunting & penyemak strok (alat dalaman, hanya dalam `npm run dev`).
 * Buka: http://localhost:5173/tools/stroke-editor.html
 *
 *  - Pilih glif dari senarai, atau tampal JSON glif baharu
 *  - Huruf rujukan (fon) dipaparkan samar di belakang
 *  - Koordinat kotak 100×100 dipaparkan di bawah kursor
 *  - Uji surih terus dengan enjin sebenar
 *  - Salin JSON untuk dimasukkan ke src/content/glyphs/*.json
 */
import '@fontsource/andika/latin-700.css';
import '@fontsource/noto-naskh-arabic/arabic-700.css';
import '../src/styles/tokens.css';
import { allGlyphs } from '../src/content/glyphs/index.js';
import { MODULES } from '../src/content/modules.js';
import { createTracer } from '../src/tracing/tracer.js';
import { validateGlyph } from '../src/tracing/session.js';
import { computeView, toBox } from '../src/tracing/renderer.js';
import { loadRefFonts, refText } from './ref.js';

const root = document.getElementById('editor');
root.innerHTML = `
<style>
  body { margin: 0; font: 15px/1.4 system-ui, sans-serif; color: #2b2350; background: #f4f1fb; }
  .wrap { display: grid; grid-template-columns: 220px 1fr 380px; gap: 16px; height: 100vh; padding: 16px; box-sizing: border-box; }
  aside, .side { background: #fff; border-radius: 14px; padding: 12px; overflow: auto; }
  aside h3 { margin: 12px 0 4px; font-size: 13px; color: #6a6290; }
  aside button { display: block; width: 100%; text-align: left; padding: 6px 8px; border: 0; background: none; border-radius: 8px; cursor: pointer; font: inherit; }
  aside button.on { background: #efe6ff; font-weight: 600; }
  .stage { position: relative; background: #fff; border-radius: 14px; overflow: hidden; }
  #slate { position: absolute; inset: 0; }
  .coords { position: absolute; left: 12px; bottom: 10px; font: 13px ui-monospace, monospace; color: #6a6290; pointer-events: none; }
  .grid { position: absolute; inset: 0; pointer-events: none; }
  textarea { width: 100%; height: 46vh; box-sizing: border-box; font: 13px/1.5 ui-monospace, monospace; border: 1px solid #d6d0e8; border-radius: 10px; padding: 10px; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; margin: 8px 0; }
  .row button { padding: 8px 12px; border-radius: 10px; border: 1px solid #d6d0e8; background: #fff; cursor: pointer; font: inherit; }
  .msg { min-height: 1.4em; font-size: 13px; }
  .msg.err { color: #b81d36; } .msg.ok { color: #2f7d27; }
  .log { font-size: 13px; color: #6a6290; max-height: 22vh; overflow: auto; }
  .note { font-size: 13px; background: #fff3c9; padding: 8px; border-radius: 8px; }
</style>
<div class="wrap">
  <aside id="list"></aside>
  <div class="stage">
    <svg class="grid" id="grid"></svg>
    <div id="slate"></div>
    <div class="coords" id="coords"></div>
  </div>
  <div class="side">
    <div id="title"><b>Pilih glif</b></div>
    <p class="note" id="note" hidden></p>
    <textarea id="json" spellcheck="false"></textarea>
    <div class="row">
      <button id="apply">Guna & uji</button>
      <button id="demo">Demo tangan</button>
      <button id="reset">Ulang</button>
      <button id="copy">Salin JSON</button>
      <label><input type="checkbox" id="showRef" checked> Huruf rujukan</label>
    </div>
    <div class="msg" id="msg"></div>
    <div class="log" id="log"></div>
  </div>
</div>`;

const $ = (id) => document.getElementById(id);
const glyphs = allGlyphs();
let current = null;
let tracer = null;

let showRef = true;
const itemOf = (moduleId, id) => MODULES.find((m) => m.id === moduleId)?.items.find((x) => x.id === id);
function label(moduleId, id) {
  const it = itemOf(moduleId, id);
  return { name: it ? it.name || it.label : id };
}

function drawList() {
  const groups = {};
  for (const g of glyphs) (groups[g.module] ||= []).push(g);
  $('list').innerHTML = Object.entries(groups).map(([m, list]) => `
    <h3>${m}</h3>
    ${list.map((g) => `<button data-k="${m}/${g.id}" class="${current && `${current.module}/${current.id}` === `${m}/${g.id}` ? 'on' : ''}">${label(m, g.id).name} <small>(${g.strokes.length} strok)</small></button>`).join('')}
  `).join('') + '<h3>Baharu</h3><button data-k="new">+ Glif kosong</button>';
}

function log(t) {
  $('log').insertAdjacentHTML('afterbegin', `<div>${new Date().toLocaleTimeString()} — ${t}</div>`);
}

function mount(glyph) {
  tracer?.destroy();
  tracer = createTracer($('slate'), glyph, { onEvent: (type, d) => log(`${type} ${JSON.stringify(d)}`) });
  drawGrid();
}

function select(key) {
  if (key === 'new') {
    current = { module: '?', id: 'baharu', strokes: [{ d: 'M20 50L80 50' }] };
  } else {
    const [m, id] = key.split('/');
    current = glyphs.find((g) => g.module === m && g.id === id);
  }
  const { module, id, ...data } = current;
  $('json').value = JSON.stringify(data, null, 2);
  $('title').innerHTML = `<b>${module}/${id}</b>`;
  $('note').hidden = !current.note;
  $('note').textContent = current.note || '';
  drawList();
  apply();
}

function apply() {
  let g;
  try {
    g = JSON.parse($('json').value);
  } catch (e) {
    $('msg').className = 'msg err';
    $('msg').textContent = `JSON tidak sah: ${e.message}`;
    return;
  }
  const err = validateGlyph(g);
  $('msg').className = `msg ${err ? 'err' : 'ok'}`;
  $('msg').textContent = err ? `Ralat: ${err}` : `Sah — ${g.strokes.length} strok. Cuba surih di kiri.`;
  if (!err) mount(g);
}

function drawGrid() {
  const r = $('slate').getBoundingClientRect();
  const v = computeView(r.width, r.height, 1);
  let lines = '';
  for (let k = 0; k <= 100; k += 10) {
    const a = k % 50 ? 0.07 : 0.18;
    lines += `<line x1="${k}" y1="0" x2="${k}" y2="100" stroke="rgba(43,35,80,${a})" stroke-width=".25"/>`;
    lines += `<line x1="0" y1="${k}" x2="100" y2="${k}" stroke="rgba(43,35,80,${a})" stroke-width=".25"/>`;
  }
  const svg = $('grid');
  svg.setAttribute('width', r.width);
  svg.setAttribute('height', r.height);
  // viewBox dalam unit kotak, sepadan dengan pemetaan enjin
  svg.setAttribute('viewBox', `${-v.ox / v.scale} ${-v.oy / v.scale} ${r.width / v.scale} ${r.height / v.scale}`);
  svg.innerHTML = lines + (showRef && current ? refText(itemOf(current.module, current.id), 0.14) : '');
}

$('slate').addEventListener('pointermove', (e) => {
  const r = $('slate').getBoundingClientRect();
  const v = computeView(r.width, r.height, 1);
  const [x, y] = toBox(v, [e.clientX - r.left, e.clientY - r.top]);
  $('coords').textContent = `x ${x.toFixed(0)}  y ${y.toFixed(0)}`;
});
$('list').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) select(b.dataset.k); });
$('apply').onclick = apply;
$('demo').onclick = () => tracer?.demo();
$('reset').onclick = () => tracer?.reset();
$('copy').onclick = async () => {
  const text = `"${current?.id || 'id'}": ${$('json').value}`;
  try { await navigator.clipboard.writeText(text); $('msg').textContent = 'Disalin.'; } catch { $('msg').textContent = 'Salin manual dari kotak teks.'; }
};
$('showRef').onchange = (e) => { showRef = e.target.checked; drawGrid(); };
window.addEventListener('resize', drawGrid);

await loadRefFonts();
drawList();
const start = new URLSearchParams(location.search).get('g');
select(start && glyphs.some((g) => `${g.module}/${g.id}` === start) ? start : `${glyphs[0].module}/${glyphs[0].id}`);
