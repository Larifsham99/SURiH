/**
 * Cabaran Harian (Tulisan Arab): permainan bermasa + pengesan kelemahan bertangga.
 * Logik tulen (tiada DOM) supaya boleh diuji unit. Reka bentuk:
 * docs/superpowers/specs/2026-12-09-cabaran-harian-design.md
 *
 * Markah di sini TIDAK mempengaruhi mahkota Latih & Uji (keputusan pemilik 2026-12-09).
 */
import { LETTERS, SETS, DOTS, getSet, letterOf, makeQuestion } from './drill.js';

/** Tangga kemahiran. Peringkat 1 hanya 3 pertama aktif; selebihnya Peringkat 2. */
export const TIERS = ['huruf', 'titik', 'tulis', 'bentuk', 'sambung2', 'sambung3'];
export const ACTIVE_TIERS = ['huruf', 'titik', 'tulis'];
export const TIER_NAME = { huruf: 'Kenal huruf', titik: 'Titik huruf', tulis: 'Menulis huruf', bentuk: 'Bentuk huruf', sambung2: 'Sambung 2 huruf', sambung3: 'Sambung 3 huruf' };

export const DURATION = 60;   // saat setiap pusingan
export const COMBO_AT = 3;    // betul berturut-turut → kombo (+2 bintang)
export const MAX_TULIS = 2;   // soalan Tiru Kilat setiap pusingan
export const KEEP = 5;        // jawapan terakhir disimpan setiap huruf × tahap
export const WEAK_AT = 2;     // salah ≥2 dalam KEEP terakhir → lemah
export const MASTER_N = 3;    // dijawab ≥3 kali (tiada lemah) → tahap mahir
export const KEEP_DAYS = 30;  // sejarah harian disimpan
export const RANKS = [
  { name: 'Perintis', at: 0 },
  { name: 'Pahlawan', at: 50 },
  { name: 'Juara Huruf', at: 150 },
  { name: 'Bintang Hijaiyah', at: 300 },
];

/** Bentuk tanpa titik (rangka) untuk permainan Pasang Titik */
export const DOTLESS = {
  'ب': 'ٮ', 'ت': 'ٮ', 'ث': 'ٮ', 'ج': 'ح', 'خ': 'ح', 'ذ': 'د', 'ز': 'ر', 'ش': 'س', 'ض': 'ص',
  'ظ': 'ط', 'غ': 'ع', 'ف': 'ڡ', 'ق': 'ٯ', 'ن': 'ں', 'ي': 'ى',
};
/** Huruf yang titiknya di bawah */
const BELOW = new Set(['ب', 'ج', 'ي']);
export const dotsOf = (label) => ({ n: DOTS[label] || 0, pos: BELOW.has(label) ? 'bawah' : 'atas' });

export const emptyDaily = () => ({ rec: {}, days: {}, stars: 0, bestEver: 0 });

