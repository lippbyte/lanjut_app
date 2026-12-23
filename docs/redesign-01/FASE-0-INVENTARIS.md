# LANJUT-UI-REDESIGN-01, Fase 0: Fondasi dan Inventaris

Disusun 15 Desember 2026. Status: **DRAF untuk penerimaan Product Owner**. Semua teks baru tetap DRAF.
Prinsip kerja: mockup adalah acuan estetika; kode sumber dan kontrak produk adalah acuan kebenaran fungsi.

## 0. Keadaan repositori saat Fase 0

| Hal | Nilai |
|---|---|
| Cabang | `lanjut-ui-01b-arah-saya` |
| HEAD | `fab11b1` (Restore v1) |
| Belum di-commit, bukan milik redesain | `BidangV2.tsx`, `GridResponsifV2.tsx`, `JelajahV2.tsx` (diubah), `JelajahUI.tsx` (baru). Tidak disentuh. |
| Belum dilacak (dokumen eksplorasi) | `docs/visual-exploration-01/`, `docs/visual-exploration-02/` |
| Push / merge / deploy | tidak ada |

## 1. Inventaris rute (dihitung dari kode, bukan dari perkiraan 27 sampai 35)

`app/` berisi 46 berkas `.tsx`. Dikurangi 3 `_layout` dan `+html`, `+not-found`, tersisa **41 rute yang merender isi**:
35 di grup `(app)`, 2 di `(auth)`, 4 di akar (`index`, `kebijakan-privasi`, `masuk-google`, `galeri-komponen`).

Di luar rute ada layar yang dipasang oleh layout sebagai gerbang atau pengantar (bukan rute sendiri):
`BuatSandiBaruScreen`, `IsiKelasScreen` (dua gerbang: kelas dan jenis sekolah), `PromptKebijakan` / `PromptKebijakanV2`,
`GerbangArahV2` (kecenderungan arah, juga dibuka sebagai dialog dari Arah Saya), `PengantarV2` dan `OnboardingScreen` (di layout `(auth)`),
`LewatiKontenAuthV2`, `DialogV2`, `PilihModeTampilanV2`.

Saklar (`lib/fiturApp.ts`, semua default MATI): `navigasiV2`, `alurMasukV2`, `modeGelap`, `discover`, `jalurTujuan`, `portofolio`, `kelolaDataAkun`, `alatBelajar`, `mikrofonNgobrol`.
Status memakai istilah: **aktif** (selalu ada di v2), **sebagian** (ada, tapi bergantung saklar), **tertutup** (rute dialihkan ke `/arah-saya` bila saklar mati), **rencana**.

### 1.1 Grup (app): 35 rute

