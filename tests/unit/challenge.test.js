import { describe, it, expect } from 'vitest';
import { buildChallenge } from '../../src/content/challenge.js';
import { getGlyph } from '../../src/content/glyphs/index.js';

const done = (o) => Object.fromEntries(
  ['garisan', 'abc', 'nombor', 'hijaiyah', 'bentuk', 'cabaran'].map((k) => [k, new Set(o[k] || [])]),
);
const key = (x) => `${x.module}/${x.id}`;

describe('buildChallenge', () => {
  const many = done({
    garisan: ['mendatar', 'menegak', 'serong'],
    abc: ['UA', 'UB', 'La', 'Lb'],
    nombor: ['N1', 'N2'],
    hijaiyah: ['H1', 'H2'],
    bentuk: ['bulatan'],
  });

  it('5 item, semuanya ada data laluan', () => {
    const set = buildChallenge('C1', many);
    expect(set).toHaveLength(5);
    for (const x of set) expect(getGlyph(x.module, x.id)).not.toBe(null);
  });

  it('hanya item yang sudah disiapkan apabila cukup', () => {
    for (const x of buildChallenge('C1', many)) expect(many[x.module].has(x.id)).toBe(true);
  });

  it('tiada ulangan dalam satu set', () => {
    const set = buildChallenge('C3', many);
    expect(new Set(set.map(key)).size).toBe(5);
  });

  it('campuran modul', () => {
    const set = buildChallenge('C2', many);
    expect(new Set(set.map((x) => x.module)).size).toBeGreaterThanOrEqual(3);
  });

  it('sama setiap kali untuk set yang sama (Ulang = set sama)', () => {
    expect(buildChallenge('C4', many)).toEqual(buildChallenge('C4', many));
  });

  it('set berbeza memberi susunan berbeza', () => {
    const a = buildChallenge('C1', many).map(key).join();
    const b = buildChallenge('C2', many).map(key).join();
    expect(a).not.toBe(b);
  });

  it('sandaran: kemajuan sedikit → dilengkapkan dengan item asas', () => {
    const few = done({ abc: ['UA'] });
    const set = buildChallenge('C1', few);
    expect(set).toHaveLength(5);
    expect(set.map(key)).toContain('abc/UA');
    expect(new Set(set.map(key)).size).toBe(5);
  });

  it('sandaran: tiada kemajuan langsung', () => {
    const set = buildChallenge('C1', done({}));
    expect(set).toHaveLength(5);
    for (const x of set) expect(getGlyph(x.module, x.id)).not.toBe(null);
  });
});
