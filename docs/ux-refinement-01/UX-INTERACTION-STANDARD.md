# LANJUT UX Interaction Standard

Dokumen kerja UX Refinement 01 ("From Static to Living"). Ini adalah aturan interaksi untuk antarmuka v2 (`NAVIGASI_V2`), ditarik dari kode yang sekarang berjalan, bukan sistem desain baru. Sumber kebenarannya tetap token di `theme/v2/token.ts` dan komponen di `components/v2/`. Bila dokumen ini dan kode berbeda, kodenya yang benar dan dokumen ini perlu diperbaiki.

Kata kunci arah: bermain tetapi dewasa, ringkas, editorial, mengalir, ekspresif, tenang, manusiawi. LANJUT adalah pendamping siswa, bukan dasbor administrasi.

## 1. Enam aturan pendek

1. **Bentuk mengikuti fungsi.** Kartu hanya untuk benda yang dikenai tindakan (tujuan, langkah utama, formulir). Daftar yang setara menjadi satu permukaan berkelompok dengan garis tipis; bagian halaman dibiarkan terbuka tanpa latar tambahan.
2. **Setiap kontrol memberi umpan.** Tekan, hover, dan fokus papan ketik terlihat, dan semuanya berasal dari satu tempat (`Sentuh`). Layar tidak menulis gaya tekan sendiri.
3. **Gerak menjelaskan perubahan.** Tekan, buka-tutup, centang, selesai, pindah halaman. Tidak ada gerak yang berulang tanpa henti, tidak ada gerak yang menunda tindakan.
4. **Visual sebelum kata.** Setiap gambar punya tugas komunikasi. Teks kebijakan, petunjuk penting, dan teks yang sudah disetujui tetap ada.
5. **Maskot hadir pada momen yang relevan.** Satu pendamping di Arah Saya, satu reaksi saat semua langkah selesai, satu di tiap keadaan kosong. Tidak di setiap kartu.
6. **Seluler dulu.** Ukuran dan jarak diputuskan untuk 360 sampai 430 pt, desktop menyesuaikan. Target sentuh tetap 48 pt, jadi yang dipadatkan adalah komposisi, bukan kontrolnya.

## 2. Umpan sentuh (`components/v2/Sentuh.tsx`)

`Sentuh` adalah satu-satunya pemakai `Pressable` di `components/v2`. Semua kontrol (`Tombol`, `Kartu`, `BarisDaftar`, `Centang`, `Pilihan`, bar tab, app bar, chip, baris pintasan) berdiri di atasnya.

Dua bagian umpan, keduanya hanya `transform` dan `opacity` sehingga jalan di thread native:

- **Skala kecil** saat ditekan, memegang kontrol yang bisa "ditekan masuk".
- **Lapisan keadaan** (view absolut di atas isi, `pointerEvents="none"`, disembunyikan dari pembaca layar) yang memudar masuk. Lapisan mengikuti radius kontrolnya (dikurangi tebal garis), jadi tidak pernah berupa persegi kaku, termasuk di atas gradasi dan gambar. Kontrol yang tidak punya radius sama sekali (misalnya sel bar tab, yang hanya kotak sentuh) memakai `radius.sedang` sebagai cadangan (`sudutLapisan(gaya, bawaan)` di `lib/umpanSentuh.ts`); tanpa cadangan ini tab aktif dan tab yang di-hover tampil sebagai persegi abu-abu. Jadi tidak ada lapisan persegi tajam sama sekali; kontrol tanpa sudut diperlakukan sebagai baris (aturan di bawah tabel).

Properti `tekan` memilih wataknya:

| `tekan`  | Dipakai untuk                                            | Skala  | Lapisan       |
|----------|----------------------------------------------------------|--------|---------------|
| `kartu`  | Permukaan yang bisa dibuka (kartu, ubin, panel)          | 0,975  | tekan + hover |
| `tombol` | Tombol berbentuk dan chip                                | 0,970  | tekan + hover |
| `ikon`   | Kontrol kecil (ikon, bar tab, tombol tutup, tombol opsi) | 0,900  | tekan + hover |
| `baris`  | Baris yang selebar layar atau selebar kelompoknya        | 1      | tekan + hover |
| `tanpa`  | Kontrol yang memberi umpan lewat gayanya sendiri         | 1      | tidak ada     |

