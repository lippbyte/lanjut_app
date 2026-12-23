# UX Refinement 02: sebelum dan sesudah

Perbandingan layar nyata dari aplikasi yang berjalan di `http://localhost:8081` dengan backend dev nyata (bukan mockup, bukan data tiruan). **SEBELUM** adalah kode UX Refinement 01 yang belum diterima Product Owner, difoto sebelum satu baris pun kode UX-02 diubah. **SESUDAH** adalah kode akhir UX-02. Pada setiap gambar di `banding/`, SEBELUM di kiri dan SESUDAH di kanan, pada akun sintetis dengan keadaan data yang sama.

## Cara membaca

- `banding/`: pasangan sebelum-sesudah per halaman. `390x844` adalah ukuran acuan; `360x640` ukuran terkecil; `430x932`, `768x1024`, `1280x800` untuk lebar lain. Nama berkas: `<halaman>__<lebar>x<tinggi>__<terang|gelap>.jpg`.
- `sebelum/` dan `sesudah/`: matriks utuh, 10 halaman x 5 viewport x terang dan gelap (100 gambar tiap sisi).
- `bukti/artefak/`: bukti investigasi "persegi saat ditekan" (montase, analisis piksel, JSON).
- `bukti/jalan/`: tangkapan perjalanan nyata, termasuk urutan penyelesaian langkah.
- `bukti/wordmark/`: kontras wordmark dan pasangan sebelum-sesudah halaman publik.
- `bukti/uji/`, `bukti/transisi/`, `bukti/matriks/`: hasil ukur (gerak, papan ketik, sentuh, kinerja, latensi, transisi tab, luapan, CLS).
- `rekaman/`: klip interaksi pendek.

## Catatan kejujuran tentang bukti

- **Kedua sisi sah.** Seluruh 100 tangkapan SEBELUM dan 100 SESUDAH diambil dengan batas laju API dihormati (pengambilan menunggu kuota), sehingga tidak ada halaman yang jatuh ke "Belum bisa memuat data". Pemeriksa layar galat dan ringkasan luapan/CLS ada di `bukti/matriks/`. Ini berbeda dengan UX-01, yang harus membuang sebagian tangkapan SEBELUM karena kuota.
- **Keadaan data sama.** "segar" = akun kelas 12 tanpa tujuan; "data" = akun dengan tujuan "Bekerja di dapur" dan dua langkah (satu selesai). Halaman lain memakai akun yang sama.
- **Indikator Fast Refresh Expo.** Pada empat tangkapan SEBELUM (`arah-saya-segar` dan `jelajah`, 360x640, terang dan gelap) terlihat kotak hitam kecil bertanda petir di kiri bawah. Itu indikator mode dev Expo yang muncul saat Metro memuat ulang modul, **bukan UI produk**, dan tidak bisa difoto ulang karena kode UX-01 sudah diganti. Tangkapan SESUDAH diambil dengan indikator itu disembunyikan oleh harness (`harness/ui.js`); tidak ada di 100 gambar `sesudah/`.
- **Tanggal di Jejak Waktu berbeda antara kiri dan kanan** (22 lawan 23 Desember 2026 untuk peristiwa penyelesaian langkah). Itu bukan perbedaan perilaku: akun sintetis dikembalikan ke keadaan awal oleh skrip pemulih setelah tengah malam waktu lokal, sehingga waktu penyelesaian langkah yang sama dibuat ulang pada hari berikutnya. Tujuan yang sama tetap bertanggal 22 Desember di kedua sisi.
- **Mode gelap dan lebar lain.** `banding/` memuat mode gelap hanya pada 390x844; viewport lain hanya terang. Matriks lengkap (terang dan gelap, lima viewport) ada di `sebelum/` dan `sesudah/`.

---

## Arah Saya

SEBELUM: satu panel besar berlatar gelap yang memuat tujuan, batang progres, dan langkah berikutnya, ditambah baris teks "Semua langkah" dan "Pilih jalur ini" yang sama bobotnya; wordmark berkapsul biru tua.
SESUDAH: satu alur dari atas ke bawah. Sapaan dan kelinci di langit, lalu tujuan sebagai blok terbuka (ikon bendera, judul, jejak progres), satu baris petunjuk bila jalur belum dipilih, dan **satu-satunya permukaan berwarna penuh: "Langkah berikutnya"** dengan panah bulat. Pintasan menjadi baris berikon dalam satu daftar, bukan kotak.

