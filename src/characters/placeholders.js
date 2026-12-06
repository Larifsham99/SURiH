/**
 * KARAKTER SEMENTARA (Fasa 2)
 * ---------------------------------------------------------------
 * Lukisan SVG ringkas sebagai pemegang tempat sehingga aset 3D
 * muktamad disediakan (Fasa 5). Ia BUKAN reka bentuk akhir — hanya
 * untuk menguji susunan, saiz dan warna pada skrin.
 *
 * Syarat aurat dipatuhi walaupun pada pemegang tempat:
 *  - tudung menutup kepala, leher dan dada
 *  - lengan panjang, handsock menutup tangan & jari sepenuhnya
 *  - pakaian labuh dan longgar, seluar panjang
 *
 * Skrin TIDAK memanggil fail ini terus; gunakan characters/index.js
 * supaya penggantian kepada aset sebenar hanya berlaku di satu tempat.
 */

const PALETTE = {
  hana: { main: '#7b3fe4', deep: '#5a24b8', light: '#a77cf2', glove: '#4a1d9a', acc: 'star' },
  dina: { main: '#14b8c4', deep: '#0b8a94', light: '#6fd9e0', glove: '#087078', acc: 'flower' },
  yaya: { main: '#e8344e', deep: '#b81d36', light: '#f47b8d', glove: '#94142a', acc: 'heart' },
};

// Ketinggian relatif: Hana paling tua (tinggi), Dina paling muda (rendah)
export const HEIGHT = { hana: 1, yaya: 0.94, dina: 0.84, mimi: 0.62 };

const SKIN = '#ffd9c2';
const EYE = '#3a2340';

function accessory(kind, x, y) {
  if (kind === 'star') {
    return `<path transform="translate(${x} ${y}) scale(0.5)" d="M0-14 4-4 15-4 6 3 9 14 0 7-9 14-6 3-15-4-4-4Z" fill="#ffc531" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`;
  }
  if (kind === 'flower') {
    const petals = [0, 72, 144, 216, 288]
      .map((a) => `<ellipse rx="3.4" ry="5.4" transform="rotate(${a}) translate(0 -5)" fill="#fff"/>`)
      .join('');
    return `<g transform="translate(${x} ${y})">${petals}<circle r="3" fill="#ffc531"/></g>`;
  }
  // heart
  return `<path transform="translate(${x} ${y}) scale(0.55)" d="M0 12C-14 2-14-8-7-10-3-11 0-7 0-5 0-7 3-11 7-10 14-8 14 2 0 12Z" fill="#ffd1da" stroke="#fff" stroke-width="3"/>`;
}

function face(mood) {
  const eyesOpen = `
    <circle cx="49" cy="57" r="6.2" fill="${EYE}"/><circle cx="71" cy="57" r="6.2" fill="${EYE}"/>
    <circle cx="51" cy="54.6" r="2.3" fill="#fff"/><circle cx="73" cy="54.6" r="2.3" fill="#fff"/>`;
  const eyesHappy = `
    <path d="M43 58q6-7 12 0M65 58q6-7 12 0" stroke="${EYE}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const mouth =
    mood === 'cheer'
      ? `<path d="M52 67q8 11 16 0Z" fill="#c2384f" stroke="#c2384f" stroke-width="2" stroke-linejoin="round"/>`
      : `<path d="M53 67q7 6 14 0" stroke="#c2384f" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `
    ${mood === 'cheer' ? eyesHappy : eyesOpen}
    <ellipse cx="42" cy="66" rx="5" ry="3" fill="#ff9fb0" opacity=".6"/>
    <ellipse cx="78" cy="66" rx="5" ry="3" fill="#ff9fb0" opacity=".6"/>
    ${mouth}`;
}

