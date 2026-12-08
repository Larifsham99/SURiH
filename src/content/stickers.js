/**
 * Pelekat ganjaran — diperoleh melalui usaha (aktiviti siap), bukan persaingan.
 * Tiada pelekat boleh hilang; tiada had masa.
 */
import { MODULES } from './modules.js';

const itemsOf = (id) => MODULES.find((m) => m.id === id).items.map((it) => it.id);
const hasAny = (m) => (d) => d[m]?.size > 0;
// Juara Garisan: cukup tab Asas sahaja (25 garisan)
const GARISAN_ASAS = new Set(MODULES.find((m) => m.id === 'garisan').items.filter((it) => it.group === 'asas').map((it) => it.id));
const hasAll = (m, filter = () => true) => (d) => itemsOf(m).filter(filter).every((id) => d[m]?.has(id));

/** kind: 'first' (langkah pertama) | 'champ' (juara) */
export const STICKERS = [
  { id: 'garisan-1', module: 'garisan', kind: 'first', name: 'Garisan Pertama', test: hasAny('garisan') },
  { id: 'garisan-all', module: 'garisan', kind: 'champ', name: 'Juara Garisan', test: hasAll('garisan', (id) => GARISAN_ASAS.has(id)) },
  { id: 'abc-1', module: 'abc', kind: 'first', name: 'Huruf Pertama', test: hasAny('abc') },
  { id: 'abc-besar', module: 'abc', kind: 'champ', name: 'Juara A–Z', icon: 'AB', test: hasAll('abc', (id) => id.startsWith('U')) },
  { id: 'abc-kecil', module: 'abc', kind: 'champ', name: 'Juara a–z', icon: 'ab', test: hasAll('abc', (id) => id.startsWith('L')) },
  { id: 'nombor-1', module: 'nombor', kind: 'first', name: 'Nombor Pertama', test: hasAny('nombor') },
  { id: 'nombor-all', module: 'nombor', kind: 'champ', name: 'Juara Nombor', test: hasAll('nombor') },
  { id: 'hijaiyah-1', module: 'hijaiyah', kind: 'first', name: 'Hijaiyah Pertama', test: hasAny('hijaiyah') },
  { id: 'hijaiyah-all', module: 'hijaiyah', kind: 'champ', name: 'Juara Hijaiyah', test: hasAll('hijaiyah') },
  { id: 'bentuk-1', module: 'bentuk', kind: 'first', name: 'Bentuk Pertama', test: hasAny('bentuk') },
  { id: 'bentuk-all', module: 'bentuk', kind: 'champ', name: 'Juara Bentuk', test: hasAll('bentuk') },
  { id: 'cabaran-1', module: 'cabaran', kind: 'first', name: 'Cabaran Pertama', test: hasAny('cabaran') },
  { id: 'cabaran-all', module: 'cabaran', kind: 'champ', name: 'Juara Cabaran', test: hasAll('cabaran') },
];

/** Semua pelekat yang layak berdasarkan kemajuan */
export function earnedStickers(done) {
  return STICKERS.filter((s) => s.test(done)).map((s) => s.id);
}

/** Pelekat yang baru layak (belum dimiliki) */
export function newStickers(done, owned) {
  return earnedStickers(done).filter((id) => !owned.has(id));
}

export const getSticker = (id) => STICKERS.find((s) => s.id === id);
