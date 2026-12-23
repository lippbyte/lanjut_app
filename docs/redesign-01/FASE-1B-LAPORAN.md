# LANJUT-UI-REDESIGN-01B, Fase 1: Visual Fidelity dan Native Acceptance

Ditulis untuk: Product Owner. Status: **menunggu penerimaan PO**. Belum di-commit, belum di-push. Fase 2 **tidak** dimulai.

Dibaca sebagai: layar beranda mobile untuk pelajar SMA/SMK kelas akhir, bahasa visual Living Companion yang sudah diterima PO,
dial ENERGY 2 / RHYTHM 2 / MOTION 1. Arahan desain: persetujuan PO atas "Living Companion", token v2, dan tugas 01B ini.

Yang terbukti: perilaku di **web** (Chromium, akun uji sintetis, API uji lokal) dan kompilasi bundel Android.
Yang **belum terbukti**: tampilan dan perilaku di HP Android / Expo Go. Bukti bundling bukan hasil uji perangkat.

## 1. Yang berubah

| Permintaan 01B | Hasil |
|---|---|
| 1. Satu maskot | Maskot kecil dekoratif di app bar dihapus. Tersisa maskot pendamping di kepala beranda (72 menjadi 88 pt di layar normal). Wordmark resmi tidak diubah. Tidak ada fitur chatbot baru. |
| 2. Panel bantuan stabil | Panel kini **melayang** di atas konten (posisi absolut, `zIndex` 20), tidak lagi menggeser kartu sekitar 75 pt. Bisa ditutup dengan tombol Tutup, ketuk maskot lagi, tombol Escape (web), atau tombol kembali Android. Fokus kembali ke maskot setelah ditutup. Gerak panel tidak ada (muncul langsung), jadi gerak dikurangi otomatis terhormat. Kontrak data dan penyimpanan preferensi tidak berubah. |
| 3. Fidelity | Perbandingan terukur di bagian 5; selisih diklasifikasi A/B/C/D. |
| 4. Aset | `ASET-ILUSTRASI-FASE-1B.md`; dicatat sebagai **blocker visual**. |
| 5. UAT Expo Go | `EXPO-GO-FASE-1B.md`. |
| 6. Audit 48 pt | Bagian 6. |
| 7. Repo | Bagian 11. |

Perbaikan kecil yang ikut, semuanya di Arah Saya:
- Gelembung petunjuk maskot sekarang 50 pt (sebelumnya 58 pt), jadi menutup gelembung (tombol X) tidak lagi menggeser kartu 1 sampai 2 pt.
- Bilah progres pada kartu Tujuan kini selebar kartu (sebelumnya terjepit di kolom teks).
- Label "Tujuan" dan "Arahku" memakai huruf biasa, bukan huruf kapital dengan jarak lebar (acuan memakai huruf biasa; antislop R-06).
- Tombol "Kembali" pada panel diganti "Tutup" (`TEKS_MASKOT.tutupPanel`), karena panel ditutup, bukan dinavigasi.

