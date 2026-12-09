import { describe, it, expect } from 'vitest';
import {
  emptyDaily, recordDaily, isWeakIn, weakIn, tierMastered, currentTier, letterPool, nextQuestion,
  seededRnd, dayKey, starsFor, rankOf, finishRound, previousDay, dailyFocus, eligible, dotsOf, KEEP, MAX_TULIS,
} from '../../src/content/daily.js';
import { SETS } from '../../src/content/drill.js';
import { state, applyProgress, serializeProgress, recordDailyAnswer, finishDailyRound } from '../../src/ui/state.js';

const POOL = SETS[0].letters; // ا ب ت ث
const rep = (d, tier, id, arr) => arr.reduce((x, ok) => recordDaily(x, tier, id, ok), d);

describe('Cabaran Harian: rekod & kelemahan', () => {
  it('simpan 5 jawapan terakhir sahaja', () => {
    const d = rep(emptyDaily(), 'huruf', 'H2', [1, 1, 1, 1, 1, 0, 0]);
    expect(d.rec.huruf.H2).toHaveLength(KEEP);
  });
  it('lemah bila salah ≥2 dalam 5 terakhir; pulih bila salah lama tertolak keluar', () => {
    let d = rep(emptyDaily(), 'huruf', 'H2', [0, 0]);
    expect(isWeakIn(d, 'huruf', 'H2')).toBe(true);
    d = rep(d, 'huruf', 'H2', [1, 1, 1, 1]);
    expect(isWeakIn(d, 'huruf', 'H2')).toBe(false);
  });
  it('huruf paling kerap salah disusun dahulu', () => {
    let d = rep(emptyDaily(), 'huruf', 'H2', [0, 0]);
    d = rep(d, 'huruf', 'H3', [0, 0, 0]);
    expect(weakIn(d, 'huruf', POOL)).toEqual(['H3', 'H2']);
  });
  it('tahap mahir → tahap semasa naik ke titik', () => {
    let d = emptyDaily();
    for (const id of POOL) d = rep(d, 'huruf', id, [1, 1, 1]);
    expect(tierMastered(d, 'huruf', POOL)).toBe(true);
    expect(currentTier(d, POOL)).toBe('titik');
    expect(currentTier(emptyDaily(), POOL)).toBe('huruf');
  });
  it('titik hanya untuk huruf bertitik (alif tidak layak)', () => {
    expect(eligible('titik', 'H1')).toBe(false);
    expect(eligible('titik', 'H3')).toBe(true);
    expect(dotsOf('ب')).toEqual({ n: 1, pos: 'bawah' });
    expect(dotsOf('ت')).toEqual({ n: 2, pos: 'atas' });
  });
});

