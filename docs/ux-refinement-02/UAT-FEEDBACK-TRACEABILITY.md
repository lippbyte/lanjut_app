# UX Refinement 02: ketertelusuran umpan balik UAT

Setiap butir umpan balik Product Owner (PO) atas UX Refinement 01 dipetakan ke masalah, perubahan, halaman terdampak, bukti, status, dan risiko tersisa. Laporan teknis lengkap: `02-IMPLEMENTATION-REPORT.md`. Aturan yang dipakai: `SEAMLESS-COMPANION-STANDARD.md`.

**Tentang status.** Tidak ada butir yang saya tandai "diterima": penerimaan adalah keputusan PO setelah mencoba hasilnya di `http://localhost:8081`. Status yang dipakai:

| Status | Arti |
|---|---|
| **Dipertahankan** | PO sudah menerima butir ini di UX-01; tidak diubah dan dijaga agar tidak mundur |
| **Siap UAT** | Sudah diimplementasikan dan diverifikasi di browser dengan backend nyata; menunggu penilaian PO |
| **Siap UAT, sebagian** | Dikerjakan untuk halaman prioritas; sisanya disebut eksplisit di kolom risiko |
| **Tidak direproduksi** | Gejala dicari dan tidak ditemukan; bukan "diperbaiki" |
| **Belum diverifikasi (native)** | Hanya bisa dipastikan di perangkat Android atau iOS; belum diuji |

Semua bukti browser memakai Chromium (Playwright) terhadap aplikasi nyata di `http://localhost:8081`, API dev nyata, dan MySQL dev nyata. Tidak ada perangkat fisik, Expo Go, atau native yang diuji.

Lokasi bukti (relatif terhadap `docs/ux-refinement-02/`): `banding/` (sebelum|sesudah), `sebelum/`, `sesudah/`, `bukti/artefak/`, `bukti/uji/`, `bukti/transisi/`, `bukti/matriks/`, `bukti/jalan/`, `bukti/wordmark/`, `rekaman/`, `harness/`.

---

## A. Yang sudah diterima PO di UX-01 (dipertahankan)

### A1. Proporsi seluler secara umum
- **Masalah:** tidak ada; PO meminta agar tidak dikecilkan lagi.
- **Perubahan:** tidak ada pengecilan menyeluruh. Yang diubah komposisi dan detail optik, bukan skala. Target sentuh tetap 48 pt (`ukuran.sentuhMin`), maskot hero 136 dan ringkas 96 pt tidak berubah, tinggi langit tidak berubah.
- **Halaman terdampak:** semua halaman v2 (dijaga, bukan diubah).
- **Bukti:** `banding/*__390x844__*.jpg`; matriks 5 viewport tanpa luapan (`bukti/matriks/`); tes `ux-refinement-01.test.js` dan `ux-refinement-02.test.js` menjaga 48 pt.
- **Status:** Dipertahankan.
- **Risiko:** tidak ada yang diketahui.

### A2. Palet warna
- **Masalah:** tidak ada.
- **Perubahan:** tidak ada nilai warna yang diganti. Satu-satunya perubahan di `theme/v2/warna.ts` adalah **menghapus token `badgeLogo`** (warna kapsul wordmark `#2F5273`), karena kapsulnya sendiri dihapus atas arahan PO (C3). Varian wordmark memakai aksen `#2F5273` yang sudah ada dan satu turunan biru untuk huruf "L" (`#3E78AE`, di dalam gambar aset, bukan token); ini dicatat di C3 sebagai usulan yang perlu persetujuan.
- **Halaman terdampak:** app bar, sidebar, splash, layar masuk (hanya wordmark).
- **Bukti:** `git diff` pada `theme/v2/warna.ts`; tes mode gelap dan kontras (`mode-gelap-v2.test.js`) hijau.
- **Status:** Dipertahankan.
- **Risiko:** satu warna baru ada di gambar wordmark (bukan di token); butuh persetujuan brand.

