/**
 * Cabaran Harian (Tulisan Arab) — /cabaran
 *   Mula → main 60 saat (soalan rawak dipilih pengesan kelemahan) → keputusan.
 *   Permainan: Tangkap Buih / Pancing Ikan (huruf), Pasang Titik (titik), Tiru Kilat (tulis),
 *   Cermin Bentuk (bentuk), Kereta Api Sambung (sambung2), Kedai Huruf (sambung3).
 *   Tiada bunyi gagal: salah → jawapan betul ditunjuk sebentar, terus soalan seterusnya.
 *   Markah tidak mempengaruhi mahkota Latih & Uji.
 */
import { button, ICON, star } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getGlyph } from '../content/glyphs/index.js';
import { createSketch } from '../tracing/sketch.js';
import { go, bind } from '../ui/router.js';
import { sfx } from '../audio/sfx.js';
import { state, recordDailyAnswer, finishDailyRound } from '../ui/state.js';
import { letterOf } from '../content/drill.js';
import {
  DURATION, MAX_TULIS, TIER_NAME, dayKey, seededRnd, letterPool, nextQuestion, starsFor, rankOf,
  playsToday, previousDay, dailyFocus,
} from '../content/daily.js';

const ar = (c, cls = '') => `<span class="glyph-ar ${cls}" dir="rtl" lang="ar">${c}</span>`;
const dots = (n) => `<span class="dc-dots">${'<i></i>'.repeat(n)}</span>`;
const SHOW_MS = 3000;  // Tiru Kilat: huruf dipapar sebelum hilang
const WRONG_MS = 1100; // tempoh jawapan betul ditunjuk selepas salah

