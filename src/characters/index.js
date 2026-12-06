/**
 * Pengurus karakter — satu-satunya pintu masuk skrin untuk karakter.
 * Imej dalam src/assets/characters/ (jika ada) menggantikan lukisan SVG
 * secara automatik; skrin tidak perlu diubah.
 */
import './characters.css';
import { girlSVG, mimiSVG, HEIGHT } from './art.js';
import { assetsFromFiles, resolveAsset } from './assets.js';
import { CHARACTERS, GROUP_ORDER } from './meta.js';

export { CHARACTERS, GROUP_ORDER };
export { react, PRAISE, ENCOURAGE } from './reactions.js';

const ASSETS = assetsFromFiles(import.meta.glob('../assets/characters/*/*.{webp,png,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
}));

/**
 * @param {'hana'|'dina'|'yaya'|'mimi'} id
 * @param {string} pose  gadis: idle|wave|point|cheer|think|cheeks · Mimi: idle|wave|cheer|sleep
 * @param {{anim?: 'bob'|'cheer'|'hop'|'nudge'|null, expr?: string}} opts
 */
export function render(id, pose = 'idle', { anim = 'bob', expr } = {}) {
  const label = CHARACTERS[id].name;
  const img = resolveAsset(ASSETS, id, pose);
  const body = img
    ? `<img class="char char-${id}" src="${img}" alt="${label}" draggable="false" decoding="async">`
    : id === 'mimi' ? mimiSVG(pose, { label }) : girlSVG(id, pose, { label, expr });
  const cls = anim ? `char-wrap char-${anim}` : 'char-wrap';
  return `<div class="${cls}" style="--h:${HEIGHT[id]}">${body}</div>`;
}

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Karakter yang meraikan kejayaan — bergilir supaya semua dapat giliran */
let turn = 0;
export function nextCheerer() {
  turn = (turn + 1) % GROUP_ORDER.length;
  return GROUP_ORDER[turn];
}