### A3. Visual hook
- **Masalah:** tidak ada; PO menerima. Tetapi UX-01 punya dua titik fokus bersaing di Arah Saya (lihat B10), jadi hook-nya dipertegas, tidak diganti.
- **Perubahan:** langit, kelinci, dan lembar putih tetap. Hook Arah Saya dipusatkan pada satu permukaan berwarna penuh (aksi utama) dan jejak progres bergambar.
- **Halaman terdampak:** Arah Saya, halaman bersama langit.
- **Bukti:** `banding/arah-saya-*__390x844__light.jpg`.
- **Status:** Dipertahankan.
- **Risiko:** tidak ada yang diketahui.

### A4. Pengalaman eksplorasi Jelajah
- **Masalah:** tidak ada.
- **Perubahan:** komposisi Jelajah tidak diubah (tidak ada redesign). Yang berlaku di sana hanya perbaikan bersama: umpan tekan mengikuti bentuk (kartu bidang tidak lagi mengempis 8,75 pt), wordmark tanpa kapsul, perpindahan halaman yang tenang, cincin fokus.
- **Halaman terdampak:** Jelajah (`JelajahUI.tsx` tidak disentuh).
- **Bukti:** `banding/jelajah__*`; investigasi artefak, kontrol "Kuliner" (D: 8,75 pt sebelum, tidak ada temuan sesudah).
- **Status:** Dipertahankan.
- **Risiko:** tidak ada yang diketahui.

### A5. Keterbacaan Detail Bidang
- **Masalah:** tidak ada.
- **Perubahan:** tidak ada perubahan komposisi (`BidangV2.tsx` tidak disentuh). Berlaku perbaikan bersama (umpan tekan, wordmark, fokus). Kesetaraan tiga jalur dijaga tes.
- **Halaman terdampak:** Detail Bidang.
- **Bukti:** `banding/bidang-*`; langkah 2 sampai 4 perjalanan nyata (`bukti/jalan/`).
- **Status:** Dipertahankan.
- **Risiko:** tidak ada yang diketahui.

---

## B. Yang perlu diperbaiki

### B1. Komposisi layout monoton
- **Masalah:** setiap halaman disusun dengan pola yang sama (judul, kartu, kartu, kartu). Tidak ada titik fokus yang berbeda per fungsi halaman.
- **Perubahan:** setiap halaman diberi pola menurut fungsinya (standar bagian 1.1): Arah Saya = alur terbuka dengan satu aksi utama berwarna; Langkah Saya = jejak progres lalu baris terbuka; Jalur Saya = satu pita bersama untuk tiga pilihan setara lalu blok tujuan terbuka; Jejak Waktu = garis waktu berikon; Tulis Tujuan = pil jalur berikon. Jelajah dan Detail Bidang sengaja tidak diubah.
- **Halaman terdampak:** Arah Saya, Langkah Saya, Jalur Saya, Jejak Waktu, Tulis Tujuan.
- **Bukti:** `banding/arah-saya-segar__*`, `arah-saya-data__*`, `langkah-saya__*`, `jalur-saya__*`, `jejak-waktu__*`, `tulis-tujuan__*`.
- **Status:** Siap UAT.
- **Risiko:** Akun dan Privasi, Pengaturan, Welcome, login, dan onboarding **tidak dikomposisi ulang** (hanya wordmark, umpan tekan, dan fokus; lihat D4).

