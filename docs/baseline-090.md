# Baseline 090 — tes dan TypeScript di `main` 1c525f6

**Tanggal:** 2 Des 2026
**Commit:** `main` `1c525f6` (PR #37)
**Lingkungan:** Node v22.23.5; dependensi dipasang dengan `npm ci --ignore-scripts` di root dan `server/`; MySQL tidak berjalan di lingkungan ini.
**Tujuan:** mencatat angka nyata sebelum task lain memakai angka laporan 052 (1581 tes, 8 gagal), yang belum terverifikasi.

## 1. TypeScript

| Perintah | Hasil |
|---|---|
| `npx tsc --noEmit` (root) | lolos, exit 0, tanpa keluaran |

## 2. Tes server

Perintah: `npm test` di `server/` (`node --test` dengan reporter `pelapor-ringkasan.js`).

| Kondisi | Tes | Lulus | Gagal | Dilewati |
|---|---|---|---|---|
| A. Clone apa adanya (`lanjut_app` sebagai root) | 698 | 570 | 127 | 1 |
| B. Dengan symlink induk `LANJUT_App` dan `CORS_ORIGINS` lewat perintah | 706 | 574 | 131 | 1 |

Symlink dibuat sementara di folder induk repo (di luar git) lalu dihapus. Tidak ada berkas repo yang diubah.

### Penyebab kegagalan (kondisi B, ringkasan)

1. **Layout monorepo.** Tes membaca `AKAR_REPO = <induk repo>/LANJUT_App/...` dan path lain di `lippbyte/` yang hanya ada di monorepo `lanjut-app` (contoh: `MVP-PWA/`, salinan teks, dokumen kebijakan). Pesan yang muncul: `[PATH LUAR REPO HILANG]`. Ada 32 tes dengan penanda ini di kondisi B.
2. **Konfigurasi basis data.** Sekitar 70 tes gagal dengan `DB_HOST` kosong. Ini berarti tes tersebut membutuhkan `server/.env` dan MySQL. Tidak dijalankan di lingkungan ini.
3. **Sisanya (aserti).** Beberapa tes memeriksa teks DRAF, tanda basi, dan aset ikon/manifest PWA. Tidak diselidiki lebih jauh di task ini; belum bisa dipastikan apakah ini regresi atau efek layout.

Tes `luar-repo.test.js` dilewati karena pengujian path lintas drive hanya berlaku di Windows. Ini sesuai desain, bukan kegagalan.

## 3. Yang belum terbukti

- Angka laporan 052 (1581 tes, 8 gagal) **tidak dapat direproduksi** di lingkungan ini. Kemungkinan penyebab: perhitungan berbeda, lingkungan berbeda (MySQL dan layout monorepo), atau cara hitung lain. Penyebab sebenarnya belum diketahui.
- Setelah layout dan MySQL disiapkan, angka yang berlaku harus diambil ulang di lingkungan itu.
- Q8: `docs/kesiapan-rilis-uji.md` memang tidak ada di `docs/`. Berkas ini masih dirujuk `server/README.md`.

## 4. Implikasi untuk PD-16 (arsip monorepo)

Tes ini bergantung pada berkas yang hanya ada di monorepo. Mengarsipkan `lanjut-app` tanpa memindahkan berkas tersebut akan membuat tes di `lanjut_app` tetap gagal. Ini harus masuk audit 087 sebelum arsip.

## 5. Langkah berikut yang disarankan

1. Siapkan MySQL dan `server/.env` di lingkungan uji, lalu jalankan ulang tanpa symlink untuk mendapatkan angka yang sah.
2. Catat setiap tes gagal dengan penyebabnya, dan pisahkan kegagalan layout dari regresi.
3. Jawab Q2 (migrasi 034 di `lanjut_dev`) dan Q6 (`AsyncStorage` di web) sebelum 091.
