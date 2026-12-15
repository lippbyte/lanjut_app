# Pustaka ilustrasi modular, LANJUT-UI-REDESIGN-01C

Disusun 15 Desember 2026 untuk Product Owner dan penyedia aset. Status: **DRAF spesifikasi**.
Melengkapi `ASET-ILUSTRASI-FASE-1B.md` (inventaris awal). Dokumen ini menyusun ulang kebutuhan itu menjadi **kit yang dirakit ulang**, bukan satu gambar per layar.

**Tidak ada satu pun aset baru di dokumen ini yang tersedia.** Semuanya baru spesifikasi. Tidak ada yang dipotong dari mockup, digenerasi AI, atau digambar ulang dari gambar acuan.
Kolom Status memakai dua nilai saja: `TERSEDIA (resmi)` dan `TIDAK TERSEDIA`. Selama berstatus kedua, kemiripan dengan mockup tidak dinyatakan tercapai.

## 1. Prinsip: satu kali gambar, banyak kali pakai

1. **Satu karakter master.** Maskot resmi tetap satu karakter dan satu gaya. Pose baru hanya bila punya fungsi (petunjuk, keadaan kosong, respons langkah selesai).
2. **Lanskap berlapis, bukan adegan utuh.** Hero dirakit dari: langit (gradasi di kode, tanpa aset) + awan + bukit + jalan + satu bangunan. Empat adegan jalur (sekolah, kampus, bengkel, toko) menjadi **satu dasar bukit-jalan + empat bangunan**, bukan empat adegan penuh.
3. **Benda sebagai suku kata.** Buku, laptop, kalender, map, topi koki, mangkuk, sasaran digambar sekali dalam gaya yang sama. Kartu bidang, keadaan kosong, dan kartu aksi **merakit** benda itu di atas lingkaran lembut yang digambar kode. Bidang baru butuh 1 sampai 3 benda baru, bukan ilustrasi baru.
4. **Vektor mengikuti tema.** Semua kit selain maskot dibuat SVG datar yang warnanya dibaca dari token tema. Akibatnya **varian gelap tidak berupa berkas** (0 berkas), dibanding 14 berkas gelap pada rencana 1B. Rencana 1B: 25 aset + 14 varian gelap = 39 berkas. Pustaka ini: 28 berkas (termasuk wordmark), tanpa varian gelap berkas.
5. **Raster hanya untuk maskot.** Kelinci berwarna dengan bayangan lembut paling wajar sebagai PNG atau WebP beralfa, satu berkas dipakai di dua mode (garis tepi putih 2 pt di siluet supaya terpisah dari latar navy).

Syarat gaya agar prinsip 4 berlaku: ilustrasi **vektor datar atau gradasi sederhana** (paling banyak 4 gradasi dan 150 simpul jalur per berkas, tanpa blur, filter, atau mask). Bila penyedia hanya bisa menyerahkan lukisan raster, tabel 5 menunjukkan harganya.

## 2. Yang sudah tersedia (resmi)

| Berkas | Ukuran | Isi | Status |
|---|---|---|---|
| `assets/mascot-blue.png` | 1048 x 1048 | kelinci bertoga, garis biru, alfa | TERSEDIA (resmi) |
| `assets/mascot-white.png` | 1048 x 1048 | sama, garis putih | TERSEDIA (resmi) |
| `assets/lanjut-wordmark.png` | 1920 x 660 | wordmark tinta putih (di kapsul navy) | TERSEDIA (resmi) |
| `assets/maskot-ai-biru.png`, `maskot-ai-putih.png` | 192 x 192 | ikon kecil Ngobrol | TERSEDIA (resmi) |
| Ikon Phosphor lewat `IkonV2.tsx` | vektor | ikon fungsi | TERSEDIA (resmi) |
| Awan SVG sementara di `ArahSayaUI.tsx` | 156 x 64 pt | tiga bentuk dari palet | sementara, **bukan** aset final |

## 3. Kit dan aset yang dibutuhkan

Satuan pt (titik layar); raster diekspor @3x. "Memori" adalah ukuran bitmap terdekode **kasus terburuk** (lebar px x tinggi px x 4 byte, dihitung, bukan diukur).
"Berat berkas" adalah **perkiraan** karena aset belum ada; tidak boleh dikutip sebagai hasil ukur (R-40).

