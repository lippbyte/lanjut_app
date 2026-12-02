# Model Data Konseptual, Skema DB & Kontrak API (`04-data-model.md`) — Task 050

> **Tahap:** Tahap 3 — Arsitektur Data, Evaluasi Perubahan Skema & Spesifikasi Migrasi/API.  
> **Dasar Audit:** [00-audit-fondasi.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/00-audit-fondasi.md) & [kontrak-data-v2.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/kontrak-data-v2.md).

---

## 1. Evaluasi Ketat Prinsip Data (§6 Task 050) Terhadap Skema Saat Ini

| Kebutuhan §6 Task 050 | Status di Skema `001`–`033` | Keputusan Rancangan Task 050 |
|---|---|---|
| 1. Satu siswa dapat mempunyai banyak tujuan | **Terpenuhi** (`tujuan` mengizinkan multi-baris per `pengguna_id`) | Pertahankan; tambahkan kolom opsional `prioritas TINYINT(1) NOT NULL DEFAULT 0`. |
| 2. Banyak tujuan lintas kategori jalur | **Terpenuhi secara kolom, lumpuh oleh `draf`** | Setujui 3 jalur inti (`melanjutkan`, `bekerja`, `wirausaha`) di `jalur-minat.json` per mandat PO; jaga pagar `K37` tetap aktif untuk jalur non-disetujui lain. |
| 3. Tujuan tanpa `prodi_impian` | **Terpenuhi** (`tujuan` terpisah dari `pengguna.prodi_tujuan`) | Jaga `prodi_impian` tetap `NULL`/opsional; kurangi asumsi di onboarding. |
| 4. Perubahan tujuan tanpa kehilangan data relevan | **Belum lengkap di langkah** | Perbarui transaksi versi tujuan (`buatVersiMilikSendiri`) untuk turut memindahkan `butir_pribadi.tujuan_id` aktif ke versi terbaru `tujuan` dalam satu transaksi DB. |
| 5. Riwayat perubahan tujuan | **Terpenuhi** (`diubah_dari_id`, `status = 'diubah'`, `/riwayat`, `/perjalanan`) | Pertahankan rantai linier tidak dapat ditimpa; tambahkan dukungan pengaktifan ulang tujuan `ditinggalkan -> aktif` (ditolak bila dari `diubah`). |
| 6. Langkah dapat dikaitkan dengan tujuan/jalur tertentu | **DITOLAK oleh `butir_pribadi` saat ini (`009`)** | **Butuh migrasi `034`**: ubah `prodi_id` menjadi nullable, perluas `jenis`, tambah `jalur_minat_id`, `tujuan_id`, `catatan`, `kode_templat`, `ditunda_pada`. |
| 7. Data lama tetap aman | — | Migrasi additive + backfill aman (`JOIN jalur_minat`); `mapel_tka` & `riset_kampus` lama tetap 100% sah & tampil. |
| 8. Tidak ada duplikasi tujuan tak terkendali | **Belum dicegah API** | Tambahkan pemeriksaan duplikasi tujuan aktif `(LOWER(TRIM(judul)), COALESCE(jalur_minat_id, ''))` pada `POST /tujuan` & `POST /tujuan/:id/versi` (`409 TUJUAN_SUDAH_ADA`). |

### Apakah tabel baru diperlukan untuk "Kategori Jalur" dan "Eksplorasi Jalur"?
- **Kategori Jalur:** Tidak perlu tabel baru karena `jalur_minat` (`melanjutkan`, `bekerja`, `wirausaha`) sudah menjadi entitas kategori jalur utama, dan `pengguna_jalur_minat` sudah merekam banyak pilihan & babak eksplorasi per siswa.
- **Materi Panduan Tiga Jalur:** Konten panduan netral tidak membutuhkan tabel DB baru karena bersifat terkurasi statis tanpa klaim fakta tanggal eksternal dan terpisah dari `/discover` (`DISCOVER=0`).

---

## 2. Rancangan Perubahan Skema Database — Migrasi `034_langkah_tujuan_inklusif.sql`

### 2.1 Perubahan pada `butir_pribadi`
Alasan perubahan: membuka keterbatasan `009_butir_pribadi.sql` agar mendukung langkah **Bekerja**, **Melanjutkan Pendidikan (termasuk non-prodi)**, **Wirausaha**, **Eksplorasi Awal**, penautan ke `tujuan_id` dan `jalur_minat_id`, serta status `ditunda` tanpa menghapus progres.