| # | Rute | Komponen | Tujuan pengguna | Status | Data / hook | Tipe | Mockup | Risiko migrasi | Prioritas |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/arah-saya` | `ArahSayaV2` + `ArahSayaUI` | Ke mana aku menuju, apa langkah berikutnya | aktif (v2) | `useArahSaya` (`/jalur-minat`, `/jalur-minat/saya`, `/tujuan`, butir pribadi, kemajuan, event, linimasa) | utama | 01 | sedang (satu layar, sudah bergaya v1) | **Fase 1** |
| 2 | `/langkah-saya` | `LangkahSayaV2` (2233 baris) | Daftar langkah, tandai selesai, tambah | aktif | `useLangkahSayaV2` | utama + modal | 05 | tinggi (berkas terbesar) | Fase 2 |
| 3 | `/jejak-waktu` | `JejakWaktuV2` | Linimasa resmi dan langkah berwaktu | aktif | `useJejakWaktuV2` | utama | tidak ada | sedang | Fase 2 |
| 4 | `/jalur-tujuan` | `JalurSayaV2` (1656) / `JalurTujuanScreen` | Pilih jalur, kelola tujuan | sebagian (`jalurTujuan`) | `useJalurSayaV2`, `useJalurTujuan` | utama | 04 | tinggi | Fase 2 |
| 5 | `/jalur-tujuan-tulis` | `TujuanTulisV2` / `TujuanTulisScreen` | Tulis atau ubah tujuan | sebagian (`jalurTujuan`) | `useJalurSayaV2` | formulir | 06 | sedang | Fase 2 |
| 6 | `/discover` | `JelajahV2` / `DiscoverScreen` | Jelajah bidang dan profesi | sebagian (`discover`) | `useJelajahV2`, `useDiscover` | utama | 02 | tinggi, ada perubahan Jelajah belum di-commit | Fase 3 |
| 7 | `/discover-bidang` | `BidangV2` | Detail satu bidang | sebagian (`discover`, v2 saja) | `useJalurSayaV2`, butir pribadi | detail | 03 | tinggi, berkas Jelajah belum di-commit | Fase 3 |
| 8 | `/discover-rencana` | `RencanaBidangV2` | Menjadikan bidang sebagai tujuan | sebagian (`discover` + `jalurTujuan`) | `useJalurSayaV2` | detail / modal | 03 (bagian "Jadikan tujuan") | sedang | Fase 3 |
| 9 | `/discover-profil` | `ProfilEksplorasiV2` / `ProfilEksplorasiScreen` | Profil eksplorasi milikku | sebagian (`discover`) | `useJelajahV2` | detail | tidak ada | sedang | Fase 3 |
| 10 | `/discover-refleksi` | `RefleksiJelajahV2` / `RefleksiScreen` | Refleksi setelah jelajah | sebagian (`discover`) | `useJelajahV2` | formulir | tidak ada | sedang | Fase 3 |
| 11 | `/portofolio` | `RekamJejakDaftarV2` / `PortofolioDaftarScreen` | Daftar Rekam Jejak | sebagian (`portofolio`) | `useRekamJejakV2` | utama | 09 | sedang | Fase 4 |
| 12 | `/portofolio-tulis` | `RekamJejakTulisV2` | Tulis butir | sebagian (`portofolio`) | `useRekamJejakV2` | formulir | tidak ada | sedang | Fase 4 |
| 13 | `/portofolio-butir` | `RekamJejakDetailV2` | Detail butir | sebagian (`portofolio`) | `useRekamJejakV2` | detail | tidak ada | sedang | Fase 4 |
| 14 | `/akun` | `AkunPrivasiV2` (782) / `AkunScreen` | Akun, privasi, mode tampilan | aktif (v2 penuh bila `kelolaDataAkun`) | `useDataAkun`, `usePersetujuan`, `useUbahProfil` | utama | tidak ada | tinggi | Fase 5 |
| 15 | `/hapus-akun` | `HapusAkunV2` / `HapusAkunScreen` | Hapus akun | sebagian (`kelolaDataAkun`) | `useDataAkun` | formulir | tidak ada | rendah | Fase 5 |
| 16 | `/terima-kebijakan` | `TerimaKebijakanV2` / `TerimaKebijakanScreen` | Terima kebijakan privasi | aktif | `usePersetujuan` | formulir | tidak ada | rendah | Fase 5 |
| 17 | `/arsip` | `ArsipScreen` (v1) | Arsip belajar | tertutup bila `alatBelajar` mati | `useKartu`, `useMapel` | utama | 08 | sedang (v1 penuh) | Fase 4 |
| 18 | `/arsip-tulis` | `ArsipTulisScreen` | Tulis kartu arsip | tertutup | `useKartu` | formulir | tidak ada | sedang | Fase 4 |
| 19 | `/arsip-kartu` | `ArsipKartuScreen` | Detail kartu | tertutup | `useKartu` | detail | tidak ada | rendah | Fase 4 |
| 20 | `/arsip-modul` | `ArsipModulScreen` | Modul belajar | tertutup | `useModul` | utama | tidak ada | sedang | Fase 4 |
| 21 | `/arsip-modul-unggah` | `ArsipModulUnggahScreen` | Unggah modul | tertutup | `useModul` | formulir | tidak ada | sedang | Fase 4 |
| 22 | `/latihan` | `LatihanScreen` (356) | Latihan soal | tertutup | `useLatihan`, `useModul`, `useKartu` | utama | tidak ada | tinggi | Fase 4 |
| 23 | `/latihan-riwayat` | `LatihanRiwayatScreen` | Riwayat latihan | tertutup | `useLatihan` | utama | tidak ada | rendah | Fase 4 |
| 24 | `/level-in` | `LevelInScreen` | Cek level | tertutup | `useLevelIn`, `useMapel` | utama | 07 | sedang | Fase 4 |
| 25 | `/ngobrol` | `NgobrolScreen` (583) | Ngobrol Bareng LANJUT (AI lewat server) | tertutup; terkunci bila `boleh_pakai_ai` salah | `usePersetujuan`, `useStatusNgobrol`, `useKartuBantuan` | utama | 10 (konsep) | tinggi (AI, kebijakan, mikrofon) | Fase 5, verifikasi dulu |
| 26 | `/persetujuan-ortu` | `KonfirmasiOrtuWaliScreen` | Konfirmasi orang tua/wali | tertutup | `usePersetujuan` | formulir | tidak ada | rendah | Fase 5 |
| 27 | `/jenjang-saya` | `JenjangSayaScreen` | Jenjang dan khusus SMK | tertutup | `useButirKhususSmk` | utama | tidak ada | sedang | Fase 5 |
| 28 | `/khusus-smk` | pengalihan ke `/jenjang-saya` | rute lama | tertutup | tidak ada | state | tidak ada | tidak ada | tidak diubah |
| 29 | `/pilih-mapel` | `PilihMapelScreen` (345) | Pilih mapel | tertutup | `useProdi`, `useProdiMapel`, kemajuan | utama | tidak ada | tinggi | Fase 5 |
| 30 | `/eksplorasi-tujuan` | `EksplorasiKampusScreen` | Eksplorasi kampus | tertutup | `useProdi` | utama | tidak ada | sedang | Fase 5 |
| 31 | `/cek-posisi` | `CekPosisiScreen` | Cek posisi | tertutup | `usePosisi` | utama | tidak ada | rendah | Fase 5 |
| 32 | `/gaya-belajar` | `GayaBelajarScreen` | Gaya belajar | tertutup | `useUbahProfil` | formulir | tidak ada | rendah | Fase 5 |
| 33 | `/cerita-alumni` | `CeritaAlumniScreen` | Cerita alumni | tertutup | `useCeritaAlumni` | utama | tidak ada | rendah | Fase 5 |
| 34 | `/linimasa` | `LinimasaScreen` (600, beranda v1) | Beranda v1 | v1 saja; v2 mengalihkan ke `/arah-saya` | banyak hook | utama | tidak ada | tidak diubah | tidak diubah |
| 35 | `/daftar-periksa` | `DaftarPeriksaScreen` (v1) | Daftar periksa v1 | v1 saja; v2 mengalihkan ke `/langkah-saya` | `useButirPribadi`, `useKemajuan` | utama | tidak ada | tidak diubah | tidak diubah |

