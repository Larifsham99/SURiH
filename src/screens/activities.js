import { button, ICON, glyph, star } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getModule, getItem, playPath, backPath } from '../content/modules.js';
import { state } from '../ui/state.js';
import { go, bind } from '../ui/router.js';

const lastGroup = {};
const lastLevel = {};
const SKILL_MODULES = new Set(['abc']); // modul yang ada Uji Kemahiran

/** Skrin 4: Pilihan aktiviti dalam satu modul */
export function activities(root, { id }) {
  const mod = getModule(id);
  if (!mod) return go('/utama', { replace: true });
  const rtl = mod.id === 'hijaiyah' || mod.id === 'sambung';
  const hubLevels = mod.hub ? mod.levels.filter((l) => mod.items.some((it) => it.level === l.id)) : [];
  // Hab: group = permainan dipilih (null = papar kad permainan)
  let group = id in lastGroup ? lastGroup[id] : (mod.hub ? null : mod.groups?.[0].id);
  let level = lastLevel[id] || hubLevels[0]?.id;

  const drawHub = () => {
    const done = state.done[id];
    root.innerHTML = `
    <section class="screen activities" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep);--c-soft:var(--${mod.color}-soft, var(--cream))">
      <header class="topbar">
        ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
        <h1 class="title-sticker">${mod.name}</h1>
        <div class="grow"></div>
        <div class="host">${render(mod.host, 'idle')}</div>
      </header>
      ${hubLevels.length > 1 ? `
      <div class="hub-levels" role="tablist">
        ${hubLevels.map((l) => `<button role="tab" aria-selected="${l.id === level}" data-action="level" data-l="${l.id}">${l.label}</button>`).join('')}
      </div>` : ''}
      <div class="hub-grid">
        ${mod.groups.map((g) => {
          const its = mod.items.filter((it) => it.group === g.id && it.level === level);
          const n = its.filter((it) => done.has(it.id)).length;
          return `
          <button class="hub-card" style="--k:var(--${g.color});--k-deep:var(--${g.color}-deep)" data-action="game" data-g="${g.id}"
            ${its.length ? '' : 'disabled'} aria-label="${g.label}: ${g.desc}, ${n} daripada ${its.length} siap">
            <span class="hub-icon" dir="rtl" lang="ar">${g.icon}</span>
            <span class="hub-name">${g.label}</span>
            <span class="hub-desc">${g.desc}</span>
            <span class="hub-prog">${star('hub-star')} ${n} / ${its.length}</span>
          </button>`;
        }).join('')}
      </div>
    </section>`;
  };

  const draw = () => {
    if (mod.hub && !group) return drawHub();
    const items = mod.hub ? mod.items.filter((i) => i.group === group && i.level === level)
      : mod.groups ? mod.items.filter((i) => i.group === group) : mod.items;
    const game = mod.hub && mod.groups.find((g) => g.id === group);
    const done = state.done[id];
    const skill = state.skill[id];
    root.innerHTML = `
    <section class="screen activities" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep);--c-soft:var(--${mod.color}-soft, var(--cream))">
      <header class="topbar">
        ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
        <h1 class="title-sticker">${game ? game.label : mod.name}</h1>
        <div class="grow"></div>
        ${SKILL_MODULES.has(id) ? button({ label: 'Uji Kemahiran', icon: ICON.finger, variant: 'sun', action: 'test' }) : ''}
        <div class="host">${render(mod.host, 'idle')}</div>
      </header>
      ${game ? `<p class="hub-hint">${game.desc}</p>` : ''}
      ${mod.groups && !mod.hub ? `
      <div class="segmented ${mod.groups.length > 3 ? 'is-many' : ''}" role="tablist">
        ${mod.groups.map((g) => `<button role="tab" aria-selected="${g.id === group}" data-action="group" data-g="${g.id}">${g.label}</button>`).join('')}
      </div>` : ''}
      <div class="tile-grid ${rtl ? 'is-rtl' : ''}" ${rtl ? 'dir="rtl"' : ''}>
        ${items.map((it) => `
          <button class="tile ${done.has(it.id) ? 'is-done' : ''} ${Array.from(it.label || '').length > 2 ? 'is-long' : ''}" data-action="pick" data-item="${it.id}"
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
    back: () => {
      if (mod.hub && group) { group = lastGroup[id] = null; draw(); } else go(backPath(id));
    },
    group: (el) => { group = lastGroup[id] = el.dataset.g; draw(); },
    game: (el) => { group = lastGroup[id] = el.dataset.g; draw(); },
    level: (el) => { level = lastLevel[id] = +el.dataset.l; draw(); },
    pick: (el) => go(playPath(id, getItem(mod, el.dataset.item))),
    // Uji: mula dari huruf pertama (dalam kumpulan semasa) yang belum lulus
    test: () => {
      const items = mod.groups ? mod.items.filter((i) => i.group === group) : mod.items;
      const it = items.find((x) => !state.skill[id].has(x.id)) || items[0];
      go(`/uji/${id}/${it.id}/1`);
    },
  });
}
