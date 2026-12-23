# UX Refinement 02 "Seamless Companion": laporan implementasi

- Tanggal: 23 Desember 2026
- Pelaksana: Claude Code (Sonnet 5.5), peran Senior UI/UX Designer and Implementation Lead
- Cakupan: antarmuka v2 (`NAVIGASI_V2`) di web (`http://localhost:8081`) dengan backend dan database development terisolasi. **Perangkat native Android/iOS dan Expo Go belum diuji.**
- Status: **siap UAT Product Owner** dan verifikasi independen. Tidak ada yang saya nyatakan "diterima": itu keputusan PO setelah mencoba.
- Tidak ada commit, push, stash, reset, merge, atau deploy. Tidak ada perubahan backend, schema, kontrak API, autentikasi, Expo SDK, `eas.json`, feature flag permanen, atau konten draf. Tidak ada dependensi baru.

Dokumen pendamping: `SEAMLESS-COMPANION-STANDARD.md` (aturan), `UAT-FEEDBACK-TRACEABILITY.md` (butir umpan PO satu per satu), `BEFORE-AFTER.md` (gambar), `banding/`, `sebelum/`, `sesudah/`, `bukti/`, `rekaman/`, `harness/`.

---

## 1. Ringkasan

Hasil UAT UX-01: proporsi seluler, palet, visual hook, Jelajah, dan Detail Bidang diterima; komposisi masih monoton, terlalu banyak persegi dan kartu terisolasi, persegi tak diinginkan masih muncul saat ditekan, umpan tekan, transisi, buka-tutup, dan animasi penyelesaian belum nyaman, serta Arah Saya dan maskot belum terasa sebagai pendamping. Arahan eksplisit: elemen harus menyatu dengan halaman, warna dipertahankan, wordmark transparan tanpa kapsul di mode terang, dan lebih banyak ikon dan grafis yang bermakna.

Pekerjaan ini menjawabnya di lima lapis.

1. **Persegi saat ditekan: diinvestigasi ulang sampai akarnya, bukan diasumsikan beres.** Direproduksi dengan mouse, emulasi sentuh, tekan-tahan, pembatalan, gulir, Tab, dan papan ketik pada akun nyata. Empat akar ditemukan dan diperbaiki di satu komponen (`Sentuh`): **seleksi teks bawaan peramban** (persegi biru di sekitar teks setelah tekan-tahan), **lapisan umpan yang selebar kotak sentuh dan bukan bentuk yang terlihat** (lempeng abu-abu pada baris, kotak gelap di atas ubin yang belum terpilih), **permukaan selebar layar yang mengempis** sampai 9,7 pt, dan **jeda 50 ms tersembunyi** milik react-native-web yang membuat umpan mouse baru terlihat 86 sampai 94 ms setelah klik. Cincin fokus yang terpotong lembar dan tepi gulir ikut diperbaiki.
2. **Halaman dirancang sebagai satu komposisi.** Arah Saya menjadi satu alur terbuka dengan satu permukaan penuh (aksi utama); tiga pilihan jalur di Jalur Saya menjadi satu pita bersama; Jejak Waktu dan "Perjalananmu" memakai satu garis waktu berikon yang sama; progres menjadi jejak setapak bersimpul menuju bendera.
3. **Gerak terkoordinasi.** Perpindahan halaman hanya menggerakkan lembar isi (langit, app bar, dan bilah tab tetap); buka-tutup memakai satu pohon elemen tanpa kedipan; penyelesaian langkah menjadi satu rangkaian (kotak, cincin, simpul, garis, bendera, kelinci berpiala) dan percikan warna-warni serta panel berkelinci kedua dihapus.
4. **Maskot satu per halaman**, berdiri di tepi lembar, bereaksi hanya saat ada alasan.
5. **Wordmark transparan di mode terang, tanpa kapsul**, dengan kontras terukur (VIS03-02 tidak kembali) dan **varian** yang saya usulkan untuk persetujuan brand dan PO.

Yang **belum** dikomposisi ulang: Akun dan Privasi, Pengaturan, Welcome, Masuk, Daftar, dan onboarding. Halaman-halaman itu hanya mendapat wordmark baru, umpan tekan bentuk-setia, dan cincin fokus yang utuh. Jelajah dan Detail Bidang sengaja tidak didesain ulang (sudah diterima). Lihat bagian 9.

---

## 2. Masalah UX aktual