**Bawaan bila `tekan` tidak diberikan** ditentukan dari bentuk kontrol di keadaan diamnya (`gaya` dipanggil tanpa tekan, fokus, hover; `tanpaSudut()` di `lib/umpanSentuh.ts`): kontrol yang tidak punya sudut sama sekali adalah `baris`, selebihnya `kartu`. `tekan` eksplisit selalu menang.

**Kontrol tanpa sudut juga tidak boleh berganti latar saat ditekan atau di-hover.** Sisa pola lama di `gaya` layar (`(ditekan || hover) && { backgroundColor: … }`) menghasilkan persegi tajam di bawah lapisan yang membulat. Itulah sebabnya baris Akun terasa seperti kotak Figma: latar abu persegi sampai tepi baris, ditambah baris selebar layar yang menciut ke 0,975. `Sentuh` mempertahankan latar diam kontrol tanpa sudut (`tahanLatar`, sesudah `gaya` di susunan gaya), sehingga umpannya hanya dari lapisan keadaan yang membulat. Kontrol bersudut tidak terpengaruh: pergantian latarnya sebentuk dengan kontrolnya, jadi tidak melahirkan kotak. Audit browser menjalankan tekan-tahan pada semua kontrol tanpa sudut di halaman inti (lihat laporan §10).

Nilai (semuanya di `gerak.tekan`, jangan ditulis ulang di layar):

- Masuk **90 ms**, keluar **220 ms**, kurva standar `cubic-bezier(0.2, 0, 0, 1)`. Masuk cepat supaya terasa langsung, keluar pelan supaya tidak tersentak.
- Opasitas lapisan: tekan **0,12**, hover **0,06**. Warna lapisan `aksen` pada permukaan netral, `padaAksen` (`warna.teksPadaAksen`) pada permukaan berlatar aksen (`lapisan="padaAksen"`).
- Baris tidak mengecil: baris selebar layar yang menciut terlihat patah. Baris memakai sorotan bulat yang menjorok (`marginHorizontal` kecil, `borderRadius` sedang), bukan sorotan persegi sampai tepi layar.
- Kontrol nonaktif atau sibuk tidak memberi umpan tekan.
- Web menambah transisi CSS 120 ms pada `background-color, border-color, box-shadow, color`, supaya perubahan warna dari prop `gaya` (misalnya pilihan terpilih) ikut halus.

Aturan menulis layar:

- `gaya` mengatur keadaan diam dan keadaan terpilih saja (latar, garis, radius). Jangan menukar warna latar untuk `ditekan` atau `hover` pada kode baru; lapisan sudah melakukannya.
- Kontrol berlatar aksen atau gradasi memakai `lapisan="padaAksen"`.
- Jangan membuat `Animated.Value` untuk tekan di layar. Kalau butuh watak baru, tambahkan di `Sentuh`.

### Akar masalah "kotak statis" dan perbaikannya

Hasil investigasi (bukti: `docs/ux-refinement-01/bukti/artefak-*`):

- Bingkai garis 2 pt dengan jarak 2 pt yang muncul saat ditekan adalah cincin fokus. `Sentuh` menyalakan `fokus` pada setiap `onFocus`, termasuk fokus akibat klik atau ketukan, dan cincin tetap menempel setelah penekanan dibatalkan. Terbaca sebagai kotak seleksi Figma.
- Semua kontrol punya `transition: all 0s`; latar berpindah seketika, sorotan baris persegi sampai tepi, skala dan redup terjadi seketika dan tidak seragam antar komponen.
- `-webkit-tap-highlight-color` sudah transparan dan tidak ada riak Android. Keduanya bukan penyebab.

Perbaikan: cincin fokus ditentukan `fokusTerlihat()` (`lib/umpanSentuh.ts`). Di web, hanya fokus yang cocok `:focus-visible` (papan ketik) yang menampilkan cincin; di native, fokus datang dari papan ketik atau pembaca layar sehingga cincin selalu tampil; bila peramban tidak mengenal `:focus-visible`, cincin tampil (lebih baik berlebih daripada papan ketik kehilangan tempat).

## 3. Fokus dan aksesibilitas

