/**
 * Senarai modul & aktiviti.
 * Fasa 2: hanya senarai dan ikon paparan. Data laluan menyurih
 * (strok, urutan, arah) ditambah pada Fasa 3–4 dalam fail JSON berasingan.
 */

// Ikon garisan & bentuk dalam kotak 100×100 (untuk jubin & pemegang tempat)
export const PATHS = {
  mendatar: 'M15 50H85',
  menegak: 'M50 15V85',
  serong: 'M20 20 80 80',
  lengkung: 'M15 70Q50 5 85 70',
  zigzag: 'M10 70 28 30 46 70 64 30 82 70 90 50',
  gelombang: 'M10 50C22 25 34 25 40 50S58 75 70 50 88 25 92 45',
  bulatan: 'M50 15A35 35 0 1 1 49.9 15Z',
  segitiga: 'M50 14 88 82H12Z',
  segiempat: 'M20 20H80V80H20Z',
  segiempattepat: 'M10 30H90V72H10Z',
  bintang: 'M50 10 61 38 91 39 67 57 76 86 50 69 24 86 33 57 9 39 39 38Z',
  bujur: 'M50 22A38 28 0 1 1 49.9 22Z',
  wajik: 'M50 10 82 50 50 90 18 50Z',
  hati: 'M50 86C10 58 12 28 32 22 43 19 50 28 50 34 50 28 57 19 68 22 88 28 90 58 50 86Z',
};

import { EXTRA_SHAPES } from './shapes-extra.js';
import { EXTRA_LINES, LINE_GROUPS } from './lines-extra.js';
import { MORE_SHAPES, SHAPE_GROUPS, GROUP_OF } from './shapes-more.js';

const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const lower = 'abcdefghijklmnopqrstuvwxyz'.split('');

// 30 huruf hijaiyah (susunan pembelajaran lazim di Malaysia) — disahkan oleh pemilik produk
export const HIJAIYAH = [
  ['ا', 'Alif'], ['ب', 'Ba'], ['ت', 'Ta'], ['ث', 'Tha'], ['ج', 'Jim'], ['ح', 'Ha'],
  ['خ', 'Kha'], ['د', 'Dal'], ['ذ', 'Zal'], ['ر', 'Ra'], ['ز', 'Zai'], ['س', 'Sin'],
  ['ش', 'Syin'], ['ص', 'Sad'], ['ض', 'Dad'], ['ط', 'Ta'], ['ظ', 'Za'], ['ع', 'Ain'],
  ['غ', 'Ghain'], ['ف', 'Fa'], ['ق', 'Qaf'], ['ك', 'Kaf'], ['ل', 'Lam'], ['م', 'Mim'],
  ['ن', 'Nun'], ['و', 'Wau'], ['ه', 'Ha'], ['لا', 'Lam Alif'], ['ء', 'Hamzah'], ['ي', 'Ya'],
];

