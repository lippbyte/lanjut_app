# Tahap 1 — Rencana Pengujian Regresi Menyeluruh & Product Acceptance (`docs/acceptance-052/01-regression-plan.md`)

> **Branch target:** `lanjut-v2-dev`  
> **Metode gabungan:** Static/TypeScript & Security Gate checks, Full Automated Test Matrix (`server/tests/*.test.js`), Audit Migrasi & Integritas Skema MySQL (`lanjut_test`), Audit API Otorisasi/Privasi/Ekspor, Simulasi E2E Google Chrome Headless atas `dist/` + Backend Lokal `lanjut_dev`, Matriks Responsif 6 Viewport × 2 Mode + Zoom 200%, Regresi Aksesibilitas CDP AX-Tree, serta Evaluasi Penerimaan Produk 4 Persona.

---

## 1. Struktur Pengujian Teknis & Statis (§9.1–§9.2)

1. **Pemeriksaan Statis & Sistem Desain:**
   - `npx tsc --noEmit` (kompilasi tipe seluruh klien React Native / Expo).
   - `node server/tools/kontras-token.js` (verifikasi kontras Light/Dark token v2).
   - `node server/tools/audit-siap-tester.js` (kontras v1 dalam shell gelap, `useKurangiGerak`, batas kata `40`/`60`, 0 HEX/ungu, saklar Alat Belajar, keutuhan `jalur_minat`).
   - `node server/tools/periksa-gerbang-rilis.js` (evaluasi 22 blocker pra-rilis).
   - `node server/tools/periksa-sql.js` (kepatuhan query statis di luar `*.repo.js`).
2. **Rangkaian Tes Terautomasi Menyeluruh (`server/tests/*.test.js`):**
   - Menjalankan seluruh `tests/*.test.js` (`NODE_ENV=test DB_NAME=lanjut_test LEWATI_TES_LUAR_REPO=1 npm test`) dan mengklasifikasikan hasil menjadi: **Lulus**, **Gagal akibat regresi baru**, **Gagal historis** (dengan bukti baseline/komparasi), **Gagal environment**, atau **Dilewati**.

---

## 2. Rencana Uji Fungsional Inti & Lintas Fitur (§4–§5)

- **Authentication & Account (`AUTH-01` s.d. `AUTH-15`):** Registrasi tanpa `prodi_impian`, validasi field wajib, pilihan `Belum tahu`, login valid/tidak valid (`401` & lockout `429`), `tetap_masuk` aktif vs nonaktif (`localStorage` vs sesi memori-only), reload terautentikasi, penolakan token kedaluwarsa/tercabut (`401`), perilaku saat backend gagal/timeout (`ApiError JARINGAN`), logout + `keluar`, penjagaan protected route, login ulang, dan penghapusan akun permanen.
- **4 Pilar + Akun & Privasi (§4.2–§4.6) serta Lintas Fitur (`CF-01` s.d. `CF-12`):**
  - Kesinambungan state antara *Jalur Saya* ↔ *Arah Saya* ↔ *Langkah Saya* ↔ *Jejak Waktu* ↔ *Akun & Privasi* pada jalur *Melanjutkan Pendidikan*, *Bekerja*, *Wirausaha*, maupun *Belum tahu* dan multi-tujuan/multi-jalur.
  - Verifikasi persistensi penuh ke database MySQL + konsistensi setelah reload & logout/login ulang.
  - Verifikasi navigasi (TabBar mobile, Sidebar desktop, AppBar tablet, Browser Back/Forward, Direct Route, Refresh rute internal, +not-found, serta pengalihan fitur nonaktif `DISCOVER`, `PORTOFOLIO`, `ALAT_BELAJAR`).

---

## 3. Rencana Audit Data, Migrasi, Keamanan, & Privasi (§6–§8)

1. **Integritas Data & Migrasi (`02-data-integrity.md`):**
   - Uji API edge cases pada `lanjut_test`: request duplikat (`409 TUJUAN_SUDAH_ADA`, `409 LANGKAH_SUDAH_ADA`), double click / konkurensi pembuatan, validasi ID nonaktif/hilang/tujuan bukan aktif (`TUJUAN_BUKAN_TERKINI`), tujuan diarsipkan (`ditinggalkan`), langkah ditunda (`ditunda_pada`), serta akun lain mengakses resource dengan UUID valid (`404`, bukan `403`/bocor keberadaan).
   - Audit migrasi `034` pada schema kosong sementara & rollback `migrasi-turun/034` di DB uji terisolasi (tanpa menyentuh `lanjut_dev`), termasuk dokumentasi sifat destruktif `migrasi-turun/034` terhadap `langkah_jalur`/`langkah_kustom`.
   - Verifikasi `DELETE /api/v1/pengguna/saya` menghapus bersih seluruh baris terkait akun di DB (`tujuan`, `pengguna_jalur_minat`, `butir_pribadi`, `sesi_pengguna`, `persetujuan`, `percobaan_masuk`, dll.).
2. **Keamanan, Privasi, & Feature Flags (`03-security-privacy-review.md`):**
   - Verifikasi HTTP security headers nyata di `layani-web.js` + Express API (`helmet`, `cors`), audit konfigurasi `serve.json` & `nginx.conf.example`.
   - Audit penyimpanan token Web (`localStorage` risiko XSS masih terbuka sesuai catatan Task 048) vs fingerprinting `tandaSesiNonReversibel`, log redaksi token/query pencarian, otorisasi lintas akun, dan kelengkapan/keamanan JSON ekspor `GET /pengguna/saya/ekspor` (tidak membocorkan `kata_sandi_hash`/metadata sensitif).
   - Verifikasi ulang 6 feature flag terkunci (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `SMTP=false`, `GOOGLE=false`) + inventarisasi terstruktur 22 legal release blockers (§7.5).

---

## 4. Rencana Browser E2E, Responsif, Aksesibilitas, & 4 Persona (§9.3–§10)

- Membangun skrip verifikasi Chrome Headless terpadu terhadap `dist/` (port `5500`) + API `lanjut_dev` (port `4000`, `DB_NAME=lanjut_dev`) guna menjalankan seluruh `AUTH-01..15`, `CF-01..12`, 4 skenario persona sintetis (**Persona A — Belum Tahu**, **Persona B — Ingin Kuliah**, **Persona C — Ingin Bekerja**, **Persona D — Multi-Jalur**), matriks responsif `6` viewport (`360×480`, `360×800`, `390×844`, `768×1024`, `1280×800`, `1440×900`) × `2` mode + Zoom 200% (`640×400`), serta regresi aksesibilitas AX-Tree/keyboard, dengan pembersihan tuntas seluruh akun uji sintetis (`REMAINING: []`) di `finally`.
- Menetapkan tingkat kesiapan produk (**Level 1–4**) berdasarkan bukti faktual dan menyusun `08-usability-test-plan.md` bila memenuhi syarat Level 3 (*Controlled User Testing Ready*), atau menjelaskan secara transparan jika masih berada di Level 2/lainnya.
