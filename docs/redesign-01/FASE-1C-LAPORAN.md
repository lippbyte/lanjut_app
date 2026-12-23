# LANJUT-UI-REDESIGN-01C, Fondasi Aset Visual dan Penerimaan Fase 1

Disusun 15 Desember 2026 untuk Product Owner. Fase 2 **tidak** dimulai.
Cabang `lanjut-ui-01b-arah-saya`. Tidak ada push, merge, atau deploy. API, basis data, `eas.json`, versi Expo, dan paket acuan tidak diubah.

## 0. Status dalam satu tabel

| Hal | Status |
|---|---|
| Tugas A, manifest referensi terkoreksi | selesai. 5 dari 11 berkas cocok namanya, 6 berisi layar lain |
| Tugas B, pustaka ilustrasi modular | selesai sebagai **spesifikasi**. Aset baru yang tersedia: **0** |
| Tugas C, hero berujung langit pucat | selesai di web terang dan gelap (kandidat `#E4F3F7`) |
| Tugas D, commit lokal terisolasi | dua commit kode dan satu commit dokumen (bagian 7), tanpa staging massal |
| Penerimaan native (HP Android, Expo Go) | **BELUM ADA. Native belum PASS.** Menunggu hasil dari HP Anda |
| Penerimaan visual terhadap mockup | **belum**. Ilustrasi belum ada (blocker aset) |
| Fase 2 | secara teknis siap, **belum diotorisasi** |

## 1. Tugas A: manifest referensi (output 1)

Berkas: `MANIFEST-REFERENSI-VISUAL.md` dan `.json`. Kesebelas gambar dibuka dan dibaca satu per satu; judul di dalam gambar dibandingkan dengan nama berkas, lalu rute dan saklar diambil dari kode.

| Berkas | Isi sebenarnya | Rute | Status fitur | Fase |
|---|---|---|---|---|
| `00_exploration_board` | papan tiga arah (A, B, C) | bukan layar | arah C diterima PO | tidak ada |
| `01_arah_saya` | Arah Saya (cocok) | `/arah-saya` | aktif | 1 |
| `02_jelajah` | **Level-In** | `/level-in` | tertutup (`alatBelajar` mati) | 4 |
| `03_detail_bidang` | **Arsip Belajar** | `/arsip` | tertutup (`alatBelajar` mati) | 4 |
| `04_jalur_saya` | **Detail Bidang** | `/discover-bidang` | sebagian (`discover`) | 3 |
| `05_langkah_saya` | Langkah Saya (cocok) | `/langkah-saya` | aktif | 2 |
| `06_tulis_tujuan` | **Jelajah** | `/discover` | sebagian (`discover`) | 3 |
| `07_level_in` | **Jalur Saya** | `/jalur-tujuan` | sebagian (`jalurTujuan`) | 2 |
| `08_arsip_belajar` | **Tulis Tujuan** | `/jalur-tujuan-tulis` | sebagian (`jalurTujuan`) | 2 |
| `09_rekam_jejak` | Rekam Jejak (cocok) | `/portofolio` | sebagian (`portofolio`, mati di peluncur uji) | 4 |
| `10_ngobrol_konsep_belum_aktif` | Ngobrol (cocok) | `/ngobrol` | tertutup, plus terkunci tanpa persetujuan AI | 5 |

Enam berkas yang tertukar tidak diganti nama dan paketnya tidak disentuh. Manifest memuat daftar "jangan disalin" (persentase, streak, lonceng, pembuat CV, tombol Ngobrol tengah, klaim kecocokan, foto alumni), perbedaan tab gambar dan aplikasi, serta aturan pakai. Pencarian `streak`, `notifikasi`, `buat cv`, dan `pembuat cv` di kode: 0 hasil, jadi tidak ada fitur yang ditiru tanpa dasar.
Satu tes kecil (`redesign-01c.test.js`) menjaga manifest: 11 nama unik, rute ada di `app/(app)`, enam berkas tertukar bertanda tidak cocok.