### Kit A: Langit (SVG, warna dari token)

| ID | Isi | Tujuan | Dimensi target | Latar | Varian tema | Berat (perkiraan) | Memori | Status |
|---|---|---|---|---|---|---|---|---|
| A1 | tiga awan terpisah (besar, sedang, kecil) | mengganti awan sementara; dekor kepala semua layar | 156x64, 112x48, 80x36 pt | transparan | 0 berkas (token terang dan gelap) | 2 sampai 5 KB | vektor, tanpa bitmap | TIDAK TERSEDIA |
| A2 | percikan: tiga garis dan satu bintang | aksen kartu aksi utama dan respons "langkah selesai" | 40x40 pt | transparan | 0 berkas (dua warna terang) | 1 sampai 2 KB | vektor | TIDAK TERSEDIA |

Langit itu sendiri (gradasi) tetap digambar kode lewat token `kepalaAtas` dan `kepalaBerandaBawah`; tidak ada aset.

### Kit B: Lanskap (SVG berlapis)

| ID | Isi | Tujuan | Dimensi target | Latar | Varian tema | Berat (perkiraan) | Memori | Status |
|---|---|---|---|---|---|---|---|---|
| B1 | bukit dan semak, dapat disambung mendatar | dasar halaman di belakang tab bar dan tepi bawah kepala | 390x72 pt, tepi kiri-kanan dapat diperpanjang | transparan | 0 berkas | 4 sampai 10 KB | vektor (bila raster: 0,96 MiB) | TIDAK TERSEDIA |
| B2 | bukit dan jalan berkelok, tanpa bangunan, sisi kiri memudar | dasar lanskap hero semua adegan | 220x170 pt | transparan | 0 berkas | 4 sampai 10 KB | vektor (bila raster: 1,28 MiB) | TIDAK TERSEDIA |
| B3a | bangunan sekolah | tujuan Melanjutkan (SMA/SMK), adegan Arah Saya | 72x64 pt | transparan | 0 berkas | 2 sampai 4 KB | vektor (bila raster: 0,16 MiB) | TIDAK TERSEDIA |
| B3b | bangunan kampus (tangga dan pilar) | tujuan Melanjutkan, bila PO memutuskan | 72x64 pt | transparan | 0 berkas | 2 sampai 4 KB | vektor | TIDAK TERSEDIA |
| B3c | bengkel atau dermaga kecil | tujuan Bekerja | 72x64 pt | transparan | 0 berkas | 2 sampai 4 KB | vektor | TIDAK TERSEDIA |
| B3d | toko atau stan | tujuan Wirausaha | 72x64 pt | transparan | 0 berkas | 2 sampai 4 KB | vektor | TIDAK TERSEDIA |

Aturan kesetaraan: B3a sampai B3d **sama gaya, ukuran, dan kerumitan** supaya tiga jalur tidak tersirat berbeda nilainya (README paket acuan, guardrail 6). B3b hanya bila PO ingin kampus terpisah dari sekolah.
Warna bukit hijau dan jalan krem di mockup **di luar palet biru resmi**; lihat keputusan 3 di bagian 7.

### Kit C: Maskot (raster, hanya dari pemilik merek)

Karakter harus digambar atau disetujui pemilik merek (Edilakso). Bukan hasil generasi AI dan bukan rekreasi dari mockup.

