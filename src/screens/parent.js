import { button, ICON, numberWords, star } from '../ui/kit.js';
import { MODULES } from '../content/modules.js';
import { state, resetProgress, setSetting, REMINDER_OPTIONS } from '../ui/state.js';
import { go, bind } from '../ui/router.js';
import { pwa } from '../pwa/register.js';

function shuffle(a) {
  return a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
}

/** Pintu ibu bapa: pilih nombor yang ditulis dalam perkataan */
function gate(root, onPass) {
  let target = 0;
  const draw = () => {
    target = 21 + Math.floor(Math.random() * 78);
    const rev = Number(String(target).split('').reverse().join(''));
    const opts = new Set([target, rev !== target && rev >= 10 ? rev : target + 11, target + (target % 10 < 5 ? 3 : -3)]);
    root.innerHTML = `
    <section class="screen parent parent-gate">
      <header class="topbar">
        ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
        <h1 class="parent-title">Untuk ibu bapa</h1>
      </header>
      <div class="gate-box">
        <p class="gate-q">Tekan nombor <strong>${numberWords(target)}</strong></p>
        <div class="gate-opts">
          ${shuffle([...opts]).map((n) => `<button class="btn btn--plain gate-opt" data-action="answer" data-n="${n}">${n}</button>`).join('')}
        </div>
      </div>
    </section>`;
  };
  draw();
  return bind(root, {
    back: () => go('/utama'),
    answer: (el) => {
      if (Number(el.dataset.n) === target) onPass();
      else draw(); // soalan baharu, tanpa mesej kegagalan
    },
  });
}

function dashboard(root, refresh) {
  const s = state.settings;
  const rows = MODULES.map((m) => {
    const d = state.done[m.id].size;
    const t = m.items.length;
    return `<li class="pp-row">
      <span class="pp-dot" style="background:var(--${m.color})"></span>
      <span class="pp-name">${m.name}</span>
      <span class="progress" style="--c:var(--${m.color})"><span style="width:${(d / t) * 100}%"></span></span>
      <span class="pp-num">${d}/${t}</span>
    </li>`;
  }).join('');

  root.innerHTML = `
  <section class="screen parent parent-dash">
    <header class="topbar">
      ${button({ label: 'Kembali', icon: ICON.back, variant: 'plain', action: 'back', round: true })}
      <h1 class="parent-title">Untuk ibu bapa</h1>
    </header>
    <div class="dash-scroll">
      <section class="panel">
        <h2>Kemajuan</h2>
        <p class="panel-stat">${star('inline-star')} ${state.stars} bintang dikumpul</p>
        <ul class="pp-list">${rows}</ul>
      </section>
      <section class="panel">
        <h2>Tetapan</h2>
        <label class="switch-row"><span>Bunyi</span><input type="checkbox" data-set="sound" ${s.sound ? 'checked' : ''}><i></i></label>
        <label class="switch-row"><span>Muzik</span><input type="checkbox" data-set="music" ${s.music ? 'checked' : ''}><i></i></label>
        <label class="select-row"><span>Peringatan masa rehat</span>
          <select data-set="reminderMin">
            ${REMINDER_OPTIONS.map((v) => `<option value="${v}" ${s.reminderMin === v ? 'selected' : ''}>${v ? `Selepas ${v} minit` : 'Tiada'}</option>`).join('')}
          </select>
        </label>
      </section>
      <section class="panel">
        <h2>Panduan</h2>
        <ul class="guide-list">
          <li>Biarkan anak menyurih dengan jari atau stylus, bermula di titik hijau.</li>
          <li>Tiada markah dan tiada masa. Setiap aktiviti yang siap memberi satu bintang.</li>
          <li>Galakkan anak mencuba semula. Pujian lebih berkesan daripada pembetulan.</li>
          <li>Aplikasi ini tidak mengumpul sebarang maklumat peribadi. Kemajuan disimpan pada peranti ini sahaja.</li>
          <li><strong>Pasang di skrin utama:</strong> Android (Chrome) → menu ⋮ → <em>Tambah ke skrin utama</em>.
            iPhone/iPad (Safari) → butang Kongsi → <em>Tambah ke Skrin Utama</em>.</li>
        </ul>
      </section>
      <section class="panel">
        <h2>Aplikasi</h2>
        <p class="panel-stat">${pwa.offlineReady ? '✓ Sedia digunakan tanpa internet' : 'Buka sekali dengan internet untuk mod tanpa internet.'}</p>
        ${pwa.waiting ? `<p>Versi baharu tersedia.</p>${button({ label: 'Kemas kini sekarang', variant: 'hana', action: 'update' })}` : ''}
      </section>
      <section class="panel panel-danger">
        <h2>Padam kemajuan</h2>
        <p>Semua bintang, pelekat dan tanda siap akan dipadam pada peranti ini.</p>
        ${button({ label: 'Padam kemajuan', variant: 'yaya', action: 'reset' })}
      </section>
    </div>
  </section>`;

  const onChange = (e) => {
    const k = e.target.dataset.set;
    if (!k) return;
    setSetting(k, e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value));
  };
  root.addEventListener('change', onChange);
  const unbind = bind(root, {
    back: () => go('/utama'),
    update: () => pwa.applyUpdate(),
    reset: () => {
      if (confirm('Padam semua kemajuan? Tindakan ini tidak boleh dibatalkan.')) {
        resetProgress().then(refresh);
      }
    },
  });
  return () => { unbind(); root.removeEventListener('change', onChange); };
}

/** Kawasan ibu bapa */
export function parent(root) {
  let off = null;
  const show = () => { off?.(); off = dashboard(root, show); state.parentUnlocked = true; };
  if (state.parentUnlocked) show();
  else off = gate(root, show);
  return () => { off?.(); state.parentUnlocked = false; };
}
