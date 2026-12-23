# 05B Cross-App Stabilization & Independent Findings Closure

17 Desember 2026. Implementasi oleh Claude Code (Sonnet). Basis: branch `lanjut-ui-01b-arah-saya`, HEAD `3df9966e3f217168c35c2fbd81d62589eabc6371`, dengan perubahan lokal 01D sampai 04D dipertahankan. Tidak ada commit, push, merge, stash, reset atau deploy.

**Status: kelima temuan REV05-01 sampai REV05-05 ditangani. Dua dari lima kegagalan tes sudah hijau lewat pembaruan kontrak yang sah. Tiga kegagalan baseline `alur-masuk-v2.test.js` sengaja tidak diubah dan didokumentasikan di bagian 5.** Bukti browser memakai API sintetis di memori. Persistensi server nyata, OAuth nyata, perangkat Android/iOS dan pembaca layar fisik tetap **NOT VERIFIED**.

## 1. Handover

- Folder aplikasi `LANJUT - App` adalah repositori Git sendiri. Branch dan HEAD sama dengan yang dicatat 05A, 79 entri `git status` sebelum pekerjaan, sesuai 05A.
- Sumber temuan: [05A](05A-ANTIGRAVITY-INDEPENDENT-REVIEW.md). Acuan pola: [04D](../redesign-04/04D-RELIABILITY-CLOSURE.md) dan [ACTIVE-ROUTE-MATRIX](ACTIVE-ROUTE-MATRIX.md).
- Sebelum edit, versi awal sembilan berkas produk disalin ke luar repositori. Saat memotret "sebelum", berkas ditukar sementara ke salinan awal lalu dipulihkan. Kondisi akhir dibandingkan byte demi byte dengan versi 05B dan identik.

## 2. Matriks

| ID | Prioritas | Status | Akar masalah | Bukti utama |
|---|---|---|---|---|
| REV05-01 | P1 | **Ditutup (web, API sintetis)** | Validasi 04D hanya ada di tiga hook. `useArahSaya`, `useJejakWaktuV2`, `useLangkahSayaV2` dan `useProdi` memakai `apiFetch` tanpa pemeriksaan, padahal kunci cache `['jalur_tujuan', ...]` dipakai bersama. Subkunci `perjalanan` dan `riwayat:*` di `useJalurSayaV2` juga tidak diperiksa. | Tiga TypeError 05A direproduksi persis sebelum perbaikan dan hilang sesudahnya. Tiap payload cacat kini menghasilkan galat dan Coba lagi, lalu pulih saat respons valid. 39 tes baru. |
| REV05-02 | P1 | **Ditutup** | Dua penyebab. (a) `daftarJalur` tidak diteruskan ke `jalurPenyaringKartu` dan `daftarLabelJalurProfilV2`. (b) Heuristik "id mentah bocor" membandingkan nama dan id tanpa peka huruf besar-kecil, jadi nama resmi `Bekerja` untuk id `bekerja` dianggap bocor. | Sebelum: tiga chip dan tiga label profil semuanya `Belum bisa dipilih`. Sesudah: `Melanjutkan`, `Bekerja`, `Wirausaha`. Jalur draf atau tak dikenal tetap netral dan tidak dapat dipilih. |
| REV05-03 | P1 | **Ditutup** | `s.pil` tidak punya batas lebar dan `Teks` di dalamnya tidak boleh menyusut, jadi satu baris panjang melebihi kontainer. | Sebelum: tepi kanan pil di 530 px pada viewport 390 dan 360. Sesudah: 370 dan 340, `scrollWidth` sama dengan viewport. |
| REV05-04 | P2 | **Ditutup** | `FormRefleksiV2` memakai `judulKecil` (H3) untuk judul kartu, tidak ada `<h1>`. | `h1` 0 menjadi 1 di 390 dan 1280. Ukuran visual tetap 17 px. |
| REV05-05 | P2 | **Sebagian**: 2 hijau, 3 didokumentasikan | Lihat bagian 5. | Lima kegagalan dianalisis satu per satu. |

## 3. Perubahan per temuan

### REV05-01 Keandalan API lintas hook

Pola 04D diekstrak menjadi satu pemeriksa agar semua hook yang berbagi kunci cache memvalidasi sama.

