/**
 * Latih & Uji (Tulisan Arab)
 *   /latih              Peta Mahkota: 8 set huruf, status setiap huruf
 *   /latih/:set/tubi    Latih tubi: setiap huruf × 4 peringkat (Surih → Pudar → Tiru → Sendiri)
 *                       Tiru, Sendiri & soalan Tulis = pad lakaran bebas (padanan longgar, butang Siap)
 *   /latih/:set/uji     Ujian rawak 10 soalan (cari sama, kira titik, tulis, bentuk awal/tengah/akhir)
 * Tiada bunyi gagal / markah rendah: salah → "Cuba sekali lagi!" dan boleh cuba lagi.
 */
import { button, ICON } from '../ui/kit.js';
import { render, react } from '../characters/index.js';
import { getGlyph } from '../content/glyphs/index.js';
import { createTracer } from '../tracing/tracer.js';
import { createSketch } from '../tracing/sketch.js';
import { go, bind } from '../ui/router.js';
import { sfx } from '../audio/sfx.js';
import { state, startDrillSession, recordAnswer, markTrained } from '../ui/state.js';
import { SETS, getSet, letterOf, LETTERS, buildQuiz, buildReviewQuiz, weakLetters, REVIEW_LEN, repeatOf, MAX_REPEAT, isMastered, letterStatus, nextSet } from '../content/drill.js';

const HOST = 'dina';
const CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5Z" fill="#ffc531" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';

export const STAGES = [
  { name: 'Surih' },                                 // garis panduan penuh
  { name: 'Pudar', faint: true },                    // garis panduan pudar
  { name: 'Tiru', blank: true, model: true },        // lihat contoh, lakar bebas di kotak kosong
  { name: 'Sendiri', blank: true },                  // tanpa contoh, lakar bebas
];

const ar = (c) => `<span class="glyph-ar" dir="rtl" lang="ar">${c}</span>`;
/** Mahkota pada petak huruf: emas (dikuasai) atau pudar (perlu ulang kaji) */
const crownOf = (st) => (st === 'mastered' ? `<i class="dr-crown">${CROWN}</i>`
  : st === 'review' ? `<i class="dr-crown is-dim">${CROWN}</i>` : '');
const ST_NAME = { mastered: 'dikuasai', review: 'perlu ulang kaji', learning: 'sedang belajar', new: 'belum' };

const masteredCount = () => LETTERS.filter((l) => isMastered(state.drill[l.id])).length;

function shell(root, { title, main, coachText }) {
  root.innerHTML = `
  <section class="screen trace drill" style="--c:var(--dina);--c-deep:var(--dina-deep)">
    <div class="trace-side trace-side--start">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      ${button({ label: 'Menu utama', icon: ICON.home, variant: 'plain', action: 'home', round: true })}
    </div>
    <div class="trace-main">
      <p class="trace-instr">${ICON.finger}<span class="dr-title">${title}</span><span class="set-dots"></span></p>
      <div class="dr-main">${main}</div>
    </div>
    <div class="trace-side trace-side--end">
      <div class="trace-tools"></div>
      <div class="coach">
        <p class="bubble coach-bubble">${coachText}</p>
        <div class="coach-char">${render(HOST, 'idle')}</div>
      </div>
    </div>
  </section>`;
  const bubble = root.querySelector('.coach-bubble');
  const coach = root.querySelector('.coach-char');
  let poseT = 0;
  const say = (text, pose = 'idle', anim = 'bob') => {
    bubble.textContent = text;
    bubble.classList.remove('is-pop');
    void bubble.offsetWidth;
    bubble.classList.add('is-pop');
    coach.innerHTML = render(HOST, pose, { anim });
    clearTimeout(poseT);
    if (pose !== 'idle') poseT = setTimeout(() => { coach.innerHTML = render(HOST, 'idle'); }, 1400);
  };
  const show = (event) => {
    const r = react(event, { host: HOST });
    say(r.text, r.pose, r.anim);
  };
  return { say, show, stop: () => clearTimeout(poseT) };
}