// Sambung huruf — gabungan 2 huruf (strok: hijaiyah.json S1…); senarai disahkan pemilik
export const SAMBUNG = [
  ['با', 'Ba Alif'], ['تا', 'Ta Alif'], ['ثا', 'Tha Alif'], ['بر', 'Ba Ra'], ['بت', 'Ba Ta'], ['تب', 'Ta Ba'],
];
// Gabungan tambahan untuk Cantum & Lengkap (belum ada strok surih)
export const SAMBUNG_EXTRA = [
  ['جا', 'Jim Alif'], ['نا', 'Nun Alif'], ['يا', 'Ya Alif'], ['سا', 'Sin Alif'], ['كا', 'Kaf Alif'], ['ما', 'Mim Alif'],
  ['فا', 'Fa Alif'], ['بد', 'Ba Dal'], ['نر', 'Nun Ra'], ['مر', 'Mim Ra'], ['سب', 'Sin Ba'], ['كت', 'Kaf Ta'],
  // +32 gabungan pelbagai huruf (Peringkat 1: 50 soalan Cantum & Lengkap)
  ['حب', 'Ha Ba'], ['خد', 'Kha Dal'], ['شر', 'Syin Ra'], ['صب', 'Sad Ba'], ['ضر', 'Dad Ra'], ['طب', 'Ta Ba'],
  ['ظا', 'Za Alif'], ['عب', 'Ain Ba'], ['غر', 'Ghain Ra'], ['فت', 'Fa Ta'], ['قد', 'Qaf Dal'], ['كر', 'Kaf Ra'],
  ['لب', 'Lam Ba'], ['مد', 'Mim Dal'], ['نب', 'Nun Ba'], ['هد', 'Ha Dal'], ['يد', 'Ya Dal'], ['ثر', 'Tha Ra'],
  ['جد', 'Jim Dal'], ['حر', 'Ha Ra'], ['خا', 'Kha Alif'], ['يس', 'Ya Sin'], ['شب', 'Syin Ba'], ['صا', 'Sad Alif'],
  ['بع', 'Ba Ain'], ['فر', 'Fa Ra'], ['قا', 'Qaf Alif'], ['لم', 'Lam Mim'], ['من', 'Mim Nun'], ['نو', 'Nun Wau'],
  ['بز', 'Ba Zai'], ['تذ', 'Ta Zal'],
];
export const JOIN_SET = [...SAMBUNG, ...SAMBUNG_EXTRA];
// Gabungan yang ada strok surih (S1… dalam hijaiyah.json, ikut urutan ini)
// Sambungan surih tambahan (S13…): meliputi semua huruf; [gabungan, nama, peringkat?]
const SURIH_MORE = [
  ['حا', 'Ha Alif'], ['خا', 'Kha Alif'], ['بذ', 'Ba Zal'], ['بز', 'Ba Zai'], ['سا', 'Sin Alif'], ['شا', 'Syin Alif'],
  ['صا', 'Sad Alif'], ['ضا', 'Dad Alif'], ['طا', 'Ta Alif'], ['ظا', 'Za Alif'], ['عا', 'Ain Alif'], ['غا', 'Ghain Alif'],
  ['فا', 'Fa Alif'], ['قا', 'Qaf Alif'], ['لب', 'Lam Ba'], ['بو', 'Ba Wau'], ['ها', 'Ha Alif'],
  ['نر', 'Nun Ra'], ['مر', 'Mim Ra'], ['سب', 'Sin Ba'], ['كت', 'Kaf Ta'],
  ['بلا', 'Ba Lam Alif', 2],
  // S35–S51: badan sama seperti sambungan sedia ada, titik berbeza
  ['تر', 'Ta Ra'], ['ثر', 'Tha Ra'], ['تز', 'Ta Zai'], ['ثب', 'Tha Ba'], ['نب', 'Nun Ba'], ['يب', 'Ya Ba'],
  ['بث', 'Ba Tha'], ['تد', 'Ta Dal'], ['ند', 'Nun Dal'], ['يد', 'Ya Dal'], ['شب', 'Syin Ba'], ['كث', 'Kaf Tha'],
  ['مز', 'Mim Zai'], ['لت', 'Lam Ta'], ['نو', 'Nun Wau'], ['يو', 'Ya Wau'], ['تذ', 'Ta Zal'],
];
const SURIH_SET = [...SAMBUNG, ...SAMBUNG_EXTRA.filter(([c]) => ['جا', 'نا', 'يا', 'كا', 'ما', 'بد'].includes(c)), ...SURIH_MORE];

// Padan bentuk huruf — [huruf, nama, kedudukan 0 awal / 1 tengah / 2 akhir]; dipilih pemilik
const T = '\u0640'; // tatweel: paparkan bentuk bersambung
export const TATWEEL = T;
export const FORMS = [(c) => c + T, (c) => T + c + T, (c) => T + c];
export const POS_NAME = ['awal', 'tengah', 'akhir'];
export const PADAN = [
  ['ع', 'Ain', 0], ['ه', 'Ha', 1], ['ك', 'Kaf', 2], ['ب', 'Ba', 0], ['ج', 'Jim', 1], ['م', 'Mim', 2],
  // +44 (Peringkat 1: 50 soalan Padan) — hanya huruf yang bersambung kedua-dua belah
  ['ت', 'Ta', 1], ['س', 'Sin', 2], ['ف', 'Fa', 0], ['ن', 'Nun', 1], ['ص', 'Sad', 2], ['ل', 'Lam', 0],
  ['ح', 'Ha', 2], ['ق', 'Qaf', 1], ['ي', 'Ya', 0], ['غ', 'Ghain', 2], ['ش', 'Syin', 1], ['ط', 'Ta', 0],
  ['ث', 'Tha', 2], ['خ', 'Kha', 0], ['ض', 'Dad', 1], ['ظ', 'Za', 2], ['ك', 'Kaf', 0], ['م', 'Mim', 1],
  ['ع', 'Ain', 2], ['ب', 'Ba', 1], ['ه', 'Ha', 0], ['ج', 'Jim', 2], ['ل', 'Lam', 1], ['ن', 'Nun', 2],
  ['س', 'Sin', 0], ['ف', 'Fa', 1], ['ت', 'Ta', 2], ['ص', 'Sad', 0], ['ح', 'Ha', 1], ['ي', 'Ya', 2],
  ['ق', 'Qaf', 0], ['غ', 'Ghain', 1], ['ش', 'Syin', 2], ['ث', 'Tha', 0], ['ط', 'Ta', 1], ['خ', 'Kha', 2],
  ['ض', 'Dad', 0], ['ظ', 'Za', 1], ['ع', 'Ain', 1], ['ه', 'Ha', 2], ['ب', 'Ba', 2], ['م', 'Mim', 0],
  ['ك', 'Kaf', 1], ['ج', 'Jim', 0],
];