1. `MODIFY COLUMN jenis ENUM('mapel_tka', 'riset_kampus', 'langkah_jalur', 'langkah_kustom') NOT NULL`
2. `MODIFY COLUMN prodi_id VARCHAR(64) NULL` *(NULL wajib diperbolehkan untuk langkah non-prodi; FK `fk_butir_pribadi_prodi` tetap utuh dan tidak menolak NULL)*
3. `ADD COLUMN jalur_minat_id VARCHAR(64) NULL AFTER prodi_id`
4. `ADD COLUMN tujuan_id CHAR(36) NULL AFTER jalur_minat_id`
5. `ADD COLUMN kode_templat VARCHAR(64) NULL AFTER judul` *(unik non-NULL untuk `'langkah_jalur'` agar tidak menggandakan saran langkah yang sama)*
6. `ADD COLUMN catatan VARCHAR(500) NULL AFTER kode_templat`
7. `ADD COLUMN ditunda_pada DATETIME NULL AFTER selesai_pada`
8. Indeks & Foreign Keys:
   - `UNIQUE KEY uq_butir_pribadi_pengguna_templat (pengguna_id, kode_templat)` *(MySQL mengizinkan banyak baris `kode_templat IS NULL` untuk langkah kustom/mapel/riset, dan mencegah ganda untuk langkah terkurasi)*
   - `KEY idx_butir_pribadi_jalur_minat (jalur_minat_id)`
   - `KEY idx_butir_pribadi_tujuan (tujuan_id)`
   - `CONSTRAINT fk_butir_pribadi_jalur_minat FOREIGN KEY (jalur_minat_id) REFERENCES jalur_minat (id) ON DELETE SET NULL`
   - `CONSTRAINT fk_butir_pribadi_tujuan FOREIGN KEY (tujuan_id) REFERENCES tujuan (id) ON DELETE SET NULL`

### 2.2 Perubahan pada `tujuan`
Alasan perubahan: memampukan penanda fokus/prioritas sukarela oleh siswa (§6 Task 050) saat mengelola beberapa tujuan sekaligus tanpa menghilangkan tujuan lain.

1. `ADD COLUMN prioritas TINYINT(1) NOT NULL DEFAULT 0 AFTER target_pada`

### 2.3 Backfill Aman & Strategi Rollback (`migrasi-turun/034_langkah_tujuan_inklusif.sql`)
- **Backfill di `034`:** Baris `butir_pribadi` existing bertipe `mapel_tka` atau `riset_kampus` diberi `jalur_minat_id = 'melanjutkan'` secara aman lewat `JOIN jalur_minat jm ON jm.id = 'melanjutkan'` (aman dijalankan pada DB bersih sebelum benih maupun `lanjut_dev` berisi).
- **Aturan `periksa-sql.js`:** Tidak ada tabel baru milik pengguna yang keluar dari aturan `TABEL_PRIBADI`; query `butir_pribadi` dan `tujuan` di repositori wajib terus memfilter `pengguna_id = ?` dan tetap di bawah batas pembacaan `400` karakter per pola pernyataan.
- **Ekspor (`data-pengguna.repo.js`):** Memperluas daftar kolom `SELECT` ekspor `tujuan` (menambah `prioritas`) dan `butir_pribadi` (menambah `jalur_minat_id`, `tujuan_id`, `kode_templat`, `catatan`, `ditunda_pada`). Hapus akun tetap otomatis membersihkan lewat `ON DELETE CASCADE`.
- **Migrasi Turun (`migrasi-turun/034_langkah_tujuan_inklusif.sql`):** Membuang baris non-prodi (`DELETE FROM butir_pribadi WHERE jenis IN ('langkah_jalur', 'langkah_kustom') OR prodi_id IS NULL`), drop FK & indeks baru, drop kolom tambahan, mengembalikan `prodi_id VARCHAR(64) NOT NULL` & `jenis ENUM('mapel_tka', 'riset_kampus')`, serta drop `tujuan.prioritas`.

---

## 3. Rancangan Pembaruan Konten & Kontrak API

### 3.1 `server/data-konten/jalur-minat.json`
Sesuai keputusan Product Owner (Task 050 §1):
- `melanjutkan`: `nama = "Melanjutkan Pendidikan"`, `deskripsi_singkat = "Jalur untuk mengeksplorasi kuliah, politeknik, kedinasan, atau pelatihan setelah lulus."`, `status_teks = "disetujui"`, `urutan = 1`, `aktif = true`.
- `bekerja`: `nama = "Bekerja"`, `deskripsi_singkat = "Jalur untuk menyiapkan keterampilan, bukti kerja, dan peluang masuk dunia kerja."`, `status_teks = "disetujui"`, `urutan = 2`, `aktif = true`.
- `wirausaha`: `nama = "Wirausaha"`, `deskripsi_singkat = "Jalur untuk mengamati peluang sekitar, menguji ide, dan merintis usaha bertahap."`, `status_teks = "disetujui"`, `urutan = 3`, `aktif = true`.