### 1.2 Grup (auth) dan akar: 6 rute

| Rute | Komponen | Status | Catatan | Prioritas |
|---|---|---|---|---|
| `/masuk` | `MasukV2` (saklar `alurMasukV2`) / `LoginScreen` | sebagian | | Fase 5 |
| `/daftar` | `DaftarV2` / `RegisterScreen` | sebagian | | Fase 5 |
| `/` (index) | pengalihan ke rute awal | state | `ruteAwalApp` | tidak diubah |
| `/kebijakan-privasi` | `KebijakanV2` / `KebijakanPrivasiScreen` | aktif | | Fase 5 |
| `/masuk-google` | `AuthUI` | aktif | pengalihan OAuth | Fase 5 |
| `/galeri-komponen` | galeri | khusus pengembang | bukan layar pengguna | tidak diubah |

### 1.3 Ringkasan

- 41 rute isi. Layar yang sudah v2: Arah Saya, Langkah Saya, Jejak Waktu, Jalur Saya, tulis tujuan, Jelajah (5 rute), Rekam Jejak (3), Akun, Hapus akun, Kebijakan, Masuk, Daftar.
- 17 rute Alat belajar masih layar v1 (token v1, huruf Source Sans di dalam bingkai v1).
- Jejak Waktu adalah tab nyata di v2 tetapi **tidak punya mockup**. Mockup juga tidak punya tab Jejak Waktu. Tab ini dipertahankan (kebenaran fitur menang atas mockup).
- Ngobrol: rute dan AI server benar-benar ada (LANJUT_051), tetapi tertutup di v2 kecuali `alatBelajar` menyala dan terkunci kecuali `boleh_pakai_ai`. Tombol tengah "Ngobrol" di mockup **tidak dipasang** di Fase 1.

