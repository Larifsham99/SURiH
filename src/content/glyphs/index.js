/**
 * Data laluan menyurih, mengikut modul.
 * Format setiap glif (kotak 100×100):
 *   { strokes: [ { d: 'M.. L.. C..' } | { dot: [x, y] } ], dir?: 'rtl', note?: '...' }
 * Laluan SVG mutlak sahaja: M L H V Q C Z. Urutan strok = urutan tatasusunan.
 * Arah strok = arah laluan ditulis (titik M ialah titik mula).
 */
import garisan from './garisan.json';
import abc from './abc.json';
import nombor from './nombor.json';
import hijaiyah from './hijaiyah.json';
import bentuk from './bentuk.json';
import { fitGlyph } from '../../tracing/session.js';

const BY_MODULE = { garisan, abc, nombor, hijaiyah, bentuk };
// Strok Surih sambungan (S1…) disimpan dalam hijaiyah.json
const ALIAS = { sambung: 'hijaiyah' };

// Hijaiyah dikarang pada saiz fon (rujukan Naskh); dibesarkan & dipusatkan
// untuk disurih. Rumi kekal pada garis panduan KSPK.
const FIT = { hijaiyah: { size: 80, maxScale: 1.8 }, sambung: { size: 80, maxScale: 1.8, wide: true } };
const cache = new Map();

/** Glif untuk paparan aplikasi (hijaiyah sudah dimuatkan). */
export function getGlyph(moduleId, itemId) {
  const raw = BY_MODULE[ALIAS[moduleId] || moduleId]?.[itemId];
  if (!raw) return null;
  if (!FIT[moduleId]) return raw;
  const key = `${moduleId}/${itemId}`;
  if (!cache.has(key)) cache.set(key, fitGlyph(raw, FIT[moduleId]));
  return cache.get(key);
}

/** Data mentah (untuk alat & ujian). */
export function allGlyphs() {
  return Object.entries(BY_MODULE).flatMap(([m, set]) =>
    Object.entries(set).map(([id, g]) => ({ module: m, id, ...g })));
}