| Keluhan PO | Temuan di aplikasi (UX-01) | Penyebab |
|---|---|---|
| Persegi tak diinginkan saat ditekan | Tekan-tahan pada teks kontrol memunculkan blok seleksi biru yang tersisa setelah dibatalkan; hover baris memunculkan lempeng abu-abu sampai tepi; ubin jalur yang belum terpilih tertimpa kotak gelap bersudut padahal tidak berbentuk saat diam; tombol selebar layar menciut 9,7 pt | `Sentuh` menggambar lapisan selebar kotak sentuh; tidak ada `user-select: none`; skala tekan seragam untuk semua lebar |
| Umpan tekan kurang natural | Umpan mouse baru terlihat 86 sampai 94 ms setelah klik | react-native-web memakai 50 ms bila `delayPressIn` tidak diisi; `Sentuh` hanya mengisinya untuk layar sentuh |
| Komposisi monoton, banyak kartu | Arah Saya: panel gelap berisi tujuan dan langkah berikutnya, ditambah kartu pintasan berbingkai; Jalur Saya: tiga kartu ubin terpisah dan kartu tujuan berbingkai dengan dua tombol bergaris; Jejak Waktu: kepala bagian berlatar biru dan daftar bertitik | Pola "semua masuk kartu" dari UX-01 hanya mengganti kotak besar dengan kotak sedang |
| Teks menumpuk | Progres ditulis sebagai kalimat dan batang tipis; empat kontrol sama bobotnya di blok tujuan | Visual tidak membawa makna |
| Ikon, tombol, maskot belum harmonis | Sorotan tab berupa bulatan di tengah sel 71 x 76 pt (antara ikon dan label); bingkai ubin berubah lebar saat dipilih; cincin kelinci terpotong lembar; lengkung pita tidak sejajar ubin | Keputusan ukuran per komponen, tanpa audit optik bersama |
| Transisi halaman kurang nyaman | Seluruh layar ikut bergerak, termasuk langit, app bar, dan bilah tab | Animasi masuk dipasang di tingkat layar |
| Buka-tutup kurang halus | Kedipan pada akhir animasi | Pembungkus `Lipat` berganti jenis (`Animated.View` ke `View`), isi dipasang ulang |
| Animasi penyelesaian tidak cocok | Percikan enam titik warna-warni dan panel hijau dengan kelinci kedua | Gaya permainan di aplikasi pendamping yang tenang; tiga kejadian terpisah (centang, progres, panel) |
| Arah Saya bukan pendamping | Dua titik fokus bersaing; sapaan, maskot, dan progres tidak satu alur | Fitur disusun sebagai ringkasan, bukan perjalanan |
| Wordmark | Kapsul biru tua di mode terang | Aset putih resmi tidak terbaca di langit terang (1,41:1), kapsul dipasang sebagai penampung sementara (keputusan 2 Des, "opsi D") |

---

## 3. Investigasi artefak tekan

Temuan "persegi yang tidak diinginkan" **belum CLOSED di UX-01**. Saya tidak mengasumsikan perbaikan sebelumnya cukup. Metode (`harness/investigasi.js`, `analisis-diff.py`, `analisis-papan.py`): setiap kontrol interaktif pada Arah Saya, Langkah Saya, Jalur Saya, Jejak Waktu, Jelajah, dan Akun diukur dalam empat keadaan (diam, hover, ditekan, setelah dibatalkan) dengan gambar dan perbedaan piksel, pada akun nyata yang punya data (akun B), 390 x 844, dengan **mouse**, **emulasi sentuh (CDP)**, dan **papan ketik** (Tab dengan cincin fokus diperiksa di empat sisi). Pembatalan = tekan, geser keluar, lepas. Gerakan gulir diuji terpisah (`harness/gulir.js`). Kontrol di tepi layar (app bar, bilah tab, kontrol dekat lembar) diukur dalam putaran sendiri.

Analisis yang sama dijalankan pada kode UX-01 (SEBELUM) dan kode akhir (SESUDAH), dengan penganalisis yang sama, sehingga angkanya sebanding.

| Lapisan yang diperiksa | Hasil | Bukti |
|---|---|---|
| **Seleksi teks bawaan peramban** | **Penyebab utama persegi biru.** Tekan-tahan pada teks kontrol (mouse) menyeleksi teks; blok biru tersisa setelah dibatalkan. Tiga kontrol (Tunda / Hapus, "Persiapan seleksi PTN", Nama pengguna dan email). Diperbaiki: `user-select: none` pada akar kontrol. | `bukti/artefak/montase-banding/mouse__akun__03-profil-saya.jpg` (sebelum di atas, sesudah di bawah), analisis mouse (`bukti/artefak/mouse-sebelum.json` dan `mouse-sesudah.json`) |
| **Lapisan umpan tidak sebentuk dengan yang terlihat** | Baris di Akun, panel tujuan, dan baris pintasan menampilkan lempeng abu-abu (hover) dan lapisan selebar baris (tekan); ubin jalur yang belum terpilih tertimpa kotak gelap bersudut padahal saat diam tidak punya bentuk. Lima kontrol meninggalkan sisa umpan setelah batal. Diperbaiki: baris dan tautan meredupkan isinya (tanpa lapisan, tanpa skala); kartu memakai lapisan tonal; ubin belum terpilih menampilkan pratinjau permukaannya. | analisis mouse sebelum (C x 5) dan sesudah |
| **Permukaan lebar mengempis** | Tombol dan kartu selebar layar menciut 8,75 sampai 9,72 pt (empat kontrol: "Persiapan seleksi PTN", "Perjalananmu", "Lengkapi jalurmu", kartu bidang "Kuliner"). Diperbaiki: baris dan kartu tidak pernah berskala; tombol mengecil paling banyak 4 pt mendatar (`skalaTekanUntukLebar`). | analisis mouse dan sentuh (D x 4) |
| **Jeda tekan** | react-native-web memakai `DEFAULT_PRESS_DELAY_MS = 50` bila `delayPressIn` tidak diisi. Umpan mouse baru terlihat 86 sampai 94 ms sesudah klik, dan belum penuh pada 100 ms. Diperbaiki: prop selalu diisi (0 untuk mouse, 70 ms untuk layar sentuh). Sesudah: 27 sampai 37 ms. | `bukti/uji/hasil-latensi-sebelum.json` dan `hasil-latensi.json` |
| **Cincin fokus dan `:focus-visible`** | UX-01 sudah membatasi cincin pada papan ketik. Sisa: cincin terpotong pada lima kontrol (kaki kelinci di balik lembar, zona "Tujuan" dan "Langkah berikutnya" di panel lama, "Jelajah", "Persiapan seleksi PTN" di tepi gulir). Diperbaiki: tombol kelinci berakhir di atas lembar, kontrol yang difokus diangkat satu lapis (`zIndex`), `scroll-padding` pada gulir utama. Cincin tidak dihapus. | `bukti/artefak/*papan*.json` |
| Sorotan ketuk peramban (tap highlight) | **Tidak direproduksi.** Sudah transparan; tidak ada kotak pada emulasi sentuh. | analisis sentuh sesudah |
| Hover menempel setelah sentuhan | **Tidak direproduksi.** | analisis sentuh |
| Riak native (Android) | **Belum diverifikasi (native).** Kode tidak memakai riak; perilaku perangkat nyata tidak diuji. | Kode |
| Overlay, induk, pemotongan, kontrol bersarang | Tidak ada overlay selain lapisan umpan; pemotongan hanya pada cincin (di atas); tidak ada sentuh di dalam sentuh. | Kode, DOM (`harness/dom-cincin.js`) |
| Gulir | Umpan membatalkan diri begitu halaman benar-benar bergulir. Bila halaman tidak dapat bergulir lagi (sudah di ujung), umpan bertahan sampai dilepas, lalu pulih: sama dengan sebelumnya, **bukan cacat**. | `bukti/artefak/gulir-sebelum.json`, `gulir-sesudah.json` |

