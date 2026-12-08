import { logo, button, ICON, glyph, star } from '../ui/kit.js';
import { render, GROUP_ORDER, CHARACTERS } from '../characters/index.js';
import { MODULES, MODULE_ICON, getModule, getItem } from '../content/modules.js';
import { state, markOpened } from '../ui/state.js';
import { go, bind } from '../ui/router.js';
import { sfx } from '../audio/sfx.js';

// Konsep B: wira (watak) mengecil bila skrol, kad di tengah skrin difokus & latar ikut warna kad.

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

let chimed = false; // loceng sapaan sekali sahaja setiap sesi

function card({ action, id = '', color, cls = '', icon, title, sub, badge = '', peek = '', label }) {
  return `
  <button class="module-card ${cls}" data-action="${action}" data-id="${id}" data-bg="${BG[color]}"
    style="--c:var(--${color});--c-deep:var(--${color}-deep)" aria-label="${label}">
    ${peek ? `<span class="card-peek" aria-hidden="true">${peek}</span>` : ''}
    ${badge}
    <span class="card-ico">${icon}</span>
    <span class="card-txt"><span class="card-name">${title}</span>${sub}</span>
    <span class="card-go" aria-hidden="true">${ICON.next}</span>
  </button>`;
}

/** Skrin 2 + 3: Halaman utama */
export function home(root) {
  const g = greetingFor(new Date().getHours());
  const pose = { dina: 'cheeks', hana: 'point', yaya: 'wave' };
  const last = state.last && getModule(state.last.m);
  const lastItem = last && getItem(last, state.last.i);

  const cards = [];
  if (lastItem) {
    cards.push(card({
      action: 'resume', color: last.color, cls: 'card-resume', icon: ICON.play,
      title: 'Sambung', sub: `<span class="card-sub">${last.name} · ${lastItem.label}</span>`,
      label: `Sambung ${last.name}, ${lastItem.label}`,
    }));
  }
  cards.push(card({
    action: 'missions', color: 'sun', cls: 'card-misi', icon: ICON.play,
    title: 'Misi Karakter', sub: '<span class="card-sub">Jom bantu kawan-kawan!</span>',
    peek: render('mimi', 'wave', { anim: null }), label: 'Misi Karakter',
  }));
  for (const m of MODULES) {
    const total = m.items.length;
    const done = state.done[m.id].size;
    const full = done >= total;
    const isNew = !state.opened.has(m.id) && done === 0;
    cards.push(card({
      action: 'open', id: m.id, color: m.color, icon: glyph(MODULE_ICON[m.id]), title: m.name,
      sub: `<span class="progress"><span style="width:${(done / total) * 100}%"></span></span>`,
      badge: full ? `<span class="card-crown">${CROWN}</span>` : isNew ? '<span class="card-new">Baharu!</span>' : '',
      peek: render(m.host, 'wave', { anim: null }),
      label: `${m.name}, ${done} daripada ${total} siap${isNew ? ', baharu' : ''}`,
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

  // Kad muncul bila masuk skrin
  const io = new IntersectionObserver((es) => es.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
  }), { threshold: 0.2 });
  all.forEach((c, i) => { c.style.setProperty('--r', i % 2 ? '3deg' : '-3deg'); io.observe(c); });

  // Skrol: wira mengecil (potret), kad tengah difokus, latar ikut warna
  let raf = 0;
  let focused = null;
  let range = 0; // jarak skrol untuk wira mengecil sepenuhnya (= tinggi maks − min)
  const measure = () => { range = Math.max(1, -parseFloat(getComputedStyle(hero).top) || 200); };
  measure();
  const update = () => {
    raf = 0;
    // Baca dahulu (elak susun atur paksa), tulis kemudian
    const src = portrait.matches ? scroller : list;
    const y = src.scrollTop;
    const box = src.getBoundingClientRect();
    const mid = box.top + box.height * 0.6;
    let best = null, bd = Infinity;
    for (const c of all) {
      const r = c.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bd) { bd = d; best = c; }
    }
    // Histeresis: kekal pada kad semasa kecuali kad lain jelas lebih dekat (elak fokus berkelip)
    if (focused && best !== focused && y > 30) {
      const r = focused.getBoundingClientRect();
      if (Math.abs(r.top + r.height / 2 - mid) - bd < 40) best = focused;
    }
    const on = y > 30 ? best : null;
    hero.style.setProperty('--t', portrait.matches ? Math.min(1, y / range).toFixed(3) : 0);
    if (on === focused) return;
    if (on) sfx('plip');
    focused?.classList.remove('focus');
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
    navigator.vibrate?.(12);
    sfx('pop');
    if (reduce) return then();
    el.classList.remove('squish'); void el.offsetWidth; el.classList.add('squish');
    setTimeout(then, 160);
  };
  let pokeT = 0;
  const unbind = bind(root, {
    open: (el) => press(el, () => { markOpened(el.dataset.id); go(`/modul/${el.dataset.id}`); }),
    resume: (el) => press(el, () => go(`/surih/${state.last.m}/${state.last.i}`)),
    missions: (el) => press(el, () => go('/misi')),
    parent: () => go('/ibubapa'),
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
    unbind(); io.disconnect(); clearTimeout(pokeT); clearTimeout(idleT);
    if (raf) cancelAnimationFrame(raf);
    portrait.removeEventListener('change', onResize);
    window.removeEventListener('resize', onResize);
  };
}
