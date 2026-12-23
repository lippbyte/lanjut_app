# Seamless Companion: standar komposisi, umpan sentuh, dan gerak

Standar ini melanjutkan `docs/ux-refinement-01/UX-INTERACTION-STANDARD.md`. Isinya aturan yang dipakai UX Refinement 02 dan harus diikuti halaman baru. Satu kalimat intinya: **rancang halamannya, bukan kartunya.** Semua elemen terasa terhubung dengan halaman; tidak ada kartu atau tombol yang punya pengalaman visualnya sendiri.

Yang tidak berubah: warna (token tidak diganti), identitas Living Companion (kelinci resmi, langit, lembar putih), kesetaraan tiga jalur, dan semua logika bisnis. Proporsi seluler yang sudah diterima tidak dikecilkan lagi.

## 1. Komposisi halaman

### 1.1 Permukaan dipakai bersama

Satu halaman punya paling banyak beberapa permukaan: langit (kepala), lembar putih (isi), dan bila perlu satu pita atau satu panel fokus. Bagian di dalam lembar adalah alur terbuka di atas permukaan itu, dipisahkan oleh jarak dan garis tipis selektif, bukan oleh kotak.

| Pola | Dipakai untuk | Contoh |
|---|---|---|
| Langit dan lembar | Halaman tempat pendamping hadir | Arah Saya, Langkah Saya, Jalur Saya, Jejak Waktu |
| Alur terbuka | Isi lembar | Tujuan, langkah berikutnya, pintasan, daftar langkah |
| Pita bersama | Pilihan setara yang dibandingkan sekaligus | Tiga jalur di Jalur Saya |
| Daftar berkelompok | Baris dengan satu pola tindakan | Akun, pintasan |
| Baris pembuka-lipat terbuka | Isi sekunder yang bisa dilipat | "Perjalananmu", "Perkembangan terbaru", arsip tujuan |
| Garis waktu | Riwayat berurutan | Jejak Waktu, "Perjalananmu" |
| Jejak progres | Kemajuan beberapa langkah menuju satu tujuan | Arah Saya, Langkah Saya, Jalur Saya |

### 1.2 Kapan kartu masih dipakai

Kartu (permukaan dengan latar atau garis sendiri) dipertahankan hanya untuk tiga alasan: **mengelompokkan** hal yang harus dibaca bersama dan terpisah dari sekitarnya (panel fokus Arah Saya, kartu bidang di Jelajah), **menandai keadaan** (ubin jalur terpilih naik menjadi permukaan dengan bingkai aksen), dan **memisahkan konteks** (modal, konfirmasi). Kartu di dalam kartu tidak dipakai.

### 1.3 Bentuk mengikuti fungsi

- Pilihan yang bisa dipilih: bentuk membulat besar dan satu keadaan terpilih yang jelas.
- Tindakan utama: satu tombol berlatar per halaman. Tindakan sekunder: tombol bergaris. Tindakan ketiga dan seterusnya: tautan teks.
- Penghapusan jarak berlebih: heading dan deskripsi tidak diulang bila kontennya sudah menjelaskan diri; badge diganti teks aksen biasa.
- Ikon bubble tidak dipakai berulang. Ikon dipakai sebagai penanda jenis (jalur, peristiwa), bukan hiasan di setiap baris.

## 2. Optik

- Ikon punya ukuran visual dan ukuran sentuh yang berbeda. Ikon dalam tombol ikon: simbol 20, cakram umpan 40 (`ukuran.halo`), area sentuh 48 (`ukuran.sentuhMin`).
- Radius berjenjang dan sejajar: ubin 24 (`radius.besar`), pita yang membungkus ubin memakai `radius.hero` (28) sehingga lengkungnya sejajar dengan ubin di dalamnya, sudut kontrol di dalam bingkai dikurangi tebal garisnya.
- Bingkai selalu punya lebar tetap di semua keadaan; yang berganti hanya warnanya. Memilih sesuatu tidak boleh menggeser isi di dalamnya (ubin jalur: 204 pt di semua keadaan).
- Satu pendamping per halaman: kelinci di kepala langit. Tidak ada kelinci kedua di panel, kartu, atau keadaan kosong. Keadaan kosong memakai gambar jalan kosong yang sama dengan jejak progres.