- Cincin fokus 2 pt, jarak 2 pt, warna `warna.fokus`, mengikuti radius kontrol. Tidak pernah dihapus; hanya tidak muncul untuk ketukan dan klik.
- Target sentuh minimum 48 pt ke dua arah (`ukuran.sentuhMin`), juga pada tombol kecil seperti panah, tombol tutup, dan tombol opsi.
- Setiap `Sentuh` wajib punya `peran` dan `label`; kotak centang wajib `dicentang`.
- Bagian yang bisa dilipat: tombolnya membawa `terbuka` (menjadi `aria-expanded`) dan `kontrole` (menjadi `aria-controls`); `Lipat` memberi `nativeID` yang sama. Isi yang tertutup **tidak dipasang**, jadi tidak terjangkau papan ketik maupun pembaca layar.
- Hiasan bergerak (percikan, kelinci reaksi, panah, lapisan keadaan) disembunyikan dari pembaca layar. Kabar yang sama selalu ada sebagai teks (status, progres, pengumuman).
- Kontras dua mode tetap lewat token (teks 4,5:1, komponen 3:1). Tidak ada HEX atau warna mentah di berkas v2.

## 4. Gerak

Titik awal 120 sampai 300 ms. Kurva `gerak.kurva.standar`. Hanya `transform` dan `opacity` bila memungkinkan.

| Pola | Komponen | Properti | Durasi | Driver | "Kurangi gerakan" |
|------|----------|----------|--------|--------|-------------------|
| Tekan | `Sentuh` | skala, opasitas lapisan | 90 masuk, 220 keluar | native | tanpa skala, lapisan berganti seketika |
| Pindah halaman | `useTransisiHalaman` (`AppShellV2`) | opasitas, geser 8 pt | 200 | native (sudah ada) | tanpa gerak |
| Muncul berurutan | `Muncul` (Arah Saya) | opasitas, geser 8 pt | 200, jeda antar bagian, maksimum 9 bagian | native (sudah ada) | langsung tampil |
| Buka-tutup bagian | `Lipat` | tinggi, opasitas | 200 | JS (tinggi bukan properti native) | seketika |
| Panah buka-tutup | `PanahLipat` | rotasi | 200 | native | seketika |
| Kotak centang | `KotakCentang` | isi (skala 0,5 ke 1), tanda | 200 centang, 120 lepas | native | seketika |
| Selesai | `Percik` | enam titik memancar sekali | 420 | native | tidak dipasang |
| Reaksi maskot | `KelinciReaksi` | naik 16 pt, skala 0,8 ke 1 | 300 | native | langsung tampil |
| Progres | `BilahProgres` | lebar isi | 300 (sudah ada) | JS | seketika |

Pengecualian yang disengaja: `Percik` 420 ms. Ini momen perayaan sekali jalan di thread native, tidak memblokir apa pun (pengguna boleh langsung menekan yang berikutnya), dan lebih pendek tidak terbaca sebagai percikan. Tidak ada gerak lain di atas 300 ms.

Dilarang: `Animated.loop`, pantulan di semua komponen, stagger panjang, gerak yang menggeser tata letak di bawah jari yang sedang bergerak, gerak yang menunda tindakan. Berkas v2 yang memakai `Animated.timing` wajib memanggil `useKurangiGerak()` dan memeriksa `gerakBoleh(kurangiGerak)` (dijaga tes statis).

## 5. Kepadatan dan komposisi (seluler)

Yang dipadatkan adalah komposisi, bukan kontrolnya (target 48 pt tetap).

