# Redesign 02: inventaris rute dan urutan kelompok

Disusun dari kode (`app/`, `lib/navigasiV2.ts`, saklar pilot) pada 16 Des 2026. Acuan visual: Arah Saya 01D.
Saklar pilot yang menyala: navigasiV2, alurMasukV2, modeGelap, jalurTujuan, discover. Mati: portofolio, kelolaDataAkun, alatBelajar.

## Peta rute

| Kelompok | Rute | Layar yang tampil di pilot | Status |
|---|---|---|---|
| Acuan | `/arah-saya` | ArahSayaV2 | 01D, diterima PO |
| 1. Halaman tab | `/langkah-saya` | LangkahSayaV2 | **Selesai, menunggu review PO** |
| 1. Halaman tab | `/jalur-tujuan` | JalurSayaV2 | **Selesai, menunggu review PO** |
| 1. Halaman tab | `/jalur-tujuan-tulis` | TujuanTulisV2 | **Selesai, menunggu review PO** |
| 1. Halaman tab | `/jejak-waktu` | JejakWaktuV2 | **Selesai, menunggu review PO** |
| 2. Profil dan akun | `/discover-profil` | ProfilEksplorasiV2 | Belum |
| 2. Profil dan akun | `/akun` | AkunScreen v1 (AkunPrivasiV2 hanya bila kelolaDataAkun menyala) | Belum, lihat keputusan PO no. 3 |
| 2. Profil dan akun | `/terima-kebijakan`, `/kebijakan-privasi`, prompt kebijakan | TerimaKebijakanV2, KebijakanPrivasiV2, PromptKebijakanV2 | Belum |
| 3. Masuk dan pengantar | `/masuk`, `/daftar`, pengantar, pilih arah | MasukV2, DaftarV2, PengantarV2, KecenderunganV2, GerbangArahV2 (bingkai KerangkaV2) | Belum |
| 3. Masuk dan pengantar | `/masuk-google` | layar v1 (AuthUI) | Belum |
| 4. Jelajah | `/discover`, `/discover-bidang`, `/discover-rencana`, `/discover-refleksi` | JelajahV2, BidangV2, RencanaBidangV2, RefleksiJelajahV2 | **Tertahan**: berkasnya memuat pekerjaan Jelajah yang belum di-commit |
| Saklar mati | `/portofolio`, `/portofolio-tulis`, `/portofolio-butir` | RekamJejakV2 (ada, tidak tampil di pilot) | Menunggu keputusan PO |
| Saklar mati | `/hapus-akun` | HapusAkunV2 (tidak tampil di pilot) | Menunggu keputusan PO |
| Saklar mati | `/arsip*`, `/latihan*`, `/level-in`, `/ngobrol`, `/persetujuan-ortu`, `/jenjang-saya`, `/khusus-smk`, `/pilih-mapel`, `/eksplorasi-tujuan`, `/cek-posisi`, `/gaya-belajar`, `/cerita-alumni` | Layar v1; dialihkan ke `/arah-saya` saat alatBelajar mati | Tidak dikerjakan |
| Pengalihan | `/linimasa`, `/daftar-periksa` | Dialihkan ke `/arah-saya` dan `/langkah-saya` | Tidak perlu |
| Lain | `+not-found`, `galeri-komponen`, `index` | Sudah token v2 / alat pengembang / pengalih | Tidak perlu |

## Urutan

1. **Kelompok 1** (halaman tab, paling dekat dengan Arah Saya: shell, app bar, dan tab yang sama). Selesai, menunggu review PO.
2. **Kelompok 2** profil, akun, kebijakan. Setelah kelompok 1 diterima.
3. **Kelompok 3** masuk dan pengantar (bingkai KerangkaV2 dipakai bersama, jadi satu perubahan menjangkau semua).
4. **Kelompok 4** Jelajah dan Detail Bidang, setelah PO memutuskan nasib pekerjaan Jelajah yang belum di-commit.

## Keputusan PO yang dibutuhkan

1. **Jelajah dan Detail Bidang**: `JelajahV2.tsx`, `BidangV2.tsx`, `GridResponsifV2.tsx` berubah dan `JelajahUI.tsx` baru, semuanya belum di-commit dan bukan bagian redesign. Pilihan: commit atau buang dulu pekerjaan itu, atau izinkan redesign di atasnya.
2. **Layar di balik saklar mati** (Rekam Jejak/Portofolio, Hapus Akun, Level-In, Arsip, Ngobrol dan lainnya): tidak tampil di pilot. Redesign layar v1 di balik alatBelajar berarti menulis ulang ke v2, yaitu pekerjaan baru. Usul: tunda sampai saklarnya akan dinyalakan.
3. **`/akun`**: di pilot yang tampil adalah layar v1. Mengubah tampilannya berarti menyentuh layar v1 atau menyalakan kelolaDataAkun. Perlu pilihan PO.
