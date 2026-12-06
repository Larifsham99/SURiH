/**
 * Simpanan kunci–nilai pada peranti (tiada pelayan, tiada akaun).
 *  - Kemajuan → IndexedDB (pangkalan "surih", stor "kv")
 *  - Tetapan  → localStorage ("surih.settings")
 * Jika IndexedDB tiada (contoh: mod peribadi lama), guna localStorage;
 * jika itu juga tiada, simpan dalam memori sahaja (aplikasi tetap berfungsi).
 * Semua kaedah async dan tidak membuang ralat ke luar.
 */
const DB = 'surih';
const STORE = 'kv';
const LS_PREFIX = 'surih.';

export function memoryKV() {
  const m = new Map();
  return {
    kind: 'memory',
    get: async (k) => (m.has(k) ? structuredClone(m.get(k)) : undefined),
    set: async (k, v) => { m.set(k, structuredClone(v)); },
    del: async (k) => { m.delete(k); },
  };
}

function lsKV() {
  try {
    const t = '__surih_t';
    localStorage.setItem(t, '1');
    localStorage.removeItem(t);
  } catch {
    return null;
  }
  return {
    kind: 'localStorage',
    get: async (k) => {
      const raw = localStorage.getItem(LS_PREFIX + k);
      return raw == null ? undefined : JSON.parse(raw);
    },
    set: async (k, v) => localStorage.setItem(LS_PREFIX + k, JSON.stringify(v)),
    del: async (k) => localStorage.removeItem(LS_PREFIX + k),
  };
}

function idbKV() {
  if (typeof indexedDB === 'undefined') return null;
  let dbp = null;
  const open = () => (dbp ||= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('IndexedDB blocked'));
  }));
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const req = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(req?.result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  };
  return {
    kind: 'indexedDB',
    get: (k) => tx('readonly', (s) => s.get(k)),
    set: (k, v) => tx('readwrite', (s) => s.put(v, k)),
    del: (k) => tx('readwrite', (s) => s.delete(k)),
  };
}

/** Backend lalai untuk aplikasi: tetapan → localStorage, lain-lain → IndexedDB */
export function createKV() {
  const mem = memoryKV();
  const ls = lsKV();
  const idb = idbKV();
  const pick = (k) => (k === 'settings' ? ls || idb || mem : idb || ls || mem);
  // Jika IndexedDB gagal semasa digunakan, beralih ke sandaran seterusnya
  const safe = (op) => async (k, v) => {
    const primary = pick(k);
    try {
      return await primary[op](k, v);
    } catch {
      const alt = primary === idb ? ls || mem : mem;
      return alt[op](k, v);
    }
  };
  return { kind: `${idb ? 'indexedDB' : ls ? 'localStorage' : 'memory'}`, get: safe('get'), set: safe('set'), del: safe('del') };
}

/** Minta pelayar tidak memadam data secara automatik (penting untuk iOS). */
export async function requestPersist() {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
    return (await navigator.storage?.persist?.()) || false;
  } catch {
    return false;
  }
}
