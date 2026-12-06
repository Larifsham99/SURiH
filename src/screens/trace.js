import { button, ICON, glyph } from '../ui/kit.js';
import { render } from '../characters/index.js';
import { getModule, getItem, PATHS } from '../content/modules.js';
import { go, bind } from '../ui/router.js';

const KIND_WORD = { latin: 'huruf', arabic: 'huruf', number: 'nombor' };

function instruction(mod, item) {
  if (item.kind === 'set') return `Cabaran ${item.label}`;
  if (mod.id === 'garisan') return `Surih garisan ${item.label.toLowerCase()}`;
  if (mod.id === 'bentuk') return `Surih ${item.label.toLowerCase()}`;
  return `Surih ${KIND_WORD[item.kind]} ${item.name || item.label}`;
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

/** Skrin 5: Ruang menyurih */
export function trace(root, { m, i }) {
  const mod = getModule(m);
  const item = getItem(mod, i);
  if (!item) return go('/utama', { replace: true });
  const hasAudio = mod.id === 'abc'; // hanya audio ABC tersedia setakat ini

  root.innerHTML = `
  <section class="screen trace" style="--c:var(--${mod.color});--c-deep:var(--${mod.color}-deep)">
    <div class="trace-side trace-side--start">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
    </div>

    <div class="trace-main">
      <p class="trace-instr">${ICON.finger}<span>${instruction(mod, item)}</span></p>
      <div class="slate" id="slate">
        ${guidePreview(item)}
        ${import.meta.env.DEV ? '<span class="dev-tag">Pratonton — enjin menyurih: Fasa 3</span>' : ''}
      </div>
    </div>

    <div class="trace-side trace-side--end">
      <div class="trace-tools">
        ${button({ label: 'Ulang semula', icon: ICON.redo, variant: 'sun', action: 'redo', round: true })}
        ${hasAudio ? button({ label: 'Dengar', icon: ICON.sound, variant: 'mimi', action: 'sound', round: true }) : ''}
      </div>
      ${item.kind === 'number' ? apples(item.count) : ''}
      <div class="coach">
        <p class="bubble coach-bubble">Mula di titik hijau!</p>
        <div class="coach-char">${render(mod.host, 'idle')}</div>
      </div>
      ${import.meta.env.DEV ? button({ label: 'Selesai (demo)', variant: 'plain', action: 'demoDone' }).replace('btn ', 'btn dev-btn ') : ''}
    </div>
  </section>`;

  return bind(root, {
    back: () => go(`/modul/${m}`),
    redo: () => {},       // Fasa 3: kosongkan dakwat
    sound: () => {},      // Fasa 4: mainkan sebutan
    demoDone: () => go(`/tahniah/${m}/${i}`),
  });
}
