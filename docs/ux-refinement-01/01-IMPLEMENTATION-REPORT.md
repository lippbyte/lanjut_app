# UX Refinement 01 "From Static to Living": laporan implementasi

- Tanggal: 22 Desember 2026
- Pelaksana: Claude Code (Sonnet 5.5), peran UI/UX Design and Implementation Lead
- Cakupan: antarmuka v2 (`NAVIGASI_V2`) di web (`http://localhost:8081`) dengan backend dan database development terisolasi. **Perangkat native Android/iOS dan Expo Go belum diuji.**
- Status: siap penerimaan Product Owner dan verifikasi independen.
- Tidak ada commit, push, stash, reset, merge, atau deploy. Tidak ada perubahan backend, schema, kontrak API, validator, Expo SDK, `eas.json`, feature flag, atau konten resmi. Tidak ada dependensi baru.

Dokumen pendamping: `UX-INTERACTION-STANDARD.md` (aturan), `BEFORE-AFTER.md` (perbandingan gambar), `banding/`, `sebelum/`, `sesudah/`, `bukti/`, `rekaman/`, `harness/`.

---

## 1. Ringkasan

Hasil UAT Product Owner: fungsi berjalan dan identitas Living Companion diterima, tetapi aplikasi terasa seperti kumpulan kotak statis dari Figma. Pekerjaan ini menjawab itu di tiga lapis.

1. **Umpan sentuh hidup di seluruh aplikasi, dari satu tempat.** Dua akar masalah "kotak statis" ditemukan dan diperbaiki di `Sentuh`, satu-satunya komponen tekan di antarmuka v2: (a) cincin fokus yang menempel setelah ketukan, perpindahan warna seketika, dan sorotan persegi; (b) latar persegi pada kontrol tanpa sudut, misalnya baris di halaman Akun, yang menukar latar saat ditekan. Setiap tombol, kartu, baris, chip, tab, dan ikon ikut mendapat skala kecil, lapisan keadaan yang mengikuti sudut kontrol, dan cincin fokus yang hanya muncul untuk papan ketik.
2. **Komposisi ulang halaman inti.** Arah Saya, Jelajah, Detail Bidang, dan Langkah Saya (Phase B) disusun ulang menjadi lebih ringkas dan punya satu titik fokus. Jejak Waktu, kartu tujuan di Jalur Saya, bilah tab, dan app bar ikut disusun ulang (Phase C, sebagian).
3. **Gerak ringan yang punya tugas.** Tekan, buka-tutup, centang langkah, selesai, dan reaksi maskot. Semuanya 90 sampai 300 ms (satu pengecualian terdokumentasi 420 ms), berjalan di thread native bila bisa, dan menghormati "Kurangi gerakan".

Angka yang diukur di browser (lebar 390):

| Ukuran | Sebelum | Sesudah |
|---|---|---|
| Kartu bidang di Jelajah | 348 pt | 230 pt (turun 34 persen) |
| Langit hero Arah Saya | 298 pt | 281 pt |
| Tindakan utama Arah Saya (y, layar 844) | sekitar 710, sebagian tertutup bilah tab | sekitar 465, di atas lipatan |
| Tiga jalur di Detail Bidang | tiga kartu, sekitar 321 pt | satu permukaan berkelompok, sekitar 292 pt |

Yang **belum** dikerjakan (Phase C): komposisi ulang Tulis Tujuan, Akun dan Privasi, layar masuk, Welcome, dan onboarding, serta ubin tiga jalur di Jalur Saya. Halaman-halaman itu sudah mendapat umpan sentuh baru karena dibangun di atas `Sentuh`, tetapi tata letaknya tidak diubah. Lihat bagian 9.

---

## 2. Masalah UX aktual

| Keluhan Product Owner | Temuan di aplikasi | Penyebab |
|---|---|---|
| Komponen terasa seperti persegi statis saat ditekan | Muncul bingkai garis 2 pt berjarak 2 pt saat kontrol diketuk; bingkai **tetap menempel** setelah penekanan dibatalkan. Latar berpindah seketika, sorotan baris persegi sampai tepi. | `Sentuh` menyalakan cincin fokus pada setiap `onFocus`, termasuk fokus karena klik; semua kontrol punya `transition: all 0s`; tiap layar menulis gaya tekan sendiri. |
| Ukuran elemen di seluler terlalu besar | Kartu bidang di Jelajah 348 pt; maskot hero 156 pt; tindakan utama Arah Saya di bawah lipatan. | Komposisi desktop yang diperkecil, bukan dirancang untuk 360 sampai 430 pt. |
| Terlalu banyak teks menumpuk | Tunda dan Hapus di setiap langkah; enam tombol teks di kartu tujuan Jalur Saya; paragraf di kartu "Masih eksplorasi"; label "Bidang" dan "Lihat bidang ini" di setiap kartu bidang. | Semua aksi dan penjelasan ditampilkan sekaligus, tanpa pengungkapan bertahap. |
| Visual hook kurang kuat | Arah Saya punya dua kartu setara (tujuan dan langkah berikutnya) ditambah tiga ubin pintasan; tidak ada satu benda yang menarik mata. | Tidak ada titik fokus; semua permukaan sama bobotnya. |
| Layout perlu lebih kreatif, rapi, natural | Kartu di dalam kartu; daftar setara dipecah menjadi kartu terpisah (tiga jalur, tiga pintasan); halaman kosong berbingkai. | Kebiasaan "semua masuk kartu". |
| Perlu animasi ringan dan microinteraction | Hanya transisi halaman dan kemunculan bertahap di Arah Saya. Tekan, buka-tutup, centang, dan selesai berpindah seketika. | Tidak ada pola gerak bersama. |

---

## 3. Investigasi artefak tekan

Dugaan yang diperiksa di `components/v2/Sentuh.tsx` dan di browser (Playwright, lebar 390, empat keadaan per kontrol: diam, hover, ditekan, sesudah penekanan dibatalkan; nilai CSS terhitung disimpan di `bukti/artefak-*.json`, gambar di `bukti/`).

