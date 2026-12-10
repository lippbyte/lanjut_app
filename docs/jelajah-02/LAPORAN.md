# Jelajah 02: bidang Kuliner siap dicoba

Disusun 10 Desember 2026.

**Status:** diterima Product Owner secara fungsional untuk development web. Belum diterima untuk Android maupun rilis publik. Semua teks baru masih DRAF. Sudah di-commit lokal, belum di-push.

Untuk mencoba di HP: [ANDROID-EXPO-GO.md](ANDROID-EXPO-GO.md).

Siswa bisa: membuka Jelajah, memilih Kuliner, membaca salah satu dari tiga jalur beserta sumbernya, menjadikan satu pilihan sebagai tujuan, memilih langkah persiapan, lalu melihat hasilnya di Arah Saya.

## Cara mencoba

Buka dua jendela PowerShell.

```powershell
# Jendela 1, folder "LANJUT - App": nyalakan database development
docker compose -f docker-compose.dev.yml --env-file .env.dev.local up -d
cd server
$env:DISCOVER_AKTIF = "1"; $env:JALUR_TUJUAN_AKTIF = "1"
npm start

# Jendela 2, folder "LANJUT - App"
npm run web:jelajah
```

Buka alamat yang dicetak Expo (biasanya `http://localhost:8081`), masuk dengan akun dev, ketuk tab **Jelajah**.

`npm run web:jelajah` hanya menyalakan saklar untuk proses itu. Berkas `.env`, `eas.json`, dan bawaan aplikasi tidak berubah. Saya menguji perintah ini di port 8091 dengan database sementara, bukan di port dan database Anda.

## 1. Perjalanan satu siswa

Akun sintetis, web 390 px, server dan database development.

| 1. Jelajah | 2. Kuliner | 3. Jalur Bekerja |
|---|---|---|
| ![Jelajah memuat satu kartu Kuliner](gambar/01-jelajah-390.png) | ![Gambaran bidang Kuliner dan tiga jalur](gambar/02-kuliner-390.png) | ![Rincian jalur Bekerja dengan tombol Jadikan tujuan](gambar/03-jalur-bekerja-390.png) |
| Satu kartu: Kuliner. | Gambaran, kegiatan, keterampilan, tiga jalur, sumber. Belum ada yang tersimpan. | Dua contoh pilihan, kelebihan, tantangan, persiapan, sumber. Siswa mengetuk **Jadikan tujuan** pada "Kerja di dapur". |

| 4. Tinjau tujuan | 5. Pilih langkah | 6. Tersimpan |
|---|---|---|
| ![Formulir tujuan terisi judul, jalur belum dipilih](gambar/04-form-tujuan-390.png) | ![Dua saran dicentang, satu teksnya diubah](gambar/06-langkah-disunting-390.png) | ![Pesan dua langkah ditambahkan](gambar/07-langkah-tersimpan-390.png) |
| Judul terisi dan bisa diubah. Jalur dan fokus utama **tidak** dipilihkan. **Batal** tidak menyimpan apa pun. | Siswa mengubah judul menjadi "Bekerja di dapur hotel", lalu mencentang dua dari tiga saran dan menyunting satu. | "2 langkah ditambahkan." Saran yang tidak dicentang tidak disimpan. |

| 7. Arah Saya | 8. Langkah Saya |
|---|---|
| ![Arah Saya menampilkan tujuan dengan 0 dari 2 langkah](gambar/08-arah-saya-390.png) | ![Langkah Saya memuat dua langkah di bawah tujuan](gambar/09-langkah-saya-390.png) |
| Tujuan tampil dengan "0/2 langkah" dan langkah berikutnya. Tetap ada setelah halaman dimuat ulang. | Dua langkah terhubung ke tujuan yang benar. |

## 2. Tampilan desktop, mode gelap, dan keadaan khusus

**Desktop 1280 px**

| Gambaran bidang (terang) | Jalur Wirausaha (gelap) |
|---|---|
| ![Gambaran Kuliner di desktop](gambar/m-kuliner-1280-terang.png) | ![Jalur Wirausaha di desktop mode gelap](gambar/m-jalur-1280-gelap.png) |

| Formulir tujuan | Pilih langkah, dengan catatan tujuan fokus |
|---|---|
| ![Formulir tujuan di desktop](gambar/m-tujuan-1280-terang.png) | ![Pilih langkah di desktop](gambar/m-langkah-1280-terang.png) |

**HP 360 px, gelap, dan keadaan khusus**

