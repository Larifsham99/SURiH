/**
 * Keadaan aplikasi + simpanan kekal pada peranti (Fasa 6).
 *   Kemajuan: { v, done: { modul: [id] }, stars, stickers } → IndexedDB
 *   Tetapan:  { sound, music, reminderMin }                 → localStorage
 * Data yang dimuatkan disahkan: modul/item yang tidak wujud diabaikan,
 * nilai rosak kembali ke lalai. Simpanan yang gagal tidak menghentikan aplikasi.
 */
import { MODULES, getItem } from '../content/modules.js';
import { memoryKV } from '../storage/db.js';
import { newStickers } from '../content/stickers.js';
import { MISSIONS } from '../content/missions.js';
import { LETTERS, SETS, applyAnswer } from '../content/drill.js';
import { TIERS, KEEP, emptyDaily, recordDaily, finishRound, dayKey } from '../content/daily.js';

const VERSION = 1;
export const REMINDER_OPTIONS = [0, 10, 15, 20, 30];
export const DEFAULT_SETTINGS = Object.freeze({ sound: true, music: true, reminderMin: 0 });

const emptyDone = () => Object.fromEntries(MODULES.map((m) => [m.id, new Set()]));

export const state = {
  done: emptyDone(),          // { [moduleId]: Set(itemId) }
  stars: 0,
  stickers: new Set(),        // id pelekat yang diperoleh
  missions: {},               // { [misiId]: bilangan langkah siap } (medan tambahan, versi kekal 1)
  skill: emptyDone(),         // Uji Kemahiran lulus: { [moduleId]: Set(itemId) } (medan tambahan)
  drill: {},                  // Latih & Uji: { [hurufId]: { ok: [[jenis, sesi]], miss } } (medan tambahan)
  drillSession: 0,            // bilangan sesi ujian (untuk syarat 2 sesi berlainan)
  drillTrained: new Set(),    // id set yang latih tubinya sudah tamat
  daily: emptyDaily(),        // Cabaran Harian: { rec: { [tahap]: { [hurufId]: [1,0,…] } }, days: { [YYYY-MM-DD]: { best, plays } }, stars, bestEver }
  opened: new Set(),          // id modul yang pernah dibuka (lencana "Baharu!")
  last: null,                 // aktiviti terakhir { m, i } (butang "Sambung")
  settings: { ...DEFAULT_SETTINGS },
  parentUnlocked: false,      // sesi sahaja, tidak disimpan
};

let kv = memoryKV();
/** Tetapkan backend simpanan (aplikasi: createKV(); ujian: memoryKV()) */
export function useBackend(backend) { kv = backend; }

const quiet = async (p) => { try { await p; } catch { /* simpanan gagal: teruskan */ } };

// ------------------------------------------------------------ serialisasi
export function serializeProgress(s) {
  return {
    v: VERSION,
    done: Object.fromEntries(Object.entries(s.done).map(([k, set]) => [k, [...set]])),
    stars: s.stars,
    stickers: [...s.stickers],
    missions: { ...s.missions },
    skill: Object.fromEntries(Object.entries(s.skill).map(([k, set]) => [k, [...set]])),
    drill: JSON.parse(JSON.stringify(s.drill)),
    drillSession: s.drillSession,
    drillTrained: [...s.drillTrained],
    daily: JSON.parse(JSON.stringify(s.daily)),
    opened: [...s.opened],
    last: s.last ? { ...s.last } : null,
  };
}

