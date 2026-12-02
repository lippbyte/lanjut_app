# Tahap 9 — Rencana Pengujian Kegunaan Siswa Terkendali (`docs/acceptance-052/08-usability-test-plan.md`)

> **Status Dokumen:** DRAF PROTOKOL SIAP DITINJAU (*Prasyarat Level 3: Controlled User Testing Ready*).  
> **Peringatan Kepatuhan (§13):** Agent **tidak** melakukan rekrutmen maupun pengumpulan data siswa. Rekrutmen dan sesi pengujian siswa nyata **hanya boleh dijalankan setelah Product Owner (PO) menyetujui rencana ini dan ahli hukum meninjau prosedur persetujuan peserta di bawah 18 tahun (`INV-02` & `INV-13`)**. Simulasi persona pada Task 052 bukan pengganti riset pengguna nyata.

---

## 1. Tujuan Penelitian

Menguji secara langsung bersama siswa SMA/SMK/MA (dan SMP jika relevan di fase lanjutan) apakah konsep produk **LANJUT** (*Arah Saya*, *Langkah Saya*, *Jejak Waktu*, *Jalur Saya* dengan 3 jalur setara serta multi-tujuan) dipahami secara utuh, tenang, tidak memaksa pilihan karier/kuliah terlalu dini, serta bebas titik bingung navigasi atau terminologi.

---

## 2. Pertanyaan Penelitian (§13)

1. Apakah siswa langsung memahami fungsi dan manfaat utama LANJUT setelah membuka pengantar & beranda (*Arah Saya*)?
2. Apakah keempat pilar navigasi (*Arah Saya*, *Langkah Saya*, *Jejak Waktu*, *Jalur Saya*) mudah dibedakan peran dan tujuannya?
3. Apakah ketiga jalur masa depan (*Melanjutkan Pendidikan*, *Bekerja*, *Wirausaha*) benar-benar terasa setara tanpa kesan bahwa jalur kuliah/PTN lebih unggul?
4. Apakah siswa memahami bahwa mereka boleh memiliki **lebih dari satu jalur dan lebih dari satu tujuan** sekaligus serta mengubahnya kapan saja?
5. Apakah *Langkah Saya* membantu siswa menentukan satu tindakan nyata berikutnya tanpa merasa kewalahan?
6. Apakah siswa memahami perbedaan antara **Tujuan**, tanda **Fokus**, dan **Progres** (`N/M langkah` selesai / tunda)?
7. Bagian layar, tombol, label menu (mis. *Jejak Waktu* vs *Jadwal*, *Fokus*, *Jeda*, *Hentikan*), atau alur mana yang paling membingungkan atau menimbulkan salah tafsir?

---

## 3. Kriteria & Komposisi Peserta (Target Terkendali: 8–12 Siswa)

- **Kelompok A (3 siswa):** Siswa Kelas 10–12 yang **belum yakin** memilih arah setelah lulus (*Belum tahu*).
- **Kelompok B (3 siswa):** Siswa SMA/MA yang berencana **Melanjutkan Pendidikan**.
- **Kelompok C (3 siswa):** Siswa SMK/SMA yang berencana **Bekerja** atau **Wirausaha**.
- **Kelompok D (2–3 siswa, opsional bila sekolah inklusif):** Siswa dengan keterbatasan penglihatan ringan / pengguna navigasi keyboard/pembesar teks (`Zoom 200%`) / pembelajar dengan preferensi Mode Gelap.
- **Larangan Rekrutmen Sepihak:** Tidak merekrut siswa secara langsung tanpa surat izin sekolah & tinjauan persetujuan wali.

---

## 4. Skenario Tugas Pengujian (Moderated Think-Aloud)