| Dugaan | Hasil | Bukti |
|---|---|---|
| Gaya `Pressable` | Penyebab sebagian. Skala dan perubahan warna berpindah seketika (`transition: all 0s`) dan tiap layar menulis versinya sendiri. | JSON sebelum |
| Browser tap highlight | Bukan penyebab. `-webkit-tap-highlight-color` sudah transparan. | JSON sebelum |
| Android ripple | Bukan penyebab. Tidak ada riak. | Kode |
| Focus outline | **Penyebab utama.** Outline `solid 2px` berjarak 2 px muncul untuk ketukan dan klik, dan nilainya masih `solid 2px` setelah penekanan dibatalkan. Terbaca sebagai kotak seleksi Figma. | `bukti/sebelum-artefak-*-3-tekan.png` dan `-4-sesudah-batal.png` |
| Overlay | Tidak ditemukan. Bingkai yang terlihat adalah outline pada kontrol itu sendiri, bukan lapisan lain di atasnya. | Gambar sebelum |
| Hover | Latar berganti seketika; sorotan baris persegi sampai tepi. | JSON sebelum |
| Latar persegi pada kontrol tanpa sudut (ditemukan sesudah perbaikan pertama) | **Penyebab kedua.** Baris di halaman Akun (Profil Saya, Buka Daftar Periksa, Keluar, dan sejenisnya) tidak punya radius. Gaya layarnya masih menukar latar menjadi `permukaanLembut` saat ditekan atau di-hover, jadi di bawah lapisan keadaan yang membulat tampak persegi berlatar biru muda bersudut tajam, dan baris selebar layar ikut menciut ke 0,975. Itulah "persegi Figma" yang tersisa. | `bukti/perbaikan-pertama-artefak-seluler-baris-daftar-akun-*` (latar `rgb(228, 243, 247)` dan skala 0,975 saat ditekan); `BEFORE-AFTER.md` memuat tiga keadaan baris "Keluar": kode lama, perbaikan pertama, sekarang |
| Clipping | Tidak teramati pada kontrol yang diperiksa (kartu langkah berikutnya, tab, baris pintasan). | Gambar |
| Target sentuh bersarang | Panel tujuan di Arah Saya sekarang berupa dua wilayah sentuh bersaudara, bukan sentuh di dalam sentuh. | Kode, `ux-refinement-01.test.js` |
| Layout shift | Tidak diukur pada SEBELUM (kode lama tidak dapat dipulihkan). Setelah perbaikan CLS terburuk 0,0125 (batas baik 0,1). Lihat bagian 10. | `hasil-*.json` |

Perbaikan (rinci di `UX-INTERACTION-STANDARD.md` bagian 2):

- Cincin fokus ditentukan `fokusTerlihat()` di `lib/umpanSentuh.ts`: di web hanya `:focus-visible` (papan ketik) yang menampilkan cincin; di native selalu tampil; bila peramban tidak mengenal `:focus-visible`, cincin tampil. Cincin tidak dihapus, sehingga akses papan ketik dan aksesibilitas tetap utuh.
- Umpan tekan satu pintu: skala kecil (`transform`) dan lapisan keadaan (`opacity`) yang mengikuti sudut kontrol, nilainya di `gerak.tekan` (90 ms masuk, 220 ms keluar).
- Transisi CSS 120 ms pada warna latar dan garis di web.
- **Aturan kontrol tanpa sudut** (perbaikan penyebab kedua, di `Sentuh` dan `tanpaSudut()`): kontrol yang di keadaan diamnya tidak punya sudut sama sekali dianggap baris bila `tekan` tidak diberikan (tidak mengecil), dan latar diamnya dipertahankan saat ditekan atau di-hover, sehingga umpan hanya dari lapisan keadaan yang membulat. Kontrol bersudut tidak terpengaruh (pergantian latarnya sebentuk dengan kontrolnya). Sisa pola `(ditekan || hover) && { backgroundColor }` di sekitar 40 tempat tidak perlu ditulis ulang; yang berbahaya (tanpa sudut) sekarang dinetralkan di satu tempat. Baris Akun juga diberi `tekan="baris"` secara eksplisit dan gayanya dibersihkan.

---

## 4. Keputusan desain

**Bentuk mengikuti fungsi (4.1).** Kartu hanya untuk benda yang dikenai tindakan: tujuan, langkah utama, formulir. Daftar yang setara menjadi satu permukaan berkelompok bergaris tipis (pintasan Arah Saya, tiga jalur di Detail Bidang). Bagian halaman dibiarkan terbuka tanpa latar. Tidak semua persegi diubah menjadi pil: pil dipertahankan untuk chip dan filter, bulatan untuk ajakan tindakan, persegi bersudut lembut untuk kelompok.

**Seluler dulu (4.2).** Yang dipadatkan adalah komposisi, bukan kontrolnya. Target sentuh tetap 48 pt (`ukuran.sentuhMin`), dijaga tes. Maskot hero 156 menjadi 136 pt, ringkas 108 menjadi 96 pt, lebar 188 menjadi 168 pt.

**Visual sebelum kata (4.3).** Progres menjadi batang dan kotak centang hidup, bukan kalimat; keadaan semua langkah selesai menjadi panel hijau dengan kelinci berpiala; keadaan kosong memakai ilustrasi kontekstual kecil. Teks kebijakan dan teks yang sudah disetujui tidak dihapus. Teks yang tidak lagi tampil (label "Bidang", "Lihat bidang ini" di kartu seluler) tetap dibacakan pembaca layar.

**Umpan hidup (4.4).** Satu sumber (`Sentuh`) agar tidak ada layar yang menyimpang. Watak umpan dipilih lewat `tekan`: `kartu`, `tombol`, `ikon`, `baris`, `tanpa`.

**Gerak dengan tujuan (4.5).** Setiap gerak menjelaskan perubahan keadaan. Tidak ada `Animated.loop`, tidak ada pantulan, tidak ada stagger panjang. Tinggi yang bergerak (`Lipat`) memakai driver JS karena tinggi bukan properti native; sisanya `transform` dan `opacity` di thread native. Tidak memakai Reanimated atau `expo-haptics` (tidak ada di proyek; tidak menambah dependensi).

**Maskot hadir pada momen relevan (4.6).** Pendamping interaktif tetap satu di Arah Saya. Reaksi sekali muncul: kelinci berpiala saat semua langkah selesai. Keadaan kosong memakai ilustrasi objek yang sudah ada. Aset maskot tidak diubah atau dihapus.

---

## 5. Perubahan per halaman

