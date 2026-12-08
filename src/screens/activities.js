import { button, ICON, glyph, star } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getModule, getItem, playPath } from '../content/modules.js';
import { state } from '../ui/state.js';
import { go, bind } from '../ui/router.js';

const lastGroup = {};
const SKILL_MODULES = new Set(['abc']); // modul yang ada Uji Kemahiran

/** Skrin 4: Pilihan aktiviti dalam satu modul */
export function activities(root, { id }) {
  const mod = getModule(id);
  if (!mod) return go('/utama', { replace: true });
  let group = lastGroup[id] || mod.groups?.[0].id;

  const draw = () => {
    const items = mod.groups ? mod.items.filter((i) => i.group === group) : mod.items;
    const done = state.done[id];
    const skill = state.skill[id];
    root.innerHTML = `
    <section class="screen activities" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep);--c-soft:var(--${mod.color}-soft, var(--cream))">
      <header class="topbar">
        ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
        <h1 class="title-sticker">${mod.name}</h1>
        <div class="grow"></div>
        ${SKILL_MODULES.has(id) ? button({ label: 'Uji Kemahiran', icon: ICON.finger, variant: 'sun', action: 'test' }) : ''}
        <div class="host">${render(mod.host, 'idle')}</div>
      </header>
      ${mod.groups ? `
      <div class="segmented" role="tablist">
        ${mod.groups.map((g) => `<button role="tab" aria-selected="${g.id === group}" data-action="group" data-g="${g.id}">${g.label}</button>`).join('')}
      </div>` : ''}
      <div class="tile-grid ${mod.id === 'hijaiyah' ? 'is-rtl' : ''}" ${mod.id === 'hijaiyah' ? 'dir="rtl"' : ''}>
        ${items.map((it) => `
          <button class="tile ${done.has(it.id) ? 'is-done' : ''}" data-action="pick" data-item="${it.id}"
            aria-label="${it.name || it.label}${done.has(it.id) ? ', sudah siap' : ''}">
            ${it.kind === 'set' ? `<span class="glyph-text">${it.label}</span><span class="tile-sub">Set</span>` : glyph(it)}
            ${done.has(it.id) ? star('tile-star') : ''}
            ${skill.has(it.id) ? '<span class="tile-skill" aria-label="Lulus uji">✓</span>' : ''}
          </button>`).join('')}
      </div>
    </section>`;
  };
  draw();
  return bind(root, {
    back: () => go('/utama'),
    group: (el) => { group = lastGroup[id] = el.dataset.g; draw(); },
    pick: (el) => go(playPath(id, getItem(mod, el.dataset.item))),
    // Uji: mula dari huruf pertama (dalam kumpulan semasa) yang belum lulus
    test: () => {
      const items = mod.groups ? mod.items.filter((i) => i.group === group) : mod.items;
      const it = items.find((x) => !state.skill[id].has(x.id)) || items[0];
      go(`/uji/${id}/${it.id}/1`);
    },
  });
}
