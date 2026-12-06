/**
 * Pengurus karakter — satu-satunya pintu masuk skrin untuk karakter.
 * Fasa 5: tukar `render()` kepada aset WebP sebenar melalui manifest
 * tanpa mengubah mana-mana skrin.
 */
import { girlSVG, mimiSVG, HEIGHT } from './placeholders.js';

export const CHARACTERS = {
  hana: { name: 'Hana', role: 'Si Kakak Yang Berani', color: 'hana' },
  dina: { name: 'Dina', role: 'Si Bongsu Yang Comel', color: 'dina' },
  yaya: { name: 'Yaya', role: 'Si Ceria Yang Aktif', color: 'yaya' },
  mimi: { name: 'Mimi', role: 'Si Kucing Comel', color: 'mimi' },
};

/** Susunan kumpulan rasmi: Dina (kiri) · Hana (tengah) · Yaya (kanan) */
export const GROUP_ORDER = ['dina', 'hana', 'yaya'];

/**
 * @param {'hana'|'dina'|'yaya'|'mimi'} id
 * @param {'idle'|'cheer'|'point'} pose
 * @param {{anim?: 'bob'|'cheer'|null}} opts
 */
export function render(id, pose = 'idle', { anim = 'bob' } = {}) {
  const label = CHARACTERS[id].name;
  const svg = id === 'mimi' ? mimiSVG(pose, label) : girlSVG(id, pose, label);
  const cls = anim ? `char-wrap char-${anim}` : 'char-wrap';
  return `<div class="${cls}" style="--h:${HEIGHT[id]}">${svg}</div>`;
}

/** Pujian — tiada markah, tiada kegagalan */
export const PRAISE = ['Bagus!', 'Hebat!', 'Wah, pandainya!', 'Syabas!', 'Cantiknya!'];
export const ENCOURAGE = ['Hampir berjaya!', 'Hebat, cuba lagi!', 'Ikut garisan ya!'];

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Karakter yang meraikan kejayaan — bergilir supaya semua dapat giliran */
let turn = 0;
export function nextCheerer() {
  turn = (turn + 1) % GROUP_ORDER.length;
  return GROUP_ORDER[turn];
}
