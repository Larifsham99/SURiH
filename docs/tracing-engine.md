# SURiH — Enjin Menyurih (Fasa 3)

Enjin yang sama digunakan oleh semua modul. Kod di `src/tracing/`:

| Fail | Tugas | DOM? |
|---|---|---|
| `geometry.js` | tukar laluan SVG → titik, sampel semula, jarak | tidak |
| `evaluator.js` | nilai SATU strok (titik semak mengikut urutan) | tidak |
| `session.js` | urus beberapa strok bagi satu glif + semakan data | tidak |
| `input.js` | Pointer Events: satu jari, stylus diutamakan | ya |
| `renderer.js` | lukis panduan & dakwat pada Canvas 2D | ya |
| `tracer.js` | API awam `createTracer()` | ya |
| `tracer.css` | titik mula berdenyut, tangan demo | — |

## Format data glif

Fail: `src/content/glyphs/<modul>.json`, kunci = id aktiviti (sama seperti `src/content/modules.js`).

```json
"H2": {
  "dir": "rtl",
  "note": "catatan untuk penyemak",
  "strokes": [
    { "d": "M77 32C79 42 81 50 78 56C74 62 64 64 50 64C36 64 22 63 21 52C20 47 21 43 22 40" },
    { "dot": [48, 83] }
  ]
}
```

- Kotak koordinat **100 × 100**, (0,0) di kiri atas.
- `d` = laluan SVG **mutlak** sahaja: `M L H V Q C Z`.
- **Titik `M` = titik mula. Arah laluan ditulis = arah menyurih.**
- **Urutan dalam `strokes` = urutan strok.**
- `dot` = titik huruf (contoh titik ب). Kanak-kanak hanya perlu menyentuhnya.
- `npm test` menyemak semua data glif secara automatik (sah, dalam kotak, tiada laluan relatif).

## Penilaian (tidak menghukum)

- Setiap strok dipecahkan kepada titik semak (setiap 4 unit).
- Jari mesti melalui titik semak **mengikut urutan**, dalam radius toleransi **9 unit** (mod Mudah), iaitu ~9% saiz kotak.
- Strok mesti dimulakan di **titik hijau**. Jika bermula di tempat lain, titik hijau "melonjak" dan karakter berkata "Mula di titik hijau!".
- Jari **diangkat di tengah** → kemajuan disimpan. Sambung dari titik hijau kecil.
- Jari **tersasar jauh** → dakwat menjadi kelabu, karakter berkata "Ikut garisan ya!". Tiada penalti.
- Sampai ke hujung tetapi **< 80%** titik semak dikena → "Hampir berjaya!" dan strok diulang.
- **2 kali kurang tepat** (atau 3 kali salah titik mula) → demo tangan bayang menunjukkan cara.
- Strok seterusnya boleh **disambung tanpa angkat jari** jika ia bermula di hujung strok sebelumnya.

## Input

- Satu penunjuk aktif sahaja. Jari kedua dan tapak tangan diabaikan.
- Stylus diutamakan: sentuhan jari diabaikan selama 1.5 saat selepas stylus digunakan.
- `touch-action: none` dan pointer capture. Tiada tatal, zum atau menu dalam ruang menyurih.
- Gerakan laju dipadatkan supaya tiada titik semak terlompat.

## Prestasi

- Panduan dilukis semula hanya apabila kemajuan berubah, sekali setiap bingkai paling banyak.
- Dakwat dilukis berperingkat, satu segmen setiap gerakan.
- Bajet piksel: setiap kanvas ≤ ~1.5 juta piksel (DPR dihadkan pada 2).
- Ukuran (Chromium, CPU diperlahankan 6×): pengendali gerakan median 1.3 ms, lukisan panduan median 0.8 ms.

## Alat dalaman

`npm run dev`, kemudian buka `/tools/stroke-editor.html`:
senarai glif, huruf rujukan fon di belakang, grid 10 unit, koordinat di bawah kursor,
uji surih dengan enjin sebenar, butang "Salin JSON". Alat ini tidak dimasukkan ke versi produksi.

## Ujian

```bash
npm test                          # 41 ujian unit (geometri, penilai, sesi, data glif)
npm run dev                       # kemudian, di terminal lain:
node tests/e2e/trace.e2e.cjs      # 15 semakan dalam Chromium (jari, stylus, tapak tangan, telefon)
```