## 2. Tugas B: pustaka ilustrasi modular (output 2 dan 4)

Berkas: `PUSTAKA-ILUSTRASI-MODULAR-01C.md`. Isinya kit yang dirakit ulang, bukan satu gambar per layar.

| Kit | Isi | Berkas | Format | Varian gelap berkas |
|---|---|---|---|---|
| A Langit | A1 awan, A2 percikan | 2 | SVG, warna dari token | 0 |
| B Lanskap | B1 bukit, B2 bukit dan jalan, B3a sampai B3d empat bangunan | 6 | SVG berlapis | 0 |
| C Maskot | C1, C3, C9 (inti); C2, C4 (Fase 2); C5 (Fase 3); C6 sampai C8 (Fase 4) | 9 | PNG atau WebP beralfa | 0 (satu berkas, garis tepi putih 2 pt) |
| D Benda | D1 sampai D10 | 10 | SVG | 0 |
| E Merek | E1 wordmark berwarna | 1 | dari pemilik merek | tidak di lingkup |

Total 28 berkas, dibanding 39 berkas (25 aset dan 14 varian gelap) pada rencana 1B. Alasannya: semua kit selain maskot berupa vektor datar yang membaca warna dari token tema.
Pemakaian ulang: awan dan bukit dipakai di 10 dari 10 layar acuan; C3 melayani semua keadaan kosong; Kit D melayani kartu bidang, Detail Bidang, Arsip, Rekam Jejak, dan Jejak Waktu.

**Aset yang masih belum tersedia (output 4): semuanya.** Yang resmi dan ada hanya `mascot-blue.png`, `mascot-white.png`, `lanjut-wordmark.png`, dua ikon Ngobrol 192 px, dan ikon Phosphor. Yang berikut **TIDAK TERSEDIA** sampai penyedia menyerahkannya:

| Tingkat | Aset | Yang tertahan bila belum ada |
|---|---|---|
| 1 | A1, A2, B1, B2, B3a, C1, C9 | hero Arah Saya mendekati komposisi mockup. Sekarang: gradasi dengan awan vektor sementara dan maskot garis |
| 2 | C3, C2, C4, D1, D3, D5, dan B3b sampai B3d bila diputuskan | keadaan kosong yang layak, kepala layar Fase 2 |
| 3 | D2, D6 sampai D9, C5 | Jelajah dan Detail Bidang |
| 4 | C6 sampai C8, D4, D10 | Level-In, Arsip, Rekam Jejak |
| terpisah | E1 | app bar tanpa kapsul navy (kapsul sekarang berlabel `[PERLU DIKONFIRMASI]`) |

Perkiraan dampak performa (dihitung, **belum diukur**): hero Arah Saya Level 1 dengan SVG untuk lanskap dan raster hanya untuk C1 dan C9 menahan memori bitmap sekitar 0,47 MiB; bila semuanya dilukis raster sekitar 2,88 MiB. Berat berkas per aset hanya rentang perkiraan.

Selama Level 1 belum ada, kemiripan hero dengan mockup **tidak** dinyatakan tercapai. Itu blocker aset, bukan kekurangan kode.
Enam keputusan untuk penyedia ada di bagian 7 pustaka dan diulang di bagian 11 di bawah.

## 3. Tugas C: hero berujung langit pucat (output 3)

Perubahan kode, seluruhnya:
- `theme/v2/warna.ts`: token baru `kepalaBerandaBawah` (terang `#E4F3F7` = `palet.biru100`; gelap `#16294A`), dua pasangan kontras baru di `PASANGAN`, dan komentar pada `kepalaBawah`.
- `components/screens/v2/ArahSayaUI.tsx`: hanya `KepalaBeranda`, gradasi menjadi `[kepalaAtas, kepalaBerandaBawah]`.

