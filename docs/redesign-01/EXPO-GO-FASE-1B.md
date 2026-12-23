# Panduan uji Expo Go, Redesign 01 Fase 1B (oleh Product Owner)

Disusun 15 Desember 2026. Khusus development internal dengan akun uji; jangan pakai data siswa asli.
Menggantikan `EXPO-GO-FASE-1.md` (daftar lama tetap benar untuk butir yang tidak berubah, tetapi panel maskot dan app bar sudah berubah).

**Status: belum pernah dijalankan di HP.** Semua angka di bawah berasal dari **web** (Chromium) dan dari kode. Tidak ada klaim Android lulus.

## 1. Yang sudah dan belum dibuktikan dari komputer

| Bukti | Hasil | Artinya |
|---|---|---|
| `tsc --noEmit` | bersih | tipe benar |
| Bundel Android (`expo export --platform android`) | berhasil, 4749 modul, 49 detik, kode keluar 0 | **hanya bukti kompilasi.** Bukan bukti tampilan, font, bayangan, atau perilaku di HP |
| Web 360x640, 360x612, 360x780, 390x800, 390x844, 412x915 | kartu aksi utuh di atas tab bar, tanpa overflow, konsol tanpa galat | tata letak web; HP asli bisa berbeda (bilah status, gestur, font) |
| Panel maskot di web (terang, gelap, gerak dikurangi, desktop) | kartu tidak bergeser, tidak menutupi kartu aksi, Escape dan Tutup bekerja, fokus kembali | perilaku web; **tombol kembali Android dan pembaca layar TalkBack belum diuji** |
| Android 360x640 nyata | belum | wajib dicoba di HP |

Hal yang **tidak bisa** dibuktikan dari komputer ini dan harus dilihat di HP: font Poppins native, safe area dan lubang kamera, bayangan kapsul tab bar (`boxShadow` RN 0.86 di Android), TalkBack, tombol kembali Android, huruf sistem besar, kelancaran gulir.

## 2. Cara menjalankan

Pasang Expo Go SDK 57 dan atur jaringan atau firewall sesuai [panduan Android](../jelajah-02/ANDROID-EXPO-GO.md). Dua jendela PowerShell di folder app:

```powershell
# Jendela 1: database dan server (tunggu tulisan TERBUKA DI JARINGAN LOKAL)
docker compose -f docker-compose.dev.yml --env-file .env.dev.local up -d
npm run android:jelajah:server

# Jendela 2: aplikasi (memeriksa server dulu, lalu menampilkan QR)
npm run android:jelajah
```

Di HP: buka `http://<IP-komputer>:4000/health` (harus `{"ok":true}`), lalu Expo Go > Scan QR code.
Peluncur (`scripts/android-jelajah.js`) sudah menyalakan lima saklar yang dipakai uji ini (navigasi v2, alur masuk v2, mode gelap,
Jalur & Tujuan, Jelajah) dan mematikan sisanya (Portofolio, Kelola Data Akun, Alat Belajar, mikrofon Ngobrol, galeri). Bila tab bar tidak berisi lima tab
(Arah Saya, Jelajah, Langkah Saya, Jejak Waktu, Jalur Saya), peluncurnya tidak dipakai. Layar Akun yang tampil adalah versi lama (v1) karena saklar Kelola Data Akun mati; itu bukan objek 1B.

Working tree komputer ini juga memuat perubahan Jelajah milik pekerjaan lain yang belum di-commit; Expo Go menjalankan keduanya. Layar Jelajah bukan objek penilaian di sini.

**Akun uji** (sintetis, basis data dev lokal; sandi diberikan terpisah, bukan di dokumen ini):

| Akun | Keadaan | Dipakai untuk |
|---|---|---|
| `uji.redesign12` | punya jalur, satu tujuan, dua langkah | uji utama |
| `uji.rdtanpa12` | punya jalur, belum ada tujuan | keadaan tanpa tujuan |
| `uji.rdbaru12` | belum memilih jalur | keadaan belum pilih jalur |
| `uji.rdtujuan12` | tujuan tanpa langkah | keadaan tanpa langkah |
| `uji.rdselesai12` | semua langkah selesai | keadaan selesai |

## 3. Cara mengisi

Catat HP, versi Android, ukuran layar (tinggi dp bila tahu), mode (terang atau gelap), dan tanggal. Isi kolom **Hasil** dengan `Lulus`, `Gagal`, atau `Tidak bisa dicoba`. Untuk setiap `Gagal`, lampirkan satu tangkapan layar dan satu kalimat. **Lulus hanya bila terlihat di HP.**

