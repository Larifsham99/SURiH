/**
 * Pemain audio satu saluran (tiada pertindihan bunyi).
 * Teras tulen: elemen audio & tetapan disuntik supaya boleh diuji.
 */

/** Kunci klip untuk item modul. Huruf besar & kecil berkongsi satu rakaman. */
export function clipKey(moduleId, item) {
  return `${moduleId}/${String(item.label).toLowerCase()}`;
}

/** { '../assets/audio/abc/a.mp3': url } → { 'abc/a': url } */
export function clipsFromFiles(files) {
  const out = {};
  for (const [file, url] of Object.entries(files)) {
    const m = file.match(/audio\/([^/]+)\/([^/]+)\.[a-z0-9]+$/i);
    if (m) out[`${m[1]}/${m[2].toLowerCase()}`] = url;
  }
  return out;
}

export function createAudioPlayer({ clips, el, isEnabled = () => true }) {
  let audio = el || null;
  const get = () => (audio ||= new Audio());

  function stop() {
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  }

  return {
    has: (key) => Boolean(clips[key]),
    stop,
    /** Mainkan klip; true jika bermula. */
    play(key) {
      const url = clips[key];
      if (!url || !isEnabled()) return false;
      const a = get();
      stop();
      a.src = url;
      const r = a.play();
      if (r && typeof r.catch === 'function') r.catch(() => {}); // autoplay disekat: senyap
      return true;
    },
  };
}