function arms(pose, p) {
  // Lengan baju (warna utama) + handsock (warna gelap, menutup jari)
  const sleeve = (d) => `<path d="${d}" stroke="${p.main}" stroke-width="15" stroke-linecap="round" fill="none"/>`;
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="${p.glove}"/>`;
  if (pose === 'cheer') {
    return sleeve('M32 100 8 66') + sleeve('M88 100 112 66') + hand(6, 62) + hand(114, 62);
  }
  if (pose === 'point') {
    return sleeve('M34 106 26 146') + sleeve('M86 104 112 92') + hand(25, 150) + hand(116, 90);
  }
  return sleeve('M34 106 27 146') + sleeve('M86 106 93 146') + hand(26, 150) + hand(94, 150);
}

/** Gadis bertudung: name = hana|dina|yaya, pose = idle|cheer|point */
export function girlSVG(name, pose = 'idle', label = '') {
  const p = PALETTE[name];
  const mood = pose === 'cheer' ? 'cheer' : 'idle';
  return `
<svg class="char char-${name}" viewBox="0 0 120 200" role="img" aria-label="${label || name}">
  <ellipse cx="60" cy="194" rx="38" ry="5" fill="#2b2350" opacity=".12"/>
  <!-- seluar panjang + kasut -->
  <rect x="40" y="160" width="15" height="28" rx="6" fill="${p.deep}"/>
  <rect x="65" y="160" width="15" height="28" rx="6" fill="${p.deep}"/>
  <ellipse cx="46" cy="190" rx="12" ry="6" fill="#fff"/><ellipse cx="74" cy="190" rx="12" ry="6" fill="#fff"/>
  <!-- baju labuh, longgar -->
  <path d="M30 98H90L104 168Q60 178 16 168Z" fill="${p.light}"/>
  <path d="M60 100V172" stroke="${p.main}" stroke-width="3" opacity=".5"/>
  ${arms(pose, p)}
  <!-- tudung: menutup kepala, leher, bahu & dada -->
  <path d="M22 52a38 38 0 0 1 76 0L104 112Q60 128 16 112Z" fill="${p.main}"/>
  <path d="M30 56a30 30 0 0 1 60 0" stroke="${p.deep}" stroke-width="2.5" fill="none" opacity=".35"/>
  <!-- wajah (dibingkai tudung, tiada rambut) -->
  <ellipse cx="60" cy="60" rx="25" ry="24" fill="${SKIN}"/>
  ${face(mood)}
  ${accessory(p.acc, 86, 30)}
</svg>`;
}

/** Mimi — kucing biru */
export function mimiSVG(pose = 'idle', label = 'Mimi') {
  const cheer = pose === 'cheer';
  return `
<svg class="char char-mimi" viewBox="0 0 120 124" role="img" aria-label="${label}">
  <ellipse cx="60" cy="119" rx="34" ry="5" fill="#2b2350" opacity=".12"/>
  <path d="M92 100q22-6 14-30" stroke="#3d7bf0" stroke-width="12" fill="none" stroke-linecap="round"/>
  <ellipse cx="60" cy="96" rx="32" ry="24" fill="#3d7bf0"/>
  <ellipse cx="60" cy="102" rx="18" ry="14" fill="#e2ecff"/>
  <ellipse cx="44" cy="116" rx="9" ry="6" fill="#e2ecff"/><ellipse cx="76" cy="116" rx="9" ry="6" fill="#e2ecff"/>
  <path d="M22 40 26 6 50 26ZM98 40 94 6 70 26Z" fill="#3d7bf0"/>
  <path d="M28 30 30 14 42 25ZM92 30 90 14 78 25Z" fill="#ffb3c6"/>
  <circle cx="60" cy="48" r="38" fill="#5a92f5"/>
  <ellipse cx="60" cy="60" rx="20" ry="14" fill="#e2ecff"/>
  ${
    cheer
      ? `<path d="M36 46q8-9 16 0M68 46q8-9 16 0" stroke="${EYE}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : `<circle cx="44" cy="45" r="10" fill="${EYE}"/><circle cx="76" cy="45" r="10" fill="${EYE}"/>
         <circle cx="47.5" cy="41" r="3.8" fill="#fff"/><circle cx="79.5" cy="41" r="3.8" fill="#fff"/>
         <circle cx="41" cy="49" r="1.6" fill="#fff"/><circle cx="73" cy="49" r="1.6" fill="#fff"/>`
  }
  <path d="M57 56h6l-3 3.5Z" fill="#ff7a9a"/>
  <path d="M60 59.5q-4 6-9 2M60 59.5q4 6 9 2" stroke="${EYE}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M38 82q22 10 44 0" stroke="#ffc531" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path transform="translate(60 90) scale(.45)" d="M0-14 4-4 15-4 6 3 9 14 0 7-9 14-6 3-15-4-4-4Z" fill="#ffc531" stroke="#fff" stroke-width="3"/>
</svg>`;
}
