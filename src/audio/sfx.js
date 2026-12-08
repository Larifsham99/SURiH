/**
 * Kesan bunyi comel (SFX) — dijana dengan Web Audio: tiada fail, tiada suara,
 * tiada lesen, 0 KB muat turun, berfungsi offline.
 *
 * Saluran ini BERASINGAN daripada audio sebutan (player.js / elemen <audio>):
 * SFX → bus master sendiri (gain + compressor) → pembesar suara.
 *
 * - Hormati tetapan "Bunyi" ibu bapa (state.settings.sound).
 * - Variasi kecil (pic & isipadu) setiap kali main → tidak terasa mekanikal.
 * - Anti-tindih: had ulangan setiap bunyi + keutamaan (bunyi kecil diam
 *   semasa bunyi kejayaan besar bermula).
 * - Senyap jika pelayar tidak menyokong.
 */
import { state } from '../ui/state.js';

const MASTER_VOL = 0.8; // isipadu keseluruhan SFX (0–1)

let ctx = null;
let bus = null;
let noiseBuf = null;

function ac() {
  if (!state.settings.sound) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    // iOS 17+: bunyi tetap keluar walaupun suis senyap (ring/silent) hidup
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* abai */ }
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); // elak bunyi pecah bila bertindih
    comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.15;
    bus = ctx.createGain();
    bus.gain.value = MASTER_VOL;
    bus.connect(comp).connect(ctx.destination);
  }
  // iOS: keadaan boleh jadi 'suspended' atau 'interrupted' (selepas ke latar belakang)
  if (ctx.state !== 'running') ctx.resume?.()?.catch?.(() => {});
  return ctx;
}

/**
 * iPhone/iPad hanya membenarkan audio dihidupkan dalam sentuhan pengguna.
 * Pada setiap sentuhan, hidupkan semula enjin & mainkan bunyi kosong (tidak kedengaran)
 * sehingga enjin benar-benar berjalan.
 */
function unlock() {
  const c = ac();
  if (!c) return;
  try {
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination);
    src.start(0);
  } catch { /* abai */ }
}
if (typeof document !== 'undefined') {
  ['touchend', 'pointerup', 'click', 'keydown'].forEach((ev) =>
    document.addEventListener(ev, () => { if (!ctx || ctx.state !== 'running') unlock(); }, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && ctx && ctx.state !== 'running') ctx.resume?.()?.catch?.(() => {});
  });
}

/** Hingar putih 1 s (dikongsi) untuk swoosh & krayon. */
function noise(c) {
  if (noiseBuf) return noiseBuf;
  noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

const rnd = (a, b) => a + Math.random() * (b - a);

/** Satu nada: frekuensi mula → akhir, bentuk gelombang, isipadu & tempoh (saat). */
function tone(S, { f0, f1 = f0, type = 'sine', vol = 0.12, dur = 0.15, at = 0, vib = 0 }) {
  const { c, j, v } = S;
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0 * j, t);
  o.frequency.exponentialRampToValueAtTime(f1 * j, t + dur);
  if (vib) { // getar comel
    const l = c.createOscillator(), lg = c.createGain();
    l.frequency.value = 18; lg.gain.value = vib;
    l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol * v, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t); o.stop(t + dur + 0.02);
}

/** Desir hingar ditapis: frekuensi tapis mula → akhir (swoosh, krayon). */
function hiss(S, { f0, f1 = f0, q = 1, vol = 0.05, dur = 0.2, at = 0, type = 'bandpass' }) {
  const { c, j, v } = S;
  const t = c.currentTime + at;
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const bf = c.createBiquadFilter();
  bf.type = type; bf.Q.value = q;
  bf.frequency.setValueAtTime(f0 * j, t);
  bf.frequency.exponentialRampToValueAtTime(f1 * j, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol * v, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bf).connect(g).connect(bus);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
}

const arp = (S, notes, step, o = {}) => notes.forEach((f, i) => tone(S, { f0: f, at: (o.at || 0) + i * step, ...o }));

/**
 * Katalog bunyi. p = keutamaan (0 halus, 1 antara muka, 2 maklum balas, 3 kejayaan),
 * len = tempoh kasar (s), gap = had ulangan (ms), jit = julat variasi pic.
 */