| ID | Pose | Tujuan | Dimensi target (px @3x) | Latar | Varian tema | Berat (perkiraan) | Memori | Status | Tingkat |
|---|---|---|---|---|---|---|---|---|---|
| C1 | menyapa, bahu ke atas | maskot pendamping Arah Saya | 110x110 pt (330x330) | alfa | 1 berkas, garis tepi putih 2 pt | 20 sampai 60 KB | 0,42 MiB | TIDAK TERSEDIA | inti |
| C3 | duduk tenang | semua keadaan kosong (belum ada tujuan, langkah, arsip, semua selesai) | 120x120 pt (360x360) | alfa | sama | 20 sampai 60 KB | 0,49 MiB | TIDAK TERSEDIA | inti |
| C9 | kepala saja | avatar kecil di gelembung bantuan | 40x40 pt (120x120) | alfa | sama | 5 sampai 15 KB | 0,05 MiB | TIDAK TERSEDIA | inti |
| C2 | mengintip dari atas kartu | kepala Langkah Saya, Tulis Tujuan | 120x84 pt (360x252) | alfa | sama | 20 sampai 50 KB | 0,35 MiB | TIDAK TERSEDIA | Fase 2 |
| C4 | menyemangati | respons langkah selesai | 96x96 pt (288x288) | alfa | sama | 20 sampai 50 KB | 0,32 MiB | TIDAK TERSEDIA | Fase 2 |
| C5 | membawa kaca pembesar | kepala Jelajah | 120x120 pt (360x360) | alfa | sama | 20 sampai 60 KB | 0,49 MiB | TIDAK TERSEDIA | Fase 3 |
| C6 | membaca buku | Level-In, Arsip | 110x110 pt (330x330) | alfa | sama | 20 sampai 60 KB | 0,42 MiB | TIDAK TERSEDIA | Fase 4 |
| C7 | membawa map | Arsip, Rekam Jejak | 110x110 pt (330x330) | alfa | sama | 20 sampai 60 KB | 0,42 MiB | TIDAK TERSEDIA | Fase 4 |
| C8 | membawa piala tanpa angka | Rekam Jejak, hanya bila ada butir nyata | 110x110 pt (330x330) | alfa | sama | 20 sampai 60 KB | 0,42 MiB | TIDAK TERSEDIA | Fase 4 |

Opsi penghematan untuk penyedia: serahkan **badan dan tangan sebagai lapisan terpisah** dari properti (kaca pembesar, buku, map, piala). Properti lalu dipakai dari Kit D dan C5 sampai C8 tidak perlu digambar sebagai pose penuh. Ini permintaan, bukan syarat.
Satu maskot per layar (keputusan PO 01B). Tidak ada maskot di app bar. Tidak ada pose yang berdiri hanya sebagai hiasan.
Memori sembilan pose sekaligus 3,37 MiB, tetapi tidak pernah dimuat bersamaan: satu layar memuat satu pose besar dan C9.

### Kit D: Benda (SVG, warna dari token)

| ID | Isi | Tujuan (dipakai ulang di) | Dimensi target | Latar | Varian tema | Berat (perkiraan) | Status |
|---|---|---|---|---|---|---|---|
| D1 | tumpukan buku | kartu aksi utama, Detail Bidang, keadaan kosong Arsip | 72x64 pt | transparan | 0 berkas | 2 sampai 4 KB | TIDAK TERSEDIA |
| D2 | laptop dengan `</>` | kartu bidang teknologi, Detail Bidang | 96x80 pt | transparan | 0 berkas | 3 sampai 6 KB | TIDAK TERSEDIA |
| D3 | kalender dengan centang | keadaan "belum ada langkah berjadwal", Jejak Waktu | 96x96 pt | transparan | 0 berkas | 2 sampai 4 KB | TIDAK TERSEDIA |
| D4 | map dokumen | keadaan kosong Arsip dan Rekam Jejak | 96x96 pt | transparan | 0 berkas | 2 sampai 4 KB | TIDAK TERSEDIA |
| D5 | sasaran dengan anak panah | kartu Tujuan, Tulis Tujuan, Detail Bidang | 64x64 pt | transparan | 0 berkas | 1 sampai 3 KB | TIDAK TERSEDIA |
| D6 | topi koki | kartu bidang Kuliner (satu-satunya bidang terverifikasi) | 64x56 pt | transparan | 0 berkas | 1 sampai 3 KB | TIDAK TERSEDIA |
| D7 | mangkuk dengan mi | kartu bidang Kuliner | 64x48 pt | transparan | 0 berkas | 1 sampai 3 KB | TIDAK TERSEDIA |
| D8 | spatula | kartu bidang Kuliner | 32x64 pt | transparan | 0 berkas | 1 sampai 2 KB | TIDAK TERSEDIA |
| D9 | kaca pembesar (properti) | kepala Jelajah, pencarian kosong | 48x48 pt | transparan | 0 berkas | 1 sampai 2 KB | TIDAK TERSEDIA |
| D10 | piala (properti) | Rekam Jejak, hanya bila ada butir nyata | 56x64 pt | transparan | 0 berkas | 1 sampai 3 KB | TIDAK TERSEDIA |