### 3.2 Perubahan Endpoint `/api/v1/tujuan`
1. `POST /tujuan` & `POST /tujuan/:id/versi`:
   - Terima medan opsional tambahan `prioritas?: boolean` (`false` bawaan; pada versi baru, jika tidak dikirim mewarisi `lama.prioritas`).
   - Tolak duplikasi aktif dengan `409 TUJUAN_SUDAH_ADA` bila terdapat tujuan `status = 'aktif'` lain dengan `LOWER(TRIM(judul))` dan `COALESCE(jalur_minat_id, '')` identik.
   - Dalam transaksi `buatVersiMilikSendiri`, perbarui `UPDATE butir_pribadi SET tujuan_id = ?, diubah_pada = ? WHERE pengguna_id = ? AND tujuan_id = ? AND dihapus_pada IS NULL` sehingga langkah terkait ikut berpindah ke versi tujuan yang aktif!
2. `PATCH /tujuan/:id/status`:
   - Terima `status: 'tercapai' | 'ditinggalkan' | 'aktif'`.
   - Transisi sah: dari `'aktif'` → `'tercapai' | 'ditinggalkan'`; dari `'ditinggalkan'` → `'aktif'`. Transisi dari `'tercapai'` ke selainnya atau dari `'diubah'` ditolak `409 TUJUAN_BUKAN_TERKINI`.
   - `GET /tujuan/perjalanan` mencatat peristiwa baru `'tujuan_diaktifkan'` saat tujuan diaktifkan kembali.
3. `PATCH /tujuan/:id/prioritas`:
   - Mengubah `{ prioritas: boolean }` untuk tujuan `status === 'aktif'` milik sendiri (`404` bila akun lain/tidak ada, `409` bila bukan aktif) tanpa mencabangkan versi baru.

### 3.3 Perubahan Endpoint `/api/v1/butir-pribadi`
1. `GET /butir-pribadi`:
   - Mengembalikan:
     ```ts
     {
       id: string;
       jenis: 'mapel_tka' | 'riset_kampus' | 'langkah_jalur' | 'langkah_kustom';
       prodi_id: string | null;
       jalur_minat_id: string | null;
       jalur_belum_tersedia?: boolean;
       tujuan_id: string | null;
       judul: string;
       kode_templat: string | null;
       catatan: string | null;
       kategori_id: string;
       kategori_nama: string;
       selesai_pada: string | null;
       ditunda_pada: string | null;
       dibuat_pada: string;
     }
     ```
   - Mapping kategori:
     - `mapel_tka` → `'pendaftaran'`, `'Pendaftaran'`
     - `riset_kampus` → `'riset-kampus'`, `'Riset Kampus'`
     - `langkah_jalur` / `langkah_kustom` → menurut jalur: `'bekerja'` → `'jalur-bekerja' / 'Bekerja'`; `'melanjutkan'` → `'jalur-melanjutkan' / 'Melanjutkan Pendidikan'`; `'wirausaha'` → `'jalur-wirausaha' / 'Wirausaha'`; `null` → `'langkah-pribadi' / 'Langkah Pribadi'`.
2. `POST /butir-pribadi`:
   - Tetap mendukung `{ jenis: 'mapel_tka', prodi_id, mapel_ids }` dan `{ jenis: 'riset_kampus', prodi_id }` beserta kaitan opsional `tujuan_id`.
   - Menambahkan union branch baru:
     - `{ jenis: 'langkah_jalur', kode_templat, judul, jalur_minat_id?: string | null, tujuan_id?: string | null, catatan?: string | null }` (memeriksa validitas `jalur_minat_id` disetujui K37 dan kepemilikan `tujuan_id` bila dikirim; dedup via `kode_templat`!).
     - `{ jenis: 'langkah_kustom', judul, jalur_minat_id?: string | null, tujuan_id?: string | null, catatan?: string | null }` (`judul` wajib 1–200 karakter, memeriksa `jalur_minat_id` & kepemilikan `tujuan_id`, mencegah duplikasi aktif `(LOWER(TRIM(judul)), COALESCE(tujuan_id, ''), COALESCE(jalur_minat_id, ''))` dengan `409 LANGKAH_SUDAH_ADA`).
   - Menjaga validasi ketat: `jenis` tidak sah seperti `'tulisan_bebas'` tetap ditolak `400 VALIDASI_GAGAL`!
3. `PATCH /butir-pribadi/:id`:
   - Memperbarui `judul` (khusus `langkah_kustom`), `catatan`, `jalur_minat_id`, dan/atau `tujuan_id` milik sendiri (`404` bila akun lain).
4. `PUT /butir-pribadi/:id/selesai` & `DELETE /butir-pribadi/:id/selesai`:
   - Mencentang otomatis mengosongkan `ditunda_pada = NULL`.
5. `PUT /butir-pribadi/:id/tunda` & `DELETE /butir-pribadi/:id/tunda`:
   - Menunda langkah (mengisi `ditunda_pada` dan mengosongkan `selesai_pada`) atau mengaktifkan kembali langkah yang ditunda (`ditunda_pada = NULL`).
6. `DELETE /butir-pribadi/:id`:
   - Tetap hapus lunak (`dihapus_pada = NOW()`).
