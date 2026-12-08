/**
 * Kit UI — penjana HTML kecil yang dikongsi semua skrin.
 */
import { PATHS } from '../content/modules.js';

export const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4 7 12l8 8"/></svg>',
  redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 3v5h5"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" fill="currentColor"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5 10 18 19.5 6.5"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4l8 8-8 8"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3Z" fill="currentColor"/></svg>',
  finger: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 3.5a1.5 1.5 0 0 1 3 0V11l1-.2a1.5 1.5 0 0 1 3 .2v.3l.6-.1a1.5 1.5 0 0 1 2.4 1.2V16a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.9-2.6L4.3 15a1.6 1.6 0 0 1 2.5-2l2.2 2.3Z"/></svg>',
};

export const STAR_PATH = 'M12 1.8 15 8.6l7.3.6-5.5 4.8 1.7 7.2L12 17.4 5.5 21.2l1.7-7.2L1.7 9.2 9 8.6Z';

export function star(cls = 'star-badge') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}" fill="#ffc531" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

/** Butang pelekat. variant = hana|dina|yaya|mimi|sun|orange|plain */
export function button({ label, icon = '', variant = 'hana', action = '', round = false, aria = '' }) {
  const cls = `btn btn--${variant}${round ? ' icon-btn' : ''}`;
  const a = aria || label;
  return `<button class="${cls}" data-action="${action}" aria-label="${a}">${icon}${round ? '' : `<span>${label}</span>`}</button>`;
}

/** Glif kecil untuk jubin/kad (huruf, nombor, hijaiyah atau ikon laluan) */
export function glyph(item, { dashed = false } = {}) {
  if (item.kind === 'path' || item.d) {
    const d = item.d || PATHS[item.id];
    return `<svg class="glyph-svg" viewBox="0 0 100 100" aria-hidden="true">
      <path d="${d}" fill="none" stroke="currentColor" stroke-width="${dashed ? 7 : 9}"
        stroke-linecap="round" stroke-linejoin="round" ${dashed ? 'stroke-dasharray="2 14"' : ''}/></svg>`;
  }
  const cls = item.kind === 'arabic' ? 'glyph-text glyph-ar' : 'glyph-text';
  return `<span class="${cls}" ${item.kind === 'arabic' ? 'dir="rtl" lang="ar"' : ''}>${item.label ?? item.text}</span>`;
}

/** Latar dunia 2.5D: langit, awan, 3 lapis bukit */
export function world({ castle = true } = {}) {
  return `
  <div class="world" aria-hidden="true">
    <div class="cloud" style="width:16vmax;height:4.4vmax;left:6%;top:14%"></div>
    <div class="cloud" style="width:11vmax;height:3.2vmax;right:9%;top:9%;opacity:.7"></div>
    <div class="cloud" style="width:9vmax;height:2.6vmax;left:52%;top:24%;opacity:.55"></div>
    <svg viewBox="0 0 1000 300" preserveAspectRatio="none">
      ${castle ? `
      <g fill="#b9a6f2" opacity=".55">
        <rect x="760" y="70" width="34" height="120" rx="4"/><path d="M752 74 777 24 802 74Z"/>
        <rect x="810" y="40" width="44" height="150" rx="4"/><path d="M802 44 832 -8 862 44Z"/>
        <rect x="868" y="90" width="30" height="100" rx="4"/><path d="M861 94 883 52 905 94Z"/>
      </g>` : ''}
      <path d="M0 150Q160 70 330 140T650 120 1000 130V300H0Z" fill="#a9e39a"/>
      <path d="M0 200Q220 130 460 190T1000 170V300H0Z" fill="${'#7fd36b'}"/>
      <path d="M0 250Q260 200 540 245T1000 235V300H0Z" fill="#4fae45"/>
      <g fill="#fff" opacity=".9">
        <circle cx="120" cy="262" r="5"/><circle cx="420" cy="268" r="4"/><circle cx="720" cy="258" r="5"/><circle cx="900" cy="272" r="4"/>
      </g>
      <g fill="#ffc531"><circle cx="120" cy="262" r="2"/><circle cx="720" cy="258" r="2"/></g>
    </svg>
  </div>`;
}

export function logo(size = '') {
  return `<div class="logo ${size ? `logo--${size}` : ''}" role="img" aria-label="SURiH">
    <span>SUR</span><span class="logo-i">ı<svg class="logo-star" viewBox="0 0 24 24"><path d="${STAR_PATH}" fill="#ffc531" stroke="#5a24b8" stroke-width="2.4" stroke-linejoin="round"/></svg></span><span>H</span>
  </div>`;
}

/** Nombor dalam perkataan (untuk pintu ibu bapa) */
const ONES = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan'];
export function numberWords(n) {
  const t = Math.floor(n / 10);
  const o = n % 10;
  const tens = t === 1 ? (o === 0 ? 'sepuluh' : o === 1 ? 'sebelas' : `${ONES[o]} belas`) : `${ONES[t]} puluh`;
  if (t === 1) return tens;
  return o ? `${tens} ${ONES[o]}` : tens;
}