### B2. Terlalu banyak persegi dan kartu terisolasi
- **Masalah:** daftar setara dipecah menjadi kartu (tiga jalur), kartu berisi tombol, panel di dalam panel, kepala bagian berlatar.
- **Perubahan:** Arah Saya: tujuan terbuka di halaman, satu-satunya permukaan penuh adalah aksi utama, pintasan menjadi baris terbuka berpemisah tipis. Jalur Saya: tiga kartu menjadi satu pita bersama (radius pita 28 sejajar ubin 24); kartu tujuan berbingkai menjadi blok terbuka. Jejak Waktu: daftar kotak menjadi garis waktu; kepala bagian berlatar menjadi baris biasa. Langkah Saya: panel hijau penyelesaian dengan kelinci kedua dihapus, progres terbuka. Kartu tetap dipakai hanya untuk pengelompokan, penanda keadaan, dan pemisah konteks (standar 1.2).
- **Halaman terdampak:** Arah Saya, Jalur Saya, Jejak Waktu, Langkah Saya.
- **Bukti:** `banding/` pasangan yang sama dengan B1.
- **Status:** Siap UAT.
- **Risiko:** kartu "Persiapan seleksi PTN" (Langkah Saya) dan kartu bidang (Jelajah) masih kartu; keduanya sengaja dipertahankan. Layar Akun masih memakai kartu profil.

### B3. Teks masih menumpuk
- **Masalah:** kalimat penjelas berulang di bawah judul, enam tombol teks di kartu tujuan, progres ditulis sebagai kalimat.
- **Perubahan:** progres dibaca dari jejak bergambar (label teks "x/y langkah" tetap ada untuk pembaca layar dan sebagai penanda angka); aksi tujuan di Jalur Saya diurutkan menjadi satu tombol bergaris ("Langkah") dan tautan teks, dengan menu "⋯" di baris judul; tanggal pada garis waktu diletakkan kecil di atas kalimat; ikon jenis membuat jenis peristiwa terbaca sekilas. Teks kebijakan dan konten resmi tidak disentuh.
- **Halaman terdampak:** Arah Saya, Langkah Saya, Jalur Saya, Jejak Waktu.
- **Bukti:** `banding/`; tes `ux-refinement-02.test.js` (tidak ada kunci `TEKS_*` baru).
- **Status:** Siap UAT, sebagian.
- **Risiko:** sebagian pengurangan menyentuh hierarki tindakan, dicatat sebagai usulan di laporan bagian 11 (perlu persetujuan PO). Teks DRAF Jejak Waktu "Menyelesaikan langkah ..." belum disetujui dan tidak diubah.

### B4. Ukuran ikon, tombol, maskot, dan detail belum harmonis
- **Masalah:** ikon dalam gelembung berukuran lain dari ikon di tombol; sorotan sel tab 71 x 76 pt memusatkan bulatan di antara ikon dan label; ubin jalur berganti lebar bingkai saat dipilih sehingga isinya bergeser; cincin fokus kelinci terpotong lembar; lengkung pita tidak sejajar dengan lengkung ubin.
- **Perubahan:** ikon pintasan 24 pt tanpa gelembung; tombol ikon punya simbol 20, cakram umpan 40, area sentuh 48; kapsul tab di belakang ikon (bukan sel penuh); bingkai ubin berlebar tetap di semua keadaan (204 pt); radius pita 28 sejajar ubin 24 dan sudut kontrol dalam bingkai dikurangi tebal garisnya; tombol kelinci berakhir di atas lembar; rel garis waktu `garisHalus` lebih lembut daripada simpulnya; wordmark app bar tanpa kapsul 120 x 40 pt (v1: 93 x 32) supaya bobot mereknya cukup.
- **Halaman terdampak:** bilah tab, Arah Saya, Jalur Saya, Jejak Waktu.
- **Bukti:** `bukti/artefak/` (cincin fokus lengkap di empat sisi pada 26 kontrol, dan 44 kontrol tepi layar pada 6 halaman); `banding/`.
- **Status:** Siap UAT.
- **Risiko:** audit optik dilakukan lewat tangkapan layar dan pengukuran browser; keselarasan dengan mata PO adalah ukuran akhir. Tidak diuji pada kepadatan piksel perangkat nyata.