- `lib/responsSah.ts` (baru, murni): `daftarJalurSah`, `daftarPilihanJalurSah`, `daftarTujuanSah`, `riwayatTujuanSah`, `perjalananSah`, `daftarProdiSah`, `pemeriksaJalurTujuan(subkunci)`. Hanya field yang dibaca layar diperiksa. Daftar kosong yang sah (`[]`, `{ tujuan: [] }`) lolos.
- `hooks/ambilResponsSah.ts` (baru): GET lalu periksa. Respons cacat dilempar sebagai `ApiError(502, …, 'RESPONS_TIDAK_SAH')`. Tidak pernah diubah menjadi data kosong. Kegagalan jaringan dan galat HTTP diteruskan apa adanya, jadi keempat keadaan tetap terpisah: memuat, kosong sah, respons tidak sah, jaringan gagal.
- Dipakai di `useArahSaya`, `useJejakWaktuV2`, `useLangkahSayaV2` (jalur, pilihan, tujuan, perjalanan), `useJalurSayaV2` (semua subkunci, termasuk `perjalanan` dan `riwayat:*`, menggantikan pemeriksaan inline 04D) dan `useProdi`.
- Endpoint, payload kirim, `enabled`, `retry` dan saklar tidak diubah.
- Langkah Saya: `GET /butir-pribadi` yang gagal validasi sudah ditolak oleh 04D dan `LangkahSayaV2` sudah merender `KeadaanGalat` dengan `onCobaLagi={data.muatUlang}`. **Klaim 05A "tidak ada Coba lagi" tidak bisa direproduksi.** Pada payload `{}`, kerangka muat tampil sekitar satu detik (satu retry otomatis `QueryProvider`), lalu galat dan Coba lagi muncul, baik pada kode awal maupun sesudah. Dugaan: pengamatan 05A diambil di dalam jendela retry itu. Perilakunya kini dikunci tes dan dibuktikan di browser. Galat prodi punya Coba lagi sendiri di modal riset dan tidak menghapus data langkah.

Bukti browser (viewport 390, API sintetis, tunggu 6,5 detik):

| Skenario | Sebelum | Sesudah |
|---|---|---|
| `/arah-saya`, `GET /tujuan` = `{"tujuan":[null]}` | `TypeError: Cannot read properties of null (reading 'status')`, halaman kosong | Galat + Coba lagi. Klik: data tujuan dan langkah tampil |
| `/jejak-waktu`, `GET /tujuan/perjalanan` = `{}` | `perjalananQuery.data is not iterable`, halaman kosong | Galat + Coba lagi. Klik: halaman pulih |
| `/langkah-saya`, `GET /konten/prodi` = `{}` | `daftar is not iterable`, halaman kosong | Tidak crash, langkah tampil. Di modal riset: galat + Coba lagi, klik: daftar prodi tampil. Filter tujuan yang dipilih tetap terpilih |
| `/langkah-saya`, `GET /butir-pribadi` = `{}` | Galat + Coba lagi (sudah ada) | Sama, klik: data pulih |
| `/langkah-saya`, `GET /butir-pribadi` putus jaringan | Galat + Coba lagi | Sama, klik: data pulih |
| `/butir-pribadi` = `[]`, semua payload valid | Keadaan kosong / data biasa | Tidak berubah. Tidak ada keberhasilan palsu |

### REV05-02 Ketersediaan jalur

- `lib/jelajahV2.ts`: `ChipPenyaringJalur` memperoleh `tersedia` (true hanya bila jalur ada di daftar resmi yang disetujui). `labelJalurProfilV2`: bila daftar resmi sudah dimuat (walau kosong) ia satu-satunya penentu. Tanpa daftar, nama dari server dipakai (server `/discover/profil` hanya mengirim nama jalur disetujui, K37) dan id mentah tetap disamarkan bila nama persis sama dengan id (peka huruf besar-kecil, setelah trim) atau kosong.
- `JelajahV2.tsx` dan `ProfilEksplorasiV2.tsx` meneruskan daftar resmi dari `useDaftarJalurV2()`. Hook itu tetap hanya aktif bila saklar jalur dan navigasi v2 menyala, jadi tidak ada bypass saklar. Chip jalur yang tidak tersedia atau belum terverifikasi tetap netral dan `nonaktif` (saringan lama tetap bisa dilepas agar pengguna tidak terkunci).
- Bukti: `discover` memakai kartu `melanjutkan`, `bekerja`, `wirausaha`. Sebelum: tiga chip `Belum bisa dipilih`. Sesudah: tiga nama resmi, klik `Bekerja` memilih chip dan menyaring ke satu kartu. Dengan `wirausaha` berstatus draf dan satu id tak dikenal: chip `Bekerja` aktif, dua chip netral dengan `aria-disabled`, teks draf "Rahasia" tidak bocor. `discover-profil`: `Jalur: Melanjutkan, Bekerja, Wirausaha` (sebelumnya tiga `Belum bisa dipilih`).
- Catatan kontrak: `jelajah-v2.test.js` memeriksa baris `daftarLabelJalurProfilV2(profil.jalur)` secara literal. Karena perbaikan memang menambah argumen kedua, assertion itu diperbarui ke bentuk baru. Kasus kebocoran id mentah di tes tersebut tetap lulus tanpa diubah.

