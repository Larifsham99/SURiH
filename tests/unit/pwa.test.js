import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { precacheList, swSource } from '../../tools/pwa-plugin.mjs';

describe('senarai precache', () => {
  const files = [
    'index.html', 'assets/index-abc.js', 'assets/index-abc.css', 'assets/font-x.woff2', 'assets/font-x.woff',
    'assets/index-abc.js.map', 'sw.js', 'icons/icon-192.png', 'manifest.webmanifest', 'assets/a-123.mp3',
  ];
  const list = precacheList(files);

  it('termasuk halaman, kod, gaya, fon woff2, ikon, manifest dan audio', () => {
    for (const f of ['./', './index.html', './assets/index-abc.js', './assets/index-abc.css', './assets/font-x.woff2',
      './icons/icon-192.png', './manifest.webmanifest', './assets/a-123.mp3']) {
      expect(list).toContain(f);
    }
  });

  it('tidak termasuk sw.js, source map dan fon .woff lama (woff2 mencukupi)', () => {
    expect(list).not.toContain('./sw.js');
    expect(list).not.toContain('./assets/index-abc.js.map');
    expect(list).not.toContain('./assets/font-x.woff');
  });

  it('tersusun & unik (versi stabil)', () => {
    expect(precacheList([...files].reverse())).toEqual(list);
    expect(new Set(list).size).toBe(list.length);
  });
});

describe('sumber Service Worker', () => {
  const template = readFileSync(new URL('../../src/pwa/sw.js', import.meta.url), 'utf8');

  it('menggantikan versi & senarai, dan JavaScript sah', () => {
    const src = swSource(template, ['./', './index.html'], 'v123');
    expect(src).toContain('"v123"');
    expect(src).toContain('["./","./index.html"]');
    expect(src).not.toMatch(/__(VERSION|PRECACHE)__/);
    expect(() => new Function(src)).not.toThrow();
  });
});