### B5. Persegi yang tidak diinginkan masih muncul saat ditekan
- **Masalah:** PO masih melihatnya setelah UX-01. Temuan ini **belum CLOSED** di UX-01.
- **Perubahan:** direproduksi dulu dengan mouse, emulasi sentuh, tekan-tahan, pembatalan penunjuk, gerakan gulir, Tab, dan aktivasi papan ketik pada aplikasi nyata (lihat D1). Tiga akar masalah ditemukan dan diperbaiki di `Sentuh`: (1) tekan-tahan pada teks kontrol memicu seleksi teks bawaan peramban, yaitu **persegi biru** di sekitar teks; (2) lapisan umpan selebar kotak sentuh, bukan bentuk yang terlihat, termasuk lempeng abu-abu pada baris dan lapisan gelap berbentuk kotak di atas ubin yang belum terpilih; (3) permukaan selebar layar mengecil sampai 9,7 pt saat ditekan. Hasilnya: baris dan tautan meredupkan isi; kartu memakai lapisan tonal tanpa skala; tombol mengecil paling banyak 4 pt mendatar; ubin belum terpilih menampilkan pratinjau permukaannya; `user-select: none`.
- **Halaman terdampak:** seluruh aplikasi v2 (satu komponen `Sentuh`).
- **Bukti:** `bukti/artefak/` (analisis sebelum dan sesudah, mouse dan sentuh, per kontrol dengan empat keadaan) dan `bukti/artefak/montase-banding/` (pasangan sebelum di atas, sesudah di bawah; Profil Saya: sebelum = lempeng abu-abu saat hover, lapisan selebar baris saat ditekan, persegi biru seleksi setelah batal; sesudah = hanya isi yang meredup). Sebelum: 11 dari 27 kontrol mouse punya temuan (5 sisa umpan setelah batal, 3 teks terseleksi, 4 permukaan lebar mengecil); sesudah: 0 dari 26. Sentuh: 4 temuan sebelum, 0 dari 26 sesudah. Papan ketik: cincin terpotong pada 5 dari 27 kontrol sebelum, 0 dari 26 sesudah. Kontrol tepi layar (app bar, bilah tab, dan kontrol dekat tepi): 44 kontrol pada 6 halaman, 0 temuan untuk mouse, sentuh, dan cincin fokus. Semua angka sesudah berasal dari putaran terakhir, dijalankan ulang sesudah perubahan produk yang terakhir.
- **Status:** Siap UAT (untuk web). **Tidak direproduksi:** sorotan ketuk peramban dan hover menempel setelah sentuhan (periksa D1). **Belum diverifikasi (native):** riak Android.
- **Risiko:** di perangkat nyata, sistem operasi dapat menambah umpan sendiri (riak Android, sorotan iOS) yang tidak terlihat di Chromium.

### B6. Umpan tekan kurang natural
- **Masalah:** selain B5, umpan terasa tertinggal dan berganti bentuk tiba-tiba.
- **Perubahan:** umpan mengikuti bentuk (lihat B5) dan dimulai tanpa jeda tersembunyi. Ditemukan saat pengukuran per bingkai: react-native-web menganggap `delayPressIn` yang tidak diisi sebagai **50 ms**, sehingga umpan mouse baru terlihat 86 sampai 94 ms setelah klik. `Sentuh` kini selalu mengisinya (0 untuk mouse, 70 ms hanya untuk layar sentuh supaya gulir tidak berkedip). Hasil: umpan pertama terlihat 27 sampai 37 ms setelah penekanan dan penuh pada sekitar 100 ms. Transisi warna latar dan garis 120 ms di web; tekan sangat singkat tetap terlihat sekilas selama 80 ms.
- **Halaman terdampak:** seluruh aplikasi v2.
- **Bukti:** `bukti/uji/hasil-latensi-sebelum.json` dan `bukti/uji/hasil-latensi.json`; `bukti/uji/hasil-sentuh.json`; tes `ux-refinement-02.test.js` (prop tidak boleh bersyarat).
- **Status:** Siap UAT.
- **Risiko:** pengukuran memakai build pengembangan di mesin pengembang. Jeda 70 ms layar sentuh adalah pilihan desain (tidak diuji di perangkat nyata).

