# Menu utama: Karusel + Taman Mainan — reka bentuk ringkas

## Tujuan
Pemilik: menu utama terasa membosankan. Mahu ia jadi **tempat bermain** — anak rasa seronok sebaik sampai.
Demo yang diluluskan: `demo-mainan.html` (konsep 3: karusel Flash Card + mainan boleh dicuit di latar, kad di tengah, bukit taman di bawah).

## Pendekatan (dipilih pemilik)
1. Taman Ajaib (dunia leret penuh) — paling "tempat bermain", kerja terbesar.
2. Kereta Api Pengembaraan — satu metafora kuat, kerja sederhana.
3. **Karusel sekarang + mainan di latar — DIPILIH.** Paling cepat, kekal karusel yang baru dideploy.

## Apa yang dibina
- **Kad**: karusel Flash Card sedia ada, diletak di tengah antara wira (atas) dan bukit (bawah).
- **Ikon kad tengah hidup**: ABC/123 menari, ب bergoyang, Bentuk berpusing, Garisan berliuk, lain-lain bergoyang.
- **Bila kad bertukar**: 4 watak sebenar melompat bergilir (`char-hop` sedia ada), latar tukar warna (sedia ada).
- **Lapisan mainan (boleh dicuit)**: belon naik → pecah jadi bintang; buih → pecah & muncul semula; awan → hujan kecil.
- **Bukit taman di bawah**: manik penunjuk kad (tekan = pergi ke kad), bunga (kembang), rama-rama (pusing + kilauan), siput (masuk cengkerang).

## Panggilan saya (boleh dibetulkan)
- Lukisan mainan guna CSS/SVG, **bukan emoji** — emoji berbeza rupa ikut telefon.
- Bunyi guna katalog SFX sedia ada (`pop`, `plip`, `boing`, `tap`, `star`, `scribble`) — tiada bunyi baharu, tiada TTS/VO.
- Kod lapisan mainan dalam fail baharu `src/ui/playground.js`; gaya dalam `screens.css`; peta CLAUDE.md dikemas kini.
- Prestasi: maksimum 3 belon serentak; mainan berhenti bila tab tersembunyi / keluar skrin.
- `prefers-reduced-motion`: mainan statik, tiada belon naik.
- Landskap: wira kiri; karusel + bukit di lajur kanan.

## Bukan matlamat
Tiada skrin baharu, tiada TTS/VO, tiada perubahan pada aktiviti lain.

## Anti-matlamat
Mainan tidak boleh menghalang kad (tekan kad mesti sentiasa berfungsi); tiada bunyi "gagal"; tidak berat sampai menu tersekat di telefon murah.
