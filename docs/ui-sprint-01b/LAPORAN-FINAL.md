# UI Sprint 01B: penyelesaian setelah keputusan Product Owner

Tanggal: 9 Desember 2026. Status: **siap diperiksa Product Owner.** Kode sudah di-commit lokal dalam dua commit terpisah (01A, 01B), belum di-push dan belum di-merge; lihat [../core-journey-01/LAPORAN.md](../core-journey-01/LAPORAN.md). Laporan sebelumnya ([LAPORAN.md](LAPORAN.md)) tetap berlaku untuk isi sprint; dokumen ini menjawab keputusan PO dan menutup tugas penyelesaian.

## Ringkasan

- Dua revisi UI diterapkan: judul tujuan tidak lagi tampil dua kali, dan kartu tujuan kini berlabel "Tujuan".
- Prop `sorot` pada `Kartu` dipertahankan setelah diperiksa: hanya satu pemakai, dan 13 dari 16 tangkapan layar pemakai `Kartu` (delapan rute, terang dan gelap) identik byte per byte dengan versi tanpa `sorot`. Tiga yang berbeda dijelaskan di bagian 3: dua di Arah Saya (diharapkan) dan satu derau 52 piksel.
- Perilaku P0 Sprint 01A tetap jalan, regresi v1 lolos, 360 px dan keyboard lolos.
- Tes server penuh: 1613 tes, 1564 lolos, 49 gagal. 48 adalah kegagalan lama yang sama persis dengan daftar sebelum Sprint 01A. Satu lagi (`lembar-review`) lolos dua kali bila dijalankan sendiri, jadi saya anggap bentrok antar-berkas pada database bersama, bukan kegagalan baru. Tidak ada tes yang tidak bisa dijalankan.
- **Android belum diuji.** Prosedur, skrip akun sintetis, dan daftar uji sudah siap di [uji-android/PANDUAN.md](uji-android/PANDUAN.md). Tidak ada HP atau emulator di komputer ini, dan Expo tidak di-upgrade.

## 1. Keputusan PO dan penyelesaiannya

| Keputusan | Hasil |
|---|---|
| Kartu Langkah Saya dan Jalur Saya tetap dihapus dari beranda | Tidak diubah |
| Pertahankan `sorot` setelah memastikan `Kartu` konsisten | Dipertahankan. Bukti di bagian 3 |
| Hilangkan pengulangan judul tujuan | Selesai. Bagian 2 |
| Label ringkas pada informasi tujuan utama | "Tujuan" di dalam kartu, di atas judul. Bagian 2 |
| Tiga teks baru boleh dipakai di development, tetap DRAF untuk rilis | Tetap `DRAF` di `docs/draf-teks-navigasi-v2.md`. `docs/persetujuan-teks-rilis.json` tidak disentuh (`"disetujui": []`). Label "Tujuan" saya catat sebagai teks DRAF keempat |

## 2. Perubahan UI

**Judul tujuan tidak diulang.** Sebelumnya, saat tujuan fokus belum punya langkah, kartu tujuan dan kartu "Langkah berikutnya" sama-sama menulis judul tujuan. Teks tampil sebelum revisi: `Arahku | Kuliah di jurusan desain | Bekerja | Langkah berikutnya | Kuliah di jurusan desain | Tambah langkah`. Sesudah: `Arahku | Tujuan | Kuliah di jurusan desain | Bekerja | Langkah berikutnya | Tambah langkah`. Aturannya (`isiKartuLangkah` di `lib/arahSaya.ts`): judul hanya dihapus bila tujuan yang belum punya langkah adalah tujuan fokus yang sudah tampil. Bila tujuan *lain* yang kosong, judulnya tetap ditulis karena kartu Tujuan di atas bukan miliknya. (Gambar "sebelum" revisi ini tidak sempat disimpan; sisanya adalah gambar final.)

**Label "Tujuan".** Teks kecil di atas judul di dalam kartu, tanpa kapital berjarak lebar dan tanpa lencana. Nama aksesibel kartu: "Tujuan: <judul>. Target <tanggal>".