**Kartu bidang** adalah rakitan, bukan aset: lingkaran lembut (kode, token `permukaanLembut`) + 1 sampai 3 benda Kit D, 96x80 pt di kiri kartu. Kuliner = D6 + D7 + D8. Kartu unggulan = rakitan yang sama pada 180x130 pt.
Yang tidak dibuat: ilustrasi bidang yang kontennya belum terverifikasi, foto atau karikatur alumni, wajah orang. Mockup memuat "Cerita Alumni" dengan foto; konten itu tidak ada di kode.

### Kit E: Merek

| ID | Isi | Catatan | Status |
|---|---|---|---|
| E1 | wordmark berwarna biru dan navy, latar transparan | Hanya dari pemilik merek; **bukan bagian pekerjaan pustaka ini**. Kapsul navy sekarang adalah solusi sementara berlabel `[PERLU DIKONFIRMASI]`. | TIDAK TERSEDIA |

## 4. Rakitan: apa yang dibangun dari apa

| Rakitan | Susunan (belakang ke depan) | Dipakai di |
|---|---|---|
| Hero Arah Saya | gradasi (kode) + A1 + B2 + B3a + B1 (tepi bawah) + C1 + A2 | Arah Saya |
| Hero jalur (tiga adegan setara) | gradasi + A1 + B2 + B3a atau B3c atau B3d | Jalur Saya, Tulis Tujuan, Langkah Saya |
| Hero Jelajah | gradasi + A1 + B1 + C5 (atau C3 + D9) | Jelajah |
| Kartu bidang dan unggulan | lingkaran lembut (kode) + benda Kit D | Jelajah, Detail Bidang |
| Keadaan kosong | lingkaran lembut + C3 + teks | semua layar yang punya keadaan kosong |
| Kartu aksi utama | gradasi `aksen` (kode) + D1 (opsional) + A2 | Arah Saya, Langkah Saya |

Pemakaian ulang: awan (A1) dan bukit (B1) tampil di 10 dari 10 layar mockup, jadi satu berkas melayani semuanya; C3 dipakai di semua keadaan kosong; Kit D di Jelajah, Detail Bidang, Arsip, Rekam Jejak, dan Jejak Waktu.
Jejak Waktu tidak punya gambar acuan; ia hanya memakai keadaan kosong dan D3.

## 5. Dampak performa (perkiraan, dihitung, belum diukur)

Sumber hitungan: bitmap terdekode = (lebar x 3) x (tinggi x 3) x 4 byte. Berat berkas adalah rentang perkiraan.

| Skenario Level 1 (hero Arah Saya) | Berkas | Berat total (perkiraan) | Memori bitmap terburuk |
|---|---|---|---|
| **Rekomendasi:** A1, B1, B2, B3a, A2 sebagai SVG; C1 dan C9 raster | 7 | sekitar 40 sampai 110 KB | **0,47 MiB** (hanya C1 + C9) |
| Pembanding: semua dilukis raster (B1, B2, B3a, C1, C9) | 5 | sekitar 100 sampai 290 KB, plus varian gelap bila lanskap gelap berbeda | **2,88 MiB** |

Catatan teknis:
- Aset di dalam paket aplikasi (`require`), tanpa unduhan; tidak ada ketergantungan jaringan saat layar pertama tampil. Harga: ukuran paket naik sebesar jumlah berkas.
- Raster diekspor tepat @3x dari ukuran tampil; tidak ada gambar lebih besar dari kebutuhan. Android: `resizeMethod="resize"` bila ditampilkan lebih kecil.
- SVG memakai `react-native-svg` yang sudah ada. Dilarang: filter, blur, mask (mahal dan dukungan tidak seragam di Android). Setiap berkas paling banyak 150 simpul jalur.
- Tidak ada animasi pada aset. Denyut cincin maskot yang sudah ada tetap satu kali per sesi dan mati saat "Kurangi gerakan".
- Daftar panjang (kartu bidang): ilustrasi kecil (96x80 pt), statis, tidak dimuat ulang per baris.
- **Tidak ada angka performa yang dilaporkan sebagai hasil ukur.** Setelah aset ada, ukur: waktu muncul kepala, jank saat gulir, dan memori di HP Android kelas bawah.

