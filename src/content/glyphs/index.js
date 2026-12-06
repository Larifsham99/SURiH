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

const BY_MODULE = { garisan, abc, nombor, hijaiyah, bentuk };

export function getGlyph(moduleId, itemId) {
  return BY_MODULE[moduleId]?.[itemId] || null;
}

export function allGlyphs() {
  return Object.entries(BY_MODULE).flatMap(([m, set]) =>
    Object.entries(set).map(([id, g]) => ({ module: m, id, ...g })));
}