> Memakai akun sintetis uji terisolasi (mis. `uji_ut_01`, bukan akun pribadi siswa) di lingkungan staging/development lokal dengan fitur non-MVP tetap mati (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`).

1. **Skenario 1 — Masuk Pertama & Eksplorasi Awal (~5 menit):** Membuka pengantar, membuat/memasuki akun uji, menentukan pilihan awal (*Belum tahu* atau jalur pilihan), lalu menjelaskan apa yang dipahami di *Arah Saya*.
2. **Skenario 2 — Mengelola Jalur, Panduan, & Tujuan (~7 menit):** Membuka *Jalur Saya*, memilih >1 jalur (mis. *Bekerja* + *Wirausaha* atau *Melanjutkan*), membaca satu *Panduan*, lalu menulis satu tujuan sendiri + mengatur tanda *Fokus*.
3. **Skenario 3 — Menentukan & Mengelola Langkah (~6 menit):** Berpindah ke *Langkah Saya*, menyaring langkah per tujuan/jalur, menambah langkah dari saran atau kustom, menandai 1 selesai, menunda 1 langkah, lalu mengecek pembaruan progres di *Jalur Saya*.
4. **Skenario 4 — Jadwal, Perubahan Arah, & Privasi (~7 menit):** Membuka *Jejak Waktu* untuk menemukan target waktu/perkembangan, lalu kembali ke *Jalur Saya* untuk memperbarui atau menghentikan → mengaktifkan kembali 1 tujuan, serta mengecek pengaturan Mode Gelap dan *Unduh/Hapus akun* di *Akun & Privasi*.

---

## 5. Instruksi Moderator & Pencatatan Kebingungan Pengguna

- **Sikap Moderator:** Netral, tidak mengarahkan atau membela antarmuka (*"Kami menguji aplikasinya, bukan menguji kamu; tidak ada jawaban benar atau salah"*). Jangan membantu kecuali peserta macet >90 detik (catat sebagai intervensi moderator).
- **Aturan Pencatatan Kebingungan (Confusion Log):** Untuk setiap kejadian bingung, moderator/notulis mencatat dalam tabel terstruktur:
  1. Kode peserta + layar/rute + viewport (Mobile/Desktop).
  2. Apa yang diharapkan peserta sebelum mengeklik vs apa yang terjadi di layar.
  3. Kode keparahan (`0` lancar · `1` ragu sesaat · `2` salah klik/salah paham istilah · `3` gagal tanpa bantuan).
  4. Kutipan kata-kata peserta apa adanya (verbatim) dan apakah penyebabnya teks, penempatan visual, atau logika fitur.

---

## 6. Metrik Keberhasilan (Tanpa Klaim Kuantitatif Berlebihan)

- **Completion Rate Tanpa Bantuan (`>= 80%`):** Peserta berhasil menyelesaikan Skenario 1–4 pada alur jalurnya.
- **Pemahaman Konsep Kunci (`>= 80%` peserta wawancara pasca-uji):** Mampu menjelaskan bedanya 4 pilar, kesetaraan 3 jalur, dan perbedaan Tujuan vs Fokus vs Langkah.
- **0 Kegagalan Fatal & Blocker Navigasi:** Tidak ada peserta yang terjebak modal, kehilangan data antar-halaman, atau terblokir validasi kuliah ketika memilih jalur *Bekerja*/*Wirausaha*.

---

## 7. Prosedur Persetujuan, Batasan Data, Penyimpanan, & Penghentian Sesi

1. **Prosedur Persetujuan Peserta & Wali (< 18 Tahun) — PRASYARAT WAJIB:**
   - Seluruh calon peserta di bawah 18 tahun **wajib** mendapatkan persetujuan tertulis (*informed consent*) dari **orang tua atau wali** yang disahkan terlebih dahulu oleh PO dan ahli hukum (`INV-02` & `INV-13`) sebelum jadwal sesi dimulai, disertai *assent* (persetujuan lisan/tertulis ramah remaja) dari siswa sendiri.
   - Lembar persetujuan menjelaskan dengan bahasa sederhana: bahwa aplikasi masih dalam tahap pengujian, fitur AI tidak aktif, sesi boleh berhenti kapan saja tanpa konsekuensi sekolah/nilai, dan data catatan uji tidak dikaitkan dengan nama asli siswa.
2. **Batasan Data yang Dikumpulkan (Data Minimization):**
   - **TIDAK dikumpulkan:** nama lengkap siswa, NIK/NISN, alamat rumah, nomor HP, foto wajah/rekaman video wajah, atau data akademik rapor/nilai asli.
   - **Yang dicatat:** kode pseudonim (`P01`..`P12`), jenjang kelas/jenis sekolah secara umum (mis. `SMK Kelas 12`), observasi navigasi/kebingungan teks, serta audio/catatan tanpa penyebutan identitas bila disetujui terpisah.
   - **Dilarang** meminta peserta menuliskan masalah pribadi berat, rahasia keluarga, atau data sensitif ke kolom catatan aplikasi.
3. **Kebijakan Penyimpanan & Penghapusan Data Uji:**
   - Akun sintetis sementara di database uji langsung dihapus permanen (`DELETE /api/v1/pengguna/saya` dan verifikasi DB) maksimal `1×24 jam` setelah sesi selesai.
   - Catatan observasi ber-pseudonim disimpan di folder riset internal tim produk dengan akses terbatas dan dimusnahkan atau diagregasikan menjadi temuan anonim setelah analisis Task pasca-uji selesai.
4. **Prosedur Penghentian Sesi (Right to Withdraw):**
   - Peserta atau orang tua/wali berhak menghentikan sesi atau menarik persetujuan **kapan saja** tanpa perlu memberi alasan.
   - Jika peserta tampak lelah, tertekan, atau meminta berhenti, moderator langsung mengakhiri sesi, mengucapkan terima kasih, memastikan peserta nyaman, dan langsung menghapus data akun uji sesi tersebut di hadapan peserta bila diminta.