## 2. Inventaris aset resmi

| Aset | Berkas | Dipakai? | Keterangan |
|---|---|---|---|
| Maskot biru (garis) | `assets/mascot-blue.png` 1048x1048 | ya | Kelinci bertoga, garis biru, latar transparan. Bukan kelinci berwarna seperti di mockup. |
| Maskot putih (garis) | `assets/mascot-white.png` 1048x1048 | ya (mode gelap app bar) | |
| Wordmark LANJUT | `assets/lanjut-wordmark.png` 1920x660 | ya | Tinta putih, wajib di kapsul navy pada mode terang. |
| Maskot AI biru/putih | `assets/maskot-ai-*.png` 192x192 | ya (v1, Ngobrol) | Ikon kecil. |
| Ikon app, adaptif, favicon, splash | `assets/icon.png` dan sejenis | ya | |
| Huruf | `assets/fonts/SourceSans3_*.ttf`, Poppins via `@expo-google-fonts/poppins` | ya | |
| Ikon | Phosphor lewat registri `components/v2/IkonV2.tsx` | ya | |

**Aset yang TIDAK ada (kebutuhan aset, tidak dibuat ulang dan tidak dipotong dari mockup):**

1. Ilustrasi latar hero (langit, awan, sekolah di bukit berjalan berkelok) untuk Arah Saya, Jelajah, Jalur Saya.
2. Varian maskot berwarna dan berpose (mengintip kartu, membaca, bersulang). Maskot resmi hanya satu pose garis.
3. Ilustrasi keadaan kosong per layar (belum ada tujuan, belum ada langkah, belum ada arsip).
4. Ilustrasi kartu bidang (gambar kuliner, teknologi, dan seterusnya) untuk Jelajah.
5. Wordmark varian gelap (saat ini putih saja; kapsul navy menutup kekurangannya).

Keputusan Fase 1: hero memakai gradien palet resmi dan maskot resmi. Dekorasi awan dibuat dari bentuk vektor sederhana (lingkaran transparan, satu SVG kecil) sebagai **dekorasi sementara**, bukan ilustrasi final, mudah dicabut. Ilustrasi sekolah dan bukit tidak dibuat.

## 3. Matriks acuan: mockup ke layar nyata

| Mockup | Layar nyata | Elemen konsep yang TIDAK disalin | Catatan penyesuaian |
|---|---|---|---|
| 01 Arah Saya | `/arah-saya` | progres "70%", teks gelembung buatan, avatar, tombol tengah Ngobrol, lonceng notifikasi, kelinci berwarna, tiga ubin pintasan | Progres hanya "x/y langkah" dari data. Pintasan sudah ada di tab bar (keputusan 01B). |
| 02 Jelajah | `/discover` | kartu unggulan palsu, angka, cerita alumni palsu | Fase 3. Hanya bidang yang sudah terverifikasi. |
| 03 Detail Bidang | `/discover-bidang` | teks "Cocok untuk kamu jika..." tanpa bukti | Fase 3. Tidak ada klaim kecocokan. |
| 04 Jalur Saya | `/jalur-tujuan` | "Kenapa jalur ini cocok?" | Fase 2. Tiga jalur setara. |
| 05 Langkah Saya | `/langkah-saya` | persentase | Fase 2. |
| 06 Tulis Tujuan | `/jalur-tujuan-tulis` | teks tips buatan | Fase 2. |
| 07 Level-In | `/level-in` | statistik ringkasan, lencana | Fase 4. Tanpa angka karangan. |
| 08 Arsip Belajar | `/arsip` | daftar berkas contoh | Fase 4. |
| 09 Rekam Jejak | `/portofolio` | kartu statistik, pembuat CV | Fase 4. Pembuat CV tidak ada di kode. |
| 10 Ngobrol | `/ngobrol` | seluruh obrolan AI konsep | Fase 5. Verifikasi kemampuan nyata dulu. |
| 00 Papan eksplorasi | tidak ada | seluruhnya konsep | Hanya pembanding arah. |

