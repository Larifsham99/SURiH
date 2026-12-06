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
  .ref { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; color: rgba(43,35,80,.08); }
  .ref span { font-family: var(--font-letter); font-weight: 700; line-height: 1; }
  .ref span.ar { font-family: var(--font-arabic); }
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
    <div class="ref"><span id="ref"></span></div>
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

function label(moduleId, id) {
  const it = MODULES.find((m) => m.id === moduleId)?.items.find((x) => x.id === id);
  return it ? { text: it.kind === 'path' ? '' : it.label, ar: it.kind === 'arabic', name: it.name || it.label } : { text: '', name: id };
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
  const l = label(module, id);
  $('ref').textContent = l.text;
  $('ref').className = l.ar ? 'ar' : '';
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
  const size = v.scale * 100;
  // saiz huruf rujukan sepadan dengan kotak
  $('ref').style.fontSize = `${size * 0.92}px`;
  let lines = '';
  for (let k = 0; k <= 100; k += 10) {
    const a = k === 0 || k === 100 || k === 50 ? 0.18 : 0.07;
    lines += `<line x1="${v.ox + k * v.scale}" y1="${v.oy}" x2="${v.ox + k * v.scale}" y2="${v.oy + size}" stroke="rgba(43,35,80,${a})"/>`;
    lines += `<line x1="${v.ox}" y1="${v.oy + k * v.scale}" x2="${v.ox + size}" y2="${v.oy + k * v.scale}" stroke="rgba(43,35,80,${a})"/>`;
  }
  $('grid').setAttribute('width', r.width);
  $('grid').setAttribute('height', r.height);
  $('grid').innerHTML = lines;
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
$('showRef').onchange = (e) => { document.querySelector('.ref').style.display = e.target.checked ? '' : 'none'; };
window.addEventListener('resize', drawGrid);

drawList();
select(`${glyphs[0].module}/${glyphs[0].id}`);