export function applyProgress(s, blob) {
  s.done = emptyDone();
  s.stars = 0;
  s.stickers = new Set();
  s.missions = {};
  s.skill = emptyDone();
  s.drill = {};
  s.drillSession = 0;
  s.drillTrained = new Set();
  s.daily = emptyDaily();
  s.opened = new Set();
  s.last = null;
  if (!blob || typeof blob !== 'object' || blob.v !== VERSION) return;
  for (const key of ['done', 'skill']) {
    if (!blob[key] || typeof blob[key] !== 'object') continue;
    for (const m of MODULES) {
      const ids = Array.isArray(blob[key][m.id]) ? blob[key][m.id] : [];
      const valid = new Set(m.items.map((it) => it.id));
      for (const id of ids) if (valid.has(id)) s[key][m.id].add(id);
    }
  }
  // Versi lama: permainan sambung huruf dahulu di bawah modul hijaiyah
  const oldHij = Array.isArray(blob.done?.hijaiyah) ? blob.done.hijaiyah : [];
  const sambung = MODULES.find((m) => m.id === 'sambung');
  for (const id of oldHij) if (/^[SJPL]\d+$/.test(id) && getItem(sambung, id)) s.done.sambung.add(id);
  const n = Number(blob.stars);
  s.stars = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  if (Array.isArray(blob.stickers)) for (const id of blob.stickers) if (typeof id === 'string') s.stickers.add(id);
  if (blob.missions && typeof blob.missions === 'object') {
    for (const ms of MISSIONS) {
      const k = Number(blob.missions[ms.id]);
      if (Number.isInteger(k) && k > 0) s.missions[ms.id] = Math.min(k, ms.steps.length);
    }
  }
  if (blob.drill && typeof blob.drill === 'object') {
    for (const l of LETTERS) {
      const r = blob.drill[l.id];
      if (!r || typeof r !== 'object') continue;
      const ok = Array.isArray(r.ok) ? r.ok.filter((x) => Array.isArray(x) && typeof x[0] === 'string' && Number.isInteger(x[1])).map((x) => [x[0], x[1]]) : [];
      const miss = Number.isInteger(r.miss) && r.miss > 0 ? r.miss : 0;
      const rec = { ok, miss };
      if (r.crown === true) { rec.crown = true; if (r.dim === true) rec.dim = true; }
      if (ok.length || miss || rec.crown) s.drill[l.id] = rec;
    }
  }
  const ds = Number(blob.drillSession);
  s.drillSession = Number.isInteger(ds) && ds > 0 ? ds : 0;
  if (Array.isArray(blob.drillTrained)) for (const id of blob.drillTrained) if (SETS.some((x) => x.id === id)) s.drillTrained.add(id);
  s.daily = cleanDaily(blob.daily);
  if (Array.isArray(blob.opened)) for (const id of blob.opened) if (MODULES.some((m) => m.id === id)) s.opened.add(id);
  const l = blob.last;
  if (l && typeof l === 'object') {
    const mod = MODULES.find((m) => m.id === l.m);
    if (mod && mod.items.some((it) => it.id === l.i)) s.last = { m: l.m, i: l.i };
  }
}

/** Sahkan data Cabaran Harian yang dimuatkan */
function cleanDaily(b) {
  const d = emptyDaily();
  if (!b || typeof b !== 'object') return d;
  const ids = new Set(LETTERS.map((l) => l.id));
  for (const t of TIERS) {
    const r = b.rec?.[t];
    if (!r || typeof r !== 'object') continue;
    for (const [id, arr] of Object.entries(r)) {
      if (!ids.has(id) || !Array.isArray(arr)) continue;
      const v = arr.filter((x) => x === 0 || x === 1).slice(-KEEP);
      if (v.length) (d.rec[t] ||= {})[id] = v;
    }
  }
  if (b.days && typeof b.days === 'object') {
    for (const [k, v] of Object.entries(b.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !v || typeof v !== 'object') continue;
      const best = Number.isInteger(v.best) && v.best > 0 ? v.best : 0;
      const plays = Number.isInteger(v.plays) && v.plays > 0 ? v.plays : 0;
      d.days[k] = { best, plays };
    }
  }
  for (const k of ['stars', 'bestEver']) d[k] = Number.isInteger(b[k]) && b[k] > 0 ? b[k] : 0;
  return d;
}

export function applySettings(s, blob) {
  const out = { ...DEFAULT_SETTINGS };
  if (blob && typeof blob === 'object') {
    if (typeof blob.sound === 'boolean') out.sound = blob.sound;
    if (typeof blob.music === 'boolean') out.music = blob.music;
    if (REMINDER_OPTIONS.includes(blob.reminderMin)) out.reminderMin = blob.reminderMin;
  }
  s.settings = out;
}

