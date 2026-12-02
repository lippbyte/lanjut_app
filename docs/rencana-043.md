# Rencana 043 — profil `tester-v2` (terkonfigurasi, belum dibangun)

**Tanggal:** 2 Des 2026
**Dasar:** `main` `1c525f6`. Branch kerja `lanjut-043-tester-v2` dibuat dari `main`, bukan dari `lanjut-v2-dev`. `lanjut-v2-dev` `394b784` sudah menjadi ancestor `main` (PR #37), jadi tidak ada isi yang hilang. Spesifikasi lama melarang branch baru; itu tidak berlaku lagi karena branch induknya sudah masuk `main`.
**Status:** siap ditinjau. **Tidak di-merge.** Tidak ada `eas build`.

## 1. Pemeriksaan awal
- `origin/main` memuat `9477371` (LANJUT_042): ya.
- `server/.env` tidak dibaca atau ditampilkan.
- Basis data `lanjut_dev` dan `lanjut_test` tidak dijalankan di lingkungan ini. Suite server dijalankan tanpa MySQL, lihat bagian 6.

## 2. Matriks saklar klien (ringkas)
Saklar dibaca di `lib/fiturApp.ts` dan `app.config.ts`. Nilai bawaan di kode adalah mati kecuali disebut lain.

| Saklar | Nilai `tester-v2` | Alasan |
|---|---|---|
| `NAVIGASI_V2` | 1 | navigasi v2 yang dipakai penguji |
| `ALUR_MASUK_V2` | 1 | alur masuk v2 |
| `MODE_GELAP` | 1 | mode gelap, sudah diuji di LANJUT_039 |
| `KELOLA_DATA_AKUN` | 1 | ekspor dan hapus akun, sesuai keputusan 1 Des |
| `JALUR_TUJUAN` | 1 | lihat bagian 3 |
| `ALAT_BELAJAR` | 0 | di luar keputusan penguji |
| `PORTOFOLIO` | 0 | keputusan Khalifa 1 Des: foto dapat memuat wajah |
| `DISCOVER` | 0 | keputusan Khalifa 1 Des: refleksi bebas |
| `GALERI_KOMPONEN` | 0 | galeri internal |
| `MIKROFON_NGOBROL` | 0 | mikrofon tidak diuji di putaran pertama |

**Ketergantungan yang belum dibuktikan penuh:** belum ada pembacaan kode lengkap untuk setiap pemanggil saklar. Matriks ini dibuat dari daftar saklar, bukan dari peta pemanggil. Peta pemanggil lengkap masih terbuka (lihat bagian 7).

## 3. Keputusan `JALUR_TUJUAN`
**Pilihan:** menyala (1).
**Aturan spesifikasi:** menyala hanya bila yang tampil adalah keadaan kosong yang jujur dan tidak meminta data baru.
**Bukti:** `LANJUT_FEATURE_INVENTORY.md` (B4) mencatat bahwa daftar jalur kosong untuk penguji. Teks ketiga jalur disetujui PO (Task 050), tetapi status berkas `jalur-minat.json` masih `belum_diverifikasi`.
**Risiko:** jika ternyata menampilkan konten draf, nilai ini harus dibalik ke 0. Khalifa dapat membaliknya.

## 4. Izin native
- Izin kamera dan foto hanya dimasukkan ke `app.config.ts` bila `PORTOFOLIO_AKTIF` menyala (blok `expo-image-picker`). Build `tester-v2` dengan `PORTOFOLIO=0` **sudah tidak meminta izin itu**. Tidak perlu perubahan kode untuk itu.
- Teks izin foto dan kamera diganti menjadi teks netral dan ditandai `DRAF (LANJUT_043)`. Teks ini hanya dipakai bila `PORTOFOLIO` menyala.
- **Belum dilakukan:** mendaftarkan teks DRAF ke mekanisme gerbang rilis (`docs/persetujuan-teks-rilis.json`). Spesifikasi melarang menyentuh berkas itu tanpa keputusan. Usulan: keputusan PO apakah teks izin ini didaftarkan sekarang atau setelah PORTOFOLIO disetujui.
- Peta izin native lengkap (kamera, mikrofon, penyimpanan, dan pemanggilnya) belum dibuat.

## 5. Jadwal: `status_jadwal_berikutnya` (jawaban tegas)
- `lib/linimasa.ts` mengimpor `server/data-konten/linimasa.json` langsung (baris 2). Berkas itu **ikut di-bundle** ke klien.
- Tidak ditemukan pengambilan jadwal dari server untuk `status_jadwal_berikutnya`. Pencarian di `server/src` tidak menemukan pemakainya.
- **Jawaban:** bila jadwal resmi terbit dan hanya server yang diperbarui, APK lama **tidak** berubah. Perubahan hanya sampai ke penguji lewat build baru.
- Sesuai spesifikasi bagian 4: tidak ada perubahan kode di bagian ini, karena syarat "klien sudah mengambil dari server" tidak terpenuhi. Pilihan yang lebih besar (endpoint baru atau pengambilan jadwal dari server) tidak dikerjakan. Biayanya perlu diputuskan Khalifa.
- Data jadwal tidak diubah. `diperiksa_pada` tetap `2026-11-27`; selisih per 2 Des adalah 5 hari, di bawah ambang 14 hari.

## 6. Token (peta)
- **Native:** `api/penyimpananAman.ts` memakai `expo-secure-store` (`SecureStore.getItemAsync`, `setItemAsync`, `deleteItemAsync`).
- **Web:** `api/penyimpananAman.web.ts` mengekspor null (sesuai catatan audit). `lib/sesiAman.ts` memakai AsyncStorage sebagai jalur lama. **Belum diverifikasi** di browser; ini Q6 di `LANJUT_OPEN_DECISIONS.md`.
- **Belum dapat dibuktikan tanpa HP fisik:** token bertahan setelah aplikasi ditutup di Expo Go, dan perilaku SecureStore di APK.

## 7. Yang belum dikerjakan
- Matriks saklar lengkap dengan peta pemanggil (bagian 2).
- Peta izin native lengkap (bagian 4).
- Pendaftaran DRAF di gerbang rilis (bagian 4), menunggu keputusan PO.
- Tes database dan suite penuh di `lanjut_test`: belum dijalankan (tidak ada MySQL di lingkungan ini).
- Cadangan produksi dan bukti pemulihan: masih terbuka (di luar task ini).
- Perbaikan GET tersembunyi (`screenLayout`): ditunda sesuai spesifikasi.

## 8. URL server penguji
`EXPO_PUBLIC_API_URL` diisi penanda `ISI_URL_SERVER_PENGUJI`. **Khalifa harus memutuskan URL ini sebelum build pertama.** Tidak ada URL produksi di profil ini.