function withAlpha(hex, a) {
  const h = hex.replace('#', '');
  if (h.length !== 6) return hex;
  const n = parseInt(h, 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

function shell(root, inner) {
  root.innerHTML = `
  <section class="screen dc" style="--c:var(--dina);--c-deep:var(--dina-deep)">
    <header class="topbar">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      <h1 class="title-sticker">Cabaran Harian</h1>
      <div class="grow"></div>
      <div class="dc-hud"></div>
    </header>
    <div class="dc-body">${inner}</div>
  </section>`;
  return root.querySelector('.dc-body');
}

export function daily(root) {
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let tick = 0;
  let pad = null;
  let dragCleanup = null;
  let ended = false;

  // ------------------------------------------------------------ skrin mula
  function intro() {
    const day = dayKey();
    const prev = previousDay(state.daily, day);
    const today = state.daily.days[day];
    const rank = rankOf(state.daily.stars);
    const body = shell(root, `
      <div class="dc-card dc-intro">
        <div class="dc-host">${render('hana', 'wave')}</div>
        <p class="dc-big">Jawab seberapa banyak dalam <b>${DURATION} saat</b>!</p>
        <div class="dc-games" aria-label="7 permainan: Tangkap Buih, Pancing Ikan, Pasang Titik, Tiru Kilat, Cermin Bentuk, Kereta Api, Kedai Huruf">
          <span>🫧</span><span>🐟</span><span>⚫</span><span>✍️</span><span>🪞</span><span>🚂</span><span>🏪</span>
        </div>
        <p class="dc-line">
          ${prev ? `Semalam: <b>${prev.best}</b> ${star('dc-star')}` : 'Cabaran pertama!'}
          ${today ? ` · Hari ini terbaik: <b>${today.best}</b> ${star('dc-star')}` : ''}
        </p>
        <p class="dc-rank">🏅 ${rank.name}</p>
        <button class="btn btn--orange dc-go" data-action="start"><span>Mula!</span></button>
      </div>`);
    return body;
  }

  // ------------------------------------------------------------ permainan
  function play() {
    ended = false;
    const day = dayKey();
    const rnd = seededRnd(`${day}#${playsToday(state.daily, day)}`);
    const pool = letterPool(state);
    let left = DURATION * 1000;
    let paused = false;
    let score = 0;
    let streak = 0;
    let tulisLeft = MAX_TULIS;
    let lastId = null;
    let q = null;
    let locked = false;
    let game = {}; // pengendali permainan semasa: pick / tap / zone / done

    const body = shell(root, `<div class="dc-stage"></div><div class="dc-pop" aria-live="polite"></div>`);
    root.querySelector('.dc-hud').innerHTML = `
      <span class="dc-combo" hidden>Kombo!</span>
      <span class="dc-score">${star('dc-star')} <b>0</b></span>
      <span class="dc-timer"><i></i><b>${DURATION}</b></span>`;
    const stage = body.querySelector('.dc-stage');
    const pop = body.querySelector('.dc-pop');
    const scoreEl = root.querySelector('.dc-score b');
    const timerBar = root.querySelector('.dc-timer i');
    const timerNum = root.querySelector('.dc-timer b');
    const comboEl = root.querySelector('.dc-combo');

    let lastT = performance.now();
    tick = setInterval(() => {
      const now = performance.now();
      if (!paused) left -= now - lastT;
      lastT = now;
      const s = Math.max(0, Math.ceil(left / 1000));
      timerNum.textContent = s;
      timerBar.style.width = `${Math.max(0, (left / (DURATION * 1000)) * 100)}%`;
      root.querySelector('.dc-timer').classList.toggle('is-low', s <= 10);
      root.querySelector('.dc-timer').classList.toggle('is-paused', paused);
      if (left <= 0 && !locked) finish();
    }, 200);

    function popup(text, big = false) {
      const el = document.createElement('span');
      el.className = `dc-pop-item${big ? ' is-big' : ''}`;
      el.innerHTML = text;
      pop.appendChild(el);
      later(() => el.remove(), 1000);
    }

    function answer(ok) {
      locked = true;
      recordDailyAnswer(q.tier, q.letter, ok);
      if (ok) {
        streak++;
        const n = starsFor(streak);
        score += n;
        scoreEl.textContent = score;
        scoreEl.parentElement.classList.remove('is-bump'); void scoreEl.offsetWidth; scoreEl.parentElement.classList.add('is-bump');
        comboEl.hidden = n < 2;
        popup(`+${n} ${star('dc-star')}${n > 1 ? ' Kombo!' : ''}`, n > 1);
        sfx(n > 1 ? 'star' : 'correct');
      } else {
        streak = 0;
        comboEl.hidden = true;
      }
      later(() => { locked = false; if (left <= 0) finish(); else next(); }, ok ? 550 : WRONG_MS);
    }

    function next() {
      pad?.destroy(); pad = null;
      dragCleanup?.(); dragCleanup = null;
      paused = false;
      q = nextQuestion(state.daily, rnd, { pool, tulisLeft, lastId });
      lastId = q.letter;
      if (q.tier === 'tulis') tulisLeft--;
      stage.className = `dc-stage is-${q.tier}`;
      game = {};
      ({ huruf: catchLetter, titik: placeDots, tulis: copyFlash, bentuk: mirrorForm, sambung2: trainWord, sambung3: shopWord })[q.tier]();
    }

    // Pilihan ketuk (Tangkap Buih, Pancing Ikan, Cermin Bentuk): data-action="bubble" data-v
    function choiceGame() {
      game.pick = (el) => {
        const ok = el.dataset.v === q.answer;
        el.classList.add(ok ? 'is-pop' : 'is-wobble');
        if (!ok) [...stage.querySelectorAll('[data-action=bubble]')].find((b) => b.dataset.v === q.answer)?.classList.add('is-glow');
        answer(ok);
      };
    }

    // Seret (atau ketuk lalu ketuk) .dc-chip ke .dc-zone → drop(chipEl, zoneEl)
    function dragTap(drop) {
      let held = null;
      const hold = (el) => { held = el; stage.querySelectorAll('.dc-chip').forEach((c) => c.classList.toggle('is-held', c === el)); };
      game.tap = (el) => { if (!el.disabled) hold(el); };
      game.zone = (el) => { if (held) { const h = held; hold(null); drop(h, el); } };
      let ghost = null;
      let src = null;
      let moved = false;
      let x0 = 0;
      let y0 = 0;
      const down = (e) => {
        const chip = e.target.closest('.dc-chip');
        if (!chip || chip.disabled || locked) return;
        src = chip; moved = false; x0 = e.clientX; y0 = e.clientY;
        ghost = chip.cloneNode(true); ghost.classList.add('dc-ghost');
        ghost.style.left = `${x0}px`; ghost.style.top = `${y0}px`;
        document.body.appendChild(ghost);
      };
      const zoneAt = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest('.dc-zone');
      const move = (e) => {
        if (!ghost) return;
        if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) moved = true;
        ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`;
        const z = zoneAt(e);
        stage.querySelectorAll('.dc-zone').forEach((x) => x.classList.toggle('is-hover', x === z));
      };
      const up = (e) => {
        if (!ghost) return;
        ghost.remove(); ghost = null;
        stage.querySelectorAll('.dc-zone').forEach((x) => x.classList.remove('is-hover'));
        const z = zoneAt(e);
        if (z && moved && !locked) { hold(null); drop(src, z); }
      };
      stage.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      dragCleanup = () => {
        ghost?.remove();
        stage.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
    }

    // 🫧 Tangkap Buih / 🐟 Pancing Ikan
    function catchLetter() {
      const opts = q.choices.map((c, i) => (q.fish
        ? `<button class="dc-fish" style="--i:${i}" data-action="bubble" data-v="${c}" aria-label="Ikan huruf ${c}"><span class="dc-fish-body">${ar(c)}</span></button>`
        : `<button class="dc-bubble" style="--i:${i}" data-action="bubble" data-v="${c}" aria-label="Huruf ${c}">${ar(c)}</button>`)).join('');
      stage.innerHTML = q.fish
        ? `<p class="dc-ask">Pancing ikan ${ar(q.answer, 'dc-target')}</p><div class="dc-sea">${opts}</div>`
        : `<p class="dc-ask">Tangkap buih ${ar(q.answer, 'dc-target')}</p><div class="dc-bubbles">${opts}</div>`;
      choiceGame();
    }

    // ⚫ Pasang Titik
    function placeDots() {
      const l = letterOf(q.letter);
      stage.innerHTML = `
        <p class="dc-ask">Pasang titik seperti contoh</p>
        <div class="dc-dotrow">
          <div class="dc-model"><span class="model-tag">Contoh</span>${ar(l.label)}</div>
          <div class="dc-skel">
            <div class="dc-zone" data-action="zone" data-zone="atas" aria-label="Atas"></div>
            ${ar(q.skeleton, 'dc-skel-ch')}
            <div class="dc-zone" data-action="zone" data-zone="bawah" aria-label="Bawah"></div>
          </div>
        </div>
        <div class="dc-tray">
          ${[1, 2, 3].map((n) => `<button class="dc-chip" data-action="chip" data-n="${n}" aria-label="${n} titik">${dots(n)}</button>`).join('')}
        </div>`;
      dragTap((chip, z) => {
        const n = Number(chip.dataset.n);
        z.innerHTML = dots(n);
        const ok = n === q.answer.n && z.dataset.zone === q.answer.pos;
        z.classList.add(ok ? 'is-ok' : 'is-no');
        if (!ok) later(() => {
          stage.querySelectorAll('.dc-zone').forEach((x) => { x.innerHTML = ''; x.classList.remove('is-ok', 'is-no'); });
          const right = stage.querySelector(`.dc-zone[data-zone="${q.answer.pos}"]`);
          right.innerHTML = dots(q.answer.n); right.classList.add('is-ok');
        }, 350);
        answer(ok);
      });
    }

    // 🪞 Cermin Bentuk — pilih bentuk awal / tengah / akhir
    function mirrorForm() {
      const l = letterOf(q.letter);
      const bar = [0, 1, 2].map((k) => `<i class="${k === q.pos ? 'is-on' : ''}"></i>`).join('');
      stage.innerHTML = `
        <p class="dc-ask">Cermin ajaib: ${ar(l.label, 'dc-target')} di <b class="dc-posname">${q.posName}</b></p>
        <div class="dc-posbar" dir="rtl" aria-hidden="true">${bar}</div>
        <div class="dc-mirrors">
          ${q.choices.map((c) => `<button class="dc-mirror" data-action="bubble" data-v="${c}" aria-label="Bentuk ${c}">${ar(c)}</button>`).join('')}
        </div>`;
      choiceGame();
    }

    // 🚂 Kereta Api Sambung — susun gerabak huruf ikut perkataan bersambung
    function trainWord() {
      let filled = 0;
      stage.innerHTML = `
        <p class="dc-ask">Bina kereta api ${ar(q.word, 'dc-target')}</p>
        <div class="dc-train" dir="rtl">
          ${q.parts.map((_, k) => `<div class="dc-zone dc-slot" data-action="zone" data-k="${k}" aria-label="Gerabak ${k + 1}"></div>`).join('')}
          <span class="dc-loco" aria-hidden="true">🚂</span>
        </div>
        <div class="dc-tray">
          ${q.cars.map((c) => `<button class="dc-chip dc-car" data-action="chip" data-v="${c}" aria-label="Huruf ${c}">${ar(c)}</button>`).join('')}
        </div>`;
      dragTap((chip, z) => {
        if (z.dataset.filled) return;
        const want = q.parts[Number(z.dataset.k)];
        z.innerHTML = ar(chip.dataset.v);
        if (chip.dataset.v !== want) {
          z.classList.add('is-no');
          later(() => stage.querySelectorAll('.dc-slot').forEach((s, k) => { s.innerHTML = ar(q.parts[k]); s.className = 'dc-zone dc-slot is-ok'; }), 350);
          answer(false);
          return;
        }
        z.dataset.filled = '1'; z.classList.add('is-ok');
        chip.disabled = true;
        sfx('pop');
        if (++filled === q.parts.length) { stage.querySelector('.dc-train').classList.add('is-go'); answer(true); }
      });
    }

    // 🏪 Kedai Huruf — pelanggan mahu perkataan; letak huruf yang hilang dalam bakul
    function shopWord() {
      const host = ['hana', 'dina', 'yaya'][Math.floor(Math.random() * 3)];
      stage.innerHTML = `
        <div class="dc-shop">
          <div class="dc-buyer">${render(host, 'point')}</div>
          <p class="bubble dc-order" dir="rtl">${ar(q.gap[0])}<span class="dc-zone dc-basket" data-action="zone" aria-label="Bakul">🧺</span>${ar(q.gap[1])}</p>
        </div>
        <p class="dc-ask">Huruf mana yang hilang?</p>
        <div class="dc-tray dc-shelf">
          ${q.choices.map((c) => `<button class="dc-chip dc-goods" data-action="chip" data-v="${c}" aria-label="Huruf ${c}">${ar(c)}</button>`).join('')}
        </div>`;
      dragTap((chip) => {
        const ok = chip.dataset.v === q.answer;
        const order = stage.querySelector('.dc-order');
        if (!ok) stage.querySelector('.dc-basket').classList.add('is-no');
        later(() => { order.innerHTML = ar(q.word); order.classList.add('is-ok'); }, ok ? 0 : 350);
        answer(ok);
      });
    }

    // ✍️ Tiru Kilat — huruf dipapar 3 s, hilang, anak tulis sendiri. Masa berhenti.
    function copyFlash() {
      const l = letterOf(q.letter);
      paused = true;
      let fails = 0;
      stage.innerHTML = `
        <p class="dc-ask">Ingat huruf ini, kemudian tulis!</p>
        <div class="slate dc-slate" id="dc-slate"><div class="dc-flash">${ar(l.label)}<i class="dc-ring"></i></div></div>
        <div class="dc-act" hidden>
          ${button({ label: 'Padam', icon: ICON.redo, variant: 'sun', action: 'erase' })}
          ${button({ label: 'Siap', icon: ICON.check, variant: 'dina', action: 'done' })}
        </div>`;
      later(() => {
        const slate = stage.querySelector('#dc-slate');
        if (!slate) return;
        slate.innerHTML = '';
        const cs = getComputedStyle(root.querySelector('.dc'));
        const main = cs.getPropertyValue('--c').trim();
        const deep = cs.getPropertyValue('--c-deep').trim();
        pad = createSketch(slate, getGlyph('hijaiyah', q.letter), { colors: { main: deep, soft: withAlpha(main, 0.22) } });
        stage.querySelector('.dc-act').hidden = false;
      }, SHOW_MS);
      game.done = () => {
        if (!pad || locked) return;
        if (pad.empty) return;
        if (pad.check().ok) { sfx('letterDone'); paused = false; answer(true); return; }
        fails++;
        if (fails >= 2) { pad.hint(); paused = false; answer(false); return; }
        popup('Cuba sekali lagi!');
        later(() => pad?.clear(), 500);
      };
    }

    function finish() {
      if (ended) return;
      ended = true;
      clearInterval(tick);
      pad?.destroy(); pad = null;
      dragCleanup?.(); dragCleanup = null;
      result(score);
    }

    play.pick = (el) => { if (!locked) game.pick?.(el); };
    play.chip = (el) => { if (!locked) game.tap?.(el); };
    play.zone = (el) => { if (!locked) game.zone?.(el); };
    play.erase = () => pad?.clear();
    play.done = () => game.done?.();
    next();
  }

  // ------------------------------------------------------------ keputusan
  async function result(score) {
    const day = dayKey();
    const prev = previousDay(state.daily, day);
    const { record } = await finishDailyRound(score, day);
    const best = state.daily.days[day].best;
    const rank = rankOf(state.daily.stars);
    const focus = dailyFocus(state.daily, letterPool(state));
    let compare = '';
    if (prev) {
      const up = best > prev.best;
      compare = `<p class="dc-compare"><span>Semalam <b>${prev.best}</b> ${star('dc-star')}</span> <span>→</span> <span>Hari ini <b>${best}</b> ${star('dc-star')}</span>
        <span class="dc-tag">${up ? 'Naik! 🎉' : best === prev.best ? 'Sama hebat!' : 'Esok kita naik lagi!'}</span></p>`;
    }
    const toNext = rank.next ? Math.round(((state.daily.stars - rank.at) / (rank.next.at - rank.at)) * 100) : 100;
    shell(root, `
      <div class="dc-card dc-result">
        <div class="dc-host">${render('hana', 'cheer', { anim: 'cheer' })}</div>
        ${record ? '<p class="dc-record">🏆 Rekod baharu!</p>' : ''}
        <p class="dc-total">${star('dc-star big')} <b>${score}</b></p>
        ${compare}
        <div class="dc-rankbox">
          <span>🏅 ${rank.name}</span>
          <span class="progress"><span style="width:${toNext}%"></span></span>
          <small>${rank.next ? `${rank.next.at - state.daily.stars} ${'⭐'} lagi ke ${rank.next.name}` : 'Peringkat tertinggi!'}</small>
        </div>
        ${focus ? `<p class="dc-line">Kita latih lagi: <b>${TIER_NAME[focus.tier]}</b> ${focus.ids.map((id) => ar(letterOf(id).label)).join(' ')}</p>` : ''}
        <div class="dc-btns">
          <button class="btn btn--orange" data-action="start"><span>Main lagi</span></button>
          ${focus ? `<button class="btn btn--dina" data-action="practise" data-path="${focus.path}"><span>Latih sekarang</span></button>` : ''}
        </div>
      </div>`);
    sfx(record ? 'reward' : 'celebrate');
  }

  intro();
  const unbind = bind(root, {
    back: () => go('/kategori/arab'),
    start: () => { cleanupRound(); play(); },
    practise: (el) => go(el.dataset.path),
    bubble: (el) => play.pick?.(el),
    chip: (el) => play.chip?.(el),
    zone: (el) => play.zone?.(el),
    erase: () => play.erase?.(),
    done: () => play.done?.(),
  });
  function cleanupRound() {
    clearInterval(tick);
    timers.forEach(clearTimeout); timers.clear();
    pad?.destroy(); pad = null;
    dragCleanup?.(); dragCleanup = null;
  }
  return () => { ended = true; cleanupRound(); unbind(); };
}