## 3. Umpan sentuh mengikuti bentuk yang terlihat

Umpan tidak mengikuti kotak area sentuh. Setiap `Sentuh` memilih satu watak (`tekan`):

| `tekan` | Bentuk umpan | Dipakai untuk |
|---|---|---|
| `kartu` | Lapisan tonal selebar permukaan yang terlihat, tanpa mengecil | Panel fokus, kartu bidang, ubin jalur yang sudah terpilih |
| `tombol` | Lapisan tonal dan mengecil sedikit (susut mendatar dibatasi 4 pt) | Tombol, pil |
| `ikon` | Bulatan 40 yang memeluk simbol dan mengecil 0,9 | Tombol berisi simbol saja |
| `baris` | Isi meredup (0,6 saat ditekan, 0,86 saat hover); tidak ada lapisan, tidak ada skala | Baris daftar, tautan, pembuka-lipat, Panduan |
| `bebas` | Hanya mengecil 0,95 | Gambar bebas (kelinci) |
| `tanpa` | Tidak ada | Kontrol yang bentuknya sudah bereaksi sendiri |

Aturan tambahan:

1. **Lapisan hanya di atas permukaan yang sudah terlihat saat diam.** Ubin jalur yang belum terpilih tidak punya bentuk saat diam, jadi tekan dan hover memperlihatkan permukaan yang akan ia jadi (pratinjau, warna `permukaan` pada 0,5 dan 0,85), bukan bayangan gelap berbentuk kotak. Ubin yang sudah terpilih memakai lapisan tonal biasa.
2. **Permukaan lebar tidak mengempis.** `kartu` dan `baris` tidak pernah berskala. `tombol` berskala `max(0,97; 1 - 4/lebar)` (`skalaTekanUntukLebar`): susut mendatar total tidak lebih dari 4 pt, jadi tombol selebar layar hanya bergeser sekitar 2 pt per tepi (324 pt: 0,9877), tombol kecil tetap mengecil 3 persen.
3. **Teks di dalam kontrol bukan bacaan.** `user-select: none` di akar kontrol (web): menahan atau menyeret tidak membuat kotak seleksi biru milik peramban.
4. **Sorotan ketuk peramban dimatikan** (`-webkit-tap-highlight-color: transparent`) dan umpan sendiri menggantikannya.
5. **Kontrol tanpa sudut tidak berganti latar menjadi persegi** saat ditekan atau di-hover; umpannya datang dari watak di atas.
6. **Di layar sentuh umpan menunggu 70 ms** (`jedaSentuh`) supaya jari yang mulai menggulir tidak membuat sorotan berkedip; tekan sangat singkat tetap terlihat sekilas selama 80 ms.
7. **Cincin fokus hanya dari papan ketik** (`:focus-visible`), 2 pt, bersudut (bukan persegi tajam) walau kontrolnya tanpa sudut, dan bisa digambar di dalam (`cincin="dalam"`) untuk kontrol di wadah yang memotong. Kontrol yang difokus diangkat satu lapis (`zIndex`) supaya cincinnya tidak tertutup saudara sesudahnya. Halaman web memberi `scroll-padding` (atas setinggi app bar ditambah 8 pt, bawah 16 pt) supaya gulir fokus tidak menempelkan kontrol di tepi layar, tempat cincinnya terpotong.
8. **Tombol kelinci berakhir di atas lembar.** Kaki kelinci di balik lembar bukan bagian tombol, supaya cincinnya terlihat di keempat sisi.

## 4. Gerak terkoordinasi

Gerak mengikuti perubahan keadaan halaman. Durasi 120 (cepat), 200 (standar), 300 (lambat); kurva standar yang sama di semua tempat. Hanya `opacity` dan `transform` di thread native, kecuali tinggi `Lipat` (properti tata letak, thread JS, 200 ms, satu bagian saja).

