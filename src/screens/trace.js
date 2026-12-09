import { button, ICON, glyph } from '../ui/kit.js';
import { render, react } from '../characters/index.js';
import { getModule, getItem, PATHS } from '../content/modules.js';
import { getGlyph } from '../content/glyphs/index.js';
import { createTracer } from '../tracing/tracer.js';
import { go, bind } from '../ui/router.js';
import { audio, clipKey } from '../audio/index.js';
import { sfx } from '../audio/sfx.js';
import { buildChallenge } from '../content/challenge.js';
import { state, setLast } from '../ui/state.js';

const KIND_WORD = { latin: 'huruf', arabic: 'huruf', number: 'nombor' };

function instruction(mod, item) {
  if (item.kind === 'set') return `Cabaran ${item.label}`;
  if (mod.id === 'garisan') return `Surih garisan ${item.label.toLowerCase()}`;
  if (mod.id === 'bentuk') return `Surih ${item.label.toLowerCase()}`;
  return `Surih ${mod.id === 'sambung' ? 'sambungan' : KIND_WORD[item.kind]} ${item.name || item.label}`;
}

/** Pratonton panduan statik. Fasa 3 menggantikan ini dengan enjin Canvas. */
function guidePreview(item) {
  if (item.kind === 'path') {
    const d = PATHS[item.id];
    const [, x, y] = d.match(/M\s*([\d.]+)[\s,]+([\d.]+)/);
    return `
    <svg class="guide" viewBox="-5 -5 110 110" aria-hidden="true">
      <path d="${d}" class="guide-track"/>
      <path d="${d}" class="guide-dash"/>
      <circle cx="${x}" cy="${y}" r="7" class="guide-start"/>
      <text x="${x}" y="${+y + 0.5}" class="guide-start-num">1</text>
    </svg>`;
  }
  if (item.kind === 'set') return `<div class="guide guide-set">${glyph({ kind: 'path', id: 'bintang' }, { dashed: true })}</div>`;
  const ar = item.kind === 'arabic';
  return `
    <svg class="guide ${ar ? 'guide-ar' : ''}" viewBox="0 0 100 100" aria-hidden="true">
      <text x="50" y="${ar ? 62 : 80}" class="guide-letter guide-track">${item.label}</text>
      <text x="50" y="${ar ? 62 : 80}" class="guide-letter guide-dash">${item.label}</text>
    </svg>`;
}

function apples(n) {
  if (n === 0) return `<div class="count-card" aria-label="kosong"><span class="count-empty"></span></div>`;
  const apple = '<svg viewBox="0 0 24 24" class="apple" aria-hidden="true"><path d="M12 7c-2-2-7-1.5-7 4.5S8.5 21 12 20c3.5 1 7-2.5 7-8.5S14 5 12 7Z" fill="#e8344e"/><path d="M12 7c0-2 1-3.5 3-4" stroke="#7a4b2a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M13 5c2-1.5 4-1 5 0-1.5 1.5-3.5 1.5-5 0Z" fill="#4fae45"/></svg>';
  return `<div class="count-card" aria-label="${n} biji epal">${apple.repeat(n)}</div>`;
}

/** Uji Kemahiran: tahap yang ada (bertahap, bantuan makin kurang) */
export const SKILL_LEVELS = [
  { name: 'Surih', verb: 'Surih' },                       // 1: dengan garis panduan
  { name: 'Tiru', verb: 'Tiru', blank: true, tol: 13 },   // 2: lihat contoh, tulis di kotak kosong
];

/** Kad contoh huruf untuk tahap Tiru */
function modelCard(item) {
  return `<div class="model-card" aria-label="Contoh: ${item.name || item.label}">
    <span class="model-tag">Contoh</span>${glyph(item)}</div>`;
}