// ------------------------------------------------------------ tarikh & rawak
export function dayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Penjana rawak bersemaian (mulberry32 + cincang rentetan) */
export function seededRnd(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------ kolam huruf
/** Huruf yang sudah diperkenalkan: set Latih yang tubinya tamat + huruf Hijaiyah yang sudah disurih. Kosong → Set 1. */
export function letterPool({ drillTrained = new Set(), done = {} } = {}) {
  const ids = new Set();
  for (const sid of drillTrained) getSet(sid)?.letters.forEach((id) => ids.add(id));
  for (const id of done.hijaiyah || []) if (letterOf(id)) ids.add(id);
  const out = LETTERS.map((l) => l.id).filter((id) => ids.has(id));
  return out.length ? out : [...SETS[0].letters];
}

/** Huruf layak untuk tahap (titik: hanya huruf bertitik yang ada bentuk rangka) */
export function eligible(tier, id) {
  const l = letterOf(id);
  if (!l) return false;
  if (tier === 'titik') return DOTS[l.label] > 0 && !!DOTLESS[l.label];
  return true;
}

// ------------------------------------------------------------ rekod & kelemahan
const recOf = (daily, tier, id) => daily.rec?.[tier]?.[id] || [];
const missIn = (arr) => arr.filter((x) => !x).length;

/** Rekod satu jawapan (pulangkan daily baharu; tidak menyentuh mahkota) */
export function recordDaily(daily, tier, id, ok) {
  const rec = { ...daily.rec, [tier]: { ...(daily.rec[tier] || {}) } };
  rec[tier][id] = [...recOf(daily, tier, id), ok ? 1 : 0].slice(-KEEP);
  return { ...daily, rec };
}

export const isWeakIn = (daily, tier, id) => missIn(recOf(daily, tier, id)) >= WEAK_AT;

/** Huruf lemah dalam tahap, paling kerap salah dahulu */
export function weakIn(daily, tier, pool) {
  return pool.filter((id) => eligible(tier, id) && isWeakIn(daily, tier, id))
    .sort((a, b) => missIn(recOf(daily, tier, b)) - missIn(recOf(daily, tier, a)));
}

export function tierMastered(daily, tier, pool) {
  const ids = pool.filter((id) => eligible(tier, id));
  return ids.every((id) => recOf(daily, tier, id).length >= MASTER_N && !isWeakIn(daily, tier, id));
}

/** Tahap aktif pertama yang belum mahir (semua mahir → tahap aktif terakhir) */
export function currentTier(daily, pool) {
  return ACTIVE_TIERS.find((t) => !tierMastered(daily, t, pool)) || ACTIVE_TIERS[ACTIVE_TIERS.length - 1];
}

/** Semua kelemahan merentas tahap aktif: [{ tier, id }] (tahap rendah dahulu) */
export function allWeak(daily, pool) {
  return ACTIVE_TIERS.flatMap((tier) => weakIn(daily, tier, pool).map((id) => ({ tier, id })));
}

// ------------------------------------------------------------ penjana soalan
/** Satu soalan: { tier, letter, ...data permainan } */
export function makeDailyQuestion(tier, id, rnd) {
  const l = letterOf(id);
  if (tier === 'huruf') return { tier, letter: id, choices: makeQuestion('sama', l, rnd, 5).choices, answer: l.label };
  if (tier === 'titik') return { tier, letter: id, skeleton: DOTLESS[l.label], answer: dotsOf(l.label) };
  return { tier: 'tulis', letter: id };
}

/**
 * Pilih soalan seterusnya. Campuran: ~60% huruf lemah, ~25% tahap semasa, ~15% jenis permainan lain.
 * @param ctx { pool, tulisLeft, lastId }
 */
export function nextQuestion(daily, rnd, { pool, tulisLeft = MAX_TULIS, lastId = null }) {
  const tiers = ACTIVE_TIERS.filter((t) => t !== 'tulis' || tulisLeft > 0);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const notLast = (arr) => (arr.length > 1 ? arr.filter((x) => (x.id || x) !== lastId) : arr);
  const r = rnd();
  const weak = notLast(allWeak(daily, pool).filter((w) => tiers.includes(w.tier)));
  if (r < 0.6 && weak.length) {
    const w = pick(weak);
    return makeDailyQuestion(w.tier, w.id, rnd);
  }
  const cur = currentTier(daily, pool);
  const others = tiers.filter((t) => t !== cur);
  let tier = cur;
  if (r >= 0.85 && others.length) tier = pick(others); // kepelbagaian: jenis permainan lain
  if (!tiers.includes(tier)) tier = pick(tiers.filter((t) => t !== 'tulis'));
  const ids = notLast(pool.filter((id) => eligible(tier, id)));
  if (!ids.length) tier = 'huruf';
  return makeDailyQuestion(tier, pick(ids.length ? ids : notLast(pool)), rnd);
}

// ------------------------------------------------------------ markah, hari, peringkat
/** Bintang untuk jawapan betul dengan `streak` betul berturut-turut (termasuk yang ini) */
export const starsFor = (streak) => (streak >= COMBO_AT ? 2 : 1);

export function rankOf(stars) {
  let r = RANKS[0];
  for (const x of RANKS) if (stars >= x.at) r = x;
  const next = RANKS[RANKS.indexOf(r) + 1] || null;
  return { ...r, next };
}

/** Bilangan main hari ini (untuk semaian) */
export const playsToday = (daily, day) => daily.days?.[day]?.plays || 0;

/** Hari terakhir dimainkan sebelum `day`: { day, best } atau null */
export function previousDay(daily, day) {
  const keys = Object.keys(daily.days || {}).filter((k) => k < day).sort();
  const k = keys[keys.length - 1];
  return k ? { day: k, best: daily.days[k].best } : null;
}

/** Tamat pusingan: kemas kini hari, jumlah bintang, rekod peribadi */
export function finishRound(daily, day, score) {
  const today = daily.days[day] || { best: 0, plays: 0 };
  const days = { ...daily.days, [day]: { best: Math.max(today.best, score), plays: today.plays + 1 } };
  for (const k of Object.keys(days).sort().slice(0, -KEEP_DAYS)) delete days[k];
  const record = score > daily.bestEver && score > 0;
  return { daily: { ...daily, days, stars: daily.stars + score, bestEver: Math.max(daily.bestEver, score) }, record };
}

// ------------------------------------------------------------ kad Fokus Sekarang
/**
 * Cadangan latihan berdasarkan kelemahan: { tier, ids, path, title } atau null.
 * huruf/titik → Latih tubi set huruf paling lemah; tulis → surih Hijaiyah huruf itu.
 */
export function dailyFocus(daily, pool) {
  const weak = allWeak(daily, pool);
  if (!weak.length) return null;
  const { tier, id } = weak[0];
  const ids = weak.filter((w) => w.tier === tier).map((w) => w.id).slice(0, 3);
  const path = tier === 'tulis' ? `/surih/hijaiyah/${id}` : `/latih/${SETS.find((s) => s.letters.includes(id)).id}/tubi`;
  return { tier, ids, path, title: TIER_NAME[tier] };
}