**Hasil terukur** (akun B, 390 x 844, backend nyata, penganalisis yang sama):

| Pengujian | Sebelum (UX-01) | Sesudah |
|---|---|---|
| Mouse: kontrol dengan temuan | 11 dari 27 (sisa umpan setelah batal 5, teks terseleksi 3, permukaan lebar mengempis 4; beberapa kontrol kena lebih dari satu) | 0 dari 26 |
| Sentuh (emulasi): kontrol dengan temuan | 4 (semuanya permukaan lebar mengempis) | 0 |
| Papan ketik: cincin terpotong | 5 dari 27 kontrol | 0 dari 26 (26 cincin terhitung); kontrol tepi layar 0 dari 44 |
| Kontrol tepi layar (app bar, bilah tab, dan kontrol dekat tepi): temuan mouse dan sentuh | tidak diukur terpisah | 0 dari 44 pada keduanya (6 halaman) |
| Latensi umpan mouse pertama | 86 sampai 94 ms (tiga kontrol) | 27 sampai 37 ms (empat kontrol), penuh pada sekitar 100 ms |

Catatan jujur: bulatan halo ikon (cakram 40 pt, tiga kontrol) dan dua ubin jalur belum terpilih (pratinjau permukaan) dilaporkan penganalisis sebagai kategori informasi, bukan temuan: bentuknya memang bulat dan pratinjau itu dirancang.

Setelah perbaikan pertama saya menemukan tiga sisa (ubin belum terpilih, tombol selebar layar masih 9,72 pt, cincin kelinci dan tepi gulir) dan memperbaikinya sebelum angka di atas diambil. Angka di atas berasal dari putaran **terakhir**, dijalankan ulang sesudah perubahan produk yang terakhir (`delayPressIn` di `Sentuh`); putaran-putaran sebelumnya disimpan di `bukti/artefak/antara/` (hanya analisis) agar jejaknya terlihat.

---

## 4. Keputusan desain

**Rancang halaman, bukan kartunya.** Setiap halaman mendapat pola menurut fungsinya (standar bagian 1.1), bukan satu pola untuk semua. Kartu hanya untuk mengelompokkan, menandai keadaan, dan memisahkan konteks.

**Satu permukaan penuh per halaman.** Di Arah Saya satu-satunya permukaan berwarna penuh adalah aksi utama. Tujuan dan progresnya terbuka di halaman, jadi pandangan jatuh pada satu tempat.

**Umpan mengikuti bentuk yang terlihat.** Baris tanpa permukaan tidak punya apa-apa untuk diwarnai, jadi isinya meredup. Kartu mendapat lapisan tonal. Hanya tombol yang berskala, dan susutnya dibatasi. Tidak ada kotak sentuh yang tampak.

**Satu pendamping per halaman.** Kelinci di langit; tidak ada kelinci kedua di panel. Ia bereaksi hanya saat ada alasan.

**Visual memikul makna, teks tetap menyertai.** Jejak progres dan garis waktu berikon menggantikan batang tipis dan kalimat penanda; angka dan kalimat tetap ada sebagai label teks (pembaca layar dan kejelasan).

**Gerak mengikuti perubahan keadaan halaman.** Hanya lembar isi yang berpindah; navigasi tetap. Satu rangkaian untuk penyelesaian. Tidak ada gerak berulang. Hormati "Kurangi gerakan".

**Warna dipertahankan.** Tidak ada nilai token yang diganti; token `badgeLogo` (kapsul) dihapus.

