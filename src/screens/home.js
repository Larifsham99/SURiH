import { logo, button, ICON, glyph, star } from '../ui/kit.js';
import { render, GROUP_ORDER, CHARACTERS } from '../characters/index.js';
import { CATEGORIES, getModule, getItem, playPath } from '../content/modules.js';
import { MISSIONS } from '../content/missions.js';
import { state, markOpened } from '../ui/state.js';
import { go, bind } from '../ui/router.js';
import { sfx } from '../audio/sfx.js';
import { mountPlayground, iconAnim } from '../ui/playground.js';
import { openProgress, CHART_ICON } from '../ui/progress-sheet.js';
import { dailyFocus, letterPool } from '../content/daily.js';

// Menu = taman mainan: karusel Flash Card di tengah (kad tengah kembang & bercahaya, latar ikut warna kad),
// mainan boleh dicuit di latar & bukit taman di bawah (src/ui/playground.js).

/** Sapaan ikut waktu (jam 0–23). Malam: Mimi tidur. */
export function greetingFor(hour) {
  if (hour >= 5 && hour < 12) return { text: 'Selamat pagi!', night: false };
  if (hour >= 12 && hour < 14) return { text: 'Selamat tengah hari!', night: false };
  if (hour >= 14 && hour < 19) return { text: 'Selamat petang!', night: false };
  return { text: 'Selamat malam!', night: true };
}

// Latar lembut (lebih pekat) ikut warna kad yang difokus
const BG = { orange: '#ffd3a8', hana: '#dcc6ff', yaya: '#ffc2cc', dina: '#b4eef1', mimi: '#c4d7ff', sun: '#ffe48a' };
const POKE = {
  hana: ['Jom menyurih!', 'Hihi!', 'Saya Hana!'],
  dina: ['Hai kawan!', 'Seronoknya!', 'Saya Dina!'],
  yaya: ['Wah, hebat!', 'Jom main!', 'Saya Yaya!'],
  mimi: ['Meow!', 'Meow meow!', 'Purrr…'],
};
const CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5Z" fill="#ffc531" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';

/**
 * Kad "Fokus Sekarang": dari aktiviti terakhir, cari item pertama yang belum siap
 * dalam kumpulan yang sama (hab: kumpulan + peringkat). Pulang null jika tiada aktiviti terakhir.
 */
export function focusOf(last, done) {
  const mod = last && getModule(last.m);
  const at = mod && getItem(mod, last.i);
  if (!at) return null;
  const scope = mod.items.filter((x) => x.group === at.group && x.level === at.level);
  const doneSet = done[mod.id] || new Set();
  const start = scope.indexOf(at);
  const order = [...scope.slice(start), ...scope.slice(0, start)];
  const current = order.find((x) => !doneSet.has(x.id)) || at;
  const ci = scope.indexOf(current);
  const from = Math.max(0, Math.min(ci - 4, scope.length - 6));
  return {
    mod, current, all: !order.some((x) => !doneSet.has(x.id)),
    row: scope.slice(from, from + 6).map((x) => ({ item: x, done: doneSet.has(x.id), now: x === current })),
    done: scope.filter((x) => doneSet.has(x.id)).length, total: scope.length,
  };
}

let chimed = false; // loceng sapaan sekali sahaja setiap sesi

function card({ action, id = '', color, cls = '', icon, title, sub, badge = '', peek = '', label }) {
  const anim = iconAnim(id);
  return `
  <button class="module-card ${cls}" data-action="${action}" data-id="${id}" data-bg="${BG[color]}"
    style="--c:var(--${color});--c-deep:var(--${color}-deep)" aria-label="${label}">
    ${peek ? `<span class="card-peek" aria-hidden="true">${peek}</span>` : ''}
    ${badge}
    <span class="card-ico anim-${anim}">${icon}</span>
    <span class="card-txt"><span class="card-name">${title}</span>${sub}</span>
    <span class="card-go" aria-hidden="true">${ICON.next}</span>
  </button>`;
}

