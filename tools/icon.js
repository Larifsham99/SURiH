/**
 * Ikon aplikasi (alat dalaman). Dirender oleh tools/make-icons.cjs.
 *   /tools/icon.html?size=512&mask   (mask = ikon "maskable", latar penuh, wajah dalam zon selamat)
 */
import { girlSVG } from '../src/characters/art.js';

const q = new URLSearchParams(location.search);
const size = Number(q.get('size')) || 512;
const mask = q.has('mask');

// Ambil kepala Hana (pose sorak) sahaja daripada lukisan penuh
const hana = girlSVG('hana', 'idle', { expr: 'joy' })
  .replace(/<svg[^>]*>/, '')
  .replace('</svg>', '');
const scale = mask ? 0.62 : 0.8;          // zon selamat maskable ≈ 80% bulatan
const k = (100 * scale) / 80;             // kepala ≈ 80 unit lebar
const tx = 50 - 60 * k;
const ty = 54 - 58 * k;

document.getElementById('icon').innerHTML = `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <defs>
    <radialGradient id="bg" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="#ffd76a"/><stop offset=".55" stop-color="#ffc531"/><stop offset="1" stop-color="#ff9f1c"/></radialGradient>
    <clipPath id="clip"><rect width="100" height="100" rx="${mask ? 0 : 22}"/></clipPath>
  </defs>
  <g clip-path="url(#clip)">
    <rect width="100" height="100" fill="url(#bg)"/>
    <circle cx="50" cy="52" r="${mask ? 34 : 42}" fill="#fff" opacity=".35"/>
    <g transform="translate(${tx} ${ty}) scale(${k})">${hana}</g>
  </g>
</svg>`;