### B7. Transisi halaman kurang nyaman
- **Masalah:** seluruh layar (termasuk langit, app bar, dan bilah tab) ikut bergerak setiap pindah halaman, sehingga navigasi terasa ikut berpindah.
- **Perubahan:** app bar, bilah tab, dan langit tetap; hanya lembar isi yang masuk (naik 6 pt sambil memudar, 200 ms), dan baru dimulai setelah dua bingkai sehat berturut-turut supaya tidak terpotong render berat. Bagian yang terpasang bersamaan tidak memudar lagi sendiri. Mati bila "Kurangi gerakan".
- **Halaman terdampak:** semua halaman bertab.
- **Bukti:** `bukti/transisi/` (opasitas minimum langit, app bar, dan bilah tab sepanjang perpindahan = 1; lembar 0 menuju 1); `bukti/uji/hasil-kinerja.json`.
- **Status:** Siap UAT.
- **Risiko:** di build pengembangan tiap perpindahan tab memuat sekitar satu bingkai panjang (terpanjang 100 ms pada uji kinerja akhir; 133 sampai 250 ms pada uji transisi; satu kali 500 ms pada perpindahan pertama ke Langkah Saya di uji "Kurangi gerakan", saat lembar tidak beranimasi) saat layar baru dipasang. Animasi sengaja menunggu bingkai itu lewat, tetapi jedanya tetap terlihat sebagai henti sejenak. Ukuran ini belum ada untuk build produksi atau perangkat nyata. Mitigasi lebih jauh (mempertahankan layar tetap terpasang atau menunda isi berat) menyentuh arsitektur navigasi dan tidak dikerjakan.

### B8. Buka-tutup kurang halus
- **Masalah:** pada akhir animasi, pembungkus `Lipat` berganti jenis sehingga isi dipasang ulang (terlihat sebagai kedipan); isi tertutup bisa terjangkau papan ketik.
- **Perubahan:** `Lipat` memakai satu pohon elemen di semua fase; tinggi 200 ms, isi memudar, panah ikut berputar; isi tertutup tidak ada di DOM; kelanjutan tata letak (isi di bawahnya bergeser halus, tidak melompat).
- **Halaman terdampak:** Langkah Saya (⋯, ditunda), Jalur Saya (⋯, Perjalananmu), Jejak Waktu (Perkembangan terbaru, rincian), Arah Saya (alat belajar).
- **Bukti:** `bukti/uji/hasil-kinerja.json` (empat buka-tutup berturut-turut pada tiga lipatan berbeda: 105 sampai 109 bingkai, p95 16,8 ms, bingkai terpanjang 17,0 sampai 17,3 ms, 0 bingkai di atas 33 ms); `bukti/uji/hasil-gerak.json` (tinggi 0, 42, 48 pt pada 30, 90, 450 ms; seketika dengan "Kurangi gerakan"); `bukti/uji/hasil-papan.json` (Enter dan Spasi membuka dan menutup; isi tertutup 0 node).
- **Status:** Siap UAT.
- **Risiko:** tinggi dianimasikan dengan driver JS (bukan native); aman pada tiga lipatan yang diukur, tetapi belum diukur pada perangkat lemah atau pada daftar yang jauh lebih panjang.

