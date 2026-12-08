// Taman mainan menu utama: belon, buih, awan, bunga, siput (di belakang kad) + rama-rama & manik penunjuk (di atas).
// Semua lukisan SVG/CSS (bukan emoji). Bunyi guna katalog SFX sedia ada sahaja.
import { sfx } from '../audio/sfx.js';

export const MAX_BALLOONS = 3;
export const canSpawn = (count) => count < MAX_BALLOONS;

const ANIM = { abc: 'dance', nombor: 'dance', bentuk: 'spin', garisan: 'squig', asas: 'squig' };
/** Animasi ikon kad bila kad di tengah. */
export const iconAnim = (moduleId) => ANIM[moduleId] || 'wobble';

const COLS = ['#ff5c8a', '#ffc531', '#7b3fe4', '#14b8c4', '#ff8a2b', '#3d7bf0'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

const BALLOON = (c) => `<svg viewBox="0 0 46 96" width="46" height="96" aria-hidden="true">
  <path d="M23 58Q19 74 25 84Q29 92 22 96" stroke="rgb(0 0 0 / .25)" stroke-width="2" fill="none"/>
  <ellipse cx="23" cy="27" rx="21" ry="26" fill="${c}"/><path d="M19 52h8l-4 6z" fill="${c}"/>
  <ellipse cx="15" cy="17" rx="5" ry="8" fill="#fff" opacity=".55"/></svg>`;
const FLOWER = (c, h) => `<svg viewBox="0 0 40 ${h + 20}" width="40" height="${h + 20}" aria-hidden="true">
  <path d="M20 ${h + 20}V24" stroke="#3a9a3a" stroke-width="4"/><ellipse cx="27" cy="${h}" rx="8" ry="4" fill="#4fb84a" transform="rotate(-30 27 ${h})"/>
  ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="20" cy="10" rx="7" ry="10" fill="${c}" transform="rotate(${a} 20 20)"/>`).join('')}
  <circle cx="20" cy="20" r="6" fill="#ffc531"/></svg>`;
const FLY = `<svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true">
  <g class="pg-wing"><ellipse cx="14" cy="13" rx="12" ry="11" fill="#ff7ab8"/><ellipse cx="15" cy="29" rx="8" ry="8" fill="#ffc531"/><circle cx="12" cy="12" r="3" fill="#fff" opacity=".7"/></g>
  <g class="pg-wing r"><ellipse cx="34" cy="13" rx="12" ry="11" fill="#ff9de2"/><ellipse cx="33" cy="29" rx="8" ry="8" fill="#ffd84d"/><circle cx="36" cy="12" r="3" fill="#fff" opacity=".7"/></g>
  <rect x="22" y="8" width="4" height="28" rx="2" fill="#2b2350"/><path d="M23 9Q18 1 15 2M25 9Q30 1 33 2" stroke="#2b2350" stroke-width="2" fill="none"/></svg>`;
const SNAIL = `<svg viewBox="0 0 62 44" width="62" height="44" aria-hidden="true">
  <path d="M4 40Q8 30 22 32H54Q60 32 60 38Q60 42 54 42H8Q2 42 4 40Z" fill="#ffd3a8"/>
  <path d="M50 32L54 18M56 33L60 20" stroke="#ffd3a8" stroke-width="3"/><circle cx="54" cy="17" r="3" fill="#2b2350"/><circle cx="60" cy="19" r="3" fill="#2b2350"/>
  <g class="pg-shell"><circle cx="28" cy="24" r="17" fill="#e8344e"/><path d="M28 24m0-10a10 10 0 1 1-9 6a6 6 0 1 1 6-2a3 3 0 1 1 3 2" stroke="#ffc2cc" stroke-width="3" fill="none"/></g></svg>`;

/**
 * Pasang taman pada skrin utama.
 * @param {HTMLElement} screen  elemen `.home`
 * @param {{ reduce: boolean, colors: string[], onBead: (i: number) => void }} opt
 */
export function mountPlayground(screen, { reduce, colors, onBead }) {
  const back = document.createElement('div');
  back.className = 'pg';
  back.innerHTML = `
    <i class="pg-cloud" style="top:52%;animation-delay:-6s"></i>
    <i class="pg-cloud small" style="top:61%;animation-delay:-19s"></i>
    ${[[16, 78, 34], [86, 56, 26], [6, 70, 22], [70, 84, 30]].map(([x, y, s], i) =>
      `<i class="pg-bub" style="left:${x}%;top:${y}%;--s:${s}px;--d:${3 + i}s"></i>`).join('')}
    <div class="pg-hill"></div>
    ${[['#ff7ab8', 46, 5], ['#fff', 38, 27], ['#c7a6ff', 50, 52], ['#ff8a2b', 40, 83]].map(([c, h, x]) =>
      `<span class="pg-flower" style="left:${x}%">${FLOWER(c, h)}</span>`).join('')}
    <span class="pg-snail">${SNAIL}</span>`;
  const front = document.createElement('div');
  front.className = 'pg-top';
  front.innerHTML = `<span class="pg-fly">${FLY}</span>
    <div class="pg-beads" role="group" aria-label="Kad">${colors.map((c, i) =>
      `<button class="pg-bead" style="--c:${c}" data-i="${i}" aria-label="Kad ${i + 1}"></button>`).join('')}</div>`;
  screen.prepend(back);
  screen.append(front);
  const beads = [...front.querySelectorAll('.pg-bead')];

  const burst = (el, color, n = 7) => {
    if (reduce) return;
    const r = el.getBoundingClientRect(), s = screen.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i');
      const a = (i / n) * Math.PI * 2;
      b.className = 'pg-burst';
      b.style.cssText = `left:${r.left - s.left + r.width / 2}px;top:${r.top - s.top + r.height / 2}px;--b:${color};--x:${Math.cos(a) * 56}px;--y:${Math.sin(a) * 56}px`;
      front.append(b);
      setTimeout(() => b.remove(), 800);
    }
  };
  const replay = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };

  // Belon naik (maks 3 serentak, berhenti bila tab tersembunyi)
  let timer = 0;
  const spawn = () => {
    if (document.hidden || !canSpawn(back.querySelectorAll('.pg-balloon').length)) return;
    const c = pick(COLS);
    const b = document.createElement('button');
    b.className = 'pg-balloon';
    b.tabIndex = -1;
    b.setAttribute('aria-hidden', 'true');
    b.style.cssText = `left:${5 + Math.random() * 80}%;--d:${10 + Math.random() * 5}s`;
    b.innerHTML = BALLOON(c);
    b.addEventListener('pointerdown', () => { burst(b, c, 8); sfx('pop'); b.remove(); });
    b.addEventListener('animationend', () => b.remove());
    back.append(b);
  };
  if (!reduce) { spawn(); timer = setInterval(spawn, 2600); }

  const on = (sel, fn) => screen.querySelectorAll(sel).forEach((el) => el.addEventListener('pointerdown', () => fn(el)));
  on('.pg-bub', (el) => { burst(el, '#7fe3ff', 6); sfx('tap'); el.classList.add('gone'); setTimeout(() => el.classList.remove('gone'), 2500); });
  on('.pg-cloud', (el) => { sfx('scribble'); replay(el, 'rain', 900); });
  on('.pg-flower', (el) => { sfx('select'); replay(el, 'grow', 650); });
  on('.pg-fly', (el) => { sfx('star'); burst(el, '#ff9de2', 6); replay(el, 'loop', 700); });
  on('.pg-snail', (el) => { sfx('boing'); replay(el, 'hide', 1300); });
  beads.forEach((b, i) => b.addEventListener('click', () => onBead(i)));

  return {
    /** Cuitan di ruang kosong karusel: cari mainan di bawah titik itu & cetuskan. */
    tapAt: (x, y) => {
      const toy = document.elementsFromPoint(x, y).map((el) => el.closest('.pg > *')).find((el) => el && el.parentElement === back);
      toy?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    },
    setActive: (i) => beads.forEach((b, k) => b.classList.toggle('on', k === i)),
    destroy: () => { clearInterval(timer); back.remove(); front.remove(); },
  };
}
