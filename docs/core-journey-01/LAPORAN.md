# Finalisasi 01B dan persiapan Core Journey 01

Ditulis untuk: Product Owner. Disusun 9 Desember 2026. Status: **siap diperiksa.** Tidak ada push, merge, deploy, upgrade Expo, atau perubahan profil rilis. Tidak ada perubahan UI baru, dan tidak ada Sprint 01C.

## 1. Status akhir Sprint 01B

| Hal | Status |
|---|---|
| Fungsi di web (390 dan 1280 px, terang dan gelap) | Diterima PO; bukti di [../ui-sprint-01b/LAPORAN-FINAL.md](../ui-sprint-01b/LAPORAN-FINAL.md) |
| Android | **Belum diuji.** Prosedur Expo Go SDK 57 siap: [ANDROID-EXPO-GO-SDK57.md](ANDROID-EXPO-GO-SDK57.md) |
| Kode | **Sudah di-commit lokal**, dua commit terpisah di branch `lanjut-ui-01b-arah-saya` (tabel di bagian 2). Belum di-push, belum di-merge |
| Teks baru | Semua tetap DRAF. `docs/persetujuan-teks-rilis.json` tidak disentuh |
| Repo induk | Tidak disentuh. Semua perubahan hanya di repo `LANJUT - App` |
| Tes server penuh (run terakhir di kode yang sama) | 1613 tes, 1564 lolos, 49 gagal: 48 kegagalan lama, dan 1 `lembar-review` (bagian 3) |

## 2. Commit

| Commit | Isi | Berkas kode |
|---|---|---|
| `7b0d628` | UI Sprint 01A: tiga perbaikan P0 Arah Saya, plus laporan dan bukti 01A dan review baseline (`docs/ui-baseline-01/`, `docs/ui-sprint-01a/`) | 12 berkas kode dan tes |
| `22dc4db` | UI Sprint 01B: Arahku personal, kartu pintu dihapus, prop `sorot` | 9 berkas (241 baris tambah, 93 hapus) ditambah `arah-saya-01b.test.js` |

Branch `lanjut-ui-01a-arah-saya` kini menunjuk `7b0d628` (isinya hanya 01A). Branch `lanjut-ui-01b-arah-saya` berisi keduanya. Dokumen laporan 01B, Core Journey, dan Android ada di commit ketiga (docs) di branch yang sama.

**Cara pemisahan, dan batasnya.** 01A dan 01B tidak pernah di-commit terpisah, dan tidak ada salinan kode 01A saat itu. Tiga berkas kode memuat keduanya (`lib/arahSaya.ts`, `hooks/useArahSaya.ts`, `components/screens/v2/ArahSayaV2.tsx`), ditambah dua berkas dokumen dan tes. Isi 01A pada berkas-berkas itu **saya susun ulang dengan membuang bagian 01B dari versi akhir**, bukan dari salinan asli 01A. Hasilnya saya periksa, tidak dijamin sama persis dengan versi 01A yang dulu:

- `tsc --noEmit` lolos pada commit 01A.
- 614 tes terkait pada commit 01A: 599 lolos, 15 gagal. Empat belas kegagalan ada di daftar lama. Satu (`perbaikan-kritis-048`, header keamanan web) gagal karena folder `dist/` hasil build, yang di-ignore Git, tidak ada di salinan kerja sementara; bukan kode.
- Versi akhir (`22dc4db`, sama dengan hasil kerja sebelum commit): `tsc` lolos; 806 tes terkait, 782 lolos, 24 gagal, daftarnya di bagian 3.
- Keadaan akhir pohon kerja tidak berubah oleh pemisahan: commit kedua dibuat dari selisih antara commit 01A dan pohon kerja yang sudah ada.

## 3. Investigasi tes yang tidak stabil

### 3.1 `lembar-review.test.js`: "setiap butir yang belum terverifikasi ... lengkap dengan perintah menandai"

**Yang gagal:** pada run penuh, tes ini gagal sekali dengan pesan `perintah menandai eksplorasi-tujuan/teknik-elektro tidak ada`. Dijalankan sendiri, lolos 6 dari 6 (dua kali), dan lolos di run penuh sebelum Sprint 01A.

**Lingkungan:** database uji terisolasi (MySQL 8.0 di wadah Docker sementara, port 3399, `lanjut_test`), bukan database dev maupun produksi.

**Penyebab yang saya buktikan (bukan lagi dugaan):**
1. Prodi pertama yang tidak punya profil di `profil_prodi` adalah `teknik-elektro`. Berkas `konten-eksplorasi-tujuan.test.js` memakai persis prodi itu sebagai fixture (`asal` = nilai uji) dan terus mengganti `status_verifikasi` baris itu antara `belum_diverifikasi` dan `terverifikasi` (fungsi `tandai`).
2. Penyusun lembar (`src/db/verifikasi/lembar-review.js`) tidak menulis perintah menandai untuk butir yang sudah `terverifikasi` (diganti riwayat tanda). Tes membandingkan daftar "belum terverifikasi" sebelum dan sesudah penyusunan, dan mewajibkan perintah untuk butir yang ada di kedua daftar. Bila baris fixture berganti status tepat saat lembar disusun, butirnya ada di kedua daftar tetapi lembar menuliskannya sebagai terverifikasi, jadi perintahnya tidak ada. Berkas tesnya sendiri sudah mencatat bahwa berkas tes lain berjalan paralel dan mengubah fixture.
3. **Reproduksi:** saya menjalankan sebuah pengubah status yang meniru fixture itu (baris `teknik-elektro`, status berganti sekitar 4.600 kali dalam 60 detik) sambil menjalankan `lembar-review.test.js` enam kali. **Satu dari enam run gagal dengan pesan yang sama persis**; lima lolos. Tanpa pengubah itu, lima run berurutan dengan berkas-berkas tetangga (`benih-verifikasi`, `verifikasi-konten`, `konten-eksplorasi-tujuan`, `eksplorasi-kampus`, `migrasi-jalur-seleksi`) tidak menghasilkan kegagalan `lembar-review`.