### REV05-03 Pil filter tujuan panjang

- `LangkahSayaV2.tsx`: `s.pil` mendapat `maxWidth: '100%'`, teks pil `flexShrink: 1`, `baris={2}` dan `rata="center"`. Elipsis hanya setelah dua baris. Tidak ada tinggi tetap. Warna, padding dan token tidak diubah.
- Nama lengkap tetap ada sebagai `aria-label` Sentuh (diverifikasi sama persis dengan judul penuh). Pil tetap dapat dipilih lewat klik dan Spasi.
- Bukti (tunggu 3,5 detik agar animasi masuk langit selesai):

| Viewport | Tepi kanan pil sebelum | Sesudah | `scrollWidth` / viewport sesudah |
|---|---|---|---|
| 390 | 530 | 370 | 390 / 390 |
| 360 | 530 | 340 | 360 / 360 |
| 390, font 130% (simulasi) | 673 | 370 | 390 / 390 |
| 360, font 130% (simulasi) | 673 | 340 | 360 / 360 |
| 1280 | 1017 | 1017 (satu baris, tinggi 48) | 1280 / 1280 |

  Judul 140 karakter di 360 px, 390 px terang dan 390 px gelap: pil di dalam kontainer, dua baris dan elipsis, `scrollWidth` sama dengan viewport. Font 130% disimulasikan dengan mengalikan ukuran font dan tinggi baris teks di DOM, karena RN Web tidak membaca skala font OS. `fontScale` sistem sungguhan di perangkat: NOT VERIFIED.

### REV05-04 Heading `/discover-refleksi`

`FormRefleksiV2` memakai `Teks varian="h1"` untuk judul kartu, dengan gaya ukuran `judulKecil` yang sama seperti sebelumnya, sehingga tampilan tidak berubah. Di web menjadi `<h1>`, di native `accessibilityRole="header"`. Tidak ada heading visual baru. Baris "Tulis Refleksi" tetap milik app bar dan bukan heading (`Teks varian="label"`). Bukti: `h1` 0 menjadi 1 pada 390 dan 1280, `<h1>` bernilai judul kartu, ukuran komputasi 17 px.

## 4. Berkas yang diubah

| Berkas | Jenis |
|---|---|
| `lib/responsSah.ts` | Baru |
| `hooks/ambilResponsSah.ts` | Baru |
| `hooks/useArahSaya.ts`, `hooks/useJejakWaktuV2.ts`, `hooks/useLangkahSayaV2.ts`, `hooks/useJalurSayaV2.ts`, `hooks/useProdi.ts` | REV05-01 |
| `lib/jelajahV2.ts`, `components/screens/v2/JelajahV2.tsx`, `components/screens/v2/ProfilEksplorasiV2.tsx` | REV05-02. `JelajahV2.tsx` juga REV05-04 |
| `components/screens/v2/LangkahSayaV2.tsx` | REV05-03 |
| `server/tests/stabilisasi-05b.test.js` | Baru, 39 tes |
| `server/tests/redesign-01d.test.js`, `server/tests/redesign-02-kelompok1.test.js`, `server/tests/jelajah-v2.test.js` | Pembaruan kontrak (bagian 5 dan REV05-02) |
| `docs/redesign-05/05B-*` | Laporan, screenshot, skrip harness |

Tidak disentuh: backend, schema, kontrak API, Expo SDK, saklar fitur, konfigurasi produksi, `.env`.

## 5. REV05-05 Lima kegagalan tes

Penghitungan 05A "dua di `redesign-01d`" ternyata satu di `redesign-01d.test.js` dan satu di `redesign-02-kelompok1.test.js`. Keduanya berpenyebab sama. Keduanya dijalankan pada suite 05A.

