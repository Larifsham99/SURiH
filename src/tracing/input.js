/**
 * Input sentuhan untuk ruang menyurih.
 *  - Hanya SATU penunjuk aktif pada satu masa (jari kedua / tapak tangan diabaikan)
 *  - Stylus diutamakan: selepas pen digunakan, sentuhan jari diabaikan seketika
 *  - Pointer capture: jari yang keluar dari kanvas tetap dijejaki
 *  - getCoalescedEvents: tiada titik hilang ketika jari bergerak laju
 */
const PEN_PRIORITY_MS = 1500;

export function attachInput(el, { down, move, up }) {
  let activeId = null;
  let lastPenAt = -Infinity;

  const local = (e) => {
    const r = el.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  function onDown(e) {
    if (e.pointerType === 'pen') lastPenAt = performance.now();
    if (activeId !== null) return; // sudah ada jari aktif
    if (e.pointerType === 'touch' && performance.now() - lastPenAt < PEN_PRIORITY_MS) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    activeId = e.pointerId;
    try { el.setPointerCapture(e.pointerId); } catch { /* sesetengah pelayar */ }
    down(local(e), e.pointerType);
  }

  function onMove(e) {
    if (e.pointerId !== activeId) return;
    if (e.pointerType === 'pen') lastPenAt = performance.now();
    e.preventDefault();
    const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    if (list.length) for (const c of list) move(local(c));
    else move(local(e));
  }

  function onUp(e) {
    if (e.pointerId !== activeId) return;
    activeId = null;
    try { el.releasePointerCapture(e.pointerId); } catch { /* abaikan */ }
    up();
  }

  const opts = { passive: false };
  el.addEventListener('pointerdown', onDown, opts);
  el.addEventListener('pointermove', onMove, opts);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
  el.addEventListener('lostpointercapture', onUp);
  // Halang tatal / zum / menu dari dalam kanvas (iOS lama)
  const stop = (e) => e.preventDefault();
  el.addEventListener('touchstart', stop, opts);
  el.addEventListener('touchmove', stop, opts);
  el.addEventListener('contextmenu', stop);

  return () => {
    el.removeEventListener('pointerdown', onDown, opts);
    el.removeEventListener('pointermove', onMove, opts);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onUp);
    el.removeEventListener('lostpointercapture', onUp);
    el.removeEventListener('touchstart', stop, opts);
    el.removeEventListener('touchmove', stop, opts);
    el.removeEventListener('contextmenu', stop);
  };
}
