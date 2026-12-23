# Harness verifikasi UX Refinement 02

Skrip yang dipakai untuk menghasilkan bukti di `docs/ux-refinement-02/`. Semuanya memakai **browser nyata (Chromium lewat Playwright) dan backend development nyata**: tidak ada `page.route`, mock, atau interception, hanya pencatatan respons `/api/v1`. **Tidak ada kredensial atau berkas sesi di folder ini**; skrip hanya menyebut *nama* berkas lokal `akun-*.json` dan `sesi-*.json` yang dibuat di mesin yang menjalankannya.

## Prasyarat

1. Lingkungan development aman sesuai `docs/redesign-05/DEVELOPMENT-RUNBOOK.md`: MySQL dev (Docker, `127.0.0.1:3309`), API dev (`127.0.0.1:4000`), Metro lewat `node scripts/web-dev.js --jelajah --port 8081 --localhost`. **Jangan** menjalankan `expo start` langsung: `.env` di akar repositori menunjuk API produksi.
2. Gerbang isolasi lulus sebelum operasi tulis: `DB_NAME=lanjut_test node docs/redesign-05/05D-harness/gerbang.js` (dari akar repositori).
3. `playwright-core` terpasang di luar repositori dan `NODE_PATH` menunjuk ke `node_modules`-nya. Jalur Chromium ada di `ui.js` dan `uji.js` (`CHROME`); sesuaikan di mesin lain.
4. Akun sintetis: `node akun.js akun-ux.json 12 SMA` membuat akun lewat API pendaftaran dan menulis kredensialnya ke berkas lokal (acak, tidak dicetak). `node login.js` masuk sekali lewat UI dan menyimpan `sesi-ux.json` (storageState). Batas pendaftaran 5 per jam per IP, batas masuk 10 per 15 menit. Tiga akun dipakai: **A** (kelas 12, kosong), **B** (satu tujuan, dua langkah, satu selesai; wajib tetap `["true","false"]`), **C** (satu tujuan, tanpa jalur). Perjalanan akhir membuat akun **baru** sendiri (`jalan-ux02.js`).
5. Dua akun lama bertama tersamar di basis data dev tidak pernah disentuh.

## Batas laju API (penting)

API dev membatasi **300 permintaan per 15 menit per IP** (`server/src/middleware/batasLaju.js`; header `ratelimit-remaining` dan `ratelimit-reset` ada di setiap respons). Satu pemuatan halaman memakai sekitar sembilan permintaan. Pengambilan massal yang melampauinya tidak gagal dengan jelas: halaman jatuh ke "Belum bisa memuat data". Karena itu:

- `jatah.js <butuh>` menunggu sampai sisa jatah cukup sebelum tahap berikutnya (contoh: `node jatah.js 150 && node jalan-ux02.js`).
- Di Git Bash (Windows), nilai variabel lingkungan yang diawali `/` (mis. `RUTE_PILIH=/akun`) diubah menjadi path Windows. Setel `MSYS_NO_PATHCONV=1`.
- Jangan menjalankan dua pekerjaan peramban berat bersamaan: kuota dipakai bersama.
- Jangan mengubah konfigurasi batas laju untuk pengujian.
- Setelah berkas sumber diedit, Metro bisa butuh lebih dari 30 detik untuk menyajikan halaman pertama; `goto` yang kehabisan waktu pada saat itu tidak berarti cacat produk. Ulangi.

## Skrip