![Arah Saya dengan tujuan](banding/arah-saya-data__390x844__light.jpg)

Tanpa tujuan, alurnya sama: ajakan "Langkah berikutnya", jalan setapak kosong menuju bendera, dan baris "Jelajah" terbuka:

![Arah Saya tanpa tujuan](banding/arah-saya-segar__390x844__light.jpg)

Mode gelap, kedua keadaan:

![Arah Saya gelap, dengan tujuan](banding/arah-saya-data__390x844__dark.jpg)
![Arah Saya gelap, tanpa tujuan](banding/arah-saya-segar__390x844__dark.jpg)

Lebar lain: `banding/arah-saya-*__360x640`, `430x932`, `768x1024`, `1280x800`. Pada desktop, kolom kiri (tujuan dan langkah berikutnya) lebih lebar daripada kolom kanan (arah dan pintasan); kelinci tetap satu dan sidebar memakai wordmark yang sama tanpa kapsul.

![Arah Saya desktop](banding/arah-saya-data__1280x800__light.jpg)

## Langkah Saya

SEBELUM: batang progres tipis dan kalimat; baris berpenanda berdiri di atas permukaan; "Persiapan seleksi PTN" berupa kartu.
SESUDAH: **jejak setapak bersimpul** (centang, jejak kaki, bendera) menggantikan batang tipis; baris terbuka dengan garis tipis; "Persiapan seleksi PTN" menjadi baris terbuka dengan pemisah; sorotan tab berada tepat di belakang ikon, bukan di tengah sel.

![Langkah Saya](banding/langkah-saya__390x844__light.jpg)

Urutan penyelesaian langkah (kotak terisi, satu cincin, simpul pada jejak terisi bersama garisnya; bila semua selesai, bendera hijau dan kelinci berpiala). Satu lembar bingkai pada 0, 70, 160, 300, 600, dan 1400 ms setelah ketukan:

![Urutan penyelesaian langkah](bukti/jalan/urutan-penyelesaian.jpg)

## Jalur Saya dan Tulis Tujuan

SEBELUM: tiga ubin jalur sebagai kartu terpisah berbingkai; kartu tujuan berbingkai dengan lencana dan dua tombol bergaris; "Perjalananmu" sebagai kartu.
SESUDAH: **satu pita biru bersama** berisi tiga ubin objek (kesetaraan Melanjutkan, Bekerja, Wirausaha dijaga: satu komponen, satu gaya); tujuan menjadi blok terbuka (bendera dan judul, "Aktif" sebagai teks biasa, "⋯" di baris judul, meta dengan ikon, jejak progres, "Ubah" dan "Pilih jalur ini" sebagai tautan, "Langkah" satu-satunya tombol bergaris); "Perjalananmu" menjadi baris terbuka dengan panah dan, bila dibuka, garis waktu berikon.

![Jalur Saya](banding/jalur-saya__390x844__light.jpg)

Tulis Tujuan: pilihan jalur berupa pil berikon (topi wisuda, koper, toko); "Bekerja" dan "Wirausaha" kini muat satu baris.

![Tulis Tujuan](banding/tulis-tujuan__390x844__light.jpg)

## Jejak Waktu

SEBELUM: kepala bagian berupa pil berlatar biru, peristiwa bertanda titik gelap pada rel.
SESUDAH: **garis waktu berikon** (simpul centang untuk penyelesaian langkah, bendera untuk tujuan, rel tipis), tanggal dalam zona waktu perangkat, kalimat apa adanya (teks DRAF "Menyelesaikan langkah ..." tidak diubah). Baris "Perkembangan terbaru" terbuka dan bisa dilipat. Semua peristiwa lama dipertahankan.

![Jejak Waktu](banding/jejak-waktu__390x844__light.jpg)

## Wordmark: tanpa kapsul