### Arah Saya (`ArahSayaV2.tsx`, `ArahSayaUI.tsx`)
- Satu `PanelFokus` menggantikan kartu tujuan dan kartu "Langkah berikutnya" yang terpisah: tujuan di atas, langkah berikutnya di bawah garis tipis, panah bulat sebagai ajakan. Dua wilayah sentuh bersaudara.
- "Arahku" menjadi satu kalimat dengan dua tautan teks, bukan kartu berparagraf.
- Tiga ubin pintasan persegi menjadi `DaftarPintas` dengan `BarisPintas` berikon.
- Alat belajar (di balik `SAKLAR.alatBelajar`) membuka dengan `Lipat`.
- Desktop: dua kolom tidak setara 3:2 (fokus di kiri, arah dan pintasan di kanan).
- Tanpa tujuan: satu-satunya permukaan penuh warna adalah "Langkah berikutnya".

### Jelajah (`JelajahUI.tsx`)
- Seluler: kartu bidang menjadi satu sampul (judul, ringkasan, ilustrasi, tiga jalur setara dalam satu baris, panah bulat), 348 menjadi 230 pt. Desktop tetap kartu lebar.
- Bagian bidang membuka dengan `Lipat` dan `PanahLipat`.
- Kesetaraan tiga jalur dipertahankan (satu komponen, satu gaya).

### Detail Bidang (`BidangV2.tsx`)
- Seluler: tiga jalur menjadi satu permukaan berkelompok bergaris tipis; desktop tetap tiga kartu. "Tentang bidang ini" terlihat tanpa menggulir.
- "Lihat detail" membuka dengan gerak (tinggi dan panah berputar). Logika `jalurAwal` dan pemilihan jalur tidak diubah.

### Langkah Saya (`LangkahSayaV2.tsx`)
- Daftar terbuka tanpa kartu pembungkus kelompok.
- `BarisLangkahV2`: kotak centang hidup (`KotakCentang`, isi dan tanda 200 ms) disusul `Percik` kecil sekali.
- Tunda dan Hapus pindah ke tombol "⋯" per langkah yang membuka dengan `Lipat`; konfirmasi hapus tetap ada dan tidak berubah.
- Progres terbuka (judul, batang, satu kalimat). Saat semua selesai: panel hijau dengan `KelinciReaksi pose="piala"`.
- "Ditunda" membuka dengan `Lipat`.

### Jejak Waktu (`JejakWaktuV2.tsx`)
- Peristiwa tampil sebagai garis waktu (titik, penghubung, tanggal, kalimat) bukan kotak berbingkai. Bagian "sudah lewat" dan "perjalanan" membuka dengan `Lipat`.
- Keadaan kosong menjadi baris terbuka kompak (ilustrasi kiri, kalimat kanan); tombolnya sekunder. Teksnya tidak berubah.
- Integrasi Jejak Waktu terbaru (penyelesaian langkah, tanggal lokal) tidak diubah.

### Jalur Saya (`JalurSayaV2.tsx`), sebagian
- Kartu tujuan: enam tombol teks yang rata tidak teratur menjadi Ubah, Langkah, dan "Pilih jalur ini" (bila belum ada jalur), ditambah satu tombol "⋯" untuk Fokus, Selesai, dan Hentikan. Konfirmasi tetap muncul di kartu yang sama dan pengelolaan fokus (wrapper `idTercapaiBtn`, `idHentikanBtn`) dipertahankan.
- Ubin tiga jalur di bagian atas **belum** diubah.

### Navigasi bersama (`TabBarV2.tsx`, `AppBarV2.tsx`)
- Memakai `Sentuh tekan="ikon"`; kode skala tekan buatan sendiri dihapus. Cacat yang ditemukan saat pemeriksaan dan sudah diperbaiki: tab aktif dan tab yang di-hover menampilkan lapisan persegi abu-abu karena sel tab tidak punya radius; kini lapisan memakai `radius.sedang` sebagai cadangan (`sudutLapisan`).

### Akun (`TampilanAkunV2.tsx`), hanya umpan sentuh
- `BarisAksi` (Profil Saya, Buka Daftar Periksa, Baca kebijakan privasi, Keluar, pembuka bagian): `tekan="baris"`, pergantian latar persegi dibuang dari `gaya`. Tata letak halaman tidak diubah (Phase C tersisa).

### Primitif (`components/v2/`)
Lihat bagian 8.

---

## 6. Perubahan interaksi

| Interaksi | Sebelum | Sesudah |
|---|---|---|
| Tekan kartu, tombol, baris, ikon, tab | Berpindah seketika, bingkai menempel | Skala kecil dan lapisan yang memudar 90 ms masuk dan 220 ms keluar, mengikuti sudut kontrol |
| Hover (web) | Latar berganti seketika | Lapisan 6 persen memudar |
| Baris tanpa sudut (Akun, panel fokus, bilah tab) | Latar persegi biru muda bersudut tajam saat ditekan, baris selebar layar menciut | Latar tetap, tidak mengecil (tab: ikon mengecil ke 0,9), hanya lapisan membulat yang memudar |
| Fokus papan ketik | Cincin muncul juga karena klik | Cincin hanya dari Tab, tidak menempel |
| Buka-tutup bagian | Muncul dan hilang | Tinggi dan opasitas 200 ms, panah berputar; isi tertutup tidak dipasang (tidak terjangkau papan ketik) |
| Centang langkah | Tanda muncul | Isi dan tanda 200 ms, percikan 420 ms sekali |
| Semua langkah selesai | Teks status | Panel hijau dan kelinci berpiala masuk 300 ms |
| Aksi sekunder (Tunda, Hapus, Fokus, Selesai, Hentikan) | Tombol terlihat di setiap baris dan kartu | Di balik "⋯", membuka dengan gerak |
| "Kurangi gerakan" | Sebagian komponen | Seluruh gerak baru: tanpa skala, tanpa transisi, tanpa percikan; lapisan tetap memberi umpan lewat perubahan seketika |

---

## 7. Pengurangan kepadatan