/**
 * kind: 'path' = ikon garisan/bentuk; 'latin' / 'number' / 'arabic' = huruf
 * host: karakter yang menemani modul ini
 */
export const MODULES = [
  {
    id: 'garisan', name: 'Garisan', color: 'orange', host: 'hana',
    items: [
      ['mendatar', 'Mendatar'], ['menegak', 'Menegak'], ['serong', 'Serong'],
      ['lengkung', 'Lengkung'], ['zigzag', 'Zigzag'], ['gelombang', 'Gelombang'], ['bulatan', 'Bulatan'],
    ].map(([id, label]) => ({ id, label, kind: 'path', group: 'asas' })).concat(EXTRA_LINES),
    // 200 garisan dalam 8 tab bertema (lines-extra.js)
    groups: LINE_GROUPS,
  },
  {
    id: 'abc', name: 'Huruf ABC', color: 'hana', host: 'hana',
    groups: [
      { id: 'besar', label: 'A B C' },
      { id: 'kecil', label: 'a b c' },
    ],
    items: [
      ...upper.map((c) => ({ id: `U${c}`, label: c, kind: 'latin', group: 'besar' })),
      ...lower.map((c) => ({ id: `L${c}`, label: c, kind: 'latin', group: 'kecil' })),
    ],
  },
  {
    id: 'nombor', name: 'Nombor', color: 'yaya', host: 'yaya',
    items: Array.from({ length: 10 }, (_, n) => ({ id: `N${n}`, label: String(n), kind: 'number', count: n })),
  },
  {
    id: 'hijaiyah', name: 'Hijaiyah', color: 'dina', host: 'dina',
    items: HIJAIYAH.map(([c, name], i) => ({ id: `H${i + 1}`, label: c, name, kind: 'arabic' })),
  },
  {
    // Sambung Huruf: 4 permainan × peringkat (paparan hab dalam activities.js)
    id: 'sambung', name: 'Sambung Huruf', color: 'dina', host: 'dina',
    hub: true,
    levels: [
      { id: 1, label: 'Peringkat 1 · 2 huruf' },
      { id: 2, label: 'Peringkat 2 · 3 huruf' },
    ],
    groups: [
      { id: 'surih', label: 'Surih', desc: 'Surih sambungan huruf', color: 'dina', icon: 'با' },
      { id: 'cantum', label: 'Cantum', desc: 'Seret huruf supaya bersambung', color: 'hana', icon: 'ب + ا' },
      { id: 'padan', label: 'Padan', desc: 'Cari bentuk awal, tengah, akhir', color: 'orange', icon: `ع${'\u0640'} ${'\u0640'}ع${'\u0640'} ${'\u0640'}ع` },
      { id: 'lengkap', label: 'Lengkap', desc: 'Pilih huruf yang hilang', color: 'yaya', icon: `ب${'\u0640'} ؟` },
    ],
    items: [
      // Surih: strok dalam hijaiyah.json (S1…)
      ...SURIH_SET.map(([c, name, level = 1], i) => ({ id: `S${i + 1}`, label: c, name, kind: 'arabic', group: 'surih', level })),
      // Cantum: seret huruf berasingan supaya bercantum (skrin join.js)
      ...JOIN_SET.map(([c, name], i) => ({ id: `J${i + 1}`, label: c, name, kind: 'arabic', group: 'cantum', level: 1, game: 'join', parts: Array.from(c) })),
      // Padan: pilih bentuk huruf di awal / tengah / akhir (skrin match.js)
      ...PADAN.map(([c, name, pos], i) => ({ id: `P${i + 1}`, label: c, name, kind: 'arabic', group: 'padan', level: 1, game: 'match', letter: c, pos })),
      // Lengkap: pilih huruf kedua yang hilang (skrin fill.js)
      ...JOIN_SET.map(([c, name], i) => ({ id: `L${i + 1}`, label: `${c[0]}${T}؟`, name, kind: 'arabic', group: 'lengkap', level: 1, game: 'fill', parts: Array.from(c) })),
    ],
  },
  {
    id: 'bentuk', name: 'Bentuk', color: 'mimi', host: 'dina',
    items: [
      ['bulatan', 'Bulatan'], ['segitiga', 'Segi tiga'], ['segiempat', 'Segi empat'],
      ['segiempattepat', 'Segi empat tepat'], ['bintang', 'Bintang'],
      ['bujur', 'Bujur'], ['wajik', 'Wajik'], ['hati', 'Hati'],
    ].map(([id, label]) => ({ id, label, kind: 'path' })).concat(EXTRA_SHAPES)
      .map((it) => ({ ...it, group: GROUP_OF[it.id] }))
      // 200 bentuk dalam 8 tab bertema (shapes-more.js)
      .concat(MORE_SHAPES),
    groups: SHAPE_GROUPS,
  },
  {
    id: 'cabaran', name: 'Cabaran', color: 'sun', host: 'yaya',
    // Fasa 4: setiap set dijana daripada aktiviti modul lain yang sudah dibuat
    items: [1, 2, 3, 4, 5].map((n) => ({ id: `C${n}`, label: String(n), kind: 'set' })),
  },
];

