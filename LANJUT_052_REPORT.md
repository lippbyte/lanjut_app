# Laporan Task 052 — Regresi Lengkap, Integritas Data, & Penilaian Kesiapan Produk (`LANJUT_052_REPORT.md`)

> **Tanggal Evaluasi:** 2026-12-02  
> **Branch:** `lanjut-v2-dev` (`HEAD 9477371`, 42 commit di depan `main c2f9a62`)  
> **Status Kesiapan Produk:** **Level 2 — Internal Testing Ready** *(Belum Level 3 / Belum Level 4)*  
> **Dokumentasi Rinci:** [`docs/acceptance-052/`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/09-release-readiness.md) (`00` s.d. `09`)

---

## 1. Ringkasan Hasil

- **Fungsi Inti MVP:** Seluruh alur autentikasi (`AUTH-01` s.d. `AUTH-15`), empat pilar navigasi v2 (*Arah Saya*, *Langkah Saya*, *Jejak Waktu*, *Jalur Saya*), kesetaraan tiga jalur (*Melanjutkan Pendidikan*, *Bekerja*, *Wirausaha*), pengelolaan *Akun & Privasi* (`CF-01` s.d. `CF-12`), dan skenario 4 persona (*Belum Tahu*, *Ingin Kuliah*, *Ingin Bekerja*, *Multi-Jalur*) berjalan konsisten end-to-end di Google Chrome Headless atas bundel produksi lokal `dist/` + API MySQL `lanjut_dev` tanpa galat konsol tak terduga (`0`), tanpa JS `pageerror` (`0`), tanpa HTTP `5xx` (`0`), dan tanpa panggilan API ke fitur mati (`0`).
- **Tampilan, Responsif, & Aksesibilitas:** `npx tsc --noEmit` lulus (`0` error); kontras token Light (`38/38`) dan Dark (`38/38`) lulus; matriks responsif **`6` viewport × `2` mode (`60` pengukuran) + `5` pengukuran Zoom 200% (`640×400`) + reduced motion** mencatat **`0` horizontal overflow** dan **`0` target sentuh `<44 px`**; AX-Tree pada 5 layar desktop mencatat **`0` kontrol interaktif tanpa nama**, `1` `<h1>` per halaman, dan landmark `main` + `navigation`.
- **Perbaikan Bug Selama Task 052:** Audit integritas API menemukan kerentanan konkurensi *TOCTOU* (`Promise.all` 2x `POST /api/v1/tujuan` identik sempat lolos `[201, 201]`). Diperbaiki secara atomik menggunakan transaksi berseri per akun (`FOR UPDATE`) pada `tujuan` dan `butir-pribadi` tanpa mengubah skema, dan teruji kembali mengembalikan `[201, 409]` (`TUJUAN_SUDAH_ADA` & `LANGKAH_SUDAH_ADA`).
- **Rangkaian Tes & Status Rilis:** Dari `1.581` tes (`219` suites) di `npm test` (`LEWATI_TES_LUAR_REPO=1`), `1.531` lulus, `42` dilewati transparan, dan `8` gagal karena baseline/path historis serta status working tree uncommitted (**`0` regresi baru**). Produk memenuhi **Level 2 — Internal Testing Ready**; belum layak Level 3 (*Controlled User Testing Ready*) karena persetujuan hukum peserta di bawah 18 tahun (`INV-02`, `INV-13`) dan 22 pemblokir gerbang rilis masih berstatus `Open`.

---

## 2. Kondisi Repository