| Halaman | Perubahan |
|---|---|
| Jelajah, kartu bidang (390) | 348 menjadi 230 pt |
| Arah Saya, hero | langit 298 menjadi 281 pt; maskot 156 menjadi 136 pt |
| Arah Saya, tindakan utama | y sekitar 710 menjadi sekitar 465 (di atas lipatan pada layar 844) |
| Arah Saya, permukaan | dua kartu penuh menjadi satu panel; tiga ubin menjadi satu daftar berkelompok; paragraf menjadi satu kalimat dan dua tautan |
| Detail Bidang, jalur | tiga kartu (sekitar 321 pt) menjadi satu permukaan berkelompok (sekitar 292 pt) |
| Langkah Saya | Tunda dan Hapus tidak lagi tampil di setiap langkah; tanpa kartu pembungkus kelompok |
| Jalur Saya, kartu tujuan | enam tombol teks menjadi tiga kontrol dan satu "⋯" |
| Jejak Waktu, keadaan kosong | kartu berbingkai di tengah menjadi baris kompak; riwayat tidak terdorong ke bawah |

---

## 8. Komponen yang dipakai ulang

| Komponen | Berkas | Tugas |
|---|---|---|
| `Sentuh` (diperluas: `tekan`, `lapisan`) | `components/v2/Sentuh.tsx` | umpan tekan, hover, fokus seragam |
| `fokusTerlihat`, `sudutLapisan`, `tanpaSudut` | `lib/umpanSentuh.ts` | logika murni, teruji unit |
| `Lipat` | `components/v2/Lipat.tsx` | buka-tutup dengan tinggi bergerak; isi tertutup tidak dipasang |
| `PanahLipat` | `components/v2/PanahLipat.tsx` | panah yang berputar searah `Lipat` |
| `KotakCentang` | `components/v2/KotakCentang.tsx` | kotak atau bulatan centang hidup (dipakai `Centang`, `Pilihan`, Langkah Saya) |
| `Percik` | `components/v2/Percik.tsx` | umpan penyelesaian sekali |
| `KelinciReaksi` | `components/v2/KelinciReaksi.tsx` | maskot yang masuk sekali pada momen relevan |
| `PanelFokus`, `DaftarPintas`, `BarisPintas` | `components/screens/v2/ArahSayaUI.tsx` | fokus tunggal dan pintasan berkelompok |
| token `gerak.tekan` | `theme/v2/token.ts` | durasi dan skala tekan; ukuran maskot dikecilkan |

Berkas yang berubah (28): `AppBarV2`, `ArahSayaUI`, `ArahSayaV2`, `BidangV2`, `JalurSayaV2`, `JejakWaktuV2`, `JelajahUI`, `LangkahSayaV2`, `TabBarV2`, `TampilanAkunV2` (di `components/screens/v2/`); `BarisDaftar`, `Centang`, `HeaderLayar`, `IkonV2`, `Kartu`, `KelinciReaksi`, `KotakCentang`, `Lipat`, `PanahLipat`, `Percik`, `Pilihan`, `Sentuh`, `Tombol`, `index.ts` (di `components/v2/`); `lib/umpanSentuh.ts`; `theme/v2/token.ts`; `server/tests/fondasi-desain-v2.test.js`; `server/tests/ux-refinement-01.test.js`. Enam di antaranya baru: `KelinciReaksi`, `KotakCentang`, `Lipat`, `PanahLipat`, `Percik`, `lib/umpanSentuh.ts` (dan tes baru `ux-refinement-01.test.js`).

---

## 9. Halaman selesai dan pekerjaan tersisa

| Halaman | Status | Catatan |
|---|---|---|
| Arah Saya | Selesai | Phase B |
| Jelajah | Selesai | Phase B |
| Detail Bidang | Selesai | Phase B |
| Langkah Saya | Selesai | Phase B |
| Jejak Waktu | Selesai | Phase C |
| Navigasi bersama (bilah tab, app bar) | Selesai | Phase C |
| Jalur Saya | **Sebagian** | kartu tujuan selesai; ubin tiga jalur belum |
| Tulis Tujuan | Hanya umpan sentuh baru | tata letak belum diubah |
| Akun dan Privasi (profil, pengaturan) | Hanya umpan sentuh baru | tata letak belum diubah |
| Welcome, login, onboarding | Hanya umpan sentuh baru | tata letak belum diubah |

Pekerjaan tersisa (disarankan sebagai UX Refinement 02):
- Komposisi ulang Tulis Tujuan, Akun dan Privasi, Welcome, login, dan onboarding, dengan pola yang sama (fokus tunggal, daftar berkelompok, pengungkapan bertahap).
- Ubin tiga jalur di Jalur Saya.
- Sekitar 40 tempat `<Sentuh gaya>` masih menukar warna latar untuk `ditekan` atau `hover`. Pada kontrol tanpa sudut (yang melahirkan persegi) pergantian itu sudah dinetralkan oleh `Sentuh`; pada kontrol bersudut pergantiannya sebentuk dan dihaluskan transisi CSS 120 ms di web. Aman, tetapi belum seragam; pembersihan tiap tempat dapat ikut Phase C. Hook `useUmpanTekan` lama sekarang tidak dipakai dan dapat dihapus.
- Layar v1 (`NAVIGASI_V2=0`) tidak disentuh.

Keputusan sengaja: Phase C tidak dipaksakan serentak. Menerapkan layout yang sama pada semua halaman justru melawan arahan "jangan memaksakan layout yang sama"; dua fase pertama dikerjakan sampai verifikasi lengkap.

---

## 10. Hasil pengujian

Semua pengujian browser memakai Chromium (Playwright), aplikasi nyata di `http://localhost:8081`, backend dev nyata (`127.0.0.1:4000`), dan MySQL dev nyata. Tidak ada `page.route`, mock, atau interception. Skrip ada di `harness/` (lihat `harness/README.md`). Pengujian ini **bukan** pengujian perangkat native.

### 10.1 Pengujian otomatis (kode)

Isolasi basis data diperiksa sebelum suite yang menulis ke basis data: `DB_NAME=lanjut_test node docs/redesign-05/05D-harness/gerbang.js` lulus (MySQL 8.0.46 di kontainer lokal, basis data `lanjut_test`, hak akses hanya `lanjut_dev` dan `lanjut_test%`).

