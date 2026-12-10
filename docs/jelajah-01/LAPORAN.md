# Jelajah 01: Penilaian Pengalaman Produk

Tanggal: 10 Desember 2026. Basis: cabang `lanjut-ui-01b-arah-saya`, commit `aeed5ba`.
Diuji di web (lebar 390 dan 1280, terang dan gelap) dengan akun dan database sintetis. **Android belum diuji.**
Tidak ada kode, database proyek, atau konfigurasi rilis yang diubah.

## Ringkasnya

Kerangka Jelajah sudah jalan, tetapi **siswa belum bisa menjelajah apa pun**: dengan konten asli ada 0 kartu. Kalau kartu diisi pun, alurnya berhenti di refleksi dan tidak sampai ke tujuan atau langkah.

Usulan: satu irisan kecil, **bidang Kuliner**, yang memperlihatkan tiga jalur dengan sumber resmi lalu bisa dijadikan tujuan. Tanpa migrasi database.

## 1. Kondisi Jelajah saat ini

### Yang sudah ada

| Bagian | Isi | Hasil uji web |
|---|---|---|
| Daftar kartu | Label jenis (Bidang, Profesi, Usaha), judul, ringkasan | Rapi di empat varian, tanpa luapan horizontal |
| Rincian | Jendela di atas daftar: ringkasan, sumber, tanggal diperiksa | Terbuka dan tertutup, Escape berfungsi |
| Refleksi | Tertarik, Belum yakin, Kurang tertarik, dua isian | Tersimpan. Tombol hapus tampil, tidak saya tekan |
| Profil Saya | Rangkuman dari refleksi dan catatan, tanpa AI | Tersusun dan berversi |
| Keadaan kosong dan galat | Pesan dan tombol "Coba lagi" | Tampil benar |

### Saklar fitur

Jelajah punya dua saklar, di aplikasi (`EXPO_PUBLIC_DISCOVER`) dan di server (`DISCOVER_AKTIF`). Keduanya mati secara bawaan. **Tidak ada profil rilis di repo (`eas.json`) yang menyalakannya**, begitu juga navigasi v2. Variabel di dasbor EAS tidak bisa saya lihat.

### Konten: dummy, tanpa sumber, atau belum bisa diakses

| Konten | Jumlah | Status | Terlihat siswa? |
|---|---|---|---|
| Kartu Jelajah | 6 | Semua draf, sumber masih `[ISI: sumber]`, teks contoh | Tidak |
| Profil prodi (Eksplorasi Kampus) | 18 | Semua belum diverifikasi; berkas asalnya mencampur data bersumber dan perkiraan | Tidak, layarnya kosong |
| Deskripsi tiga jalur | 3 | Disetujui PO, tanpa sumber | Ya |
| Panduan jalur dan contoh langkah | 3 jalur | Teks DRAF, tanpa sumber, sengaja tanpa klaim fakta | Ya |
| Bidang minat (SMP, kelas 10 dan 11) | daftar bidang | Berlabel "Perkiraan" | Ya, bila saklar alat belajar menyala |
| Info khusus SMK | 6 | Ada tautan, belum diverifikasi | Layarnya tidak saya uji |
| Cerita alumni | 2 | Contoh fiktif, tayang dimatikan | Tidak |
| Semua teks antarmuka Jelajah | | DRAF | |

Belum bisa diakses walau kodenya ada: penyaring jalur di Jelajah (data kartu tidak punya kolom jalur, jadi tidak pernah muncul) dan bagian "Cara belajar" (kolomnya juga tidak ada).

## 2. Masalah terpenting dari sisi siswa

Diurutkan dari yang paling menghambat.

