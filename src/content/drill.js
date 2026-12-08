/**
 * Latih & Uji (Tulisan Arab): set huruf, penjana soalan ujian rawak, syarat penguasaan.
 * Logik tulen (tiada DOM) supaya boleh diuji unit.
 *
 * Syarat "dikuasai" (dikemas kini atas arahan pemilik 2026-12-08, anti teka nasib):
 *   STREAK (3) jawapan betul BERTURUT-TURUT pada cubaan pertama, merangkumi
 *   sekurang-kurangnya 2 JENIS soalan dan 2 SESI ujian yang berlainan.
 *   Salah sekali → kiraan bermula semula. Mahkota yang sudah diperoleh menjadi
 *   PUDAR jika huruf itu disalah jawab; bersinar semula selepas RESTORE (2) betul berturut-turut.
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
export const STREAK = 3;         // betul berturut-turut (cubaan pertama) untuk mahkota
export const RESTORE = 2;        // betul berturut-turut untuk mahkota pudar bersinar semula
export const MAX_REPEAT = 2;     // soalan yang salah diulang paling banyak 2 kali dalam satu ujian
export const REVIEW_N = 2;       // soalan semakan huruf bermahkota daripada set terdahulu

export function typesFor(letter) {
  return NO_JOIN.has(letter.label) ? ['sama', 'titik', 'tulis'] : TYPES;
}

// ------------------------------------------------------------ penguasaan
/** rec = { ok: [[jenis, sesi], ...] (betul berturut-turut sejak salah terakhir), miss: n, crown?, dim? } */
function meetsRule(rec) {
  const ok = rec?.ok || [];
  return ok.length >= STREAK && new Set(ok.map((r) => r[0])).size >= 2 && new Set(ok.map((r) => r[1])).size >= 2;
}

/** Huruf pernah mendapat mahkota (bersinar atau pudar) */
export const hasCrown = (rec) => !!rec && (rec.crown === true || meetsRule(rec));
/** Mahkota pudar: pernah dikuasai, kemudian disalah jawab */
export const isDim = (rec) => !!(rec?.crown && rec.dim);

export function isMastered(rec) {
  if (!rec) return false;
  if (rec.crown) return !rec.dim;
  return meetsRule(rec);
}

/** 'mastered' | 'review' (mahkota pudar) | 'learning' | 'new' */
export function letterStatus(rec) {
  if (isMastered(rec)) return 'mastered';
  if (isDim(rec)) return 'review';
  return rec && (rec.ok?.length || rec.miss) ? 'learning' : 'new';
}

/** Kemas kini rekod satu huruf selepas satu jawapan (ok = betul pada cubaan pertama). */
export function applyAnswer(rec, type, session, ok) {
  const r = rec || { ok: [], miss: 0 };
  if (!r.crown && meetsRule(r)) r.crown = true;
  if (!ok) {
    r.miss += 1;
    r.ok = [];                     // kiraan berturut-turut bermula semula
    if (r.crown) r.dim = true;     // mahkota pudar
    return r;
  }
  r.ok.push([type, session]);
  if (r.ok.length > 12) r.ok.shift();
  r.miss = Math.max(0, r.miss - 1);
  if (r.dim) { if (r.ok.length >= RESTORE) delete r.dim; }
  else if (!r.crown && meetsRule(r)) r.crown = true;
  return r;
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

/** Soalan ulangan (selepas salah): huruf & jenis sama, pilihan dikocok semula, kedudukan bentuk dikekalkan. */
export function repeatOf(q, rnd = Math.random) {
  const r = makeQuestion(q.type, letterOf(q.letter), rnd);
  if (q.type === 'bentuk') Object.assign(r, { pos: q.pos, posName: q.posName, answer: q.answer });
  if (q.review) r.review = true;
  r.rep = (q.rep || 0) + 1;
  return r;
}

/**
 * Ujian rawak untuk satu set: setiap huruf mendapat beberapa jenis soalan berbeza;
 * baki soalan diberi kepada huruf yang paling kerap tersilap.
 * Ditambah sehingga REVIEW_N soalan semakan huruf bermahkota daripada set terdahulu
 * (mahkota pudar diutamakan); jumlah soalan kekal `len`.
 */
export function buildQuiz(setId, drill = {}, rnd = Math.random, len = QUIZ_LEN) {
  const letters = getSet(setId).letters.map(letterOf);
  const idx = SETS.findIndex((s) => s.id === String(setId));
  const old = shuffle(SETS.slice(0, idx).flatMap((s) => s.letters).filter((id) => hasCrown(drill[id])), rnd)
    .sort((a, b) => isDim(drill[b]) - isDim(drill[a]))
    .slice(0, REVIEW_N);
  const setLen = len - old.length;
  const base = Math.floor(setLen / letters.length);
  const extra = setLen - base * letters.length;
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
  for (const id of old) {
    const l = letterOf(id);
    const types = typesFor(l).filter((x) => x !== 'tulis');
    plan.push([types[Math.floor(rnd() * types.length)], l, true]);
  }
  // Kocok, kemudian elakkan huruf yang sama berturut-turut jika boleh
  const order = shuffle(plan, rnd);
  for (let i = 1; i < order.length; i++) {
    if (order[i][1] !== order[i - 1][1]) continue;
    const j = order.findIndex((x, k) => k > i && x[1] !== order[i][1]);
    if (j > 0) [order[i], order[j]] = [order[j], order[i]];
  }
  return order.map(([t, l, review]) => (review ? { ...makeQuestion(t, l, rnd), review: true } : makeQuestion(t, l, rnd)));
}
