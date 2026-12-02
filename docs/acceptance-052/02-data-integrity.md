# Tahap 5 — Audit Integritas Data, Edge Cases API, & Keutuhan Migrasi (`docs/acceptance-052/02-data-integrity.md`)

> **Lingkup Verifikasi:** Pengujian runtime terhadap `lanjut_test` dan DB sementara `lanjut_test_mig052` melalui `verify_052_backend.js`, suite integrasi [`jalur-tujuan.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/jalur-tujuan.test.js), [`butir-pribadi.test.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/butir-pribadi.test.js), serta pemeriksaan skema [`030_model_data_v2.sql`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/migrasi/030_model_data_v2.sql) dan [`034_langkah_tujuan_inklusif.sql`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/migrasi/034_langkah_tujuan_inklusif.sql).

---

## 1. Verifikasi Edge Cases Bisnis & Penanganan Galat API (§6.1)

| Kasus Uji Edge Case | Hasil Aktual Pasca-Perbaikan | Kode / Respons API |
|---|---|---|
| Duplikasi beruntun `POST /api/v1/tujuan` (judul sama setelah `TRIM/LOWER` & jalur sama) | Lulus | `409 TUJUAN_SUDAH_ADA` (`sequential_duplicate_goal_409: true`) |
| **Permintaan serentak (*concurrent*) `POST /api/v1/tujuan`** (`Promise.all` 2x judul & jalur identik) | **Temuan awal `[201, 201]` → Diperbaiki → `[201, 409]`** | Permintaan pertama `201`, permintaan kedua `409 TUJUAN_SUDAH_ADA` |
| Duplikasi aktif `POST /api/v1/butir-pribadi` (`jenis: 'langkah_kustom'`, beruntun & serentak `Promise.all`) | Lulus | `201` + `409 LANGKAH_SUDAH_ADA` (`duplicate_custom_step_409: true`) |
| Idempotensi `POST /api/v1/butir-pribadi` untuk `jenis: 'langkah_jalur'` (`kode_templat` sama) | Lulus | `200` mengembalikan ID butir yang sama tanpa baris ganda (`templat_idempotent: true`) |
| Saling membersihkan status `tunda` ↔ `selesai` (`PUT /tunda`, `PUT /selesai`) | Lulus | Saling meniadakan secara atomik (`tunda_selesai_mutually_exclusive: true`) |
| Operasi atas tujuan diarsipkan (`status = 'ditinggalkan'` / `'diubah'` / `'tercapai'`) | Lulus | Ditolak `409 TUJUAN_BUKAN_TERKINI` untuk ubah versi, prioritas, dan penautan langkah |
| Pembaruan tujuan ke versi baru (`POST /tujuan/:id/versi`) dengan langkah terhubung | Lulus | Versi baru `201` (`status: 'aktif'`), versi lama `'diubah'`, langkah aktif berpindah ke versi baru (`reactivate_and_version_migrates_steps: true`) |
| Reaktivasi tujuan `'ditinggalkan'` ke `'aktif'` saat tujuan aktif identik ada vs sudah tidak ada | Lulus | `409 TUJUAN_SUDAH_ADA` bila bentrok, `200` bila bebas bentrok (`aktifkanKembaliJikaUnik`) |
| Penolakan ID tidak valid / bukan milik sendiri / jalur tidak tersedia (`prodi_id`, `tujuan_id`, `jalur_minat_id`) | Lulus | `400 VALIDASI_GAGAL`, `404 TIDAK_DITEMUKAN`, `400 JALUR_BELUM_TERSEDIA` (`[400, 404, 400]`) |
| Isolasi otorisasi tanpa token dan lintas akun (`Account A` → resource `Account B` dengan UUID sah) | Lulus | Seluruh endpoint tanpa token `401 TIDAK_MASUK`; lintas akun konsisten `404` (`unauth_all_401: true`, `cross_account_all_404: true`) |

---

## 2. Perbaikan Bug Konkurensi Duplikasi (Task 052 Remediation)

