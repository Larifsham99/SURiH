import { describe, it, expect } from 'vitest';
import { SETS, LETTERS, DOTS, buildQuiz, isMastered, letterStatus, nextSet, typesFor, letterOf, MAX_TULIS, QUIZ_LEN, applyAnswer, repeatOf, makeQuestion, REVIEW_N, isWeak, weakLetters, buildReviewQuiz, REVIEW_LEN } from '../../src/content/drill.js';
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
  it('perlu 3 betul berturut-turut, 2 jenis soalan dan 2 sesi berlainan', () => {
    expect(isMastered({ ok: [['sama', 1], ['titik', 2]] })).toBe(false);
    expect(isMastered({ ok: [['sama', 1], ['titik', 1], ['sama', 1]] })).toBe(false);
    expect(isMastered({ ok: [['sama', 1], ['sama', 2], ['sama', 3]] })).toBe(false);
    expect(isMastered({ ok: [['sama', 1], ['titik', 1], ['sama', 2]] })).toBe(true);
    expect(letterStatus(undefined)).toBe('new');
    expect(letterStatus({ ok: [], miss: 1 })).toBe('learning');
  });
  it('salah sekali: kiraan bermula semula (teka nasib tidak cukup)', () => {
    let r;
    r = applyAnswer(r, 'sama', 1, true);
    r = applyAnswer(r, 'titik', 1, true);
    r = applyAnswer(r, 'sama', 2, false);
    expect(r.ok).toEqual([]);
    r = applyAnswer(r, 'titik', 2, true);
    r = applyAnswer(r, 'sama', 2, true);
    expect(isMastered(r)).toBe(false);
    r = applyAnswer(r, 'sama', 3, true);
    expect(isMastered(r)).toBe(true);
  });
  it('mahkota pudar bila tersilap, bersinar semula selepas 2 betul berturut-turut', () => {
    let r = { ok: [['sama', 1], ['titik', 1], ['sama', 2]], miss: 0 };
    r = applyAnswer(r, 'titik', 3, false);
    expect(isMastered(r)).toBe(false);
    expect(letterStatus(r)).toBe('review');
    r = applyAnswer(r, 'sama', 3, true);
    expect(letterStatus(r)).toBe('review');
    r = applyAnswer(r, 'titik', 4, false);
    r = applyAnswer(r, 'sama', 4, true);
    r = applyAnswer(r, 'titik', 4, true);
    expect(letterStatus(r)).toBe('mastered');
  });
  it('soalan ulangan: huruf & jenis sama, kedudukan bentuk dikekalkan', () => {
    const src = makeQuestion('bentuk', letterOf('H2'), seeded(5));
    const r = repeatOf(src, seeded(9));
    expect(r.letter).toBe(src.letter);
    expect(r.type).toBe('bentuk');
    expect(r.answer).toBe(src.answer);
    expect(r.choices).toContain(r.answer);
    expect(r.rep).toBe(1);
    expect(repeatOf(r).rep).toBe(2);
  });
  it('semakan huruf bermahkota daripada set terdahulu (mahkota pudar diutamakan)', () => {
    const crown = { ok: [['sama', 1], ['titik', 1], ['sama', 2]], miss: 0 };
    const drill = { H1: crown, H2: crown, H3: { ok: [], miss: 1, crown: true, dim: true } };
    for (let seed = 1; seed < 20; seed++) {
      const qs = buildQuiz('3', drill, seeded(seed));
      expect(qs).toHaveLength(QUIZ_LEN);
      const rev = qs.filter((q) => q.review);
      expect(rev).toHaveLength(REVIEW_N);
      expect(rev.map((q) => q.letter)).toContain('H3');
      for (const q of rev) expect(q.type).not.toBe('tulis');
      for (const id of SETS[2].letters) {
        expect(new Set(qs.filter((q) => q.letter === id && !q.review).map((q) => q.type)).size).toBeGreaterThanOrEqual(2);
      }
    }
    expect(buildQuiz('1', drill, seeded(1)).some((q) => q.review)).toBe(false);
  });
  it('nextSet: set pertama yang belum dikuasai', () => {
    const drill = Object.fromEntries(SETS[0].letters.map((id) => [id, { ok: [['sama', 1], ['titik', 1], ['tulis', 2]], miss: 0 }]));
    expect(nextSet(drill).id).toBe('2');
  });
  it('rekod jawapan disimpan & dimuat semula', async () => {
    await resetProgress({ persist: false });
    const s1 = await startDrillSession();
    await recordAnswer('H2', 'sama', s1, true);
    await recordAnswer('H2', 'titik', s1, true);
    const s2 = await startDrillSession();
    await recordAnswer('H2', 'tulis', s2, true);
    await recordAnswer('H3', 'titik', s2, false);
    await recordAnswer('H4', 'sama', s1, true);
    await recordAnswer('H4', 'titik', s1, true);
    await recordAnswer('H4', 'sama', s2, true);
    await recordAnswer('H4', 'titik', s2, false);
    const blob = JSON.parse(JSON.stringify(serializeProgress(state)));
    applyProgress(state, blob);
    expect(isMastered(state.drill.H2)).toBe(true);
    expect(letterStatus(state.drill.H4)).toBe('review');
    expect(state.drill.H3.miss).toBe(1);
    expect(state.drillSession).toBe(2);
    applyProgress(state, { v: 1, drill: { H1: { ok: [['x', 'bad']], miss: -2 }, ZZ: { ok: [] } } });
    expect(state.drill).toEqual({});
  });
});

describe('Latih & Uji: huruf lemah & Ulang Kaji', () => {
  const dim = { ok: [], miss: 1, crown: true, dim: true };
  const drill = { H2: { ok: [], miss: 3 }, H5: dim, H9: { ok: [], miss: 1 }, H10: { ok: [], miss: 2 } };
  it('huruf lemah = kerap salah (≥2) atau mahkota pudar; pudar didahulukan', () => {
    expect(isWeak(drill.H9)).toBe(false);
    expect(weakLetters(drill)).toEqual(['H5', 'H2', 'H10']);
    expect(weakLetters({})).toEqual([]);
  });
  it('huruf lemah mendapat 4 pilihan jawapan (bentuk kekal 3)', () => {
    for (let seed = 1; seed < 20; seed++) {
      for (const q of buildQuiz('1', drill, seeded(seed))) {
        if (!q.choices) continue;
        const n = q.type === 'bentuk' ? 3 : q.letter === 'H2' ? 4 : 3;
        expect(q.choices).toHaveLength(n);
        expect(new Set(q.choices.map(String)).size).toBe(n);
        expect(q.choices.map(String)).toContain(String(q.answer));
      }
    }
    const r = repeatOf(makeQuestion('sama', letterOf('H2'), seeded(1), 4), seeded(2));
    expect(r.choices).toHaveLength(4);
  });
  it('Ulang Kaji: 5 soalan, huruf lemah sahaja, tiada soalan tulis, jenis berbeza', () => {
    const ids = weakLetters(drill);
    for (let seed = 1; seed < 20; seed++) {
      const qs = buildReviewQuiz(ids, seeded(seed));
      expect(qs).toHaveLength(REVIEW_LEN);
      for (const q of qs) {
        expect(ids).toContain(q.letter);
        expect(q.type).not.toBe('tulis');
        if (q.type !== 'bentuk') expect(q.choices).toHaveLength(4);
      }
      const h2 = qs.filter((q) => q.letter === 'H2').map((q) => q.type);
      expect(new Set(h2).size).toBe(h2.length);
    }
    expect(buildReviewQuiz([])).toEqual([]);
  });
});
