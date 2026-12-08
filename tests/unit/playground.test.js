import { describe, it, expect } from 'vitest';
import { iconAnim, canSpawn, MAX_BALLOONS } from '../../src/ui/playground.js';

describe('playground', () => {
  it('peta animasi ikon kad', () => {
    expect(iconAnim('abc')).toBe('dance');
    expect(iconAnim('nombor')).toBe('dance');
    expect(iconAnim('bentuk')).toBe('spin');
    expect(iconAnim('garisan')).toBe('squig');
    expect(iconAnim('cabaran')).toBe('wobble');
  });
  it('had belon serentak', () => {
    expect(MAX_BALLOONS).toBe(3);
    expect(canSpawn(2)).toBe(true);
    expect(canSpawn(3)).toBe(false);
  });
});