HP: ______________ Android: ______ Layar (dp): ____ x ____ Tanggal: ______________

## 4. Daftar cek

### A. Font Poppins native

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| A1 | Buka Arah Saya, lihat sapaan "Halo, ..." | Huruf bulat geometris (Poppins SemiBold). Bila huruf sistem biasa (Roboto), font belum termuat: foto dan laporkan | |
| A2 | Lihat label tab bar, judul kartu, teks gelembung | Poppins di semua; tidak ada teks yang berganti huruf di tengah kalimat | |

### B. Safe area dan lubang kamera

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| B1 | Lihat bagian paling atas | Wordmark LANJUT dan tombol profil di bawah bilah status, tidak tertutup lubang kamera atau notch | |
| B2 | Lihat ikon bilah status (jam, baterai) di atas biru muda | Terbaca; tidak putih di atas biru terang | |
| B3 | Lihat bagian bawah dengan navigasi gestur, lalu dengan tombol tiga | Kapsul tab bar tidak tertutup bilah gestur dan tidak menempel ke tepi bawah | |
| B4 | Putar ke lanskap lalu kembali | Tidak ada konten yang keluar layar secara horizontal | |

### C. App bar dan navigasi bawah

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| C1 | Lihat app bar di Arah Saya | Hanya **wordmark di kiri** (kapsul navy) dan **tombol profil di kanan**. **Tidak ada maskot kecil.** Maskot hanya satu, di kepala Arah Saya | |
| C2 | Buka Langkah Saya, Jejak Waktu, Jalur Saya, Akun | App bar sama di setiap layar; halaman anak punya baris judul dengan tombol kembali | |
| C3 | Lihat tab bar | Kapsul putih melayang dengan bayangan lembut; lima tab; tidak ada tombol Ngobrol; tab aktif punya kapsul biru muda | |
| C4 | Label "Langkah Saya" dan "Jejak Waktu" | Boleh dua baris; tinggi ikon sejajar; tidak terpotong | |
| C5 | Ketuk setiap tab | Pindah ke layar yang benar; tab aktif berubah | |

### D. Posisi kartu aksi pada HP pendek

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| D1 | Di Arah Saya (akun `uji.redesign12`) lihat kartu **Langkah berikutnya** **tanpa menggulir** | Seluruh kartu terlihat di atas tab bar (di web: jarak 40 pt pada 360x640 dan 12 pt pada 360x612). Catat tinggi layar HP | |
| D2 | Bila HP lebih pendek dari 640 dp | Catat apakah kartu tertutup tab bar. Di bawah 570 dp (mis. 320x568) kartu **diperkirakan** tertutup sebagian di web; menggulir harus bisa menjangkaunya | |
| D3 | Gulir ke bawah dan ke atas | Kartu "Semua langkah" dan tautan bawah bisa dijangkau di atas tab bar | |

### E. Panel maskot

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| E1 | Lihat gelembung di samping maskot | Satu petunjuk pendek ("Satu langkah kecil dulu.") dengan tombol X | |
| E2 | Ketuk maskot | Muncul kartu putih mengambang tepat di bawah maskot: "Aku hanya memberi petunjuk, belum bisa menjawab." dengan **Matikan petunjuk** dan **Tutup**. Gelembung sebelumnya hilang | |
| E3 | Perhatikan kartu Tujuan dan Langkah berikutnya saat panel terbuka | **Tidak bergeser** (sebelumnya turun sekitar 75 pt). Panel menimpa bagian atas kartu Tujuan, **tidak** menyentuh kartu Langkah berikutnya | |
| E4 | Ketuk **Tutup** | Panel hilang, kartu tetap | |
| E5 | Buka panel, tekan tombol **kembali Android** | Panel tertutup dan Anda **tetap di Arah Saya**. Tekan kembali sekali lagi: perilaku kembali biasa | |
| E6 | Buka panel, ketuk maskot lagi | Panel tertutup | |
| E7 | Buka panel, ketuk **Matikan petunjuk**; tutup aplikasi sepenuhnya lalu buka lagi | Gelembung tidak muncul; maskot masih ada; membuka panel menampilkan **Nyalakan petunjuk**; ketuk itu: gelembung kembali setelah buka ulang | |
| E8 | Ketuk X pada gelembung; pindah tab lalu kembali | Gelembung itu tidak muncul lagi selama aplikasi terbuka; kartu tidak bergeser saat X diketuk | |
| E9 | Aktifkan TalkBack, jelajahi dengan geser | Maskot dibaca sebagai tombol "Petunjuk dari maskot" (diperluas atau diciutkan); gambar maskot tidak dibaca; isi panel dibaca setelah dibuka; "Matikan petunjuk" dan "Tutup" dibaca sebagai tombol | |
| E10 | Cek maskot untuk akun lain (`uji.rdtanpa12`, `uji.rdtujuan12`, `uji.rdselesai12`) | Petunjuk sesuai keadaan dan tidak menghakimi; tidak ada kolom ketik dan tidak ada balasan | |

