/**
 * Pengurus reaksi: peristiwa enjin → karakter, pose, animasi & frasa.
 * Tiada markah dan tiada perkataan menghukum — hanya galakan.
 */
import { CHARACTERS } from './meta.js';

export const PRAISE = ['Bagus!', 'Hebat!', 'Wah, pandainya!', 'Syabas!', 'Cantiknya!'];
export const ENCOURAGE = ['Hampir berjaya!', 'Hebat, cuba lagi!', 'Ikut garisan ya!'];

export const REACTIONS = {
  start: { pose: 'idle', anim: 'bob', text: ['Mula di titik hijau!'] },
  badStart: { pose: 'point', anim: 'nudge', text: ['Mula di titik hijau!'] },
  off: { pose: 'think', anim: 'nudge', text: ['Ikut garisan ya!'] },
  strokeDone: { pose: 'cheer', anim: 'hop', text: ['Bagus! Teruskan!', 'Hebat! Lagi satu!', 'Pandainya!'] },
  stepDone: { pose: 'cheer', anim: 'hop', text: ['Bagus! Seterusnya!', 'Hebat! Lagi!', 'Pandainya!'] },
  retry: { pose: 'wave', anim: 'nudge', text: ENCOURAGE },
  demo: { pose: 'point', anim: 'bob', text: ['Tengok cara {name} ya!'] },
  complete: { pose: 'cheer', anim: 'cheer', text: ['Siap!'] },
  success: { pose: 'cheer', anim: 'cheer', text: PRAISE },
};

/**
 * @param {string} event
 * @param {{host: string, rng?: () => number}} ctx
 * @returns {{id, pose, anim, text} | null}
 */
export function react(event, { host, rng = Math.random } = {}) {
  const r = REACTIONS[event];
  if (!r) return null;
  const line = r.text[Math.floor(rng() * r.text.length)];
  return { id: host, pose: r.pose, anim: r.anim, text: line.replace('{name}', CHARACTERS[host]?.name || '') };
}
