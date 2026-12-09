# Core Student Journey 01: dari "belum tahu" sampai melihat progres

Ditulis untuk: Product Owner, untuk dijalankan langsung dari HP atau peramban. Disusun 9 Desember 2026.

Satu skenario, satu siswa, enam langkah: **Belum tahu → eksplorasi → membuat tujuan → membuat langkah → melihat progres.** Tidak ada perubahan UI baru di dokumen ini. Ini hanya daftar periksa dan status apa adanya.

## Cara membaca kolom Status

Kolom **Status awal** saya isi dari penelusuran saya sendiri pada 9 Desember 2026: layar web 390 px (ukuran HP), semua saklar v2 menyala, server dan database dev lokal, dua akun sintetis baru (siswa kelas 11 SMK; satu jalur "18 tahun ke atas", satu jalur "belum 18 tahun" dengan persetujuan orang tua). **Itu bukan hasil uji di Android.** Kolom **Hasil Anda** sengaja kosong.

| Status | Artinya |
|---|---|
| **Berfungsi** | Terjadi seperti yang diharapkan, tanpa kebingungan yang saya lihat |
| **Membingungkan** | Berjalan, tetapi saya sendiri bisa salah paham di titik itu |
| **Belum tersedia** | Tidak ada, atau isinya masih contoh |

## Persiapan (sekali saja)

1. Jalankan aplikasi di HP: ikuti [ANDROID-EXPO-GO-SDK57.md](ANDROID-EXPO-GO-SDK57.md). Atau di peramban komputer dengan ukuran jendela sempit.
2. Gunakan akun baru. **Nama pengguna dan kata sandi karangan** (mis. `uji_pertama_01`), **tanpa email**, jangan memakai data siswa asli.
3. Isi dunia contoh: database dev berisi teks contoh bertanda **[DUMMY]**. Itu normal di lingkungan development. Jangan menilai isi teksnya.

## Skenario

Tokoh: siswa kelas 11 SMK yang belum tahu mau ke mana setelah lulus.

### Langkah 0. Membuka dan mendaftar

| | |
|---|---|
| Yang dilakukan | Buka aplikasi. Geser tiga kartu pembuka (atau ketuk **Lewati**), ketuk **Mulai**. Jawab 18 tahun atau belum, buat nama pengguna dan kata sandi, kosongkan email, centang kebijakan privasi, pilih **SMA, SMK, atau MA**, **Kelas 11**, **SMK**, ketuk **Buat akun** |
| Yang seharusnya terlihat | Pertanyaan tiap layar satu per satu, pesan salah bila kolom kosong (mis. "Pilih kelasmu."), lalu layar "Ke mana setelah lulus?" |
| Status awal | **Berfungsi** di kedua jalur (18 tahun ke atas: 7 sampai 8 layar; belum 18 tahun: ditambah layar persetujuan orang tua, sampai 9 layar). **Membingungkan** (kecil): penghitung berubah selama mengisi, "Langkah 6 dari 7", lalu "Langkah 7 dari 8", lalu "Langkah 8 dari 8" |
| Hasil Anda | |

![Layar setelah mendaftar](gambar/a5-sesudah-daftar.png)

### Langkah 1. "Belum tahu"

| | |
|---|---|
| Yang dilakukan | Di "Ke mana setelah lulus?", ketuk **Belum tahu — ingin eksplorasi dulu**, lalu **Simpan dan lanjut** |
| Yang seharusnya terlihat | Arah Saya dengan sapaan, bagian **Arahku**: "Masih eksplorasi, itu wajar." dengan tombol **Eksplorasi jalur** dan **Ubah**. Di bawahnya **Langkah berikutnya**: "Kenali 3 jalur setelah lulus", lalu kartu **Jelajah** dan **Rekam Jejak** |
| Status awal | **Berfungsi** |
| Catatan | Pilihan "Belum tahu" tersimpan **di HP ini saja**, bukan di server. Ganti HP atau hapus data aplikasi: pilihan hilang |
| Hasil Anda | |