const SOUNDS = {
  // ── Antara muka ──────────────────────────────────────────────
  // tekan butang: "pop" buih lembut
  tap: { p: 1, len: 0.1, play: (S) => { tone(S, { f0: 560, f1: 900, dur: 0.07, vol: 0.1 }); tone(S, { f0: 1250, dur: 0.04, vol: 0.025, at: 0.025, type: 'triangle' }); } },
  // ikon navigasi (kembali / utama / menu): klik konsisten (variasi sangat kecil)
  nav: { p: 1, len: 0.08, jit: 0.01, play: (S) => { tone(S, { f0: 880, f1: 700, dur: 0.05, vol: 0.08, type: 'triangle' }); tone(S, { f0: 1320, dur: 0.03, vol: 0.03, at: 0.01 }); } },
  // tab / pilih kumpulan: tik ringan
  tab: { p: 1, len: 0.06, play: (S) => tone(S, { f0: 1000, f1: 1250, dur: 0.05, vol: 0.06 }) },
  // pilih kad huruf / aktiviti: pop lembut + kilau kecil
  select: { p: 1, len: 0.12, play: (S) => { tone(S, { f0: 420, f1: 980, dur: 0.09, vol: 0.11 }); tone(S, { f0: 1600, f1: 1800, dur: 0.05, vol: 0.03, at: 0.05, type: 'triangle' }); } },
  // tukar halaman: swoosh pendek
  swoosh: { p: 1, len: 0.22, gap: 150, play: (S) => hiss(S, { f0: 500, f1: 2600, q: 0.9, vol: 0.06, dur: 0.2, at: 0.05 }) },
  // buka dialog / menu: pop-up naik
  open: { p: 1, len: 0.18, play: (S) => { tone(S, { f0: 400, f1: 1000, dur: 0.1, vol: 0.09 }); tone(S, { f0: 800, f1: 1500, dur: 0.09, vol: 0.06, at: 0.07 }); } },
  // tutup dialog / menu: turun lembut
  close: { p: 1, len: 0.15, play: (S) => { tone(S, { f0: 900, f1: 380, dur: 0.12, vol: 0.08 }); tone(S, { f0: 500, f1: 300, dur: 0.08, vol: 0.035, at: 0.05, type: 'triangle' }); } },
  // suis hidup / mati
  toggleOn: { p: 1, len: 0.12, jit: 0.01, play: (S) => { tone(S, { f0: 700, dur: 0.04, vol: 0.07, type: 'triangle' }); tone(S, { f0: 1050, dur: 0.06, vol: 0.07, at: 0.055 }); } },
  toggleOff: { p: 1, len: 0.12, jit: 0.01, play: (S) => { tone(S, { f0: 1050, dur: 0.04, vol: 0.07, type: 'triangle' }); tone(S, { f0: 700, dur: 0.06, vol: 0.06, at: 0.055 }); } },
  // fokus kad bertukar semasa skrol: "plip" sangat lembut
  plip: { p: 1, len: 0.07, gap: 70, play: (S) => { tone(S, { f0: 1200, f1: 1650, dur: 0.07, vol: 0.07 }); tone(S, { f0: 2400, dur: 0.04, vol: 0.02, at: 0.02 }); } },

  // ── Sedia ada (dikekalkan) ───────────────────────────────────
  // tekan kad / pilih jawapan: "pop" naik
  pop: { p: 1, len: 0.13, play: (S) => { tone(S, { f0: 520, f1: 1180, dur: 0.11, vol: 0.14 }); tone(S, { f0: 1400, f1: 1600, dur: 0.07, vol: 0.05, at: 0.06, type: 'triangle' }); } },
  // tekan watak: "boing" melantun
  boing: { p: 1, len: 0.28, play: (S) => tone(S, { f0: 260, f1: 720, dur: 0.28, vol: 0.12, type: 'triangle', vib: 40 }) },
  // tekan Mimi: "miau" kecil
  meow: { p: 1, len: 0.35, play: (S) => { tone(S, { f0: 700, f1: 1050, dur: 0.12, vol: 0.09, type: 'triangle' }); tone(S, { f0: 1050, f1: 560, dur: 0.24, vol: 0.09, type: 'triangle', at: 0.11, vib: 12 }); } },
  // buka halaman utama: loceng berkilau (do-mi-so)
  chime: { p: 2, len: 0.56, play: (S) => arp(S, [784, 988, 1175, 1568], 0.08, { dur: 0.32, vol: 0.07 }) },

  // ── Maklum balas ─────────────────────────────────────────────
  // jawapan betul: arpeggio ceria + kilau
  correct: { p: 2, len: 0.5, play: (S) => { arp(S, [1047, 1319, 1568], 0.07, { dur: 0.18, vol: 0.08 }); tone(S, { f0: 2093, dur: 0.3, vol: 0.05, at: 0.21, type: 'triangle' }); } },
  // jawapan salah / cuba lagi: "hm-hm?" lembut yang naik di hujung (bukan bunyi gagal)
  tryAgain: { p: 2, len: 0.36, gap: 400, play: (S) => { tone(S, { f0: 520, f1: 460, dur: 0.15, vol: 0.06, type: 'triangle' }); tone(S, { f0: 460, f1: 600, dur: 0.18, vol: 0.06, type: 'triangle', at: 0.17 }); } },
  // satu laluan surihan berjaya: "ting" ajaib
  strokeOk: { p: 2, len: 0.25, play: (S) => { tone(S, { f0: 1568, f1: 2093, dur: 0.2, vol: 0.06 }); tone(S, { f0: 3136, dur: 0.15, vol: 0.02, at: 0.05 }); } },
  // huruf siap disurih: kilauan / loceng ajaib (glissando pentatonik)
  letterDone: { p: 3, len: 0.6, play: (S) => { arp(S, [1047, 1175, 1319, 1568, 1760, 2093, 2349], 0.04, { dur: 0.22, vol: 0.04 }); tone(S, { f0: 2637, dur: 0.4, vol: 0.03, at: 0.3, vib: 30 }); } },
  // selesai latihan: fanfara kecil
  celebrate: { p: 3, len: 0.95, gap: 800, play: (S) => {
    arp(S, [523, 659, 784], 0.1, { dur: 0.16, vol: 0.08, type: 'triangle' });
    [1047, 1319, 1568].forEach((f) => tone(S, { f0: f, dur: 0.6, vol: 0.045, at: 0.32, vib: 6 }));
    hiss(S, { f0: 6000, f1: 9000, q: 0.7, vol: 0.02, dur: 0.5, at: 0.32, type: 'highpass' });
  } },
  // dapat bintang: "ting-ding" berkilau
  star: { p: 3, len: 0.5, play: (S) => { tone(S, { f0: 1760, dur: 0.12, vol: 0.07 }); tone(S, { f0: 2637, dur: 0.4, vol: 0.06, at: 0.08, vib: 20 }); tone(S, { f0: 3520, dur: 0.3, vol: 0.025, at: 0.16 }); } },
  // pencapaian / pelekat baharu: ganjaran istimewa
  reward: { p: 3, len: 1.0, gap: 800, play: (S) => {
    arp(S, [784, 1047, 1319, 1568, 2093], 0.07, { dur: 0.2, vol: 0.06 });
    [1568, 1976, 2349].forEach((f) => tone(S, { f0: f, dur: 0.6, vol: 0.03, at: 0.38, vib: 14 }));
  } },

  // ── Menulis ──────────────────────────────────────────────────
  // krayon di atas kertas: butir desir sangat perlahan (dihadkan ~11×/s)
  scribble: { p: 0, len: 0.06, gap: 90, jit: 0.25, play: (S) => hiss(S, { f0: rnd(2600, 4200), q: 1.4, vol: 0.022, dur: 0.06 }) },
};