- Kepala halaman berlangit: maskot hero 136 pt (sebelumnya 156), ringkas 96 pt (sebelumnya 108), lebar 168 pt (sebelumnya 188). Langit hero Arah Saya di lebar 390 diukur 281 pt (sebelumnya 298).
- Satu permukaan penuh warna per halaman, di titik fokusnya (Arah Saya: panel tujuan dan langkah berikutnya; Langkah Saya: panel progres hanya saat semua selesai).
- Daftar yang setara menjadi satu permukaan berkelompok dengan garis tipis, bukan satu kartu per item (daftar pintasan Arah Saya, tiga jalur di Detail Bidang).
- Pintasan sekunder menjadi tautan teks tanpa kotak; aksi yang jarang dipakai disimpan di balik tombol "⋯" (Langkah Saya: Tunda dan Hapus; Jalur Saya: Fokus, Selesai, Hentikan) dan membuka dengan `Lipat`.
- Kartu bidang di Jelajah (seluler) satu sampul dengan tiga jalur setara di dalamnya (diukur sekitar 230 pt, sebelumnya sekitar 348 pt). Versi desktop tetap kartu lebar.
- Informasi sekunder lewat pengungkapan bertahap (`Lipat` + `PanahLipat`), bukan paragraf yang selalu tampil.
- Tidak ada judul besar di setiap bagian; judul bagian memakai `judulKecil` atau `Eyebrow`.

## 6. Maskot

- Pendamping interaktif tetap satu, di Arah Saya (gelembung, panel pengaturan).
- Reaksi sekali muncul: kelinci berpiala saat semua langkah selesai (`KelinciReaksi`).
- Keadaan kosong: ilustrasi kontekstual kecil (`IlustrasiKosong`), bukan kelinci baru.
- Aset maskot dan objek yang sudah ada dipakai apa adanya. Tidak ada aset yang dihapus atau diganti.

## 7. Komponen yang dipakai ulang

| Komponen | Berkas | Tugas |
|----------|--------|-------|
| `Sentuh` (diperluas) | `components/v2/Sentuh.tsx` | umpan tekan/hover/fokus seragam |
| `fokusTerlihat`, `sudutLapisan`, `tanpaSudut` | `lib/umpanSentuh.ts` | logika murni, teruji unit |
| `Lipat` | `components/v2/Lipat.tsx` | buka-tutup dengan tinggi bergerak, isi tertutup tidak dipasang |
| `PanahLipat` | `components/v2/PanahLipat.tsx` | panah yang berputar searah `Lipat` |
| `KotakCentang` | `components/v2/KotakCentang.tsx` | kotak atau bulatan centang hidup (dipakai `Centang`, `Pilihan`, Langkah Saya) |
| `Percik` | `components/v2/Percik.tsx` | umpan penyelesaian sekali |
| `KelinciReaksi` | `components/v2/KelinciReaksi.tsx` | maskot yang masuk sekali pada momen relevan |
| `PanelFokus` | `components/screens/v2/ArahSayaUI.tsx` | satu panel tujuan dan langkah berikutnya |
| `DaftarPintas`, `BarisPintas` | `components/screens/v2/ArahSayaUI.tsx` | pintasan berkelompok, menggantikan ubin persegi |
| `BilahProgres` (`padaAksen`) | `components/screens/v2/ArahSayaUI.tsx` | progres di atas latar aksen |

## 8. Menguji

Dari folder `server/` (hindari keluaran default yang sangat panjang):

```
NODE_ENV=test OPENROUTER_API_KEY= node --test --test-reporter=tap tests/ux-refinement-01.test.js | grep -E "^# (tests|pass|fail)|^\s*not ok"
```

`ux-refinement-01.test.js` menjaga logika fokus, token, aturan Kurangi gerakan pada komponen gerak baru, dan keputusan komposisi (panel fokus, pintasan berkelompok, aksi sekunder di balik "⋯", Lipat dengan `aria-controls`, kesetaraan tiga jalur). Pengujian visual dan gerak dilakukan di browser (lihat `01-IMPLEMENTATION-REPORT.md`).

Daftar periksa sebelum menggabungkan perubahan UI:

- [ ] Tidak ada gaya tekan baru di layar; memakai `tekan` di `Sentuh`.
- [ ] Cincin fokus muncul dengan Tab, tidak muncul setelah klik atau ketukan.
- [ ] Gerak baru punya cabang `Kurangi gerakan` dan tidak berulang.
- [ ] Target sentuh 48 pt; label dan peran ada.
- [ ] Tidak ada kartu bersarang tanpa alasan; daftar setara berupa kelompok.
- [ ] Tidak ada teks produk baru; nama aksesibel disusun dari teks yang sudah disetujui, atau dicatat sebagai usulan.
- [ ] Terang dan gelap, 360 sampai 1280 px, teks 130 persen, tanpa luapan horizontal.