| # | Tes | Expected | Actual | Putusan | Tindakan |
|---|---|---|---|---|---|
| 1 | `redesign-01d`: app bar transparan hanya di halaman berlangit | `RUTE_LANGIT` tanpa `/discover` | `/discover` ada | **Kontrak sah berubah.** Task 04B memindahkan Jelajah ke `HalamanLangit` ([04B-LAPORAN](../redesign-04/04B-LAPORAN.md)), dan app bar harus melayang di atasnya | Daftar yang diharapkan ditambah `/discover`, ditambah pemeriksaan bahwa `JelajahV2` memakai `<HalamanLangit>` |
| 2 | `redesign-02-kelompok1`: Jelajah tidak memakai app bar melayang | `/discover` tidak ada di `RUTE_LANGIT` | ada | **Tes usang**, sebab sama dengan nomor 1 | Diganti: hanya `/discover` yang masuk, tidak ada rute `/discover-*` lain, dan `BidangV2` serta `ProfilEksplorasiV2` tidak berkepala langit. Ini lebih ketat dari sebelumnya |
| 3 | `alur-masuk-v2`: Persetujuan ortu/wali tidak disentuh alur v2 | `TampilanAkunV2.tsx` tidak cocok `/persetujuan\|ortu\|bolehPakaiAi/i` | Baris 238 membaca `data.ortu_wali_aktif` untuk menampilkan "Sudah/Belum" | **Tes usang dari sisi cakupan**: ia memindai seluruh folder `components/screens/v2`, padahal tujuannya alur masuk. Bukan regresi: layar Akun hanya menampilkan status, tidak menyentuh rute atau gerbang | **Tidak diubah** |
| 4 | `alur-masuk-v2`: semua teks layar v2 dari `lib/alurMasukV2.ts` | Tanpa JSX text atau atribut teks tertulis langsung | `ProfilEksplorasiV2.tsx` 2 teks dialog hapus, `TampilanAkunV2.tsx` 24 label | **Drift cakupan**, bukan regresi fungsi. Teks tertulis langsung berarti lolos dari daftar teks gerbang rilis | **Tidak diubah** |
| 5 | `alur-masuk-v2`: tanpa warna/jarak tertulis langsung | Tanpa angka literal pada kunci ukuran | `LatarLangit.tsx` 420 dan 520, `PilihModeTampilanV2.tsx` 1, `ProfilEksplorasiV2.tsx` 120 dan 105, `TampilanAkunV2.tsx` 96 dan 112 | **Drift cakupan.** Ilustrasi dan elemen sr-only memang berukuran tetap | **Tidak diubah** |

**Mengapa nomor 3 sampai 5 tidak diperbaiki.** Memindahkan 26 teks ke `lib/*` menyentuh tata kelola teks (daftar gerbang rilis dan persetujuan PO). Menyempitkan pemindaian ke berkas alur masuk saja melonggarkan tes, yang dilarang. Dua-duanya di luar cakupan 05B. Sebelum dan sesudah pekerjaan ini, pemindai independen memberi hasil identik (empat berkas yang sama, jumlah pelanggaran sama), jadi 05B tidak menambah pelanggaran tersembunyi di balik tiga tes yang berhenti di pelanggaran pertama. Hash tiga berkas awal sudah dicocokkan di [04B](../redesign-04/04B-LAPORAN.md).

**Usulan penyelesaian untuk PO dan pemilik tes (keputusan, bukan implementasi 05B):**
1. Pisahkan daftar `KODE_V2` menjadi `ALUR_MASUK_V2` (aturan ketat saat ini) dan layar v2 lain. Untuk Akun, pertahankan larangan `/persetujuan` dan `bolehPakaiAi` dan izinkan hanya pembacaan `ortu_wali_aktif`.
2. Pindahkan teks dialog hapus `ProfilEksplorasiV2` dan 24 label `TampilanAkunV2` ke `lib/jelajahV2.ts` dan `lib/akunPrivasiV2.ts` agar terdaftar di gerbang rilis, setelah teksnya ditinjau PO.
3. Beri token pada ukuran ilustrasi (`LatarLangit`, `ProfilEksplorasiV2`, `TampilanAkunV2`) atau tandai secara eksplisit sebagai pengecualian ilustrasi di tes.

## 6. Hasil pengujian

