/**
 * Plugin Vite kecil (tanpa kebergantungan) untuk PWA offline:
 * menjana dist/sw.js dengan senarai precache dan versi berdasarkan kandungan binaan.
 * Templat: src/pwa/sw.js
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const SKIP = [/(^|\/)sw\.js$/, /\.map$/, /\.woff$/, /(^|\/)\.gitkeep$/];

/** Nama fail binaan → URL relatif yang disimpan semasa pemasangan */
export function precacheList(files) {
  const urls = files
    .map((f) => f.replace(/^\.?\//, ''))
    .filter((f) => !SKIP.some((re) => re.test(f)))
    .map((f) => `./${f}`);
  return [...new Set(['./', ...urls])].sort();
}

export function swSource(template, list, version) {
  return template
    .replace('__VERSION__', JSON.stringify(version))
    .replace('__PRECACHE__', JSON.stringify(list));
}

function walk(dir, base = dir) {
  let out = [];
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) out = out.concat(walk(p, base));
    else out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out;
}

export default function pwa({ template = 'src/pwa/sw.js' } = {}) {
  let config;
  return {
    name: 'surih-pwa',
    apply: 'build',
    enforce: 'post',   // selepas index.html dijana oleh Vite
    configResolved(c) { config = c; },
    generateBundle(_, bundle) {
      const hash = createHash('sha256');
      const files = [];
      for (const [name, item] of Object.entries(bundle)) {
        files.push(name);
        hash.update(name);
        hash.update(item.type === 'chunk' ? item.code : item.source);
      }
      const pub = config.publicDir;
      if (pub) {
        for (const f of walk(pub)) {
          files.push(f);
          hash.update(f);
          hash.update(readFileSync(path.join(pub, f)));
        }
      }
      const list = precacheList(files);
      const version = hash.digest('hex').slice(0, 12);
      const tpl = readFileSync(path.resolve(config.root, template), 'utf8');
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: swSource(tpl, list, version) });
    },
  };
}