SEBELUM: wordmark putih resmi di dalam kapsul biru tua di app bar, Selamat Datang, Masuk, Daftar, dan layar pembuka.
SESUDAH: **varian transparan berwarna biru malam di mode terang, tanpa kapsul**; mode gelap tetap memakai aset resmi putih. Kontras terukur per piksel, bukan sekadar nominal: huruf median 5,79:1 di app bar sampai 8,15:1 di putih; bagian "L" yang tertipis 3,31:1 sampai 4,66:1 (aset putih resmi tanpa kapsul hanya 1,07:1 sampai 1,41:1). Rincian dan metode di [`bukti/wordmark/KONTRAS.md`](bukti/wordmark/KONTRAS.md). **Varian ini usulan; perlu persetujuan brand dan Product Owner.**

Selamat Datang, Masuk, dan layar pembuka (390x844, terang), sebelum di kiri dan sesudah di kanan:

![Selamat Datang](bukti/wordmark/banding-selamat-datang__light__390x844.jpg)
![Masuk](bukti/wordmark/banding-masuk__light__390x844.jpg)
![Layar pembuka](bukti/wordmark/banding-splash__light__390x844.jpg)

Mode gelap (tidak berubah selain kapsul yang memang tidak ada di sana):

![Selamat Datang gelap](bukti/wordmark/banding-selamat-datang__dark__390x844.jpg)

## Bilah tab, app bar, perpindahan halaman

- **Sorotan tab:** kapsul berada di belakang ikon saja (bukan di tengah sel), dan umpan tekan tab membulat mengikuti kapsulnya.
- **Perpindahan halaman:** hanya lembar isi yang bergerak; langit, app bar, dan bilah tab tetap. Opasitas efektif tiap bagian diukur per bingkai di `bukti/transisi/` (normal dan "Kurangi gerakan").

## Jelajah dan Detail Bidang (dipertahankan)

Sudah diterima, tidak didesain ulang. Yang berubah hanya hal bersama: wordmark tanpa kapsul, umpan tekan bentuk-setia, dan cincin fokus yang utuh.

![Jelajah](banding/jelajah__390x844__light.jpg)
![Detail Bidang](banding/bidang-kuliner__390x844__light.jpg)

## Akun (hanya hal bersama)

Belum dikomposisi ulang (lihat laporan, bagian 9). Berubah: wordmark, umpan tekan baris ("Profil Saya", "Keluar"), kapsul tab.

![Akun](banding/akun__390x844__light.jpg)

---

## Akar masalah "persegi saat ditekan" (bukti)

Perbaikan UX-01 belum menutup keluhan ini, jadi saya mengukur ulang. Tiap kontrol dipotret dalam empat keadaan: **diam | hover | tekan (selisih piksel terhadap keadaan diam ditandai merah) | sesudah penekanan dibatalkan** (pointer digeser keluar sebelum dilepas). Setiap gambar di bawah menumpuk SEBELUM di atas dan SESUDAH di bawah.

### 1. Seleksi teks bawaan peramban: persegi biru di "Profil Saya"

Tekan-tahan pada baris menyeleksi teks di dalamnya. Blok biru itu tersisa setelah penekanan dibatalkan, dan tidak pernah dirancang. Akarnya bukan gaya kontrol, melainkan tidak adanya `user-select: none`.

![Profil Saya](bukti/artefak/montase-banding/mouse__akun__03-profil-saya.jpg)

### 2. Lapisan umpan selebar kotak sentuh, bukan bentuk yang terlihat

Tekan pada "Tunda / Hapus" dan baris sejenis memberi lapisan persegi penuh dan hover menempelkan lempeng abu-abu. Kini baris dan tautan hanya meredupkan isinya.

![Tunda / Hapus](bukti/artefak/montase-banding/mouse__langkah-saya__05-tunda-hapus-latih-satu-resep.jpg)

### 3. Ubin jalur yang belum terpilih tertimpa kotak gelap

Ubin itu tidak punya bentuk saat diam, tetapi saat ditekan tertimpa persegi gelap bersudut. Kini yang tampil adalah pratinjau permukaan ubin itu sendiri, membulat sama dengan ubinnya.