**Yang tidak bisa saya buktikan:** bahwa kegagalan pada run penuh tertentu itu memang terjadi pada saat toggling `konten-eksplorasi-tujuan` terjadi. Itu tidak tercatat. Mekanismenya terbukti bisa menghasilkan kegagalan yang sama dan satu-satunya penulis yang cocok; kecocokan waktu pada run asli tetap kesimpulan, bukan rekaman.

**Tidak terkait 01A atau 01B:** keduanya tidak menyentuh `profil_prodi`, verifikasi konten, atau lembar review.

**Perbaikan:** tidak saya kerjakan (di luar tugas ini). Pilihan bila Anda mau: berkas fixture memakai id yang tidak dipakai data asli, atau tes `lembar-review` mengabaikan baris milik fixture, atau kedua berkas dijalankan tidak paralel.

### 3.2 Temuan lain: `ngobrol-penghubung.test.js` (3 tes)

Saat menjalankan ulang tes terkait pada pohon akhir, tiga tes ini gagal (`Konteks modul: ...`, pesan `0 !== 1`; log menunjukkan `materi modul=0`). Yang saya periksa:

- Gagal juga **pada commit dasar `284495e`**, sebelum perubahan 01A atau 01B apa pun, di lingkungan yang sama. Jadi bukan akibat perubahan sprint ini.
- Gagal pada database uji yang baru dibuat ulang, dijalankan sendiri, dua kali berurutan. Tidak terpengaruh variabel lingkungan yang saya ubah (kunci AI, saklar portofolio, direktori berkas).
- Lolos di run penuh sebelumnya (tidak masuk daftar gagal).
- **Penyebab belum diketahui.** Dugaan saya hanya: tes ini bergantung pada data atau urutan yang dibuat berkas tes lain. Itu dugaan.

### 3.3 Daftar akhir tes terkait (806 tes)

24 gagal: `discover` 1, `fondasi-desain-v2` 1, `info-penting-tanggal` 1, `konten-banner` 1, `server-hapus-samarkan-035` 1, `luar-repo.js` 16 (mencari berkas di luar repo aplikasi), semuanya sudah ada di daftar sebelum 01A; ditambah `ngobrol-penghubung` 3 (bagian 3.2). Tidak ada kegagalan baru akibat 01A atau 01B.

## 4. Android

Prosedur: [ANDROID-EXPO-GO-SDK57.md](ANDROID-EXPO-GO-SDK57.md). Yang terbukti: daftar versi resmi Expo memuat Expo Go 57.0.9 untuk Android dan alamat APK-nya menjawab 200. Yang belum: tampilnya SDK 57 di halaman `expo.dev/go`, terpasangnya APK di HP, dan seluruh prosedur dari awal sampai akhir.

## 5. Perjalanan siswa

[PERJALANAN-SISWA.md](PERJALANAN-SISWA.md): satu skenario, enam langkah, dengan status Berfungsi, Membingungkan, atau Belum tersedia per langkah dan kolom kosong untuk hasil Anda. Hasil penelusuran saya di web 390 px dengan dua akun sintetis:

- **Berfungsi:** pendaftaran (dua jalur umur), "Belum tahu", Panduan jalur dengan contoh langkah, tulis tujuan, tambah langkah (dari saran dan tulis sendiri), progres konsisten di tiga layar.
- **Membingungkan:** penghitung langkah pendaftaran berubah (7, 8, 9); dua pintu "eksplorasi" tanpa penjelasan bedanya; target waktu diketik manual; tujuan bertanda jalur tidak membuat jalur terpilih, sehingga Arahku tetap "Masih eksplorasi".
- **Belum tersedia:** isi Jelajah yang nyata (di dev hanya contoh bertanda [DUMMY]), jalan dari Jelajah ke tujuan atau langkah, dan penyimpanan "Belum tahu" di server.

## 6. Yang belum diperiksa atau berisiko

- Semua yang terkait Android (di atas).
- Skenario perjalanan hanya dijalankan di web, bukan di HP; mode gelap, offline, dan huruf besar tidak dicoba di skenario itu.
- Pemisahan 01A: versi 01A berkas bercampur adalah susunan ulang (bagian 2).
- Run penuh terakhir tidak diulang sesudah commit karena kode tidak berubah sejak run itu; hanya `tsc` dan tes terkait yang diulang.
- Satu langkah memerlukan keputusan Anda sebelum ada yang diubah: apakah empat butir "Membingungkan" perlu ditangani.