| Pemeriksaan | Perintah (dari `server/`, kecuali dicatat) | Hasil |
|---|---|---|
| TypeScript | `npx tsc --noEmit` (akar repositori) | tanpa galat, exit 0 |
| Tes UX-01 | `NODE_ENV=test OPENROUTER_API_KEY= node --test --test-reporter=tap tests/ux-refinement-01.test.js` | 20 tes, semua lulus |
| 30 berkas UI terarah | sama, dengan 30 berkas (daftar di bawah) | 416 tes, 413 lulus, 3 gagal; ketiganya sudah gagal sebelum UX-01 (10.3) |
| Suite server penuh (kode final) | `NODE_ENV=test DB_NAME=lanjut_test OPENROUTER_API_KEY= node --test --test-reporter=spec tests/*.test.js` | 1840 tes, 1785 lulus, 54 gagal, 1 dilewati, 328 detik; **tidak ada yang berada di berkas yang saya ubah** selain satu tes lama yang sudah gagal (10.3) |

Perbandingan dengan baseline 05D.2 (1820 tes, 1766 lulus, 53 gagal): +20 tes (semua tes baru UX-01), +19 lulus, dan satu kegagalan tambahan yang bergantung pada tanggal (10.3). Suite penuh dijalankan pada kode final, sesudah aturan kontrol tanpa sudut di `Sentuh` dan perapian baris Akun. Gerbang isolasi basis data (`gerbang.js`) dijalankan ulang sebelum suite itu dan lulus.

**Tes lama yang saya ubah** (dua pernyataan di `fondasi-desain-v2.test.js`, keduanya karena implementasi sengaja berubah, bukan agar hasil hijau): (1) pemeriksaan fokus `Sentuh` dulu mewajibkan `onFocus={() => setFokus(true)}`, yang justru akar kotak statis; kini mewajibkan fokus ditentukan `fokusTerlihat(...)` dan `onBlur` tetap; (2) pemeriksaan "terpilih ditandai centang, bukan hanya warna" di `Pilihan` kini membaca `KotakCentang` karena tanda centang digambar komponen itu. Maksud kedua pemeriksaan (cincin fokus untuk papan ketik; tanda bukan hanya warna) tidak dilonggarkan, dan tes baru `ux-refinement-01.test.js` menjaga yang pertama lebih ketat.

30 berkas terarah: `redesign-01d`, `redesign-02-kelompok1`, `redesign-02-kelompok2`, `redesign-03`, `redesign-03b`, `pembuka-kelinci`, `akun-privasi-v2`, `jejak-waktu-langkah-saya-v2`, `mode-gelap-v2`, `core-journey-01`, `arah-saya-01a`, `arah-saya-01b`, `jelajah-v2`, `jelajah-bidang`, `jalur-saya-v2`, `rekam-jejak-v2`, `fondasi-desain-v2`, `refinement-051`, `navigasi-049`, `navigasi-v2`, `responsif-web-045`, `restore-v1-arah-saya`, `redesign-01-fase1`, `redesign-01c`, `stabilisasi-05b`, `stabilisasi-05c1`, `web-fungsional-046`, `alat-belajar-saklar-040`, `jejak-waktu-langkah-saya-042`, `ux-refinement-01`.

`ux-refinement-01.test.js` menjaga: logika fokus dan sudut lapisan (termasuk cadangan radius), token gerak, aturan "Kurangi gerakan" pada komponen gerak baru, target sentuh 48 pt, `aria-controls` pada `Lipat`, komposisi (panel fokus, pintasan berkelompok, aksi sekunder di balik "⋯"), dan kesetaraan tiga jalur.

### 10.2 Browser nyata, backend nyata

**Matriks tampilan** (`tangkap2.js`, hasil di `sesudah/` dan `harness`): 10 halaman x 5 viewport (360x640, 390x844, 430x932, 768x1024, 1280x800) x terang dan gelap.

| Ukuran | Hasil |
|---|---|
| Pengukuran halaman x viewport | 50, masing-masing di terang dan gelap (100 tangkapan) |
| Luapan horizontal | 0 di terang, 0 di gelap |
| CLS | maksimum 0,0125, rata-rata 0,0036 (batas baik 0,1) |
| `pageerror` | 0 |
| Layar galat ("Belum bisa memuat data") | 0 (tangkapan diperiksa otomatis dan dengan mata) |
| Permintaan API | 245 (dalam satu jendela batas laju) |

**Perjalanan utama dengan akun sintetis baru, tanpa mock** (`jalan-ux.js`, 390x844, zona Asia/Jakarta). Tangkapan setiap langkah (22 gambar, termasuk urutan umpan penyelesaian pada 0, 70, 160, 300, 600, dan 1400 ms) ada di `bukti/jalan/`; hasil per langkah di `bukti/jalan/hasil-jalan.json`.

| # | Langkah | Hasil |
|---|---|---|
| 1 | Masuk lewat UI dan onboarding | lulus |
| 2 | Jelajah, kartu bidang Kuliner, Detail Bidang | lulus; tiga jalur setara tampil |
| 3 | Pilih jalur Bekerja, "Jadikan tujuan" | lulus; pilihan "Bekerja" terisi otomatis di form tujuan |
| 4 | Simpan tujuan | lulus; `POST /tujuan` 201, payload `jalur_minat_id = bekerja` |
| 5 | Tambah dua langkah | lulus; `POST /butir-pribadi` 201 dua kali |
| 6 | Arah Saya | lulus; tujuan dan langkah berikutnya dalam satu panel (0/2) |
| 7 | Langkah Saya: buka "⋯", selesaikan satu langkah | lulus; `PUT /butir-pribadi/:id/selesai` 200, progres "1 dari 2 selesai" |
| 8 | Jejak Waktu | lulus; entri penyelesaian dengan tanggal lokal 22 Desember 2026 |
| 9 | Muat ulang | lulus; entri tetap |
| 10 | Batalkan penyelesaian lalu selesaikan ulang | lulus; entri hilang saat batal, tepat satu entri setelah selesai ulang (`DELETE` lalu `PUT` 200) |

`pageerror` 0. Bukti basis data dev, dibaca hanya-baca (`db-baca.js` menolak host non-lokal dan basis data selain `lanjut_dev`): satu tujuan "Bekerja di dapur" dengan `jalur_minat_id = bekerja` dan status `aktif`; dua langkah milik tujuan itu; satu langkah dengan `selesai_pada = 2026-12-21T21:36:32Z`. Waktu tersimpan 21 Desember UTC ditampilkan sebagai 22 Desember di Jejak Waktu (zona Asia/Jakarta), yaitu tanggal lokal yang benar.