const lastAt = {};      // nama → masa main terakhir (ms)
let lastAny = 0;        // masa sebarang SFX terakhir
let ring = { p: -1, t: 0, until: 0 }; // bunyi keutamaan tinggi yang sedang berbunyi

/** true jika sebarang SFX dimainkan dalam `ms` terakhir (elak klik berganda). */
export function sfxRecently(ms = 80) {
  return performance.now() - lastAny < ms;
}

/**
 * Mainkan kesan bunyi ikut nama:
 *   tap | nav | tab | select | swoosh | open | close | toggleOn | toggleOff | plip
 *   pop | boing | meow | chime
 *   correct | tryAgain | strokeOk | letterDone | celebrate | star | reward | scribble
 */
export function sfx(name) {
  const s = SOUNDS[name];
  if (!s) return;
  const now = performance.now();
  if (now - (lastAt[name] || 0) < (s.gap ?? 60)) return;          // ulangan terlalu rapat
  if (now < ring.until && s.p < ring.p) {
    if (s.p === 0) return;                                          // bunyi halus diam semasa bunyi lain
    if (now - ring.t < 150) return;                                 // jangan tindih permulaan bunyi kejayaan
  }
  // Belum ada sentuhan pengguna (cth. loceng semasa aplikasi baru dibuka): pelayar telefon
  // menyekat audio — jangan beratur, nanti semua berbunyi serentak pada sentuhan pertama.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  const c = ac();
  if (!c) return;
  const jit = s.jit ?? 0.05;
  const S = { c, j: 1 + rnd(-jit, jit), v: rnd(0.88, 1.05) };
  try { s.play(S); } catch { return; /* senyap jika gagal */ }
  lastAt[name] = lastAny = now;
  if (s.p >= 1 && (now >= ring.until || s.p >= ring.p)) ring = { p: s.p, t: now, until: now + s.len * 1000 };
}
