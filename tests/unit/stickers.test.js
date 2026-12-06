import { describe, it, expect } from 'vitest';
import { STICKERS, earnedStickers, newStickers } from '../../src/content/stickers.js';
import { MODULES } from '../../src/content/modules.js';

const done = (o = {}) => Object.fromEntries(MODULES.map((m) => [m.id, new Set(o[m.id] || [])]));
const all = (id) => MODULES.find((m) => m.id === id).items.map((it) => it.id);

describe('pelekat', () => {
  it('id unik & setiap pelekat ada nama dan modul', () => {
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(STICKERS.length);
    for (const s of STICKERS) {
      expect(s.name).toBeTruthy();
      expect(MODULES.some((m) => m.id === s.module)).toBe(true);
    }
  });

  it('tiada kemajuan → tiada pelekat', () => {
    expect(earnedStickers(done())).toEqual([]);
  });

  it('aktiviti pertama dalam modul → pelekat "pertama"', () => {
    expect(earnedStickers(done({ nombor: ['N3'] }))).toEqual(['nombor-1']);
  });

  it('modul lengkap → pelekat juara', () => {
    const ids = earnedStickers(done({ bentuk: all('bentuk') }));
    expect(ids).toContain('bentuk-1');
    expect(ids).toContain('bentuk-all');
  });

  it('ABC: pelekat berasingan untuk A–Z dan a–z', () => {
    const upper = all('abc').filter((id) => id.startsWith('U'));
    const ids = earnedStickers(done({ abc: upper }));
    expect(ids).toContain('abc-besar');
    expect(ids).not.toContain('abc-kecil');
  });

  it('newStickers hanya memulangkan yang belum dimiliki', () => {
    const d = done({ garisan: ['mendatar'], abc: ['UA'] });
    expect(newStickers(d, new Set(['garisan-1']))).toEqual(['abc-1']);
    expect(newStickers(d, new Set(['garisan-1', 'abc-1']))).toEqual([]);
  });
});
