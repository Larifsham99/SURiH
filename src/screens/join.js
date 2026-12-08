import { button, ICON } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getModule, getItem } from '../content/modules.js';
import { go, bind } from '../ui/router.js';
import { sfx } from '../audio/sfx.js';

/**
 * Permainan Cantum huruf (gaya seret jawapan): soalan ب + ا = ? dan 3 pilihan
 * bentuk bercantum. Anak menyeret (atau mengetik) jawapan yang betul ke kotak.
 * Tiada bunyi gagal: pilihan salah melantun balik.
 */
export function join(root, { m, i }) {
  const mod = getModule(m);
  const item = mod && getItem(mod, i);
  if (!item?.parts) return go(mod ? `/modul/${m}` : '/utama', { replace: true });

  const parts = item.parts;
  // 2 pengganggu: utamakan cantuman yang berkongsi huruf (lebih mengelirukan)
  // Pengganggu daripada peringkat yang sama (2 huruf / 3 huruf)
  const others = mod.items.filter((x) => x.game === 'join' && x.level === item.level).map((x) => x.label).filter((c) => c !== item.label);
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(([, v]) => v);
  const near = shuffle(others.filter((c) => parts.some((p) => c.includes(p))));
  const far = shuffle(others.filter((c) => !near.includes(c)));
  const choices = shuffle([item.label, ...[...near, ...far].slice(0, 2)]);
  let done = false;
  const timers = new Set();
  const later = (fn, ms) => timers.add(setTimeout(fn, ms));

  root.innerHTML = `
  <section class="screen trace join" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep)">
    <div class="trace-side trace-side--start">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      ${button({ label: 'Menu utama', icon: ICON.home, variant: 'plain', action: 'home', round: true })}
    </div>

    <div class="trace-main">
      <p class="trace-instr">${ICON.finger}<span>Cantumkan ${item.name}</span></p>
      <div class="slate join-slate">
        <div class="join-q" dir="rtl" lang="ar">
          ${parts.map((c) => `<span class="join-part">${c}</span>`).join('<span class="join-op">+</span>')}
          <span class="join-op">=</span>
          <div class="join-zone" aria-label="Kotak jawapan"><span class="join-ans">?</span></div>
        </div>
        <div class="join-tray" dir="rtl" lang="ar">
          ${choices.map((c) => `<button class="join-tile" data-c="${c}" aria-label="${c}">${c}</button>`).join('')}
        </div>
      </div>
    </div>

    <div class="trace-side trace-side--end">
      <div class="trace-tools">
        ${button({ label: 'Cuba sekali lagi', icon: ICON.redo, variant: 'sun', action: 'redo', round: true })}
      </div>
      <div class="coach">
        <p class="bubble coach-bubble">Seret jawapan ke kotak!</p>
        <div class="coach-char">${render(mod.host, 'idle')}</div>
      </div>
    </div>
  </section>`;

  const zone = root.querySelector('.join-zone');
  const bubble = root.querySelector('.coach-bubble');
  const coach = root.querySelector('.coach-char');
  const say = (text, pose = 'idle', anim = 'bob') => {
    bubble.textContent = text;
    coach.innerHTML = render(mod.host, pose, { anim });
  };

  /** Cuba letak jawapan; betul → masuk kotak, salah → melantun balik. */
  const attempt = (tile) => {
    if (tile.dataset.c !== item.label) {
      tile.classList.remove('is-bounce');
      void tile.offsetWidth;
      tile.classList.add('is-bounce');
      sfx('tryAgain');
      say('Cuba sekali lagi! Seret jawapan ke kotak!', 'think', 'nudge');
      return false;
    }
    done = true;
    zone.querySelector('.join-ans').textContent = item.label;
    zone.classList.add('is-filled');
    tile.classList.add('is-used');
    tile.disabled = true;
    sfx('correct');
    say(`Hebat! ${item.name}`, 'cheer', 'cheer');
    later(() => go(`/tahniah/${m}/${i}`, { replace: true }), 2000);
    return true;
  };

  // --- Seret dengan jari / tetikus (ketik pun boleh) ---
  const inZone = (x, y) => {
    const r = zone.getBoundingClientRect();
    const pad = 30;
    return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad;
  };
  root.querySelectorAll('.join-tile').forEach((tile) => {
    let sx = 0, sy = 0, moved = false, active = false;
    tile.addEventListener('pointerdown', (e) => {
      if (done || tile.disabled) return;
      active = true; moved = false; sx = e.clientX; sy = e.clientY;
      tile.setPointerCapture(e.pointerId);
      tile.classList.add('is-drag');
      sfx('select'); // angkat huruf
    });
    tile.addEventListener('pointermove', (e) => {
      if (!active) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 8) moved = true;
      tile.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
    });
    const end = (e) => {
      if (!active) return;
      active = false;
      tile.classList.remove('is-drag');
      tile.style.transform = '';
      if (e.type === 'pointercancel') return;
      if (!moved || inZone(e.clientX, e.clientY)) attempt(tile);
    };
    tile.addEventListener('pointerup', end);
    tile.addEventListener('pointercancel', end);
    // Papan kekunci (Enter/Space) — pointer sudah dikendalikan di atas
    tile.addEventListener('click', (e) => { if (e.detail === 0 && !done) attempt(tile); });
  });

  const unbind = bind(root, {
    back: () => go(`/modul/${m}`),
    home: () => go('/utama'),
    redo: () => {
      if (done) return;
      root.querySelectorAll('.join-tile').forEach((t) => t.classList.remove('is-bounce'));
      say('Seret jawapan ke kotak!');
    },
  });
  return () => {
    timers.forEach(clearTimeout);
    unbind();
  };
}
