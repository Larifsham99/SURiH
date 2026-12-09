# Cabaran Harian Tulisan Arab — Reka Bentuk (Peringkat 1)

Tarikh: 2026-12-09 · Status: Peringkat 1 & 2 siap (live)

## Tujuan & sebab
Permainan bermasa yang **seronok dahulu**, tetapi terasnya ialah **pengesan kelemahan**:
setiap hari soalan berubah dan menumpu pada kelemahan anak; bila mahir, ia naik ke
kemahiran seterusnya (huruf → titik → menulis → … → sambungan). Rekod ini juga
menjadikan kad **Fokus Sekarang** di menu utama mencadangkan latihan yang sesuai.

## Matlamat
- Pusingan 60 saat, soalan rawak bercampur jenis, jawab seberapa banyak boleh.
- Popup bintang setiap jawapan betul, kombo, "Rekod baharu!".
- Paparan "Semalam X ⭐ → Hari ini Y ⭐" (naik / sama — tiada perkataan "turun").
- Pengesan kelemahan bertangga; soalan esok ditumpu pada kelemahan hari ini.
- Kad Fokus Sekarang mencadangkan latihan berdasarkan kelemahan.

## Bukan matlamat (Peringkat 1)
- Permainan Pancing Ikan, Cermin Bentuk, Kereta Api Sambung, Kedai Huruf (Peringkat 2).
- Tahap bentuk & sambungan dalam pengesan (Peringkat 2; tangga sudah disediakan).
- Graf 7 hari dalam tetingkap 📊 ibu bapa (belum dipersetujui).
- TTS / suara / rakaman (DITANGGUHKAN oleh pemilik).

## Anti-matlamat (gagal walaupun "berfungsi")
- Anak rasa kalah atau tertekan: tiada "game over", tiada bunyi gagal, tiada ranking dengan orang lain, peringkat tidak pernah turun.
- Markah Cabaran mempengaruhi mahkota Latih & Uji — **dilarang** (keputusan pemilik).

## Kekangan
- Vanilla JS + Vite, offline, tiada backend; kemajuan dalam `state` (`src/ui/state.js`) disimpan melalui `src/storage/db.js`.
- Surih Tulisan Arab: band nipis, mod bebas (rujuk CLAUDE.md).
- Kanak-kanak 4–6 tahun: sasaran sentuh besar, teks minimum.

## Pendekatan (dipilih: B)
- A. Bina semua 7 permainan sekali gus — lambat, risiko buat semula.
- **B. Berperingkat (DIPILIH):** Peringkat 1 = enjin + 3 permainan; Peringkat 2 = 4 permainan lagi + tahap bentuk/sambung. Pemilik boleh nilai awal.
- C. Guna paparan soalan Latih sedia ada dalam pemasa — cepat tetapi kurang seronok.

## Keputusan pemilik
- Keseronokan dahulu, pengesan kelemahan sebagai teras.
- Tambah jenis permainan simulasi berkaitan (senarai 7 diterima).
- Tidak dikira untuk mahkota.
- Bina mengikut pendekatan B.

## Reka bentuk

### Fail
| Fail | Isi |
|---|---|
| `src/content/daily.js` | logik tulen: tangga, rekod, pemilihan soalan, markah, peringkat, cadangan Fokus (nama `daily` kerana `challenge.js` sudah dipakai oleh Set Cabaran) |
| `src/screens/daily.js` | skrin `/cabaran`: mula → main 60 s → keputusan |
| `src/ui/state.js` | medan baharu `state.daily` (+ simpan/muat) |
| `src/screens/category.js` | kad "Cabaran Harian" dalam kategori `arab` (sebelah kad Latih) |
| `src/main.js` | laluan `/cabaran` |
| `src/screens/home.js` | kad Fokus guna cadangan kelemahan |
| `screens.css` | gaya `.dc-*` (buih, titik, popup bintang, kombo) |
| `tests/unit/daily.test.js` | ujian logik |
| `CLAUDE.md` | tambah baris peta fail |

### Tangga kemahiran
`TIERS = ['huruf', 'titik', 'tulis', 'bentuk', 'sambung2', 'sambung3']`
Peringkat 1 hanya aktifkan 3 pertama; 3 lagi dikunci sehingga Peringkat 2.

### Permainan Peringkat 1
1. **Tangkap Buih** (`huruf`) — 5–6 buih terapung perlahan, satu huruf sasaran di atas; ketuk buih yang sama. Pengganggu diutamakan huruf serupa bentuk (guna `samaChoices` dari `drill.js`).
2. **Pasang Titik** (`titik`) — huruf tanpa titik (rangka) + dulang titik 1/2/3; seret kumpulan titik ke atas atau bawah huruf. Betul = bilangan & kedudukan betul (data `DOTS` dari `drill.js`; huruf tanpa titik tidak dipilih untuk jenis ini).
3. **Tiru Kilat** (`tulis`) — huruf dipapar 3 s, hilang, anak lakar bebas (guna `createSketch` + `sketch-match.js` seperti peringkat Tiru dalam `drill.js`). **Pemasa berhenti** semasa menulis. Had 2 soalan Tiru setiap pusingan.

