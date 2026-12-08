/**
 * SFX antara muka global (satu tempat, tanpa ubah skrin):
 *   - tekan butang / kad / tab / ikon navigasi
 *   - suis hidup/mati & pilihan (tetapan ibu bapa)
 *   - tukar halaman (swoosh)
 * Jika skrin sudah memainkan bunyinya sendiri untuk tekanan yang sama,
 * bunyi generik dilangkau (tiada bunyi berganda).
 */
import { sfx, sfxRecently } from './sfx.js';

const NAV = new Set(['back', 'home', 'menu']);
// Butang yang memainkan sebutan (VO): tiada SFX supaya tidak bertindih dengan suara
const SKIP = new Set(['sound']);
const CARD = '.tile, .hub-card, .module-card, .mission-card, .sticker-slot, .sticker';

function kind(el) {
  if (NAV.has(el.dataset.action)) return 'nav';
  if (el.getAttribute('role') === 'tab') return 'tab';
  if (el.matches(CARD)) return 'select';
  return 'tap';
}

export function installUiSfx() {
  // Fasa gelembung: pengendali skrin berjalan dahulu, jadi bunyi khas skrin diutamakan
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('button, a[href], [data-action], [role="button"], [role="tab"]');
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    if (SKIP.has(el.dataset.action) || sfxRecently(80)) return;
    sfx(kind(el));
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches?.('input[type="checkbox"]')) sfx(t.checked ? 'toggleOn' : 'toggleOff');
    else if (t.matches?.('select')) sfx('tap');
  });

  // Selepas skrin baharu dipapar: jika skrin itu sudah berbunyi (cth. tahniah), swoosh diam sendiri
  window.addEventListener('hashchange', () => setTimeout(() => sfx('swoosh'), 0));
}