/** Skrin 2 + 3: Halaman utama */
export function home(root) {
  const g = greetingFor(new Date().getHours());
  const pose = { dina: 'cheeks', hana: 'point', yaya: 'wave' };

  const cards = [];
  const f = focusOf(state.last, state.done);
  // Fokus ikut kelemahan Cabaran Harian (jika ada) — diutamakan atas aktiviti terakhir
  const w = dailyFocus(state.daily, letterPool(state));
  const hij = getModule('hijaiyah');
  if (w) {
    const items = w.ids.map((id) => getItem(hij, id));
    cards.push(card({
      action: 'focusWeak', id: 'hijaiyah', color: 'dina', cls: 'card-focus', icon: glyph(items[0]),
      title: w.title,
      badge: `<span class="focus-badge">${star()} Fokus Sekarang</span>`,
      sub: `<span class="focus-row" dir="rtl" aria-hidden="true">${items.map((it) => `<i class="is-now">${glyph(it)}</i>`).join('')}</span>
        <span class="focus-note">Perlu latihan lagi</span>`,
      label: `Fokus sekarang: ${w.title}, ${items.map((it) => it.name).join(', ')} perlu latihan lagi`,
    }));
  } else if (f) {
    const ar = f.current.kind === 'arabic';
    const row = f.row.map(({ item, done, now }) =>
      `<i class="${now ? 'is-now' : done ? 'is-done' : ''}">${glyph(item)}</i>`).join('');
    cards.push(card({
      action: 'focus', id: f.mod.id, color: f.mod.color, cls: 'card-focus', icon: glyph(f.current),
      title: f.mod.name,
      badge: `<span class="focus-badge">${star()} Fokus Sekarang</span>`,
      sub: `<span class="focus-row" ${ar ? 'dir="rtl"' : ''} aria-hidden="true">${row}</span>
        <span class="progress"><span style="width:${(f.done / f.total) * 100}%"></span></span>`,
      label: `Fokus sekarang: ${f.mod.name}, ${f.current.name || f.current.label}. ${f.done} daripada ${f.total} siap`,
    }));
  }
  // Kad kategori (CATEGORIES): kemajuan = jumlah modul di dalamnya (+ langkah Misi Karakter)
  for (const c of CATEGORIES) {
    const mods = c.modules.map(getModule).filter(Boolean);
    let total = mods.reduce((n, m) => n + m.items.length, 0);
    let done = mods.reduce((n, m) => n + state.done[m.id].size, 0);
    if (c.modules.includes('misi')) {
      total += MISSIONS.reduce((n, ms) => n + ms.steps.length, 0);
      done += MISSIONS.reduce((n, ms) => n + Math.min(state.missions[ms.id] || 0, ms.steps.length), 0);
    }
    const full = done >= total;
    const isNew = done === 0 && !mods.some((m) => state.opened.has(m.id));
    const single = c.modules.length === 1;
    cards.push(card({
      action: single ? 'open' : 'cat', id: single ? c.modules[0] : c.id, color: c.color,
      icon: glyph(c.icon), title: c.name,
      sub: `<span class="progress"><span style="width:${(done / total) * 100}%"></span></span>`,
      badge: full ? `<span class="card-crown">${CROWN}</span>` : isNew ? '<span class="card-new">Baharu!</span>' : '',
      peek: render(c.host, 'wave', { anim: null }),
      label: `${c.name}, ${done} daripada ${total} siap${isNew ? ', baharu' : ''}`,
    }));
  }

  root.innerHTML = `
  <section class="screen home">
    <div class="home-scroll">
      <header class="home-hero">
        <div class="hero-bg" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="home-top">
          <span class="home-logo">${logo('sm')}</span>
          <button class="star-count" data-action="stickers" aria-label="${state.stars} bintang, ${state.stickers.size} pelekat. Buka koleksi pelekat">${star()}<span>${state.stars}</span><span class="sticker-mini" aria-hidden="true"></span><span>${state.stickers.size}</span></button>
          ${button({ label: 'Kemajuan anak', icon: CHART_ICON, variant: 'plain', action: 'progress', round: true })}
          ${button({ label: 'Untuk ibu bapa', icon: ICON.gear, variant: 'plain', action: 'parent', round: true })}
        </div>
        <p class="hello">Assalamualaikum! ${g.text}<small>Pilih satu untuk mula menyurih</small></p>
        <div class="home-cast">
          ${GROUP_ORDER.map((id) => `<button class="poke" data-action="poke" data-id="${id}" aria-label="${CHARACTERS[id].name}">${render(id, pose[id])}</button>`).join('')}
          <button class="poke" data-action="poke" data-id="mimi" aria-label="Mimi">${render('mimi', g.night ? 'sleep' : 'idle')}</button>
        </div>
      </header>
      <nav class="home-list" aria-label="Modul">${cards.join('')}</nav>
    </div>
  </section>`;

  const screen = root.querySelector('.home');
  const scroller = root.querySelector('.home-scroll');
  const list = root.querySelector('.home-list');
  const hero = root.querySelector('.home-hero');
  const all = [...list.children];
  const portrait = matchMedia('(orientation: portrait)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Taman mainan (di belakang kad) + manik penunjuk
  const cast = [...root.querySelectorAll('.home-cast .char-wrap')];
  const toCard = (el) => el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  const pg = mountPlayground(screen, {
    reduce,
    colors: all.map((c) => c.style.getPropertyValue('--c')),
    onBead: (i) => { sfx('tap'); toCard(all[i]); },
  });

  // Cuit ruang kosong (bukan kad/butang) → mainan di belakang
  const onGapTap = (e) => { if (e.target === scroller || e.target === list) pg.tapAt(e.clientX, e.clientY); };
  scroller.addEventListener('click', onGapTap);

  // Flash Card karusel: kad kiri senget ke kiri, kanan ke kanan
  all.forEach((c, i) => { c.style.setProperty('--side', i % 2 ? '1' : '-1'); c.style.setProperty('--i', i); });

  // Skrol: wira mengecil (potret, skrol menegak); karusel mendatar — kad tengah kembang, bercahaya & difokus
  let raf = 0;
  let focused = null;
  let range = 0; // jarak skrol untuk wira mengecil sepenuhnya (= tinggi maks − min)
  const measure = () => { range = Math.max(1, -parseFloat(getComputedStyle(hero).top) || 200); };
  measure();
  const update = () => {
    raf = 0;
    // Baca dahulu (elak susun atur paksa), tulis kemudian
    const y = scroller.scrollTop;
    const box = list.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    const span = all[0] ? all[0].offsetWidth : 300;
    const ps = all.map((c) => {
      const r = c.getBoundingClientRect();
      return Math.max(0, 1 - Math.abs(r.left + r.width / 2 - mid) / span);
    });
    let best = null, bp = 0;
    ps.forEach((p, i) => { all[i].style.setProperty('--p', p.toFixed(3)); if (p > bp) { bp = p; best = all[i]; } });
    hero.style.setProperty('--t', portrait.matches ? Math.min(1, y / range).toFixed(3) : 0);
    // Ruang di bawah kad → manik penunjuk diletak di bawah kad (tidak menindih kad di telefon potret)
    const cb = all.reduce((m, c) => Math.max(m, c.getBoundingClientRect().bottom), 0);
    if (cb) screen.style.setProperty('--cards-b', Math.round(screen.getBoundingClientRect().bottom - cb) + 'px');
    const on = bp > 0.6 ? best : focused;
    if (on === focused) return;
    if (focused) sfx('plip');
    focused?.classList.remove('focus', 'hit');
    if (on) {
      pg.setActive(all.indexOf(on));
      if (focused && !reduce) cast.forEach((w, i) => setTimeout(() => { w.classList.remove('char-hop'); void w.offsetWidth; w.classList.add('char-hop'); }, i * 70));
    }
    if (on && !reduce) { void on.offsetWidth; on.classList.add('hit'); }
    on?.classList.add('focus');
    focused = on;
    screen.style.setProperty('--home-bg', on ? on.dataset.bg : '');
  };
  const onResize = () => { measure(); onScroll(); };
  let idleT = 0;
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
    screen.classList.add('scrolling');
    clearTimeout(idleT);
    idleT = setTimeout(() => screen.classList.remove('scrolling'), 180);
  };
  scroller.addEventListener('scroll', onScroll, { passive: true });
  list.addEventListener('scroll', onScroll, { passive: true });
  portrait.addEventListener('change', onResize);
  window.addEventListener('resize', onResize);
  update();

  if (!chimed) { chimed = true; sfx('chime'); }

  // Tekan: picit + getaran ringan, kemudian buka
  const press = (el, then) => {
    // Tekan kad di tepi: bawa ia ke tengah dahulu (tidak terus buka)
    if (el !== focused) {
      sfx('pop');
      toCard(el);
      return;
    }
    navigator.vibrate?.(12);
    sfx('pop');
    if (reduce) return then();
    el.classList.remove('squish'); void el.offsetWidth; el.classList.add('squish');
    setTimeout(then, 160);
  };
  let pokeT = 0;
  let closeSheet = () => {};
  const unbind = bind(root, {
    open: (el) => press(el, () => { markOpened(el.dataset.id); go(`/modul/${el.dataset.id}`); }),
    focus: (el) => press(el, () => { const f = focusOf(state.last, state.done); go(playPath(f.mod.id, f.current)); }),
    focusWeak: (el) => press(el, () => { const w = dailyFocus(state.daily, letterPool(state)); if (w) go(w.path); }),
    cat: (el) => press(el, () => go(`/kategori/${el.dataset.id}`)),
    parent: () => go('/ibubapa'),
    progress: () => { closeSheet = openProgress(screen, { onParent: () => go('/ibubapa') }); },
    stickers: () => go('/pelekat'),
    poke: (el) => {
      navigator.vibrate?.(8);
      sfx(el.dataset.id === 'mimi' ? 'meow' : 'boing');
      const w = el.querySelector('.char-wrap');
      w.classList.remove('char-hop'); void w.offsetWidth; w.classList.add('char-hop');
      const lines = POKE[el.dataset.id];
      el.querySelector('.poke-say')?.remove();
      el.insertAdjacentHTML('beforeend', `<span class="poke-say">${lines[Math.floor(Math.random() * lines.length)]}</span>`);
      clearTimeout(pokeT);
      pokeT = setTimeout(() => { el.querySelector('.poke-say')?.remove(); w.classList.remove('char-hop'); }, 1400);
    },
  });

  return () => {
    closeSheet(); unbind(); pg.destroy(); clearTimeout(pokeT); clearTimeout(idleT);
    if (raf) cancelAnimationFrame(raf);
    portrait.removeEventListener('change', onResize);
    window.removeEventListener('resize', onResize);
  };
}
