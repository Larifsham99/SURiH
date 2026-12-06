import { button, ICON, star } from '../ui/kit.js';
import { stickerHTML } from '../ui/sticker.js';
import { STICKERS } from '../content/stickers.js';
import { render } from '../characters/index.js';
import { state } from '../ui/state.js';
import { go, bind } from '../ui/router.js';

/** Koleksi pelekat (pencapaian) — tiada kunci yang menekan, hanya koleksi */
export function stickers(root) {
  const got = STICKERS.filter((s) => state.stickers.has(s.id)).length;
  root.innerHTML = `
  <section class="screen stickers">
    <header class="topbar">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      <h1 class="parent-title grow">Koleksi Pelekat</h1>
      <div class="star-count" aria-label="${state.stars} bintang">${star()}<span>${state.stars}</span></div>
    </header>
    <div class="album">
      <div class="album-host">
        <p class="bubble">${got ? `Wah! ${got} pelekat sudah dikumpul!` : 'Siapkan aktiviti untuk dapat pelekat!'}</p>
        <div class="album-char">${render('mimi', got ? 'cheer' : 'wave')}</div>
      </div>
      <ul class="album-grid">
        ${STICKERS.map((s) => {
          const earned = state.stickers.has(s.id);
          return `<li class="album-item${earned ? ' is-earned' : ''}">${stickerHTML(s, { earned })}<span class="album-name">${earned ? s.name : '?'}</span></li>`;
        }).join('')}
      </ul>
    </div>
  </section>`;
  return bind(root, { back: () => go('/utama') });
}