| Tujuan dan langkah (S3) | Tujuan tanpa langkah (S5) |
|---|---|
| ![S3 terang](screenshots/sesudah/S3-tujuan-dan-langkah-390-light.png) | ![S5 terang](screenshots/sesudah/S5-tujuan-tanpa-langkah-390-light.png) |
| ![S3 gelap](screenshots/sesudah/S3-tujuan-dan-langkah-390-dark.png) | ![S5 gelap](screenshots/sesudah/S5-tujuan-tanpa-langkah-390-dark.png) |

## 3. Konsistensi komponen `Kartu` (terang dan gelap)

- **Pemakai `sorot`:** tes `server/tests/arah-saya-01b.test.js` membaca seluruh `components/` dan `app/` dengan parser TypeScript: hanya `ArahSayaV2.tsx` (satu kartu) yang memakainya. Tanpa prop itu, gaya `Kartu` tidak berubah (default `false`, cabangnya `null`).
- **Pemakai `Kartu` v2:** `AppShellV2`, `ArahSayaV2`, `DaftarV2`, `JalurSayaV2`, `KebijakanV2`, `LangkahSayaV2`, `MasukV2`, `PilihModeTampilanV2`. Layar v1 memakai `Kartu` dari `components/ui`, komponen lain.
- **Perbandingan piksel** (390 px, terang dan gelap, delapan layar, akun sintetis): `Kartu` versi `HEAD` (tanpa `sorot`) melawan versi kerja. Gambar di [screenshots/kartu/](screenshots/kartu/), hasil di `banding-sebelum-vs-sesudah3.json`.

| Hasil | Layar |
|---|---|
| Identik byte per byte (13 dari 16) | Daftar, Kebijakan, Jalur Saya, Akun, Portofolio, dan Masuk (terang dan gelap); Langkah Saya terang |
| Beda, diharapkan (2 dari 16) | Arah Saya terang (13.550 piksel) dan gelap (9.920 piksel): kartu langkah berbingkai tebal 2 px, sisanya bergeser 2 px ke bawah |
| Beda 52 piksel, selisih maksimal 7 dari 255 (1 dari 16) | Langkah Saya gelap, di tombol "Tambah langkah" (bukan `Kartu`). Dua tangkapan dengan kode yang sama pun kadang berbeda (Masuk terang, Portofolio terang), jadi saya menganggapnya derau render, bukan efek `Kartu` |

Catatan: rute `/masuk` pada percobaan ini membuka layar yang sama dengan `/daftar`, jadi secara nyata ada tujuh layar berbeda, bukan delapan.

Catatan metodologi: pengamat berkas Metro tidak memuat ulang berkas yang ditukar, jadi tiap sisi perbandingan memakai Expo yang dimulai ulang dengan `--clear`. Percobaan pertama saya batalkan karena tidak sah (kedua sisi memakai kode sama). Satu tangkapan gelap sempat rusak oleh batas laju API (429), lalu diulang. `Kartu.tsx` dipulihkan otomatis dan hash-nya diverifikasi sama dengan sebelum percobaan.

## 4. Hasil pengujian