/** Pasang enjin menyurih (atau pad lakaran bebas untuk peringkat blank) dalam slate */
function mountTracer(root, letterId, stage, onEvent) {
  const slate = root.querySelector('#slate');
  if (import.meta.env.DEV) slate.dataset.glyph = `hijaiyah/${letterId}`; // untuk ujian e2e
  const cs = getComputedStyle(root.querySelector('.drill'));
  const main = cs.getPropertyValue('--c').trim();
  const deep = cs.getPropertyValue('--c-deep').trim();
  const glyph = getGlyph('hijaiyah', letterId);
  if (stage.blank) return createSketch(slate, glyph, { colors: { main: deep, soft: withAlpha(main, 0.22) } });
  return createTracer(slate, glyph, {
    colors: { main, deep, soft: withAlpha(main, 0.15), ink: withAlpha(main, 0.45) },
    ...(stage.faint ? { faint: true } : {}),
    free: true, // tidak wajib ikut titik mula, arah atau urutan strok
    onEvent,
  });
}

function slateHtml(letter, stage) {
  const model = stage.model
    ? `<div class="model-card" aria-label="Contoh: ${letter.name}"><span class="model-tag">Contoh</span>${ar(letter.label)}</div>`
    : '';
  const slate = stage.model ? `<div class="copy-row">${model}<div class="slate slate--copy" id="slate"></div></div>` : '<div class="slate" id="slate"></div>';
  return stage.blank ? `${slate}<div class="dr-act">${SKETCH_BTNS}</div>` : slate;
}

const SKETCH_BTNS = button({ label: 'Padam', icon: ICON.redo, variant: 'sun', action: 'erase' })
  + button({ label: 'Siap', icon: ICON.check, variant: 'dina', action: 'done' });

/**
 * Semak lakaran bebas. Tiada bunyi gagal: salah → "Cuba sekali lagi!" & kotak dikosongkan;
 * selepas 2 kali, bentuk huruf pudar ditunjuk sebagai bantuan.
 * @returns true jika diterima
 */
function checkSketch(pad, ui, fails, later) {
  if (pad.empty) { ui.say('Lukis huruf dahulu!', 'point', 'nudge'); return null; }
  if (pad.check().ok) return true;
  sfx('tryAgain');
  if (fails + 1 >= 2) { pad.hint(); ui.say('Ikut bentuk pudar ini ya!', 'point', 'bob'); }
  else ui.say('Cuba sekali lagi!', 'think', 'nudge');
  later(() => pad.clear(), 700);
  return false;
}

// ================================================================ Peta Mahkota
export function drillMap(root) {
  const rec = nextSet(state.drill);
  const tile = (id) => {
    const l = letterOf(id);
    const st = letterStatus(state.drill[id]);
    return `<span class="dr-cell is-${st}" aria-label="${l.name}: ${ST_NAME[st]}">
      ${crownOf(st)}${ar(l.label)}</span>`;
  };
  const n = masteredCount();
  const weak = weakLetters(state.drill).slice(0, REVIEW_LEN);
  // Kad Ulang Kaji: hanya bila ada huruf yang kerap salah / mahkota pudar
  const reviewCard = weak.length ? `
        <div class="dr-set dr-review">
          <span class="dr-set-no">Ulang Kaji</span>
          <div class="dr-cells" dir="rtl">${weak.map(tile).join('')}</div>
          <div class="dr-set-btns">
            <button class="btn btn--orange" data-action="ulang" aria-label="Ulang kaji huruf yang kerap salah"><span>Ulang Kaji</span></button>
          </div>
        </div>` : '';
  root.innerHTML = `
  <section class="screen activities drill-map" style="--c:var(--dina);--c-deep:var(--dina-deep);--c-soft:var(--dina-soft)">
    <header class="topbar">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      <h1 class="title-sticker">Latih &amp; Uji</h1>
      <span class="dr-total" aria-label="${n} daripada ${LETTERS.length} huruf dikuasai">${CROWN}<b>${n}</b> / ${LETTERS.length}</span>
      <div class="grow"></div>
      <div class="host">${render(HOST, 'idle')}</div>
    </header>
    <p class="dr-legend"><span><i class="dr-dot is-mastered"></i>Dikuasai</span><span><i class="dr-dot is-review"></i>Ulang kaji</span><span><i class="dr-dot is-learning"></i>Sedang belajar</span><span><i class="dr-dot is-new"></i>Belum</span></p>
    <div class="dr-sets">${reviewCard}
      ${SETS.map((s) => {
        const all = s.letters.every((id) => isMastered(state.drill[id]));
        return `
        <div class="dr-set${s.id === rec.id ? ' is-next' : ''}${all ? ' is-all' : ''}">
          <span class="dr-set-no">Set ${s.id}</span>
          <div class="dr-cells" dir="rtl">${s.letters.map(tile).join('')}</div>
          <div class="dr-set-btns">
            <button class="btn btn--dina${state.drillTrained.has(s.id) ? ' is-trained' : ''}" data-action="tubi" data-id="${s.id}" aria-label="Latih tubi set ${s.id}${state.drillTrained.has(s.id) ? ', sudah dilatih' : ''}"><span>Latih</span></button>
            <button class="btn btn--orange" data-action="uji" data-id="${s.id}" aria-label="Ujian set ${s.id}"><span>Uji</span></button>
          </div>
        </div>`;
      }).join('')}
    </div>
  </section>`;
  return bind(root, {
    back: () => go('/kategori/arab'),
    tubi: (el) => go(`/latih/${el.dataset.id}/tubi`),
    uji: (el) => go(`/latih/${el.dataset.id}/uji`),
    ulang: () => go('/latih/ulang/uji'),
  });
}

