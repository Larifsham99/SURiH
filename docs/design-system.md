# SURiH — Sistem Reka Bentuk (Fasa 2)

## Bahasa visual: "pelekat 2.5D"
Setiap elemen yang boleh ditekan ialah **pelekat**: isian berwarna, tepi putih tebal,
dan **tapak berwarna gelap** di bawahnya. Apabila ditekan, pelekat turun ke tapaknya
(maklum balas sentuhan yang jelas tanpa bunyi). Ini juga menyambung ke sistem ganjaran
(pelekat koleksi) pada fasa kemudian.

Keberanian visual hanya di satu tempat: **dunia 2.5D** (langit, awan, tiga lapis bukit,
istana samar) pada skrin utama & splash. Ruang menyurih sengaja tenang — kertas krim,
tiada hiasan.

## Warna
| Token | Hex | Guna |
|---|---|---|
| `--hana` | #7B3FE4 | Hana, modul ABC, warna jenama utama |
| `--dina` | #14B8C4 | Dina, modul Hijaiyah |
| `--yaya` | #E8344E | Yaya, modul Nombor |
| `--mimi` | #3D7BF0 | Mimi, modul Bentuk |
| `--orange` | #FF8A2B | modul Garisan |
| `--sun` | #FFC531 | bintang, ganjaran, modul Cabaran, butang utama "Seterusnya" |
| `--cream` | #FFF8EC | latar ruang menyurih |
| `--ink` | #2B2350 | teks (bukan hitam tulen) |

Setiap warna ada `-deep` (tapak pelekat) dan `-soft` (latar skrin modul).

## Tipografi
- **Fredoka** — antara muka (bulat, mesra, mudah dibaca).
- **Andika** — huruf rumi pada jubin & panduan. Direka untuk literasi awal; `a` dan `g` satu tingkat seperti tulisan KSPK.
- **Noto Naskh Arabic** — huruf hijaiyah.

Semua fon disimpan lokal (berfungsi offline).

## Saiz sentuhan
- Butang kanak-kanak ≥ 64px (`--tap-min`), butang ikon 64–84px.
- Jubin aktiviti ≥ 78px.
- Butang diletakkan di luar ruang menyurih.

## Susunan karakter
Dina (kiri) · **Hana (tengah)** · Yaya (kanan) · Mimi. Ketinggian: Hana > Yaya > Dina.
Semua skrin mendapatkan karakter melalui `src/characters/index.js` sahaja.

## Gerakan
- Satu urutan "pop" pada splash; karakter terapung perlahan di skrin utama.
- Animasi sorakan hanya pada skrin kejayaan.
- `prefers-reduced-motion` dihormati.

## Keputusan Fasa 2
- **Skrin 2 (Utama) dan Skrin 3 (Pilihan Modul) digabung** — kad modul terus di halaman
  utama, supaya kanak-kanak hanya perlu satu sentuhan untuk memulakan modul.
- Butang 🔊 hanya muncul untuk modul ABC (satu-satunya audio yang tersedia).
- Elemen bertanda "demo" (kemajuan contoh, butang "Selesai (demo)") hanya wujud dalam
  mod pembangunan dan tidak dibina ke versi produksi.