| 360 px gelap | Tujuan sudah ada | Gagal menyimpan |
|---|---|---|
| ![Kuliner 360 px mode gelap](gambar/m-kuliner-360-gelap.png) | ![Peringatan tujuan yang sama sudah ada](gambar/11-sudah-punya-tujuan-390.png) | ![Pesan gagal menyimpan, isian tetap ada](gambar/14-gagal-simpan-tujuan-390.png) |

| Gagal memuat | Belum ada konten | Alamat konten tidak dikenal |
|---|---|---|
| ![Jelajah gagal dimuat dengan tombol Coba lagi](gambar/18-jelajah-gagal-390.png) | ![Jelajah kosong dengan tombol ke panduan jalur](gambar/20-jelajah-kosong-390.png) | ![Konten belum tersedia](gambar/21-bidang-belum-tersedia-390.png) |

## 3. Konten dan status verifikasi sumber

37 pernyataan: **21 faktual** (masing-masing punya kutipan bukti; 51 kutipan dicocokkan dengan teks sumber, 0 tidak cocok) dan **16 saran LANJUT** (tampil tanpa nomor sumber). Tidak ada klaim gaji, peluang diterima, biaya pendidikan, atau syarat perizinan.

| No | Sumber | Dipakai oleh | Status |
|---|---|---|---|
| 1 | [Kepmenaker 107/2024, standar kompetensi Jasa Boga](https://jdih.kemnaker.go.id/peraturan/detail/2496/keputusan-menaker-nomor-107-tahun-2024) | 10 pernyataan | Dibuka, kutipan cocok |
| 2 | [Kepmenaker 104/2024, standar kompetensi Rumah/Warung Makan](https://jdih.kemnaker.go.id/peraturan/detail/2493/keputusan-menaker-nomor-104-tahun-2024) | 5 pernyataan | Dibuka, kutipan cocok |
| 3 | [Kurikulum Seni Kuliner 2023, Poltekpar NHI Bandung](https://poltekpar-nhi.ac.id/wp-content/uploads/2026/07/SKU-Kurikulum-2023.pdf) | 8 pernyataan | Dibuka, kutipan cocok |
| 4 | [OSS, sistem perizinan berusaha](https://oss.go.id/) | 1 pernyataan | Dibuka, kutipan cocok |

(Satu pernyataan bisa memakai lebih dari satu sumber.)

| Jalur | Contoh pilihan (masing-masing dengan 3 saran langkah) |
|---|---|
| Melanjutkan | D3 Seni Kuliner Poltekpar NHI Bandung; Program kuliner di dekatku |
| Bekerja | Kerja di dapur; Kerja di usaha katering atau jasa boga |
| Wirausaha | Uji jualan satu makanan; Rancang konsep warung makan |

Teks lengkap per pernyataan, beserta halaman bukti: [draf-teks-bidang-kuliner.md](../draf-teks-bidang-kuliner.md).

**Pemeriksaan ini otomatis oleh Claude, belum ditinjau manusia.** "Siap tampil" berarti boleh muncul di uji internal, bukan disetujui untuk rilis. Bila satu pernyataan faktual kehilangan buktinya, seluruh bidang otomatis disembunyikan.

Enam kartu draf lama tidak ditampilkan.

## 4. Hasil pengujian

### Di peramban

| Yang diperiksa | Hasil |
|---|---|
| Perjalanan lengkap Jelajah sampai Arah Saya | Lulus |
| Web 360, 390, 1280 px; terang dan gelap (lima layar) | Lulus, tidak ada yang meluber ke samping |
| Keyboard saja: buka bidang, jalur, tujuan, sumber, langkah | Lulus; fokus terlihat |
| Tombol Kembali dan Maju peramban | Lulus: rincian tertutup dulu, baru keluar dari Jelajah |
| Rincian kartu lama: Kembali, Escape, Tutup, tautan langsung | Lulus (diuji dengan satu kartu yang disetujui sementara di database buangan, lalu dikembalikan) |
| Ketuk tiga kali pada Simpan dan Tambahkan | Lulus: 1 tujuan, tepat sebanyak langkah yang dicentang |
| Tiga tujuan dari tiga jalur | Lulus; Arah Saya menampilkan tujuan fokus dan "2 tujuan lain" |
| Gagal simpan tujuan atau langkah, lalu coba lagi | Lulus; isian tidak hilang (kegagalan disimulasikan) |
| Memuat, gagal dimuat, konten tidak dikenal, Jelajah kosong | Lulus |
| Simpan ke backend development, lalu muat ulang | Lulus |
| Regresi Core Journey 01 (tujuan, langkah, centang, progres 1/2, ubah tujuan, tujuan kedua) | Lulus |
| Android / Expo Go | **Tidak diuji.** Tidak ada perangkat tersambung. |

### Tes otomatis

| | Sebelum perubahan | Sesudah |
|---|---|---|
| Berkas tes | 141 | 143 |
| Tes | 1.633 | 1.649 |
| Gagal | 53 | 47 |

**Tidak ada tes gagal yang baru.** Ke-47 kegagalan sudah ada di kode sebelum perubahan ini dan tidak saya sentuh. Enam tes yang gagal di run pembanding tetapi lulus sekarang (`layani-web`, `butir-pribadi`, `perbaikan-kritis-048`) tidak saya perbaiki secara sengaja; kemungkinan beda lingkungan antar run, belum saya selidiki. 16 tes baru ada di `jelajah-bidang.test.js` dan `android-jelajah.test.js`, semua lulus. Pemeriksaan tipe (`tsc`) lulus.

Pemeriksaan kualitas antarmuka (kontras, ukuran sentuh, keyboard, dan lainnya): [GATE-UI.md](GATE-UI.md).

### Regresi yang muncul saat pengerjaan, sudah diperbaiki

1. Tes gerbang rilis gagal karena berkas baru saya daftarkan di gerbang navigasi. Sekarang punya entri gerbang sendiri yang mengikuti saklar Jelajah.
2. Kartu Kuliner memakai sorotan yang menurut aturan desain hanya untuk "langkah berikutnya". Sorotan dihapus.
3. Satu kalimat baru menulis "Jalur Saya" di luar berkas yang diizinkan aturan penamaan. Sekarang mengambil label dari sumbernya.

Dua tes sengaja saya ubah karena ada dua rute baru: daftar rute Discover, dan jumlah rute aplikasi (30 menjadi 32).

## 5. Perubahan berkas dan commit

Memakai API tujuan dan langkah yang sudah ada. Tidak ada modul backend baru, tidak ada migrasi database. `eas.json` dan `persetujuan-teks-rilis.json` tidak diubah.

| Commit | Isi |
|---|---|
| `feat(jelajah): isi bidang Kuliner, sumber, dan bukti pemeriksaan` | `lib/konten/`, `lib/jelajahBidang.ts`, `docs/draf-teks-bidang-kuliner.md` |
| `feat(jelajah): layar bidang, jadikan tujuan, saran langkah, perbaikan tombol Kembali` | Dua rute baru, `BidangV2.tsx`, `JelajahV2.tsx`, `JalurSayaV2.tsx`, navigasi, gerbang rilis, tes, dan dokumen draf terkait |
| `chore(dev): peluncur uji internal Jelajah untuk web dan Expo Go Android` | `scripts/web-dev.js`, `scripts/android-jelajah.js`, `package.json`, `server/tests/android-jelajah.test.js` |
| `docs(jelajah): laporan Jelajah 01 dan 02, panduan Android, keterbatasan tujuan ganda` | `docs/jelajah-01/`, `docs/jelajah-02/` |

## 6. Keterbatasan yang masih terbuka

| Keterbatasan | Dampak |
|---|---|
| Android belum diuji | Tata letak, tombol Kembali perangkat, dan tautan sumber di HP belum terbukti |
| Sumber belum ditinjau manusia | Perlu pemeriksaan orang sebelum persetujuan teks rilis |
| Hanya satu kampus yang disebut namanya | Sudah diberi kalimat bahwa itu contoh, bukan rekomendasi khusus LANJUT. Gambar di laporan ini dibuat sebelum kalimat itu ada |
| Tujuan ganda dikenali dari judul | Judul yang diubah siswa tidak dikenali sebagai pilihan yang sama. Server menolak judul dan jalur yang sama persis. Rincian: [TUJUAN-GANDA.md](TUJUAN-GANDA.md) |
| Langkah yang teksnya disunting | Saran aslinya muncul lagi (tidak tercentang) saat layar dibuka kembali |
| Daftar kartu server gagal dimuat | Seluruh Jelajah menampilkan galat, termasuk Kuliner yang sebenarnya tersimpan di aplikasi |
| Tautan "Buka Profil Saya" di Jelajah | Disembunyikan selama belum ada kartu server atau refleksi |
| Penanda "Sudah dibaca" dan saringan | Hilang bila aplikasi dimuat ulang |
| Posisi gulir | Kembali ke atas setelah menekan Kembali |
