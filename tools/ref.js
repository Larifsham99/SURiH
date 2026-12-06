/**
 * Huruf rujukan fon untuk alat dalaman (lembaran semakan & penyunting).
 * Semua dalam unit kotak 100×100 supaya data strok boleh dipadankan.
 *
 *  - Rumi huruf besar & nombor: tinggi huruf besar fon = 14 → 86
 *  - Rumi huruf kecil: ketinggian-x fon = 38 → 72 (garis dasar 72)
 *  - Hijaiyah: Noto Naskh Arabic, saiz 72, garis dasar y = 60
 */
const metrics = {};

export async function loadRefFonts() {
  await Promise.all([
    document.fonts.load('700 100px Andika'),
    document.fonts.load('700 100px "Noto Naskh Arabic"', 'بتث'),
  ]);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = '700 100px Andika';
  metrics.cap = ctx.measureText('H').actualBoundingBoxAscent / 100;
  metrics.x = ctx.measureText('x').actualBoundingBoxAscent / 100;
}

export const AR_SIZE = 72;
export const AR_BASE = 60;

/** <text> SVG untuk satu item modul, atau '' jika tiada rujukan fon */
export function refText(item, opacity = 0.12) {
  if (!item || item.kind === 'path' || item.kind === 'set') return '';
  const fill = `rgba(43,35,80,${opacity})`;
  if (item.kind === 'arabic') {
    return `<text x="50" y="${AR_BASE}" text-anchor="middle" font-size="${AR_SIZE}" font-family="Noto Naskh Arabic" font-weight="700" fill="${fill}" direction="rtl">${item.label}</text>`;
  }
  const lower = /^[a-z]$/.test(item.label);
  const size = lower ? 34 / metrics.x : 72 / metrics.cap;
  const base = lower ? 72 : 86;
  return `<text x="50" y="${base}" text-anchor="middle" font-size="${size.toFixed(1)}" font-family="Andika" font-weight="700" fill="${fill}">${item.label}</text>`;
}
