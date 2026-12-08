import { button, ICON } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getModule, getItem } from '../content/modules.js';
import { go, bind } from '../ui/router.js';
import { sfx } from '../audio/sfx.js';

/**
 * Permainan Cantum huruf: anak menyeret (atau mengetik) huruf berasingan
 * ke dalam petak, ikut urutan kanan → kiri. Bila lengkap, huruf bercantum
 * menjadi bentuk sambungan. Tiada bunyi gagal: huruf salah melantun balik.
 */
export function join(root, { m, i }) {
  const mod = getModule(m);
  const item = mod && getItem(mod, i);
  if (!item?.parts) return go(mod ? `/modul/${m}` : '/utama', { replace: true });

  const parts = item.parts;
  // Susunan jubin: terbalik daripada jawapan supaya anak perlu berfikir
  const order = parts.map((c, k) => ({ c, k })).reverse();
  let filled = 0;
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
        <div class="join-zone" dir="rtl" lang="ar">
          ${parts.map((_, k) => `<div class="join-slot" data-slot="${k}"></div>`).join('')}
          <div class="join-word" aria-hidden="true">${item.label}</div>
        </div>
        <p class="join-sum" dir="rtl" lang="ar" aria-hidden="true">${parts.join(' + ')} = ${item.label}</p>
        <div class="join-tray" dir="rtl" lang="ar">
          ${order.map(({ c, k }) => `<button class="join-tile" data-k="${k}" aria-label="Huruf ${c}">${c}</button>`).join('')}
        </div>
      </div>
    </div>

    <div class="trace-side trace-side--end">
      <div class="trace-tools">
        ${button({ label: 'Cuba sekali lagi', icon: ICON.redo, variant: 'sun', action: 'redo', round: true })}
      </div>
      <div class="coach">
        <p class="bubble coach-bubble">Huruf pertama di kanan!</p>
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

  /** Cuba letak jubin; betul → masuk petak, salah → melantun balik. */
  const attempt = (tile) => {
    const k = +tile.dataset.k;
    if (k !== filled) {
      tile.classList.remove('is-bounce');
      void tile.offsetWidth;
      tile.classList.add('is-bounce');
      sfx('tryAgain');
      say(filled === 0 ? 'Mula dengan huruf di kanan!' : 'Cuba huruf yang lain!', 'think', 'nudge');
      return false;
    }
    const slot = zone.querySelector(`[data-slot="${k}"]`);
    slot.textContent = tile.textContent;
    slot.classList.add('is-filled');
    tile.classList.add('is-used');
    tile.disabled = true;
    filled += 1;
    sfx('pop');
    if (filled < parts.length) {
      say('Bagus! Lagi satu!', 'cheer', 'hop');
    } else {
      done = true;
      later(() => {
        zone.classList.add('is-joined');
        root.querySelector('.join-sum').classList.add('is-shown');
        sfx('correct');
        say(`Hebat! ${item.name}`, 'cheer', 'cheer');
      }, 450);
      later(() => go(`/tahniah/${m}/${i}`, { replace: true }), 2400);
    }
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
      filled = 0;
      zone.querySelectorAll('.join-slot').forEach((s) => { s.textContent = ''; s.classList.remove('is-filled'); });
      root.querySelectorAll('.join-tile').forEach((t) => { t.disabled = false; t.classList.remove('is-used', 'is-bounce'); });
      say('Huruf pertama di kanan!');
    },
  });
  return () => {
    timers.forEach(clearTimeout);
    unbind();
  };
}
