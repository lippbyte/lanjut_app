# Kebutuhan aset ilustrasi, Redesign 01 (Living Companion)

Disusun 15 Desember 2026 untuk Product Owner. Status: **DRAF**. Dokumen ini hanya menyatakan apa yang dibutuhkan; tidak ada aset yang dibuat, dipotong dari mockup, atau diambil dari hasil generasi AI.

## 1. Inti masalah

Mockup Living Companion (`LANJUT_Visual_References_v1`) memakai satu keluarga ilustrasi: kelinci berwarna dalam banyak pose, pemandangan sekolah di bukit, awan, semak, dan benda bergaya yang sama (buku, laptop, kalender, piala). Aplikasi hanya punya **satu pose kelinci garis** dan satu wordmark. Selama keluarga ilustrasi itu belum ada sebagai berkas resmi, **kemiripan dengan mockup tidak bisa dicapai** dan tidak dinyatakan tercapai. Ini **blocker visual**, bukan kekurangan kode.

## 2. Yang sudah ada (resmi)

| Berkas | Ukuran | Isi | Dipakai di |
|---|---|---|---|
| `assets/mascot-blue.png` | 1048 x 1048 | kelinci bertoga, garis biru, latar transparan | keadaan kosong (Arah Saya, Jejak Waktu, Langkah Saya, Jalur Saya, Jelajah, Rekam Jejak), pengantar, sidebar desktop, masuk, halaman tidak ditemukan |
| `assets/mascot-white.png` | 1048 x 1048 | sama, garis putih | maskot pendamping Arah Saya (di lingkaran navy), onboarding |
| `assets/lanjut-wordmark.png` | 1920 x 660 | wordmark, tinta putih | app bar (di kapsul navy), sidebar, masuk, pembuka |
| `assets/maskot-ai-biru.png`, `maskot-ai-putih.png` | 192 x 192 | ikon kecil | Ngobrol, pembuka kelinci, shell v1 |
| Phosphor (`components/v2/IkonV2.tsx`) | vektor | ikon fungsi (jalur, tujuan, langkah, dll.) | seluruh v2 |
| Awan SVG sementara | 156 x 64 pt | tiga bentuk lingkaran dari palet | kepala Arah Saya; **bukan ilustrasi final**, mudah dicabut |

Catatan: garis `mascot-blue.png` pucat di atas biru muda (`#B4E1EB`), karena itu maskot pendamping memakai versi putih di lingkaran navy.

## 3. Aset yang dibutuhkan

Satuan: pt (titik layar), diekspor @3x (kalikan 3) sebagai PNG atau WebP **dengan alfa (latar transparan)**. Kolom "Gelap" menyatakan apakah perlu varian terpisah.

### 3.1 Pose maskot resmi (prioritas tertinggi)

Satu karakter, satu gaya, satu palet: **harus dari pemilik merek** (Edilakso), digambar atau disetujui oleh mereka. Bukan hasil generasi AI, bukan rekreasi dari mockup.

| ID | Pose | Fungsi | Layar | Posisi dan ukuran | Gelap |
|---|---|---|---|---|---|
| M1 | menyapa, berwarna, bahu ke atas | maskot pendamping | Arah Saya | kiri kepala, sekitar 110 x 110 pt (330 x 330 px), boleh mengintip tepi kartu di bawahnya | ya: garis tepi putih 2 pt di sekeliling siluet supaya terpisah dari latar navy |
| M2 | mengintip dari atas kartu (hanya kepala dan telapak) | kepala halaman: Langkah Saya, Tulis Tujuan | Fase 2 | 120 x 84 pt, menempel di tepi atas kartu | sama dengan M1 |
| M3 | membawa kaca pembesar | kepala Jelajah | Fase 3 | 120 x 120 pt | sama |
| M4 | membaca buku | Level-In, Arsip | Fase 4 | 110 x 110 pt | sama |
| M5 | membawa map | Arsip, Rekam Jejak | Fase 4 | 110 x 110 pt | sama |
| M6 | membawa piala (tanpa angka) | Rekam Jejak, hanya bila ada butir nyata | Fase 4 | 110 x 110 pt | sama |
| M7 | menyemangati, mengangkat tangan | keadaan "langkah selesai" | Arah Saya, Langkah Saya | 96 x 96 pt | sama |
| M8 | duduk, tenang | keadaan kosong (belum ada tujuan, belum ada langkah, semua selesai) | semua layar | 120 x 120 pt | sama |
| M9 | kecil, kepala saja | avatar maskot di gelembung bantuan | Arah Saya, Ngobrol (bila diaktifkan) | 40 x 40 pt (120 x 120 px) | sama |