**Wordmark: varian transparan turunan aset resmi.** Aset putih resmi tidak dapat mencapai kontras yang memadai di atas langit terang (1,41:1 di app bar), jadi sesuai brief saya mendokumentasikannya dan mengusulkan varian turunan, tanpa diam-diam mengembalikan kapsul. Rinci di standar bagian 5.

---

## 5. Perubahan per halaman

### Arah Saya (`ArahSayaV2.tsx`, `ArahSayaUI.tsx`, `JejakProgres.tsx`)
- `PanelFokus` (panel gelap berisi tujuan dan langkah berikutnya) diganti `BlokTujuan` terbuka: judul, meta, dan jejak progres langsung di halaman, satu daerah sentuh yang meredup saat ditekan.
- Satu-satunya permukaan berwarna penuh: kartu **"Langkah berikutnya"** dengan panah bulat. Tautan "Semua langkah" di bawahnya.
- Jejak progres (`BilahProgres bentuk="jejak"`): jalan setapak dari titik awal ke bendera, satu simpul per langkah (selesai = centang, berikutnya = jejak kaki kelinci, sisanya cincin kosong), label "x/y langkah". Tanpa langkah: jalan kosong menuju bendera.
- Pintasan: `DaftarPintas` berupa baris terbuka berpemisah tipis dengan ikon 24 pt tanpa gelembung (kartu berbingkai dihapus).
- Maskot: kelinci di langit dengan gelembung petunjuk yang bisa ditutup; kaki di balik lembar; tombol berakhir di atas lembar (cincin fokus utuh).
- Keadaan tanpa tujuan: terbuka tanpa kartu, jalan kosong dan ajakan eksplorasi.
- Kedatangan: hanya bagian yang datang belakangan (data) memudar masuk; bagian yang terpasang bersama perpindahan halaman ikut masuk bersama lembarnya.

### Langkah Saya (`LangkahSayaV2.tsx`)
- Progres terbuka: angka "x dari y selesai" (+ lencana "Selesai" bila semua), **jejak setapak** menggantikan batang tipis, satu kalimat.
- Daftar terbuka: baris dipisah garis tipis, tanpa kotak pembungkus. "⋯" (UX-01) tetap dengan `Lipat` tanpa kedipan.
- Rangkaian penyelesaian satu kejadian (bagian 6). Panel hijau dan kelinci kedua dihapus; kelinci di langit memegang piala dan melompat sekali bila semua selesai.
- Keadaan kosong terbuka (ilustrasi, teks, jalan kosong); tidak lagi mengulang tombol utama "Tambah langkah" yang identik dengan yang sudah ada di atas (usulan hierarki, bagian 11).

### Jalur Saya (`JalurSayaV2.tsx`)
- Tiga kartu ubin menjadi **satu pita bersama** (radius pita 28 sejajar ubin 24); setiap ubin memakai benda pendidikan resmi, tinggi tetap 204 pt di semua keadaan, bingkai berlebar tetap (memilih tidak menggeser isi). Kesetaraan Melanjutkan, Bekerja, Wirausaha dipertahankan (satu komponen, satu gaya). Ubin belum terpilih menampilkan pratinjau permukaan saat ditekan atau di-hover.
- Kartu tujuan berbingkai menjadi **blok terbuka**: judul dengan status dan "⋯" di baris yang sama (aksi menu membuka tepat di bawahnya), meta, jejak progres, lalu satu tombol bergaris ("Langkah") dan tautan teks ("Ubah", "Pilih jalur ini").
- "Perjalananmu" memakai garis waktu yang sama dengan Jejak Waktu.

### Tulis Tujuan (`JalurSayaV2.tsx`, bagian formulir)
- Pil jalur berikon (sama dengan ikon ubin Jalur Saya); lebar pil dan bingkai tetap saat berganti pilihan sehingga pil lain tidak berpindah baris; centang menjadi penanda non-warna.
- Baris prioritas tanpa bingkai. Bagian lain tidak diubah.

### Jejak Waktu (`JejakWaktuV2.tsx`, `GarisWaktuV2.tsx`, `lib/riwayatPerjalanan.ts`)
- "Perkembangan terbaru" menjadi **garis waktu** terpadu: satu rel, satu simpul berikon per peristiwa (centang, piala, bendera, ikon jalur, jeda, jejak kaki), tanggal kecil di atas kalimat. Rel memakai warna pemisah halus. Simpul dan rel disembunyikan dari pembaca layar (maknanya ada di kalimat).
- Butir jadwal menjadi baris terbuka dengan satu garis tipis; "Segera" menjadi teks aksen biasa (bukan lencana berbingkai). Kepala bagian berlatar biru menjadi baris biasa.
- Data dan kalimat tidak berubah; hanya jenis peristiwa (`jenis`) ikut dikembalikan untuk memilih ikon.

### Bilah tab, app bar, sidebar, shell (`TabBarV2.tsx`, `AppBarV2.tsx`, `SidebarV2.tsx`, `AppShellV2.tsx`, `MasukHalaman.tsx`, `HalamanLangit.tsx`)
- Tab: kapsul lembut di belakang ikon sebagai satu-satunya tempat umpan (sorotan di sel 71 x 76 pt dihapus); ikon mengecil 0,9 saat ditekan.
- Wordmark tanpa kapsul, 120 x 40 pt di app bar.
- Perpindahan halaman: `MasukHalaman` menggerakkan hanya lembar isi; langit, app bar, dan bilah tab tetap.
- `HalamanLangit`: kelinci tetap saat halaman dibuka dan hanya melompat saat pose berganti.
- Gulir utama memakai `scroll-padding` supaya gulir fokus papan ketik menyisakan ruang bagi cincin.

