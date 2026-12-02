# Tahap 7b — Matriks Uji Regresi, Responsif, & Aksesibilitas (`docs/acceptance-052/06-test-matrix.md`)

> Seluruh metrik di bawah berasal langsung dari eksekusi **pasca-perbaikan kode terakhir** (`task-5231` untuk suite Node/statis & `task-5190` untuk Chrome Headless CDP terhadap bundel Web `dist/` + API `lanjut_dev`).

---

## 1. Pemeriksaan Statis, Kontras, & Gerbang Keamanan (§9.1)

| Pemeriksaan / Perintah | Hasil | Rincian Terukur |
|---|---|---|
| `npx tsc --noEmit` | **Lulus (`exit 0`)** | `0` galat tipe TypeScript di seluruh aplikasi klien |
| `node server/tools/kontras-token.js` | **Lulus (`exit 0`)** | Mode Terang: `38` pasangan `0` gagal · Mode Gelap: `38` pasangan `0` gagal |
| `node server/tools/audit-siap-tester.js` | **Lulus (`exit 0`)** | Rute Alat Belajar v1: `0/17` terjangkau saat `ALAT_BELAJAR=0`; `18/18` rute v1 dalam shell gelap aman; `3/3` jalur disetujui; `ai_aktif='0'`, `event_sekolah_aktif='0'` |
| `node server/tools/periksa-sql.js` | **Terblokir Terklasifikasi (`exit 1`)** | `3` temuan kata kunci SQL di komentar dokumentasi lama (`app.js:63`, `butir-bukti.rute.js:9,12`); **`0` pelanggaran baru** & seluruh query tabel pribadi menyertakan `pengguna_id`/`pemilik_id` |
| `node server/tools/periksa-gerbang-rilis.js` | **Terblokir Disengaja (`exit 1`)** | `22` pemblokir rilis (`19` `[ISI]` kebijakan privasi + `3` teks DRAF) + peringatan `148` tanda DRAF pada `42` berkas |

---

## 2. Klasifikasi Lengkap Rangkaian Uji Terautomasi (`npm test`, §9.2)