| Skrip | Tugas |
|---|---|
| `ui.js` | helper: `tunggu`, `BASE`, buka browser, tangkap respons, `masuk(akun)`. Juga menyisipkan CSS yang menyembunyikan indikator *Fast Refresh* bawaan Expo (kotak hitam 40 x 40 dengan petir di kiri bawah, kelas `__expo_fast_refresh`, hanya ada di mode dev) pada setiap konteks peramban, supaya tidak ikut terpotret. Itu bukan UI produk |
| `akun.js`, `login.js` | membuat akun sintetis dan menyimpan sesi (berkas lokal, tidak di-commit) |
| `jatah.js` | menunggu sisa kuota API cukup |
| `balik-b.js` | mengembalikan akun B ke keadaan awal yang diketahui (satu langkah selesai); **wajib dijalankan sesudah** modul yang mencentang langkah (`gerak`, `kinerja`, klip `langkah`) |
| `tangkap2.js` | matriks tangkapan 10 halaman x 5 viewport x terang/gelap; ukur luapan horizontal dan CLS; mendeteksi layar galat API dan mengulang |
| `tangkap-publik.js`, `splash.js` | tangkapan halaman tanpa sesi (Selamat datang, Masuk, Daftar) dan layar pembuka berulang kali, untuk pemeriksaan wordmark |
| `investigasi.js` | **investigasi artefak "rectangle saat ditekan"**: tiap kontrol dalam keadaan diam, hover, tekan-tahan, batal (lepas di luar), dengan potongan piksel dan gaya terhitung. `MODE=mouse|sentuh|papan`; tidak ada klik yang berhasil (lepas selalu di luar kontrol) sehingga tidak ada perubahan data |
| `analisis-diff.py`, `analisis-papan.py` | analisis piksel hasil `investigasi.js` (`python analisis-diff.py <folder> <berkas-json>`): sisa umpan setelah batal, teks terseleksi, permukaan yang menciut, bentuk lapisan lawan bentuk yang terlihat; membuat montase empat panel per kontrol (diam, hover, tekan dengan selisih piksel merah, sesudah batal). `analisis-papan.py` memeriksa cincin fokus di keempat sisi tiap kontrol |
| `gulir.js` | gerak gulir jari (emulasi sentuh) di atas kontrol: apakah halaman benar-benar bergulir dan apakah umpan dibatalkan |
| `dom-cincin.js` | memeriksa pohon DOM di sekitar kontrol yang cincin fokusnya terpotong |
| `artefak.js` | penyelidikan awal (tekan tanpa melepas dan catat gaya terhitung); digantikan `investigasi.js`, disertakan agar jejaknya terlihat |
| `uji.js` | `MODUL=gerak` (gerak normal lawan "Kurangi gerakan", `Lipat`, `Percik`), `papan` (cincin fokus hanya dari Tab, Enter dan Spasi), `sentuh` (layar sentuh yang diemulasikan lewat CDP), `kinerja` (statistik bingkai rAF saat tekan, pindah tab, dan buka-tutup berbasis JS driver), `font130` (teks 130 persen), `luapan` |
| `latensi.js` | latensi umpan tekan mouse per bingkai (kontrol dan semua turunannya) |
| `loaf.js` | diagnosis jank pindah tab dengan Long Animation Frames (skrip lawan tata letak dan gaya) |
| `transisi.js` | opasitas *efektif* (hasil kali opasitas leluhur) langit, lembar isi, app bar, dan bilah tab tiap bingkai saat pindah tab; `KURANGI=1` untuk "Kurangi gerakan" |
| `cepat.js`, `pilih-jalur.js` | tangkapan cepat dengan sesi tersimpan; memilih lalu menjeda satu jalur (akun C) untuk mengukur geser tata letak |
| `cek-segar130.js` | pemeriksaan ulang satu temuan luapan 130 persen (lihat laporan, bagian 10) |
| `jalan-ux02.js` | **perjalanan nyata** dengan akun sintetis baru, tanpa mock, 14 langkah: Jelajah, Detail Bidang, Pilih Jalur, Tulis Tujuan, Tambah Langkah, Arah Saya, Selesaikan Langkah, Jejak Waktu, muat ulang, batalkan penyelesaian, selesaikan ulang, konten panjang |
| `db-baca.js` | pembaca basis data **hanya-baca** (menolak host non-lokal dan basis data selain `lanjut_dev`); membaca konfigurasi dari `server/.env` saat dijalankan, tidak ada rahasia di skrip |
| `rekam02.js` | klip video pendek (`KLIP=arah|tekan|papan|tab|langkah|jalur`). Playwright 1.58 mencari `ffmpeg-1011` di `PLAYWRIGHT_BROWSERS_PATH`; bila hanya ada versi lain, salin ffmpeg penuh sistem ke `<jalur>/ffmpeg-1011/ffmpeg-win64.exe` |
| `rantai-ux02.sh` | **rantai verifikasi akhir** yang dijalankan pada kode final, berurutan dan dengan `jatah.js` di antara tahap: (1) perjalanan nyata penuh, lalu `db-baca.js`; (2) matriks tangkapan; (3) `transisi.js` normal dan `KURANGI=1`; (4) `uji.js` modul `gerak`, `papan`, `sentuh`, `kinerja` dan `latensi.js` (dengan `balik-b.js` sesudah modul yang mencentang langkah); (5) klip `rekam02.js`. Jangan menjalankan pekerjaan peramban lain selama rantai berjalan |
| `rakit02.py`, `rakit-bukti.py` | merakit `sebelum/`, `sesudah/`, `banding/` dan folder `bukti/` dari tangkapan dan hasil ukur |
| `galat.js` | **keadaan memuat, galat, dan pemulihan pada backend nyata, tanpa mock dan tanpa `page.route`**. `FASE=memuat`: jaringan peramban diperlambat lewat CDP (`Network.emulateNetworkConditions`, latensi 2,5 dtk) sesudah satu muatan normal, lalu kerangka memuat (`aria-busy`) ditangkap sebelum data nyata tiba. `FASE=galat`: kuota API nyata dihabiskan dengan permintaan GET tanpa autentikasi (dijawab 401, tidak mengubah data) sampai server menjawab 429; halaman inti dibuka dan keadaan galat ditangkap; setelah jendela kuota berganti (sampai 15 menit) "Coba lagi" ditekan pada halaman yang sama dan pemulihan ditangkap. Jalankan hanya saat tidak ada pekerjaan peramban lain: kuota habis sampai jendela berganti |
| `cek-luapan.js` | pengukuran ulang berkala (1,5 sampai 14 dtk) luapan mendatar satu halaman dan viewport, ditambah jumlah elemen yang masih berskala di atas 1,0 (layar pembuka yang memudar); dipakai untuk satu butir luapan matriks yang sesaat |
| `rantai-inv-final.sh` | **ulang investigasi artefak tekan pada kode akhir**: `investigasi.js` untuk `mouse`, `sentuh`, `papan` (kontrol di halaman), lalu `BAR=1` untuk kontrol tepi layar (app bar dan bilah tab), lalu `gulir.js`; tiap tahap menunggu kuota dengan `jatah.js`; akun B dikembalikan di awal dan akhir. Dijalankan sesudah `rantai-ux02.sh` selesai karena berbagi kuota API |
| `rakit-akhir02.sh` | merakit `sebelum/`, `sesudah/`, `banding/`, folder `bukti/` (lewat `rakit02.py` dan `rakit-bukti.py`) dan mengubah klip `.webm` menjadi `rekaman/*.mp4` (ffmpeg) |
| `cek-indikator.py` | mendeteksi indikator *Fast Refresh* Expo (kotak gelap 40 x 40 di kiri bawah) di tangkapan layar; dipakai untuk memastikan tangkapan akhir bersih dan menandai tangkapan *sebelum* yang tidak bisa diambil ulang |
| `cek-rujukan.py` | memeriksa bahwa setiap jalur berkas yang disebut dokumen UX-02 (dalam tanda kutip balik atau tautan markdown) benar-benar ada di repositori atau di folder dokumen |
| `angka-akhir.py` | merangkum semua keluaran JSON (matriks, latensi, kinerja, gerak, sentuh, papan, transisi, investigasi sebelum/antara/akhir, gulir) menjadi satu teks, supaya angka di laporan bisa dicocokkan satu per satu |
| `wordmark/` | `turunkan.py`, `analisis.py`: eksperimen turunan varian dan analisis piksel aset resmi; `kontras-wordmark.py`: pengukur kontras per piksel (hanya membaca aset); varian produksi dibuat oleh `scripts/aset-wordmark-terang.py` di repositori |

