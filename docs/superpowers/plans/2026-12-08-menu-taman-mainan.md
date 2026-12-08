# Menu Taman Mainan — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Menu utama jadi tempat bermain: karusel di tengah, mainan boleh dicuit di latar, bukit taman di bawah.
**Architecture:** Lapisan mainan (`src/ui/playground.js`) dipasang oleh `home.js` di belakang karusel; bukit + manik di atasnya. Logik tulen (peta animasi ikon, had belon) dieksport untuk ujian.
**Tech Stack:** vanilla JS, CSS, SVG; SFX katalog sedia ada (`src/audio/sfx.js`).
**Spec:** `docs/superpowers/specs/2026-12-08-menu-taman-mainan-design.md`

## Global Constraints
- Tiada TTS/VO/bunyi baharu; hanya `sfx()` sedia ada (`pop`, `plip`, `boing`, `tap`, `star`, `scribble`).
- Lukisan CSS/SVG, bukan emoji. Maks 3 belon serentak.
- `prefers-reduced-motion`: mainan statik, tiada belon.
- Tekan kad mesti sentiasa berfungsi (mainan tidak menutup kad).

## Review Focus
- Tab tersembunyi / keluar skrin → pemasa belon berhenti, tiada kebocoran (cleanup dipanggil).
- Telefon pendek (≤ 700px tinggi) → kad tidak bertindih bukit.
- Landskap → bukit & mainan dalam lajur kanan sahaja.
- Cuit berulang-ulang laju → tiada elemen terkumpul (letupan dibuang selepas animasi).
- Pengguna papan kekunci → manik boleh ditekan & mempunyai label.

---

### Task 1: `src/ui/playground.js` + ujian
**Files:** Create `src/ui/playground.js`, `tests/unit/playground.test.js`
**Produces:**
- `iconAnim(moduleId: string) => 'dance'|'wobble'|'spin'|'squig'` — abc/nombor→dance, bentuk→spin, garisan→squig, lain→wobble.
- `MAX_BALLOONS = 3`; `canSpawn(count: number) => boolean` (count < 3).
- `mountPlayground(screenEl, { reduce, cards, onBead }) => { setActive(i), destroy() }` — tambah `.pg` (belon, buih, awan, bunga, siput) & `.pg-top` (rama-rama, manik); jeda bila `document.hidden`.
- [ ] Ujian: `iconAnim('abc')==='dance'`, `iconAnim('bentuk')==='spin'`, `iconAnim('garisan')==='squig'`, `iconAnim('cabaran')==='wobble'`; `canSpawn(2)===true`, `canSpawn(3)===false`.
- [ ] Laksana; `npx vitest run tests/unit/playground.test.js` → PASS.

### Task 2: Sambung ke `home.js` + gaya
**Files:** Modify `src/screens/home.js`, `src/styles/screens.css`, `CLAUDE.md` (peta)
- [ ] Kad: kelas `anim-<iconAnim(id)>` pada `.card-ico`; animasi hanya bila `.focus`.
- [ ] Bila fokus bertukar: watak `.home-cast .char-wrap` dapat `char-hop` bergilir (70ms); `pg.setActive(i)`.
- [ ] Manik ditekan → `scrollIntoView` kad itu. `destroy()` dalam cleanup skrin.
- [ ] CSS: kad di tengah ruang (padding bawah ≈ bukit), bukit/manik/mainan, landskap, reduced-motion.
- [ ] `npm test` → semua PASS; semak satu tangkapan skrin potret.
- [ ] Commit, push ke `claude/affectionate-darwin-ucyhp0`, gabung ke `claude/jolly-galileo-2nosj4`, push, sahkan deploy.
