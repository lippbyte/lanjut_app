# UI Sprint 01B: penyempurnaan pengalaman Arah Saya

Tanggal: 9 Desember 2026. Status: **diterima secara fungsional untuk web;** kode sudah di-commit lokal (belum di-push). Android belum diuji.

> Pembaruan setelah keputusan PO: lihat [LAPORAN-FINAL.md](LAPORAN-FINAL.md).

## Ringkasan

- Arahku kini menampilkan tujuan yang sedang difokuskan (judul, target, progres "x/y langkah") hanya bila datanya ada. Tanpa tujuan, tampil "Belum ada tujuan." dan tombol "Tulis tujuan". Tidak ada tujuan, persentase, atau nama palsu.
- Kartu beranda yang hanya mengulang tab (Jalur Saya, Langkah Saya, dan Jelajah saat siswa sudah punya tujuan) dihapus. Sisanya menjadi aksi: "Semua langkah" di kartu langkah berikutnya, "Tulis tujuan", "Jelajah" hanya saat siswa masih mengeksplorasi, dan "Rekam Jejak" (satu-satunya fitur yang bukan tab).
- Perilaku P0 Sprint 01A tetap jalan (diuji ulang, bagian 3).
- **Android belum diuji.** Tidak ada perangkat Android terhubung (`adb` tidak mendeteksi perangkat) dan Expo Go di HP Product Owner belum cocok dengan SDK proyek (SDK 58 terpasang, proyek SDK 57).
- Ada 3 teks baru berstatus DRAF (bagian 6). Tidak ada fitur di luar Arah Saya, perubahan skema, konfigurasi rilis, atau `docs/persetujuan-teks-rilis.json`.

Branch `lanjut-ui-01b-arah-saya`, dibuat dari `lanjut-ui-01a-arah-saya` (dasar `284495e`). Pekerjaan 01A yang belum di-commit dipertahankan utuh; 01B ditumpuk di atasnya.

## 1. Usulan struktur dan alasannya

Urutan dari atas ke bawah, memakai komponen v2 yang sudah ada (`Kartu`, `Tombol`, `Teks`, `Chip`, `GridResponsifV2`):

1. **Arahku**: kartu tujuan fokus (bila ada), lalu jalur, lalu tombol aksi arah.
2. **Langkah berikutnya**: kartu satu-satunya yang diberi sorotan (`sorot`), dengan "Semua langkah" bila isinya sebuah langkah.
3. **Jelajah** (bersyarat) dan **Rekam Jejak**.

Aturan pemilihan tujuan fokus (`pilihTujuanFokus` di `lib/arahSaya.ts`):

| Data | Yang tampil |
|---|---|
| Tujuan aktif ada | Tujuan aktif pertama menurut urutan prioritas yang sudah dipakai Jalur Saya |
| Ada langkah terhubung | "x/y langkah" dari data langkah. Langkah yang ditunda tidak dihitung selesai |
| Tujuan ada, belum punya langkah | Judul dan target saja, tanpa bilah progres |
| Tujuan belum dimuat atau gagal dimuat | Tidak menampilkan apa pun tentang tujuan, tidak menganggapnya kosong |
| Tidak ada tujuan aktif | "Belum ada tujuan." dan "Tulis tujuan" (hanya bila fitur Jalur Saya menyala) |

Kartu yang dihapus dan alasannya:

| Kartu lama | Keputusan | Alasan |
|---|---|---|
| Langkah Saya | Dihapus | Tab bawah sudah membawa ke sana. Aksinya pindah ke "Semua langkah" |
| Jalur Saya | Dihapus | Tab bawah; tujuan yang diketuk membuka Jalur Saya |
| Jelajah | Tampil hanya bila siswa belum punya jalur, memilih "Belum tahu", atau belum punya tujuan | Saat siswa sudah punya tujuan, ia hanya mengulang tab |
| Rekam Jejak | Tetap | Bukan tab; tidak ada jalan lain ke fitur ini dari beranda |

## 2. Sebelum dan sesudah

**Catatan jujur tentang gambar "sebelum":** keadaan 01B yang baru tidak punya tangkapan "sebelum" sendiri. Gambar "sebelum" di bawah adalah akhir Sprint 01A di akun serupa, yang tata letaknya sama dengan titik awal 01B. Bukan pengambilan ulang dari kode lama.

### S3. Memiliki tujuan dan langkah aktif

