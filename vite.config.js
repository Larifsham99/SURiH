import { defineConfig } from 'vite';

// Fasa 2: konfigurasi asas sahaja.
// Service Worker / PWA (vite-plugin-pwa) ditambah pada Fasa 6.
export default defineConfig({
  base: './',
  build: { target: 'es2019', assetsInlineLimit: 0 },
});