/** Skrin 5: Ruang menyurih (juga Uji Kemahiran: lvl = '1' | '2') */
export function trace(root, { m, i, id, lvl }) {
  // Dalam misi: laluan bermula /misi/:id (kembali & tahniah ikut misi)
  const base = id ? `/misi/${id}` : '';
  const mod = getModule(m);
  const item = getItem(mod, i);
  if (!item) return go('/utama', { replace: true });
  const level = lvl ? Number(lvl) : 0;
  const L = SKILL_LEVELS[level - 1];
  if (lvl && (!L || item.kind === 'set')) return go(`/modul/${m}`, { replace: true });
  if (!id && !level) setLast(m, i);
  const soundKey = clipKey(m, item);
  const hasAudio = !level && audio.has(soundKey); // butang hanya jika rakaman wujud (Uji: tiada audio — VO ditangguh)
  // Cabaran: 5 surihan berturut-turut; modul lain: satu surihan
  const steps = item.kind === 'set'
    ? buildChallenge(i, state.done)
    : [{ module: m, id: i }];
  let step = 0;
  const stepGlyph = (k) => getGlyph(steps[k].module, steps[k].id);
  const stepInstr = (k) => {
    const sm = getModule(steps[k].module);
    return instruction(sm, getItem(sm, steps[k].id));
  };
  const glyph = stepGlyph(0);
  const isSet = steps.length > 1;
  const levelDots = () => SKILL_LEVELS.map((_, k) => `<i class="${k < level - 1 ? 'is-done' : k === level - 1 ? 'is-now' : ''}"></i>`).join('');
  const title = level ? `Tahap ${level}: ${L.verb} ${KIND_WORD[item.kind]} ${item.name || item.label}` : null;
  const dots = () => steps.map((_, k) => `<i class="${k < step ? 'is-done' : k === step ? 'is-now' : ''}"></i>`).join('');

  root.innerHTML = `
  <section class="screen trace" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep)">
    <div class="trace-side trace-side--start">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      ${button({ label: 'Menu utama', icon: ICON.home, variant: 'plain', action: 'home', round: true })}
    </div>

    <div class="trace-main">
      <p class="trace-instr">${ICON.finger}<span>${title || (isSet ? stepInstr(0) : instruction(mod, item))}</span>${isSet ? `<span class="set-dots" role="img" aria-label="Cabaran ${item.label}: ${steps.length} surihan">${dots()}</span>` : ''}${level ? `<span class="set-dots" role="img" aria-label="Tahap ${level} daripada ${SKILL_LEVELS.length}">${levelDots()}</span>` : ''}</p>
      ${L?.blank ? `<div class="copy-row">${modelCard(item)}` : ''}
      <div class="slate ${L?.blank ? 'slate--copy' : ''}" id="slate">
        ${glyph ? '' : guidePreview(item)}
        ${!glyph && import.meta.env.DEV ? '<span class="dev-tag">Pratonton — data laluan: Fasa 4</span>' : ''}
      </div>
      ${L?.blank ? '</div>' : ''}
    </div>

    <div class="trace-side trace-side--end">
      <div class="trace-tools">
        ${button({ label: 'Cuba sekali lagi', icon: ICON.redo, variant: 'sun', action: 'redo', round: true })}
        ${hasAudio ? button({ label: 'Dengar', icon: ICON.sound, variant: 'mimi', action: 'sound', round: true }) : ''}
      </div>
      ${item.kind === 'number' ? apples(item.count) : ''}
      <div class="coach">
        <p class="bubble coach-bubble">${L?.blank ? 'Lihat contoh, tulis sendiri!' : 'Mula di titik hijau!'}</p>
        <div class="coach-char">${render(mod.host, 'idle')}</div>
      </div>
      ${!glyph && import.meta.env.DEV ? button({ label: 'Selesai (demo)', variant: 'plain', action: 'demoDone' }).replace('btn ', 'btn dev-btn ') : ''}
    </div>
  </section>`;

  // --- Enjin menyurih + maklum balas karakter ---
  const bubble = root.querySelector('.coach-bubble');
  const coach = root.querySelector('.coach-char');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const say = (text) => {
    bubble.textContent = text;
    bubble.classList.remove('is-pop');
    void bubble.offsetWidth;
    bubble.classList.add('is-pop');
  };
  // Reaksi karakter: pose sementara, kemudian kembali ke idle
  let poseT = 0;
  let curPose = 'idle';
  const setPose = (pose, anim) => {
    if (pose === curPose && pose === 'idle') return;
    coach.innerHTML = render(mod.host, pose, { anim });
    curPose = pose;
  };
  const show = (event) => {
    const r = react(event, { host: mod.host });
    say(r.text);
    setPose(r.pose, r.anim);
    clearTimeout(poseT);
    if (r.pose !== 'idle') poseT = setTimeout(() => setPose('idle', 'bob'), 1400);
  };

  let tracer = null;
  let badStarts = 0;
  let inking = false; // jari sedang menulis dakwat (untuk bunyi krayon)
  const cs = getComputedStyle(root.querySelector('.trace'));
  const main = cs.getPropertyValue('--c').trim();
  const deep = cs.getPropertyValue('--c-deep').trim();

  function nextStep() {
    tracer.destroy();
    step++;
    badStarts = 0;
    root.querySelector('.trace-instr span').textContent = stepInstr(step);
    root.querySelector('.set-dots').innerHTML = dots();
    show('start');
    mount(stepGlyph(step));
  }

  function mount(g) {
    if (import.meta.env.DEV) root.querySelector('#slate').dataset.glyph = `${steps[step].module}/${steps[step].id}`; // untuk ujian e2e
    tracer = createTracer(root.querySelector('#slate'), g, {
      colors: { main, deep, soft: withAlpha(main, 0.15), ink: withAlpha(main, 0.45) },
      ...(L?.blank ? { blank: true, tolerance: L.tol } : steps[step].module === 'garisan' ? { tolerance: 15, completeRatio: 0.65 } : {}), // Garisan: lebih longgar
      // Tulisan Arab: tidak wajib ikut titik mula, arah atau urutan strok (arahan pemilik)
      ...(!L?.blank && ['hijaiyah', 'sambung'].includes(steps[step].module) ? { free: true } : {}),
      // Sambung Peringkat 2: kawasan terima lebih rapat dengan jalur supaya surihan kemas (arahan pemilik 2026-12-09)
      ...(!L?.blank && steps[step].module === 'sambung' && getItem(getModule('sambung'), steps[step].id)?.level === 2 ? { tolerance: 5 } : {}),
      onEvent(type, d) {
        if (type === 'badStart') {
          badStarts++;
          if (badStarts >= 3) { badStarts = 0; show('demo'); tracer.demo(); } else show('badStart');
        } else if (type === 'strokeStart') {
          badStarts = 0;
          inking = true;
        } else if (type === 'off') {
          show('off');
        } else if (type === 'strokeDone' && d.index < d.count - 1) {
          inking = false;
          sfx('strokeOk');
          show('strokeDone');
        } else if (type === 'retry') {
          inking = false;
          sfx('tryAgain');
          if (d.retries >= 2) { show('demo'); tracer.demo(); } else show('retry');
        } else if (type === 'complete') {
          inking = false;
          sfx('letterDone');
          if (step < steps.length - 1) {
            show('stepDone');
            root.querySelector('.set-dots').innerHTML = steps.map((_, k) => `<i class="${k <= step ? 'is-done' : ''}"></i>`).join('');
            later(nextStep, 900);
          } else if (level && level < SKILL_LEVELS.length) {
            show('stepDone');
            later(() => go(`/uji/${m}/${i}/${level + 1}`, { replace: true }), 900);
          } else if (level) {
            show('complete');
            later(() => go(`/uji/${m}/${i}/tahniah`, { replace: true }), 900);
          } else {
            show('complete');
            later(() => go(`${base}/tahniah/${m}/${i}`, { replace: true }), 900);
          }
        }
      },
    });
  }
  if (glyph) mount(glyph);

  // Jeda animasi karakter semasa jari menyurih (lebih lancar pada peranti murah)
  const section = root.querySelector('.trace');
  const slate = root.querySelector('#slate');
  const busyOn = () => section.classList.add('is-tracing');
  const busyOff = () => section.classList.remove('is-tracing');
  slate.addEventListener('pointerdown', busyOn);
  window.addEventListener('pointerup', busyOff);
  window.addEventListener('pointercancel', busyOff);

  // Bunyi krayon halus semasa dakwat ditulis (dihadkan; berhenti bila jari diangkat)
  let lx = 0, ly = 0;
  const inkOff = () => { inking = false; };
  slate.addEventListener('pointermove', (e) => {
    if (!inking) return;
    if (Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly) < 6) return;
    lx = e.clientX; ly = e.clientY;
    sfx('scribble');
  }, { passive: true });
  window.addEventListener('pointerup', inkOff);
  window.addEventListener('pointercancel', inkOff);

  const unbind = bind(root, {
    back: () => go(id ? base : `/modul/${m}`),
    home: () => go('/utama'),
    redo: () => { tracer?.reset(); show('start'); },
    sound: () => audio.play(soundKey),
    demoDone: () => go(`${base}/tahniah/${m}/${i}`, { replace: true }),
  });
  return () => {
    unbind();
    audio.stop();
    window.removeEventListener('pointerup', busyOff);
    window.removeEventListener('pointercancel', busyOff);
    window.removeEventListener('pointerup', inkOff);
    window.removeEventListener('pointercancel', inkOff);
    tracer?.destroy();
    timers.forEach(clearTimeout);
    clearTimeout(poseT);
  };
}

function withAlpha(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
