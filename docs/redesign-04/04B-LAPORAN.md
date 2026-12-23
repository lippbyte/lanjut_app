# 04B • Jelajah dan Detail Bidang

17 Desember 2026 · **Siap untuk technical QA** · Verifikasi mandiri di Chromium dengan ekspor Expo lokal, akun sintetis dan respons API simulasi. Konten Kuliner tetap draf untuk uji internal. Belum ada persetujuan rilis.

## Perubahan

- Jelajah memakai langit, kelinci eksplorasi dan Poppins dari Arah Saya. Kartu Kuliner membuka gambaran bidang. Pratinjau tiga jalur berdampingan dengan ringkasan pada desktop. Filter berada di dekat kartu server yang disaring.
- Detail mendahulukan Melanjutkan, Bekerja dan Wirausaha. Kegiatan, keterampilan, sumber, uraian panjang dan pertimbangan jalur bisa dibuka sesuai kebutuhan. Pengantar pilihan, termasuk batasan rekomendasi, tetap terlihat. Siswa tetap menentukan sendiri jalur dan prioritas saat menyimpan.
- Pergantian tahap pada path yang sama mengembalikan posisi gulir ke atas. Berpindah tab mempertahankan fokus dan memperbarui parameter jalur. Form dan langkah memakai Poppins.
- Perubahan terarah pada `JelajahV2.tsx`, `JelajahUI.tsx`, `BidangV2.tsx`, `AppShellV2.tsx` dan daftar pemakai Poppins di `restore-v1-arah-saya.test.js`. Empat berkas awal disalin dan hash diperiksa sebelum edit. `GridResponsifV2.tsx` tetap identik. Tidak ada perubahan server, API, data, SDK, saklar atau konfigurasi produksi.

## Bukti web

| Layar | Awal 390×844 | 390×844 | 390×844 | 1280×900 | 1280×900 |
|---|---|---|---|---|---|
| Jelajah | [Sebelum](bukti-04b/awal-jelajah-390.png) | [Terang](bukti-04b/jelajah-390-terang.png) | [Gelap](bukti-04b/jelajah-390-gelap.png) | [Terang](bukti-04b/jelajah-1280-terang.png) | [Gelap](bukti-04b/jelajah-1280-gelap.png) |
| Bidang | [Sebelum](bukti-04b/awal-bidang-390.png) | [Terang](bukti-04b/bidang-390-terang.png) | [Gelap](bukti-04b/bidang-390-gelap.png) | [Terang](bukti-04b/bidang-1280-terang.png) | [Gelap](bukti-04b/bidang-1280-gelap.png) |
| Jalur | [Sebelum](bukti-04b/awal-jalur-390.png) | [Terang](bukti-04b/jalur-390-terang.png) | [Gelap](bukti-04b/jalur-390-gelap.png) | [Terang](bukti-04b/jalur-1280-terang.png) | [Gelap](bukti-04b/jalur-1280-gelap.png) |

[Desktop awal](bukti-04b/awal-jelajah-1280.png) · [Tablet](bukti-04b/bidang-768.png) · [Desktop 1024](bukti-04b/jelajah-1024.png) · [Teks 130%](bukti-04b/jalur-font-130.png) · [Sumber](bukti-04b/sumber.png) · [Wirausaha](bukti-04b/wirausaha.png) · [Galat](bukti-04b/galat.png)

Pada [iterasi pertama 360×640](bukti-04b/iterasi-jelajah-360.png), navigasi menutupi sebagian tombol. [Hasil akhir](bukti-04b/jelajah-360-gelap.png) memakai jarak lebih rapat dan ilustrasi lebih kecil. Pada 390×844 ketiga jalur terlihat sekaligus. Pada layar pendek atau teks besar, gulir tetap diperlukan. Judul kartu desktop kini sejajar. Ringkasan saat gagal memuat juga sudah dipisahkan dari gambar sekolah.

## Hasil uji

- **Lulus** TypeScript `tsc --noEmit`, pemeriksaan diff dan ekspor lokal web, Android, iOS. **98/98** tes Node lulus di kelompok `jelajah-v2`, `jelajah-bidang`, `discover-app`, `jalur-saya-v2`, `navigasi-v2`, `responsif-web-045` dan `restore-v1-arah-saya`.
- Dengan `alur-masuk-v2`, **129/132** lulus. Tiga pemeriksaan lintas layar gagal pada pola rute persetujuan di `TampilanAkunV2`, teks hapus di `ProfilEksplorasiV2` dan lebar literal 420 di `LatarLangit`. Ketiganya cocok dengan [hash awal](../redesign-03/BASELINE-01D-02C.csv). Pemeriksaan jarak [sebelumnya](../redesign-03/HASIL-TES.md) berhenti di BidangV2 dan kini mencapai LatarLangit. Ketiga berkas itu tidak diubah.
- **Browser** di 360, 375, 390, 430, 768, 1024 dan 1280 px serta 812×375. Kedua tema diuji di 360, 390 dan 1280. Pada tiga layar utama tidak terdeteksi luapan horizontal halaman, tombol atau tab terukur di bawah 48×48, maupun judul utama tanpa Poppins. Teks 130% disimulasikan lewat DOM pada 360×640 sampai formulir tujuan.
- **Interaksi lulus** untuk Enter, Spasi, panah dua arah, kembali, muat ulang tab Bekerja, tautan jalur asing, buka/tutup panel, galat dan coba lagi, penyaringan kartu draf server serta Escape pada dialog. Gerak normal dan reduced motion dicoba.
- **Alur simulasi** dari Kuliner → Bekerja → Kerja di dapur → [tujuan](bukti-04b/tujuan.png) → [pilih langkah](bukti-04b/langkah.png) → [tersimpan](bukti-04b/tersimpan.png) → [Arah Saya](bukti-04b/arah-saya.png). Satu POST tujuan dan satu POST langkah dengan ID tujuan yang sesuai. Tanpa centang, langkah ditolak. Kunjungan ulang mengenali tujuan dan langkah lama.

**Belum diverifikasi** pada perangkat Android/iOS fisik, TalkBack, VoiceOver, Safari dan server nyata. QA berikutnya perlu memeriksa safe area, keyboard, tombol kembali Android, font sistem besar, pembukaan sumber eksternal dan persistensi setelah masuk ulang. Belum ada verifikasi independen. Tidak ada commit atau deploy. Kelompok 5 belum dimulai.
