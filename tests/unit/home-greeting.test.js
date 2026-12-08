import { describe, it, expect } from 'vitest';
import { greetingFor } from '../../src/screens/home.js';

describe('greetingFor', () => {
  it('ikut waktu', () => {
    expect(greetingFor(8).text).toBe('Selamat pagi!');
    expect(greetingFor(13).text).toBe('Selamat tengah hari!');
    expect(greetingFor(16).text).toBe('Selamat petang!');
    expect(greetingFor(21)).toEqual({ text: 'Selamat malam!', night: true });
    expect(greetingFor(3).night).toBe(true);
  });
});

import { focusOf } from '../../src/screens/home.js';

describe('focusOf (kad Fokus Sekarang)', () => {
  it('tiada aktiviti terakhir → null', () => {
    expect(focusOf(null, {})).toBe(null);
  });
  it('pilih huruf pertama belum siap selepas aktiviti terakhir', () => {
    const f = focusOf({ m: 'hijaiyah', i: 'H2' }, { hijaiyah: new Set(['H1', 'H2', 'H3', 'H4']) });
    expect(f.current.id).toBe('H5');
    expect(f.done).toBe(4);
    expect(f.row.find((r) => r.now).item.id).toBe('H5');
  });
  it('hab sambung: kekal dalam kumpulan & peringkat yang sama', () => {
    const f = focusOf({ m: 'sambung', i: 'J1' }, { sambung: new Set(['J1']) });
    expect(f.current.group).toBe('cantum');
  });
  it('semua siap → kekal pada item terakhir', () => {
    const all = new Set(Array.from({ length: 10 }, (_, n) => `N${n}`));
    const f = focusOf({ m: 'nombor', i: 'N3' }, { nombor: all });
    expect(f.all).toBe(true);
    expect(f.current.id).toBe('N3');
  });
});