### B9. Animasi penyelesaian langkah belum cocok
- **Masalah:** percikan enam titik warna-warni dan panel hijau berkelinci kedua terasa seperti permainan, tidak serasi dengan pendamping yang tenang, dan check, progres, serta pencapaian terasa tiga kejadian terpisah.
- **Perubahan:** satu rangkaian: kotak terisi dan tanda muncul (200 ms), satu cincin memancar sekali (`Percik`, 420 ms), simpul pada jejak progres terisi bersama garis menujunya, dan hanya bila semua selesai: bendera menjadi hijau, lencana "Selesai" muncul, dan kelinci di langit memakai pose berpiala lalu melompat sekali. Percikan warna-warni dan panel berkelinci kedua dihapus. Kabar yang sama tetap ada sebagai teks.
- **Halaman terdampak:** Langkah Saya, Arah Saya (simpul terbaru dirayakan sekali saat kembali), Jalur Saya.
- **Bukti:** `bukti/jalan/urutan-penyelesaian.jpg` (satu lembar: bingkai pada 0, 70, 160, 300, 600, 1400 ms; bingkai tunggalnya `bukti/jalan/12a-*` dan `12b-*`); `rekaman/klip-langkah.mp4`.
- **Status:** Siap UAT.
- **Risiko:** `Percik` 420 ms melewati patokan 300 ms (pengecualian terdokumentasi, tidak menghalangi tindakan). Kecocokan rasa animasi dengan PO belum dinilai.

### B10. Arah Saya belum terasa sebagai pendamping
- **Masalah:** dua kartu bersaing (tujuan dan langkah berikutnya), pintasan berupa kotak, tidak ada satu alur yang menyatukan sapaan, maskot, tujuan, progres, dan langkah berikutnya.
- **Perubahan:** satu alur dari atas ke bawah: sapaan bernama dan kelinci di langit (dengan gelembung petunjuk yang bisa ditutup), lalu lembar putih berisi tujuan terbuka dengan jejak progres (label "x/y langkah"), petunjuk jalur bila belum dipilih, **satu-satunya permukaan berwarna penuh = "Langkah berikutnya"** dengan panah bulat, tautan "Semua langkah", lalu pintasan sebagai baris terbuka berikon. Keadaan tanpa tujuan: jalan kosong menuju bendera dan ajakan eksplorasi.
- **Halaman terdampak:** Arah Saya (kelas 12 dengan dan tanpa tujuan).
- **Bukti:** `banding/arah-saya-segar__*` dan `arah-saya-data__*` (seluler terang dan gelap, empat viewport lain); `bukti/jalan/09-*`; `rekaman/klip-arah.mp4`.
- **Status:** Siap UAT.
- **Risiko:** "terasa sebagai pendamping" adalah penilaian subjektif PO. Kalimat gelembung kelinci tidak diubah (teks lama).

### B11. Maskot belum menyatu
- **Masalah:** kelinci kedua muncul di panel penyelesaian; di halaman lain kelinci hanya hiasan di kepala.
- **Perubahan:** satu pendamping per halaman (kelinci di langit, bukan di panel), kakinya di balik lembar sehingga ia berdiri di tepi halaman, pose mengikuti konteks (membaca di Langkah Saya, mencari di Jalur Saya, kalender di Jejak Waktu), bereaksi hanya saat ada alasan (pose berganti, diketuk, semua langkah selesai), tidak pernah berulang. Tombol kelinci berakhir di atas lembar supaya cincin fokusnya utuh. Aset kelinci resmi tidak diubah.
- **Halaman terdampak:** Arah Saya, Langkah Saya, Jalur Saya, Jejak Waktu.
- **Bukti:** `banding/`; `bukti/artefak/` (cincin fokus kelinci lengkap di empat sisi); `rekaman/klip-arah.mp4` (gelembung kelinci ditutup dan dibuka lagi); `rekaman/klip-langkah.mp4`.
- **Status:** Siap UAT.
- **Risiko:** reaksi kelinci hanya diuji di browser.

---

## C. Arahan eksplisit PO