### 4.1 Pindah halaman

- App bar, bilah tab, dan langit **tidak bergerak**. Hanya lembar yang masuk: naik 6 pt sambil memudar, 200 ms.
- Halaman tanpa langit dipudarkan seluruhnya oleh shell dengan gerak yang sama.
- Animasi masuk baru dimulai setelah dua bingkai sehat berturut-turut (render dan tata letak yang berat sudah lewat), dengan batas tunggu delapan bingkai. Kalau tidak, animasi mulai di tengah bingkai berat dan terpotong.
- Bagian yang terpasang bersamaan dengan pindah halaman tidak memudar sendiri (dua pemudaran bertumpuk terasa gagap). Bagian yang tiba sesudahnya (data) boleh memudar masuk.

### 4.2 Buka-tutup

`Lipat` memakai satu pohon elemen di semua fase (tidak ada pemasangan ulang di ujung animasi, yang dulu terlihat sebagai kedipan). Tinggi dianimasikan 200 ms, isi memudar. Isi yang tertutup tidak ada di DOM: tidak terjangkau papan ketik maupun pembaca layar. Panah ikut berputar.

### 4.3 Menyelesaikan langkah: satu rangkaian

Tanda centang, jejak progres, dan capaian adalah satu kejadian, bukan tiga:

1. Kotak centang terisi dan tandanya muncul (200 ms). Satu cincin seukuran kotak memancar keluar dan memudar sekali (`Percik`, 420 ms). Percikan enam titik warna-warni dari UX Refinement 01 dihapus: gaya permainan yang tidak serasi dengan pendamping yang tenang.
2. Simpul pada jejak progres terisi (simpul membesar dari 0,6) dan garis ke simpul itu terisi.
3. Bila semua langkah selesai, bendera di ujung jalan menjadi hijau terisi, dan kelinci di langit memakai pose berpiala serta melompat satu kali. Panel kelinci berpiala kedua dari UX Refinement 01 dihapus.

Tidak ada gerak berulang (`Animated.loop`) di mana pun.

### 4.4 Pendamping

Kelinci hadir ketika ada alasan: menunjukkan langkah berikutnya, bereaksi atas penyelesaian, mendampingi keadaan kosong. Satu lompatan kecil saat pose berganti atau saat diketuk; melambai sekali per sesi. Bukan obrolan: tidak ada kolom ketik dan tidak ada balasan.

### 4.5 Kurangi gerakan

Skala, transisi halaman, tinggi `Lipat`, `Percik`, dan lompatan kelinci mati; keadaan berganti seketika. Umpan tekan tetap memberi tanda lewat lapisan dan peredupan (tanpa skala), karena umpan adalah informasi, bukan hiasan.

## 5. Wordmark

Mode terang memakai wordmark LANJUT transparan, **tanpa kapsul warna tua**. Aset putih resmi tidak terbaca di atas langit terang (kontras 1,41:1 di app bar `#B4E1EB`, 1,07:1 di halaman `#F4F7FB`), itulah sumber temuan VIS03-02 dan alasan kapsul dulu dipasang. Karena itu mode terang memakai **varian turunan** (`assets/lanjut-wordmark-terang.png`, `assets/logo/lanjut-wordmark-trimmed-terang.png`, dibuat ulang dengan `scripts/aset-wordmark-terang.py`). Varian tidak menggambar ulang apa pun; ia hanya memetakan warna piksel aset resmi, jadi bentuk huruf, topi wisuda, dan kelinci tetap persis (siluet sama dalam toleransi 1 persen). Huruf dan benda putih menjadi biru malam `#2F5273` (sama dengan aksen mode terang), "L" biru muda `#78A4CB` dituakan ke `#3E78AE` supaya tetap lebih dari 3:1, garis dalam yang gelap menjadi biru pucat, dan bayangan jatuh bawaan dibuang. Mode gelap tetap memakai aset putih resmi; aset resmi tidak diubah.