**Papan ketik** (`uji.js`, modul `papan`, 12 kali menekan Tab setelah satu klik mouse): klik mouse pada tombol "Tunda / Hapus" tidak meninggalkan cincin fokus (`outline: none`). Sepuluh perhentian Tab pada kontrol aplikasi (dua tombol di dalam bagian yang terbuka, kotak centang, "⋯", "Persiapan seleksi PTN", lima tab) semuanya menampilkan cincin `solid 2px` berjarak 2 px. Satu penekanan Tab keluar dari dokumen, dan satu berhenti di tautan "Lewati ke konten utama", yang memakai cincin bawaan peramban. Enter dan Spasi sama-sama membuka dan menutup bagian lipat (`aria-expanded` bergantian). Isi bagian lipat yang tertutup tidak ada di DOM (0 node); yang terbuka ada (1 node).

**Kinerja gerak** (headless Chromium 60 Hz, build dev Metro, `kinerja`): jeda antar bingkai p50 16,7 ms.

| Rangkaian | Bingkai | p95 | Maks | Bingkai > 33 ms |
|---|---|---|---|---|
| Tekan dan lepas 6 kali pada baris pintasan | 163 | 17,2 ms | 17,7 ms | 0 |
| Buka dan tutup bagian lipat 4 kali | 106 | 17,1 ms | 17,4 ms | 0 |
| Centang dua langkah (isi dan percikan) | 89 | 16,9 ms | 17,4 ms | 0 |
| Pindah antar tab 5 kali | 179 | 33,4 ms | 133,4 ms | 8 |

Bingkai panjang hanya muncul pada pindah tab, yaitu pemasangan layar baru di build pengembangan (bundel tidak diminimalkan, rute dimuat pertama kali), bukan pada umpan sentuh atau gerak komponen. Angka ini bukan ukuran kinerja di perangkat nyata.

**Gerak normal lawan "Kurangi gerakan"** (`uji.js`, modul `gerak`; konteks browser dengan `prefers-reduced-motion: no-preference` lalu `reduce`; baris pintasan "Jelajah", bagian lipat "Tunda / Hapus", kotak centang). Pengukuran dipastikan mengenai kontrol (elemen di dalam viewport dan tepat di bawah penunjuk).

| Keadaan | Gerak normal | "Kurangi gerakan" |
|---|---|---|
| Lapisan baris, penunjuk di atasnya (hover) | 0,06 | 0,06 |
| Lapisan 40 ms setelah ditekan | 0,069 (mulai naik) | 0,12 (seketika) |
| Lapisan 300 ms setelah ditekan | 0,12 | 0,12 |
| Lapisan 60 ms setelah dilepas | 0,029 (memudar) | 0 (seketika) |
| Lapisan 460 ms setelah dilepas | 0 | 0 |
| Tinggi bagian lipat, 30, 90, 450 ms setelah klik | 0, 38, 48 pt (bertumbuh) | 48, 48, 48 pt (seketika) |
| Percik penyelesaian | terpasang | tidak dipasang |
| Bagian lipat ditutup | isi dilepas dari DOM | isi dilepas dari DOM |
| `pageerror` | 0 | 0 |

Pada 40 ms lapisan baru mulai naik (0,069 dari 0,06): animasi mulai satu sampai tiga bingkai setelah penekanan, dan durasi 90 ms selesai sebelum 300 ms. Skala tekan (`kartu` 0,975, `tombol` 0,97, `ikon` 0,90) tidak terlihat pada baris karena baris tidak mengecil; skalanya terukur pada kartu (0,975, `bukti/artefak-seluler-kartu-bidang-3-tekan.png` dan JSON-nya) dan pada tab (0,908, bagian sentuh di bawah).

**Teks 130 persen** (`uji.js`, modul `font130`): `fontScale` sistem tidak dibaca oleh React Native Web, jadi ukuran huruf dan tinggi baris semua teks dikalikan 1,3 lewat gaya inline. 16 pengukuran (sembilan halaman pada 360x640, tujuh pada 390x844): **0 luapan horizontal, 0 galat API**. Tangkapan di `bukti/uji/font130-*.jpg`. Pengujian dengan `fontScale` OS sungguhan di perangkat belum dilakukan.

**Kontrol tanpa sudut** (`audit-persegi.js`; hasil di `bukti/uji/hasil-persegi-*.json`). Setiap kontrol interaktif yang di keadaan diamnya tidak punya sudut sama sekali (lima baris di Akun, dua zona panel fokus di Arah Saya, lima sel bilah tab) ditekan tanpa melepas lalu dibatalkan, dan diukur latar, skala, dan sudut lapisannya. Harapan: latar tidak berganti, lapisan terlihat (opasitas 0,12 saat ditekan, 0,06 saat hover) dan membulat (16 pt), baris tidak mengecil (sel tab sengaja mengecil ke 0,9 lewat `tekan="ikon"`). Pelipat di halaman dibuka lebih dulu supaya baris di dalamnya ikut teruji.

| Akun | Viewport | Halaman | Kontrol tanpa sudut diuji | Tidak sesuai |
|---|---|---|---|---|
| A (belum punya tujuan) | 390 x 844 | Arah Saya, Jelajah, Tulis Tujuan, Akun | 25 | 0 |
| B (punya tujuan dan langkah) | 390 x 844 | Arah Saya, Langkah Saya, Jalur Saya, Jejak Waktu | 22 | 0 |
| A | 1280 x 800 | Arah Saya, Jelajah, Akun | 5 | 0 |
| B | 1280 x 800 | Arah Saya, Langkah Saya, Jejak Waktu, Jalur Saya | 2 | 0 |

Total 54 kontrol, 0 yang menyimpang, `pageerror` 0. Di desktop hanya lima baris Akun dan dua zona panel fokus yang tanpa sudut (bilah tab diganti sidebar yang bersudut). Satu catatan harness: pada putaran B yang membuka pelipat, zona "Tujuan" tidak terkena penunjuk karena audit sendiri membuka pelipat "Petunjuk dari maskot", yang memunculkan popover di atasnya (perilaku pendamping, bukan cacat tata letak; popover ditutup dengan "Tutup"). Zona itu diuji ulang tanpa membuka pelipat dan lulus pada 390 dan 1280 px (lapisan 0,12, latar tetap, skala 1).

