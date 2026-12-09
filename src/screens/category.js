import { button, ICON, glyph, star } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getCategory, getModule, MODULE_ICON } from '../content/modules.js';
import { MISSIONS } from '../content/missions.js';
import { LETTERS, isMastered } from '../content/drill.js';
import { dayKey } from '../content/daily.js';
import { state, markOpened } from '../ui/state.js';
import { go, bind } from '../ui/router.js';

const CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5Z" fill="#ffc531" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';

/** Skrin kategori (/kategori/:id): kad modul dalam satu kategori menu utama. */
export function category(root, { id }) {
  const cat = getCategory(id);
  if (!cat) return go('/utama', { replace: true });

  const cards = cat.modules.map((mid) => {
    if (mid === 'misi') {
      const total = MISSIONS.reduce((n, ms) => n + ms.steps.length, 0);
      const done = MISSIONS.reduce((n, ms) => n + Math.min(state.missions[ms.id] || 0, ms.steps.length), 0);
      return { id: mid, name: 'Misi Karakter', color: 'sun', icon: `<span class="cat-char">${render('mimi', 'wave', { anim: null })}</span>`, done, total };
    }
    if (mid === 'latih') {
      const done = LETTERS.filter((l) => isMastered(state.drill[l.id])).length;
      return { id: mid, name: 'Latih &amp; Uji', color: 'orange', icon: `<span class="cat-crown">${CROWN}</span>`, done, total: LETTERS.length };
    }
    if (mid === 'cabaran') {
      const today = state.daily.days[dayKey()]?.best || 0;
      return { id: mid, name: 'Cabaran Harian', color: 'yaya', icon: '<span class="cat-crown dc-cat-ico">⏱️</span>', done: today, total: 'hari ini', starLabel: true };
    }
    const m = getModule(mid);
    return { id: mid, name: cat.labels?.[mid] || m.name, color: m.color, icon: glyph(MODULE_ICON[mid]), done: state.done[mid].size, total: m.items.length, levels: m.levels?.length };
  });

  root.innerHTML = `
  <section class="screen activities" style="--c:var(--${cat.color});--c-deep:var(--${cat.color}-deep);--c-soft:var(--${cat.color}-soft, var(--cream))">
    <header class="topbar">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      <h1 class="title-sticker">${cat.name}</h1>
      <div class="grow"></div>
      <div class="host">${render(cat.host, 'idle')}</div>
    </header>
    <div class="hub-grid">
      ${cards.map((c) => `
        <button class="hub-card${c.levels > 1 ? ' has-tag' : ''}" style="--k:var(--${c.color});--k-deep:var(--${c.color}-deep)" data-action="open" data-id="${c.id}"
          aria-label="${c.starLabel ? `${c.name}, ${c.done} bintang hari ini` : `${c.name}, ${c.done} daripada ${c.total} siap`}">
          ${c.levels > 1 ? `<span class="hub-tag">${c.levels} peringkat</span>` : ''}
          <span class="hub-icon">${c.icon}</span>
          <span class="hub-name">${c.name}</span>
          <span class="hub-prog">${star('hub-star')} ${c.starLabel ? `${c.done} hari ini` : `${c.done} / ${c.total}`}</span>
        </button>`).join('')}
    </div>
  </section>`;

  return bind(root, {
    back: () => go('/utama'),
    open: (el) => {
      const mid = el.dataset.id;
      if (mid === 'misi') return go('/misi');
      if (mid === 'latih') return go('/latih');
      if (mid === 'cabaran') return go('/cabaran');
      markOpened(mid);
      go(`/modul/${mid}`);
    },
  });
}