1. **Jelajah kosong dan jalan keluarnya buntu.** Layar kosong menyuruh siswa membuka Profil Saya. Profil Saya menyuruh "Tulis refleksi dulu", padahal tidak ada kartu untuk direfleksikan.
2. **Eksplorasi tidak berujung ke tindakan.** Rincian kartu hanya punya satu tombol, "Tulis refleksi". Untuk membuat tujuan, siswa harus pindah tab dan mengetik ulang dari ingatan. Setelah refleksi disimpan, Arah Saya tidak berubah.
3. **Tiga jalur tidak terlihat di Jelajah.** Jenis kartu (bidang, profesi, usaha) tidak sama dengan Melanjutkan, Bekerja, Wirausaha.
4. **Tombol Kembali tidak menutup rincian.** Di browser, Kembali saat rincian terbuka malah meninggalkan Jelajah. Dalam satu uji tepat setelah masuk, Kembali bahkan membawa siswa keluar dari aplikasi.
5. **Sumber tidak bisa dibuka.** Alamat sumber tampil sebagai teks biasa, bukan tautan.
6. **Umpan balik lemah.** Di layar HP, pesan "Refleksi tersimpan." muncul di atas, di luar pandangan siswa yang baru menekan Simpan di bawah. Tanda "Sudah dibaca" hilang saat halaman dimuat ulang.

### Apakah tiga jalur bisa dieksplorasi dengan jelas?

Belum. Satu-satunya tempat yang membahas ketiganya secara setara adalah **Panduan** di tab Jalur Saya, bukan Jelajah.

| Jalur | Yang bisa dilihat siswa hari ini | Kekurangan |
|---|---|---|
| Melanjutkan | Panduan umum; Eksplorasi Kampus (di balik saklar lain) | Tidak ada contoh program nyata; profil prodi kosong |
| Bekerja | Panduan umum | Tidak ada contoh pekerjaan atau standar nyata |
| Wirausaha | Panduan umum | Tidak ada contoh usaha atau hal resmi yang perlu diketahui |

### Struktur UI di HP

| Aspek | Penilaian |
|---|---|
| Tata letak | Satu kolom di HP, tiga kolom di desktop. Sudah baik |
| Keadaan kosong | Jelas, tetapi arahnya salah (masalah 1) |
| Pencarian | Tidak ada. Belum perlu selama kartu masih sedikit |
| Penyaring | Kodenya ada, tidak pernah tampil |
| Rincian | Mudah dibaca, tetapi bukan halaman sendiri: tidak bisa dibagikan lewat tautan |
| Navigasi kembali | Tombol panah di refleksi baik; Kembali dari rincian bermasalah (masalah 4) |
| Keyboard | Kartu bisa dicapai dengan Tab dan dibuka dengan Enter |

## 3. Peta alur: Jelajah ke tujuan dan persiapan

### Hari ini

```text
Arah Saya ──> Jelajah ──> Rincian ──> Refleksi ──> Profil Saya        (berhenti di sini)
                 │
                 └─ kosong ──> Profil Saya ──> "Tulis refleksi dulu"  (memutar)

      ╳ tidak ada sambungan ╳

Jalur Saya ──> Panduan ──┬─> Tulis tujuan di jalur ini ──┐
                         └─> Tambah langkah ─────────────┴─> Langkah Saya

Rekam Jejak: diisi manual, berdiri sendiri
```

Catatan dari kode: kartu "Jelajah" di Arah Saya hilang setelah siswa punya jalur **dan** tujuan.

### Diusulkan

```text
Jelajah ──> Halaman bidang ──┬─> Simpan minat ──> Profil Saya
            (3 jalur,        │
             bersumber)      └─> Jadikan tujuan ──> Jalur Saya
                                 (judul dan jalur       │
                                  sudah terisi)         v
                                              Tambah langkah ──> Langkah Saya
                                                                     │
                                                          (setelah dikerjakan)
                                                                     v
                                                               Rekam Jejak
```

### Kesiapan sambungan

| Sambungan | Server | Aplikasi |
|---|---|---|
| Kartu ke tujuan | Sudah bisa (judul, uraian, jalur) | Formulir sudah menerima jalur awal, belum menerima judul awal |
| Tujuan ke langkah | Sudah bisa (langkah dikaitkan ke tujuan) | Pola "Tambah langkah" dari Panduan bisa dipakai ulang |
| Langkah ke Rekam Jejak | Catatan bisa dikaitkan ke tujuan | Tetap manual, cukup untuk irisan ini |
| Tujuan mengingat kartu asalnya | Belum bisa, butuh migrasi | Tidak diperlukan untuk irisan ini |

