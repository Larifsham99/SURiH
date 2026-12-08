// Tetingkap "Kemajuan anak" untuk ibu bapa — dibuka dari butang 📊 di menu utama.
// Hanya membaca `state` (tiada data baharu disimpan).
import { star } from './kit.js';
import { CATEGORIES, getModule, getItem } from '../content/modules.js';
import { MISSIONS } from '../content/missions.js';
import { state } from './state.js';
import { weakLetters, letterOf } from '../content/drill.js';

export const CHART_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M5 20v-8M12 20V5M19 20v-9"/></svg>';

function rows() {
  return CATEGORIES.flatMap((c) => c.modules.map((id) => {
    const m = getModule(id);
    if (!m) return '';
    const d = state.done[id]?.size || 0;
    const t = m.items.length;
    return `<li class="kd-row">
      <span>${c.labels?.[id] || m.name}</span>
      <span class="kd-bar"><i style="width:${(d / t) * 100}%;background:var(--${m.color})"></i></span>
      <span class="kd-num">${d}/${t}</span>
    </li>`;
  })).join('');
}

function lastText() {
  const l = state.last;
  const m = l && getModule(l.m);
  const it = m && getItem(m, l.i);
  if (!it) return '–';
  const lbl = it.kind === 'arabic' ? `<span class="glyph-ar">${it.label}</span>` : it.label;
  return `${m.name} · ${lbl}`;
}

function html() {
  const misiDone = MISSIONS.filter((ms) => (state.missions[ms.id] || 0) >= ms.steps.length).length;
  return `
  <div class="kd-sheet" role="dialog" aria-modal="true" aria-labelledby="kd-title">
    <header class="kd-head">
      <h2 id="kd-title">Kemajuan anak</h2>
      <span class="kd-tag">ibu bapa</span>
      <button class="kd-x" data-kd="close" aria-label="Tutup">✕</button>
    </header>
    <div class="kd-stats">
      <div class="kd-stat">${star('inline-star')} Bintang<b>${state.stars}</b></div>
      <div class="kd-stat kd-stat--p"><span class="sticker-mini" aria-hidden="true"></span> Pelekat<b>${state.stickers.size}</b></div>
    </div>
    <h3>Aktiviti siap</h3>
    <ul class="kd-list">${rows()}</ul>
    <h3>Lain-lain</h3>
    <dl class="kd-more">
      <div><dt>Misi Karakter</dt><dd>${misiDone} / ${MISSIONS.length} siap</dd></div>
      <div><dt>Uji Kemahiran ABC</dt><dd>${state.skill.abc?.size || 0} huruf lulus</dd></div>
      <div><dt>Terakhir dibuat</dt><dd>${lastText()}</dd></div>
      <div><dt>Huruf Arab yang perlu dibantu</dt><dd>${weakText()}</dd></div>
    </dl>
    <button class="btn btn--hana kd-go" data-kd="parent"><span>Tetapan ibu bapa ›</span></button>
  </div>`;
}

/** Huruf lemah Latih & Uji (kerap salah / mahkota pudar), paling perlu dibantu dahulu */
function weakText() {
  const ids = weakLetters(state.drill).slice(0, 5);
  if (!ids.length) return 'Tiada';
  return ids.map((id) => { const l = letterOf(id); return `<span class="glyph-ar" dir="rtl" lang="ar">${l.label}</span> ${l.name}`; }).join(', ');
}

/** Buka tetingkap. onParent dipanggil bila "Tetapan ibu bapa" ditekan. Pulangkan fungsi tutup. */
export function openProgress(host, { onParent } = {}) {
  const ov = document.createElement('div');
  ov.className = 'kd-ov';
  ov.innerHTML = html();
  host.append(ov);
  const prevFocus = document.activeElement;
  ov.querySelector('.kd-x').focus({ preventScroll: true });

  const close = () => {
    if (!ov.isConnected) return;
    document.removeEventListener('keydown', onKey);
    ov.remove();
    prevFocus?.focus?.({ preventScroll: true });
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  ov.addEventListener('click', (e) => {
    const act = e.target.closest('[data-kd]')?.dataset.kd;
    if (e.target === ov || act === 'close') close();
    else if (act === 'parent') { close(); onParent?.(); }
  });
  return close;
}