![Arah Saya sesudah Belum tahu](gambar/b2-arah-belum-tahu.png)

### Langkah 2. Eksplorasi

| | |
|---|---|
| Yang dilakukan | (a) Ketuk **Eksplorasi jalur**. (b) Di Jalur Saya, ketuk **Panduan** di bawah **Bekerja**. (c) Kembali, ketuk tab **Jelajah**, lalu **Lihat detail** pada satu kartu |
| Yang seharusnya terlihat | (a) Layar **Jalur Saya** dengan tiga jalur, masing-masing ada kotak centang dan **Panduan**. (b) Panduan jalur: tujuan eksplorasi, hal yang bisa dieksplorasi, dan **Contoh langkah awal** dengan tombol **Tambah langkah**, di bawahnya **Tulis tujuan di jalur ini**. (c) Kartu bidang dengan rincian |
| Status awal | (a) dan (b) **Berfungsi**. (c) **Belum tersedia**: di development hanya ada satu kartu "[DUMMY] Kesehatan", dan rinciannya hanya menawarkan **Tulis refleksi**. Tidak ada jalan dari kartu Jelajah menuju membuat tujuan atau langkah. **Membingungkan**: ada dua pintu bernama "eksplorasi" (tombol **Eksplorasi jalur** ke Jalur Saya, dan tab **Jelajah**) tanpa penjelasan bedanya |
| Hasil Anda | |

| Jalur Saya | Panduan jalur "Bekerja" |
|---|---|
| ![Jalur Saya](gambar/c1-eksplorasi-jalur.png) | ![Panduan Bekerja](gambar/e1-panduan-bekerja.png) |

![Rincian kartu Jelajah](gambar/d2-jelajah-detail.png)

### Langkah 3. Membuat tujuan

| | |
|---|---|
| Yang dilakukan | Di Panduan "Bekerja", ketuk **Tulis tujuan di jalur ini**. Isi **Tujuan**: `Magang di bengkel motor`. Isi **Target waktu**: `2027-05-05`. Centang **Jadikan fokus utama**. Ketuk **Simpan**. Lalu buka tab **Arah Saya** |
| Yang seharusnya terlihat | Pesan "Tujuanmu tersimpan." dan tujuan itu di daftar Jalur Saya ("Bekerja · Target 5 Mei 2027"). Di Arah Saya, bagian Arahku memuat kartu kecil berlabel **Tujuan**, judul, dan "Target 5 Mei 2027". **Langkah berikutnya** berubah menjadi **Tambah langkah** |
| Status awal | **Berfungsi**: jalur terisi otomatis di formulir, tujuan muncul di Arahku. **Membingungkan** (dua hal): (1) Target waktu harus diketik `Tahun-Bulan-Tanggal`; tidak ada pemilih tanggal. (2) Walau tujuan ditandai jalur "Bekerja", Arahku tetap menulis **"Masih eksplorasi, itu wajar."** sampai Anda mencentang **Bekerja** di Jalur Saya. Menautkan tujuan ke jalur tidak sama dengan memilih jalur, dan layar tidak menjelaskannya |
| Hasil Anda | |

| Formulir tujuan | Arah Saya sesudah tujuan |
|---|---|
| ![Tulis tujuan](gambar/f1-tulis-tujuan.png) | ![Arah Saya sesudah tujuan](gambar/g1-arah-sesudah-tujuan.png) |

### Langkah 4. Membuat langkah

| | |
|---|---|
| Yang dilakukan | Di Arah Saya, ketuk **Tambah langkah**. Di jendela **Tambah Langkah** (tujuan sudah terpilih), ketuk **Tambah langkah** pada satu saran, mis. "Susun profil diri ringkas 1 halaman". Lalu ketuk tombol **Tambah langkah** di atas daftar, pilih **Tulis sendiri**, ketuk tujuan `Magang di bengkel motor`, tulis `Tanya kakak kelas soal magang bengkel`, ketuk **Simpan langkah** |
| Yang seharusnya terlihat | Pesan "Langkah ditambahkan.". Di Langkah Saya muncul kelompok tujuan "Magang di bengkel motor" dengan "0 dari 2 selesai" dan kedua langkah, masing-masing bertanda "Bekerja · Magang di bengkel motor" |
| Status awal | **Berfungsi**: dari saran dan dari tulisan sendiri; langkah otomatis mewarisi tujuan dan jalurnya. Tidak ada kebingungan yang saya lihat. Saya tidak mencoba **Tunda**, **Hapus**, atau mengubah tujuan |
| Hasil Anda | |