## 4. Usulan struktur UX

Prinsip: siswa yang belum tahu arahnya **tidak diminta memilih jalur dulu**. Ia memilih sesuatu yang menarik, lalu melihat tiga jalan menuju ke sana.

```text
┌─ Jelajah ─────────────────┐      ┌─ ‹ Kuliner ───────────────┐
│ Pilih yang bikin          │      │ Ringkasan dua kalimat     │
│ penasaran.                │      │                           │
│                           │      │ Melanjutkan               │
│ ┌───────────────────────┐ │      │   1 fakta + sumber        │
│ │ Bidang                │ │ ───> │   [Jadikan tujuan]        │
│ │ Kuliner               │ │      │ Bekerja                   │
│ │ 3 jalur · sumber resmi│ │      │   1 fakta + sumber        │
│ └───────────────────────┘ │      │   [Jadikan tujuan]        │
│                           │      │ Wirausaha                 │
│ Lihat panduan tiga jalur  │      │   1 fakta + sumber        │
│                           │      │   [Jadikan tujuan]        │
│                           │      │                           │
│                           │      │ [Simpan minat]            │
└───────────────────────────┘      └───────────────────────────┘
```

- **Halaman bidang menjadi halaman sendiri**, bukan jendela. Ini membereskan tombol Kembali dan membuat tautan bisa dibagikan.
- **Tiga jalur ditumpuk berurutan**, bukan tab, supaya bisa dibandingkan sambil menggulir.
- **Setiap fakta punya sumber yang bisa diketuk** dan tanggal diperiksa.
- **Keadaan kosong** mengarah ke Panduan tiga jalur (isinya sudah ada), bukan ke Profil Saya.
- **Pencarian dan penyaring ditunda** sampai bidangnya cukup banyak untuk perlu dicari (patokan saya: sekitar 12).

Tahapannya:

| Tahap | Isi | Syarat lanjut |
|---|---|---|
| 1 | Satu bidang (Kuliner), ujung ke ujung | PO lulus uji; 3 sampai 5 siswa bisa menjelaskan beda ketiga jalurnya |
| 2 | Tambah 3 sampai 5 bidang dengan format yang sama | Ada orang yang bertugas memeriksa sumber |
| 3 | Penyaring, pencarian, sambungan ke Eksplorasi Kampus | Jumlah bidang menuntutnya, profil prodi sudah diverifikasi |

## 5. Contoh pengalaman ujung ke ujung: Kuliner

Semua teks berikut **DRAF**. Fakta dibaca dari sumbernya pada 10 Desember 2026; ringkasan dan saran langkah adalah usulan saya.

**Cerita:** Dina (rekaan untuk contoh ini), kelas 11, suka memasak tetapi belum tahu mau ke mana.

1. Dina membuka Jelajah dan mengetuk **Kuliner**: "Menyiapkan dan menyajikan makanan, dari dapur restoran sampai usaha sendiri."
2. Ia membaca tiga jalur:

