import { describe, it, expect } from 'vitest';
import { SETS, LETTERS, DOTS, buildQuiz, isMastered, letterStatus, nextSet, typesFor, letterOf, MAX_TULIS, QUIZ_LEN } from '../../src/content/drill.js';
import { state, applyProgress, serializeProgress, recordAnswer, startDrillSession, resetProgress } from '../../src/ui/state.js';

const seeded = (s = 7) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

describe('Latih & Uji: set & data', () => {
  it('8 set meliputi semua 30 huruf tepat sekali', () => {
    const ids = SETS.flatMap((s) => s.letters);
    expect(ids).toHaveLength(30);
    expect(new Set(ids).size).toBe(30);
  });
  it('setiap huruf ada bilangan titik', () => {
    for (const l of LETTERS) expect(DOTS[l.label]).toBeTypeOf('number');
  });
});

describe('Latih & Uji: penjana ujian', () => {
  it('10 soalan, huruf dalam set, setiap huruf ≥2 jenis, had soalan tulis', () => {
    for (const set of SETS) {
      for (let seed = 1; seed < 30; seed++) {
        const qs = buildQuiz(set.id, {}, seeded(seed));
        expect(qs).toHaveLength(QUIZ_LEN);
        expect(qs.filter((q) => q.type === 'tulis').length).toBeLessThanOrEqual(MAX_TULIS);
        for (const id of set.letters) {
          const types = new Set(qs.filter((q) => q.letter === id).map((q) => q.type));
          expect(types.size).toBeGreaterThanOrEqual(2);
        }
        for (const q of qs) {
          expect(set.letters).toContain(q.letter);
          expect(typesFor(letterOf(q.letter))).toContain(q.type);
          if (q.choices) {
            expect(q.choices).toHaveLength(3);
            expect(new Set(q.choices.map(String)).size).toBe(3);
            expect(q.choices.map(String)).toContain(String(q.answer));
          }
        }
      }
    }
  });
  it('huruf yang kerap tersilap mendapat soalan lebih', () => {
    const qs = buildQuiz('2', { H5: { ok: [], miss: 5 } }, seeded(3)); // ج
    expect(qs.filter((q) => q.letter === 'H5').length).toBe(4);
  });
});

describe('Latih & Uji: syarat penguasaan', () => {
  it('perlu 2 jenis soalan dan 2 sesi berlainan', () => {
    expect(isMastered({ ok: [['sama', 1], ['titik', 1]] })).toBe(false);
    expect(isMastered({ ok: [['sama', 1], ['sama', 2]] })).toBe(false);
    expect(isMastered({ ok: [['sama', 1], ['titik', 2]] })).toBe(true);
    expect(letterStatus(undefined)).toBe('new');
    expect(letterStatus({ ok: [], miss: 1 })).toBe('learning');
  });
  it('nextSet: set pertama yang belum dikuasai', () => {
    const drill = Object.fromEntries(SETS[0].letters.map((id) => [id, { ok: [['sama', 1], ['tulis', 2]], miss: 0 }]));
    expect(nextSet(drill).id).toBe('2');
  });
  it('rekod jawapan disimpan & dimuat semula', async () => {
    await resetProgress({ persist: false });
    const s1 = await startDrillSession();
    await recordAnswer('H2', 'sama', s1, true);
    const s2 = await startDrillSession();
    await recordAnswer('H2', 'tulis', s2, true);
    await recordAnswer('H3', 'titik', s2, false);
    const blob = JSON.parse(JSON.stringify(serializeProgress(state)));
    applyProgress(state, blob);
    expect(isMastered(state.drill.H2)).toBe(true);
    expect(state.drill.H3.miss).toBe(1);
    expect(state.drillSession).toBe(2);
    applyProgress(state, { v: 1, drill: { H1: { ok: [['x', 'bad']], miss: -2 }, ZZ: { ok: [] } } });
    expect(state.drill).toEqual({});
  });
});