Yang **tidak** diubah: token lama `kepalaBawah` (`#95BDD7`, ditegaskan tes Restore v1; sekarang tidak dipakai komponen mana pun, dibiarkan agar PO yang memutuskan), `kepalaAtas` (`#B4E1EB`, juga latar app bar halaman anak), AppBarV2, data, CTA, dan layar lain. Struktur, posisi, dan jumlah elemen tidak bergeser.

Pengukuran piksel (web, 2x, kolom x=10):

| y (px) | Sebelum | Sesudah |
|---|---|---|
| 4 dan 100 (atas) | `#B4E1EB` | `#B4E1EB` (tidak berubah) |
| 200 | `#ADD9E6` | `#BDE4ED` |
| 300 | `#A4CFE1` | `#CBE9F0` |
| 400 | `#9CC5DB` | `#D8EEF4` |
| 420 | `#9AC3DA` | `#DBEFF4` |

Mode gelap: 0 dari 327.600 piksel di wilayah kepala berbeda (390x844). Posisi CTA, tab bar, dan kartu identik sebelum dan sesudah di 390x844, 360x640, dan 360x612; tidak ada overflow mendatar; satu `h1`; konsol 0 galat di semua tangkapan.

Kontras (token, dihitung `kontras-token.js`):

| Pasangan | Terang | Gelap | Batas |
|---|---|---|---|
| sapaan (`teks`) di ujung bawah kepala | 15,13:1 (sebelumnya 8,64:1) | 12,79:1 | 4,5 |
| cincin fokus maskot (`fokus`) | 5,88:1 | 7,26:1 | 3 |
| seluruh `PASANGAN` | 43 pasangan, 0 gagal | 43 pasangan, 0 gagal | |

Putih terhadap ujung bawah baru hanya 1,14:1 (sebelumnya 1,99:1). Itu **tepi dekoratif**, bukan pembawa informasi: teks berada di atas putih atau di atas kepala berkontras tinggi. Risikonya ada di bagian 5 dan daftar cek K2 dan K3.

Tangkapan layar (`gambar/fase1c/`):
- `banding-hero-1-sebelum-sesudah.png` (390x844, terang)
- `banding-hero-2-pendek-dan-lebar.png` (360x640 dan 1280x800)
- `banding-hero-3-gelap-tidak-berubah.png`
- `redesign12-390x844.png`, `-360x640.png`, `-360x612.png`, `-1280x800.png`, `-390x844-gelap.png`, `-360x640-gelap.png`
- `390x844-panel.png` (panel bantuan terbuka)
- `rdtanpa12-`, `rdtujuan12-`, `rdselesai12-390x844.png` (tiga keadaan lain)

## 4. Hasil tes terarah (output 5)

| Pemeriksaan | Hasil |
|---|---|
| `tsc --noEmit` di folder kerja | exit 0 |
| 14 berkas tes terarah (`redesign-01c`, `restore-v1-arah-saya`, `redesign-01-fase1`, `arah-saya-01a`, `arah-saya-01b`, `core-journey-01`, `navigasi-v2`, `navigasi-049`, `mode-gelap-v2`, `fondasi-desain-v2`, `responsif-web-045`, `perbaikan-mode-gelap-039`, `alat-belajar-saklar-040`, `jejak-waktu-langkah-saya-v2`) | 178 tes, 177 lulus, **1 gagal** |
| Kegagalan itu | sudah ada sebelum tugas ini dan tidak berubah: `fondasi-desain-v2`, "Tidak ada layar, tata letak, penyedia, atau komponen v1 yang memakai tema atau komponen v2", pada `app/+not-found.tsx`. Tidak saya sentuh |
| `kontras-token.js` | terang 43 pasangan 0 gagal; gelap 43 pasangan 0 gagal |
| Uji klik web 22 langkah (`f1b-klik.js`) pada kandidat hero | 22 dari 22 lulus (bagian 8) |
| Skrip panel maskot, terang dan gelap, 390x844 | 32 dari 32 lulus |
| Salinan bersih dari commit 1C (`git worktree`) | `tsc` exit 0; 14 berkas tes sama persis (178 tes, 177 lulus, 1 gagal) |
| Bundel Android dari salinan bersih dengan lima saklar peluncur | `expo export --platform android` exit 0, satu berkas Hermes 2.596.792 byte |
| API, `package.json`, `package-lock.json`, `app.config.ts`, `eas.json` sejak `fab11b1` | tidak berubah (`git diff --stat` kosong) |

