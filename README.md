# SURiH — Aplikasi Menyurih Kanak-kanak

PWA pendidikan awal (4–6 tahun) yang memfokuskan satu kemahiran: **menyurih**.
Bahasa Melayu · offline-first · tiada backend.

## Menjalankan

Perlukan Node.js 20+.

```bash
npm install
npm run dev       # pelayan pembangunan
npm run build     # bina versi produksi ke dist/
npm run preview   # pratonton versi produksi
npm test          # ujian unit
npm run glyphs    # jana semula data strok rumi/nombor/garisan/bentuk
```

Ujian e2e (perlukan Playwright):
- `node tests/e2e/trace.e2e.cjs` semasa `npm run dev` berjalan (enjin menyurih).
- `npm run build && node tests/e2e/offline.e2e.cjs` (simpanan kekal & mod tanpa internet; memulakan `vite preview` sendiri).

Ikon aplikasi dijana daripada `/tools/icon.html`: `node tools/make-icons.cjs` semasa `npm run dev` berjalan
(perlukan Python + Pillow untuk memampatkan PNG).
Alat penyunting strok: `/tools/stroke-editor.html`; lembaran semakan: `/tools/glyph-sheet.html?m=hijaiyah`,
`/tools/character-sheet.html`
(mod pembangunan sahaja).

## Deploy (GitHub Pages)

Setiap push ke branch `claude/jolly-galileo-2nosj4` menjalankan `.github/workflows/deploy.yml`:
`npm ci` → `npm test` → `npm run build` → terbit `dist/` ke GitHub Pages.
Tetapan sekali sahaja di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Simpanan & offline

- **Kemajuan** (aktiviti siap, bintang, pelekat) disimpan dalam IndexedDB pada peranti; **tetapan** dalam localStorage.
  Jika IndexedDB tidak tersedia → localStorage → memori (aplikasi tetap berfungsi). Data disemak semasa dimuat.
  Tiada data dihantar ke mana-mana pelayan.
- **Ganjaran:** 1 bintang setiap aktiviti baharu yang siap; 13 pelekat (pertama & semua bagi setiap modul,
  ABC besar & kecil). Koleksi di `#/pelekat` (tekan kiraan bintang di skrin utama).
- **Peringatan rehat:** pilihan 10/15/20/30 minit di ruang ibu bapa; masa aplikasi tersembunyi tidak dikira.
- **PWA:** `manifest.webmanifest` + Service Worker (`src/pwa/sw.js`, dijana oleh `tools/pwa-plugin.mjs` semasa bina).
  Semua fail aplikasi disimpan dalam cache selepas lawatan pertama → berfungsi sepenuhnya tanpa internet.
  Versi baharu dipasang di latar belakang dan digunakan apabila aplikasi dibuka semula,
  atau serta-merta melalui butang "Kemas kini sekarang" di ruang ibu bapa.
  Service Worker hanya aktif dalam binaan produksi (bukan `npm run dev`).

## Audio sebutan ABC

Letakkan rakaman di `src/assets/audio/abc/`, satu fail setiap huruf, nama huruf kecil:
`a.mp3`, `b.mp3` … `z.mp3` (juga boleh `.m4a`, `.ogg`, `.wav`). A dan a berkongsi fail yang sama.
Fail dikesan automatik semasa bina; butang "Dengar" hanya muncul bagi huruf yang ada rakaman.
Satu saluran sahaja (bunyi baharu menghentikan bunyi lama) dan mematuhi tetapan Bunyi di ruang ibu bapa.

## Struktur

```
src/
  styles/tokens.css      design tokens (warna, tipografi, jarak, bentuk)
  styles/base.css        komponen asas (butang pelekat, belon, logo, dunia 2.5D)
  styles/screens.css     susun atur setiap skrin (landskap & potret)
  tracing/               ENJIN MENYURIH (lihat docs/tracing-engine.md)
  content/glyphs/        data laluan strok setiap huruf/nombor/bentuk
  content/challenge.js   pembina set Cabaran (5 surihan campuran)
  audio/                 pemain audio satu saluran + pengesanan fail
  assets/audio/abc/      rakaman sebutan huruf (belum dimuat naik)
  ui/                    router, kit HTML, keadaan aplikasi
  characters/            lukisan SVG karakter, pengurus reaksi, animasi
  assets/characters/     imej karakter pilihan (menggantikan SVG jika ada)
  content/modules.js     senarai modul & aktiviti
  screens/               splash, utama, aktiviti, surih, tahniah, pelekat, ibu bapa
  storage/db.js          simpanan kunci–nilai (IndexedDB / localStorage / memori)
  content/stickers.js    senarai pelekat & syarat
  ui/reminder.js         peringatan masa rehat
  pwa/                   templat Service Worker & pendaftaran
public/                  manifest & ikon aplikasi
```

Lihat `docs/design-system.md` untuk peraturan reka bentuk.

## Status fasa

- [x] Fasa 1 — Audit
- [x] Fasa 2 — Sistem UI & design tokens
- [x] Fasa 3 — Enjin menyurih
- [x] Fasa 4 — Modul latihan (hijaiyah perlu pengesahan)
- [x] Fasa 5 — Karakter & animasi (menunggu semakan)
- [x] Fasa 6 — Simpanan kemajuan & offline (menunggu semakan)
- [ ] Fasa 7 — Ujian peranti & prestasi
- [ ] Fasa 8 — Pemasangan & pengedaran
