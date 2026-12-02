# Issue Diketahui, Catatan Regresi Sprint Terdahulu, & Batasan — Task 050

---

## 1. Catatan Aset Tes Sprint Sebelumnya di Repositori Kerja (`git status` kotor)

Beberapa berkas tes sprint terdahulu memuat asersi *"berkas tertentu tidak boleh berubah sejak sprint X"*, yang memang dirancang hanya berlaku saat sprint historis tersebut berdiri sendiri pada working tree bersih:

1. **`server/tests/perbaikan-mode-gelap-039.test.js:299` & `server/tests/rekam-jejak-v2.test.js:476`:**
   Keduanya memeriksa `git status --short server/src` harus kosong (`expected: ''`) karena Sprint 036 dan Sprint 039 tidak menyentuh `server/`. Di **Task 050**, modul backend (`tujuan`, `butir-pribadi`, `data-pengguna`, `respons.js`, migrasi `034`) sengaja diperluas sehingga asersi git-freeze historis tersebut gagal selama perubahan 050 belum di-commit atau selama branch masih memuat pengembangan aktif. Seluruh asersi fungsional & salinan di kedua berkas tes tersebut (termasuk `perbaikan-mode-gelap-039.test.js:232`) lulus.
2. **`server/tests/server-hapus-samarkan-035.test.js:548`:**
   Memuat asersi historis Sprint 035 atas daftar berkas di `server/src/db/migrasi` ketika belum di-commit bersama migrasi baru `034_langkah_tujuan_inklusif.sql`.
3. **`server/tests/kebijakan-privasi.test.js:32`:**
   Ketidaksesuaian path monorepo pra-ada (`../LANJUT_App/...` alih-alih `../LANJUT - App/...`) yang menghasilkan `ENOENT` bila dipanggil langsung. Tidak ada perubahan pada `lib/kebijakan-privasi.json` maupun teks kebijakan privasi oleh Task 050.
4. **`server/tools/periksa-sql.js` (`3` positif-palsu pra-ada):**
   Menandai `src/app.js:63` (komentar `SELECT 1`) dan `src/modul/butir-bukti/butir-bukti.rute.js:9,12` (komentar `DELETE /:id`). Nol pelanggaran di seluruh `.repo.js` dan berkas backend yang disentuh Task 050.

---

## 2. Pemblokir Rilis Publik & Saklar Terkunci (§9 Scope Boundaries)

- **`node server/tools/periksa-gerbang-rilis.js` tetap memblokir build rilis (`22` hal):**
  19 isian `[ISI]` pada `lib/kebijakan-privasi.json` dan 3 bundel teks DRAF (`Kebijakan privasi`, `Teks Portofolio`, `Teks unduh data dan hapus akun`), serta tanda DRAF teks v2 (`docs/persetujuan-teks-rilis.json` tidak diubah).
- **Saklar fitur tetap nonaktif:** `ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `SMTP=false`, `GOOGLE=false`.
- **Ketergantungan DB pada server `JALUR_TUJUAN_AKTIF`:** Apabila menjalankan server dev baru, wajib menjalankan `npm run migrasi` (`034`) dan `npm run benih` agar 3 jalur PO (`melanjutkan`, `bekerja`, `wirausaha`) berstatus `disetujui`.

---

## 3. Penemuan Kesenjangan Produk Non-Blokir untuk Tahap Berikutnya

1. **Tampilan langkah kustom yang tertaut ke tujuan saat baru dibuat dari `Panduan`:** apabila siswa menambah langkah awal lewat modal `Panduan jalur` sebelum membuat tujuan, langkah awal tersebut tertaut ke `jalur_minat_id` (tampil saat filter jalur/semua), sedangkan filter khusus per `tujuanId` menampilkan langkah yang memiliki `tujuan_id` cocok (siswa tetap dapat memindahkan filter ke jalur atau `Semua` lewat chip filter 1-ketuk).
2. **Label menu `Jejak Waktu`:** rekomendasi PO dari Task 049 (evaluasi nama `Jejak Waktu` vs `Jadwal`) masih menunggu keputusan PO resmi pada penyetujuan teks v2.