| Jendela tambah langkah | Arah Saya dengan dua langkah |
|---|---|
| ![Jendela tambah langkah](gambar/h1-tambah-langkah.png) | ![Arah Saya 0 dari 2](gambar/j1-arah-dua-langkah.png) |

### Langkah 5. Melihat progres

| | |
|---|---|
| Yang dilakukan | Di Langkah Saya, ketuk kotak centang langkah "Susun profil diri ringkas 1 halaman". Buka tab **Arah Saya** dan **Jalur Saya** |
| Yang seharusnya terlihat | "1 dari 2 selesai" dan pesan penyemangat di Langkah Saya. Di Arah Saya, kartu Tujuan menampilkan batang progres setengah dan **1/2 langkah**; **Langkah berikutnya** pindah ke langkah yang belum selesai. Di Jalur Saya: "Bekerja · Target 5 Mei 2027 · 1/2 langkah" |
| Status awal | **Berfungsi**: angkanya sama di ketiga layar. Langkah yang sudah selesai tetap di daftar yang sama (tidak berpindah ke bagian "selesai") |
| Hasil Anda | |

![Progres di Arah Saya](gambar/k2-arah-progres.png)

### Langkah 6 (tambahan). Memilih jalur

| | |
|---|---|
| Yang dilakukan | Di Jalur Saya, centang **Bekerja** |
| Yang seharusnya terlihat | "Pilihan jalur tersimpan." Di Arah Saya, "Masih eksplorasi, itu wajar." diganti kotak **Bekerja**, dan tombol Eksplorasi jalur hilang |
| Status awal | **Berfungsi** |
| Hasil Anda | |

![Arah Saya sesudah memilih jalur](gambar/l2-arah-setelah-pilih-jalur.png)

## Ringkasan status

| Berfungsi | Membingungkan | Belum tersedia |
|---|---|---|
| Pendaftaran dua jalur umur dengan pesan salah | Penghitung langkah pendaftaran berubah (7, 8, 9) | Isi Jelajah yang nyata (di dev hanya "[DUMMY] Kesehatan") |
| "Belum tahu" tersimpan dan terbaca di Arahku | Dua pintu "eksplorasi" tanpa penjelasan bedanya | Jalan dari kartu Jelajah ke membuat tujuan atau langkah |
| Eksplorasi jalur: Panduan dengan contoh langkah | Target waktu diketik manual `Tahun-Bulan-Tanggal` | Uji di Android (belum pernah dijalankan) |
| Tulis tujuan, jalur terisi otomatis | Tujuan bertanda jalur belum berarti jalur dipilih; Arahku tetap "Masih eksplorasi" | Pilihan "Belum tahu" tersimpan di server (sekarang hanya di HP) |
| Tambah langkah dari saran dan tulis sendiri | | Teks rilis yang disetujui (semua teks baru masih DRAF) |
| Progres 1/2 konsisten di tiga layar | | |

## Yang tidak saya coba

Mode gelap pada skenario ini, ukuran huruf sistem besar, mengubah atau menunda tujuan dan langkah, penyelesaian semua langkah ("Semua langkah selesai"; sudah dicek di Sprint 01B), keadaan offline di skenario ini, dan semua hal yang butuh sentuhan sungguhan atau tombol kembali Android.

## Yang diminta dari Anda

Isi kolom **Hasil Anda** di tiap langkah, dan tandai untuk tiap baris "Membingungkan": benar membingungkan, tidak masalah, atau perlu diperbaiki. **Saya tidak mengubah apa pun** sebelum Anda memeriksa hasilnya.
