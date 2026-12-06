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
    { "d": "M69 31L71 45C66 51 58 55 48 55C38 55 30 53 29 46L29 37" },
    { "dot": [48, 71] }
  ]
}
```

- Kotak koordinat **100 × 100**, (0,0) di kiri atas.
- `d` = laluan SVG **mutlak** sahaja: `M L H V Q C Z`.
- **Titik `M` = titik mula. Arah laluan ditulis = arah menyurih.**
- **Urutan dalam `strokes` = urutan strok.**
- `dot` = titik huruf (contoh titik ب). Kanak-kanak hanya perlu menyentuhnya.
- `npm test` menyemak semua data glif secara automatik (sah, dalam kotak, tiada laluan relatif).

### Sumber data (Fasa 4)

| Modul | Fail | Cara diubah |
|---|---|---|
| Garisan, ABC (A–Z, a–z), Nombor, Bentuk | `garisan/abc/nombor/bentuk.json` | **Dijana**: ubah `tools/build-glyphs.mjs`, kemudian `npm run glyphs` |
| Hijaiyah (30 huruf) | `hijaiyah.json` | Disunting terus (penyunting strok → "Salin JSON") |

- Rumi & nombor mengikut garis panduan gaya KSPK: huruf besar & nombor 14 → 86;
  huruf kecil menaik 10, ketinggian-x 38, garis dasar 72, menurun 94.
- Hijaiyah dikarang di atas fon Noto Naskh Arabic (saiz 72, garis dasar y = 60),
  kemudian **dimuatkan automatik** semasa dipaparkan (`fitGlyph`: dimensi terbesar
  = 80 unit, dipusatkan, pembesaran maksimum 1.8×) supaya huruf kecil seperti ء
  tetap besar untuk disurih. Alat dalaman memaparkan data mentah.
- **Semua 30 huruf hijaiyah perlu disahkan oleh pemilik produk** (bentuk, urutan, arah).
  Hamzah (ء) dan Ya (ي) ialah anggaran awal.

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

Lembaran semakan: `/tools/glyph-sheet.html?m=hijaiyah&grid` (modul: garisan, abc, nombor,
hijaiyah, bentuk). Setiap kad: huruf rujukan fon, strok bernombor, titik mula, anak panah arah.

## Ujian

```bash
npm test                          # ujian unit (geometri, penilai, sesi, fitGlyph, data glif, audio, cabaran)
npm run dev                       # kemudian, di terminal lain:
node tests/e2e/trace.e2e.cjs      # 17 semakan dalam Chromium (jari, stylus, tapak tangan, telefon, ب, Cabaran)
```
