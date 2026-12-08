import { button, ICON, star } from '../ui/kit.js';
import { render, PRAISE, pick, nextCheerer } from '../characters/index.js';
import { getModule, getItem, nextItem, playPath } from '../content/modules.js';
import { markDone, markSkill, advanceMission, state } from '../ui/state.js';
import { getMission } from '../content/missions.js';
import { getSticker } from '../content/stickers.js';
import { stickerHTML } from '../ui/sticker.js';
import { go, bind } from '../ui/router.js';
import { getAlive } from '../content/alive.js';
import { aliveHTML } from '../ui/alive.js';
import { sfx } from '../audio/sfx.js';

// Konfeti ringan: 18 kepingan, CSS transform sahaja
const CONF_COLORS = ['var(--sun)', 'var(--white)', 'var(--hana-soft)', 'var(--dina-soft)', 'var(--yaya-soft)'];
function confetti() {
  return Array.from({ length: 18 }, (_, k) => {
    const x = (k * 7.3 + (k % 3) * 11) % 100;
    const shape = k % 3 === 0 ? 'is-star' : k % 3 === 1 ? 'is-dot' : '';
    return `<i class="${shape}" style="--x:${x.toFixed(1)}%;--d:${(k * 0.17).toFixed(2)}s;--t:${2.4 + (k % 4) * 0.5}s;--r:${(k % 2 ? 1 : -1) * (180 + k * 20)}deg;--c:${CONF_COLORS[k % CONF_COLORS.length]}"></i>`;
  }).join('');
}

/** Skrin 6: Kejayaan */
export function success(root, { m, i, id, uji }) {
  const mod = getModule(m);
  const item = getItem(mod, i);
  if (!item) return go('/utama', { replace: true });
  if (uji) markSkill(m, i);
  const saved = markDone(m, i);
  const next = nextItem(mod, i);
  // Fasa C: dalam misi — tandakan langkah semasa & butang kembali ke misi
  const mission = id ? getMission(id) : null;
  if (mission) {
    const cur = state.missions[id] || 0;
    const st = mission.steps[cur];
    if (st && st.m === m && st.i === i) advanceMission(id, cur);
  }
  const base = mission ? `/misi/${id}` : '';
  const who = nextCheerer();
  // Fasa B: Surih & Hidupkan — objek hidup menggantikan barisan karakter jika ada
  const alive = aliveHTML(getAlive(m, i), item);

  root.innerHTML = `
  <section class="screen success" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep)">
    <div class="burst" aria-hidden="true"></div>
    <div class="confetti" aria-hidden="true">${confetti()}</div>
    <h1 class="praise">${uji ? 'Lulus Uji!' : pick(PRAISE)}</h1>
    ${alive || `<div class="success-cast">
      <div class="success-girl">${render(who, 'cheer', { anim: 'cheer' })}</div>
      <div class="success-mimi">${render('mimi', 'cheer', { anim: 'hop-loop' })}</div>
    </div>`}
    <div class="earned" aria-label="Dapat satu bintang">${star('earned-star')}<span>+1</span><span class="earned-sticker"></span></div>
    <div class="success-actions">
      ${button({ label: 'Menu', icon: ICON.home, variant: 'plain', action: 'menu', aria: mission ? 'Kembali ke menu misi' : 'Kembali ke menu aktiviti' })}
      ${mission
        ? button({ label: 'Teruskan misi', icon: ICON.next, variant: 'sun', action: 'mission' })
        : next
        ? button({ label: 'Seterusnya', icon: ICON.next, variant: 'sun', action: 'next' })
        : button({ label: 'Modul lain', icon: ICON.next, variant: 'sun', action: 'home' })}
      ${button({ label: 'Cuba lagi', icon: ICON.redo, variant: 'mimi', action: 'again', aria: 'Cuba sekali lagi' })}
    </div>
  </section>`;

  // Bunyi: sorakan → bintang (seiring animasi .earned ~300ms) → pelekat baharu
  const timers = [];
  let live = true;
  sfx('celebrate');
  timers.push(setTimeout(() => sfx('star'), 950));

  // Pelekat baharu (jika layak) muncul di sebelah bintang
  saved.then(({ newStickers }) => {
    const slot = root.querySelector('.earned-sticker');
    if (!slot || !newStickers.length) return;
    if (live) timers.push(setTimeout(() => sfx('reward'), 1500));
    slot.innerHTML = newStickers.map((id) => stickerHTML(getSticker(id), { size: 'sm' })).join('')
      + `<span class="earned-sticker-label">Pelekat baharu!</span>`;
    slot.setAttribute('aria-label', `Pelekat baharu: ${newStickers.map((id) => getSticker(id).name).join(', ')}`);
  });

  const unbind = bind(root, {
    again: () => go(uji ? `/uji/${m}/${i}/1` : `${base}${playPath(m, item)}`, { replace: true }),
    mission: () => go(base),
    menu: () => go(mission ? base : `/modul/${m}`),
    home: () => go('/utama'),
    next: () => go(uji ? `/uji/${m}/${next.id}/1` : playPath(m, next), { replace: true }),
    skipAlive: (el) => el.classList.add('is-skip'),
  });
  return () => { live = false; timers.forEach(clearTimeout); unbind(); };
}