**Sentuhan** (`uji.js`, modul `sentuh`; layar sentuh yang diemulasikan lewat CDP `Input.dispatchTouchEvent`, akun B, 390 x 844). Ini emulasi di Chromium, bukan perangkat.

| Kontrol | Lapisan saat disentuh | Skala saat disentuh | Geser keluar lalu angkat (batal) | Ketuk | Cincin fokus |
|---|---|---|---|---|---|
| Zona "Langkah berikutnya" (panel fokus, baris) | 0,111 | 1 | lapisan kembali 0; tetap di Arah Saya | membuka Langkah Saya dengan langkah tersorot | tidak ada |
| Baris pintasan "Jelajah" | 0,106 | 1 | kembali 0; tidak berpindah | membuka Jelajah | tidak ada |
| Tab "Arah Saya" | 0,108 | 0,910 | kembali 0 | tetap di halaman (tab aktif) | tidak ada; elemen terfokus tetapi `:focus-visible` tidak menyala |

`pageerror` 0.

**Rekaman** (`rekaman/*.mp4`, 390 x 844, akun sintetis, backend nyata, titik berwarna menandai penunjuk; dibuat dengan `rekam.js`):

| Berkas | Isi |
|---|---|
| `klip-tekan.mp4` (12,8 dtk) | tekan-tahan lalu geser keluar pada panel fokus dan baris pintasan, lalu Tab memunculkan cincin papan ketik |
| `klip-tab.mp4` (15,5 dtk) | berpindah antar kelima tab dengan umpan tekan ikon |
| `klip-jelajah.mp4` (15,2 dtk) | Jelajah, Kuliner, tiga jalur, "Lihat detail" membuka lalu menutup |
| `klip-langkah.mp4` (11,2 dtk) | "⋯" membuka dan menutup, centang langkah (percikan, progres), keadaan semua langkah selesai dengan kelinci berpiala |

Klip dibuat di build pengembangan pada mesin pengembang; kelancaran 25 fps di video bukan ukuran kinerja perangkat.

### 10.3 Kegagalan tes yang sudah ada (54 dari 1840)

Tidak ada kegagalan yang disebabkan UX-01. Klasifikasi di bawah berdasar pesan galat di keluaran suite dan perbandingan dengan baseline 05D.2 (53 gagal). Saya **tidak** membandingkannya dengan pohon kerja bersih: pekerjaan 01D sampai UX-01 belum di-commit, jadi tidak ada keadaan "sebelum UX-01" untuk dijalankan ulang. Saya tidak memperbaikinya (di luar cakupan dan sebagian butuh keputusan konten).

| Penyebab | Jml | Berkas (jumlah) |
|---|---|---|
| Tes membaca path di luar repositori (`[PATH LUAR REPO HILANG]`: folder induk `MVP-PWA`, `docs`, `landing`, `diagrams`) yang tidak ada di salinan kerja ini; tes sendiri menyebut cara memperbaikinya (jalankan dari repo induk) | 41 | beranda-hero-navigasi (3), beranda-urutan (1), eksplorasi-kampus (1), event-sekolah-smp (1), event-sekolah (1), grid-tab-075b (2), info-penting-tanggal (1), jenjang-saya (2), keystore-rilis (1), konten-banner (1), landing (2), latihan-berikutnya (1), lembar-isian-fakta (6), lembar-review-teks (6), levelin-keputusan (2), mapel-pilihan (2), ngobrol-keselamatan (1), onboarding (3), perbaikan-080b (1), pilot-tanpa-ai (2), skenario-ai (1) |
| Tiga baseline `alur-masuk-v2` (sudah tercatat di 05A dan 05B): gerbang persetujuan, teks layar tertulis langsung, warna atau jarak tertulis langsung | 3 | alur-masuk-v2 (3) |
| `jejak-waktu-langkah-saya-042`: "Hari ini = 30 Nov 2026" bergantung pada tanggal (teks tampil "Dicek 5 Desember 2026 · snpmb.id (uji) · jadwal perlu diperiksa ulang", yang diharapkan tanpa akhiran itu); teks Jejak Waktu kosong kelas 12 berisi 41 kata, di atas batas 40 | 2 | jejak-waktu-langkah-saya-042 (2) |
| `fondasi-desain-v2`: `app/+not-found.tsx` (layar v1) mengimpor komponen v2 | 1 | fondasi-desain-v2 (1) |
| `server-hapus-samarkan-035`: `labelJalur` diharapkan "Jalur belum tersedia", aktual "Belum bisa dipilih" (perubahan label di 05B) | 1 | server-hapus-samarkan-035 (1) |
| `discover`: "jalur draf tidak disebut namanya (K37)": hasil memuat jalur Melanjutkan | 1 | discover (1) |
| Pemeriksaan terhadap layar v1 atau berkas di luar repositori: Data Akun v1 (4 !== 2), `DaftarPeriksaScreen` v1 kelas 12 "tidak berubah", ENOENT `LANJUT_App/components/screens/LinimasaScreen.tsx` (dua tes), dan satu berkas yang gagal dimuat | 5 | beranda-hero-navigasi (1), event-sekolah (1), info-penting-tanggal (1), konten-banner (1), kebijakan-privasi (1) |

Selisih terhadap baseline 05D.2 hanya satu: tes "Hari ini = 30 Nov 2026" (bergantung pada jam mesin, bukan pada tampilan).

---

## 11. Teks produk yang memerlukan persetujuan

Tidak ada kunci `TEKS_*` baru. Tes yang mewajibkan setiap `TEKS_*` ada di `docs/draf-teks-jejak-waktu-v2.md` tetap hijau.

Nama aksesibel (bukan teks terlihat) yang **disusun dari teks yang sudah ada**, dicatat agar bisa ditinjau:

| Tempat | Nama aksesibel |
|---|---|
| Langkah Saya, tombol "⋯" | `Tunda / Hapus: <judul langkah>` (dari `TEKS_LANGKAH_SAYA.tunda` dan `.hapus`) |
| Langkah Saya, centang langkah yang disorot | `<TEKS_ARAH_SAYA.langkahJudul>: <judul langkah>` |
| Jalur Saya, tombol "⋯" | `<Fokus atau Lepas fokus> / <Tandai tercapai> / <Hentikan tujuan>: <judul tujuan>` |