| Latar | Aset putih resmi | Varian (median huruf / persentil 10) |
|---|---|---|
| App bar `#B4E1EB` | 1,41:1 | 5,79:1 / 3,31:1 |
| Kepala beranda atas `#D4EEFE` | 1,20:1 | 6,78:1 / 3,88:1 |
| Kepala beranda bawah `#E4F3F7` | 1,14:1 | 7,17:1 / 4,10:1 |
| Halaman `#F4F7FB` | 1,07:1 | 7,59:1 / 4,34:1 |
| Putih `#FFFFFF` | 1,00:1 | 8,15:1 / 4,66:1 |
| Mode gelap: app bar `#1E3761`, sidebar `#16294A`, splash `#0C1B33` | 11,84:1 sampai 17,21:1 ("L" 4,49:1 sampai 6,53:1) | tidak dipakai di mode gelap |

Persentil 10 adalah huruf "L" yang lebih terang; ia dihitung sebagai teks besar (batas 3:1). Varian ini **[USULAN VARIAN, perlu persetujuan brand dan Product Owner]**. Sampai ada keputusan, tidak ada kapsul yang kembali. Dua tempat v1 lama (`components/layout/AppShell.tsx`, `components/screens/auth/AuthUI.tsx`) masih memakai aset putih resmi; keduanya sengaja tidak disentuh (tes menjaga v1 tidak diubah gayanya).

## 6. Ikonografi dan grafis

- Aset sendiri lebih dulu: kelinci, langit, objek jalur resmi. Grafis tambahan dibuat sebagai vektor sederhana dari sistem ikon Phosphor yang sudah ada (jejak kaki, bendera, piala), tanpa aset pihak ketiga baru.
- Tidak ada emoji sebagai pengganti ikon.
- Setiap visual harus mengurangi teks atau memperjelas hierarki. Contoh: jejak progres menggantikan batang tipis (angka "x dari y" tetap ada sebagai label teks, karena visual tidak boleh menjadi satu-satunya pembawa makna); ikon jenis di garis waktu membuat jenis peristiwa terbaca sekilas sebelum kalimatnya dibaca (kalimat tidak diubah); ikon jalur di pil Tulis Tujuan menyamakannya dengan ubin di Jalur Saya dan mengurangi kebutuhan membaca ulang nama jalur.
- Ikon jenis peristiwa dipetakan di satu tempat (`lib/riwayatPerjalanan.ts`, `ragamPeristiwa`) dan diuji agar setiap jenis yang punya kalimat juga punya ikon khusus.

## 7. Teks

Teks dikurangi lewat komposisi, bukan dengan menghapus informasi penting: teks kebijakan dan konten resmi tidak disentuh. Perubahan kalimat atau hierarki yang butuh persetujuan Product Owner dicatat di `02-IMPLEMENTATION-REPORT.md` bagian 11, bukan diputuskan diam-diam.

## 8. Daftar periksa halaman baru

1. Apa titik fokus halaman, dan apakah ia terlihat tanpa menggulir di 360 x 640?
2. Berapa permukaan yang dipakai? Adakah kartu di dalam kartu, atau kotak yang hanya membungkus kotak lain?
3. Setiap `Sentuh`: apa watak `tekan`-nya, dan apakah bentuk umpannya sama dengan bentuk yang terlihat saat diam?
4. Adakah permukaan lebar yang mengecil, atau latar persegi yang muncul saat ditekan?
5. Apakah memilih atau membuka sesuatu menggeser isi di sekitarnya?
6. Apakah gerak menandai perubahan keadaan, dan mati saat "Kurangi gerakan"?
7. Apakah cincin fokus papan ketik terlihat di empat sisi, termasuk kontrol di tepi layar?
8. Apakah ada ikon atau gambar yang tidak mengurangi teks atau memperjelas hierarki? Hapus.
9. Apakah kalimat baru atau perubahan hierarki tindakan sudah dicatat untuk persetujuan?