### C1. Seluruh elemen terasa terhubung dengan halaman
- **Masalah:** setiap kartu atau tombol punya pengalaman visualnya sendiri.
- **Perubahan:** halaman dirancang sebagai satu komposisi (standar bagian 1): permukaan dipakai bersama, bentuk umpan sama dengan bentuk yang terlihat, satu pola gerak, satu pendamping, satu garis waktu dan satu jejak progres yang dipakai berulang di Jejak Waktu dan Jalur Saya, bukan dua tampilan berbeda.
- **Halaman terdampak:** halaman prioritas (B1).
- **Bukti:** seluruh `banding/`.
- **Status:** Siap UAT, sebagian.
- **Risiko:** Akun dan Privasi, Pengaturan, Welcome, login, dan onboarding belum dikomposisi ulang (D4).

### C2. Pertahankan warna
- **Perubahan:** lihat A2: tidak ada nilai warna yang diganti.
- **Status:** Siap UAT. **Risiko:** satu turunan biru baru di dalam gambar wordmark (C3).

### C3. Wordmark transparan pada mode terang, tanpa kapsul
- **Masalah:** wordmark putih resmi tidak terbaca di atas langit terang (kontras 1,41:1 di app bar, 1,07:1 di halaman), itulah sumber temuan VIS03-02 dan alasan kapsul biru tua dipasang.
- **Perubahan:** kapsul dihapus di app bar, sidebar, splash, dan Welcome; token `badgeLogo` dihapus. Mode terang memakai **varian transparan turunan aset resmi** (`assets/lanjut-wordmark-terang.png`, `assets/logo/lanjut-wordmark-trimmed-terang.png`, dibuat ulang dengan `scripts/aset-wordmark-terang.py`) tanpa menggambar ulang apa pun: huruf dan benda putih menjadi biru malam `#2F5273`, "L" dituakan ke `#3E78AE`, garis dalam gelap menjadi biru pucat, bayangan jatuh dibuang; siluet sama dalam toleransi 1 persen. Mode gelap tetap aset putih resmi. Aset resmi tidak diubah atau dihapus.
- **Halaman terdampak:** app bar (semua halaman bertab), sidebar desktop, splash (`PembukaKelinci`), Welcome, Masuk, Daftar.
- **Bukti:** `bukti/wordmark/` (tabel kontras terukur dan tangkapan sebelum dan sesudah halaman publik dan splash). Kontras terukur (median huruf / persentil 10 huruf "L", teks besar >= 3:1): app bar 5,79 / 3,31; kepala beranda atas 6,78 / 3,88; kepala beranda bawah 7,17 / 4,10; halaman 7,59 / 4,34; putih 8,15 / 4,66. VIS03-02 tidak muncul kembali.
- **Status:** Siap UAT. Varian itu sendiri **[USULAN VARIAN, perlu persetujuan brand dan Product Owner]**; sampai ada keputusan, kapsul tidak dikembalikan.
- **Risiko:** dua tempat v1 lama (`components/layout/AppShell.tsx` baris 104 dan `components/screens/auth/AuthUI.tsx` baris 43) masih memakai aset putih resmi; tes menjaga v1 tidak diubah, jadi sengaja tidak disentuh. Keputusan sebelumnya (2 Des 2026, "opsi D untuk sementara", kapsul biru malam) digantikan oleh arahan 23 Des.

### C4. Perbanyak ikon dan grafis relevan
- **Masalah:** halaman banyak teks, sedikit penanda visual yang bermakna.
- **Perubahan:** ikon baru dari sistem Phosphor yang sudah ada (jejak kaki, bendera, piala) membentuk **jejak progres** (jalan setapak bersimpul menuju bendera, juga jalan kosong untuk keadaan kosong); **garis waktu berikon** per jenis peristiwa (centang, piala, bendera, ikon jalur, jeda, jejak kaki) dipakai bersama Jejak Waktu dan Jalur Saya; ikon jalur di pil Tulis Tujuan; ikon pintasan tanpa gelembung; objek jalur resmi (buku, laptop, toko) pada pita Jalur Saya. Tidak ada emoji, tidak ada aset pihak ketiga.
- **Halaman terdampak:** Arah Saya, Langkah Saya, Jalur Saya, Jejak Waktu, Tulis Tujuan.
- **Bukti:** `banding/`; tes yang mewajibkan setiap jenis peristiwa bersuara punya ikon khusus (`ux-refinement-02.test.js`).
- **Status:** Siap UAT.
- **Risiko:** visual baru hanya dipakai pada halaman prioritas.