### 3.1 Erratum (redesain 01B, 15 Des 2026): nama berkas acuan tidak sama dengan isi gambarnya

Tabel §3 di atas memakai **nomor berkas**. Saat 01B kesepuluh gambar dibuka satu per satu, dan enam di antaranya berisi layar lain dari yang dinamai berkasnya. Untuk Fase 2 sampai 4, pakai tabel ini, bukan kolom "Mockup" di §3.

| Berkas | Isi gambar sebenarnya | Layar nyata | Fase | Yang terlihat di gambar dan TIDAK disalin |
|---|---|---|---|---|
| `01_arah_saya` | Arah Saya (cocok) | `/arah-saya` | 1 | "70%", teks gelembung buatan, lonceng, kelinci berwarna, tombol tengah Ngobrol, tiga ubin yang sudah menjadi tab |
| `02_jelajah` | **Level-In** ("Ayo, Belajar Bersama!") | `/level-in` | 4 | streak 5 hari, 12 modul, 70%, 60%, "Rekomendasi khusus untukmu", Video, Quiz, Resume |
| `03_detail_bidang` | **Arsip Belajar** | `/arsip` | 4 | daftar berkas contoh (PDF, DOC, PPT, XLS) |
| `04_jalur_saya` | **Detail Bidang** (Teknik Informatika) | `/discover-bidang` | 3 | "Tips Lanjut: cocok buat kamu", "Cocok untuk kamu jika..." |
| `05_langkah_saya` | Langkah Saya (cocok) | `/langkah-saya` | 2 | "70%", prioritas dan tanggal contoh |
| `06_tulis_tujuan` | **Jelajah** | `/discover` | 3 | "Bidang Unggulan", Bisnis Digital dan Desain tanpa konten terverifikasi, foto "Cerita Alumni", tab Kampus dan Usaha |
| `07_level_in` | **Jalur Saya** | `/jalur-tujuan` | 2 | "Kenapa jalur ini cocok?" (klaim kecocokan), tahap jalur contoh |
| `08_arsip_belajar` | **Tulis Tujuan** | `/jalur-tujuan-tulis` | 2 | tips menulis tujuan buatan, contoh isian |
| `09_rekam_jejak` | Rekam Jejak (cocok) | `/portofolio` | 4 | avatar siswa, statistik 12/5/7/4, pembuat CV, sertifikat contoh |
| `10_ngobrol_konsep_belum_aktif` | Ngobrol (cocok) | `/ngobrol` | 5 | seluruh percakapan AI |

Dampak: bukan pada Fase 1 (Arah Saya memang `01`). Pembanding Fase 2 sampai 4 harus memakai berkas yang benar; dua pasang yang tertukar paling berbahaya (`02` dan `07`, `03` dan `08`).

## 4. Token dan komponen bersama

Sudah ada (dipakai ulang, tidak diganti): `warnaTerang`/`warnaGelap` (peran semantik), `ruang`, `radius`, `garis`, `elevasi.angkat`, `ukuran`, `gerak`, `tipografiPoppins`, `GayaHurufV1`, `Sentuh`, `Teks`, `Tombol`, `Ikon`, `KartuBeranda`, `ChipArah`, `BilahProgres`, `KosongBeranda`, `KerangkaArahSaya`, `Muncul`, `useUmpanTekan`, `AppBarV2`, `TabBarV2`.

