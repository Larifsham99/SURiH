/**
 * Kesan bunyi comel (dijana dengan Web Audio — tiada fail, tiada suara).
 * Hormati tetapan "Bunyi" ibu bapa. Senyap jika pelayar tidak menyokong.
 */
import { state } from '../ui/state.js';

let ctx = null;
function ac() {
  if (!state.settings.sound) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx ||= new AC();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Satu nada: frekuensi mula → akhir, bentuk gelombang, isipadu & tempoh (saat). */
function tone(c, { f0, f1 = f0, type = 'sine', vol = 0.12, dur = 0.15, at = 0, vib = 0 }) {
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  if (vib) { // getar comel
    const l = c.createOscillator(), lg = c.createGain();
    l.frequency.value = 18; lg.gain.value = vib;
    l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

const SOUNDS = {
  // tekan kad: "pop" naik
  pop: (c) => { tone(c, { f0: 520, f1: 1180, dur: 0.11, vol: 0.14 }); tone(c, { f0: 1400, f1: 1600, dur: 0.07, vol: 0.05, at: 0.06, type: 'triangle' }); },
  // tekan watak: "boing" melantun
  boing: (c) => tone(c, { f0: 260, f1: 720, dur: 0.28, vol: 0.12, type: 'triangle', vib: 40 }),
  // tekan Mimi: "miau" kecil
  meow: (c) => { tone(c, { f0: 700, f1: 1050, dur: 0.12, vol: 0.09, type: 'triangle' }); tone(c, { f0: 1050, f1: 560, dur: 0.24, vol: 0.09, type: 'triangle', at: 0.11, vib: 12 }); },
  // buka halaman utama: loceng berkilau (do-mi-so)
  chime: (c) => [784, 988, 1175, 1568].forEach((f, i) => tone(c, { f0: f, dur: 0.32, vol: 0.07, at: i * 0.08 })),
  // fokus kad bertukar semasa skrol: "plip" sangat lembut
  plip: (c) => tone(c, { f0: 1300, f1: 1700, dur: 0.06, vol: 0.035 }),
};

/** Mainkan kesan bunyi ikut nama: pop | boing | meow | chime | plip */
export function sfx(name) {
  const c = ac();
  if (!c || !SOUNDS[name]) return;
  try { SOUNDS[name](c); } catch { /* senyap jika gagal */ }
}
