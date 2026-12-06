import { describe, it, expect } from 'vitest';
import { ALIVE, getAlive } from '../../src/content/alive.js';
import { aliveHTML, ALIVE_OBJECTS } from '../../src/ui/alive.js';
import { getModule, getItem } from '../../src/content/modules.js';

describe('Surih & Hidupkan', () => {
  it('setiap entri merujuk aktiviti sedia ada & lukisan yang wujud', () => {
    for (const [key, e] of Object.entries(ALIVE)) {
      const [m, i] = key.split('/');
      expect(getItem(getModule(m), i), key).toBeTruthy();
      expect(ALIVE_OBJECTS).toContain(e.obj);
      expect(e.text.split(' ').length).toBeLessThanOrEqual(5);
    }
  });
  it('prototaip: A, B, 3, Bulatan, Bintang', () => {
    expect(Object.keys(ALIVE).sort()).toEqual(['abc/UA', 'abc/UB', 'bentuk/bintang', 'bentuk/bulatan', 'nombor/N3']);
  });
  it('menjana pentas SVG yang boleh dilangkau', () => {
    for (const key of Object.keys(ALIVE)) {
      const [m, i] = key.split('/');
      const html = aliveHTML(getAlive(m, i), getItem(getModule(m), i));
      expect(html).toContain('<svg');
      expect(html).toContain('data-action="skipAlive"');
    }
  });
  it('3 belon untuk nombor 3', () => {
    const html = aliveHTML(getAlive('nombor', 'N3'), getItem(getModule('nombor'), 'N3'));
    expect(html.match(/class="al-balloon"/g)).toHaveLength(3);
  });
  it('aktiviti lain kekal dengan tahniah biasa', () => {
    expect(getAlive('abc', 'UC')).toBeNull();
    expect(getAlive('garisan', 'bulatan')).toBeNull();
    expect(aliveHTML(null, { label: 'C' })).toBe('');
  });
});
