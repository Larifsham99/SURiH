/**
 * Keadaan aplikasi (Fasa 2: dalam memori sahaja).
 * Fasa 6: kemajuan → IndexedDB, tetapan → localStorage.
 */
const DEMO = import.meta.env.DEV;

export const state = {
  // Kemajuan: { [moduleId]: Set(itemId) }
  done: {
    garisan: new Set(DEMO ? ['mendatar', 'menegak', 'serong'] : []),
    abc: new Set(DEMO ? ['UA', 'UB', 'UC', 'UD', 'La'] : []),
    nombor: new Set(DEMO ? ['N0', 'N1'] : []),
    hijaiyah: new Set(DEMO ? ['H1'] : []),
    bentuk: new Set(),
    cabaran: new Set(),
  },
  stars: DEMO ? 11 : 0,
  settings: { sound: true, music: true, reminderMin: 0 },
  parentUnlocked: false,
};

export function markDone(moduleId, itemId) {
  const set = state.done[moduleId];
  if (!set.has(itemId)) set.add(itemId);
  state.stars += 1; // ganjaran ikut usaha: setiap aktiviti siap = 1 bintang
}

export function resetProgress() {
  for (const k of Object.keys(state.done)) state.done[k].clear();
  state.stars = 0;
}
