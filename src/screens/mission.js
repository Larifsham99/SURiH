import { button, ICON, glyph, star } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getModule, getItem } from '../content/modules.js';
import { MISSIONS, getMission } from '../content/missions.js';
import { state, restartMission } from '../ui/state.js';
import { aliveHTML } from '../ui/alive.js';
import { go, bind } from '../ui/router.js';

const done = (ms) => Math.min(state.missions[ms.id] || 0, ms.steps.length);
const theme = (c) => `--c:var(--${c});--c-deep:var(--${c}-deep);--c-soft:var(--${c}-soft, var(--cream))`;

/** Fasa C: senarai misi */
export function missions(root) {
  root.innerHTML = `
  <section class="screen missions" style="${theme('sun')}">
    <header class="topbar">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      <h1 class="title-sticker">Misi</h1>
    </header>
    <div class="mission-list">
      ${MISSIONS.map((ms) => {
        const k = done(ms), fin = k === ms.steps.length;
        return `
        <button class="mission-card ${fin ? 'is-done' : ''}" data-action="open" data-id="${ms.id}" style="${theme(ms.color)}"
          aria-label="${ms.title}${fin ? ', sudah siap' : `, ${k} daripada ${ms.steps.length} langkah`}">
          <span class="mission-host">${render(ms.host, fin ? 'cheer' : 'idle', { anim: null })}</span>
          <span class="mission-name">${ms.title}</span>
          <span class="mission-dots" aria-hidden="true">${ms.steps.map((_, j) => `<i class="${j < k ? 'is-done' : ''}"></i>`).join('')}</span>
          ${fin ? star('mission-star') : ''}
        </button>`;
      }).join('')}
    </div>
  </section>`;
  return bind(root, {
    back: () => go('/kategori/lain'),
    open: (el) => go(`/misi/${el.dataset.id}`),
  });
}

/** Fasa C: satu misi — pengenalan, 3 langkah, penutup */
export function mission(root, { id }) {
  const ms = getMission(id);
  if (!ms) return go('/misi', { replace: true });

  const draw = () => {
    const k = done(ms), fin = k === ms.steps.length;
    const cur = ms.steps[k];
    root.innerHTML = `
    <section class="screen mission" style="${theme(ms.color)}">
      <header class="topbar">
        ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
        <h1 class="title-sticker">${ms.title}</h1>
      </header>
      <div class="mission-hero">
        <div class="mission-who">${render(ms.host, fin ? 'cheer' : k ? 'wave' : 'idle', { anim: fin ? 'cheer' : 'bob' })}</div>
        <p class="bubble bubble--left">${fin ? ms.outro : k ? 'Hebat! Jom teruskan!' : ms.intro}</p>
      </div>
      ${fin ? aliveHTML(ms.reward, { kind: 'path', label: '' }) : ''}
      ${fin ? '' : `<ol class="mission-path" aria-label="Langkah misi">
        ${ms.steps.map((st, j) => {
          const it = getItem(getModule(st.m), st.i);
          const cls = j < k ? 'is-done' : j === k ? 'is-now' : '';
          return `<li class="mission-step ${cls}" aria-label="${st.text}${j < k ? ', siap' : ''}">
            <span class="mission-node">${glyph(it)}${j < k ? star('mission-tick') : ''}</span>
            <span class="mission-text">${st.text}</span></li>`;
        }).join('')}
      </ol>`}
      <div class="success-actions">
        ${fin
          ? button({ label: 'Main lagi', icon: ICON.redo, variant: 'plain', action: 'restart' })
            + button({ label: 'Misi lain', icon: ICON.next, variant: 'sun', action: 'back' })
          : button({ label: k ? 'Teruskan' : 'Mula', icon: ICON.play, variant: 'sun', action: 'go', aria: `${k ? 'Teruskan' : 'Mula'}: ${cur.text}` })}
      </div>
    </section>`;
  };
  draw();
  return bind(root, {
    back: () => go('/misi'),
    go: () => {
      const st = ms.steps[done(ms)];
      if (st) go(`/misi/${id}/surih/${st.m}/${st.i}`);
    },
    restart: async () => { await restartMission(id); draw(); },
    skipAlive: (el) => el.classList.add('is-skip'),
  });
}