Variabel lingkungan yang dibaca (semuanya opsional kecuali `KELUAR` pada skrip yang menulis tangkapan):

| Skrip | Variabel |
|---|---|
| `investigasi.js` | `MODE` (`mouse`, `sentuh`, `papan`), `AKUN` (`a`, `b`, `c`), `VIEWPORT` (`390x844`), `RUTE` (daftar dipisah koma), `MAKS` (jumlah kontrol per halaman, bawaan 14), `BAR=1` (hanya kontrol tepi: app bar dan bilah tab), `TEMA`, `KELUAR` |
| `tangkap2.js` | `KELUAR`, `VIEWPORT` (daftar dipisah koma), `HALAMAN` (sebagian halaman), `AKUN` |
| `jalan-ux02.js` | `KELUAR` (bawaan `shot/jalan2`), `ZONA` (zona waktu peramban untuk pemeriksaan tanggal lokal, bawaan `Asia/Jakarta`), `DARI` (nomor langkah untuk melanjutkan pada akun yang sudah ada, mis. `DARI=14`; tanpa ini skrip mendaftarkan akun sintetis baru berawalan `uji_ux02_`). Menulis `hasil-jalan-ux02.json` di folder kerja |
| `transisi.js` | `AKUN`, `DARI`, `KE` (nama tab dipisah koma), `W`, `H`, `TEMA`, `KURANGI=1`, `KELUAR` |
| `gulir.js` | `AKUN`, `RUTE`, `TARGET` (regex label), `FASE` (`sebelum` atau `sesudah`), `KELUAR` |
| `rekam02.js` | `KLIP` (`arah`, `tekan`, `papan`, `tab`, `langkah`, `jalur`), `KELUAR` |
| `uji.js` | `MODUL`, `KELUAR` |
| `analisis-diff.py`, `analisis-papan.py` | argumen: folder hasil `investigasi.js` dan berkas JSON keluaran |

Jalankan dari folder ini, misalnya:

```
export NODE_PATH="<jalur>/node_modules" MSYS_NO_PATHCONV=1
node jatah.js 60 && KELUAR=shot/r4 node tangkap2.js
node jatah.js 150 && KELUAR=shot/jalan2 node jalan-ux02.js && node db-baca.js akun-ux02.json
MODUL=gerak KELUAR=shot/uji node uji.js && node balik-b.js
MODE=mouse KELUAR=shot/inv-sesudah node investigasi.js
KLIP=langkah KELUAR=shot/video02 PLAYWRIGHT_BROWSERS_PATH=<jalur-ffmpeg> node rekam02.js
```

Skrip `.sh` memuat jalur absolut mesin yang menjalankannya (folder kerja sementara dan `ffmpeg`); sesuaikan di mesin lain. Folder keluaran (`shot/...`) dan berkas `akun-*.json`/`sesi-*.json` tidak disertakan di repositori.
