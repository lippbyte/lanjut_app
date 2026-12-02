# Perbaikan UX-047-003 — Pemulihan Manajemen Profil & Konsistensi Lintas Layar

- **Temuan:** `UX-047-003` (Kritis / P0)
- **Status Akhir:** `DONE` (manajemen profil lengkap & status persetujuan pendamping read-only dipulihkan di `AkunPrivasiV2`; perluasan onboarding multi-tujuan non-kuliah lengkap tetap masuk Task 050 sesuai cakupan)

---

## 1. Masalah yang Ditemukan pada LANJUT_047
1. `AkunPrivasiV2.tsx` (`/akun`) hanya menampilkan `nama_tampilan`, `@nama_pengguna`, dan `email`, tanpa menampilkan maupun menyediakan suntingan untuk `kelas`, `jenis_sekolah`, `prodi_impian`, `gaya_belajar`, maupun status persetujuan orang tua/wali — berbeda dari kapabilitas lengkap di v1 (`AkunScreen.tsx`).
2. `JalurSayaV2.tsx` menampilkan keterangan `'Prodi impian · Akun & Privasi'`, tetapi di `Akun & Privasi` (`AkunPrivasiV2.tsx`) sebelumnya tidak ada prodi impian yang dapat dilihat atau diubah.
3. Terdapat kekhawatiran siswa jalur non-kuliah (*Bekerja* / *Wirausaha*) terjebak prodi atau tidak dapat mengosongkan `prodi_impian` pada profil.

---

## 2. Perubahan Teknis yang Diterapkan

### A. Logika Murni & Teks Profil (`LANJUT - App/lib/akunPrivasiV2.ts`, `docs/draf-teks-akun-privasi-v2.md`)
- Menambahkan `TEKS_PROFIL_AKUN_V2` serta fungsi murni yang dapat diuji langsung tanpa React Native:
  - `statusPendampingAkun()`: memetakan `StatusPersetujuan` (`usePersetujuan().data.ortu_wali_aktif`) ke status **hanya-baca / read-only** (`Sudah tercatat`, `Belum tercatat`, `Memeriksa…`, `Belum tersedia`) dengan keterangan jujur bahwa persetujuan terverifikasi bersumber dari server dan tidak dapat dimanipulasi di layar ini.
  - `labelSekolahProfilV2()`: memformat `Kelas X · SMA/SMK/MA/SMP` (atau fallback jujur bila belum lengkap).
  - `validasiProfilV2()`: memvalidasi `nama_tampilan` (`1..100` karakter), `kelas`, dan `jenis_sekolah` (`SMA`/`SMK`/`MA` wajib saat kelas `10–12`; otomatis `SMP` untuk `7–9`), sambil **tetap membiarkan `prodi_impian` & `gaya_belajar` opsional (nullable)**.
  - `buatMuatanUbahProfilV2()`: menyusun payload `DataUbahProfil` **parsial** hanya untuk medan yang berubah sehingga pembaruan profil tidak pernah menimpa `minat_rumpun`, `mapel_pilihan`, `kesiapan_ujian`, atau `email`.
- Seluruh teks tetap pada layar `/akun` utama (`TEKS_AKUN_PRIVASI_V2`) tetap dijaga `<= 40` kata per keadaan layar, dan teks pemulihan profil tercatat di `docs/draf-teks-akun-privasi-v2.md` §4.

### B. Tampilan & Editor Profil di `AkunPrivasiV2.tsx`
- **Urutan kartu dipertahankan:** `1. Akunku` -> `2. Tampilan` -> `3. Datamu` -> `4. Hapus akun` -> `5. Keluar`.
- Di dalam kartu **`1. Akunku`**:
  - Menampilkan baris `Kelas & Sekolah`, `Prodi impian` (diambil dinamis dari `useProdi()`, bukan ID mentah), `Gaya belajar` (`labelGayaBelajar()`), serta baris `Persetujuan orang tua/wali` **read-only** tanpa saklar palsu yang bisa diklik siswa.
  - Tombol **`Ubah profil`** membuka `DialogV2` responsif (layar penuh nyaman digulir di mobile, dialog terpusat `maxWidth: 580 px` dengan `Escape` di desktop).
  - Siswa dapat mengosongkan kembali `prodi_impian` maupun `gaya_belajar` ke `null` (`Belum memilih / Jalur non-kuliah (opsional)`).
  - Saat `PATCH /api/v1/pengguna/saya` berhasil lewat `useUbahProfil()`, konteks `AuthProvider` (`perbaruiPengguna`) langsung terbarui (tersinkron ke `JalurSayaV2` dan bertahan setelah muat ulang halaman), dan bila `kelas` berubah ikut menyinkronkan `useSaringDaftarPeriksa`.

---

## 3. Konsistensi Lintas Layar & Kompatibilitas Pendaftaran Non-Kuliah
- Pada `DaftarV2.tsx`, langkah `prodi` tetap bersifat opsional (`"Boleh dijawab belum"` / `"Belum, aku belum tahu"` dengan nilai internal `BELUM_PRODI` yang tidak mengirim `prodi_impian` ke API pendaftaran).
- Pada `AkunPrivasiV2.tsx`, pengguna non-kuliah yang sebelumnya sempat memilih prodi dapat mengosongkannya ke `null`, dan `JalurSayaV2.tsx` otomatis menyesuaikan kartu `'Prodi impian · Akun & Privasi'` sesuai status aktual akun.
- Perluasan alur onboarding multi-jalur komprehensif (siswa langsung bekerja/wirausaha sejak pendaftaran v2) dicatat tetap berada pada cakupan **Task 050**.