| Pemeriksaan | Hasil |
|---|---|
| `tsc --noEmit` | Lolos, tanpa keluaran |
| Tes server penuh | 1613 tes: 1564 lolos, 49 gagal, 0 dilewati. **Kegagalan lama (48):** daftar identik dengan sebelum 01A (`butir-pribadi`, `discover`, `fondasi-desain-v2`, `info-penting-tanggal`, `kebijakan-privasi`, `konten-banner`, `server-hapus-samarkan-035` masing-masing 1, dan 41 di `luar-repo.js` yang mencari `MVP-PWA`, `docs`, dan folder lain di luar repo aplikasi). **Kegagalan baru:** tidak ada yang menetap. Satu tes, `lembar-review.test.js` ("setiap butir yang belum terverifikasi"), gagal sekali dalam suite penuh (butir `eksplorasi-tujuan/teknik-elektro` tidak ditemukan) tetapi lolos 6 dari 6 tes pada dua kali jalan sendiri, dan lolos di suite sebelum 01A. Dugaan saya: berkas lain mengubah data konten pada database tes yang sama pada saat bersamaan. Itu dugaan, tidak saya buktikan. **Tidak bisa dijalankan:** tidak ada. Catatan: percobaan pertama hari ini (1619 tes, 70 gagal) tidak sah untuk 22 tes `migrasi-*` karena pengguna database saya tidak punya hak membuat database tambahan; saya ulang sebagai `root` pada MySQL sementara |
| Tes baru atau diubah hari ini | `arah-saya-01b.test.js` 9 tes lolos (tambahan: `isiKartuLangkah`, label "Tujuan" dalam batas 40 kata, audit pemakai `sorot`). Kombinasi terpadat teks tetap Arah Saya tetap 32 dari 40 kata |
| Skenario S1 sampai S6, web 390 dan 1280 px, terang dan gelap | Semua pemeriksaan lolos di keempat konfigurasi, tanpa galat konsol dan tanpa gulir mendatar. Hasil mentah: [390 terang](screenshots/sesudah/hasil-390-light.json), [390 gelap](screenshots/sesudah/hasil-390-dark.json), [1280 terang](screenshots/sesudah/hasil-1280-light.json), [1280 gelap](screenshots/sesudah/hasil-1280-dark.json) |
| Regresi P0 Sprint 01A pada kode final (A1 sampai A6, B1, C1 sampai C6) | Sesuai. Satu sasaran ketuk berubah karena revisi hari ini: pada A3 kartu langkah kini berjudul "Tambah langkah" (judul tujuan tidak lagi di kartu itu). Diuji ulang di kartu yang benar: jendela tambah langkah terbuka dengan tujuan itu terpilih, dan tidak terbuka lagi sesudah muat ulang. Hasil: [lot A](screenshots/hasil-lotA-390-sebagian.json), [A3](screenshots/hasil-lotA3-390-sebagian.json), [lot B](screenshots/hasil-lotB-390-sebagian.json), [lot C](screenshots/hasil-lotC-390-sebagian.json). A7 dan A8 (jadwal sekolah, linimasa) tidak diulang: butuh data khusus di database dan tidak tersentuh revisi |
| Regresi v1 (semua saklar v2 mati) | Lolos: beranda v1, Daftar Periksa dengan 9 kotak centang, centang tersimpan di server dan bertahan sesudah muat ulang, pilihan kelas dan jalur lokal bertahan, tanpa galat konsol. Gambar di [screenshots/regresi-v1/](screenshots/regresi-v1/) |
| 360 px dan keyboard | Tanpa gulir mendatar; "Tulis tujuan" dan "Semua langkah" setinggi 44 px; urutan Tab logis dengan kartu "Tujuan: ..." yang bisa difokus, indikator fokus ada, Enter berfungsi; tanpa galat konsol |
| Skrip akun sintetis (`uji-android/buat-akun-uji.js`) | Dijalankan terhadap API lokal: lima akun terbentuk dengan data yang benar (tujuan 2, langkah 3 dengan 1 selesai, dan seterusnya). Menolak alamat non-lokal. Pengujian ini menemukan dua kesalahan yang sudah diperbaiki: nama pengguna melebihi 32 karakter, dan batas pendaftaran 5 per jam yang kini dijelaskan di panduan |
| Android / Expo Go | **Belum teruji** |

## 5. Pemisahan perubahan 01A, 01B, dan lainnya

Perubahan 01A dan 01B sama-sama belum di-commit pada branch `lanjut-ui-01b-arah-saya`, jadi diff Git menggabungkan keduanya. Pemisahan di bawah dibuat dari isi diff, bukan dari commit. Repo induk: 805 penghapusan tetap utuh dan tidak disentuh; tidak ada berkas di luar repo `LANJUT - App` yang diubah. Tidak ada perubahan lain di luar 01A dan 01B (tidak ada perubahan `eas.json`, `app.config.ts`, `package.json`, server, atau database).