Tambahan yang direncanakan untuk Fase 1 (semua lewat token, tanpa HEX di komponen):

| Token / komponen | Nilai / peran | Alasan |
|---|---|---|
| `radius.hero` = 28 | kartu hero dan lembar atas | Standar EDILAKSO: hero 28, kartu 24 (pengecualian komposisi hero dicatat) |
| `elevasi.melayang` | satu bayangan halus untuk tab bar melayang | Standar: bayangan hanya penegas, bernada teks |
| `tipografiPoppins.hero` 30/38 | sapaan hero | Hierarki editorial; H1 24 tetap untuk layar lain |
| `ukuran.maskotHero` | ukuran maskot pendamping | Satu sumber ukuran |
| Komponen `HeroArahSaya`, `MaskotPendamping`, `Awan` | hero + gelembung + dekorasi | Dipisah dari `ArahSayaV2` agar logika data tidak tercampur tampilan |

Peran warna baru: tidak ada yang direncanakan. Kartu "Langkah berikutnya" memakai gradien `aksen` ke `aksenTekan` dengan `teksPadaAksen` (pasangan itu sudah terdaftar di `PASANGAN`).

Komponen yang akan dipindah ke `components/v2/` saat dipakai layar kedua (Fase 2), bukan sebelumnya.

## 5. Fitur yang tidak tersedia (tidak dibuat demi mockup)

| Elemen mockup | Alasan tidak dipasang |
|---|---|
| Tombol tengah Ngobrol di tab bar | Rute tertutup bila `alatBelajar` mati; terkunci bila `boleh_pakai_ai` salah. Baru boleh bila rute tersedia dan terbukti. |
| Lonceng notifikasi | Tidak ada fitur notifikasi di kode. |
| Progres persentase | Tidak ada nilai persen di data; yang ada hitungan langkah. |
| Avatar, nama dari akun media sosial | Tidak ada. |
| Pembuat CV, sertifikat, lencana, statistik | Tidak ada di kode. |
| Ilustrasi berwarna | Aset resmi belum ada (bagian 2). |

## 6. Prioritas migrasi

1. **Fase 1**: shell (app bar, tab bar, token hero) + Arah Saya.
2. **Fase 2**: Jalur Saya, Langkah Saya, tulis tujuan, Jejak Waktu.
3. **Fase 3**: Jelajah (5 rute). Menunggu pekerjaan Jelajah yang belum di-commit selesai atau diputuskan PO.
4. **Fase 4**: Rekam Jejak (3), Arsip (5), Latihan (2), Level-In. Layar v1 harus ditulis ulang ke token v2.
5. **Fase 5**: Akun, Hapus akun, Kebijakan, Masuk, Daftar, Ngobrol, layar BK dan sisa Alat belajar.
6. **Fase 6**: audit konsistensi.

Risiko lintas fase: Alat belajar (17 rute) memakai token v1; sebelum Fase 4 selesai, layar itu tampil campuran. `SidebarV2` (tablet dan desktop) belum bergaya baru. Pekerjaan Jelajah belum di-commit berbagi berkas dengan Fase 3.

## 7. Cakupan Fase 1 (disetujui lewat instruksi PO)

Berkas yang akan disentuh: `theme/v2/token.ts`, `components/screens/v2/ArahSayaUI.tsx`, `ArahSayaV2.tsx`, `TabBarV2.tsx`, `AppBarV2.tsx` (bila perlu), satu berkas logika kecil untuk gelembung maskot (`lib/maskotArah.ts`), satu hook penyimpanan, dan satu berkas uji baru.
Tidak disentuh: `BidangV2.tsx`, `GridResponsifV2.tsx`, `JelajahV2.tsx`, `JelajahUI.tsx`, `eas.json`, versi Expo, skema basis data, rute baru.

Keadaan yang wajib: belum ada tujuan, tujuan tanpa langkah, memuat, galat, selesai.
