/**
 * Pelekat ganjaran (HTML + CSS sahaja, ringan).
 * Pelekat juara ada cincin emas dan bintang di atas.
 */
import { glyph, STAR_PATH } from './kit.js';
import { MODULES, MODULE_ICON } from '../content/modules.js';

export function stickerHTML(s, { earned = true, size = '' } = {}) {
  const mod = MODULES.find((m) => m.id === s.module);
  const icon = s.icon ? `<span class="glyph-text">${s.icon}</span>` : glyph(MODULE_ICON[s.module]);
  const crown = s.kind === 'champ'
    ? `<svg class="sticker-crown" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}" fill="#ffc531" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`
    : '';
  const cls = `sticker sticker--${s.kind}${earned ? ' is-earned' : ''}${size ? ` sticker--${size}` : ''}`;
  return `<span class="${cls}" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep)" role="img"
    aria-label="${earned ? s.name : 'Pelekat belum diperoleh'}"><span class="sticker-face">${icon}</span>${crown}</span>`;
}