### Welcome, Masuk, Daftar, splash
- Hanya wordmark transparan di mode terang (`LangitMasukV2.tsx`, `PembukaKelinci.tsx`). Tata letak dan alur autentikasi tidak diubah.

### Primitif (`components/v2/`)
Lihat bagian 8.

---

## 6. Perubahan interaksi dan gerak

| Interaksi | Sebelum (UX-01) | Sesudah (UX-02) |
|---|---|---|
| Tekan baris, tautan, blok tujuan | Lapisan selebar baris, lempeng abu-abu saat hover | Isi meredup (0,86 hover, 0,6 ditekan); tanpa lapisan, tanpa skala |
| Tekan kartu (aksi utama, kartu bidang) | Lapisan dan skala | Lapisan tonal selebar permukaan terlihat; tanpa skala |
| Tekan tombol | Skala 0,97 seragam | Lapisan dan skala `max(0,97; 1 - 4/lebar)`: tombol selebar layar bergeser sekitar 2 pt per tepi |
| Tekan ikon | Cakram 40 dan skala 0,9 | Sama (dipertahankan) |
| Tekan tab | Cakram di sel 71 x 76 pt | Kapsul di belakang ikon dan ikon 0,9 |
| Tekan ubin jalur belum terpilih | Kotak gelap bersudut | Pratinjau permukaan yang akan ia jadi |
| Tekan-tahan pada teks kontrol | Blok seleksi biru | Tidak ada (`user-select: none`) |
| Awal umpan mouse | 86 sampai 94 ms | 27 sampai 37 ms |
| Pindah halaman | Seluruh layar bergerak | Hanya lembar isi: naik 6 pt, memudar, 200 ms, mulai setelah dua bingkai sehat |
| Buka-tutup | Kedipan di akhir animasi | Satu pohon elemen; tinggi 200 ms; isi tertutup tidak di DOM; panah berputar |
| Menyelesaikan langkah | Percikan enam titik dan panel kelinci kedua | Kotak terisi (200 ms), satu cincin memancar (420 ms), simpul dan garis terisi, bendera hijau dan lencana bila semua selesai, kelinci berpiala melompat sekali |
| Cincin fokus papan ketik | Terpotong pada lima kontrol | Utuh pada seluruh 45 kontrol yang diukur |
| "Kurangi gerakan" | Skala dan tinggi mati | Skala, tinggi, transisi halaman, percikan, dan lompatan kelinci mati; umpan tetap lewat peredupan dan lapisan seketika |

Detail kinerja dan perbandingan gerak normal lawan "Kurangi gerakan" ada di bagian 10.

---

## 7. Pengurangan kepadatan

| Halaman | Perubahan |
|---|---|
| Arah Saya (dengan tujuan) | permukaan berwarna atau berbingkai pada layar pertama: dua (panel gelap, kartu pintasan) menjadi satu (aksi utama); pintasan dari kartu berbingkai menjadi baris terbuka |
| Jalur Saya, pilihan jalur | tiga kartu ubin berbingkai menjadi satu pita bersama |
| Jalur Saya, blok tujuan | kartu berbingkai dengan dua tombol bergaris menjadi blok terbuka dengan satu tombol bergaris, dua tautan, dan "⋯" di baris judul |
| Jejak Waktu | daftar bertitik di bawah kepala berlatar menjadi garis waktu; "Segera" bukan lagi lencana berbingkai |
| Langkah Saya | batang tipis dan kalimat menjadi jejak setapak dengan label; panel hijau penyelesaian dan kelinci kedua dihapus; keadaan kosong tidak mengulang tombol utama |
| Semua halaman | dua tampilan riwayat (Jejak Waktu dan Perjalananmu) menjadi satu komponen |

Proporsi seluler tidak dikecilkan (ukuran hero, maskot, dan target sentuh sama dengan UX-01). Wordmark app bar justru sedikit diperbesar karena tidak lagi di dalam kapsul.

---

## 8. Komponen yang dipakai ulang

| Komponen | Berkas | Tugas |
|---|---|---|
| `Sentuh` (diperluas: `lapisan="permukaan"`, susut tombol dibatasi, `user-select: none`, `delayPressIn` selalu diisi, cincin diangkat) | `components/v2/Sentuh.tsx` | umpan tekan bentuk-setia, hover, fokus seragam |
| `watakTekan`, `skalaTekanUntukLebar`, `jedaUmpanTekan` | `lib/umpanSentuh.ts` | logika murni, teruji unit |
| `JejakProgres` (baru) | `components/screens/v2/JejakProgres.tsx` | jalan setapak bersimpul menuju bendera, dipakai Arah Saya, Langkah Saya, Jalur Saya |
| `GarisWaktuV2` (baru), `ragamPeristiwa` (baru) | `components/screens/v2/GarisWaktuV2.tsx`, `lib/riwayatPerjalanan.ts` | garis waktu berikon, dipakai Jejak Waktu dan Perjalananmu |
| `MasukHalaman`, `useTransisiHalaman` (baru) | `components/screens/v2/MasukHalaman.tsx` | hanya lembar isi yang masuk saat rute berganti |
| `Lipat` (satu pohon elemen), `Percik` (satu cincin) | `components/v2/` | buka-tutup tanpa kedipan; denyut penyelesaian |
| Ikon `jejak`, `bendera`, `piala` | `components/v2/IkonV2.tsx` | dari Phosphor yang sudah ada |
| `wordmarkUntukMode`, `WORDMARK` | `components/v2/aset.ts` | varian terang transparan dan aset gelap resmi |
| Skrip varian | `scripts/aset-wordmark-terang.py` | membuat ulang varian dari aset resmi |
| Token `gerak.tekan.lapisanPermukaanTekan`, `lapisanPermukaanHover`, `susutMaks` | `theme/v2/token.ts` | nilai umpan tambahan |

