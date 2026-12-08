/**
 * Latih & Uji (Tulisan Arab): set huruf, penjana soalan ujian rawak, syarat penguasaan.
 * Logik tulen (tiada DOM) supaya boleh diuji unit.
 *
 * Syarat "dikuasai" (dipersetujui pemilik 2026-12-08):
 *   jawapan betul pada CUBAAN PERTAMA dalam sekurang-kurangnya 2 JENIS soalan
 *   dan dalam sekurang-kurangnya 2 SESI ujian yang berlainan.
 */
import { HIJAIYAH, FORMS, POS_NAME } from './modules.js';

/** Huruf: { id: 'H1', label: 'ا', name: 'Alif' } (id sama dengan modul hijaiyah) */
export const LETTERS = HIJAIYAH.map(([label, name], i) => ({ id: `H${i + 1}`, label, name }));
const byLabel = Object.fromEntries(LETTERS.map((l) => [l.label, l]));
export const letterOf = (id) => LETTERS.find((l) => l.id === id);

/** Set kecil ikut bentuk yang hampir sama */
export const SETS = [
  'ا ب ت ث', 'ج ح خ', 'د ذ ر ز', 'س ش ص ض', 'ط ظ ع غ', 'ف ق ك ل', 'م ن و ه', 'لا ء ي',
].map((s, k) => ({ id: String(k + 1), letters: s.split(' ').map((c) => byLabel[c].id) }));
export const getSet = (id) => SETS.find((s) => s.id === String(id));

/** Bilangan titik setiap huruf (bentuk tunggal) */
export const DOTS = {
  'ا': 0, 'ب': 1, 'ت': 2, 'ث': 3, 'ج': 1, 'ح': 0, 'خ': 1, 'د': 0, 'ذ': 1, 'ر': 0, 'ز': 1,
  'س': 0, 'ش': 3, 'ص': 0, 'ض': 1, 'ط': 0, 'ظ': 1, 'ع': 0, 'غ': 1, 'ف': 1, 'ق': 2, 'ك': 0,
  'ل': 0, 'م': 0, 'ن': 1, 'و': 0, 'ه': 0, 'لا': 0, 'ء': 0, 'ي': 2,
};

/** Huruf yang tidak bersambung ke huruf selepasnya (tiada soalan bentuk awal/tengah/akhir) */
const NO_JOIN = new Set(['ا', 'د', 'ذ', 'ر', 'ز', 'و', 'لا', 'ء']);

/** Kumpulan huruf yang rupanya hampir sama (pengganggu soalan "cari yang sama") */
const LOOKALIKE = ['ب ت ث ن ي', 'ج ح خ', 'د ذ', 'ر ز و', 'س ش', 'ص ض', 'ط ظ', 'ع غ', 'ف ق', 'ا ل لا', 'ك ل', 'م ه ء']
  .map((s) => s.split(' '));

export const TYPES = ['sama', 'titik', 'tulis', 'bentuk'];
export const MAX_TULIS = 3;      // soalan tulis memakan masa: had setiap ujian
export const QUIZ_LEN = 10;

export function typesFor(letter) {
  return NO_JOIN.has(letter.label) ? ['sama', 'titik', 'tulis'] : TYPES;
}

// ------------------------------------------------------------ penguasaan
/** rec = { ok: [[jenis, sesi], ...], miss: n } */
export function isMastered(rec) {
  if (!rec?.ok?.length) return false;
  return new Set(rec.ok.map((r) => r[0])).size >= 2 && new Set(rec.ok.map((r) => r[1])).size >= 2;
}

/** 'mastered' | 'learning' | 'new' */
export function letterStatus(rec) {
  if (isMastered(rec)) return 'mastered';
  return rec && (rec.ok?.length || rec.miss) ? 'learning' : 'new';
}

/** Set pertama yang belum dikuasai sepenuhnya (cadangan seterusnya) */
export function nextSet(drill) {
  return SETS.find((s) => !s.letters.every((id) => isMastered(drill[id]))) || SETS[SETS.length - 1];
}

// ------------------------------------------------------------ penjana soalan
const shuffle = (arr, rnd) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** 3 pilihan (jawapan + 2 pengganggu), pengganggu diutamakan daripada huruf seakan */
function samaChoices(letter, rnd) {
  const near = new Set(LOOKALIKE.filter((g) => g.includes(letter.label)).flat());
  near.delete(letter.label);
  const pool = shuffle([...near], rnd);
  const rest = shuffle(LETTERS.map((l) => l.label).filter((c) => c !== letter.label && !near.has(c)), rnd);
  return shuffle([letter.label, ...[...pool, ...rest].slice(0, 2)], rnd);
}

function titikChoices(letter, rnd) {
  const n = DOTS[letter.label];
  const others = shuffle([0, 1, 2, 3].filter((k) => k !== n), rnd).slice(0, 2);
  return [n, ...others].sort((a, b) => a - b);
}

export function makeQuestion(type, letter, rnd = Math.random) {
  const q = { type, letter: letter.id };
  if (type === 'sama') return { ...q, choices: samaChoices(letter, rnd), answer: letter.label };
  if (type === 'titik') return { ...q, choices: titikChoices(letter, rnd), answer: DOTS[letter.label] };
  if (type === 'bentuk') {
    const pos = Math.floor(rnd() * 3);
    return { ...q, pos, posName: POS_NAME[pos], choices: shuffle([0, 1, 2], rnd).map((k) => FORMS[k](letter.label)), answer: FORMS[pos](letter.label) };
  }
  return q; // tulis
}

/**
 * Ujian rawak untuk satu set: setiap huruf mendapat beberapa jenis soalan berbeza;
 * baki soalan diberi kepada huruf yang paling kerap tersilap.
 */
export function buildQuiz(setId, drill = {}, rnd = Math.random, len = QUIZ_LEN) {
  const letters = getSet(setId).letters.map(letterOf);
  const base = Math.floor(len / letters.length);
  const extra = len - base * letters.length;
  const ranked = shuffle(letters, rnd).sort((a, b) => (drill[b.id]?.miss || 0) - (drill[a.id]?.miss || 0));
  const plan = [];
  let tulis = 0;
  for (const l of letters) {
    const n = base + (ranked.indexOf(l) < extra ? 1 : 0);
    const types = shuffle(typesFor(l), rnd);
    const used = [];
    for (let k = 0; k < n; k++) {
      // jenis yang belum digunakan untuk huruf ini dahulu; soalan tulis dihadkan
      const avail = types.filter((x) => x !== 'tulis' || tulis < MAX_TULIS);
      const t = avail.find((x) => !used.includes(x)) ?? avail[k % avail.length];
      if (t === 'tulis') tulis++;
      used.push(t);
      plan.push([t, l]);
    }
  }
  // Kocok, kemudian elakkan huruf yang sama berturut-turut jika boleh
  const order = shuffle(plan, rnd);
  for (let i = 1; i < order.length; i++) {
    if (order[i][1] !== order[i - 1][1]) continue;
    const j = order.findIndex((x, k) => k > i && x[1] !== order[i][1]);
    if (j > 0) [order[i], order[j]] = [order[j], order[i]];
  }
  return order.map(([t, l]) => makeQuestion(t, l, rnd));
}
