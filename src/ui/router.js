/**
 * Router hash ringkas. Laluan:
 *   #/               splash
 *   #/utama          halaman utama + pilihan modul
 *   #/modul/:id      pilihan aktiviti
 *   #/surih/:m/:i    ruang menyurih
 *   #/tahniah/:m/:i  kejayaan
 *   #/ibubapa        pintu ibu bapa → papan
 *   #/pelekat        koleksi pelekat
 */
const routes = [];
let cleanup = null;

export function route(pattern, screen) {
  const keys = [];
  const re = new RegExp(
    '^' + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '$'
  );
  routes.push({ re, keys, screen });
}

export function go(path, { replace = false } = {}) {
  const hash = '#' + path;
  if (replace) location.replace(hash);
  else location.hash = hash;
}

function resolve() {
  const path = location.hash.slice(1) || '/';
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      if (typeof cleanup === 'function') cleanup();
      const root = document.getElementById('app');
      cleanup = r.screen(root, params) || null;
      return;
    }
  }
  go('/utama', { replace: true });
}

export function start() {
  window.addEventListener('hashchange', resolve);
  resolve();
}

/** Ikat semua [data-action] dalam root kepada pengendali */
export function bind(root, handlers) {
  const onClick = (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !root.contains(el)) return;
    const fn = handlers[el.dataset.action];
    if (fn) fn(el, e);
  };
  root.addEventListener('click', onClick);
  return () => root.removeEventListener('click', onClick);
}
