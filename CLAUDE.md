# SURiH — Peta Projek (baca ini dahulu)

PWA menyurih kanak-kanak 4–6 tahun, Bahasa Melayu, vanilla JS + Vite, offline-first, tiada backend.
Live: https://larifsham99.github.io/SURiH/ (auto-deploy setiap push ke `claude/jolly-galileo-2nosj4`).

## Peraturan kerja (daripada pemilik)
- **Jimat token:** guna peta ini untuk cari fail. Jangan baca seluruh fail — `grep -n` dahulu, kemudian baca baris berkaitan sahaja.
- Ubah **hanya** yang diminta. Jangan semak/bongkar fail lain.
- Tiada ujian besar / tangkapan skrin melainkan diminta. Cukup `npm test` jika logik berubah.
- Jangan commit/push/deploy tanpa arahan khusus (push = deploy).
- Jangan tambah ciri yang tidak diminta tanpa persetujuan.
- Kemas kini peta ini jika menambah/membuang fail.

## Peta fail
| Hendak ubah… | Fail |
|---|---|
| Laluan skrin, permulaan aplikasi | `src/main.js` (route → screens) |
| Skrin: splash / utama / senarai aktiviti / menyurih / tahniah / pelekat / ibu bapa / misi | `src/screens/{splash,home,activities,trace,success,stickers,parent,mission}.js` |
| Kategori menu utama (Tulisan Arab, Huruf ABC, Nombor, Garisan & Bentuk, Permainan Lain) | data `CATEGORIES` + `backPath()` dalam `src/content/modules.js`; skrin `src/screens/category.js` (`/kategori/:id`); kategori 1 modul terus buka `/modul/:id` |
| Menu utama: taman mainan (belon, buih, awan, bunga, siput, rama-rama, manik penunjuk kad) | `src/ui/playground.js` (dipasang oleh `home.js`); gaya `.pg-*` dalam `screens.css`; spec `docs/superpowers/specs/2026-12-08-menu-taman-mainan-design.md` |
| Menu utama: kad "Fokus Sekarang" (kad pertama karusel, ganti kad Sambung; huruf belum siap seterusnya dari aktiviti terakhir) | `focusOf()` dalam `src/screens/home.js`; gaya `.card-focus`, `.focus-*` dalam `screens.css`; ujian `tests/unit/home-greeting.test.js` |
| Menu utama: tetingkap Kemajuan anak (butang 📊 sebelah ⚙, tanpa kunci) | `src/ui/progress-sheet.js` (dibuka oleh `home.js`); gaya `.kd-*` dalam `screens.css` |
| Senarai modul & aktiviti (nama, warna, item) | `src/content/modules.js` (modul `sambung` = hab 4 permainan × 2 peringkat, 50 soalan setiap permainan: P1 2 huruf `SAMBUNG`/`SAMBUNG_EXTRA`/`SURIH_MORE`/`PADAN`, P2 3 huruf `WORDS3`/`PADAN2`, `gapWord()`, `CONNECTS()`; paparan hab dalam `activities.js`); 50 bentuk tambahan (ikon + strok) `src/content/shapes-extra.js` + 142 bentuk bertema & kumpulan tab `src/content/shapes-more.js`; 193 garisan tambahan bertema (8 tab) `src/content/lines-extra.js` |
| Bentuk strok huruf/nombor/bentuk | `src/content/glyphs/*.json` (jana: `npm run glyphs` ← `tools/build-glyphs.mjs`); hijaiyah disunting dengan `tools/stroke-editor.html`; Sambung S1–S51 (P1), S34 + S52–S100 (P2, dijana dari garis tengah fon Naskh, medan `em` = saiz fon) dalam `hijaiyah.json` |
| Set Cabaran | `src/content/challenge.js` |
| Pelekat & syarat | `src/content/stickers.js`, paparan `src/ui/sticker.js` |
| Enjin menyurih | `src/tracing/`: `tracer.js` (komponen), `session.js` (aliran strok; `fitGlyph` → `lineScale` ketebalan & `box` perkataan lebar), `evaluator.js` (penilaian; mod bebas `createFreeStrokeEvaluator` untuk Tulisan Arab: tiada wajib titik mula/arah/urutan, siap bila ≥95% + kedua-dua hujung), `input.js` (sentuhan/stylus), `renderer.js` (kanvas; `computeView` besarkan perkataan lebar Sambung), `geometry.js`, `tracer.css`; pad lakaran bebas `sketch.js` + padanan longgar `sketch-match.js` (Latih & Uji: Tiru/Sendiri/soalan Tulis) — dok: `docs/tracing-engine.md` |
| Misi Karakter (4 misi × 3 langkah) | data `src/content/missions.js`; skrin `src/screens/mission.js` (`/misi`, `/misi/:id`; surih/tahniah dalam misi ikut laluan `/misi/:id/…`); kemajuan `state.missions` |
| Permainan Cantum huruf (seret huruf hijaiyah → bersambung) | skrin `src/screens/join.js` (`/cantum/:m/:i`); item `game: 'join'` dalam `modules.js` (tab `cantum`, J1–J50 P1, J51–J100 P2; pengganggu dari peringkat sama), `playPath()` pilih laluan; gaya `.join-*` dalam `screens.css` |
| Permainan Padan bentuk huruf (awal/tengah/akhir) | skrin `src/screens/match.js` (`/padan/:m/:i`); data `PADAN` (P1), `PADAN2` (P2: perkataan + huruf ditanda `.match-word`/`.match-hl`), `FORMS` dalam `modules.js` (tab `padan`, `game: 'match'`); gaya `.match-*` |
| Permainan Lengkapkan perkataan (huruf hilang) | skrin `src/screens/fill.js` (`/lengkap/:m/:i`); item `game: 'fill'` dalam `modules.js` (tab `lengkap`; P2 `miss` = huruf tengah/akhir bergilir); gaya `.fill-*` |
| Latih & Uji Tulisan Arab (Peta Mahkota, latih tubi 4 peringkat, ujian rawak 10 soalan, syarat dikuasai = 3 betul berturut-turut cubaan pertama, ≥2 jenis soalan & ≥2 sesi; salah → kiraan semula, mahkota pudar; soalan salah diulang di hujung ujian ≤2 kali; 2 soalan semakan huruf set terdahulu; huruf lemah = salah ≥2 / mahkota pudar → 4 pilihan, kad Ulang Kaji 5 soalan `/latih/ulang/uji`, senarai "perlu dibantu" dalam tetingkap Kemajuan) | data & logik `src/content/drill.js`; skrin `src/screens/drill.js` (`/latih`, `/latih/:set/tubi`, `/latih/:set/uji`); kad dalam `category.js` (id `latih` dalam kategori `arab`); kemajuan `state.drill`; gaya `.dr-*`; ujian `tests/unit/drill.test.js` |
| Cabaran Harian Tulisan Arab (60 s; 7 permainan: Tangkap Buih / Pancing Ikan (huruf), Pasang Titik, Tiru Kilat (tulis), Cermin Bentuk, Kereta Api (sambung 2), Kedai Huruf (sambung 3); pengesan kelemahan bertangga huruf→titik→tulis→bentuk→sambung2→sambung3 (3 asas dibuka, seterusnya satu demi satu), soalan baharu setiap hari, semalam vs hari ini, peringkat; TIDAK kira mahkota) | logik `src/content/daily.js`; skrin `src/screens/daily.js` (`/cabaran`); kad dalam `category.js` (id `harian` — BUKAN `cabaran`, itu modul Set Cabaran; kategori `arab`); kad Fokus ikut kelemahan `dailyFocus()` dalam `home.js`; kemajuan `state.daily`; gaya `.dc-*`; ujian `tests/unit/daily.test.js`; spec `docs/superpowers/specs/2026-12-09-cabaran-harian-design.md` |
| Uji Kemahiran ABC (Tahap 1 Surih → Tahap 2 Tiru) | tahap `SKILL_LEVELS` dalam `src/screens/trace.js` (laluan `/uji/:m/:i/:lvl`, mod `blank` enjin); tahniah `/uji/:m/:i/tahniah` → `success.js`; butang dalam `activities.js`; kemajuan `state.skill` |
| Surih & Hidupkan (objek hidup selepas menyurih) | data `src/content/alive.js`; lukisan + animasi `src/ui/alive.js`, `alive.css`; dipapar dalam `success.js` |
| Karakter (lukisan SVG, pose, ekspresi) | `src/characters/art.js`; reaksi/teks galakan `reactions.js`; senarai `meta.js`; API `index.js`; animasi `characters.css`; imej ganti `assets.js` + `src/assets/characters/` |
| Audio | `src/audio/player.js` (satu saluran), `index.js` (kesan fail), `sfx.js` (katalog SFX Web Audio sintetik: bus master, variasi, anti-tindih — tiada TTS/fail), `ui-sfx.js` (SFX global: tekan butang/kad/tab/nav, suis, swoosh tukar halaman); rakaman `src/assets/audio/abc/a.mp3…` |
| Kemajuan, bintang, tetapan | `src/ui/state.js`; simpanan `src/storage/db.js` (IndexedDB/localStorage) |
| Peringatan rehat | `src/ui/reminder.js` |
| Router, komponen HTML (butang, ikon) | `src/ui/router.js`, `src/ui/kit.js` |
| Warna, fon, jarak | `src/styles/tokens.css`; komponen asas `base.css`; susun atur skrin `screens.css` |
| Offline / PWA | `src/pwa/sw.js` (templat), `src/pwa/register.js`, `tools/pwa-plugin.mjs` (jana sw.js semasa bina), `public/manifest.webmanifest`, `public/icons/` (jana: `tools/make-icons.cjs`) |
| Deploy | `.github/workflows/deploy.yml` |
| Ujian | unit `tests/unit/*.test.js` (`npm test`); e2e `tests/e2e/*.e2e.cjs` (Playwright, lihat README) |
| Peraturan reka bentuk | `docs/design-system.md` |

## Fakta penting
- Karakter: Hana (ungu, tengah), Dina (turquoise, kiri), Yaya (merah, kanan), Mimi (kucing biru). Aurat ketat: hijab tutup rambut/leher/dada, handsock tutup jari penuh.
- Maklum balas tidak menghukum: tiada markah rendah / bunyi gagal.
- Surih Tulisan Arab (arahan pemilik 2026-12-08): band surih NIPIS (jangan tebal), mod bebas — tidak wajib ikut titik mula/arah/urutan, tetapi mesti lengkap (≥95% + kedua-dua hujung). ABC/Nombor kekal ikut KSPK.
- **TTS / VO / rakaman suara: DITANGGUHKAN (HOLD)** atas arahan pemilik (2026-12-08). Jangan tambah, ubah atau bergantung pada TTS, suara latar (VO) atau rakaman sebutan dalam ciri baharu sehingga pemilik beri arahan. Kod audio sedia ada dibiarkan seperti asal.
- Status: Fasa 1–6 siap. Fasa 7 (ujian peranti & prestasi) dihentikan atas permintaan pemilik — tunggu arahan.