Bundel Android di atas adalah **bukti kompilasi dari komputer**, bukan hasil uji perangkat.

## 5. Selisih visual yang masih ada terhadap `01_arah_saya.png` (output 3)

Diklasifikasi sesuai tugas 01B: (F) diperlukan karena fungsi atau aksesibilitas, (A) karena aset belum ada, (P) seharusnya bisa diperbaiki sekarang.

| No | Selisih | Kelas | Catatan |
|---|---|---|---|
| 1 | Kelinci berwarna dan berpose, adegan sekolah di bukit, bukit hijau, jalan, percikan | A | Level 1 pustaka (bagian 2) |
| 2 | Awan sekarang vektor sementara dari palet | A | A1 |
| 3 | Ujung **atas** kepala `#B4E1EB`, lebih hijau-biru daripada langit acuan (terukur sekitar `#D4EEFE`) | P, butuh keputusan | mengubahnya juga mengubah latar app bar halaman anak, atau app bar harus dibuat transparan di Arah Saya |
| 4 | Ujung bawah kini `#E4F3F7`, dekat dengan langit acuan (terukur `#E1F1FE`) | selesai di 1C | |
| 5 | Tepi putih terhadap ujung bawah 1,14:1 | F | dekoratif; periksa di HP (K2, K3) |
| 6 | Tidak ada angka 70%, lonceng, tombol Ngobrol tengah, "Cerita Alumni" | F | tidak ada di kode; tidak ditambahkan demi meniru |
| 7 | Kartu aksi lebih gelap dari biru acuan | F | biru acuan memberi teks putih hanya 2,0 sampai 3,3:1 (1B) |
| 8 | Tab bawah: Arah Saya, Jelajah, Langkah Saya, Jejak Waktu, Jalur Saya | F | acuan memakai tab Ngobrol; kebenaran fitur menang |
| 9 | Wordmark di kapsul navy | A | E1; label `[PERLU DIKONFIRMASI]` |
| 10 | Token `kepalaBawah` kini tidak dipakai komponen | P, keputusan PO | dipertahankan karena keputusan 4 melarang mengubah token lama secara global |

Tidak ada selisih kelas P yang saya biarkan tanpa alasan selain butir 3, yang menunggu keputusan Anda.

## 6. Tugas D: UAT Expo Go (output 6)

Berkas: `EXPO-GO-FASE-1C.md`. Isinya: snapshot yang dapat diidentifikasi (tag lokal `uat-redesign-01c`, perintah pencocok hash), dua cara menjalankan (A: folder kerja, ikut membawa pekerjaan Jelajah yang belum di-commit; B: salinan bersih lewat `git worktree` dengan cara membersihkannya dengan aman), daftar cek K1 sampai K9 untuk hero baru, dan daftar cek A sampai J dari `EXPO-GO-FASE-1B.md` yang tetap dipakai.

**Status native: BELUM ADA. Native belum PASS.** Tidak ada satu pun butir daftar cek yang saya isi atas nama perangkat. Yang hanya bisa dibuktikan di HP: Poppins native, safe area, bayangan kapsul tab bar, TalkBack, tombol kembali Android, huruf sistem besar, kelancaran gulir, dan warna langit pucat di bawah cahaya nyata.

Kata sandi akun uji sintetis tidak ditulis di repo; saya berikan di pesan serah terima.