Berkas yang berubah (40 diubah atau dibuat, satu dihapus, semuanya belum di-commit): `components/layout/PembukaKelinci.tsx`; `components/screens/v2/`: `AppBarV2`, `AppShellV2`, `ArahSayaUI`, `ArahSayaV2`, `GarisWaktuV2` (baru), `HalamanLangit`, `JalurSayaV2`, `JejakProgres` (baru), `JejakWaktuV2`, `LangitMasukV2`, `LangkahSayaV2`, `MasukHalaman` (baru), `SidebarV2`, `TabBarV2`; `components/v2/`: `BarisDaftar`, `IkonV2`, `Lipat`, `Percik`, `Sentuh`, `Tombol`, `aset.ts`, `index.ts`; `hooks/useJejakWaktuV2.ts`; `lib/riwayatPerjalanan.ts` (baru), `lib/umpanSentuh.ts`; `scripts/aset-wordmark-terang.py` (baru); `theme/v2/token.ts`, `theme/v2/warna.ts`; aset `assets/lanjut-wordmark-terang.png`, `assets/logo/lanjut-wordmark-trimmed-terang.png` (baru); tes: `mode-gelap-v2`, `navigasi-v2`, `pembuka-kelinci`, `redesign-02-kelompok1`, `redesign-03b`, `responsif-web-045`, `restore-v1-arah-saya`, `ux-refinement-01`, `ux-refinement-02` (baru). Dihapus: `components/v2/KelinciReaksi.tsx` (panel kelinci berpiala kedua dari UX-01).

---

## 9. Halaman selesai dan pekerjaan tersisa

| Halaman | Status | Catatan |
|---|---|---|
| Arah Saya | Siap UAT | komposisi ulang penuh |
| Langkah Saya | Siap UAT | komposisi ulang dan rangkaian penyelesaian |
| Jalur Saya | Siap UAT | pita bersama, blok tujuan terbuka, garis waktu |
| Tulis Tujuan | Siap UAT, sebagian | pil berikon dan baris prioritas; sisa formulir tidak diubah |
| Jejak Waktu | Siap UAT | garis waktu terpadu |
| Bilah tab, app bar, sidebar | Siap UAT | kapsul tab, wordmark, perpindahan halaman |
| Jelajah, Detail Bidang | Dipertahankan | diterima PO; hanya perbaikan bersama |
| Akun dan Privasi, Pengaturan | **Belum dikomposisi ulang** | wordmark, umpan tekan, fokus saja |
| Welcome, Masuk, Daftar, splash | **Belum dikomposisi ulang** | hanya wordmark tanpa kapsul |
| Onboarding | **Belum dikomposisi ulang** | tidak disentuh |
| Jalur v1 (`NAVIGASI_V2=0`) | Tidak diubah gayanya | belum diuji di browser |

Keputusan sengaja: brief meminta prioritas Arah Saya, Langkah Saya, Jalur Saya, dan komponen bersama bila seluruh cakupan tidak bisa dikerjakan dengan kualitas baik. Saya memilih menyelesaikan itu bersama Jejak Waktu dan Tulis Tujuan sampai verifikasi lengkap daripada menyebar tipis ke Akun, Pengaturan, dan onboarding.

Pekerjaan tersisa yang saya sarankan (UX Refinement 03): komposisi ulang Akun dan Privasi, Pengaturan, Welcome, Masuk, Daftar, dan onboarding dengan pola yang sama; pembersihan 16 tempat `<Sentuh gaya>` yang masih menukar warna latar saat ditekan atau di-hover (Akun dan Privasi 3, Hapus Akun 2, Jelajah 3, pil isian jadwal di Langkah Saya 3, Pengantar 1, Pilih Mode Tampilan 1, Tampilan Akun 1, Pemilih Tanggal 2; pada kontrol tanpa sudut sudah dinetralkan oleh `Sentuh`, pada pil dan kontrol bersudut pergantiannya sebentuk); penghapusan hook `useUmpanTekan` lama yang tidak dipakai; keputusan brand atas varian wordmark lalu pengganti aset putih di dua tempat v1.

⟦ISI:BAGIAN10⟧

---

## 11. Teks dan hierarki yang butuh persetujuan Product Owner

Tidak ada kunci `TEKS_*` baru, dan teks kebijakan serta konten resmi tidak saya sentuh. Daftar ini mencatat keputusan teks atau hierarki yang **belum disetujui** dan saya minta ditinjau. Kolom "Keadaan sekarang" menjelaskan apa yang tampil di aplikasi; usulan kalimat hanya usulan.

