/**
 * Peringatan masa rehat (tetapan ibu bapa: 10/15/20/30 minit atau Tiada).
 * Hanya masa aplikasi kelihatan dikira. Peringatan dipaparkan dengan lembut
 * pada pertukaran skrin seterusnya — tidak di tengah surihan — dan tidak mengunci aplikasi.
 */
import { sfx } from '../audio/sfx.js';
import { render } from '../characters/index.js';
import { button } from './kit.js';
import { state } from './state.js';

/** Teras tulen (jam & tetapan disuntik untuk ujian) */
export function createReminder({ now = () => Date.now(), minutes }) {
  let active = 0;          // ms kelihatan terkumpul sejak "Baik" terakhir
  let since = now();       // null semasa tersembunyi
  const elapsed = () => active + (since == null ? 0 : now() - since);
  return {
    due() {
      const m = minutes();
      return m > 0 && elapsed() >= m * 60_000;
    },
    setVisible(v) {
      if (!v && since != null) { active += now() - since; since = null; }
      else if (v && since == null) since = now();
    },
    ack() { active = 0; since = since == null ? null : now(); },
  };
}

/** Pasang dalam aplikasi: semak pada setiap pertukaran skrin */
export function installReminder() {
  const r = createReminder({ minutes: () => state.settings.reminderMin });
  document.addEventListener('visibilitychange', () => r.setVisible(document.visibilityState === 'visible'));
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#/ibubapa') || document.querySelector('.rest-overlay')) return;
    if (r.due()) show(() => r.ack());
  });
}

function show(onOk) {
  const el = document.createElement('div');
  el.className = 'rest-overlay';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Masa rehat');
  el.innerHTML = `
    <div class="rest-card">
      <div class="rest-cast">${render('hana', 'wave')}${render('mimi', 'sleep')}</div>
      <p class="rest-title">Masa rehat!</p>
      <p class="rest-text">Jom rehatkan mata dan tangan sekejap.</p>
      ${button({ label: 'Baik!', variant: 'sun', action: 'rest-ok' })}
    </div>`;
  document.body.append(el);
  sfx('open');
  el.querySelector('[data-action="rest-ok"]').addEventListener('click', () => { sfx('close'); el.remove(); onOk(); }, { once: true });
}