## 7. Tugas D: commit lokal dan integritas Git (output 6)

Dua repo terpisah, dan yang berubah hanya repo aplikasi:

| Repo | Cabang | Keadaan |
|---|---|---|
| Aplikasi (`LANJUT - App`) | `lanjut-ui-01b-arah-saya` | tiga commit dari saya (di bawah); nol penghapusan berkas |
| Induk (`LANJUT - Project`) | `main` | 805 berkas terhapus di pohon kerja (31 di `LANJUT UI mockups/`, 422 di `LANJUT_App`, dan lainnya); `LANJUT - App/` dan `LANJUT_Visual_References_v1/` belum dilacak |

Penghapusan berkas mockup lama yang muncul di Git ada di **repo induk**, bukan repo aplikasi. Itu bukan perubahan saya, tidak di-stage, dan tidak saya sentuh.

Pekerjaan Jelajah (`BidangV2.tsx`, `GridResponsifV2.tsx`, `JelajahV2.tsx` berstatus diubah; `JelajahUI.tsx` belum dilacak) **tidak saya sentuh dan tidak ikut commit mana pun**. `docs/visual-exploration-01/` dan `-02/` (dokumen eksplorasi sebelumnya) juga sengaja tidak ikut.

Cara memastikan kepemilikan sebelum commit: daftar berkas ditulis eksplisit per jalur (tanpa `git add .` atau `git add -A`), lalu `git diff --cached --name-status` dibaca dan dicocokkan dengan daftar. Pemeriksaan kemandirian: salinan bersih dari commit 1C lulus `tsc`, 14 berkas tes, dan ekspor Android, jadi commit tidak bergantung pada berkas Jelajah yang belum di-commit.

| Commit | Hash | Isi | Berkas |
|---|---|---|---|
| C1, Fase 1 dan 1B | `d9e3127` | AppBarV2, ArahSayaUI, ArahSayaV2, TabBarV2, IkonV2, Sentuh, Teks, `theme/v2/token.ts`, `lib/maskotArah.ts`, `hooks/usePetunjukMaskot.ts`, dua berkas tes, tujuh dokumen, 34 gambar | 52 |
| C2, hero 1C | `4af128b74efec3e9e3087102560010d3b0cefb06` | `theme/v2/warna.ts`, `ArahSayaUI.tsx`, `redesign-01c.test.js`, manifest `.md` dan `.json`, pustaka ilustrasi, `EXPO-GO-FASE-1C.md`, 13 gambar | 20 |
| C3, laporan 1C | hash lengkap di pesan serah terima (dokumen tidak bisa memuat hash commitnya sendiri) | `EXPO-GO-FASE-1C.md` (cara membersihkan salinan bersih dengan aman) dan laporan ini | 2 |

Tag lokal `uat-redesign-01c` menunjuk ke C3. Tidak di-push.
Dokumen di C1 masih memuat kalimat "belum di-commit" dari saat ditulis; laporan ini yang berlaku.

## 8. Rekaman uji klik web, R-35 (390x844; satu langkah di 360x640)