Aturan penggunaan maskot:
- Satu maskot per layar (keputusan PO 01B). Tidak ada maskot di app bar.
- Semua pose punya makna fungsi (petunjuk, keadaan kosong, respons langkah selesai); tidak ada pose yang berdiri hanya sebagai hiasan.
- Gambar dihilangkan dari pembaca layar (`accessible={false}`); makna disampaikan lewat teks di dekatnya.
- Tidak ada teks, angka, atau antarmuka yang tergambar di dalam berkas.

### 3.2 Pemandangan perjalanan, sekolah, dan kampus

| ID | Isi | Fungsi | Layar | Posisi dan ukuran | Gelap |
|---|---|---|---|---|---|
| S1 | sekolah di bukit dengan jalan berkelok, langit kosong di kiri untuk teks | latar kepala | Arah Saya, Jalur Saya, Langkah Saya, Tulis Tujuan | pojok kanan kepala; kanvas 220 x 170 pt (660 x 510 px), sisi kiri memudar ke transparan | ya: versi malam (palet navy, jendela menyala) |
| S2 | siluet kampus (gedung dengan tangga), gaya sama S1 | latar kepala bila tujuan berupa kuliah | Fase 2 (opsional) | 220 x 170 pt | ya |
| S3 | pelabuhan kecil atau bengkel, gaya sama | tujuan Bekerja | Fase 2 (opsional) | 220 x 170 pt | ya |
| S4 | toko kecil atau stan, gaya sama | tujuan Wirausaha | Fase 2 (opsional) | 220 x 170 pt | ya |

S2 sampai S4 hanya bila PO memutuskan jalur punya ilustrasi sendiri. Tiga jalur harus setara: **gaya, ukuran, dan kerumitan sama**, supaya tidak tersirat satu jalur lebih baik.

### 3.3 Awan dan lingkungan

| ID | Isi | Fungsi | Posisi dan ukuran | Gelap |
|---|---|---|---|---|
| L1 | tiga awan terpisah (besar, sedang, kecil) | menggantikan awan SVG sementara | 156 x 64 pt, 112 x 48 pt, 80 x 36 pt | ya: awan malam |
| L2 | bukit dan semak, lebar penuh | dasar halaman, di belakang tab bar | 390 x 72 pt (1170 x 216 px), tepi kiri dan kanan bisa diperpanjang | ya |
| L3 | percikan kecil (tiga garis dan bintang) | aksen kecil di kartu aksi utama | 40 x 40 pt | tidak (dua warna terang saja) |

Untuk awan dan percikan, **SVG lebih disukai** (ringan, tajam). Untuk pemandangan dan maskot berwarna, PNG atau WebP beralfa.

### 3.4 Ilustrasi Jelajah (per bidang)

Hanya untuk bidang yang sudah punya konten terverifikasi (saat ini irisan Kuliner). Satu ilustrasi per bidang, **satu gaya**, tanpa orang sungguhan.

| ID | Bidang | Fungsi | Posisi dan ukuran | Gelap |
|---|---|---|---|---|
| B1 | Kuliner (topi koki, mangkuk, spatula) | gambar kartu bidang | 96 x 80 pt (288 x 240 px), di kiri kartu | ya |
| B2 | bidang kedua yang disetujui | gambar kartu bidang | sama | ya |
| B3 | kartu unggulan (bidang yang ditonjolkan) | gambar hero kartu | 180 x 130 pt (540 x 390 px) | ya |
| B4 | detail bidang: tiga benda penjelas (buku, laptop, sasaran) | ikon seksi di halaman detail | 64 x 64 pt (192 x 192 px) | ya |

Yang **tidak** dibuat: ilustrasi bidang yang kontennya belum terverifikasi, foto atau karikatur alumni, foto orang. Mockup memuat "Cerita Alumni" dengan foto; tidak ada konten itu di kode.

### 3.5 Benda dan keadaan

| ID | Isi | Fungsi | Ukuran | Gelap |
|---|---|---|---|---|
| O1 | tumpukan buku biru dan kuning | kartu aksi utama (opsional) | 72 x 64 pt | ya |
| O2 | kalender dengan centang | keadaan "belum ada langkah berjadwal" | 96 x 96 pt | ya |
| O3 | map dokumen | Arsip kosong | 96 x 96 pt | ya |
| O4 | laptop dengan `</>` | bidang teknologi | 96 x 80 pt | ya |

