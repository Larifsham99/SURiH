import { describe, it, expect } from 'vitest';
import { createReminder } from '../../src/ui/reminder.js';

function clock() {
  let t = 0;
  return { now: () => t, advance: (min) => { t += min * 60_000; } };
}

describe('peringatan masa rehat', () => {
  it('tidak aktif apabila tetapan = 0 (Tiada)', () => {
    const c = clock();
    const r = createReminder({ now: c.now, minutes: () => 0 });
    c.advance(120);
    expect(r.due()).toBe(false);
  });

  it('tamat selepas tempoh yang ditetapkan', () => {
    const c = clock();
    const r = createReminder({ now: c.now, minutes: () => 15 });
    c.advance(14);
    expect(r.due()).toBe(false);
    c.advance(1);
    expect(r.due()).toBe(true);
  });

  it('masa aplikasi tersembunyi tidak dikira', () => {
    const c = clock();
    const r = createReminder({ now: c.now, minutes: () => 10 });
    c.advance(5);
    r.setVisible(false);
    c.advance(60);
    r.setVisible(true);
    c.advance(4);
    expect(r.due()).toBe(false);
    c.advance(1);
    expect(r.due()).toBe(true);
  });

  it('selepas "Baik", kiraan bermula semula', () => {
    const c = clock();
    const r = createReminder({ now: c.now, minutes: () => 10 });
    c.advance(10);
    expect(r.due()).toBe(true);
    r.ack();
    expect(r.due()).toBe(false);
    c.advance(10);
    expect(r.due()).toBe(true);
  });

  it('tetapan diubah semasa sesi berkuat kuasa serta-merta', () => {
    const c = clock();
    let min = 0;
    const r = createReminder({ now: c.now, minutes: () => min });
    c.advance(12);
    expect(r.due()).toBe(false);
    min = 10;
    expect(r.due()).toBe(true);
  });
});
