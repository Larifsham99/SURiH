/**
 * Keadaan aplikasi + simpanan kekal pada peranti (Fasa 6).
 *   Kemajuan: { v, done: { modul: [id] }, stars, stickers } → IndexedDB
 *   Tetapan:  { sound, music, reminderMin }                 → localStorage
 * Data yang dimuatkan disahkan: modul/item yang tidak wujud diabaikan,
 * nilai rosak kembali ke lalai. Simpanan yang gagal tidak menghentikan aplikasi.
 */
import { MODULES } from '../content/modules.js';
import { memoryKV } from '../storage/db.js';
import { newStickers } from '../content/stickers.js';

const VERSION = 1;
export const REMINDER_OPTIONS = [0, 10, 15, 20, 30];
export const DEFAULT_SETTINGS = Object.freeze({ sound: true, music: true, reminderMin: 0 });

const emptyDone = () => Object.fromEntries(MODULES.map((m) => [m.id, new Set()]));

export const state = {
  done: emptyDone(),          // { [moduleId]: Set(itemId) }
  stars: 0,
  stickers: new Set(),        // id pelekat yang diperoleh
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
  };
}

export function applyProgress(s, blob) {
  s.done = emptyDone();
  s.stars = 0;
  s.stickers = new Set();
  if (!blob || typeof blob !== 'object' || blob.v !== VERSION) return;
  if (blob.done && typeof blob.done === 'object') {
    for (const m of MODULES) {
      const ids = Array.isArray(blob.done[m.id]) ? blob.done[m.id] : [];
      const valid = new Set(m.items.map((it) => it.id));
      for (const id of ids) if (valid.has(id)) s.done[m.id].add(id);
    }
  }
  const n = Number(blob.stars);
  s.stars = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  if (Array.isArray(blob.stickers)) for (const id of blob.stickers) if (typeof id === 'string') s.stickers.add(id);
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

export async function resetProgress({ persist = true } = {}) {
  applyProgress(state, null);
  if (persist) await saveProgress();
}

export async function setSetting(key, value) {
  applySettings(state, { ...state.settings, [key]: value });
  await saveSettings();
}