| Sebelum (akhir 01A) | Sesudah 390 terang | Sesudah 390 gelap |
|---|---|---|
| ![](../ui-sprint-01a/screenshots/sesudah/A2-langkah-aktif-390.png) | ![](screenshots/sesudah/S3-tujuan-dan-langkah-390-light.png) | ![](screenshots/sesudah/S3-tujuan-dan-langkah-390-dark.png) |

Sesudah desktop: [terang](screenshots/sesudah/S3-tujuan-dan-langkah-1280-light.png), [gelap](screenshots/sesudah/S3-tujuan-dan-langkah-1280-dark.png).

| Sebelum | Sesudah |
|---|---|
| Tidak ada tujuan di beranda; kartu "Langkah Saya", "Jalur Saya", "Jelajah" mengulang tab | Judul "Magang di bengkel motor", "Target 5 Mei 2027", "1/3 langkah" dengan bilah progres; kartu langkah berikutnya bersorot dengan "Semua langkah"; hanya "Rekam Jejak" di bawah |

### S2. Sudah memilih jalur, belum punya tujuan

| Sebelum (akhir 01A) | Sesudah 390 terang | Sesudah 390 gelap |
|---|---|---|
| ![](../ui-sprint-01a/screenshots/sesudah/A3-tujuan-tanpa-langkah-390.png) | ![](screenshots/sesudah/S2-jalur-tanpa-tujuan-390-light.png) | ![](screenshots/sesudah/S2-jalur-tanpa-tujuan-390-dark.png) |

Sesudah desktop: [terang](screenshots/sesudah/S2-jalur-tanpa-tujuan-1280-light.png), [gelap](screenshots/sesudah/S2-jalur-tanpa-tujuan-1280-dark.png). Setelah "Tulis tujuan" diketuk: [390 terang](screenshots/sesudah/S2-setelah-ketuk-390-light.png).

| Sebelum | Sesudah |
|---|---|
| Hanya chip jalur; tidak ada ajakan menulis tujuan | "Belum ada tujuan." dan "Tulis tujuan" menuju `/jalur-tujuan-tulis`; kartu Jelajah tampil karena siswa belum punya tujuan |

### S1. Belum tahu

| Sebelum (akhir 01A) | Sesudah 390 terang | Sesudah 390 gelap |
|---|---|---|
| ![](../ui-sprint-01a/screenshots/sesudah/B1-sesudah-simpan-390.png) | ![](screenshots/sesudah/S1-belum-tahu-390-light.png) | ![](screenshots/sesudah/S1-belum-tahu-390-dark.png) |

Sesudah desktop: [terang](screenshots/sesudah/S1-belum-tahu-1280-light.png), [gelap](screenshots/sesudah/S1-belum-tahu-1280-dark.png).

| Sebelum | Sesudah |
|---|---|
| "Masih eksplorasi, itu wajar." dan "Eksplorasi jalur"; tiga kartu pintu mengulang tab | Teks dan tombol sama (perilaku 01A dipertahankan); kartu Jelajah mengajak eksplorasi ("Kenali bidang."); Rekam Jejak |

### S4. Semua langkah selesai

| Sebelum (akhir 01A) | Sesudah 390 terang | Sesudah 390 gelap |
|---|---|---|
| ![](../ui-sprint-01a/screenshots/sesudah/A4-semua-selesai-390.png) | ![](screenshots/sesudah/S4-semua-selesai-390-light.png) | ![](screenshots/sesudah/S4-semua-selesai-390-dark.png) |

Sesudah desktop: [terang](screenshots/sesudah/S4-semua-selesai-1280-light.png), [gelap](screenshots/sesudah/S4-semua-selesai-1280-dark.png).

Sesudah: tujuan tampil dengan "2/2 langkah" (bilah penuh), "Semua langkah selesai" dan "Tambah langkah". Tidak ada kartu Jelajah karena tujuan sudah ada.

### S5. Tujuan ada, belum punya langkah (tambahan)

[390 terang](screenshots/sesudah/S5-tujuan-tanpa-langkah-390-light.png), [390 gelap](screenshots/sesudah/S5-tujuan-tanpa-langkah-390-dark.png), [1280 terang](screenshots/sesudah/S5-tujuan-tanpa-langkah-1280-light.png), [1280 gelap](screenshots/sesudah/S5-tujuan-tanpa-langkah-1280-dark.png). Tanpa bilah progres karena belum ada langkah. Kartu langkah mengajak "Tambah langkah" untuk tujuan itu.

### S6. Data gagal dimuat

| Sebelum (akhir 01A) | Sesudah 390 terang | Sesudah 390 gelap |
|---|---|---|
| ![](../ui-sprint-01a/screenshots/sesudah/C2-semua-gagal-390.png) | ![](screenshots/sesudah/S6-gagal-dimuat-390-light.png) | ![](screenshots/sesudah/S6-gagal-dimuat-390-dark.png) |

