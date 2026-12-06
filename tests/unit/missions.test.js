import { describe, it, expect, beforeEach } from 'vitest';
import { MISSIONS, getMission } from '../../src/content/missions.js';
import { getModule, getItem } from '../../src/content/modules.js';
import { ALIVE_OBJECTS } from '../../src/ui/alive.js';
import { state, applyProgress, serializeProgress, advanceMission, restartMission, useBackend } from '../../src/ui/state.js';
import { memoryKV } from '../../src/storage/db.js';

describe('Misi Karakter', () => {
  beforeEach(() => { useBackend(memoryKV()); applyProgress(state, null); });

  it('4 misi, 3 langkah, aktiviti & ganjaran wujud', () => {
    expect(MISSIONS).toHaveLength(4);
    expect(new Set(MISSIONS.map((m) => m.host))).toEqual(new Set(['hana', 'dina', 'yaya', 'mimi']));
    for (const ms of MISSIONS) {
      expect(ms.steps).toHaveLength(3);
      for (const st of ms.steps) expect(getItem(getModule(st.m), st.i), `${ms.id} ${st.m}/${st.i}`).toBeTruthy();
      expect(ALIVE_OBJECTS).toContain(ms.reward.obj);
      expect(ms.intro.split(' ').length).toBeLessThanOrEqual(8);
    }
    expect(getMission('tiada')).toBeNull();
  });

  it('langkah hanya maju jika ia langkah semasa', async () => {
    expect(await advanceMission('taman-mimi', 1)).toBe(0);
    expect(await advanceMission('taman-mimi', 0)).toBe(1);
    expect(await advanceMission('taman-mimi', 0)).toBe(1);
    await advanceMission('taman-mimi', 1); await advanceMission('taman-mimi', 2);
    expect(await advanceMission('taman-mimi', 3)).toBe(3);
    await restartMission('taman-mimi');
    expect(state.missions['taman-mimi']).toBeUndefined();
  });

  it('disimpan tanpa tukar versi; data lama (tiada misi) masih dimuat', () => {
    state.missions['rumah-hana'] = 2;
    const blob = serializeProgress(state);
    expect(blob.v).toBe(1);
    applyProgress(state, JSON.parse(JSON.stringify(blob)));
    expect(state.missions).toEqual({ 'rumah-hana': 2 });
    applyProgress(state, { v: 1, done: { abc: ['UA'] }, stars: 4, stickers: [] });
    expect(state.missions).toEqual({});
    expect(state.done.abc.has('UA')).toBe(true);
    expect(state.stars).toBe(4);
    applyProgress(state, { v: 1, missions: { 'rumah-hana': 99, palsu: 1, 'pesta-yaya': 'x' } });
    expect(state.missions).toEqual({ 'rumah-hana': 3 });
  });
});