Perubahan tampilan teks yang tidak mengubah kata:
- Kartu bidang seluler di Jelajah tidak lagi menampilkan label "Bidang" dan teks tombol "Lihat bidang ini"; keduanya tetap dibacakan pembaca layar sebagai deskripsi.
- Keadaan kosong Jejak Waktu: tombol dari `utama` menjadi `sekunder`, tata letak dari tengah menjadi kiri; teksnya sama.

Persetujuan dari 05D.2 yang **masih tertunda** dan tidak disentuh di sini: catatan form tujuan "Kalau mau, pilih jalur itu di bawah" (kini tidak akurat karena jalur sudah terpilih dari Jelajah) dan kalimat DRAF Jejak Waktu `Menyelesaikan langkah "…" untuk tujuan "…"`.

---

## 12. Risiko dan batasan

- **Native belum diuji.** Semua bukti adalah browser (Chromium). Perilaku sentuh nyata, `fontScale` sistem, ripple Android, dan jeda frame di perangkat nyata belum diverifikasi. Expo Go belum dijalankan.
- **`Lipat` memakai driver JS** untuk tinggi. Aman untuk daftar pendek; daftar panjang yang dibuka sekaligus belum diukur di perangkat lemah.
- **Lapisan keadaan berada di atas isi** (agar terlihat di atas gradasi dan gambar). Ia tidak menangkap sentuhan (`pointerEvents="none"`) dan disembunyikan dari pembaca layar; tetap, kontrol baru yang memakai `Sentuh` perlu diuji visual di atas isi tembus pandang.
- **Menyembunyikan Fokus, Selesai, Hentikan (Jalur Saya) dan Tunda, Hapus (Langkah Saya) di balik "⋯"** mengurangi keterlihatan. Keputusan ini dibuat demi kepadatan; perlu dikonfirmasi dengan pengguna nyata.
- **`Percik` 420 ms** melewati batas 300 ms; dicatat sebagai pengecualian (momen sekali jalan di thread native, tidak menghalangi tindakan).
- **Bukti SEBELUM tidak lengkap.** Lihat catatan di `BEFORE-AFTER.md`: kode lama tidak dapat dipulihkan dari git, dan tangkapan mode gelap, tablet, dan desktop tidak sah karena batas laju API.
- **Batas laju API dev** (300 permintaan per 15 menit per IP) menjebak pengambilan tangkapan massal: halaman jatuh ke "Belum bisa memuat data" tanpa tanda jelas. Tidak diubah (bukan cakupan); harness `tangkap2.js` mengatur laju.
- **Jejak Waktu bukan log audit.** Menampilkan lima peristiwa terbaru dari data saat ini (tidak berubah dari 05D.2).
- **Kegagalan tes yang sudah ada** tercantum di bagian 10; tidak satu pun berada di berkas yang diubah.

---

## 13. Cara mencoba (Product Owner)

Server development dibiarkan menyala untuk Product Owner: Metro web di `http://localhost:8081`, API development di `127.0.0.1:4000`, dan MySQL development di Docker (`127.0.0.1:3309`, basis data `lanjut_dev`). Aplikasi dijalankan lewat `scripts/web-dev.js` (bukan `expo start` langsung, karena `.env` di akar repositori menunjuk ke API produksi); perintah lengkapnya ada di `docs/redesign-05/DEVELOPMENT-RUNBOOK.md`.

Cara membuka: muat ulang keras (Ctrl+Shift+R) supaya bundel terbaru terpakai, lalu masuk dengan akun Anda sendiri atau daftarkan akun baru. Untuk rasa seluler, buka DevTools, mode perangkat, 390 x 844. Dua akun lama di basis data development yang belum terklasifikasi tidak dipakai maupun diubah.

| Halaman atau tindakan | Yang dicoba | Yang seharusnya terasa |
|---|---|---|
| Semua kontrol | Tekan dan tahan kartu, baris, tombol, tab, atau ikon, lalu geser keluar sebelum melepas | Mengecil sedikit dan lapisan lembut memudar masuk; saat batal, kembali pelan; **tidak ada bingkai yang menempel dan tidak ada persegi** |
| Papan ketik | Tekan Tab berulang, lalu Enter atau Spasi | Cincin fokus hanya muncul dari papan ketik |
| Arah Saya | Lihat satu panel fokus (tujuan dan langkah berikutnya), daftar pintasan, panah bulat | Satu titik fokus di atas lipatan; tanpa kartu bertumpuk |
| Jelajah | Ketuk sampul bidang (Kuliner), pilih Bekerja, "Lihat detail", "Jadikan tujuan" | Tiga jalur tetap setara; jalur terpilih terisi di form tujuan; bagian membuka dengan gerak |
| Langkah Saya | Centang langkah; buka "⋯" (Tunda atau Hapus); selesaikan semua langkah | Kotak centang terisi dengan percikan, progres bergerak, panel hijau dengan kelinci berpiala |
| Jejak Waktu | Lihat garis waktu; buka bagian "sudah lewat" dan "perjalanan" | Garis waktu, tanggal lokal benar |
| Jalur Saya | Buka "⋯" di kartu tujuan | Aksi sekunder di balik satu tombol |
| Akun | Tekan baris Profil Saya, Daftar Periksa, Keluar | Sorotan membulat, tanpa persegi dan tanpa baris menciut |
| Mode gelap | Ganti di Akun dan Privasi atau lewat pengaturan sistem | Semua keadaan tekan dan fokus tetap terbaca |
| Kurangi gerakan | Aktifkan di sistem operasi ("animation effects" dimatikan) lalu muat ulang | Skala, transisi, percikan, dan kelinci tidak bergerak; lapisan tetap memberi umpan |

Menghentikan server (hanya bila sudah selesai mencoba): cari proses yang mendengarkan port 4000 dan 8081 (`Get-NetTCPConnection -LocalPort 4000,8081 -State Listen`), hentikan berdasarkan PID, lalu `docker stop lanjut-dev-mysql-dev-1`. **Jangan** menghapus volume Docker.

Belum diuji dan tidak diklaim: perangkat Android dan iOS, Expo Go, `fontScale` sistem sungguhan, jalur v1 (`NAVIGASI_V2=0`) di browser, Google OAuth.
