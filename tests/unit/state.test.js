import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  state, markDone, resetProgress, setSetting, loadState, useBackend,
  serializeProgress, applyProgress, applySettings, DEFAULT_SETTINGS,
} from '../../src/ui/state.js';
import { memoryKV } from '../../src/storage/db.js';

function fresh() {
  resetProgress();
  applySettings(state, null);
}

describe('serialize / apply kemajuan', () => {
  beforeEach(fresh);

  it('kemajuan sambung huruf lama (di bawah hijaiyah) dipindah ke modul sambung', () => {
    applyProgress(state, { v: 1, done: { hijaiyah: ['H1', 'J2', 'P1'] } });
    expect([...state.done.hijaiyah]).toEqual(['H1']);
    expect([...state.done.sambung].sort()).toEqual(['J2', 'P1']);
  });

  it('pusingan penuh mengekalkan kemajuan', () => {
    state.done.abc.add('UA');
    state.done.hijaiyah.add('H2');
    state.stars = 7;
    const blob = serializeProgress(state);
    expect(blob.v).toBe(1);
    resetProgress();
    applyProgress(state, JSON.parse(JSON.stringify(blob)));
    expect([...state.done.abc]).toEqual(['UA']);
    expect(state.done.hijaiyah.has('H2')).toBe(true);
    expect(state.stars).toBe(7);
  });

  it('mengabaikan modul & item yang tidak wujud', () => {
    applyProgress(state, { v: 1, done: { abc: ['UA', 'ZZZ', 5], palsu: ['x'] }, stars: 2 });
    expect([...state.done.abc]).toEqual(['UA']);
    expect(state.done.palsu).toBeUndefined();
  });

  it('data rosak → kekal lalai, tiada ralat', () => {
    for (const bad of [null, 'teks', 42, { v: 99 }, { v: 1, done: 'x', stars: -3 }, { v: 1, stars: 'banyak' }]) {
      fresh();
      expect(() => applyProgress(state, bad)).not.toThrow();
      expect(state.stars).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(state.stars)).toBe(true);
    }
  });
});

describe('tetapan', () => {
  beforeEach(fresh);

  it('nilai sah diterima, nilai tidak sah diabaikan', () => {
    applySettings(state, { sound: false, music: 'ya', reminderMin: 15 });
    expect(state.settings).toEqual({ ...DEFAULT_SETTINGS, sound: false, reminderMin: 15 });
    applySettings(state, { reminderMin: 7 });
    expect(state.settings.reminderMin).toBe(0);
  });
});

describe('simpanan melalui backend', () => {
  let kv;
  beforeEach(() => {
    kv = memoryKV();
    useBackend(kv);
    fresh();
  });

  it('markDone menyimpan kemajuan', async () => {
    await markDone('abc', 'UB');
    const saved = await kv.get('progress');
    expect(saved.done.abc).toContain('UB');
    expect(saved.stars).toBe(1);
  });

  it('markDone memberi pelekat baharu sekali sahaja dan menyimpannya', async () => {
    const r1 = await markDone('bentuk', 'bulatan');
    expect(r1.newStickers).toEqual(['bentuk-1']);
    const r2 = await markDone('bentuk', 'segitiga');
    expect(r2.newStickers).toEqual([]);
    expect((await kv.get('progress')).stickers).toEqual(['bentuk-1']);
  });

  it('loadState memulihkan kemajuan & tetapan', async () => {
    await markDone('nombor', 'N3');
    await setSetting('sound', false);
    resetProgress({ persist: false });
    applySettings(state, null);
    await loadState(kv);
    expect(state.done.nombor.has('N3')).toBe(true);
    expect(state.settings.sound).toBe(false);
  });

  it('resetProgress memadam kemajuan yang disimpan tetapi tetapan kekal', async () => {
    await markDone('abc', 'UA');
    await setSetting('reminderMin', 20);
    await resetProgress();
    expect((await kv.get('progress')).stars).toBe(0);
    expect((await kv.get('settings')).reminderMin).toBe(20);
  });

  it('backend gagal → aplikasi terus berfungsi', async () => {
    const broken = { get: vi.fn().mockRejectedValue(new Error('x')), set: vi.fn().mockRejectedValue(new Error('x')) };
    useBackend(broken);
    await expect(loadState(broken)).resolves.toBeUndefined();
    await expect(markDone('abc', 'UC')).resolves.toBeDefined();
    expect(state.done.abc.has('UC')).toBe(true);
  });
});
