import { world, logo, button, ICON, glyph, star } from '../ui/kit.js';
import { render, GROUP_ORDER } from '../characters/index.js';
import { MODULES, MODULE_ICON } from '../content/modules.js';
import { state } from '../ui/state.js';
import { go, bind } from '../ui/router.js';

// Pose kumpulan di halaman utama (ikut lembaran rujukan): Dina tangan di pipi, Hana menuding, Yaya melambai
const HOME_POSE = { dina: 'cheeks', hana: 'point', yaya: 'wave' };

/** Skrin 2 + 3: Halaman utama dengan kad modul */
export function home(root) {
  root.innerHTML = `
  <section class="screen home">
    ${world()}
    <header class="home-top">
      ${logo('sm')}
      <button class="star-count" data-action="stickers" aria-label="${state.stars} bintang, ${state.stickers.size} pelekat. Buka koleksi pelekat">${star()}<span>${state.stars}</span><span class="sticker-mini" aria-hidden="true"></span><span>${state.stickers.size}</span></button>
      ${button({ label: 'Untuk ibu bapa', icon: ICON.gear, variant: 'plain', action: 'parent', round: true })}
    </header>
    <div class="home-body">
      <div class="home-hero">
        <p class="bubble">Assalamualaikum! Jom menyurih bersama Hana, Dina dan Yaya!</p>
        ${button({ label: 'Misi', icon: ICON.play, variant: 'sun', action: 'missions' })}
        <div class="cast">
          ${GROUP_ORDER.map((id) => render(id, HOME_POSE[id])).join('')}
          ${render('mimi')}
        </div>
      </div>
      <nav class="module-grid" aria-label="Modul">
        ${MODULES.map((m) => {
          const total = m.items.length;
          const done = state.done[m.id].size;
          return `
          <button class="module-card" data-action="open" data-id="${m.id}" style="--c:var(--${m.color});--c-deep:var(--${m.color}-deep)"
            aria-label="${m.name}, ${done} daripada ${total} siap">
            <span class="module-art">${glyph(MODULE_ICON[m.id])}</span>
            <span class="module-name">${m.name}</span>
            <span class="progress" style="--c:var(--${m.color})"><span style="width:${(done / total) * 100}%"></span></span>
          </button>`;
        }).join('')}
      </nav>
    </div>
  </section>`;
  return bind(root, {
    open: (el) => go(`/modul/${el.dataset.id}`),
    parent: () => go('/ibubapa'),
    stickers: () => go('/pelekat'),
    missions: () => go('/misi'),
  });
}