| # | Item | Keadaan sekarang | Yang diminta |
|---|---|---|---|
| 1 | Catatan di form tujuan | `lib/jelajahBidang.ts` (`saranJalurAkhiran`): "Kalau mau, pilih jalur itu di bawah." Sejak 05D.2 jalur terisi otomatis dari Jelajah, jadi kalimat itu tidak lagi kontekstual. **Tidak diubah.** | Setujui kalimat pengganti. Usulan: "Jalurnya sudah terisi; ubah bila perlu." |
| 2 | Kalimat penyelesaian langkah di Jejak Waktu | `lib/jalurTujuan.ts`: `Menyelesaikan langkah "<judul>" untuk tujuan "<tujuan>"`. Teks DRAF dari 05D.2. **Tidak diubah**; garis waktu menampilkannya apa adanya. Judul 128 karakter terbukti tidak meluap (perjalanan L14). | Setujui, atau berikan kalimat final. |
| 3 | Label kartu bidang | Kata "Bidang" dan teks tombol "Lihat bidang ini" tidak tampil di Jelajah (kartu itu sendiri adalah kontrolnya). Keduanya tetap dibacakan pembaca layar. Dari UX-01, dipertahankan. | Setujui bahwa label visual itu tidak perlu. |
| 4 | Hierarki tindakan di keadaan kosong | Jejak Waktu "Belum ada target waktu": satu tombol bergaris "Langkah Saya". Langkah Saya kosong: tidak mengulang tombol utama yang identik dengan "Tambah langkah" di kepala halaman. | Setujui bahwa tombol di kepala halaman adalah satu-satunya ajakan utama. |
| 5 | Blok tujuan di Jalur Saya | "Ubah" dan "Pilih jalur ini" berupa tautan teks; "Langkah" satu-satunya tombol bergaris; "⋯" di baris judul dan membuka menu tepat di bawahnya. Label dan teks tidak berubah, hanya bobot visualnya. | Setujui hierarki aksi ini. |
| 6 | Peristiwa tanpa kalimat | Jejak Waktu dan "Perjalananmu" tidak menampilkan baris untuk peristiwa yang kalimatnya kosong (jenis tidak dikenal), dan Jejak Waktu menampilkan lima peristiwa terbaru. | Konfirmasi perilaku ini. |
| 7 | "Perkembangan terbaru" terbuka bawaan | Terbuka sejak halaman dimuat (jejak nyata siswa, paling banyak lima baris pendek); tetap bisa dilipat. | Setujui bawaan terbuka. |
| 8 | "Segera" di Jejak Waktu | Dari lencana berbingkai menjadi teks aksen tebal. Kata dan artinya sama. | Setujui. |
| 9 | Nama aksesibel | Nama kontrol disusun dari teks yang sudah ada (mis. `Tunda / Hapus: <judul>`, `Tujuan: <judul>. <meta>`). | Setujui pola penamaan. |
| 10 | **Varian wordmark** | `assets/lanjut-wordmark-terang.png` dan `assets/logo/lanjut-wordmark-trimmed-terang.png`, turunan warna dari aset resmi (bentuk, topi, dan kelinci tidak digambar ulang). **[USULAN VARIAN, perlu persetujuan brand dan Product Owner]**. Sampai ada keputusan, kapsul tidak dikembalikan. | Keputusan brand: setujui varian, atau sediakan aset terang resmi. |

---

## 12. Risiko dan pekerjaan tersisa