| Pemeriksaan | Hasil |
|---|---|
| TypeScript `npx tsc --noEmit --pretty false` | **PASS** (setelah semua perubahan) |
| Tes terarah REV05-01 sampai 04: `stabilisasi-05b.test.js` | **39/39 PASS**. Empat kasus REV05-02 gagal bila `lib/jelajahV2.ts` dikembalikan ke versi awal (tes benar-benar mendeteksi regresi) |
| Tes yang disesuaikan: `redesign-01d` + `redesign-02-kelompok1` | **15/15 PASS** |
| `jelajah-v2.test.js` | **14/14 PASS** |
| Suite regresi 04D (8 berkas: jelajah-v2, jelajah-bidang, discover-app, jalur-saya-v2, navigasi-049, responsif-web-045, restore-v1-arah-saya, alur-masuk-v2) | **118/121**. Tiga gagal = baseline `alur-masuk-v2` yang sama persis dengan 04C/04D, tidak ada tambahan. Jumlah 121 mengikuti isi berkas saat ini. Angka 132 dari 04D tidak bisa direproduksi karena daftar berkasnya tidak tercatat |
| Suite lintas layar 05A (redesign-01d, 02-kelompok1, 02-kelompok2, 03, 03b, pembuka-kelinci, akun-privasi-v2, jejak-waktu-langkah-saya-v2, mode-gelap-v2, core-journey-01, arah-saya-01a, 01b) | **132/132 PASS** (lima kegagalan 05A: dua hijau, tiga di baris sebelumnya) |
| Tes lain yang menyebut berkas terdampak (alat-belajar-saklar-040, jejak-waktu-langkah-saya-042, navigasi-v2, perbaikan-kritis-048, perbaikan-mode-gelap-039, refinement-051, web-fungsional-046) | 83/84. **Satu kegagalan sudah ada sebelum 05B**: `jejak-waktu-langkah-saya-042.test.js` "≤ 40 kata", Jejak Waktu kosong kelas 12 berisi 41 kata. Hanya membaca `lib/jejakWaktuV2.ts`, yang tidak berubah terhadap HEAD dan tidak disentuh 05B. Tidak ditangani karena di luar lima temuan |
| `server-hapus-samarkan-035.test.js` | **Tidak dijalankan.** Tes ini membuka koneksi database (`./bantuan`), sedangkan 05B dilarang menyentuh database |
| Browser smoke, 8 rute terdampak × (360 terang, 390 gelap, 1280 terang) | **24/24**: 0 pageerror, `scrollWidth` sama dengan viewport, tepat satu `h1` per halaman |
| Core journey Jelajah ke Arah Saya (API sintetis) | **PASS**: Kuliner, tiga jalur, Bekerja, Jadikan tujuan, Simpan (1 POST tujuan), centang dan tambah (2 POST butir), Lihat di Arah Saya. Tujuan "Bekerja di dapur 0/2 langkah" dan Langkah berikutnya tampil |

Cara bukti browser dibuat: server dev `npm run web:jelajah` (isolasi `.env`, saklar uji internal), Chromium lokal lewat `playwright-core` yang dipasang di folder sementara di luar proyek. Semua panggilan `http://localhost:4000/api/v1/**` dicegat dan dijawab dari memori. Tidak ada server API atau database yang disentuh. Server dev yang saya mulai sudah dihentikan.

Screenshot sebelum/sesudah ada di [05B-screenshots](05B-screenshots/) (29 berkas):

- REV05-02: [Jelajah 390 sebelum](05B-screenshots/rev05-02-sebelum-discover-390x844.png), [sesudah](05B-screenshots/rev05-02-sesudah-discover-390x844.png), [1280 sebelum](05B-screenshots/rev05-02-sebelum-discover-1280x800.png), [sesudah](05B-screenshots/rev05-02-sesudah-discover-1280x800.png), [Profil sebelum](05B-screenshots/rev05-02-sebelum-profil-390x844.png), [sesudah](05B-screenshots/rev05-02-sesudah-profil-390x844.png), [jalur tidak tersedia](05B-screenshots/rev05-02-sesudah-discover-tidak-tersedia-390x844.png).
- REV05-03: [390 sebelum](05B-screenshots/rev05-03-sebelum-390x844.png), [sesudah](05B-screenshots/rev05-03-sesudah-390x844.png), [360 sebelum](05B-screenshots/rev05-03-sebelum-360x640.png), [sesudah](05B-screenshots/rev05-03-sesudah-360x640.png), [font 130% sebelum](05B-screenshots/rev05-03-sebelum-390x844-font130.png), [sesudah](05B-screenshots/rev05-03-sesudah-390x844-font130.png), [desktop sebelum](05B-screenshots/rev05-03-sebelum-1280x800.png), [sesudah](05B-screenshots/rev05-03-sesudah-1280x800.png), [judul sangat panjang](05B-screenshots/rev05-03-sesudah-panjang-360x640-terang.png), [mode gelap](05B-screenshots/rev05-03-sesudah-panjang-390x844-gelap.png).
- REV05-01 dan REV05-04: berkas `rev05-01-*` dan `rev05-04-*` di folder yang sama.
- Skrip harness dapat dijalankan ulang oleh 05C dari [05B-harness](05B-harness/) (jalur Chrome di `harness.js` perlu disesuaikan, dan `playwright-core` perlu dipasang di luar proyek).

