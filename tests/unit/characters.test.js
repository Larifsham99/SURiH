import { describe, it, expect } from 'vitest';
import { react, REACTIONS } from '../../src/characters/reactions.js';
import { assetsFromFiles, resolveAsset } from '../../src/characters/assets.js';
import { girlSVG, mimiSVG, GIRL_POSES, MIMI_POSES, EXPRESSIONS } from '../../src/characters/art.js';

const first = () => 0; // rng tetap

describe('react', () => {
  it('setiap peristiwa enjin ada reaksi', () => {
    for (const e of ['start', 'badStart', 'off', 'strokeDone', 'retry', 'demo', 'complete']) {
      expect(REACTIONS[e], e).toBeDefined();
    }
  });

  it('karakter ialah hos modul', () => {
    const r = react('strokeDone', { host: 'yaya', rng: first });
    expect(r.id).toBe('yaya');
    expect(r.pose).toBe('cheer');
    expect(r.text).toBeTruthy();
  });

  it('demo menyebut nama hos', () => {
    expect(react('demo', { host: 'dina', rng: first }).text).toContain('Dina');
  });

  it('tiada perkataan menghukum dalam mana-mana frasa', () => {
    const all = Object.values(REACTIONS).flatMap((r) => r.text);
    for (const t of all) expect(t).not.toMatch(/salah|gagal|teruk|kalah|silap/i);
  });

  it('peristiwa tidak dikenali → senyap (tiada ralat)', () => {
    expect(react('entah', { host: 'hana' })).toBe(null);
  });
});

describe('aset imej karakter', () => {
  const files = {
    '../assets/characters/hana/idle.webp': '/a/hana-idle.webp',
    '../assets/characters/hana/cheer.webp': '/a/hana-cheer.webp',
    '../assets/characters/mimi/idle.png': '/a/mimi-idle.png',
  };
  const assets = assetsFromFiles(files);

  it('memetakan fail kepada id/pose', () => {
    expect(assets['hana/cheer']).toBe('/a/hana-cheer.webp');
    expect(assets['mimi/idle']).toBe('/a/mimi-idle.png');
  });

  it('pose wujud → imej itu', () => {
    expect(resolveAsset(assets, 'hana', 'cheer')).toBe('/a/hana-cheer.webp');
  });

  it('pose tiada tetapi karakter ada imej idle → idle (gaya kekal konsisten)', () => {
    expect(resolveAsset(assets, 'hana', 'think')).toBe('/a/hana-idle.webp');
  });

  it('karakter tiada imej langsung → null (guna lukisan SVG)', () => {
    expect(resolveAsset(assets, 'dina', 'idle')).toBe(null);
  });
});

describe('lukisan SVG', () => {
  it('setiap pose & ekspresi gadis menghasilkan SVG', () => {
    for (const g of ['hana', 'dina', 'yaya']) {
      for (const p of GIRL_POSES) expect(girlSVG(g, p)).toMatch(/^\s*<svg[\s\S]*<\/svg>\s*$/);
      for (const e of EXPRESSIONS) expect(girlSVG(g, 'idle', { expr: e })).toContain('char-face');
    }
    for (const p of MIMI_POSES) expect(mimiSVG(p)).toContain('char-mimi');
  });

  it('id gradien unik setiap paparan (tiada pertembungan dalam DOM)', () => {
    const ids = (svg) => [...svg.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    const a = ids(girlSVG('hana'));
    const b = ids(girlSVG('hana'));
    expect(a.some((x) => b.includes(x))).toBe(false);
  });

  it('aurat: setiap pose gadis ada tudung, anak tudung dan handsock', () => {
    for (const p of GIRL_POSES) {
      const svg = girlSVG('yaya', p);
      expect(svg).toContain('tudung');
      expect(svg).toContain('anak tudung');
      expect((svg.match(/class="mitt"/g) || []).length).toBe(2);
    }
  });
});