| Risiko | Penjelasan | Saran |
|---|---|---|
| Jalur v1 pilot (`NAVIGASI_V2=0`) tidak diuji di browser | Perubahan `Sentuh` tidak memengaruhi v1 yang tidak memakainya; dua tempat v1 masih memakai wordmark putih resmi (`components/layout/AppShell.tsx`, `components/screens/auth/AuthUI.tsx`). Dijaga tes statis dan `tsc`, bukan browser. | Uji v1 di build pilot sebelum rilis. |
| Perangkat native, Expo Go, riak Android | Tidak diuji. Semua bukti dari Chromium (web, emulasi sentuh). Perilaku nyata tekan-tahan di Android dan iOS tidak dibuktikan. | UAT di perangkat. |
| Skala huruf OS | Saya mengalikan ukuran huruf 1,3 lewat DOM (react-native-web tidak membaca `fontScale` OS). Itu bukan uji `fontScale` sistem sesungguhnya. | Uji `fontScale` di perangkat. |
| Kinerja | Satu bingkai panjang setiap pindah tab di bundel **dev** (rute dipasang): terpanjang 100 ms pada uji kinerja akhir (lima perpindahan berturut-turut); 133 sampai 250 ms pada tiga perpindahan beruntun di uji transisi (Arah Saya ke Langkah Saya, Jejak Waktu, dan kembali); dan satu kali 500 ms pada perpindahan pertama ke Langkah Saya di uji "Kurangi gerakan", yang tidak terkait animasi karena lembar langsung penuh (pemasangan layar di bundel dev). Animasi tinggi berbasis JS driver mulus di mesin ini (tanpa bingkai di atas 33 ms), tetapi belum diukur di perangkat lemah. Bundel produksi belum diukur. | Ukur di perangkat dan bundel produksi. |
| `Percik` 420 ms | Lebih lama dari pedoman 120 sampai 300 ms. Sengaja: satu denyut halus yang tidak menunda tindakan. | Tinjau rasanya. |
| Jeda tekan sentuh 70 ms | Pilihan desain (membedakan ketuk dari gulir), belum diuji di perangkat. Mouse 0 ms. | Tinjau di perangkat. |
| Pola latar-berganti di layar sekunder | 16 tempat `<Sentuh gaya>` (daftar di bagian 9) masih menukar warna latar saat ditekan atau di-hover: Akun dan Privasi, Hapus Akun, Jelajah, pil isian jadwal di Langkah Saya, Pengantar, Pilih Mode Tampilan, Tampilan Akun, dan Pemilih Tanggal. Pada kontrol tanpa sudut `Sentuh` menetralkannya; pada pil dan kontrol bersudut pergantiannya sebentuk. Penyelidikan tidak menemukan persegi pada kontrol yang diukur, tetapi pola ini belum seragam dengan sisanya. Hitungan saya dari kode (regex atas `backgroundColor` yang bergantung `ditekan` atau `hover`); belum semuanya diuji di browser. | UX Refinement 03. |
| Geser konten 78 pt | Spanduk hijau "jalur terpilih" di Jalur Saya menggeser isi di bawahnya. Sudah ada sebelum UX-02. | Putuskan apakah spanduk perlu bergerak. |
| Kuota API | 300 permintaan per 15 menit per IP; satu muat halaman sekitar 9. Mudah terkena saat menguji berulang (halaman jatuh ke "Belum bisa memuat data"). | Jangan menjalankan banyak tab sekaligus. |
| Penilaian subjektif | Rasa percikan, pratinjau ubin, dan umpan tekan adalah penilaian PO; angka saya hanya membuktikan tidak ada persegi, kedipan, atau jeda yang terukur. | UAT. |

---

## 13. Cara mencoba

Buka **http://localhost:8081** dan muat ulang keras (Ctrl+Shift+R). Metro, API dev, dan MySQL dev saya biarkan menyala. Kredensial akun uji sintetis ada di berkas lokal di luar repositori (jalurnya saya berikan di pesan serah-terima, bukan di dokumen ini): akun **B** punya tujuan "Bekerja di dapur" dan dua langkah (satu selesai); akun **A** kosong (kelas 12); akun **C** punya tujuan tanpa jalur terpilih.

Kotak hitam kecil berikon petir di kiri bawah layar yang kadang muncul adalah **indikator Fast Refresh milik Expo** (mode dev, `.__expo_fast_refresh`), bukan bagian aplikasi. Ia muncul setiap Metro memuat ulang modul.

| Coba | Yang seharusnya terasa |
|---|---|
| **Arah Saya** (akun B) | Satu alur dari atas ke bawah: sapaan, kelinci dengan gelembung petunjuk (bisa ditutup, dibuka lagi dari kelinci), tujuan terbuka dengan jalan setapak menuju bendera, satu kartu penuh warna "Langkah berikutnya", lalu pintasan berupa baris terbuka |
| Tekan-tahan blok tujuan, baris "Jelajah", tautan, ikon, tab, lalu geser keluar sebelum melepas | Isi meredup atau lapisan lembut sebentuk; tidak ada persegi, blok biru, atau bingkai yang menempel; batal kembali pelan |
| Tekan kartu "Langkah berikutnya" | Lapisan tonal tanpa mengecil |
| Pindah antar tab | Langit, app bar, dan bilah tab diam; hanya lembar isi yang masuk |
| **Langkah Saya**: centang langkah, "⋯", selesaikan semua | Kotak terisi, satu cincin, simpul dan garis terisi, bendera hijau, lencana "Selesai", kelinci berpiala; "⋯" membuka dan menutup tanpa kedipan |
| **Jalur Saya** | Tiga jalur dalam satu pita; tekan-tahan ubin yang belum terpilih untuk melihat pratinjau permukaannya; blok tujuan terbuka dengan satu tombol bergaris; "Perjalananmu" memakai garis waktu yang sama dengan Jejak Waktu |
| **Jejak Waktu** | Garis waktu berikon dengan tanggal lokal; "Segera" bukan lagi lencana |
| **Tulis Tujuan** | Pil jalur berikon; memilih tidak menggeser pil lain |
| Tekan **Tab** pada papan ketik | Cincin fokus utuh di empat sisi, termasuk di sekitar kelinci dan tab; tidak muncul setelah klik mouse |
| Mode gelap dan "Kurangi gerakan" di OS | Tetap terbaca; gerak mati; umpan tekan tetap ada (peredupan dan lapisan seketika) |
| Wordmark | Biru transparan di mode terang (tanpa kapsul), putih di mode gelap; cek juga Welcome, Masuk, dan Daftar |

**Menghentikan server** setelah selesai: `Get-NetTCPConnection -LocalPort 4000,8081 -State Listen`, lalu `Stop-Process -Id <PID>`, kemudian `docker stop lanjut-dev-mysql-dev-1`. Jangan hapus volume Docker. Panduan lengkap menyalakan ulang: `docs/redesign-05/DEVELOPMENT-RUNBOOK.md`.

**Status:** siap UAT. Laporan ini tidak menyatakan UX diterima; itu keputusan Product Owner setelah mencoba.
