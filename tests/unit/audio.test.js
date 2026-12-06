import { describe, it, expect, vi } from 'vitest';
import { createAudioPlayer, clipKey, clipsFromFiles } from '../../src/audio/player.js';

function fakeEl() {
  return {
    src: '',
    currentTime: 0,
    plays: [],
    pause: vi.fn(),
    play: vi.fn(function () { this.plays.push(this.src); return Promise.resolve(); }),
  };
}

describe('clipKey', () => {
  it('huruf besar & kecil berkongsi satu rakaman', () => {
    expect(clipKey('abc', { label: 'A' })).toBe('abc/a');
    expect(clipKey('abc', { label: 'a' })).toBe('abc/a');
  });
});

describe('clipsFromFiles', () => {
  it('memetakan nama fail kepada kunci', () => {
    const clips = clipsFromFiles({
      '../assets/audio/abc/a.mp3': '/x/a.mp3',
      '../assets/audio/abc/B.m4a': '/x/B.m4a',
    });
    expect(clips).toEqual({ 'abc/a': '/x/a.mp3', 'abc/b': '/x/B.m4a' });
  });
});

describe('createAudioPlayer', () => {
  const clips = { 'abc/a': 'a.mp3', 'abc/b': 'b.mp3' };

  it('has() benar hanya jika fail wujud', () => {
    const p = createAudioPlayer({ clips, el: fakeEl() });
    expect(p.has('abc/a')).toBe(true);
    expect(p.has('abc/z')).toBe(false);
  });

  it('memainkan klip', () => {
    const el = fakeEl();
    const p = createAudioPlayer({ clips, el });
    expect(p.play('abc/a')).toBe(true);
    expect(el.plays).toEqual(['a.mp3']);
  });

  it('satu saluran: klip baharu menghentikan klip lama dahulu', () => {
    const el = fakeEl();
    const p = createAudioPlayer({ clips, el });
    p.play('abc/a');
    p.play('abc/b');
    expect(el.pause).toHaveBeenCalledTimes(2);
    expect(el.plays).toEqual(['a.mp3', 'b.mp3']);
    expect(el.currentTime).toBe(0);
  });

  it('senyap apabila bunyi dimatikan', () => {
    const el = fakeEl();
    const p = createAudioPlayer({ clips, el, isEnabled: () => false });
    expect(p.play('abc/a')).toBe(false);
    expect(el.play).not.toHaveBeenCalled();
  });

  it('klip tiada → false, tiada ralat', () => {
    const el = fakeEl();
    const p = createAudioPlayer({ clips, el });
    expect(p.play('abc/z')).toBe(false);
    expect(el.play).not.toHaveBeenCalled();
  });

  it('play() ditolak pelayar (autoplay) tidak membuang ralat', async () => {
    const el = fakeEl();
    el.play = vi.fn(() => Promise.reject(new Error('NotAllowedError')));
    const p = createAudioPlayer({ clips, el });
    expect(() => p.play('abc/a')).not.toThrow();
    await Promise.resolve();
  });

  it('stop() menghentikan bunyi', () => {
    const el = fakeEl();
    const p = createAudioPlayer({ clips, el });
    p.play('abc/a');
    p.stop();
    expect(el.pause).toHaveBeenCalledTimes(2);
  });
});