![Ubin jalur Bekerja](bukti/artefak/montase-banding/mouse__jalur-tujuan__03-bekerja.jpg)

### 4. Permukaan lebar mengempis

Tombol dan kartu selebar layar menciut 8,75 sampai 9,72 pt saat ditekan. Kini baris dan kartu tidak berskala dan tombol menyusut paling banyak 4 pt mendatar.

![Persiapan seleksi PTN](bukti/artefak/montase-banding/mouse__langkah-saya__08-persiapan-seleksi-ptn-opsion.jpg)

### 5. Kartu bidang di Jelajah

![Kartu bidang Kuliner](bukti/artefak/montase-banding/mouse__discover__01-kuliner.jpg)

Hasil terukur ringkas (rincian dan seluruh kontrol di laporan, bagian 3 dan 10): mouse 11 dari 27 kontrol bertemuan menjadi 0 dari 26; sentuh 4 menjadi 0; papan ketik (cincin terpotong) 5 menjadi 0; latensi umpan mouse pertama 86 sampai 94 ms menjadi 27 sampai 37 ms.

**Tidak direproduksi** (jadi tidak diklaim diperbaiki): sorotan ketuk peramban, hover menempel setelah sentuhan, cincin fokus setelah klik mouse. **Belum diverifikasi:** riak Android dan perangkat fisik.

## Rekaman interaksi (sesudah)

Klip pendek (390 x 844, akun sintetis, backend nyata; titik berwarna menandai penunjuk) ada di `rekaman/`. Tidak ada rekaman SEBELUM: kode UX-01 tidak dapat dipulihkan untuk direkam ulang, jadi perbandingan gerak lama hanya lewat montase dan nilai terhitung di `bukti/artefak/`.

| Klip | Yang terlihat |
|---|---|
| [`rekaman/klip-arah.mp4`](rekaman/klip-arah.mp4) | Arah Saya: halaman masuk (hanya lembar yang bergerak), gelembung petunjuk kelinci ditutup, lalu dibuka lagi lewat kelinci. Tidak mengubah data. |
| [`rekaman/klip-tekan.mp4`](rekaman/klip-tekan.mp4) | Tekan-tahan, geser keluar, lepas (batal) pada blok tujuan, "Langkah berikutnya", baris "Jelajah", tautan, dan tombol Akun: isi meredup atau lapisan lembut memudar, tanpa persegi, tanpa bingkai menempel, tanpa teks terseleksi. |
| [`rekaman/klip-papan.mp4`](rekaman/klip-papan.mp4) | Escape lalu 13 kali Tab menelusuri kelinci, blok tujuan, aksi utama, pintasan, dan bilah tab: cincin fokus utuh di setiap kontrol (tidak terpotong). |
| [`rekaman/klip-tab.mp4`](rekaman/klip-tab.mp4) | Tujuh perpindahan antar tab: hanya lembar isi yang masuk; langit, app bar, dan bilah tab tetap. |
| [`rekaman/klip-langkah.mp4`](rekaman/klip-langkah.mp4) | Langkah Saya: "⋯" membuka dan menutup tanpa kedipan; centang langkah terakhir (kotak terisi, satu cincin, simpul dan garis terisi, bendera hijau, lencana, kelinci berpiala); dibatalkan lagi sehingga akun kembali ke keadaan semula. |
| [`rekaman/klip-jalur.mp4`](rekaman/klip-jalur.mp4) | Jalur Saya (akun yang belum memilih jalur): hover dan tekan-tahan-batal pada tiga ubin (yang tampil pratinjau permukaannya sendiri, bukan kotak gelap), lalu "Perjalananmu" dibuka dan ditutup (isi yang terbuka ada di bawah bilah tab pada bingkai ini; yang terlihat adalah panahnya yang memutar). |

## Yang tidak ditunjukkan oleh gambar

Rasa gerak, rasa tekan, dan penilaian "terasa sebagai pendamping" adalah penilaian Product Owner saat mencoba langsung di `http://localhost:8081`. Angka dan gambar di sini hanya membuktikan tidak adanya persegi, kedipan, atau jeda yang terukur. Perangkat native (Android, iOS, Expo Go) belum diuji.
