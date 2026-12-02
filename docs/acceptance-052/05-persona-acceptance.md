# Tahap 8a — Evaluasi Penerimaan Produk Berbasis 4 Persona (`docs/acceptance-052/05-persona-acceptance.md`)

> **Catatan Penting (§10 & §13):** Evaluasi di bawah ini dilakukan melalui eksekusi end-to-end **terhadap Chrome sungguhan (`dist/` + API lokal `lanjut_dev`)** menggunakan 4 persona pengguna sintetis dengan akun sementara terisolasi (dibersihkan total setelah uji). Simulasi ini memvalidasi kesiapan teknis alur pengguna sebelum uji pengguna nyata terhadap siswa dijalankan dengan persetujuan PO & legal (`08-usability-test-plan.md`).

---

## Ringkasan Penilaian 4 Persona

| Persona | Profil Uji | Skenario Utama yang Dijalankan | Hasil Teknis & Pengalaman |
|---|---|---|---|
| **Persona A** — *Belum Tahu* | Siswa kelas 10 SMA memilih **Belum tahu** saat mendaftar, tanpa `prodi_impian` | Melihat *Arah Saya*, membuka panduan di *Jalur Saya*, menulis tujuan eksploratif bebas jalur (`"Mengenal minat diri setelah lulus 052"`), mengecek *Langkah Saya* (accordion PTN terlipat), reload | **Diterima** — pengalaman tenang, tidak menghukum/memaksa kuliah maupun memilih prodi sejak awal |
| **Persona B** — *Ingin Kuliah* | Siswa kelas 12 SMA memilih **Melanjutkan Pendidikan** + memilih prodi impian | Mengecek kartu prodi di *Jalur Saya*, melihat daftar seleksi PTN terbuka & relevan di *Langkah Saya*, menambah tujuan bertarget tanggal (`2027-06-15`) lalu mengecek kemunculannya di *Jejak Waktu*, kemudian mengosongkan `prodi_impian` lewat *Ubah profil* (`CF-11`) | **Diterima** — tujuan bertarget muncul rapi di *Jejak Waktu* dan prodi impian tetap murni opsional |
| **Persona C** — *Ingin Bekerja* | Siswa kelas 12 SMK memilih **Bekerja**, tanpa `prodi_impian` | Memastikan *Arah Saya* menampilkan `"Bekerja"`, *Jalur Saya* **tidak** menampilkan kartu paksa prodi, membuka modal *Panduan* Bekerja, menulis tujuan `"Kerja Teknisi Jaringan 2027"`, memastikan bagian PTN di *Langkah Saya* tetap terlipat (`aria-expanded="false"`), menautkan 2 langkah (saran jalur + kustom) & mencentang 1 selesai → progres tujuan menjadi `1/2 langkah` | **Diterima** — kesetaraan jalur *Bekerja* terjaga nyata; orientasi kuliah tidak mendominasi |
| **Persona D** — *Multi-Jalur* | Siswa kelas 11 SMA memilih **Bekerja** dan **Wirausaha** sekaligus | Menulis 2 tujuan lintas jalur (`Wirausaha` & `Bekerja`), menyunting ke versi 2 (*Riwayat*), menukar tanda *Fokus*, menambah & menunda lalu mengaktifkan kembali langkah, *Hentikan* → *Selesai & dihentikan (1)* → *Lanjutkan lagi*, ekspor data & ubah nama profil, lalu menguji hapus akun permanen + penolakan login ulang | **Diterima** — alur fleksibel multi-jalur, multi-tujuan, dan pengarsipan reversibel berjalan utuh |

---

## Temuan Detail per Persona

### 1. Persona A — Belum Tahu
- **Bukti Chrome (`verify_052_results.json`):** `arah_exploratory_prompt: true`, `panduan_modal_ok: true`, `ptn_collapsed_when_belum_tahu: true`, `goal_persisted_without_pathway_or_prodi: true`.
- **Kesimpulan Pengalaman:** Pengguna yang belum menentukan arah tidak disambut pesan kosong yang mengintimidasi dan tetap bisa mencatat tujuan eksplorasi pribadi tanpa harus memilih salah satu dari 3 jalur maupun prodi.

### 2. Persona B — Ingin Kuliah
- **Bukti Chrome (`verify_052_results.json`):** `shows_prodi_card: true`, `ptn_open_with_options: true`, `jejak_waktu_shows_target_date: true`, `CF_11_clear_prodi_ok: true`.
- **Catatan Produk Penting:** Data jadwal resmi SNBP/SNBT/TKA saat audit `audit_052.json` menunjukkan 3 tahapan resmi TKA 2026 (`Pendaftaran akun TKA`, `Pelaksanaan TKA`, `Pelaksanaan susulan TKA` Jul–Nov 2026) berada di kategori *Sudah lewat* pada `2026-12-02` untuk Kelas 12, sementara 3 tahapan lainnya (`sosialisasi`, `pdss`, `daftar-snbp`) berstatus `belum_diverifikasi` (`mockup`). Jadwal seleksi 2027 tercatat `belum_resmi` namun *segar* (diperiksa `2026-11-27`, umur `5` hari).

### 3. Persona C — Ingin Bekerja
- **Bukti Chrome (`verify_052_results.json`):** `CF_01_arah_consistent: true`, `no_forced_prodi_card: true`, `panduan_bekerja_ok: true`, `ptn_collapsed_as_optional: true`, `CF_03_04_linked_step_updates_goal_progress: true`.
- **Catatan Teknis yang Terverifikasi:** Saat membuka modal *Tambah langkah*, tombol penautan `"Tujuan terkait (opsional)"` berada di bagian atas sebelum tab `Saran jalur` dan `Tulis sendiri`, sehingga baik langkah dari `Saran jalur` maupun langkah kustom dapat ditautkan ke tujuan *Bekerja* yang sama dan langsung memperbarui kartu progres di *Jalur Saya* (`1/2 langkah`).

### 4. Persona D — Multi-Jalur
- **Bukti Chrome (`verify_052_results.json` + tangkapan layar):** `multi_jalur_multi_tujuan_fokus_ok: true`, `steps_and_archive_reversible: true`.
- **Bukti Visual Mode Gelap `1280×800`:**
  - [`01-arah-saya-multi-jalur-1280-dark.png`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/evidence/screenshots/01-arah-saya-multi-jalur-1280-dark.png): menampilkan dua chip jalur setara (`Bekerja`, `Wirausaha`) di *Arahku* dan langkah berikutnya tanpa kepadatan berlebih.
  - [`02-jalur-saya-multi-tujuan-1280-dark.png`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/evidence/screenshots/02-jalur-saya-multi-tujuan-1280-dark.png): menampilkan kartu 3 jalur sejajar dengan 2 jalur terpilih, 2 kartu tujuan dengan tombol `Ubah`, `Langkah`, `Lepas fokus`, `Selesai`, `Hentikan`, `Riwayat`, dan bilah *Perjalananmu* tanpa tumpang tindih atau pemotongan teks.