// ================================================================ Latih tubi
export function drillTrain(root, { set }) {
  const S = getSet(set);
  if (!S) return go('/latih', { replace: true });
  const steps = S.letters.flatMap((id) => STAGES.map((stage, k) => ({ letter: letterOf(id), stage, k })));
  let step = 0;
  let tracer = null;
  let badStarts = 0;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  const ui = shell(root, { title: '', main: '', coachText: 'Mula di titik hijau!' });
  const titleEl = root.querySelector('.dr-title');
  const dotsEl = root.querySelector('.set-dots');
  const mainEl = root.querySelector('.dr-main');
  const tools = root.querySelector('.trace-tools');
  const REDO = button({ label: 'Cuba sekali lagi', icon: ICON.redo, variant: 'sun', action: 'redo', round: true });
  let fails = 0;
  let busy = false;

  function load() {
    tracer?.destroy();
    badStarts = 0;
    fails = 0;
    busy = false;
    const { letter, stage, k } = steps[step];
    const li = Math.floor(step / STAGES.length);
    titleEl.innerHTML = `${stage.name} huruf ${letter.name} <small class="dr-count">${li + 1}/${S.letters.length}</small>`;
    dotsEl.setAttribute('role', 'img');
    dotsEl.setAttribute('aria-label', `Peringkat ${k + 1} daripada ${STAGES.length}`);
    dotsEl.innerHTML = STAGES.map((_, j) => `<i class="${j < k ? 'is-done' : j === k ? 'is-now' : ''}"></i>`).join('');
    mainEl.innerHTML = slateHtml(letter, stage);
    tools.innerHTML = stage.blank ? '' : REDO;
    ui.say(stage.blank ? (stage.model ? 'Lihat contoh, tulis sendiri! Kemudian tekan Siap.' : 'Tulis sendiri tanpa contoh! Kemudian tekan Siap.') : stage.faint ? 'Garisan semakin pudar!' : 'Mula di titik hijau!');
    tracer = mountTracer(root, letter.id, stage, onEvent);
  }

  function sketchDone() {
    if (busy || !tracer) return;
    const r = checkSketch(tracer, ui, fails, later);
    if (r === false) fails++;
    if (r) { busy = true; onEvent('complete'); }
  }

  function onEvent(type, d) {
    if (type === 'badStart') {
      badStarts++;
      if (badStarts >= 3) { badStarts = 0; ui.show('demo'); tracer.demo(); } else ui.show('badStart');
    } else if (type === 'strokeStart') badStarts = 0;
    else if (type === 'off') ui.show('off');
    else if (type === 'strokeDone' && d.index < d.count - 1) { sfx('strokeOk'); ui.show('strokeDone'); }
    else if (type === 'retry') { sfx('tryAgain'); if (d.retries >= 2) { ui.show('demo'); tracer.demo(); } else ui.show('retry'); }
    else if (type === 'complete') {
      sfx('letterDone');
      if (step < steps.length - 1) {
        ui.show('stepDone');
        later(() => { step++; load(); }, 900);
      } else {
        markTrained(S.id);
        later(finish, 700);
      }
    }
  }

  function finish() {
    tracer?.destroy();
    tracer = null;
    root.querySelector('.trace-tools').innerHTML = '';
    titleEl.textContent = `Latih tubi Set ${S.id} siap!`;
    dotsEl.innerHTML = STAGES.map(() => '<i class="is-done"></i>').join('');
    mainEl.innerHTML = `
      <div class="slate dr-end">
        <div class="dr-end-letters" dir="rtl">${S.letters.map((id) => `<span class="dr-cell is-learning">${ar(letterOf(id).label)}</span>`).join('')}</div>
        <div class="dr-end-btns">
          <button class="btn btn--orange" data-action="uji"><span>Jom ujian!</span></button>
          <button class="btn btn--plain" data-action="map"><span>Peta Mahkota</span></button>
        </div>
      </div>`;
    ui.say('Hebat! Sekarang jom cuba ujian!', 'cheer', 'cheer');
    sfx('correct');
  }

  load();
  const unbind = bind(root, {
    back: () => go('/latih'),
    home: () => go('/utama'),
    redo: () => { tracer?.reset(); ui.show('start'); },
    erase: () => { if (!busy) tracer?.clear(); },
    done: sketchDone,
    uji: () => go(`/latih/${S.id}/uji`, { replace: true }),
    map: () => go('/latih'),
  });
  return () => { unbind(); tracer?.destroy(); timers.forEach(clearTimeout); ui.stop(); };
}