## 6. Aturan teknis dan aksesibilitas

| Hal | Aturan |
|---|---|
| Format | SVG untuk Kit A, B, D; PNG 8-bit atau WebP beralfa untuk Kit C |
| Latar | transparan; tanpa kotak putih atau gradasi yang ikut terekspor; tidak ada warna latar mode lain di dalam berkas |
| Letak | `assets/ilustrasi/` (folder baru; tidak bercampur dengan aset merek lama), per kit: `langit/`, `lanskap/`, `maskot/`, `benda/` |
| Nama | huruf kecil, tanda hubung: `awan-set.svg`, `bukit-jalan.svg`, `maskot-menyapa.png` |
| Konversi SVG | satu kali, di luar aplikasi (mis. SVGR CLI), menjadi komponen TSX dengan prop warna. `shortcut: konversi manual, otomatiskan bila aset SVG lebih dari 30` |
| Palet | biru resmi (`#B4E1EB`, `#95BDD7`, `#E4F3F7`, `#2F5273`), putih, navy, aksen hangat terbatas (kuning topi, merah muda telinga). Hijau dan krem lanskap menunggu keputusan 3 |
| Isi gambar | tanpa teks, angka, persentase, nama, antarmuka, atau wajah orang sungguhan |
| Berat | raster maksimal sekitar 120 KB per berkas; SVG maksimal sekitar 10 KB |
| Aksesibilitas | dekoratif: `accessible={false}` dan `aria-hidden`; bila membawa makna (maskot pada keadaan kosong) maknanya wajib ada juga sebagai teks di dekatnya |

### Terang dan gelap

- **Terang:** ilustrasi penuh warna di atas gradasi kepala (`#B4E1EB` ke `#E4F3F7`).
- **Gelap:** SVG membaca palet malam dari token (tanpa berkas baru). Maskot memakai berkas yang sama dengan garis tepi putih 2 pt di siluet supaya terpisah dari navy `#16294A`. Awan dan bukit di mode gelap memakai nada navy, bukan hasil membalik warna.

## 7. Urutan, blocker, dan keputusan

| Tingkat | Aset | Membuka | Bila belum ada |
|---|---|---|---|
| Level 1 | A1, A2, B1, B2, B3a, C1, C9 | hero Arah Saya mendekati komposisi mockup | tetap gradasi dengan awan vektor sementara dan maskot garis di lingkaran navy (keadaan sekarang) |
| Level 2 | C3, C2, C4, B3b sampai B3d (bila diputuskan), D1, D3, D5 | keadaan kosong layak dan Fase 2 | kepala layar Fase 2 gradasi tanpa ilustrasi |
| Level 3 | D2, D6 sampai D9, C5 | Jelajah dan Detail Bidang | kartu bidang memakai ikon Phosphor di lingkaran lembut |
| Level 4 | C6 sampai C8, D4, D10 | Level-In, Arsip, Rekam Jejak | keadaan kosong memakai maskot garis dan teks |
| Terpisah | E1 | app bar tanpa kapsul navy | kapsul navy tetap |

**Blocker visual:** selama Level 1 belum ada, hero Arah Saya tidak dapat menyerupai komposisi mockup; ini bukan kekurangan kode.

Keputusan yang diminta dari PO:

1. Siapa penyedia aset (pemilik merek, ilustrator, atau tim Edilakso), dan kapan Level 1 dapat diserahkan.
2. Gaya: **vektor datar yang mengikuti tema** (rekomendasi; tanpa berkas gelap) atau lukisan raster (butuh 14 varian gelap dan memori sekitar 6 kali lebih besar pada Level 1).
3. Warna lanskap: izinkan hijau lembut untuk bukit dan krem untuk jalan di luar palet biru resmi, atau lanskap dua nada biru saja.
4. Tiga jalur: masing-masing punya bangunan sendiri (B3a, B3c, B3d), atau satu bangunan sekolah untuk semuanya. Bila terpisah, ketiganya wajib setara.
5. Foto atau ilustrasi alumni dilarang sampai ada konten dan izin nyata.
6. Penyerahan: SVG (rekomendasi untuk Kit A, B, D) dan PNG atau WebP beralfa (Kit C).