### 3.6 Wordmark

| ID | Isi | Fungsi | Catatan |
|---|---|---|---|
| W1 | wordmark berwarna (biru) dan wordmark navy, latar transparan | app bar di mode terang tanpa kapsul navy | **Jangan menggantikan wordmark resmi dengan hasil generasi.** Hanya bila pemilik merek menyediakan varian ini; kapsul navy sekarang adalah solusi sementara dengan label `[PERLU DIKONFIRMASI]` |

## 4. Aturan teknis umum

| Hal | Aturan |
|---|---|
| Format | PNG atau WebP 8-bit beralfa untuk raster; SVG untuk awan dan percikan |
| Latar | transparan; tidak ada kotak putih atau gradasi yang ikut terekspor |
| Resolusi | @3x dari ukuran pt di tabel; beri @2x bila ada ruang paket |
| Berat | maskot dan pemandangan masing-masing maksimal sekitar 120 KB; total semua aset Fase 1 sampai 4 di bawah 2 MB |
| Nama berkas | huruf kecil, tanda hubung: `maskot-menyapa.png`, `pemandangan-sekolah.png`, `pemandangan-sekolah-gelap.png` |
| Letak | `assets/ilustrasi/` (folder baru, tidak mencampur dengan aset merek lama) |
| Palet | hanya biru resmi (`#B4E1EB`, `#95BDD7`, `#78A4CB`), putih, navy (`#2F5273`), plus aksen hangat terbatas (kuning topi, merah muda telinga). Tidak ada ungu |
| Teks di gambar | tidak ada |
| Data di gambar | tidak ada angka, persentase, nama, atau antarmuka |
| Orang | tidak ada wajah atau foto manusia sungguhan |
| Kenyamanan | pastel, tidak berlebihan; satu sumber cahaya; garis tepi konsisten |

### Aturan terang dan gelap

- **Terang:** ilustrasi berwarna penuh di atas gradasi kepala (`#B4E1EB` ke `#95BDD7`).
- **Gelap:** jangan sekadar membalik warna. Pemandangan dan awan butuh **varian malam** (`-gelap`) dengan palet navy. Maskot berwarna dipakai sama di kedua mode asalkan punya **garis tepi putih 2 pt** di siluetnya, supaya terpisah dari latar navy (`#16294A`).
- Tidak ada aset yang memuat warna latar mode lain (tidak ada kotak biru muda di dalam berkas).

### Aksesibilitas aset

- Aset dekoratif: `accessible={false}` dan `aria-hidden`; tidak boleh jadi satu-satunya pembawa informasi.
- Bila sebuah ilustrasi membawa makna (mis. maskot pada keadaan kosong), maknanya harus ada juga sebagai teks di dekatnya.
- Animasi pada aset: tidak ada, kecuali denyut cincin maskot yang sudah ada (satu kali per sesi, mati saat "Kurangi gerakan").

## 5. Urutan dan dampak

| Urutan | Aset | Membuka apa | Bila belum ada |
|---|---|---|---|
| 1 | M1, M8, S1, L1, L3 | Fase 1 mencapai komposisi kepala seperti mockup, keadaan kosong layak | kepala tetap gradasi dengan awan vektor dan maskot garis di lingkaran navy (keadaan sekarang) |
| 2 | M2, M7, S2 sampai S4 (opsional) | Fase 2: Jalur Saya, Langkah Saya, Tulis Tujuan | kepala layar Fase 2 memakai gradasi tanpa ilustrasi |
| 3 | B1 sampai B4, M3 | Fase 3: Jelajah | kartu bidang memakai ikon Phosphor di lingkaran lembut |
| 4 | M4, M5, M6, O1 sampai O4 | Fase 4: Level-In, Arsip, Rekam Jejak | keadaan kosong memakai maskot garis dan teks |
| 5 | W1 | app bar tanpa kapsul navy | kapsul navy tetap |

## 6. Keputusan yang diminta dari PO

1. Siapa penyedia aset (pemilik merek, ilustrator, atau tim Edilakso), dan kapan pose M1 dan M8 bisa ada. Tanpa itu Fase 1 tetap dengan komposisi sementara.
2. Apakah jalur Melanjutkan, Bekerja, dan Wirausaha masing-masing punya pemandangan (S2 sampai S4), atau semuanya satu pemandangan S1.
3. Apakah foto atau ilustrasi alumni dilarang sama sekali sampai ada konten dan izin nyata.
4. Apakah aset dikirim dalam PNG beralfa atau SVG.