### F. Interaksi, animasi, dan reduced motion

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| F1 | Buka Arah Saya dari awal (tutup aplikasi dulu) | Kartu muncul bergantian naik 8 pt dengan lembut, satu kali; maskot berdenyut satu kali (cincin) lalu diam | |
| F2 | Tekan dan tahan kartu apa pun | Kartu menyusut sebentar dan meredup, lalu kembali saat dilepas | |
| F3 | Nyalakan "Hapus animasi" atau "Kurangi gerakan" (Pengaturan > Aksesibilitas, nama beda per HP), buka ulang Arah Saya | Tidak ada gerak masuk, tidak ada denyut, kartu tidak menyusut saat ditekan (masih meredup); semua fungsi tetap | |
| F4 | Ketuk kartu Tujuan, kartu Langkah berikutnya, chip jalur, "Semua langkah", tombol profil | Pindah ke Jalur Saya, Langkah Saya (langkah tersorot), Jalur Saya, Langkah Saya, Akun | |
| F5 | Di Langkah Saya tandai satu langkah selesai, kembali ke Arah Saya | Progres bertambah ("1/2 langkah") dan maskot berkata "Satu langkah selesai." | |

### G. Mode gelap

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| G1 | Nyalakan mode gelap sistem atau pilih Gelap di Akun | Kepala navy, lembar gelap; kartu Langkah berikutnya biru muda dengan teks gelap; lingkaran maskot gelap dengan garis putih terbaca | |
| G2 | Buka panel maskot dalam mode gelap | Panel gelap dengan teks terang, tombol terbaca, batas terlihat | |
| G3 | Pindah ke Langkah Saya, Jalur Saya, Akun dalam mode gelap | Tidak ada teks gelap di atas latar gelap atau sebaliknya | |

### H. Tombol kembali Android

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| H1 | Dari halaman anak (mis. Tulis Tujuan) tekan kembali | Kembali satu langkah | |
| H2 | Dari Arah Saya tekan kembali | Sesuai perilaku v2 yang ada (tidak diubah di 1B); catat apa yang terjadi | |
| H3 | Buka dialog "Pilih arahmu" lalu tekan kembali | Dialog tertutup, tidak keluar dari layar | |

### I. Ukuran huruf sistem besar

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| I1 | Pengaturan > Tampilan > Ukuran huruf > terbesar (atau 150 sampai 200 persen), buka Arah Saya | Sapaan, kartu, label tab tetap utuh; tidak ada teks keluar kartu; tidak ada tombol yang menumpuk | |
| I2 | Dengan huruf besar, buka panel maskot | Panel mengikuti ukuran teks (lebih tinggi), tetap di dalam layar, tombol bisa dijangkau | |
| I3 | Dengan huruf besar, lihat gelembung petunjuk | Boleh lebih tinggi; catat bila kartu bergeser saat gelembung ditutup (diperkirakan boleh, karena teks tiga baris) | |
| I4 | Dengan huruf besar, buka Langkah Saya dan Tulis Tujuan | Isian dan tombol tidak terpotong | |

### J. Performa dan gulir

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| J1 | Gulir Langkah Saya dan Jalur Saya naik turun cepat | Mulus, tanpa tersendat; tab bar melayang tidak berkedip | |
| J2 | Pindah antar-tab lima kali berurutan | Setiap tab muncul dalam sekitar satu detik tanpa layar putih yang lama | |
| J3 | Lihat bayangan kapsul tab bar dan bayangan panel | Lembut dan wajar; bukan kotak abu-abu bergaris atau hilang sama sekali | |
| J4 | Buka tutup panel maskot sepuluh kali | Tidak ada jeda atau hentakan | |
| J5 | Catat kelancaran subjektif (mulus, cukup, tersendat) dan tipe HP | Isi satu kata | |

Performa **belum diukur** di sisi saya (tidak ada profiler di perangkat); J1 sampai J5 adalah satu-satunya bukti yang akan ada.

## 5. Setelah selesai

Kirim tabel yang sudah terisi dan tangkapan layar untuk setiap `Gagal`. Saya tidak akan menandai Fase 1B lulus Android sebelum kolom Hasil terisi dari HP.
