/**
 * Lembaran semakan karakter (alat dalaman).
 *   /tools/character-sheet.html          semua pose & ekspresi
 *   /tools/character-sheet.html?anim     dengan animasi
 * Untuk semakan aurat (tudung, handsock menutup jari, pakaian labuh) dan konsistensi.
 */
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import { girlSVG, mimiSVG, GIRL_POSES, MIMI_POSES, EXPRESSIONS } from '../src/characters/art.js';
import { render, GROUP_ORDER } from '../src/characters/index.js';

const q = new URLSearchParams(location.search);
const ANIM = q.has('anim');
const girls = ['hana', 'dina', 'yaya'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const cell = (svg, label) => `<figure>${svg}<figcaption>${label}</figcaption></figure>`;

document.getElementById('sheet').innerHTML = `
<style>
  html, body { height: auto !important; overflow: auto !important; position: static !important; }
  body { margin: 0; padding: 16px; font: 14px system-ui, sans-serif; color: #2b2350; background: #f4f1fb; }
  h2 { margin: 18px 0 8px; }
  .row { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 10px; }
  figure { margin: 0; background: #fff; border-radius: 12px; padding: 8px; text-align: center; }
  figure svg { width: 100%; height: 170px; }
  figcaption { font-weight: 600; font-size: 12px; }
  .group { display: flex; align-items: flex-end; gap: 6px; height: 260px; background: linear-gradient(#bfe3ff, #e9f7ff 70%, #8fd16a 70%); border-radius: 16px; padding: 10px 20px; }
  .group .char-wrap { height: calc(220px * var(--h)); }
  .group .char-wrap svg { height: 100%; width: auto; }
</style>
<h2>Kumpulan (Dina · Hana · Yaya · Mimi)</h2>
<div class="group">${GROUP_ORDER.map((id) => render(id, id === 'hana' ? 'point' : 'idle', { anim: ANIM ? 'bob' : null })).join('')}${render('mimi', 'idle', { anim: ANIM ? 'bob' : null })}</div>
${girls.map((g) => `
<h2>${cap(g)} — pose</h2>
<div class="row">${GIRL_POSES.map((p) => cell(girlSVG(g, p), p)).join('')}</div>
<h2>${cap(g)} — ekspresi</h2>
<div class="row">${EXPRESSIONS.map((e) => cell(girlSVG(g, 'idle', { expr: e }), e)).join('')}</div>`).join('')}
<h2>Mimi</h2>
<div class="row">${MIMI_POSES.map((p) => cell(mimiSVG(p), p)).join('')}</div>`;
