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

## Karakter (Fasa 5)

Lukisan SVG asli dalam `src/characters/art.js`, mengikut lembaran rujukan pemilik produk:

| Karakter | Tudung & pin | Pakaian |
|---|---|---|
| Hana | ungu, pin bintang kuning | kot ungu muda berbintang, seluar ungu |
| Dina | turquoise, pin bunga putih | kot turquoise berbunga, seluar biru, kasut putih |
| Yaya | merah, pin hati | kot merah jambu berhati, seluar merah tua |
| Mimi | kucing biru, muncung & perut putih | kolar dengan bintang kuning |

**Pose gadis:** `idle`, `wave`, `point`, `cheer`, `think`, `cheeks` · **Mimi:** `idle`, `wave`, `cheer`, `sleep`
**Ekspresi:** `smile`, `joy`, `wow`, `wink` (setiap pose ada ekspresi lalai).

**Aurat (disemak oleh ujian unit untuk setiap pose):** tudung menutup kepala, leher, bahu
dan dada; anak tudung membingkai wajah (tiada rambut); lengan panjang; handsock berbentuk
mitten menutup tangan dan jari; kot labuh; seluar panjang.

Semakan visual: `/tools/character-sheet.html` (mod pembangunan).

### Menggantikan dengan imej (pilihan)
Letakkan `src/assets/characters/<id>/<pose>.webp` (atau `.png`/`.avif`), contoh
`hana/cheer.webp`. Imej dikesan automatik dan menggantikan SVG tanpa mengubah skrin.
Pose yang tiada imej akan menggunakan imej `idle` karakter yang sama, supaya gaya tidak
bercampur. Saranan: WebP lut sinar, tinggi ~600px, < 80 KB setiap fail; semak aurat dahulu.

### Reaksi
`react(peristiwa, { host })` dalam `src/characters/reactions.js` memetakan peristiwa enjin
kepada pose, animasi dan frasa. Tiada markah dan tiada perkataan menghukum (diuji).

| Peristiwa | Pose | Contoh frasa |
|---|---|---|
| mula / ulang | idle | "Mula di titik hijau!" |
| mula di tempat salah | point | "Mula di titik hijau!" |
| tersasar | think | "Ikut garisan ya!" |
| strok siap | cheer (lompat) | "Bagus! Teruskan!" |
| cuba semula | wave | "Hampir berjaya!" |
| demo (selepas 2–3 cubaan) | point | "Tengok cara Hana ya!" |
| siap | cheer | "Siap!" |

## Gerakan
- CSS `transform`/`opacity` sahaja. Tiada pustaka animasi.
- Splash: karakter muncul satu demi satu ("pop"); Hana dan Mimi melambai.
- Utama: terapung perlahan, kepala bergoyang sedikit, kelip mata, ekor Mimi bergerak.
- Ruang menyurih: reaksi ringkas (lompat, condong) kemudian kembali ke idle.
  **Animasi karakter dijeda ketika jari menyurih** supaya menyurih kekal lancar.
- Kejayaan: sorakan, Mimi melompat, konfeti ringan (18 kepingan, jatuh sekali).
- `prefers-reduced-motion` dihormati (semua animasi dan konfeti dimatikan).

## Ganjaran & rehat (Fasa 6)
- **Bintang:** 1 bagi setiap aktiviti baharu yang siap. Mengulang aktiviti tidak menambah bintang dan
  tidak pernah mengurangkannya (tiada penalti).
- **Pelekat:** bulat, gaya pelekat 2.5D; jenis "pertama" (siap 1 aktiviti modul) dan "juara" (siap semua).
  Pelekat belum dimiliki ditunjukkan dalam warna pudar dengan nama "?" — tiada ikon kunci atau warna merah.
  Pelekat baharu muncul di skrin tahniah dengan label "Pelekat baharu!".
- **Masa rehat:** tirai lembut dengan Hana melambai dan Mimi tidur, satu butang "Baik!". Tidak menghalang
  ruang ibu bapa; tidak muncul ketika aplikasi tersembunyi.
- **Ikon aplikasi:** kepala Hana (ekspresi gembira) atas latar kuning; versi *maskable* dengan ruang selamat.

## Keputusan Fasa 2
- **Skrin 2 (Utama) dan Skrin 3 (Pilihan Modul) digabung** — kad modul terus di halaman
  utama, supaya kanak-kanak hanya perlu satu sentuhan untuk memulakan modul.
- Butang 🔊 hanya muncul untuk modul ABC (satu-satunya audio yang tersedia).
- Elemen bertanda "demo" (kemajuan contoh, butang "Selesai (demo)") hanya wujud dalam
  mod pembangunan dan tidak dibina ke versi produksi.