Rincian lengkap ada di [`00-environment-audit.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/00-environment-audit.md).

- **Branch & Working Tree:** `lanjut-v2-dev` memuat perubahan uncommitted sah dari Task 044–051 (`app/+not-found.tsx`, `components/screens/v2/*`, `server/data-konten/jalur-minat.json`, migrasi `034`, `LANJUT_044..051_REPORT.md`, dll.). Tidak ada reset/checkout dilakukan.
- **Pemisahan Perubahan Task 052:** Hanya menambah [`docs/acceptance-052/*`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/06-test-matrix.md), [`LANJUT_052_REPORT.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/LANJUT_052_REPORT.md), perbaikan konkurensi atomik ([`transaksi-pengguna.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/transaksi-pengguna.js), [`tujuan.repo.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/tujuan/tujuan.repo.js), [`tujuan.layanan.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/tujuan/tujuan.layanan.js), [`butir-pribadi.repo.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/butir-pribadi/butir-pribadi.repo.js), [`butir-pribadi.layanan.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/butir-pribadi/butir-pribadi.layanan.js)), serta dua pengujian serentak pada [`jalur-tujuan.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/jalur-tujuan.test.js) dan [`butir-pribadi.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/butir-pribadi.test.js). Skrip uji sementara & log hanya disimpan di direktori scratch di luar repositori.

---

## 3. Kondisi Lingkungan

- **Basis Data (`lanjut-dev-mysql-dev-1`, MySQL 8.0 di `127.0.0.1:3309`):**
  - `lanjut_dev`: `35` tabel, `34` migrasi terpasang, `19` akun sintetis/demo (`0` data pengguna produksi). Akun uji E2E Task 052 dibersihkan tuntas di blok `finally` (`REMAINING: []`).
  - `lanjut_test`: `35` tabel, `34` migrasi terpasang, `16.451` akun sintetis `uji_*`.
  - Kedua DB mengunci `ai_aktif = '0'`, `event_sekolah_aktif = '0'`, `persetujuan_versi_kebijakan = '1'`, `persetujuan_versi_min_ortu = '1'`, serta memuat 3 jalur `jalur_minat` berstatus `'disetujui'`.
- **Env & Bundel Web (`dist/`):**
  - `scripts/web-dev.js` menyetel `EXPO_NO_DOTENV=1` sehingga dev lokal terisolasi dari root `.env` (`lanjut.smkn4bdg.sch.id`). Bundel `dist/` aktif terverifikasi menunjuk `localhost:4000` (`hasProdUrl: false`, `hasLocalhost4000: true`).
  - `pagar-tujuan.js` dan `server/src/config/env.js` menolak DB non-lokal, nama DB produksi `lanjut_db*`, `CORS_ORIGINS=*`, maupun `TRUST_PROXY=true` secara paksa.

---

## 4. Pengujian yang Dijalankan

Rencana pengujian pada [`01-regression-plan.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/01-regression-plan.md) dijalankan pasca-perbaikan kode terakhir:

1. **Pemeriksaan Statis & Keamanan:** `npx tsc --noEmit`, `kontras-token.js`, `audit-siap-tester.js`, `periksa-gerbang-rilis.js`, `periksa-sql.js`.
2. **Suite Uji Otomatis Terarah (`7` file):** `jalur-tujuan.test.js`, `butir-pribadi.test.js`, `pathways-050.test.js`, `perbaikan-kritis-048.test.js`, `migrasi-langkah-tujuan-050.test.js`, `refinement-051.test.js`, `benih-dummy.test.js`.
3. **Suite Uji Otomatis Penuh:** `NODE_ENV=test DB_NAME=lanjut_test LEWATI_TES_LUAR_REPO=1 npm test` (`1.581` tes di `219` suites).
4. **Probe Backend & Migrasi (`verify_052_backend.js`):** uji `lanjut_test_mig052` (`001..033` + data lama → `034` → `migrasi-turun/034` → `034` ulang), runtime security headers (`5500` & `4000`), edge cases konkurensi, ekspor JSON, fitur nonaktif, dan verifikasi DB sesudah `DELETE /pengguna/saya`.
5. **Browser E2E & Aksesibilitas Nyata (Google Chrome Headless via Playwright CDP):** `AUTH-01..15`, 4 Persona, `CF-01..12`, *Back/Forward*, rute nonaktif & `404`, `6×2` matriks responsif (`60` pengukuran), Zoom 200% (`5` pengukuran) + `reduced_motion: reduce`, AX-Tree 5 rute, dan pemantauan konsol/jaringan/5xx.

---

## 5. Pengujian yang Tidak Dapat Dilakukan

- **Pengujian Perangkat Seluler Fisik (Android & iOS, *TalkBack* & *VoiceOver*, Build Keystore Rilis):** Lingkungan uji hanya tersedia pada Windows + browser Chrome Headless; pengujian layar nyata iOS/Android & `withKeystoreRilis` menjadi syarat [`REL-03`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/07-release-blockers.md).
- **Verifikasi Runtime Server Produksi Aktual (HTTPS / Nginx / VPS / Backup DB):** Hanya diperiksa secara statis pada `Dockerfile`, `docker-compose.yml`, `serve.json`, dan `nginx.conf.example` ([`REL-04`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Profesional/LANJUT%20-%20App/docs/acceptance-052/07-release-blockers.md)).
- **`41` Asersi Repo Eksternal (`MVP-PWA`, `landing`, dokumen salinan eksternal) & `1` Inspeksi Indeks FULLTEXT (`modul.test.js`):** Dilewati secara transparan karena repositori/berkas luar repo tidak hadir di direktori workspace dan pembatasan hak privilege MySQL lokal untuk tabel `INNODB_FT_INDEX_TABLE`.
- **Pengujian Siswa Nyata:** Dilarang tanpa keputusan hukum `INV-02`/`INV-13` dan persetujuan PO atas [`08-usability-test-plan.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Profesional/LANJUT%20-%20App/docs/acceptance-052/08-usability-test-plan.md).

---

## 6. Hasil Seluruh Suite

Rincian penuh tersaji pada [`06-test-matrix.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/06-test-matrix.md).

| Suite / Gerbang | Total / Metrik | Hasil | Keterangan |
|---|---|---|---|
| Suite terarah pasca-perbaikan (7 berkas) | `75` tes · `10` suites | **`75` pass · `0` fail · `0` skip** | Termasuk regresi `Promise.all` `[201, 409]` |
| Full `npm test` (`LEWATI_TES_LUAR_REPO=1`) | `1.581` tes · `219` suites · `231.95s` | **`1.531` pass · `8` fail · `42` skip** | **0 regresi baru.** `8` gagal terklasifikasi (`discover` K37 pra-050, `fondasi-desain-v2` vs `+not-found`, 3x path hardcoded `LANJUT_App`, 3x freeze guard working tree uncommitted Task 050/052) |
| `npx tsc --noEmit` | Seluruh klien TS/TSX | **Lulus (`0` error)** | — |
| `kontras-token.js` | `38` Terang + `38` Gelap | **Lulus (`0` gagal)** | Seluruh pasangan memenuhi ambang WCAG AA |
| `audit-siap-tester.js` | Batas kata, shell gelap, saklar, konten DB | **Lulus (`exit 0`)** | 0 ungu, 0/17 v1 saat `ALAT_BELAJAR=0`, `ai_aktif='0'`, jadwal seleksi 2027 segar (`5` hari) |
| `periksa-sql.js` | Seluruh `server/src/` | **`exit 1` (3 komentar lama)** | Hanya 3 komentar dokumentasi lama (`app.js:63`, `butir-bukti.rute.js:9,12`); **0 pelanggaran kode baru** |
| `periksa-gerbang-rilis.js` | Gerbang Pra-Rilis | **`exit 1` (`22` pemblokir)** | Preserved 100%: `19` `[ISI]` + `3` bundel DRAF |

---

## 7. Hasil E2E

Teruji pada Chrome Headless atas `http://127.0.0.1:5500` + `http://localhost:4000` (rinci pada [`04-cross-feature-testing.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/04-cross-feature-testing.md) & [`06-test-matrix.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/06-test-matrix.md)):

- **`AUTH-01` s.d. `AUTH-15`:** **10/10 kelompok uji lulus**, mencakup pengantar ber-keyboard, registrasi tanpa `prodi_impian`, opsi *Belum tahu*, penolakan sandi salah (`401`), sesi persistent vs *ephemeral* (`tetap_masuk` mati tidak menyisakan token di `localStorage`), pencabutan token (`401` redirect bersih), pesan kegagalan jaringan backend mati, keluar, penjagaan rute terlindungi, dan hapus akun + penolakan login ulang.
- **Navigasi & History:** Browser *Back/Forward* akurat, `404` terpadu berfungsi, rute Alat Belajar v1 teralihkan ke `/arah-saya`, rute `DISCOVER=0`/`PORTOFOLIO=0` tidak masuk bundel Web (tampil aman sebagai `+not-found` tanpa membocorkan data).
- **Responsif & Aksesibilitas:** **`60/60`** matriks `6` viewport × `2` mode dan **`5/5`** Zoom 200% (`640×400`, `reduced_motion: reduce`) mencatat **`0` overflow** dan **`0` target sentuh `<44px`**; AX-Tree desktop mencatat **`0` kontrol tanpa nama** dan `1` `<h1>` per rute.

---

## 8. Hasil Cross-Feature

Seluruh **`CF-01` s.d. `CF-12`** terverifikasi lulus di Chrome nyata & MySQL:
- Pilihan arah (`Belum tahu`, `Melanjutkan Pendidikan`, `Bekerja`, `Wirausaha`, maupun kombinasi multi-jalur) konsisten di *Arah Saya*, *Jalur Saya*, dan *Langkah Saya* (`CF-01`, `CF-02`).
- Penambahan langkah terkurasi maupun kustom yang ditautkan ke tujuan memperbarui progres tujuan di *Jalur Saya* (`1/2 langkah`), termasuk migrasi otomatis ke versi baru saat tujuan diperbarui (`CF-03`, `CF-04`).
- Siklus *Tunda* ↔ *Aktifkan lagi* langkah (`CF-05`, `CF-06`), penandaan *Fokus* (`CF-07`), pengarsipan *Hentikan* → *Selesai & dihentikan* → *Lanjutkan lagi* dengan *Riwayat* versi utuh (`CF-08`, `CF-09`), pengosongan `prodi_impian` (`CF-11`), ubah profil + unduh data JSON (`CF-10`), dan persistensi setelah reload (`CF-12`) seluruhnya teruji berhasil.

---

## 9. Hasil Integritas Data

Rincian penuh pada [`02-data-integrity.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/02-data-integrity.md):

- Edge case bisnis lulus penuh (`409` duplikat beruntun & serentak `[201, 409]`, idempotensi templat `200`, mutual-exclusive `tunda`/`selesai`, pemblokiran mutasi atas tujuan non-aktif `409`, migrasi langkah saat versi baru dibuat, validasi input `[400, 404, 400]`, otorisasi `401`/`404`).
- Audit migrasi `034` pada `lanjut_test_mig052`: maju `034` menjaga baris `mapel_tka` lama & mengisi `jalur_minat_id = 'melanjutkan'`; `migrasi-turun/034` bersih namun bersifat destruktif bagi baris ber-`prodi_id NULL` sehingga wajib cadangkan DB sebelum rollback di lingkungan data nyata.
- `DELETE /api/v1/pengguna/saya` menyisakan **`0` baris di seluruh 8 tabel** segera sesudah eksekusi dan token lama langsung tertolak `401`.

---

## 10. Hasil Keamanan dan Privasi

Rincian penuh pada [`03-security-privacy-review.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Profesional/LANJUT%20-%20App/docs/acceptance-052/03-security-privacy-review.md):

- Security headers Web (`CSP`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`) dan API Express (`helmet`, `X-Powered-By` dinonaktifkan, penolakan origin CORS asing `Access-Control-Allow-Origin: null`) terverifikasi aktif di runtime lokal.
- JSON ekspor `GET /api/v1/pengguna/saya/ekspor` lengkap `19` kunci dan tidak pernah mengekspor `kata_sandi_hash`, `token_hash`, ataupun `kode_hash`.
- Enam saklar fitur non-MVP (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `SMTP=false`, `GOOGLE=false`) terkunci ketat baik di klien maupun API.
- **Risiko Sisa Terbuka:** Sesi persistent Web (`tetap_masuk: true`) menyimpan bearer token di `localStorage` (`REL-02`, menunggu keputusan desain migrasi ke `HttpOnly` cookie backend+web sebelum rilis publik Web).

---

## 11. Hasil Persona Acceptance

Rincian penuh pada [`05-persona-acceptance.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/05-persona-acceptance.md) + bukti visual [`01-arah-saya-multi-jalur-1280-dark.png`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/evidence/screenshots/01-arah-saya-multi-jalur-1280-dark.png) dan [`02-jalur-saya-multi-tujuan-1280-dark.png`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/evidence/screenshots/02-jalur-saya-multi-tujuan-1280-dark.png):

- **Persona A (*Belum Tahu*):** Aman eksplorasi, `Panduan` terbuka, bagian PTN terlipat (`aria-expanded="false"`), tujuan bebas jalur tersimpan & bertahan sesudah reload.
- **Persona B (*Ingin Kuliah*):** Prodi impian tampil, daftar PTN relevan terbuka, tujuan bertarget tanggal hadir di *Jejak Waktu*, pengosongan prodi (`CF-11`) berhasil mulus.
- **Persona C (*Ingin Bekerja*, SMK):** Tanpa kartu prodi paksa, *Panduan* Bekerja tersedia, PTN tetap terlipat opsional, menautkan langkah ke tujuan *Bekerja* memperbarui progres di *Jalur Saya* (`1/2 langkah`).
- **Persona D (*Multi-Jalur*, *Bekerja* + *Wirausaha*):** Dua tujuan & dua jalur tampil seimbang, *Fokus*, *Riwayat*, *Tunda* ↔ *Aktifkan lagi*, *Hentikan* ↔ *Lanjutkan lagi*, ekspor & ubah nama, hingga hapus akun permanen berfungsi konsisten.

---

## 12. Temuan dan Perbaikan

| ID | Jenis | Deskripsi Temuan | Status Pasca-Task 052 |
|---|---|---|---|
| `BUG-052-01` | Integritas / Konkurensi | Dua panggilan serentak `POST /api/v1/tujuan` identik lolos `[201, 201]` akibat pengecekan non-transaksional *TOCTOU* | **Diperbaiki & Terverifikasi** (`[201, 409]`; mekanisme penguncian akun `FOR UPDATE` diterapkan konsisten pada pembuatan/reaktivasi/perubahan tujuan & langkah kustom) |
| `BUG-052-02` | Operasional Build Lokal | Root `.env` mengarah ke domain produksi `https://lanjut.smkn4bdg.sch.id/api/v1`; `expo export` lokal tanpa `EXPO_NO_DOTENV=1` dapat menyerap nilai produksi (didokumentasikan dari audit `00-environment-audit.md`) | **Didokumentasikan** (bundel `dist/` aktif sudah lokal `hasProdUrl: false`; perlu kedisiplinan env saat export lokal vs Docker) |
| `NOTE-052-03` | Konten Jadwal | Dalam [`linimasa.json`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/data-konten/linimasa.json), 3 dari 6 tahapan linimasa (`sosialisasi`, `pdss`, `daftar-snbp`) masih bertanda `belum_diverifikasi` (`mockup`), termasuk pengisian PDSS `2026-12-01..31` | **Terbuka untuk Tim Konten / PO** (memperbaiki/memverifikasi jadwal sebelum siswa nyata mengakses *Jejak Waktu*) |

---

## 13. Known Issues

1. **`8` Tes Historis/Lingkungan di `npm test`:** Merupakan baseline/freeze checks dari sprint lama (`035`, `039`, `046` vs Task 050 uncommitted + path `..\LANJUT_App\`) — bukan bug fungsional produk, namun perlu diselaraskan ketika seluruh rangkaian Task 048–052 di-commit dan difinalisasi.
2. **Penandaan Konten DRAF UI V2 (`148` tanda pada `42` berkas, [`REL-01`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/07-release-blockers.md)):** Secara desain tetap dipertahankan hingga tinjauan salinan oleh Product Owner.
3. **Percobaan Masuk Pasca-Hapus Akun (`percobaan_masuk`):** Upaya login memakai nama akun yang sudah dihapus membuat 1 entri rate-limiter anonim di `percobaan_masuk`; akun & data pribadinya sendiri tetap terhapus bersih (`0` baris).
4. **Sifat Destruktif `migrasi-turun/034`:** Menghapus baris `butir_pribadi` tanpa `prodi_id` bila dijalankan; wajib pencadangan DB sebelum rollback.

---

## 14. Release Blockers

Daftar lengkap 22 pemblokir resmi gerbang rilis + 4 item pra-rilis tersedia di [`07-release-blockers.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/07-release-blockers.md):

- **`INV-01` s.d. `INV-19` (`19` butir `[ISI]` pada [`lib/kebijakan-privasi.json`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/kebijakan-privasi.json)):** Pengelola hukum/alamat, keabsahan persetujuan wali in-app (<18 tahun, `INV-02`, `INV-13`), lokasi server & penyedia email/AI, retensi log, hak cipta modul, SLA hak subjek data, kebijakan perubahan, dan kontak DPO/layanan.
- **`BLK-20` s.d. `BLK-22` (`3` bundel DRAF di `periksa-gerbang-rilis.js`):** Kebijakan privasi, Teks Portofolio, dan Teks unduh data & hapus akun belum disetujui pada [`docs/persetujuan-teks-rilis.json`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/persetujuan-teks-rilis.json).
- **`REL-01` s.d. `REL-04`:** Sign-off copy V2 (`REL-01`), migrasi `HttpOnly` cookie Web bila rilis Web publik (`REL-02`), pengujian perangkat fisik & screen reader Android/iOS (`REL-03`), dan verifikasi runtime server produksi HTTPS (`REL-04`).

---

## 15. Rekomendasi & Jawaban 7 Pertanyaan Product Owner (§16)

1. **Apa yang sudah benar-benar berfungsi?**
   Seluruh alur MVP v2 (*Pengantar/Daftar/Masuk*, *Arah Saya*, *Langkah Saya*, *Jejak Waktu*, *Jalur Saya*, *Akun & Privasi*, dukungan Light/Dark, layout responsif mobile-desktop & Zoom 200%, 3 jalur setara termasuk *Belum tahu* & multi-tujuan, pembatasan fitur non-MVP, ekspor data, serta hapus akun permanen) telah berfungsi penuh, konsisten lintas layar, dan persisten di MySQL.
2. **Apa yang masih bermasalah?**
   Tidak ada bug fungsional P0/P1 tersisa di sisi aplikasi setelah perbaikan konkurensi duplikasi `BUG-052-01`. Sisa masalah berada pada kesiapan tata kelola/legal (`22` pemblokir di `periksa-gerbang-rilis.js`), `3` tahapan jadwal seleksi di `linimasa.json` yang masih bertanda `belum_diverifikasi` (`mockup`), serta belum adanya pengujian perangkat fisik seluler iOS/Android & server produksi live.
3. **Apakah data pengguna aman dan konsisten?**
   Konsisten dan terisolasi antarsiswa (`401` tanpa token, `404` lintas akun, query SQL berfilter kepemilikan, duplikasi serentak tertolak `[201, 409]`, hapus akun menghapus bersih `0` baris tersisa di DB, ekspor bebas hash sandi/token).
4. **Apa risiko keamanan dan privasi yang tersisa?**
   Pertama, bearer token Web pada mode `"tetap_masuk"` tersimpan di `localStorage` (`REL-02`, rentan bila kelak muncul XSS dibanding `HttpOnly` cookie). Kedua, `19` rincian kebijakan privasi termasuk status persetujuan orang tua/wali di bawah 18 tahun (`INV-02`, `INV-13`) belum difinalisasi secara hukum. Ketiga, header & backup server produksi baru diaudit statis (`REL-04`).
5. **Apakah LANJUT layak diuji oleh siswa nyata?**
   **Belum hari ini (`Level 2`), namun secara teknis siap segera setelah syarat tata kelola Level 3 terpenuhi:** Aplikasi sudah stabil untuk pengujian teknis/internal dan draf protokol moderasi [`08-usability-test-plan.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/08-usability-test-plan.md) sudah tersedia; pengujian langsung terhadap siswa nyata **harus menunggu** tinjauan hukum `INV-02` & `INV-13` (persetujuan orang tua/wali <18 tahun), pembaruan/verifikasi item `mockup` pada `linimasa.json`, dan pengesahan resmi Product Owner.
6. **Apa yang harus diselesaikan sebelum rilis publik?**
   Menutup seluruh `22` pemblokir di `periksa-gerbang-rilis.js` (`INV-01..19`, `BLK-20..22`), menyelesaikan sign-off copy V2 (`REL-01`), menyelesaikan keputusan `HttpOnly` cookie Web (`REL-02`), menjalankan QA perangkat nyata Android/iOS + *TalkBack*/*VoiceOver* (`REL-03`), melakukan commit & penyelarasan suite tes repo, serta mengaudit server/HTTPS produksi nyata (`REL-04`).
7. **Keputusan apa yang perlu diambil oleh Product Owner?**
   1) Menyetujui pelaksanaan uji internal tim/QA (`Level 2`) memakai rencana yang ada.  
   2) Mengajukan naskah & pertanyaan `INV-02` dan `INV-13` ke ahli hukum untuk membuka izin uji kegunaan siswa terkendali (`Level 3`).  
   3) Menentukan penanggung jawab pemutakhiran data jadwal `linimasa.json` (khususnya 3 entri `mockup`).  
   4) Mengadopsi daftar pemblokir [`07-release-blockers.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/07-release-blockers.md) (`INV-01..19`, `BLK-20..22`, `REL-01..04`) sebagai syarat mutlak sebelum `main` release & distribusi sekolah.

---

## 16. Status Kesiapan Akhir

- **Status Ditetapkan:** **`Level 2 — Internal Testing Ready`** (lihat matriks keputusan lengkap di [`09-release-readiness.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/09-release-readiness.md)).
- **Siap Sekarang:** Pengujian internal oleh tim QA, Product Owner, dan stakeholder terbatas menggunakan lingkungan staging/lokal (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`) dengan akun sintetis.
- **Ditahan Hingga Disetujui PO & Hukum:** Uji kegunaan langsung bersama siswa <18 tahun (`Level 3`) dan seluruh bentuk peluncuran sekolah/publik (`Level 4`).
