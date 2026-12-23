# Delivery Gate antislop: layar Jelajah 02

Diperiksa 10 Desember 2026 pada web, kode final. Arah desain: instruksi Product Owner "gunakan UI v2 dan design system yang sudah ada". Dial: ENERGY 1 / RHYTHM 1 / MOTION 1.

**Hasil:** semua butir lulus atau tidak berlaku, dengan satu catatan proses: Design Read tidak saya tulis sebelum membangun layar, baru dicatat di sini.

## 1. Hard Gate

| Aturan | Hasil | Bukti |
|---|---|---|
| R-02 em dash | Lulus | Tidak ada di teks baru; satu-satunya ada di tes yang melarangnya |
| R-03 mobile | Lulus | Lima layar di 360, 390, 1280 px, dua tema: tidak meluber; semua kontrol terukur minimal 44 x 44 px |
| R-17 angka | Lulus | Tidak ada statistik karangan; angka faktual punya kutipan sumber |
| R-18 testimoni | Tidak berlaku | Tidak ada testimoni |
| R-23 aset | Lulus | Tidak ada logo, foto, atau ilustrasi baru |
| R-24 navigasi | Lulus | Tidak ada menu baru; dua rute baru benar-benar ada |
| R-25 kontras | Lulus | Teks terendah 5,05:1 (terang), 6,09:1 (gelap) |
| R-26 kontrol hidup | Lulus | Lihat daftar klik di R-35 |
| R-27 keadaan | Lulus | Memuat, gagal dengan "Coba lagi", kosong, belum tersedia, tujuan tidak ditemukan |
| R-28 FAQ | Tidak berlaku | Tidak ada FAQ |
| R-32 keyboard | Lulus | Perjalanan hanya dengan Tab, Enter, Spasi; Escape menutup rincian; fokus terlihat |
| R-33 skrip tambal | Lulus | Perubahan ditulis di sumber; tidak ada skrip tambal di repo |
| R-34 tema | Lulus | Terang dan gelap diperiksa di lima layar |
| R-35 dijalankan | Lulus | Daftar klik di bawah |
| R-36 klaim | Lulus | 21 pernyataan faktual, 51 kutipan cocok |
| R-37 arah | Lulus | Design system v2 yang sudah ada |
| R-38 konten | Lulus | Faktual bersumber; sisanya ditandai sebagai saran LANJUT; layar menyebut konten draf |
| R-39 semantik | Lulus | Semua kontrol berkursor pointer dan bernama; satu h1, `lang="id"`, satu `main`; tidak ada animasi baru |
| R-40 performa | Tidak berlaku | Tidak menambah gambar, media, atau skrip; performa tidak diukur |

**Daftar klik (R-35):**
- Kartu "Kuliner" membuka bidang; "Melanjutkan", "Bekerja", "Wirausaha" membuka rinciannya
- Tautan sumber membuka tab baru, halaman aplikasi tetap
- "Jadikan tujuan" membuka formulir; "Batal" kembali tanpa menyimpan; "Simpan" menyimpan satu tujuan
- Tanpa centang, "Tambahkan langkah terpilih" menampilkan pesan; dengan dua centang, dua langkah tersimpan
- "Lihat di Arah Saya", "Buka Langkah Saya", "Kembali ke Kuliner" sampai di tujuannya
- "Pilih langkah untuk tujuan itu" membuka daftar saran tujuan yang sudah ada
- "Coba lagi" memulihkan layar yang gagal dimuat; "Lihat panduan jalur" membuka Jalur Saya
- Rincian kartu lama tertutup lewat Kembali, Escape, dan "Tutup"
- Konsol: tidak ada galat selain kegagalan 500 buatan uji. Pada akun SMP, pencatatan event menjawab 403; tidak saya selidiki

## 2. Teknik dan alasannya

| Aturan | Hasil | Alasan |
|---|---|---|
| R-01, R-07, R-10, R-13 | Lulus | Tidak ada gradien, pola latar, kaca, atau glow |
| R-04 ikon | Lulus | Ikon tautan menandai sumber luar; panah kanan menandai kartu bisa dibuka |
| R-06 huruf | Lulus | Huruf design system v2 |
| R-08, R-09 | Lulus | Tidak ada panah hiasan atau lencana |
| R-12 bayangan | Lulus | Hanya bayangan kartu yang sudah ada, untuk menandai kartu bisa disentuh |
| R-14 kartu | Lulus | Tiga kartu jalur sengaja sama, agar tidak ada jalur yang tampak diunggulkan |
| R-19 animasi | Lulus | Tidak ada animasi baru |
| R-22 ilustrasi | Lulus | Hanya maskot LANJUT yang sudah ada, di keadaan kosong |

## 3. Keterbacaan dan karakter

| Butir | Hasil |
|---|---|
| Dial dinyatakan dan konsisten | Ya (1 / 1 / 1, sama dengan aplikasi v2) |
| Satu titik fokus per layar | Ya: kartu bidang, tiga jalur, tombol "Jadikan tujuan", tombol "Simpan", tombol "Tambahkan" |
| Ruang kosong memisahkan bagian | Ya |
| Satu aksen | Ya: biru tombol utama |
| Motif identitas | Ya: kop, kartu, dan tipografi LANJUT |
| Design Read ditulis sebelum membangun | **Tidak.** Terlewat; arah tetap mengikuti design system yang ada |

## 4. Keutuhan

| Butir | Hasil | Alasan |
|---|---|---|
| C-1 sampai C-5 | Lulus | Setiap bagian menjawab permintaan lingkup; semua kontrol bekerja; semua keadaan diuji; klaim berbukti |
| R-05 tata letak | Lulus | Urutan mengikuti isi: gambaran, kegiatan, jalur, sumber |
| R-11 sudut | Lulus | Radius design system |
| R-15, R-16 teks tombol | Lulus | Tombol menyebut aksinya; tidak ada kata pemasaran |
| R-20, R-30 identitas | Lulus | Identitas LANJUT, tidak meniru produk lain |
| R-21, R-29 tema dan warna | Lulus | Tema dan palet yang sudah ada |
| R-31 alasan | Lulus | Tertulis di tabel di atas |

Android tidak diperiksa.

## Tambahan 10 Desember 2026: satu kalimat di kartu Poltekpar NHI

Laporan terbatas untuk perubahan teks ini.

| Aturan | Hasil | Bukti |
|---|---|---|
| R-02 tanpa em dash | Lulus | Tes `jelajah-bidang` memeriksa semua teks bidang |
| R-15, R-16 | Lulus | Bukan tombol; tanpa kata pemasaran |
| R-36, R-38 tanpa klaim karangan | Lulus | Dicatat sebagai saran LANJUT tanpa nomor sumber; tidak memuat fakta tentang kampus |
| R-03, R-35 tampil dan tidak meluber | Belum dilihat di layar | Memakai komponen daftar yang sama dengan butir lain; ada di bundel Android. Masuk checklist HP nomor 4 |

Blok lain tidak tersentuh: tidak berlaku.