describe('Cabaran Harian: kolam huruf & soalan', () => {
  it('kolam kosong → Set 1; set tamat tubi + hijaiyah disurih ditambah', () => {
    expect(letterPool({})).toEqual(POOL);
    const pool = letterPool({ drillTrained: new Set(['2']), done: { hijaiyah: new Set(['H20']) } });
    expect(pool).toEqual([...SETS[1].letters, 'H20']);
  });
  it('kelemahan mendominasi soalan (~60%)', () => {
    const d = rep(emptyDaily(), 'huruf', 'H3', [0, 0]);
    const rnd = seededRnd('x');
    let n = 0;
    for (let i = 0; i < 300; i++) if (nextQuestion(d, rnd, { pool: POOL }).letter === 'H3') n++;
    expect(n).toBeGreaterThan(160);
  });
  it('tiada soalan tulis bila had habis; huruf tidak berulang berturut', () => {
    const rnd = seededRnd('y');
    let last = null;
    for (let i = 0; i < 100; i++) {
      const q = nextQuestion(emptyDaily(), rnd, { pool: POOL, tulisLeft: 0, lastId: last });
      expect(q.tier).not.toBe('tulis');
      expect(q.letter).not.toBe(last);
      if (q.tier === 'huruf') expect(q.choices).toContain(q.answer);
      last = q.letter;
    }
  });
  it('semaian hari berbeza → urutan soalan berbeza; semaian sama → sama', () => {
    const seq = (s) => { const r = seededRnd(s); return Array.from({ length: 8 }, () => nextQuestion(emptyDaily(), r, { pool: POOL }).letter).join(); };
    expect(seq('2026-12-09#0')).toBe(seq('2026-12-09#0'));
    expect(seq('2026-12-09#0')).not.toBe(seq('2026-12-10#0'));
    expect(MAX_TULIS).toBe(2);
  });
  it('dayKey ikut tarikh tempatan', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('Cabaran Harian: markah & hari', () => {
  it('kombo bermula pada betul ke-3', () => {
    expect([1, 2, 3, 4].map(starsFor)).toEqual([1, 1, 2, 2]);
  });
  it('peringkat ikut jumlah bintang', () => {
    expect(rankOf(0).name).toBe('Perintis');
    expect(rankOf(49).next.name).toBe('Pahlawan');
    expect(rankOf(150).name).toBe('Juara Huruf');
    expect(rankOf(999).next).toBe(null);
  });
  it('markah terbaik setiap hari, rekod peribadi, semalam', () => {
    let { daily, record } = finishRound(emptyDaily(), '2026-12-08', 10);
    expect(record).toBe(true);
    ({ daily, record } = finishRound(daily, '2026-12-09', 7));
    expect(record).toBe(false);
    ({ daily } = finishRound(daily, '2026-12-09', 12));
    expect(daily.days['2026-12-09']).toEqual({ best: 12, plays: 2 });
    expect(daily.stars).toBe(29);
    expect(previousDay(daily, '2026-12-09')).toEqual({ day: '2026-12-08', best: 10 });
  });
  it('sejarah disimpan 30 hari sahaja', () => {
    let d = emptyDaily();
    for (let i = 1; i <= 35; i++) d = finishRound(d, `2026-01-${String(i).padStart(2, '0')}`, 1).daily;
    expect(Object.keys(d.days)).toHaveLength(30);
  });
});

describe('Cabaran Harian: kad Fokus', () => {
  it('tiada kelemahan → null', () => {
    expect(dailyFocus(emptyDaily(), POOL)).toBe(null);
  });
  it('huruf lemah → latih tubi set huruf itu; tulis lemah → surih hijaiyah', () => {
    const d = rep(emptyDaily(), 'huruf', 'H3', [0, 0]);
    expect(dailyFocus(d, POOL)).toMatchObject({ tier: 'huruf', ids: ['H3'], path: '/latih/1/tubi' });
    const t = rep(emptyDaily(), 'tulis', 'H2', [0, 0]);
    expect(dailyFocus(t, POOL).path).toBe('/surih/hijaiyah/H2');
  });
});

describe('Cabaran Harian: simpanan state', () => {
  it('daily disimpan & dimuat semula; tidak menyentuh mahkota drill', async () => {
    applyProgress(state, null);
    await recordDailyAnswer('huruf', 'H2', false);
    await finishDailyRound(5);
    expect(state.drill).toEqual({});
    const blob = JSON.parse(JSON.stringify(serializeProgress(state)));
    applyProgress(state, blob);
    expect(state.daily.rec.huruf.H2).toEqual([0]);
    expect(state.daily.stars).toBe(5);
    applyProgress(state, { v: 1, daily: { rec: { huruf: { H2: [9, 'x'] }, zzz: {} }, days: { bad: 1 }, stars: -3 } });
    expect(state.daily.rec).toEqual({});
    expect(state.daily.stars).toBe(0);
  });
});

describe('Cabaran Harian Peringkat 2: bentuk & sambungan', async () => {
  const { makeDailyQuestion, openTiers, eligible: el, emptyDaily: ed, recordDaily: rd, dailyFocus: df } = await import('../../src/content/daily.js');
  const rnd = seededRnd('p2');
  it('tahap dibuka: 3 asas, kemudian satu demi satu', () => {
    expect(openTiers(ed(), POOL)).toEqual(['huruf', 'titik', 'tulis']);
    let d = ed();
    for (const t of ['huruf', 'titik', 'tulis']) for (const id of POOL) if (el(t, id)) d = rep(d, t, id, [1, 1, 1]);
    expect(openTiers(d, POOL)).toEqual(['huruf', 'titik', 'tulis', 'bentuk', 'sambung2']);
  });
  it('kelayakan: alif tiada bentuk/sambung2; ب ada semua', () => {
    expect(el('bentuk', 'H1')).toBe(false);
    expect(el('sambung2', 'H1')).toBe(false);
    for (const t of ['bentuk', 'sambung2', 'sambung3']) expect(el(t, 'H2')).toBe(true);
  });
  it('Cermin Bentuk: jawapan dalam pilihan', () => {
    const q = makeDailyQuestion('bentuk', 'H2', rnd);
    expect(q.choices).toContain(q.answer);
    expect(['awal', 'tengah', 'akhir']).toContain(q.posName);
  });
  it('Kereta Api: gerabak = huruf perkataan + 1 pengganggu', () => {
    for (let i = 0; i < 20; i++) {
      const q = makeDailyQuestion('sambung2', 'H2', rnd);
      expect(q.word[0]).toBe('ب');
      expect(q.parts.join('')).toBe(q.word);
      expect(q.cars).toHaveLength(q.parts.length + 1);
      for (const c of q.parts) expect(q.cars).toContain(c);
    }
  });
  it('Kedai Huruf: perkataan 3 huruf dengan huruf sasaran hilang', () => {
    for (let i = 0; i < 20; i++) {
      const q = makeDailyQuestion('sambung3', 'H3', rnd);
      expect(q.word).toContain('ت');
      expect(q.choices).toContain('ت');
      expect(q.gap).toHaveLength(2);
      if (q.word[0] === 'ت') expect(q.gap[0]).toBe('');
    }
  });
  it('kelemahan sambungan → kad Fokus buka hab Sambung Huruf', () => {
    const d = rd(rd(ed(), 'sambung2', 'H2', false), 'sambung2', 'H2', false);
    expect(df(d, POOL).path).toBe('/modul/sambung');
  });
});