## 7. Risiko tersisa

1. **Cakupan validasi.** Validasi hanya untuk hook yang disebut 05A. Hook lain yang memakai pola `apiFetch` tanpa pemeriksaan masih bisa crash pada payload cacat. Saat menyusun harness, `GET /konten/checklist` yang dibalas array membuat `useArahSaya` jatuh pada `butirUmum.data?.kategori.flatMap` (`useButirDaftarPeriksa`). Kandidat 05C atau tugas lanjutan: `useButirDaftarPeriksa`, `useKemajuan`, `useEventSekolah`, `useMapel`, `useTahapanLinimasa`, `useProfilEksplorasiV2`.
2. **Pemeriksa hanya memeriksa field yang dibaca layar.** Payload yang field kritisnya benar tetapi field lain rusak tidak ditolak. Ini disengaja agar tidak menolak data server yang valid.
3. **Satu GET `/jalur-minat` tambahan** muncul di Jelajah dan Profil Eksplorasi bila saklar jalur menyala (cache React Query dipakai bersama halaman lain). Bila saklar jalur mati, chip jalur tidak bisa diverifikasi dan tampil netral serta nonaktif. Kartu server saat ini tidak membawa `jalur_minat_id`, jadi chip belum muncul pada data nyata.
4. **Heuristik profil tanpa daftar resmi** kini peka huruf besar-kecil. Server yang mengirim nama berbeda hanya huruf besar-kecilnya dari id mentah akan lolos. Daftar resmi, bila sudah dimuat, selalu menang.
5. **Teks galat baru** `Data program studi belum bisa dibaca. Coba lagi.` belum melewati peninjauan teks PO.
6. **Retry otomatis** satu kali untuk respons tidak sah (502) memperpanjang kerangka muat sekitar satu detik sebelum galat tampil. Tidak diubah karena `QueryProvider` bersifat global.
7. **Font 130%** hanya disimulasikan di web. Persistensi server nyata, OAuth nyata, perangkat Android/iOS, TalkBack dan VoiceOver: **NOT VERIFIED**.
8. **Kegagalan lama di luar lima temuan:** tiga baseline `alur-masuk-v2` (bagian 5), satu tes 42 kata (`jejak-waktu-langkah-saya-042`), dan gerbang rilis tetap `BELUM BOLEH BUILD` (tidak diubah).
9. `VIS03-06` dan backlog P2 lain dari 05A tidak disentuh.

## 8. Rekomendasi untuk verifikasi independen 05C

1. Ulangi tiga TypeError 05A pada `/arah-saya`, `/jejak-waktu`, `/langkah-saya` dengan payload yang sama, **tunggu sedikitnya 6 detik** (satu retry otomatis) sebelum menilai, lalu klik Coba lagi dan pastikan data pulih.
2. Untuk `/butir-pribadi` = `{}`, tinjau apakah jeda satu detik kerangka muat dapat diterima. Bila tidak, putuskan apakah retry perlu dimatikan khusus untuk `RESPONS_TIDAK_SAH`.
3. Uji payload rusak lain yang tidak saya coba, terutama field kritis rusak sebagian dan `riwayat:*` pada Jalur Saya.
4. Verifikasi REV05-02 dengan data resmi yang sebenarnya dan dengan saklar jalur mati. Pastikan tidak ada jalur draf yang dapat dipilih.
5. Ukur REV05-03 dengan `fontScale` sistem asli di Android dan iOS, bukan simulasi DOM, termasuk pembaca layar membacakan nama penuh pil.
6. Putuskan bersama PO nasib tiga tes baseline sesuai usulan di bagian 5.
7. R7 (persistensi nyata) dan native UAT tetap perlu dijalankan sebelum penerimaan penuh.

## 9. Kepatuhan batas

Tidak ada perubahan backend, schema, kontrak API, Expo SDK, saklar fitur atau konfigurasi produksi. Tidak ada koneksi ke database atau server produksi. Pekerjaan lokal Codex dipertahankan. Tidak ada commit, push, merge, stash, reset atau deploy. 05C tidak dimulai.