Sesudah desktop: [terang](screenshots/sesudah/S6-gagal-dimuat-1280-light.png), [gelap](screenshots/sesudah/S6-gagal-dimuat-1280-dark.png). Perilaku sama dengan 01A: "Belum bisa memuat" dan "Coba lagi", tanpa tujuan atau progres palsu.

## 3. Hasil pengujian

Akun sintetis dibuat di database lokal sekali pakai (`lanjut_dev*`, kontainer sementara). Web diuji di 390 dan 1280 px, terang dan gelap. Hasil mentah: [390 terang](screenshots/sesudah/hasil-390-light.json), [390 gelap](screenshots/sesudah/hasil-390-dark.json), [1280 terang](screenshots/sesudah/hasil-1280-light.json), [1280 gelap](screenshots/sesudah/hasil-1280-dark.json).

| Kondisi | Hasil |
|---|---|
| S1 Belum tahu | Tanpa ajakan "Pilih arahmu"; eksplorasi; Jelajah ke `/discover`; Rekam Jejak ke `/portofolio` |
| S2 Jalur, tanpa tujuan | "Belum ada tujuan." dan "Tulis tujuan" ke `/jalur-tujuan-tulis`; tanpa progres palsu |
| S3 Tujuan dan langkah | Tujuan yang benar (bukan tujuan lain), target, progres 1/3 sesuai data, "Semua langkah" ke `/langkah-saya`, langkah ke `/langkah-saya?sorot=...`, tujuan ke `/jalur-tujuan`, tanpa kartu Jelajah |
| S4 Semua selesai | Progres penuh, "Semua langkah selesai" |
| S5 Tujuan tanpa langkah | Tujuan tampil, tanpa progres, kartu langkah mengajak menambah |
| S6 Gagal dimuat | Layar galat dan "Coba lagi"; tanpa tujuan palsu |
| Galat konsol | Tidak ada di semua skenario |
| Gulir mendatar | Tidak ada di semua skenario |
| Regresi P0 01A (A1 sampai A6, B1, C1 sampai C6, di 390 px) | Sesuai: [lot A](screenshots/hasil-lotA-390-sebagian.json), [lot B](screenshots/hasil-lotB-390-sebagian.json), [lot C](screenshots/hasil-lotC-390-sebagian.json), gambar di `screenshots/regresi-01a/` |
| 360 px | Tanpa gulir mendatar; target sentuh tombol baru 44 px |
| Keyboard | "Tulis tujuan", "Semua langkah", dan kartu dapat dicapai dengan Tab (fokus terlihat) dan jalan dengan Enter atau Spasi |
| Mode gelap | `brand` (#1A3158) nyaris sama dengan `permukaan` (#16294A), sehingga kartu langkah berikutnya tidak tampak menonjol. Diatasi dengan bingkai aksen (prop `sorot`) |
| `tsc --noEmit` | Lolos |
| Tes baru `server/tests/arah-saya-01b.test.js` | Lolos (urutan tujuan, progres, label target, aturan Jelajah, daftar pintu, isi layar) |
| Seluruh tes server | Run penuh selesai tanpa macet: 1610 tes, 1561 lolos, 49 gagal, 0 dilewati (01A: 1604 tes, 1555 lolos, 48 gagal, 1 dilewati). 48 kegagalan sama persis dengan daftar 01A (41 di antaranya mencari folder di luar repo aplikasi). **Satu kegagalan baru dari 01B**: `jalur-saya-v2.test.js` mencocokkan baris impor `lib/arahSaya.ts` secara persis, padahal impornya bertambah. Regex tes dilonggarkan (maksudnya tetap: modul memakai `jalurDisetujuiSaja` dan `labelJalur` dari `jalurSayaV2`). Sesudah itu enam berkas terkait dijalankan ulang: 71 tes, 71 lolos. **Run penuh tidak diulang sesudah perbaikan ini.** Selisih "dilewati" 1 menjadi 0 belum saya telusuri |
| Regresi v1 (saklar v2 mati) | Tidak dijalankan ulang. 01B hanya mengubah `Kartu` v2, `lib/arahSaya.ts`, `hooks/useArahSaya.ts`, dan `ArahSayaV2.tsx`, yang tidak dipakai v1 |
| **Android / Expo Go** | **Belum teruji** |

## 4. Berkas yang diubah di 01B

| Berkas | Perubahan |
|---|---|
| `lib/arahSaya.ts` | `pilihTujuanFokus`, `tampilkanJelajah`; daftar pintu hanya Rekam Jejak; teks tetap diperluas |
| `hooks/useArahSaya.ts` | `tujuanFokus` dan `tujuanDimuat` dari data tujuan dan langkah yang sudah dimuat (tanpa mengimpor `useJalurTujuan`) |
| `components/screens/v2/ArahSayaV2.tsx` | Kartu tujuan dengan bilah progres, "Tulis tujuan", "Semua langkah", kartu Jelajah bersyarat |
| `components/v2/Kartu.tsx` | Prop opsional `sorot` (bingkai aksen). Komponen bersama; default tidak mengubah layar lain |
| `docs/draf-teks-navigasi-v2.md` | 3 teks baru sebagai DRAF; hitungan kata terpadat 32 dari batas 40 |
| `server/tests/` | Berkas baru `arah-saya-01b.test.js`; empat berkas disesuaikan (`navigasi-v2`, `rekam-jejak-v2`, `jejak-waktu-langkah-saya-v2`, `jalur-saya-v2`) |

Berkas 01A yang masih belum di-commit (`useArahV2`, `useProfilLokal`, `langkahSayaV2`, `tandaArah`, `LangkahSayaV2`, `JejakWaktuV2`, `alur-masuk-v2.test.js`) tidak disentuh lagi di 01B.

## 5. Keputusan yang perlu dari Product Owner

1. **Kartu pintu dihapus.** Setuju bahwa Langkah Saya dan Jalur Saya tidak perlu kartu di beranda karena sudah jadi tab? Jelajah hanya tampil saat siswa belum punya tujuan.
2. **Prop `sorot` pada `Kartu` bersama.** Perubahan kecil di komponen bersama (bingkai aksen), perlu karena mode gelap tidak membedakan `brand` dari `permukaan`. Alternatifnya warna `brand` gelap diubah di token, yang lebih luas.
3. **Judul tujuan muncul dua kali pada S5.** Kartu tujuan dan kartu "Tambah langkah" sama-sama menulis judul tujuan. Dibiarkan agar kartu langkah tetap jelas konteksnya; bisa dipersingkat.
4. **Label "Tujuan" pada kartu tujuan.** Saat ini tidak ada; posisi di bawah "Arahku" dan tanggal target dianggap cukup. Mau ditambah label?
5. **Dua jalan ke Jalur Saya pada "Belum tahu".** Tombol "Eksplorasi jalur" dan kartu "Kenali 3 jalur setelah lulus" sama-sama menuju Jalur Saya. Pertahankan keduanya atau ringkas?
6. **Teks DRAF baru** (bagian 6).
7. **Uji Android:** jadwalkan setelah Expo Go yang cocok dengan SDK 57 (atau development build) tersedia.

## 6. Teks baru, perlu persetujuan

| Teks | Tampil saat |
|---|---|
| Belum ada tujuan. | Siswa punya jalur tetapi belum punya tujuan aktif |
| Tulis tujuan | Tombol di samping teks di atas |
| Semua langkah | Tombol di kartu langkah berikutnya saat isinya sebuah langkah |

Semuanya tercatat di `docs/draf-teks-navigasi-v2.md`. Kombinasi terpadat 32 dari batas 40 kata. `docs/persetujuan-teks-rilis.json` tidak disentuh (`"disetujui": []`).

## 7. Masalah dan batas yang masih terbuka

1. **Android belum diuji** (alasan di ringkasan).
2. "Belum tahu" disimpan di perangkat saja (diterima di LANJUT_030); siswa ditanya sekali lagi di HP lain.
3. Tidak ada tangkapan "sebelum" asli untuk keadaan 01B; gambar sebelum berasal dari akhir 01A (bagian 2).
4. Tombol "Tutup" pada jendela pilih arah masih tampak terpotong di tepi bawah (dari 01A, kode jendela tidak diubah).
5. Di web, menyimpan atau mencentang saat offline tertahan tanpa pesan sampai tersambung (di luar Arah Saya, tidak diubah).
6. Run tes penuh kadang berhenti di berkas `samarkan-*` (tercatat di 01A). Pada 01B run penuh selesai (bagian 3), tetapi penyebab macet sebelumnya tetap belum diketahui.
7. Cache Metro yang basi bisa memunculkan galat "Couldn't find a screen named 'arah-saya'" bila saklar berubah. Selalu jalankan dengan `--clear` (`npm run web` sudah melakukannya).
8. Persentase progres memakai langkah yang terhubung ke tujuan saja. Langkah tanpa tujuan tidak dihitung.