---

## D. Butir turunan dari brief UX-02

### D1. Investigasi artefak tekan
- **Masalah:** temuan belum CLOSED.
- **Metode:** mouse, emulasi sentuh (CDP), tekan-tahan, pembatalan penunjuk (geser keluar lalu lepas), gerakan gulir, Tab, dan aktivasi papan ketik; setiap kontrol diukur pada empat keadaan (diam, hover, ditekan, setelah batal) dengan gambar dan perbedaan piksel, pada akun nyata dengan data (`bukti/artefak/`). Lapisan yang diperiksa: sentuh, `Pressable`, sorotan ketuk peramban, cincin fokus, `:focus-visible`, riak native, lapisan, induk, pemotongan, kontrol bersarang.
- **Hasil:** direproduksi dan diperbaiki: seleksi teks (persegi biru), lapisan tidak sebentuk, permukaan lebar mengecil, lapisan gelap di atas ubin belum terpilih, cincin fokus terpotong lembar atau tepi gulir (lima kontrol), jeda tersembunyi 50 ms. **Tidak direproduksi:** sorotan ketuk peramban dan hover menempel setelah sentuhan. **Bukan cacat:** umpan yang bertahan bila halaman tidak bisa digulir lagi (dia memudar saat dilepas, sama seperti sebelumnya). **Belum diverifikasi (native):** riak Android.
- **Status:** Siap UAT (web), dengan dua catatan "tidak direproduksi" dan satu "belum diverifikasi (native)" di atas.
- **Risiko:** lihat B5.

### D2. Gerak terkoordinasi dan bingkai terlepas
- **Perubahan:** lihat B6 sampai B9. Kinerja diukur per bingkai pada build pengembangan: tekan berulang, buka-tutup tiga lipatan (driver JS), centang, dan pindah tab (putaran dingin dan hangat).
- **Bukti:** `bukti/uji/hasil-kinerja.json`.
- **Status:** Siap UAT. Pindah tab tetap menampilkan satu bingkai panjang per perpindahan di build pengembangan (B7).
- **Risiko:** tidak ada pengukuran build produksi atau perangkat.

### D3. Tata kelola teks
- **Perubahan:** tidak ada kunci `TEKS_*` baru; teks kebijakan dan konten resmi tidak disentuh. Semua usulan perubahan kalimat dan hierarki tindakan dikumpulkan di `02-IMPLEMENTATION-REPORT.md` bagian 11.
- **Status:** Menunggu keputusan PO atas daftar bagian 11.

### D4. Cakupan halaman
| Halaman | Status |
|---|---|
| Arah Saya | Siap UAT (komposisi ulang) |
| Langkah Saya | Siap UAT (komposisi ulang) |
| Jalur Saya | Siap UAT (pita bersama, blok tujuan terbuka) |
| Tulis Tujuan | Siap UAT (pil jalur berikon; sisanya tidak diubah) |
| Jejak Waktu | Siap UAT (garis waktu terpadu) |
| Bilah tab, app bar, sidebar | Siap UAT |
| Jelajah, Detail Bidang | Dipertahankan (hanya perbaikan bersama) |
| Akun dan Privasi, Pengaturan | **Hanya** wordmark, umpan tekan, fokus; tata letak tidak diubah |
| Welcome, Masuk, Daftar, splash | **Hanya** wordmark tanpa kapsul; tata letak dan alur autentikasi tidak diubah |
| Jalur v1 (`NAVIGASI_V2=0`) | Tidak diubah gayanya; belum diuji di browser |