// ================================================================ Ujian penilaian
export function drillQuiz(root, { set }) {
  const review = set === 'ulang'; // Ulang Kaji: huruf lemah sahaja
  const S = review ? { id: 'ulang', letters: weakLetters(state.drill).slice(0, REVIEW_LEN) } : getSet(set);
  if (!S || !S.letters.length) return go('/latih', { replace: true });
  const before = new Set(LETTERS.filter((l) => isMastered(state.drill[l.id])).map((l) => l.id));
  const qs = review ? buildReviewQuiz(S.letters) : buildQuiz(S.id, state.drill);
  let session = 0;
  const ready = startDrillSession().then((n) => { session = n; });
  let qi = 0;
  let firstTry = true;
  let locked = false;
  let tracer = null;
  let retries = 0;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  const ui = shell(root, { title: '', main: '', coachText: '' });
  const titleEl = root.querySelector('.dr-title');
  const dotsEl = root.querySelector('.set-dots');
  const mainEl = root.querySelector('.dr-main');
  dotsEl.outerHTML = '<span class="dr-bar" role="progressbar" aria-valuemin="0"><i></i></span>';
  const bar = () => root.querySelector('.dr-bar');

  const dotsPic = (n) => (n === 0
    ? '<span class="dr-zero">0</span>'
    : `<span class="dr-dots">${'<i></i>'.repeat(n)}</span><b>${n}</b>`);

  function load() {
    tracer?.destroy();
    tracer = null;
    firstTry = true;
    locked = false;
    retries = 0;
    const q = qs[qi];
    const letter = letterOf(q.letter);
    const again = q.rep ? 'Cuba sekali lagi! ' : ''; // soalan yang pernah salah, diulang
    titleEl.textContent = `Soalan ${qi + 1} / ${qs.length}`;
    bar().setAttribute('aria-valuemax', qs.length);
    bar().setAttribute('aria-valuenow', qi);
    bar().firstElementChild.style.width = `${(qi / qs.length) * 100}%`;

    if (q.type === 'tulis') {
      mainEl.innerHTML = slateHtml(letter, STAGES[2]);
      ui.say(`${again}Lihat contoh, tulis sendiri! Kemudian tekan Siap.`);
      tracer = mountTracer(root, letter.id, STAGES[2]);
      return;
    }
    let ask;
    let tiles;
    if (q.type === 'sama') {
      ask = 'Cari huruf yang sama dengan ini:';
      tiles = q.choices.map((c) => `<button class="match-tile" data-action="pick" data-v="${c}" aria-label="Huruf ${c}">${c}</button>`);
    } else if (q.type === 'titik') {
      ask = `Berapa titik huruf ${letter.name}?`;
      tiles = q.choices.map((n) => `<button class="match-tile dr-num" data-action="pick" data-v="${n}" aria-label="${n} titik">${dotsPic(n)}</button>`);
    } else {
      ask = `Cari ${letter.name} di ${q.posName}`;
      tiles = q.choices.map((f) => `<button class="match-tile" data-action="pick" data-v="${f}" aria-label="Bentuk ${f}">${f}</button>`);
    }
    mainEl.innerHTML = `
      <div class="slate match-slate dr-q">
        <div class="match-letter" dir="rtl" lang="ar">${letter.label}</div>
        ${q.type === 'bentuk' ? `<div class="match-pos" dir="rtl" role="img" aria-label="Kedudukan: ${q.posName}">${[0, 1, 2].map((k) => `<i class="${k === q.pos ? 'is-on' : ''}"></i>`).join('')}</div>` : ''}
        <div class="match-choices${q.choices.length > 3 ? ' is-four' : ''}" ${q.type === 'titik' ? '' : 'dir="rtl" lang="ar"'}>${tiles.join('')}</div>
      </div>`;
    ui.say(again + ask);
  }

  // Soalan yang salah pada cubaan pertama diulang di hujung ujian (paling banyak MAX_REPEAT kali)
  function requeue(q) {
    if ((q.rep || 0) < MAX_REPEAT) qs.push(repeatOf(q));
  }

  async function answered(ok) {
    if (locked) return;
    locked = true;
    await ready;
    const q = qs[qi];
    await recordAnswer(q.letter, q.type, session, ok && firstTry);
    if (!ok) requeue(q);
    ui.say(q.type === 'tulis' ? 'Pandainya!' : 'Betul!', 'cheer', 'hop');
    later(() => {
      qi++;
      if (qi < qs.length) load(); else finish();
    }, 1100);
  }

  function pick(el) {
    if (locked) return;
    const q = qs[qi];
    if (String(el.dataset.v) !== String(q.answer)) {
      if (firstTry) { firstTry = false; requeue(q); ready.then(() => recordAnswer(q.letter, q.type, session, false)); }
      el.classList.remove('is-wiggle');
      void el.offsetWidth;
      el.classList.add('is-wiggle');
      sfx('tryAgain');
      ui.say('Cuba sekali lagi!', 'think', 'nudge');
      return;
    }
    el.classList.add('is-ok');
    sfx('pop');
    // jawapan salah pertama sudah direkod; betul selepas itu tidak dikira penguasaan
    if (!firstTry) {
      locked = true;
      ui.say('Betul!', 'cheer', 'hop');
      later(() => { qi++; if (qi < qs.length) load(); else finish(); }, 1100);
      return;
    }
    answered(true);
  }

  function finish() {
    tracer?.destroy();
    tracer = null;
    bar().firstElementChild.style.width = '100%';
    titleEl.textContent = review ? 'Ulang Kaji siap!' : `Ujian Set ${S.id} siap!`;
    // huruf set ini + huruf semakan daripada set terdahulu
    const shown = [...new Set([...S.letters, ...qs.filter((q) => q.review).map((q) => q.letter)])];
    const fresh = shown.filter((id) => isMastered(state.drill[id]) && !before.has(id));
    const cells = shown.map((id) => {
      const st = letterStatus(state.drill[id]);
      return `<span class="dr-cell is-${st}${fresh.includes(id) ? ' is-fresh' : ''}">${crownOf(st)}${ar(letterOf(id).label)}</span>`;
    }).join('');
    const allDone = S.letters.every((id) => isMastered(state.drill[id]));
    mainEl.innerHTML = `
      <div class="slate dr-end">
        <div class="dr-end-letters" dir="rtl">${cells}</div>
        <div class="dr-end-btns">
          <button class="btn btn--orange" data-action="again"><span>Ujian lagi</span></button>
          <button class="btn btn--dina" data-action="map"><span>Peta Mahkota</span></button>
        </div>
      </div>`;
    sfx('correct');
    if (fresh.length) ui.say(`Hebat! ${fresh.length} mahkota baharu!`, 'cheer', 'cheer');
    else if (allDone && !review) ui.say('Semua huruf set ini sudah dikuasai!', 'cheer', 'cheer');
    else ui.say('Bagus! Cuba ujian lagi untuk dapat mahkota!', 'cheer', 'hop');
  }

  load();
  const unbind = bind(root, {
    back: () => go('/latih'),
    home: () => go('/utama'),
    pick,
    erase: () => { if (!locked) tracer?.clear(); },
    done: () => {
      if (locked || !tracer) return;
      const r = checkSketch(tracer, ui, retries, later);
      if (r === false) retries++;
      // dikira betul untuk penguasaan jika diterima dalam 2 cubaan pertama (sebelum bantuan)
      if (r) { sfx('letterDone'); answered(retries <= 1); }
    },
    again: () => drillQuizAgain(),
    map: () => go('/latih'),
  });
  // Ujian lagi: muat semula skrin yang sama (sesi baharu)
  let cleanupNext = null;
  function drillQuizAgain() {
    cleanup();
    cleanupNext = drillQuiz(root, { set });
  }
  function cleanup() { unbind(); tracer?.destroy(); timers.forEach(clearTimeout); ui.stop(); }
  return () => { if (cleanupNext) cleanupNext(); else cleanup(); };
}

function withAlpha(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
