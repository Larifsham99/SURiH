/**
 * Cabaran: set 5 surihan campuran daripada item yang sudah disiapkan.
 * Jika kemajuan belum cukup, dilengkapkan dengan item asas (sandaran).
 * Set ditentukan oleh id set (C1…C5) dan kemajuan, jadi "Ulang" = set sama.
 */
import { MODULES } from './modules.js';
import { getGlyph } from './glyphs/index.js';

const SOURCES = ['garisan', 'abc', 'nombor', 'hijaiyah', 'bentuk'];
const FALLBACK = [
  'garisan/mendatar', 'garisan/menegak', 'bentuk/bulatan', 'nombor/N1', 'abc/UA',
  'garisan/serong', 'bentuk/segitiga', 'abc/UI', 'nombor/N7', 'hijaiyah/H1',
];

function rngFor(seedText) {
  let h = 2166136261;
  for (const ch of seedText) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** @returns {{module: string, id: string}[]} */
export function buildChallenge(setId, done, { size = 5 } = {}) {
  const rnd = rngFor(setId);
  const lists = shuffle(SOURCES, rnd)
    .map((m) => shuffle(
      MODULES.find((x) => x.id === m).items
        .filter((it) => done[m]?.has(it.id) && getGlyph(m, it.id))
        .map((it) => ({ module: m, id: it.id })),
      rnd,
    ))
    .filter((l) => l.length);

  // Giliran antara modul supaya set bercampur
  const out = [];
  for (let k = 0; out.length < size && lists.some((l) => l.length > k); k++) {
    for (const l of lists) if (l[k] && out.length < size) out.push(l[k]);
  }

  const have = new Set(out.map((x) => `${x.module}/${x.id}`));
  for (const f of FALLBACK) {
    if (out.length >= size) break;
    if (have.has(f)) continue;
    const [module, id] = f.split('/');
    out.push({ module, id });
  }
  return shuffle(out, rnd);
}