- **Akar Masalah:** Sebelum perbaikan, [`tujuan.layanan.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/tujuan/tujuan.layanan.js) dan [`butir-pribadi.layanan.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/butir-pribadi/butir-pribadi.layanan.js) mengecek `adaAktifSama` / `adaKustomSama` dengan `SELECT` non-locking terpisah sebelum `INSERT` (`TOCTOU`), sehingga dua permintaan `Promise.all` serentak lolos menghasilkan status `[201, 201]` dan dua baris aktif identik.
- **Perbaikan Minimal Tanpa Ubah Skema:**
  1. Menambahkan pembantu transaksi berseri per akun [`denganKunciPengguna`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/transaksi-pengguna.js) yang mengunci baris `pengguna` (`FOR UPDATE`) dalam satu transaksi.
  2. Memindahkan pengecekan keunikan + penulisan atomik ke [`tujuan.repo.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/tujuan/tujuan.repo.js) (`buatAktifJikaUnik`, `buatVersiMilikSendiri`, `aktifkanKembaliJikaUnik`) dan [`butir-pribadi.repo.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/butir-pribadi/butir-pribadi.repo.js) (`buatKustomJikaBelumAda`, `ubahDenganCekKustom`).
  3. Menambahkan regresi otomatis permintaan serentak `Promise.all` pada `jalur-tujuan.test.js` dan `butir-pribadi.test.js` serta memverifikasi nol pelanggaran baru pada `periksa-sql.js`.

---

## 3. Audit Migrasi `034_langkah_tujuan_inklusif.sql` & Skema DB (§6.2)

Pengujian penuh dijalankan pada basis data sementara terisolasi **`lanjut_test_mig052`** (kemudian dibersihkan `DROP DATABASE`):

1. **Migrasi `001..033` + data lama pra-034:** Dimasukkan baris `butir_pribadi` berjenis `mapel_tka` sebelum migrasi `034`.
2. **Penerapan maju `034` ([`034_langkah_tujuan_inklusif.sql`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/migrasi/034_langkah_tujuan_inklusif.sql)):**
   - Memperbolehkan `butir_pribadi.prodi_id` bernilai `NULL`, menambahkan enum jenis `langkah_jalur`, `langkah_kustom`, `jalur_minat_id`, `tujuan_id`, `kode_templat`, `ditunda_pada`, serta `tujuan.prioritas`.
   - Mempertahankan utuh data `mapel_tka` pra-034 dan otomatis mengisi `jalur_minat_id = 'melanjutkan'` (`forward_preserves_old_and_backfills_melanjutkan: true`).
3. **Rollback `turunkanSatu('034_langkah_tujuan_inklusif.sql')` ([`migrasi-turun/034_langkah_tujuan_inklusif.sql`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/migrasi-turun/034_langkah_tujuan_inklusif.sql)):**
   - Berhasil kembali ke skema `033` dan siap dipasang ulang (`reapply_034_ok: true`, total `34` migrasi di `_migrasi`).
   - **Peringatan Operasional Penting:** Skrip turun `migrasi-turun/034` secara desain melakukan `DELETE FROM butir_pribadi WHERE prodi_id IS NULL OR jenis IN ('langkah_jalur', 'langkah_kustom')` karena kolom lama `prodi_id` wajib `NOT NULL`. **Wajib mencadangkan tabel `butir_pribadi` & `tujuan` sebelum menjalankan rollback 034 di lingkungan dengan data pengguna nyata.**

---

## 4. Audit Keutuhan Penghapusan Akun (`DELETE /api/v1/pengguna/saya`, §6.3)

| Pemeriksaan | Hasil Terverifikasi |
|---|---|
| Penegasan salah / tanpa penegasan `'HAPUS AKUN SAYA'` | Ditolak `400 VALIDASI_GAGAL` |
| Hapus permanen dengan `'HAPUS AKUN SAYA'` + kata sandi | `200 { ok: true, data: { dihapus: true } }` |
| Sisa baris DB segera sesudah penghapusan (`pengguna`, `sesi_pengguna`, `tujuan`, `pengguna_jalur_minat`, `butir_pribadi`, `persetujuan`, `kemajuan`, `percobaan_masuk`) | **`0` baris di seluruh 8 tabel** (`leftover_db_counts_immediately_after_delete`) |
| Akses ulang dengan token lama (`GET /auth/saya`, `GET /pengguna/saya/ekspor`) | `401 TIDAK_MASUK` |
| Percobaan masuk ulang setelah akun dihapus (`POST /auth/masuk`) | Ditolak `401` (catatan teknis: percobaan login gagal atas nama pengguna yang sudah terhapus menciptakan 1 entri anonim pembatas laju `percobaan_masuk` berdasar IP/nama sesuai mekanisme anti-brute-force di [`auth.layanan.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/auth/auth.layanan.js), tanpa data pengguna tersisa). |
