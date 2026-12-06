import { button, ICON, star } from '../ui/kit.js';
import { render, PRAISE, pick, nextCheerer } from '../characters/index.js';
import { getModule, getItem, nextItem } from '../content/modules.js';
import { markDone } from '../ui/state.js';
import { go, bind } from '../ui/router.js';

/** Skrin 6: Kejayaan */
export function success(root, { m, i }) {
  const mod = getModule(m);
  const item = getItem(mod, i);
  if (!item) return go('/utama', { replace: true });
  markDone(m, i);
  const next = nextItem(mod, i);
  const who = nextCheerer();

  root.innerHTML = `
  <section class="screen success" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep)">
    <div class="burst" aria-hidden="true"></div>
    <h1 class="praise">${pick(PRAISE)}</h1>
    <div class="success-cast">
      <div class="success-girl">${render(who, 'cheer', { anim: 'cheer' })}</div>
      <div class="success-mimi">${render('mimi', 'cheer', { anim: 'cheer' })}</div>
    </div>
    <div class="earned" aria-label="Dapat satu bintang">${star('earned-star')}<span>+1</span></div>
    <div class="success-actions">
      ${button({ label: 'Ulang', icon: ICON.redo, variant: 'plain', action: 'again' })}
      ${next
        ? button({ label: 'Seterusnya', icon: ICON.next, variant: 'sun', action: 'next' })
        : button({ label: 'Pilih lagi', icon: ICON.home, variant: 'sun', action: 'list' })}
    </div>
  </section>`;

  return bind(root, {
    again: () => go(`/surih/${m}/${i}`),
    next: () => go(`/surih/${m}/${next.id}`),
    list: () => go(`/modul/${m}`),
  });
}