// ------------------------------------------------------------ muat & simpan
export async function loadState(backend = kv) {
  kv = backend;
  let progress;
  let settings;
  try { progress = await kv.get('progress'); } catch { /* abaikan */ }
  try { settings = await kv.get('settings'); } catch { /* abaikan */ }
  applyProgress(state, progress);
  applySettings(state, settings);
}

const saveProgress = () => quiet(kv.set('progress', serializeProgress(state)));
const saveSettings = () => quiet(kv.set('settings', { ...state.settings }));

// ------------------------------------------------------------ tindakan
/** Tandakan aktiviti siap: +1 bintang (ganjaran ikut usaha) + pelekat baharu jika layak. */
export async function markDone(moduleId, itemId) {
  const set = state.done[moduleId];
  if (set && !set.has(itemId)) set.add(itemId);
  state.stars += 1;
  const fresh = newStickers(state.done, state.stickers);
  for (const id of fresh) state.stickers.add(id);
  await saveProgress();
  return { stars: state.stars, newStickers: fresh };
}

/** Uji Kemahiran: semua tahap bagi satu item lulus. */
export async function markSkill(moduleId, itemId) {
  const set = state.skill[moduleId];
  if (!set || set.has(itemId)) return;
  set.add(itemId);
  await saveProgress();
}

/** Latih & Uji: mula sesi ujian baharu. Pulang nombor sesi. */
export async function startDrillSession() {
  state.drillSession += 1;
  await saveProgress();
  return state.drillSession;
}

/** Latih & Uji: rekod jawapan. ok = betul pada cubaan pertama. */
export async function recordAnswer(letterId, type, session, ok) {
  state.drill[letterId] = applyAnswer(state.drill[letterId], type, session, ok);
  await saveProgress();
}

/** Cabaran Harian: rekod satu jawapan (isyarat kelemahan sahaja, bukan mahkota). */
export async function recordDailyAnswer(tier, letterId, ok) {
  state.daily = recordDaily(state.daily, tier, letterId, ok);
  await saveProgress();
}

/** Cabaran Harian: tamat pusingan. Pulang { record } (rekod peribadi baharu). */
export async function finishDailyRound(score, day = dayKey()) {
  const r = finishRound(state.daily, day, score);
  state.daily = r.daily;
  await saveProgress();
  return { record: r.record };
}

/** Latih & Uji: latih tubi satu set tamat. */
export async function markTrained(setId) {
  if (state.drillTrained.has(setId)) return;
  state.drillTrained.add(setId);
  await saveProgress();
}

/** Modul dibuka buat kali pertama (buang lencana "Baharu!"). */
export async function markOpened(moduleId) {
  if (state.opened.has(moduleId)) return;
  state.opened.add(moduleId);
  await saveProgress();
}

/** Ingat aktiviti terakhir untuk butang "Sambung". */
export async function setLast(m, i) {
  if (state.last && state.last.m === m && state.last.i === i) return;
  state.last = { m, i };
  await saveProgress();
}

/** Misi: langkah ke-`step` siap (hanya jika ia langkah semasa). Pulang bilangan langkah siap. */
export async function advanceMission(id, step) {
  const ms = MISSIONS.find((x) => x.id === id);
  if (!ms) return 0;
  const cur = state.missions[id] || 0;
  if (step === cur && cur < ms.steps.length) {
    state.missions[id] = cur + 1;
    await saveProgress();
  }
  return state.missions[id] || 0;
}

/** Main semula misi yang sudah tamat */
export async function restartMission(id) {
  delete state.missions[id];
  await saveProgress();
}

export async function resetProgress({ persist = true } = {}) {
  applyProgress(state, null);
  if (persist) await saveProgress();
}

export async function setSetting(key, value) {
  applySettings(state, { ...state.settings, [key]: value });
  await saveSettings();
}
