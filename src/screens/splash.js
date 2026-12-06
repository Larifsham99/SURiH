import { world, logo } from '../ui/kit.js';
import { render, GROUP_ORDER } from '../characters/index.js';
import { go } from '../ui/router.js';

export function splash(root) {
  const cast = [...GROUP_ORDER.slice(0, 1), GROUP_ORDER[1], GROUP_ORDER[2]];
  root.innerHTML = `
  <section class="screen splash" aria-label="SURiH sedang dibuka">
    ${world()}
    <div class="splash-logo">${logo()}</div>
    <div class="splash-cast">
      ${cast.map((id, i) => `<div class="pop" style="--d:${300 + i * 160}ms">${render(id, id === 'hana' ? 'wave' : 'idle', { anim: null })}</div>`).join('')}
      <div class="pop" style="--d:820ms">${render('mimi', 'wave', { anim: null })}</div>
    </div>
    <div class="loader" role="progressbar" aria-label="Memuatkan"><span></span></div>
  </section>`;
  const t = setTimeout(() => go('/utama', { replace: true }), 2200);
  const skip = () => go('/utama', { replace: true });
  root.addEventListener('pointerup', skip, { once: true });
  return () => { clearTimeout(t); root.removeEventListener('pointerup', skip); };
}