- **Perintah:** `NODE_ENV=test DB_NAME=lanjut_test LEWATI_TES_LUAR_REPO=1 npm test`
- **Ringkasan Pasca-Edit (`full_test_052_post.log`):** **`1.581` tests · `219` suites · `1.531` pass · `8` fail · `0` cancelled · `42` skipped · `duration_ms 231.952,80 ms` (`~232 s`)**
- **Regresi Baru dari Task 048–052:** **`0`** (suite terarah pasca-perbaikan [`jalur-tujuan.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/jalur-tujuan.test.js), [`butir-pribadi.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/butir-pribadi.test.js), [`pathways-050.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/pathways-050.test.js), [`perbaikan-kritis-048.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/perbaikan-kritis-048.test.js), [`migrasi-langkah-tujuan-050.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/migrasi-langkah-tujuan-050.test.js), [`refinement-051.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/refinement-051.test.js), dan [`benih-dummy.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/benih-dummy.test.js) seluruhnya lulus **`75/75`**).

### Klasifikasi 8 Kegagalan Historis / Lingkungan (`0` Regresi Baru)

| # | Lokasi Tes Gagal | Penyebab Nyata (Terkonfirmasi dari Log) | Klasifikasi |
|---|---|---|---|
| 1 | `tests\discover.test.js:262:1` (`:280`) | Membandingkan `jalur draf tidak disebut namanya (K37)` terhadap `[]`, sementara [`jalur-minat.json`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/data-konten/jalur-minat.json) sudah disetujui PO pada Task 050 (`DISCOVER` tetap `0`) | **Baseline historis pra-Task 050** |
| 2 | `tests\fondasi-desain-v2.test.js:415:3` (`:421`) | Menolak [`app/+not-found.tsx`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/+not-found.tsx) yang sengaja dibuat di `LANJUT_046` dengan token/komponen v2 agar halaman 404 mendukung Light/Dark | **Baseline historis pra-LANJUT_046** |
| 3 | `tests\info-penting-tanggal.test.js:166:3` | `ENOENT` mengakses `..\LANJUT_App\components\screens\LinimasaScreen.tsx` (garis bawah lama), sedangkan folder kerja aktual `LANJUT - App` | **Environment / path historis** |
| 4 | `tests\kebijakan-privasi.test.js:1:1` | Gagal `ENOENT` pada path hardcoded `LANJUT_App` | **Environment / path historis** |
| 5 | `tests\konten-banner.test.js:328:3` | `ENOENT` mengakses `..\LANJUT_App\components\screens\LinimasaScreen.tsx` | **Environment / path historis** |
| 6 | `tests\perbaikan-mode-gelap-039.test.js:284:3` | Mengecek `git status --short server/src === ''`; gagal karena perubahan uncommitted Task 050 + [`transaksi-pengguna.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/transaksi-pengguna.js) ada di working tree | **Freeze guard historis (working tree uncommitted)** |
| 7 | `tests\rekam-jejak-v2.test.js:427:3` | Mengecek `git status --short server/src === ''` (sama dengan #6) | **Freeze guard historis (working tree uncommitted)** |
| 8 | `tests\server-hapus-samarkan-035.test.js:548:3` | Mengecek tidak boleh ada migrasi baru (`?? server/src/db/migrasi/034_langkah_tujuan_inklusif.sql` milik Task 050) | **Freeze guard historis (migrasi `034` uncommitted)** |

### Klasifikasi 42 Tes Dilewati (*Skipped*)

- **`41` tes** dilewati eksplisit melalui `LEWATI_TES_LUAR_REPO=1` (`Gagal karena path luar repo hilang: 0`) karena repositori/berkas luar repo (`MVP-PWA`, `docs/salinan-teks-lanjut.md`, `landing/`, `lembar-isian-fakta`, `skenario-ai.md`, dll.) tidak berada dalam direktori proyek ini.
- **`1` tes (`modul.test.js`)** dilewati karena keterbatasan hak MySQL untuk membaca indeks `FULLTEXT` InnoDB (`ER_SPECIFIC_ACCESS_DENIED_ERROR`, pemeriksaan manual).

---

## 3. Matriks Responsif Browser 6 Viewport × 2 Mode + Zoom 200% (`verify_052_results.json`, §9.3)

| Dimensi Uji | Cakupan Layar | Mode | Total Pengukuran | Horizontal Overflow (`>0px`) | Target Sentuh `<44px` | Status |
|---|---|---|---|---|---|---|
| **Mobile Ekstra Sempit** (`360×480`) | 5 rute MVP (`/arah-saya`, `/langkah-saya`, `/jejak-waktu`, `/jalur-tujuan`, `/akun`) | Terang & Gelap | `10` | **`0`** | **`0`** (`10..24` target/layar) | **Lulus** |
| **Mobile Kecil** (`360×800`) | 5 rute MVP | Terang & Gelap | `10` | **`0`** | **`0`** (`10..24` target/layar) | **Lulus** |
| **Mobile Modern** (`390×844`) | 5 rute MVP | Terang & Gelap | `10` | **`0`** | **`0`** (`10..24` target/layar) | **Lulus** |
| **Tablet Portrait** (`768×1024`) | 5 rute MVP | Terang & Gelap | `10` | **`0`** | **`0`** (`11..25` target/layar) | **Lulus** |
| **Desktop** (`1280×800`) | 5 rute MVP | Terang & Gelap | `10` | **`0`** | **`0`** (`11..25` target/layar) | **Lulus** |
| **Desktop Lebar** (`1440×900`) | 5 rute MVP | Terang & Gelap | `10` | **`0`** | **`0`** (`11..25` target/layar) | **Lulus** |
| **Zoom 200% (`640×400`) + `reduced_motion: reduce`** | 5 rute MVP | Terang | `5` | **`0`** | **`0`** (`7..24` target/layar) | **Lulus** |
| **Total Pengukuran Browser Nyata** | — | — | **`65`** | **`0`** | **`0`** | **100% Lulus** |

- Warna latar terukur konsisten per mode: Mode Terang `rgb(255, 255, 255)` (`#FFFFFF`), Mode Gelap `rgb(12, 27, 51)` (`#0C1B33`), dengan landmark `<main>` terdeteksi (`hasMain: true`) di **`65/65`** pengukuran.

---

## 4. Audit Regresi Aksesibilitas CDP AX-Tree (§9.3)

| Rute Desktop (`1280×800`) | Jumlah `<h1>` | Heading Kosong | Landmark | Elemen Interaktif Tanpa Nama | Hasil |
|---|---|---|---|---|---|
| `/arah-saya` | `1` (`Halo, Siswa Multi Jalur 052`) | `0` | `main`, `navigation` | `0` | **Lulus** |
| `/langkah-saya` | `1` (`Langkah Saya`) | `0` | `main`, `navigation` | `0` | **Lulus** |
| `/jejak-waktu` | `1` (`Jejak Waktu`) | `0` | `main`, `navigation` | `0` | **Lulus** |
| `/jalur-tujuan` | `1` (`Jalur Saya`) | `0` | `main`, `navigation` | `0` | **Lulus** |
| `/akun` | `1` (`Akun & Privasi`) | `0` | `main`, `navigation` | `0` | **Lulus** |

> **Catatan Keterbatasan Cakupan:** Uji *VoiceOver* iOS, *TalkBack* Android, dan build APK/IPA pada perangkat seluler fisik belum dilakukan dari lingkungan Windows CLI (`REL-03` di [`07-release-blockers.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/07-release-blockers.md)).
