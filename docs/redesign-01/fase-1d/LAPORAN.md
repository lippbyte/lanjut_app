# Redesign 01D: integrasi aset dan finalisasi visual Arah Saya

16 Desember 2026. Dasar: tag `uat-redesign-01c`. **Belum di-commit, tidak di-push, tidak di-merge, tidak di-deploy.** Fase 2 tidak dimulai.

**Status: siap untuk penerimaan visual dari web. Native belum diuji.**

Lihat [VISUAL-COMPARISON.md](VISUAL-COMPARISON.md), [ASSET-MANIFEST.md](ASSET-MANIFEST.md), [EXPO-GO-FASE-1D.md](EXPO-GO-FASE-1D.md).

## Yang berubah

- **Aset:** 16 WebP transparan di `assets/ilustrasi/`, registri bertipe `components/v2/aset.ts`, pembuat `scripts/aset-ilustrasi.py`.
- **Kepala Arah Saya:** langit `#D4EEFE`, sekolah dan awan (`components/screens/v2/LatarLangit.tsx`), app bar transparan hanya di halaman ini dengan wordmark di tengah, tanpa maskot kedua.
- **Pendamping:** kelinci berwarna; pose `menyapa`, `eksplorasi` (belum ada tujuan dan belum ada langkah), `piala` (langkah baru selesai atau semua selesai).
- **Gerak:** muncul dan melambai sekali per sesi, lompatan saat diketuk dan saat jadi piala. Mati bila "Kurangi gerakan". Tanpa pustaka baru.
- **Tidak berubah:** API, basis data, logika data, `package.json`, `app.config.ts`, `eas.json`, halaman lain, tab bar, dan pekerjaan Jelajah.

Halaman lain terkena hanya lewat komponen bersama: `AppBarV2` (perilaku baru hanya saat `menyatu`), `AppShellV2` (mencatat gulir), dan tiga token ukuran maskot.

## Pengujian

| Uji | Hasil |
|---|---|
| `tsc --noEmit` | bersih |
| 15 berkas tes terarah | 183 dari 184 lulus. Satu gagal lama: `app/+not-found.tsx` memakai komponen v2 (tidak disentuh) |
| Semua tes tanpa basis data (37 berkas, dijalankan sebelum penyesuaian sapaan) | 368 dari 389 lulus. 21 gagal: jalur di luar repo (`LANJUT_App` sudah berganti nama), `+not-found`, dan satu pola lama di `refinement-051`; tidak satu pun membaca berkas yang diubah di 01D |
| Tes berbasis basis data | tidak dijalankan (backend tidak berubah) |
| Rekaman klik Arah Saya | 22 dari 22 |
| Panel maskot (390x844 terang dan gelap) | 32 dari 32 |
| Keadaan data: ada tujuan, tanpa tujuan, tanpa langkah, semua selesai, gerbang awal | tanpa overflow, konsol bersih |
| Langkah selesai lalu kembali | pose piala dan 1/2 langkah (data disimulasikan di peramban) |
| Pose `eksplorasi` | **hanya dari tes unit**; tidak berhasil dimunculkan di peramban karena jalur yang dipilih selalu menyarankan satu langkah |
| Kurangi gerakan | kelinci tidak bergerak |
| Sasaran sentuh | semua minimal 48 (kecuali tautan lewati yang tersembunyi sampai difokus) |
| Ukuran 320, 360, 390, 412, 768, 1280; gelap | tanpa gulir horizontal |
| Huruf 1,3x (tiruan di web) | sapaan dan gelembung tidak bertumpuk |
| Kontras teks di ujung atas langit | 14,31 (terang), 10,45 (gelap) |
| Ekspor Android (`expo export`) | berhasil; 16 WebP 507 KB, total aset 5.838 KB. **Kompilasi, bukan uji perangkat** |
| Expo Go / HP | **tidak diuji** (tidak ada perangkat) |

Ketinggian kartu "Langkah berikutnya" (web):

| Layar | Atas sampai bawah kartu | Atas tab bar |
|---|---|---|
| 360x640 | 433 sampai 533 | 542, terlihat penuh |
| 390x844 | 563 sampai 679 | 746, terlihat penuh |
| 412x915 | 563 sampai 679 | 817, terlihat penuh |
| 320x568 | 433 sampai 557 | 470, perlu gulir |

## Risiko dan yang belum

- Dengan nama tampilan panjang atau huruf besar di 360x640, sebagian kartu aksi berada di bawah tab bar dan perlu digulir.
- Label tab "Langkah Saya" terpotong di tengah kata pada huruf 1,3x di 360 (tab bar tidak diubah di 01D).
- Layar gerbang awal memiliki dua H1 dan satu teks berisi tanda pisah panjang. Keduanya sudah ada sebelumnya di komponen lain.
- Kejernihan ilustrasi, kedip saat memuat, dan kelancaran gerak di HP belum diketahui.
- Performa tidak diukur.
- Teks petunjuk maskot masih DRAF.

## Delivery Gate (antislop)

Arah: redesain satu layar; pembaca siswa SMA; gaya Living Companion dari mockup PO; ENERGY 2 / RHYTHM 2 / MOTION 1.

| Butir | Hasil | Bukti |
|---|---|---|
| R-02 tanda pisah panjang | PASS | tes `redesign-01d` dan `redesign-01-fase1`; dokumen 01D diperiksa |
| R-03 mobile | PASS (web) | tanpa gulir horizontal di semua ukuran |
| R-17, R-18, R-36, R-38 data dan klaim | PASS | tanpa 70%, lonceng, subjudul klaim, atau testimoni |
| R-23 aset | PASS | hanya aset paket resmi; tidak ada logo atau maskot digambar ulang |
| R-24, R-26 navigasi dan kontrol | PASS | rekaman klik 22 langkah |
| R-25 kontras | PASS | 14,31 dan 10,45; kartu aksi 6,70 dan 8,64 |
| R-27 keadaan | PASS (web) | memuat, galat jaringan, dan belum ada tujuan dipotret dengan kepala baru |
| R-28 FAQ | tidak berlaku | tidak ada FAQ |
| R-32 papan ketik | PASS (web) | Tab masuk panel, Escape menutup, fokus kembali |
| R-33 tanpa tambal skrip | PASS | semua diubah di sumber; skrip hanya membuat gambar |
| R-34 dua tema | PASS (web) | potret terang dan gelap |
| R-35 dijalankan dan diklik | PASS (web), native belum | tabel pengujian |
| R-37 arah desain | PASS | mockup 01 dan standar EDILAKSO |
| R-39 semantik | PASS | tombol kelinci bernama, gambar hiasan tersembunyi |
| R-40 performa | PASS | ruang gambar dipesan lewat rasio; tidak ada angka performa diklaim |
| R-01, R-07, R-10, R-13 gradasi, latar, kaca, pendar | PASS | hanya gradasi langit (dari acuan) dan gradasi kartu aksi |
| R-04, R-06, R-08, R-09 ikon, huruf, panah, lencana | PASS | Phosphor, Poppins, tanpa lencana |
| R-12, R-14, R-19, R-22 bayangan, kartu, gerak, ilustrasi | PASS | satu gerak per peristiwa; ilustrasi adalah aset merek |
| Liveliness | PASS | satu fokus (kartu aksi), satu aksen, motif kelinci |
| R-05, R-11, R-15, R-16, R-20, R-21, R-29, R-30 | PASS | susunan dari isi nyata; palet dan radius dari token |
| R-31 alasan tercatat | PASS | tabel perbedaan di VISUAL-COMPARISON |