### Kolam huruf
Hanya huruf yang anak sudah diperkenalkan: huruf dalam set Latih yang tubinya tamat (`state.drillTrained`) atau huruf Hijaiyah yang sudah disurih. Jika kosong → huruf Set 1.

### Rekod & pengesan kelemahan
`state.daily = { rec: { [tier]: { [hurufId]: [1,0,1,…] } }, days: { 'YYYY-MM-DD': { best, plays } }, stars, bestEver }`
- Setiap jawapan menambah 1/0 pada rekod huruf × tahap (simpan 5 terakhir).
- **Huruf lemah** dalam tahap = ≥2 salah dalam 5 terakhir.
- **Tahap mahir** = setiap huruf dalam kolam sudah dijawab ≥3 kali dalam tahap itu dan tiada yang lemah.
- **Tahap semasa** = tahap aktif pertama yang belum mahir.
- `days` disimpan 30 hari terakhir sahaja.

### Pemilihan soalan
Penjana rawak bertitik semaian daripada tarikh + bilangan main hari itu → soalan hari ini berbeza dari semalam; main semula hari sama juga berbeza.
Campuran: ~60% huruf lemah (mana-mana tahap aktif), ~25% tahap semasa, ~15% jenis permainan lain (kepelbagaian — supaya anak baharu tidak hanya dapat satu jenis; diubah selepas semakan pelayar). Jika tiada huruf lemah, bahagiannya pergi ke tahap semasa. Elak huruf sama dua kali berturut.

### Markah & sambutan
- Betul: +1 ⭐ dengan popup bintang terbang ke kaunter. 3 betul berturut → kombo, setiap jawapan betul seterusnya +2 ⭐ dengan percikan. Kombo tamat bila salah.
- Salah: jawapan betul ditunjuk ~1 s (lembut), terus soalan seterusnya. Tiada bunyi gagal.
- SFX guna `sfx.js` sedia ada (tiada fail audio baharu).
- Tamat masa: skrin keputusan — jumlah ⭐, "Semalam X → Hari ini Y" (rekod terbaik hari terakhir dimainkan vs hari ini), "Rekod baharu!" jika melebihi `bestEver`, peringkat semasa, butang Main Lagi / Kembali.
- **Peringkat** ikut jumlah ⭐ terkumpul (tidak turun): Perintis (0) → Pahlawan (50) → Juara Huruf (150) → Bintang Hijaiyah (300).

### Kad Fokus Sekarang
`dailyFocus(state)` dalam `daily.js` pulangkan cadangan bila ada huruf lemah:
- `huruf`/`titik` lemah → kad "ب ت perlu latihan" → buka `/latih/:set/tubi` untuk set yang mengandungi huruf paling lemah.
- `tulis` lemah → buka surih Hijaiyah huruf itu (`/surih/hijaiyah/:i`).
Jika tiada kelemahan → kad Fokus kekal seperti sekarang (`focusOf`). Jika anak belum main Cabaran hari ini, tambah butang kecil "Cabaran Harian" pada kad.

### Ujian
`tests/unit/daily.test.js`: rekod 5 terakhir, huruf lemah, tahap mahir/semasa, campuran soalan (semaian tetap), penjana hari berbeza, markah kombo, peringkat, `dailyFocus`. Jalankan `npm test`. Tiada e2e/tangkapan skrin melainkan diminta.

## Diserahkan kepada pembina
Animasi tepat buih/popup, saiz & warna (ikut `docs/design-system.md`), teks galakan (guna `reactions.js` bila sesuai).

## Keputusan saya (boleh diubah pemilik)
- 60 s; kombo bermula pada 3; had Tiru 2 per pusingan; ambang lemah 2/5; ambang peringkat 50/150/300.
- Boleh main berulang kali sehari; "semalam vs hari ini" guna markah terbaik setiap hari.
- Kolam huruf ikut apa yang sudah diperkenalkan.

## Peringkat 2 (siap 2026-12-09)
- Semua 6 tahap aktif. 3 asas (huruf, titik, tulis) sentiasa dibuka; bentuk → sambung2 → sambung3 dibuka satu demi satu (sehingga satu selepas tahap semasa).
- 🐟 Pancing Ikan: paparan ganti Tangkap Buih untuk tahap huruf (50/50).
- 🪞 Cermin Bentuk (bentuk): pilih bentuk awal/tengah/akhir; bar kedudukan RTL. Hanya huruf bersambung.
- 🚂 Kereta Api (sambung2): perkataan 2 huruf dari `JOIN_SET`; seret gerabak ke slot (kanan = huruf pertama) + 1 pengganggu.
- 🏪 Kedai Huruf (sambung3): perkataan `WORDS3`, huruf sasaran hilang (`gapWord`), seret huruf ke bakul.
- Kelemahan bentuk/sambungan → kad Fokus buka hab Sambung Huruf (`/modul/sambung`).