| Jalur | Fakta yang ditampilkan | Sumber | Saran langkah pertama |
|---|---|---|---|
| Melanjutkan | Politeknik Pariwisata NHI Bandung punya program Diploma 3 Seni Kuliner. Kurikulumnya menyebut profil lulusan antara lain Head Chef dan wirausaha kuliner pemula. | [Kurikulum Seni Kuliner 2023](https://poltekpar-nhi.ac.id/wp-content/uploads/2026/07/SKU-Kurikulum-2023.pdf) | Lihat daftar mata kuliahnya, catat dua yang bikin penasaran |
| Bekerja | Ada standar kompetensi kerja nasional untuk bidang Jasa Boga dan bidang Rumah/Warung Makan, keduanya berstatus berlaku. | [Kepmenaker 107/2024](https://jdih.kemnaker.go.id/peraturan/detail/2496/keputusan-menaker-nomor-107-tahun-2024), [Kepmenaker 104/2024](https://jdih.kemnaker.go.id/peraturan/detail/2493/keputusan-menaker-nomor-104-tahun-2024) | Tanya satu orang yang kerja di dapur: keterampilan apa yang paling sering dipakai |
| Wirausaha | Nomor Induk Berusaha (NIB) adalah identitas resmi untuk memulai atau menjalankan usaha di Indonesia. | [OSS](https://oss.go.id/) | Catat satu makanan yang sering dicari di sekitarmu dan perkiraan biaya bahannya |

3. Dina tertarik pada Bekerja dan mengetuk **Jadikan tujuan**. Formulir terbuka dengan judul "Kenali kerja di bidang kuliner" dan jalur Bekerja. Ia boleh mengubahnya, lalu Simpan.
4. Aplikasi menawarkan saran langkah. Dina mengetuk **Tambah langkah**, dan langkah itu muncul di Langkah Saya di bawah tujuannya.
5. Setelah mengobrol dengan juru masak, Dina mencatatnya di Rekam Jejak.

**Sengaja tidak dimasukkan:** izin pangan rumahan (SPP-IRT), karena situs resminya sedang pemeliharaan saat diperiksa; sertifikasi halal gratis, karena programnya terikat tahun 2026. Isi untuk siswa SMP (jalur ke SMK) belum saya carikan sumbernya. Syarat pendaftaran Politeknik tidak saya periksa.

### Cara PO mengujinya (kriteria lulus)

- [ ] Satu kartu Kuliner tampil; tidak ada kartu dummy.
- [ ] Ketiga jalur terbaca di satu halaman, dan setiap sumber bisa dibuka.
- [ ] Kembali dari halaman bidang membawa ke daftar Jelajah.
- [ ] Simpan minat terlihat di Profil Saya.
- [ ] Jadikan tujuan membuka formulir terisi; tujuan tampil di Jalur Saya.
- [ ] Langkah yang disarankan masuk ke Langkah Saya, terhubung ke tujuan itu.
- [ ] Tetap benar setelah muat ulang.

### Pekerjaan yang dibutuhkan (belum dikerjakan)

1. Konten: satu kartu `bidang` Kuliner berstatus disetujui, dengan sumber dan tanggal periksa.
2. Aplikasi: halaman bidang menggantikan jendela rincian, dengan tautan sumber.
3. Aplikasi: isi per jalur dalam satu berkas, seperti Panduan jalur sekarang.
4. Aplikasi: formulir tujuan menerima judul dan jalur awal; saran langkah memakai ulang pola Panduan.
5. Aplikasi: keadaan kosong diarahkan ke Panduan.
6. Server: tidak perlu perubahan, kecuali PO menyetujui keputusan 4 di bawah.

## 6. Batasan teknis dan keputusan PO

### Batasan teknis

- Kartu di server hanya punya enam data: id, jenis, judul, ringkasan (maksimal 500 huruf), satu sumber, tanggal periksa. Tiga jalur dengan sumber masing-masing tidak muat tanpa berkas di aplikasi atau migrasi.
- Kartu tampil cukup dengan status teks "disetujui". Status verifikasi sumber tidak diperiksa: dalam uji, kartu bertanda belum diverifikasi tetap tampil. Eksplorasi Kampus lebih ketat.
- Tidak ada kaitan tersimpan antara kartu dengan tujuan, langkah, atau Rekam Jejak.
- Tidak ada pencarian di server maupun aplikasi.
- `docs/peta-jelajah-v2.md` sudah usang (menyebut tidak ada penghapusan refleksi, padahal sudah ada).

### Keputusan yang perlu disetujui

| No | Keputusan | Rekomendasi |
|---|---|---|
| 1 | Susunan: satu bidang berisi tiga jalur, atau satu kartu per jalur dengan penyaring? | Satu bidang berisi tiga jalur |
| 2 | Apakah bidang pertama Kuliner, dan isi serta sumber di bagian 5 disetujui? | Ya, setelah PO membuka sendiri sumbernya |
| 3 | Isi per jalur disimpan di berkas aplikasi (ubah isi perlu rilis) atau kolom baru di database (migrasi)? | Berkas aplikasi untuk irisan pertama |
| 4 | Wajibkan sumber terverifikasi sebelum kartu bisa tampil? | Ya |
| 5 | Sasaran irisan pertama: SMA dan SMK saja, atau termasuk SMP? | SMA dan SMK dulu |
| 6 | Siapa yang memeriksa ulang sumber, dan seberapa sering? | Satu penanggung jawab, tiap semester |

## Bukti visual

Semua di folder [gambar/](gambar/). Kartu berlabel `[DUMMY]` hanya dibuat di database uji sementara untuk memeriksa tampilan.

### Konten asli (kondisi hari ini)

| | Terang | Gelap |
|---|---|---|
| HP | ![HP terang, Jelajah kosong](gambar/a2-jelajah-konten-asli-390-terang.png) | ![HP gelap, Jelajah kosong](gambar/a2-jelajah-konten-asli-390-gelap.png) |
| Desktop | ![Desktop terang, Jelajah kosong](gambar/a2-jelajah-konten-asli-1280-terang.png) | ![Desktop gelap, Jelajah kosong](gambar/a2-jelajah-konten-asli-1280-gelap.png) |

### Daftar kartu (dummy)

| | Terang | Gelap |
|---|---|---|
| HP | ![HP terang, daftar](gambar/b1-daftar-dummy-390-terang.png) | ![HP gelap, daftar](gambar/b1-daftar-dummy-390-gelap.png) |
| Desktop | ![Desktop terang, daftar](gambar/b1-daftar-dummy-1280-terang.png) | ![Desktop gelap, daftar](gambar/b1-daftar-dummy-1280-gelap.png) |

### Rincian kartu (dummy)

| | Terang | Gelap |
|---|---|---|
| HP | ![HP terang, rincian](gambar/b2-detail-dummy-390-terang.png) | ![HP gelap, rincian](gambar/b2-detail-dummy-390-gelap.png) |
| Desktop | ![Desktop terang, rincian](gambar/b2-detail-dummy-1280-terang.png) | ![Desktop gelap, rincian](gambar/b2-detail-dummy-1280-gelap.png) |

### Alur terkait (HP, terang)

| Layar | Gambar |
|---|---|
| Arah Saya dengan pintu ke Jelajah | [a1](gambar/a1-arah-saya-390-terang.png) |
| Profil Saya kosong (ujung jalan buntu) | [a3](gambar/a3-profil-kosong-390-terang.png) |
| Tiga jalur di Jalur Saya | [a4](gambar/a4-tiga-jalur-390-terang.png) |
| Panduan jalur Melanjutkan | [a6](gambar/a6-panduan-melanjutkan-390-terang.png) |
| Formulir refleksi | [c2](gambar/c2-form-refleksi-390-terang.png) |
| Setelah Simpan: konfirmasi tidak terlihat | [c3](gambar/c3-setelah-simpan-refleksi-390-terang.png) |
| Profil tersusun | [c5](gambar/c5-profil-tersusun-390-terang.png) |
| Gagal memuat | [d2](gambar/d2-galat-jaringan-390-terang.png) |
| Langkah Saya setelah tujuan dibuat manual | [e3](gambar/e3-langkah-saya-390-terang.png) |
| Tambah langkah dengan saran | [e5](gambar/e5-tambah-langkah-390-terang.png) |
| Eksplorasi Kampus, kelas 12 (kosong) | [f1](gambar/f1-eksplorasi-kampus-demo_kelas12-390-terang.png) |
| Kenali Minat, SMP (berlabel Perkiraan) | [f1 SMP](gambar/f1-eksplorasi-kampus-uji_smp-390-terang.png) |

## Yang tidak diperiksa

Android, pembaca layar, tampilan saat memuat lambat, dan perilaku saat saklar Jelajah dimatikan (yang terakhir hanya saya baca dari kode).