const TROPHY = 'M30 20H70V44A20 20 0 0 1 30 44ZM50 64V78M36 84H64M30 26H16Q16 46 32 48M70 26H84Q84 46 68 48';

/**
 * Kategori menu utama. Modul (id, laluan, kemajuan) kekal sama — kategori hanya lapisan paparan.
 * 'misi' = Misi Karakter (skrin /misi). Kategori 1 modul terus buka modul itu.
 */
export const CATEGORIES = [
  { id: 'arab', name: 'Tulisan Arab', color: 'dina', host: 'dina', icon: { kind: 'arabic', text: 'ب' }, modules: ['hijaiyah', 'sambung', 'latih'], labels: { hijaiyah: 'Surih Hijaiyah' } },
  { id: 'abc', name: 'Huruf ABC', color: 'hana', host: 'hana', icon: { kind: 'latin', text: 'Aa' }, modules: ['abc'] },
  { id: 'nombor', name: 'Nombor', color: 'yaya', host: 'yaya', icon: { kind: 'number', text: '123' }, modules: ['nombor'] },
  { id: 'asas', name: 'Garisan & Bentuk', color: 'orange', host: 'hana', icon: { kind: 'path', d: PATHS.gelombang }, modules: ['garisan', 'bentuk'] },
  { id: 'lain', name: 'Permainan Lain', color: 'sun', host: 'yaya', icon: { kind: 'path', d: TROPHY }, modules: ['misi', 'cabaran'] },
];

export function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id);
}

/** Laluan "Kembali" dari senarai aktiviti modul: ke kategori (jika ada lebih 1 modul) atau menu utama. */
export function backPath(moduleId) {
  const c = CATEGORIES.find((k) => k.modules.includes(moduleId));
  return c && c.modules.length > 1 ? `/kategori/${c.id}` : '/utama';
}

export function getModule(id) {
  return MODULES.find((m) => m.id === id);
}

export function getItem(mod, itemId) {
  return mod?.items.find((i) => i.id === itemId);
}

/** Aktiviti seterusnya dalam modul yang sama (atau null di hujung) */
/** Laluan untuk memainkan item: permainan cantum atau menyurih. */
export function playPath(moduleId, item) {
  const screen = { join: 'cantum', match: 'padan', fill: 'lengkap' }[item?.game] || 'surih';
  return `/${screen}/${moduleId}/${item.id}`;
}

export function nextItem(mod, itemId) {
  const i = mod.items.findIndex((x) => x.id === itemId);
  const next = mod.items[i + 1] || null;
  // Hab: "Seterusnya" kekal dalam permainan & peringkat yang sama
  if (mod.hub && next && (next.group !== mod.items[i].group || next.level !== mod.items[i].level)) return null;
  return next;
}

/** Ikon besar kad modul */
export const MODULE_ICON = {
  garisan: { kind: 'path', d: PATHS.gelombang },
  abc: { kind: 'latin', text: 'Aa' },
  nombor: { kind: 'number', text: '123' },
  hijaiyah: { kind: 'arabic', text: 'ب' },
  sambung: { kind: 'arabic', text: 'با' },
  bentuk: { kind: 'path', d: PATHS.bintang },
  cabaran: { kind: 'path', d: TROPHY },
};
