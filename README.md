# SURiH — Aplikasi Menyurih Kanak-kanak

PWA pendidikan awal (4–6 tahun) yang memfokuskan satu kemahiran: **menyurih**.
Bahasa Melayu · offline-first · tiada backend.

## Menjalankan

Perlukan Node.js 20+.

```bash
npm install
npm run dev       # pelayan pembangunan (dengan elemen demo)
npm run build     # bina versi produksi ke dist/
npm run preview   # pratonton versi produksi
```

## Struktur

```
src/
  styles/tokens.css      design tokens (warna, tipografi, jarak, bentuk)
  styles/base.css        komponen asas (butang pelekat, belon, logo, dunia 2.5D)
  styles/screens.css     susun atur setiap skrin (landskap & potret)
  ui/                    router, kit HTML, keadaan aplikasi
  characters/            pengurus karakter + pemegang tempat SVG (Fasa 2)
  content/modules.js     senarai modul & aktiviti
  screens/               splash, utama, aktiviti, surih, tahniah, ibu bapa
```

Lihat `docs/design-system.md` untuk peraturan reka bentuk.

## Status fasa

- [x] Fasa 1 — Audit
- [x] Fasa 2 — Sistem UI & design tokens (menunggu semakan)
- [ ] Fasa 3 — Enjin menyurih
- [ ] Fasa 4 — Modul latihan
- [ ] Fasa 5 — Karakter & animasi
- [ ] Fasa 6 — Simpanan kemajuan & offline
- [ ] Fasa 7 — Ujian peranti & prestasi
- [ ] Fasa 8 — Pemasangan & pengedaran