Dijalankan lewat `f1b-klik.js` di luar repo (`D:\lanjut-visual-qa\`), akun `uji.redesign12`, API dan Metro milik saya sendiri di port 4010 dan 8091. Hasil: **22 dari 22 lulus, gagal 0**.

| Langkah | Hasil |
|---|---|
| Kartu Tujuan, kartu Langkah berikutnya, chip jalur, "Semua langkah", ikon profil | masing-masing berpindah ke layar yang ada, tanpa galat konsol |
| Lima tab (Arah Saya, Jelajah, Langkah Saya, Jejak Waktu, Jalur Saya) | masing-masing berpindah ke rute yang ada |
| Gelembung bantuan: tampil, tombol X | menutup tanpa menggeser konten (CTA 530 ke 530) |
| Matikan petunjuk | bertahan setelah muat ulang; Nyalakan memulihkan |
| Tidak ada `input` atau `textarea`; satu `h1` | terpenuhi (bukan chatbot baru) |
| 360x640: tombol X | CTA tetap di 402 |
| Konsol | 0 galat |

Skrip panel (segmen A dan C, terang dan gelap): panel tidak menggeser dan tidak menutup CTA atau tab bar, Escape menutup dan fokus kembali ke maskot, urutan Tab benar, tidak ada overflow, konsol bersih: 32 dari 32 lulus.

Catatan jujur: 429 dari pembatas laju API uji saya sendiri sempat menggagalkan satu langkah akhir (timeout menunggu kartu); API uji saya mulai ulang dan seluruh 22 langkah diulang sampai lulus. Itu bukan galat aplikasi.

## 9. Delivery Gate (laporan terbatas: perubahan token hero, dokumen, dan commit)

Design Read: halaman tujuan Arah Saya untuk siswa kelas akhir SMP dan SMA/SMK, bahasa visual Living Companion yang sudah diterima PO, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

| Aturan | Hasil | Bukti |
|---|---|---|
| R-02 tanpa em dash | PASS | pemindaian: 0 di semua berkas 1C baru atau berubah dan di `docs/redesign-01`. Dua kemunculan lama bukan dari tugas ini: teks layar lama `uji.rdbaru12` dan pagar regex di `restore-v1-arah-saya.test.js` baris 93 (sudah ada di HEAD) |
| R-03 responsif | PASS (web) | 360x640, 360x612, 390x844, 1280x800: tanpa overflow mendatar. Native belum diuji |
| R-17, R-18, R-36, R-38 data dan klaim | PASS | tidak ada angka, testimoni, atau klaim baru. Angka 70%, lonceng, streak tidak ditiru. Angka performa aset diberi label perkiraan |
| R-23 aset tanpa konfirmasi | PASS | tidak ada logo, maskot, atau foto dibuat. Semua aset baru berstatus TIDAK TERSEDIA |
| R-25 kontras | PASS | 15,13:1 dan 12,79:1 untuk sapaan; fokus 5,88:1 dan 7,26:1; 43 pasangan per mode, 0 gagal. Tepi putih 1,14:1 dilaporkan terbuka (dekoratif) |
| R-26, R-35 kontrol berfungsi, verifikasi dijalankan | PASS (web) | bagian 8, 22 dari 22 dan 32 dari 32 |
| R-27 keadaan UI | PASS | kosong (`rdtanpa12`), tujuan tanpa langkah (`rdtujuan12`), selesai (`rdselesai12`), dan gelap diperiksa di 1C; keadaan memuat, galat, dan gerak dikurangi tidak berubah sejak 1B |
| R-32 papan ketik dan fokus | PASS (web) | Escape menutup panel, fokus kembali ke maskot, urutan Tab benar |
| R-34 dua tema | PASS (web) | terang berubah, gelap 0 piksel berbeda dan kontras 43 pasangan 0 gagal |
| R-37 arah desain | PASS | arah Living Companion dan keputusan PO 1C dipakai; tidak ada gaya baru |
| R-39 semantik | PASS | tidak ada kontrol baru; label maskot dan panel tidak berubah |
| R-40 performa | PASS (tidak ada klaim) | tidak ada angka performa dilaporkan sebagai hasil ukur; semua berupa perkiraan berlabel. Performa tidak diukur |
| R-31 alasan satu baris | PASS | di bawah |
| Blok 2 purpose-gate (R-01, R-12, R-13, R-22) | PASS | gradasi satu kepala, bukan seluruh halaman; tidak ada glow atau bayangan baru; tidak ada ilustrasi generik |
| Blok 3 liveliness | PASS | satu titik fokus (maskot dan sapaan), satu aksen (kartu aksi), satu motif (langit dan maskot) |

Alasan satu baris (R-31):
- `#E4F3F7` untuk ujung bawah: langit acuan terukur pucat (sekitar `#E1F1FE`), dan `biru100` sudah ada di palet resmi.
- Token baru, bukan mengubah `kepalaBawah`: keputusan PO 4, dan tes Restore v1 menegaskan `#95BDD7`.
- Ujung atas tidak diubah: dipakai juga sebagai latar app bar halaman anak; mengubahnya merembet ke layar lain.
- Mode gelap tidak diubah: navy sudah berkontras tinggi, dan permintaan hanya untuk langit pucat.
- Pustaka vektor mengikuti tema: menghapus 14 berkas varian gelap dan memori bitmap sekitar 6 kali lebih kecil pada Level 1.

## 10. Kesiapan Fase 2 (output 7)

| Dimensi | Status |
|---|---|
| Teknis | siap: `tsc` bersih, 177 dari 178 tes lulus (1 kegagalan lama), salinan bersih dari commit lulus kompilasi Android |
| Visual | **belum diterima**: blocker aset Level 1, dan satu keputusan gradasi ujung atas |
| Native | **belum diterima**: menunggu daftar cek K dan A sampai J dari HP Anda |
| Otorisasi | **belum diberikan** |

Yang wajib dipakai Fase 2 bila Anda izinkan: manifest terkoreksi (Fase 2 memakai `05` Langkah Saya, `07` Jalur Saya, `08` Tulis Tujuan); target sentuh 48 pt dan panel maskot yang stabil dari 1B; token `kepalaBerandaBawah` hanya untuk kepala Arah Saya, kecuali Anda memutuskan lain; dan tidak ada aset yang boleh dianggap tersedia sebelum diserahkan.

## 11. Keputusan yang diminta dari PO

1. Terima atau minta ubah kandidat hero `#E4F3F7`.
2. Ujung atas kepala (`#B4E1EB`): biarkan, atau izinkan app bar dibuat transparan di Arah Saya supaya atasnya bisa ikut pucat.
3. Token lama `kepalaBawah` yang kini tidak dipakai: hapus atau pertahankan.
4. Pengadaan aset: penyedia dan tanggal Level 1, vektor datar atau raster, warna lanskap di luar palet biru (hijau bukit, krem jalan), bangunan terpisah per jalur atau satu bangunan sekolah, larangan foto alumni, format serah terima.
5. Jalankan UAT Expo Go dan kirim lembar K dan A sampai J.
6. Izin memulai Fase 2, dan izin push (keduanya belum ada).

## 12. Risiko dan batas

- **Android/Expo Go tidak diuji.** Warna pucat bisa menyatu dengan lembar putih di bawah sinar matahari (tepi 1,14:1); Poppins native, safe area, bayangan kapsul, TalkBack, huruf sistem besar, dan tombol kembali Android belum terbukti.
- **Performa tidak diukur.** Semua angka berat dan memori aset adalah perkiraan hitung.
- **Satu tes lama gagal** (`fondasi-desain-v2`, `app/+not-found.tsx`), tidak terkait tugas ini.
- **Lima akun uji sintetis** masih ada di basis data dev lokal `lanjut_dev` (`uji.redesign12`, `uji.rdtanpa12`, `uji.rdbaru12`, `uji.rdtujuan12`, `uji.rdselesai12`).
- **Pekerjaan Jelajah belum di-commit** dan ikut terbawa bila Anda menguji dengan Cara A; layar Jelajah dan Detail Bidang bukan objek penilaian.
- **Folder kosong `D:\lanjut-uat`** (bekas salinan bersih sementara) masih ada. Pemeriksa keamanan menolak penghapusannya dari sesi ini, jadi saya biarkan; aman dihapus manual karena kosong.
- API di :4000 dan Metro di :8081 bukan milik saya dan tetap berjalan; milik saya (API :4010, Metro :8091) sudah dimatikan.
