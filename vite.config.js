import { defineConfig } from 'vite';
import pwa from './tools/pwa-plugin.mjs';

// PWA offline: plugin kecil sendiri menjana dist/sw.js (tanpa kebergantungan tambahan)
export default defineConfig({
  base: './',
  build: { target: 'es2019', assetsInlineLimit: 0 },
  plugins: [pwa()],
});