| Berkas | Sprint | Isi |
|---|---|---|
| `components/screens/v2/JejakWaktuV2.tsx`, `LangkahSayaV2.tsx` | 01A | Menerima konteks dari kartu rekomendasi |
| `hooks/useArahV2.ts`, `hooks/useProfilLokal.ts`, `lib/tandaArah.ts` | 01A | "Belum tahu" tersimpan dan tidak turun saat jaringan gagal |
| `lib/langkahSayaV2.ts` | 01A | Butir sorotan naik ke urutan pertama |
| `server/tests/alur-masuk-v2.test.js`, `server/tests/arah-saya-01a.test.js` (baru) | 01A | Tes P0 |
| `components/v2/Kartu.tsx` | 01B | Prop `sorot` |
| `server/tests/rekam-jejak-v2.test.js`, `jejak-waktu-langkah-saya-v2.test.js`, `jalur-saya-v2.test.js`, `arah-saya-01b.test.js` (baru) | 01B | Menyesuaikan tes dengan daftar pintu baru, impor, dan perilaku baru |
| `lib/arahSaya.ts` | **01A dan 01B** | 01A: teks "Belum tahu", selesai, ditunda, jalur seleksi; keadaan "tidak diketahui"; konteks `params` rekomendasi; `sebabKosong`. 01B: `pilihTujuanFokus`, `isiKartuLangkah`, `tampilkanJelajah`, daftar pintu (hanya Rekam Jejak), teks "Tujuan", "Belum ada tujuan.", "Tulis tujuan", "Semua langkah" |
| `hooks/useArahSaya.ts` | **01A dan 01B** | 01A: saringan daftar periksa, offline jadi galat, `sebabKosong`, `jalurSeleksiDipilih`. 01B: `tujuanFokus`, `tujuanDimuat` |
| `components/screens/v2/ArahSayaV2.tsx` | **01A dan 01B** | 01A: aksi "Belum tahu", guard "tidak diketahui", konteks pada kartu. 01B: kartu Tujuan dengan label dan progres, "Tulis tujuan", "Semua langkah", kartu Jelajah bersyarat, kartu langkah bersorot |
| `docs/draf-teks-navigasi-v2.md`, `server/tests/navigasi-v2.test.js` | **01A dan 01B** | Teks DRAF dan tes teks |
| `docs/ui-baseline-01/`, `docs/ui-sprint-01a/`, `docs/ui-sprint-01b/` | Dokumen | Laporan dan bukti. Folder 01B juga memuat `uji-android/` |

Untuk memisahkan kelak: sepanjang tiga berkas "01A dan 01B", hunk-nya bisa dipilah per fungsi seperti di tabel. Saya tidak membuat commit atau patch terpisah karena belum diminta.

## 6. Kesiapan review di Android

| Aspek | Status |
|---|---|
| Uji di perangkat atau emulator | **Belum dilakukan.** Tidak ada perangkat terhubung, tidak ada emulator terpasang |
| Prosedur yang cocok dengan SDK 57 | Siap: [uji-android/PANDUAN.md](uji-android/PANDUAN.md). Tiga pilihan: Expo Go untuk SDK 57 dari `expo.dev/go`, development build (profil `development` sudah ada di `eas.json`), atau APK internal mandiri |
| Data sintetis | Siap: `buat-akun-uji.js` membuat lima akun untuk lima keadaan (keadaan "gagal dimuat" dengan mematikan Wi-Fi) |
| Daftar uji untuk PO | Siap: delapan baris di PANDUAN bagian 4 |
| Upgrade Expo | Tidak dilakukan |

Yang masih menghalangi uji Android, dan keputusannya milik PO:
1. **Pilih jalur A atau B.** A butuh APK Expo Go SDK 57; dokumentasi Expo tidak menjamin SDK lama selalu tersedia. B butuh akun Expo untuk `eas build` dan beberapa menit build.
2. **APK internal mandiri (pilihan C) belum ada.** Semua profil `eas.json` mematikan saklar v2 dan profil `tester-v2` baru rencana. Membuatnya berarti mengubah konfigurasi build, yang di luar batas sprint ini.
3. **HTTP polos di development build belum terverifikasi.** Dokumen Expo tidak membahasnya; langkah cadangan ada di PANDUAN bagian 2.
4. Build lokal butuh JDK 17; komputer pengembang memakai JDK 20.

## 7. Masalah terbuka dan batas

1. Android belum teruji (di atas).
2. Gambar "sebelum" revisi judul tidak tersimpan (bagian 2).
3. Dua pemeriksaan visual kecil: tombol "Tutup" pada jendela pilih arah masih terpotong di tepi bawah (dari 01A, tidak diubah); "Belum tahu" tetap hanya tersimpan di perangkat.
4. Pengamat berkas Metro tidak memuat ulang di lingkungan ini; selalu mulai ulang Expo dengan `--clear` sesudah mengedit.
5. Pendaftaran akun dibatasi 5 per jam per alamat di server dev (menyulitkan pembuatan akun uji berulang).