Tidak diubah: gradasi kepala (`kepalaBawah` #95BDD7 dikunci tes Restore v1 yang sudah diterima PO). Lihat keputusan D di bagian 5.

## 2. Berkas yang berubah (milik tugas ini)

| Berkas | Perubahan |
|---|---|
| `components/screens/v2/AppBarV2.tsx` | Hapus maskot dekoratif dan style-nya; komentar diperbarui |
| `components/screens/v2/ArahSayaUI.tsx` | `usePanelMaskot()` (Escape, BackHandler, kembalikan fokus), `PanelMaskot` melayang, `MaskotPendamping` tanpa state panel, `KartuBeranda` prop `bawah`, label sentence case |
| `components/screens/v2/ArahSayaV2.tsx` | Memasang hook dan panel di `LembarBeranda`; progres Tujuan lewat `bawah` |
| `theme/v2/token.ts` | `maskotHero` 72 menjadi 88; komentar `elevasi.melayang`; `sentuhMin` tetap 48 |
| `components/v2/Sentuh.tsx` | Komentar saja (44 menjadi 48) |
| `lib/maskotArah.ts` | `kembali` menjadi `tutupPanel` |
| `server/tests/restore-v1-arah-saya.test.js` | Tes app bar: tanpa maskot |
| `server/tests/redesign-01-fase1.test.js` | Dua tes baru (panel melayang; app bar tanpa maskot, label, progres, 48 pt) |
| `docs/redesign-01/` | `FASE-1B-LAPORAN.md`, `EXPO-GO-FASE-1B.md`, `ASET-ILUSTRASI-FASE-1B.md`, erratum di `FASE-0-INVENTARIS.md` (3.1), `gambar/fase1b/` |

## 3. Hasil tes terarah

| Pemeriksaan | Hasil |
|---|---|
| `npx tsc --noEmit -p .` | Bersih (exit 0), dijalankan setelah semua suntingan terakhir |
| 13 berkas tes terarah (`restore-v1-arah-saya`, `redesign-01-fase1`, `arah-saya-01a`, `arah-saya-01b`, `core-journey-01`, `navigasi-v2`, `navigasi-049`, `mode-gelap-v2`, `fondasi-desain-v2`, `responsif-web-045`, `perbaikan-mode-gelap-039`, `alat-belajar-saklar-040`, `jejak-waktu-langkah-saya-v2`) | 175 tes, **174 lulus, 1 gagal** |
| Satu yang gagal | `fondasi-desain-v2`: "Tidak ada layar, tata letak, penyedia, atau komponen v1 yang memakai tema atau komponen v2", pada `app/+not-found.tsx`. **Sudah gagal sebelum tugas ini**, bukan dari perubahan saya. Tidak saya sentuh (di luar lingkup). |
| `node server/tools/kontras-token.js` | Mode terang 41 pasangan, 0 gagal; mode gelap 41 pasangan, 0 gagal (tidak ada token warna yang diubah) |
| Em dash (U+2014) | 0 di `docs/redesign-01/` dan berkas kode saya. Satu em dash literal sudah ada di `restore-v1-arah-saya.test.js` baris 93 (regex penjaga, ada di HEAD); tidak saya ubah. |
| Kompilasi Android | `expo export --platform android` berhasil, 4749 modul, 49 detik, exit 0. **Ini bukti kompilasi, bukan uji perangkat.** |

## 4. Bukti web (akun uji sintetis, API uji lokal, folder `gambar/fase1b/`)

### Tangkapan layar Arah Saya terbaru

| Berkas | Isi |
|---|---|
| `redesign12-390x844.png`, `-390x844-gelap.png` | Layar normal, terang dan gelap |
| `redesign12-360x640.png`, `-360x640-gelap.png` | HP pendek, terang dan gelap |
| `redesign12-360x612.png`, `-320x568.png`, `-360x780.png`, `-390x800.png` | Tinggi dan lebar lain |
| `redesign12-1280x800.png` | Desktop (sidebar, tanpa app bar) |
| `390x844-panel.png`, `360x640-panel.png`, `390x844-gelap-panel.png` | Panel maskot terbuka |
| `rdtanpa12-`, `rdtujuan12-`, `rdselesai12-390x844.png` | Keadaan: tanpa tujuan; tujuan tanpa langkah; tujuan dengan 2/2 langkah |
| `rdbaru12-390x844.png` | Akun belum memilih jalur: tampil layar "Ke mana setelah lulus?" (layar lama, bukan Arah Saya, tidak diubah) |
| `banding-1-acuan-vs-fase1b.png` | Acuan `01_arah_saya.png` dan hasil, berdampingan |
| `banding-2-panel-stabil.png` | Sebelum dan sesudah panel dibuka: kartu tidak bergeser |
| `banding-3-layar-pendek-dan-gelap.png` | 360x640 terang dan gelap |

### Panel maskot (`f1b-panel.js`, web)

Dijalankan di 390x844, 360x640, 390x844 gelap, 360x640 gerak dikurangi, dan 1280x800. Semua lulus (16/16 dan 47/47 pemeriksaan pada dua putaran akhir):

- Panel muncul; kartu Tujuan, kartu aksi, dan tab bar **tidak bergeser** (selisih relatif 0 dan absolut 0); tinggi dokumen tetap (844 menjadi 844).
- Panel tidak menutupi kartu aksi maupun tab bar; tetap di dalam lebar layar; tidak ada gulir horizontal.
- Tab dari maskot jatuh ke "Matikan petunjuk"; Escape menutup dan fokus kembali ke `tombol-maskot-pendamping`; tombol Tutup dan ketukan kedua pada maskot juga menutup.
- Menutup gelembung (X): kartu tidak bergeser (402 menjadi 402 di 360x640; 530 menjadi 530 di 390x844).
- Konsol 0 galat.

Satu hal yang **disengaja**: saat panel terbuka, panel menutupi bagian atas kartu Tujuan (kartu aksi tidak pernah tertutup).

### Posisi kartu aksi terhadap tab bar (web)

| Viewport | Kartu aksi (atas-bawah) | Tab bar mulai | Ruang |
|---|---|---|---|
| 320x568 | 402-526 | 470 | **kartu sebagian di bawah tab bar** (di bawah spesifikasi 360x640; bisa digulir) |
| 360x612 | 402-502 | 514 | 12 |
| 360x640 | 402-502 | 542 | 40 |
| 360x740 | 402-502 | 642 | 140 |
| 360x780 | 530-646 | 682 | 36 |
| 390x800 | 530-646 | 702 | 56 |
| 390x844 | 530-646 | 746 | 100 |
| 412x915 | 530-646 | 817 | 171 |

Lebar dokumen sama dengan lebar jendela di semua ukuran; satu `h1`; konsol 0 galat.

## 5. Perbandingan dengan `01_arah_saya.png` dan selisih yang tersisa

Peringatan penting: **nama berkas acuan tidak cocok dengan isinya.** Saya membuka kesepuluh gambar. Hanya 01, 05, 09, dan 10 yang cocok dengan namanya
(tabel lengkap di `FASE-0-INVENTARIS.md` bagian 3.1). Pasangan 02/07 dan 03/08 tertukar. Fase 2 harus memakai pemetaan terkoreksi.

Klasifikasi: **A** perlu karena fungsi atau aksesibilitas; **B** karena aset belum ada (blocker); **C** bisa diperbaiki sekarang; **D** perlu keputusan PO.

| # | Selisih | Kelas | Catatan |
|---|---|---|---|
| 1 | Tidak ada "70%" atau progres karangan | A | Hanya "x/y langkah" dari data nyata (R-17) |
| 2 | Tidak ada lonceng notifikasi | A | Tidak ada fitur notifikasi (R-26, R-38) |
| 3 | Tidak ada tombol Ngobrol | A | Tidak membuat fitur chatbot baru; Ngobrol tetap di flag lain |
| 4 | Tanpa subjudul karangan, emoji lambaian, atau pil "Arah Saya" | A | Pil menduplikasi tab aktif (R-09) |
| 5 | Kartu aksi navy, bukan biru terang | A | Teks putih di biru acuan hanya 2,0 sampai 3,3:1 (R-25) |
| 6 | Tiga ubin pintu di bawah tidak dibuat | A | Ketiganya sudah menjadi tab; menyisakan ruang kosong di bawah "Semua langkah" |
| 7 | Label tab sungguhan, dua baris ("Langkah Saya", "Jejak Waktu") | A | Nama tab dari navigasi nyata |
| 8 | Bilah tab berupa kapsul melayang, bukan lembar rata dengan tonjolan tengah | A/B | Kapsul menjaga keterbacaan; tonjolan tengah tidak punya fungsi di lima tab |
| 9 | Kelinci berwarna dan berpose | **B** | Kita hanya punya `mascot-white.png` (garis putih di lingkaran navy) |
| 10 | Ilustrasi sekolah di bukit dan langit | **B** | Kepala memakai awan vektor sementara berlabel dekorasi |
| 11 | Bukit dan semak di belakang tab bar | **B** | Belum ada aset lingkungan |
| 12 | Kilat dan percikan kuning | **B** | Belum ada aset |
| 13 | Ilustrasi tumpukan buku | **B** | Belum ada aset |
| 14 | Satu maskot saja (sebelumnya dua) | C, selesai | App bar tanpa maskot |
| 15 | Maskot terlalu kecil | C, selesai | 72 menjadi 88 pt di layar normal; tetap ringkas di bawah 760 pt |
| 16 | Panel menggeser konten ~75 pt | C, selesai | Panel melayang; selisih 0 |
| 17 | Bilah progres Tujuan terjepit | C, selesai | Selebar kartu |
| 18 | Label huruf kapital berjarak lebar | C, selesai | Huruf biasa |
| 19 | Gradasi kepala lebih gelap dan kehijauan daripada langit pucat acuan | **D** | `kepalaBawah` #95BDD7 dikunci tes Restore v1 yang sudah diterima PO. Usulan: titik bawah lebih terang dalam palet resmi (mis. biru100 #E4F3F7). Mengubahnya berarti mengubah token dan tes `restore-v1-arah-saya`. **Tidak saya ubah tanpa keputusan PO.** |
| 20 | Kedalaman dan bayangan lebih tenang dari acuan | A | Dijaga seperlunya (R-12): hanya kapsul tab, panel, dan gelembung |

**Fidelity visual belum tercapai.** Selisih kelas B adalah blocker aset; sebagian besar karakter acuan (kelinci berwarna, sekolah, langit, bukit) berasal dari aset tersebut.
Yang bisa dikejar dengan kode sekarang sudah dikerjakan (kelas C). Spesifikasi aset ada di `ASET-ILUSTRASI-FASE-1B.md`.

## 6. Audit dampak global: target sentuh 48 pt

Cara: audit DOM atas 8 rute pada 360x640, 390x844, dan 1280x800 dengan `sentuhMin` 48, dibandingkan dengan 44 pada 360x640 dan 390x844
(`sentuhMin` sempat saya ubah ke 44 hanya untuk pembandingan, lalu dikembalikan ke 48 dan diverifikasi dengan grep: `sentuhMin: 48`).

Elemen interaktif di bawah 48 pt per layar, 44 lalu 48:

| Layar | 44 pt | 48 pt |
|---|---|---|
| Arah Saya | 5 | 1 |
| Langkah Saya | 18 | 1 |
| Langkah Saya, modal Tambah | 27 | 1 |
| Jejak Waktu | 4 | 1 |
| Jalur Saya | 12 | 1 |
| Tulis Tujuan | 11 | 1 |
| Jelajah | 2 | 1 |
| Akun | 9 | 4 |

- Satu sisa di tiap layar adalah tautan lewati ("Lewati ke konten utama"), sengaja tersembunyi 1x1 sampai mendapat fokus.
- Akun menyisakan 3 elemen lain yang **bukan** dari `sentuhMin`: tombol kecil v1 "Lengkapi jalurmu" (158x38) dan "Buka Daftar Periksa" (174x38), serta tautan sebaris "Baca kebijakan privasi" (tinggi 22). Itu komponen `AkunScreen` v1 (Fase 5), tidak saya ubah.
- Efek samping terukur: tinggi gulir bertambah. Langkah Saya +40 pt (360x640) dan +28 pt (390x844); Jalur Saya +32; Tulis Tujuan +28; Akun +12; Arah Saya +8 di 360x640; lainnya 0.
- Tidak ada gulir horizontal, tidak ada teks terpotong oleh `sentuhMin`, konsol 0 galat. Langkah Saya, modal Tambah Langkah, dan Tulis Tujuan saya lihat langsung pada 48 pt: tampil wajar.
- Tidak ada lagi angka 44 yang ditulis keras di kode v2. Komentar lama "44" masih ada di `LangkahSayaV2`, `PilihModeTampilanV2`, `Isian`, `PemilihTanggal` (tidak saya sentuh; di luar lingkup).
- Komponen bersama yang terdampak: `Sentuh` (dasar semua yang bisa ditekan), `Isian`, `PemilihTanggal`, `AppBarV2`, `AppShellV2`, `SidebarV2`, `ArahSayaUI`, `LangkahSayaV2`. `JelajahUI` dan `BidangV2` (pekerjaan lain) hanya saya amati.

Risiko yang tersisa: hanya Arah Saya yang saya tinjau secara visual penuh; layar v2 lain saya ukur dan lihat sebagian, bukan telaah penuh. Tidak ada layar yang saya rombak.

## 7. Rekaman uji klik (R-35), web, 390x844 dan satu langkah di 360x640: 22 dari 22 lulus

| # | Aksi | Hasil |
|---|---|---|
| 1 | Kartu Tujuan | Menuju `/jalur-tujuan` |
| 2 | Kartu Langkah berikutnya | Menuju `/langkah-saya?sorot=<id>` |
| 3 | Chip "Melanjutkan Pendidikan" | Menuju `/jalur-tujuan` |
| 4 | "Semua langkah" | Menuju `/langkah-saya` |
| 5 | Tombol profil | Menuju `/akun` |
| 6-10 | Tab Jelajah, Langkah Saya, Jejak Waktu, Jalur Saya, Arah Saya | Menuju `/discover`, Langkah Saya, Jejak Waktu, Jalur Saya, Arah Saya |
| 11 | Gelembung petunjuk | Tampil |
| 12 | X pada gelembung | Gelembung hilang; kartu tidak bergeser (530 menjadi 530); di 360x640 402 menjadi 402 |
| 13 | Ketuk maskot | Panel muncul; kartu tidak bergeser |
| 14 | "Matikan petunjuk" | Panel menutup; setelah muat ulang tidak ada gelembung, maskot tetap ada |
| 15 | Ketuk maskot lagi | Panel menawarkan "Nyalakan petunjuk" |
| 16 | "Nyalakan petunjuk" | Setelah muat ulang gelembung kembali |
| 17-22 | Pemeriksaan penutup: tanpa kolom isian, satu `h1`, konsol 0 galat | Lulus |

Escape, tombol Tutup, dan kembalinya fokus ke maskot dibuktikan oleh skrip panel terpisah (bagian 4), bukan oleh 22 langkah ini.

Keadaan lain (tanpa tujuan, tujuan tanpa langkah, selesai) difoto setelah perombakan kartu dan tampil benar. Akun "belum pilih jalur" menampilkan layar lama "Ke mana setelah lulus?" (bukan lingkup saya); layar itu memuat dua `h1` dan satu em dash pada teks "Belum tahu, ingin eksplorasi dulu" yang sudah ada sebelumnya. Saya catat untuk fase yang menyentuh alur masuk, tidak saya ubah.

## 8. Spesifikasi kebutuhan ilustrasi

`ASET-ILUSTRASI-FASE-1B.md`: inventaris aset resmi yang ada, pose maskot M1-M9, ilustrasi perjalanan/sekolah S1-S4, awan dan lingkungan L1-L3,
ilustrasi bidang Jelajah B1-B4 (hanya bidang yang terverifikasi, tanpa foto alumni), objek O1-O4, wordmark W1; untuk tiap aset: fungsi, layar, posisi, ukuran,
latar transparan, aturan terang/gelap; aturan teknis dan aksesibilitas; urutan prioritas; empat keputusan untuk PO. Dicatat sebagai **blocker visual**.

## 9. Panduan UAT Expo Go

`EXPO-GO-FASE-1B.md`: status "belum pernah dijalankan di HP"; cara menjalankan (`npm run android:jelajah:server` atau `npm run android:jelajah`);
daftar cek A sampai J (Poppins native, safe area dan notch, app bar dan tab bar, kartu aksi di HP pendek, panel maskot, interaksi dan gerak dikurangi, mode gelap,
tombol kembali Android, ukuran font sistem besar, performa dan gulir); tabel akun uji (kata sandi diberikan terpisah di chat); kolom isian hasil untuk PO.
Bukti bundling di dokumen itu diberi label sebagai bukti kompilasi, bukan hasil perangkat.

## 10. Delivery Gate

| Butir | Status | Bukti |
|---|---|---|
| R-02 tanpa em dash | PASS | 0 di dokumen dan kode saya (bagian 3) |
| R-03 mobile | PASS (web), dengan batas | Lebar dokumen sama dengan jendela di semua ukuran; target 48 pt; di 320x568 kartu aksi sebagian di bawah tab bar (di bawah spesifikasi 360x640) |
| R-17/18/36/38 tanpa karangan | PASS | Tanpa "70%", tanpa lonceng, tanpa tombol Ngobrol; progres hanya "x/y langkah" dari data |
| R-23 aset | PASS dengan catatan | Hanya aset resmi; awan vektor sementara; wordmark tidak diubah; tidak ada logo, avatar, atau foto baru |
| R-24 navigasi | PASS | Lima tab nyata |
| R-25 kontras | PASS | `kontras-token.js` 41 pasangan, 0 gagal per mode |
| R-26 kontrol hidup | PASS | Bagian 7 |
| R-27 kosong, memuat, galat | PASS (web) | Kosong/tanpa langkah/selesai difoto setelah perombakan; memuat dan galat dijaga tes "keadaan memuat, kosong, dan galat tetap ada" |
| R-32 keyboard dan fokus | PASS (web) | Tab, Enter, Escape menutup panel, fokus kembali ke maskot (menutup catatan Fase 1 bahwa Escape belum ada) |
| R-34 dua mode | PASS (web) | Terang dan gelap difoto; panel dicek di gelap |
| R-35 dijalankan dan diklik | PASS (web) | Bagian 7; konsol 0 galat |
| R-37 arah desain | PASS | Living Companion yang diterima PO; dial dinyatakan di atas |
| R-39 semantik | PASS (web) | Maskot dan Tutup punya nama; panel `accessibilityLiveRegion="polite"`; tanpa animasi pada panel |
| R-40 performa | **Tidak diukur** | Tidak ada angka performa yang dilaporkan |
| R-31 alasan satu baris | PASS | Panel melayang: bantuan tidak boleh menggeser tujuan pengguna. Maskot 88 pt: maskot adalah satu-satunya karakter di layar. Label huruf biasa: sama dengan acuan dan lebih mudah dibaca anak. Gradasi tidak diubah: dikunci tes yang sudah diterima. |
| Android / Expo Go | **TIDAK DIUJI** | Hanya web dan kompilasi bundel |

## 11. Integritas repository

- Cabang `lanjut-ui-01b-arah-saya`, HEAD `fab11b1`. **Tidak ada commit, push, merge, atau deploy.**
- Tidak menyentuh API, basis data (selain akun uji sintetis yang sudah ada), `eas.json`, versi Expo, atau `persetujuan-teks-rilis.json`.
- **Tidak saya sentuh dan tidak boleh ikut commit saya:** `BidangV2.tsx`, `GridResponsifV2.tsx`, `JelajahV2.tsx` (diubah) dan `JelajahUI.tsx` (baru): pekerjaan Jelajah.
- Working tree juga berisi banyak berkas berstatus hapus di `LANJUT UI mockups/` yang **bukan** perubahan saya.
- Berkas lain yang diubah tapi bukan bagian tugas 01B ini (dari Fase 1): `TabBarV2.tsx`, `IkonV2.tsx`, `Teks.tsx`. Berkas baru dari Fase 1: `hooks/usePetunjukMaskot.ts`, `lib/maskotArah.ts`, `redesign-01-fase1.test.js`.
- `docs/visual-exploration-01/` dan `-02/` adalah dokumen eksplorasi lama, tidak ikut.
- Proses: API uji milik saya (:4010) dan Metro milik saya (:8091) saya matikan di akhir. API :4000 dan Metro :8081 bukan milik saya dan tetap berjalan.
- Lima akun uji sintetis masih ada di basis data dev lokal `lanjut_dev`: `uji.redesign12`, `uji.rdtanpa12`, `uji.rdbaru12`, `uji.rdtujuan12`, `uji.rdselesai12`.

## 12. Status kesiapan Fase 2

- **Teknis: siap dimulai bila PO mengizinkan.** Shell, token, `Sentuh` 48 pt, panel bantuan, dan pola kartu sudah stabil; tes terarah hijau kecuali satu kegagalan lama.
- **Penerimaan visual: belum.** Blocker aset (kelas B) dan keputusan gradasi (kelas D). Fidelity tidak dinyatakan tercapai.
- **Penerimaan native: belum.** Menunggu PO mengisi daftar cek di `EXPO-GO-FASE-1B.md` dari HP Android.
- Fase 2 (Jalur Saya, Langkah Saya, detail tujuan, tulis tujuan) harus memakai **pemetaan acuan terkoreksi** (bagian 3.1 `FASE-0-INVENTARIS.md`): `07_level_in` adalah Jalur Saya, `04_jalur_saya` adalah Detail Bidang, `08_arsip_belajar` adalah Tulis Tujuan, `05_langkah_saya` cocok.
- Acuan memuat data karangan (70%, 12 modul, foto alumni, avatar, pembuat CV) yang **tidak boleh disalin** ke aplikasi.

## 13. Keputusan yang diminta dari PO

1. Terima atau minta ubah Fase 1 setelah perbaikan 01B (maskot tunggal, panel melayang).
2. Gradasi kepala: tetap #95BDD7 (tes Restore v1), atau izinkan titik bawah lebih terang (usulan biru100 #E4F3F7) dengan pembaruan token dan tes.
3. Jalankan UAT Expo Go dan kembalikan hasilnya (`EXPO-GO-FASE-1B.md`).
4. Pengadaan aset: urutan prioritas dan empat keputusan di `ASET-ILUSTRASI-FASE-1B.md`.
5. Izin mulai Fase 2, dan izin commit untuk Fase 1 dan 1B (daftar di bagian 14).

## 14. Berkas yang siap di-commit (bila PO mengizinkan; tanpa `git add .`)

`components/screens/v2/AppBarV2.tsx`, `ArahSayaUI.tsx`, `ArahSayaV2.tsx`, `TabBarV2.tsx`, `components/v2/IkonV2.tsx`, `Sentuh.tsx`, `Teks.tsx`,
`theme/v2/token.ts`, `lib/maskotArah.ts`, `hooks/usePetunjukMaskot.ts`, `server/tests/redesign-01-fase1.test.js`,
`server/tests/restore-v1-arah-saya.test.js`, `docs/redesign-01/`.
Dikecualikan: `BidangV2`, `GridResponsifV2`, `JelajahV2`, `JelajahUI` (pekerjaan lain), `docs/visual-exploration-*`, dan penghapusan di `LANJUT UI mockups/`.

## 15. Risiko dan batas

- Android/Expo Go tidak diuji: Poppins native, safe area, bayangan kapsul (`boxShadow`) di Android, TalkBack, ukuran huruf sistem besar, dan tombol kembali Android (kodenya ada, perilakunya belum terbukti di HP).
- Performa dan kelancaran gulir tidak diukur.
- 320x568: kartu aksi sebagian di bawah tab bar (bisa digulir).
- Panel yang terbuka menutupi bagian atas kartu Tujuan (disengaja; kartu aksi tidak tertutup).
- Target 48 pt menambah tinggi gulir di Langkah Saya dan layar lain; layar v2 selain Arah Saya hanya saya ukur dan lihat sebagian.
- Tombol v1 di Akun (38 pt) dan tautan privasi sebaris (22 pt) masih di bawah 48 pt (komponen lama, Fase 5).
- Satu tes lama gagal (`fondasi-desain-v2`, `app/+not-found.tsx`), bukan dari tugas ini.
