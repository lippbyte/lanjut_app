# LANJUT — Active Route & Feature Flag Matrix (Task 05A)

**Tanggal inventarisasi:** 17 Desember 2026  
**Reviewer:** Antigravity (Independent QA Reviewer, Read-Only terhadap source code & konfigurasi)  
**Basis pemeriksaan:** `app/`, `app.config.ts`, `metro.config.js`, `lib/fiturApp.ts`, `lib/navigasiV2.ts`, `scripts/web-dev.js`, `.env.development.local`, `.env`, dan `eas.json` pada `LANJUT - App` (`HEAD 3df9966e3f217168c35c2fbd81d62589eabc6371` dengan perubahan lokal uncommitted).

---

## 1. Status Konfigurasi Feature Flags Aktual

Tidak ada perubahan feature flag yang dilakukan selama review. Tabel di bawah membandingkan **konfigurasi dev aktual (`.env.development.local`)**, **profil EAS `eas.json`**, **templat produksi (`.env`)**, dan **mode uji internal redesign (`npm run web:jelajah`, `SAKLAR_JELAJAH_INTERNAL` di `scripts/web-dev.js`)**.

| Flag (`EXPO_PUBLIC_*`) | Bawaan `app.config.ts` & `.env.development.local` | `eas.json` (`production`, `preview`, `apk-sekolah`, `development`) | `eas.json` (`pilot`) | `.env` (Docker/Prod template) | Mode Uji Internal (`npm run web:jelajah`) |
| --- | :---: | :---: | :---: | :---: | :---: |
| `EXPO_PUBLIC_ALUR_MASUK_V2` | `0` (MATI) | `0` (MATI) | `0` (MATI) | Tidak disetel (`false`) | **`1` (AKTIF)** |
| `EXPO_PUBLIC_NAVIGASI_V2` | `0` (MATI) | `0` (MATI) | `0` (MATI) | Tidak disetel (`false`) | **`1` (AKTIF)** |
| `EXPO_PUBLIC_MODE_GELAP` | `0` (MATI) | `0` (MATI) | `0` (MATI) | Tidak disetel (`false`) | **`1` (AKTIF)** |
| `EXPO_PUBLIC_JALUR_TUJUAN` | `0` (MATI) | `0` (MATI) | `0` (MATI) | `1` (AKTIF) | **`1` (AKTIF)** |
| `EXPO_PUBLIC_DISCOVER` | `0` (MATI) | `0` (MATI) | `0` (MATI) | Tidak disetel (`false`) | **`1` (AKTIF)** |
| `EXPO_PUBLIC_ALAT_BELAJAR` | `0` (MATI) | `0` (MATI) | `0` (MATI) | Tidak disetel (`false`) | `0` (MATI) |
| `EXPO_PUBLIC_PORTOFOLIO` | `0` (MATI) | `0` (MATI) | **`1` (AKTIF)** | Tidak disetel (`false`) | `0` (MATI) |
| `EXPO_PUBLIC_KELOLA_DATA_AKUN` | `0` (MATI) | `0` (MATI) | **`1` (AKTIF)** | Tidak disetel (`false`) | `0` (MATI) |
| `EXPO_PUBLIC_MIKROFON_NGOBROL` | `0` (MATI) | `0` (MATI) | `0` (MATI) | `0` (MATI) | `0` (MATI) |
| `EXPO_PUBLIC_GALERI_KOMPONEN` | `0` (MATI) | `0` (MATI) | `0` (MATI) | Tidak disetel (`false`) | `0` (MATI) |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | Tidak disetel | Tidak disetel | Tidak disetel | `GOOGLE_CLIENT_ID=` (kosong) | Tidak disetel |

> **Catatan `npm run periksa-gerbang-rilis`:** Keluar dengan kode `1` (`BELUM BOLEH BUILD`): 19 isian `[ISI` di `lib/kebijakan-privasi.json` belum terisi dan 3 set teks (`Kebijakan privasi`, `Teks Portofolio`, `Teks unduh data dan hapus akun`) masih draf/belum disetujui, serta 45 berkas lain masih memuat 153 penanda `DRAF`. Oleh karena itu, seluruh saklar v2 dan fitur eksperimental tetap berstatus **draf / belum siap rilis publik** pada konfigurasi bawaan.

---

## 2. Inventaris Lengkap 43 Rute Halaman (`app/*.tsx`)

### 2.1 Rute Akar & Publik / Autentikasi

| Rute | Berkas | Status Konfigurasi Dev Aktual (`.env.development.local`, semua saklar `0`) | Status Mode Uji Internal (`web:jelajah`) | Mekanisme Gerbang / Keterangan |
| --- | --- | --- | --- | --- |
| `/` | `app/index.tsx` | **AKTIF** → alih ke `/linimasa` (atau `/masuk` bila keluar) | **AKTIF** → alih ke `/arah-saya` (atau `/masuk` + `PengantarV2` bila keluar) | `PembukaKelinci` (root overlay); `ruteAwalApp(extra)` |
| `/masuk` | `app/(auth)/masuk.tsx` | **AKTIF (v1 `LoginScreen` + `OnboardingScreen`)** | **AKTIF (`MasukV2` + `PengantarV2`)** | `ALUR_MASUK_V2`; tombol Google tersembunyi bila `EXPO_PUBLIC_GOOGLE_CLIENT_ID` kosong |
| `/daftar` | `app/(auth)/daftar.tsx` | **AKTIF (v1 `RegisterScreen`)** | **AKTIF (`DaftarV2`)** | `ALUR_MASUK_V2`; di Web melewati `PengantarV2` (`lewatiPengantarWeb`) |
| `/masuk-google` | `app/masuk-google.tsx` | **AKTIF (terdaftar di bundel, fallback `AuthLayout` v1)** | **AKTIF (`KerangkaV2`)** | Callback OAuth Google; di luar `(auth)` agar deep-link bekerja; pembersihan URL oleh `public/callback-google.js` |
| `/kebijakan-privasi` | `app/kebijakan-privasi.tsx` | **AKTIF (Publik)** | **AKTIF (Publik)** | Dapat dibuka tanpa login; teks lengkap kebijakan privasi |
| `/galeri-komponen` | `app/galeri-komponen.tsx` | **NONAKTIF (Diblokir `metro.config.js`)** | **NONAKTIF (Diblokir `metro.config.js`)** | Hanya masuk bundel saat `EXPO_PUBLIC_GALERI_KOMPONEN=1` dan bukan `NODE_ENV=production` |
| `+not-found` | `app/+not-found.tsx` | **AKTIF (Fallback 404)** | **AKTIF (Fallback 404)** | Menangani rute tidak dikenal |

### 2.2 Pilar Utama & Layar Sekunder v2 (Kelompok 1–4)

| Rute | Berkas | Status Konfigurasi Dev Aktual (`.env.development.local`) | Status Mode Uji Internal (`web:jelajah`) | Mekanisme Gerbang / Keterangan |
| --- | --- | --- | --- | --- |
| `/arah-saya` | `app/(app)/arah-saya.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/linimasa`)** | **AKTIF (Tab Pilar 1 — `ArahSayaV2`)** | Membutuhkan `EXPO_PUBLIC_NAVIGASI_V2=1` |
| `/langkah-saya` | `app/(app)/langkah-saya.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/daftar-periksa`)** | **AKTIF (Tab Pilar 3 — `LangkahSayaV2`)** | Membutuhkan `EXPO_PUBLIC_NAVIGASI_V2=1`; menggantikan `/daftar-periksa` di v2 |
| `/jejak-waktu` | `app/(app)/jejak-waktu.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/linimasa`)** | **AKTIF (Tab Pilar 4 — `JejakWaktuV2`)** | Membutuhkan `EXPO_PUBLIC_NAVIGASI_V2=1` |
| `/jalur-tujuan` | `app/(app)/jalur-tujuan.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/linimasa`)** | **AKTIF (Tab Pilar 5 — `JalurSayaV2`)** | Membutuhkan `EXPO_PUBLIC_JALUR_TUJUAN=1` (dan `NAVIGASI_V2=1` untuk UI v2) |
| `/jalur-tujuan-tulis` | `app/(app)/jalur-tujuan-tulis.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/linimasa`)** | **AKTIF (Halaman Anak — `TujuanTulisV2`)** | Membutuhkan `EXPO_PUBLIC_JALUR_TUJUAN=1` |
| `/discover` | `app/(app)/discover.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/linimasa`)** | **AKTIF (Tab Pilar 2 — `JelajahV2`)** | Membutuhkan `EXPO_PUBLIC_DISCOVER=1` (dan `NAVIGASI_V2=1` untuk UI v2) |
| `/discover-bidang` | `app/(app)/discover-bidang.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/linimasa`)** | **AKTIF (Halaman Anak — `BidangV2`)** | Membutuhkan `EXPO_PUBLIC_DISCOVER=1` dan `EXPO_PUBLIC_NAVIGASI_V2=1` |
| `/discover-rencana` | `app/(app)/discover-rencana.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/linimasa`)** | **AKTIF (Halaman Anak — `RencanaBidangV2`)** | Membutuhkan `EXPO_PUBLIC_DISCOVER=1`, `EXPO_PUBLIC_NAVIGASI_V2=1`, dan `EXPO_PUBLIC_JALUR_TUJUAN=1` |
| `/discover-refleksi` | `app/(app)/discover-refleksi.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/linimasa`)** | **AKTIF (Halaman Anak — `RefleksiJelajahV2`)** | Membutuhkan `EXPO_PUBLIC_DISCOVER=1` |
| `/discover-profil` | `app/(app)/discover-profil.tsx` | **NONAKTIF (Dikeluarkan `metro.config.js` + Redirect ke `/linimasa`)** | **AKTIF (Sekunder — `ProfilEksplorasiV2`)** | Membutuhkan `EXPO_PUBLIC_DISCOVER=1` |
| `/akun` | `app/(app)/akun.tsx` | **AKTIF (v1 `AkunScreen`)** | **AKTIF (Sekunder — `AkunScreen` dgn `TampilanAkunV2`)** | `TampilanAkunV2` aktif saat `NAVIGASI_V2=1` & `KELOLA_DATA_AKUN=0`; `AkunPrivasiV2` hanya bila `KELOLA_DATA_AKUN=1` |
| `/terima-kebijakan` | `app/(app)/terima-kebijakan.tsx` | **AKTIF (v1 `TerimaKebijakan`)** | **AKTIF (`TerimaKebijakanV2`)** | Menggunakan v2 saat `MODE_GELAP=1` atau `NAVIGASI_V2=1` |

### 2.3 Fitur Opsional yang Tetap Nonaktif di Mode Uji Internal (`web:jelajah`)

| Rute | Berkas | Status Dev Aktual | Status `web:jelajah` | Catatan Gate |
| --- | --- | --- | --- | --- |
| `/portofolio` | `app/(app)/portofolio.tsx` | **NONAKTIF** | **NONAKTIF** | `metro.config.js` blokir saat `EXPO_PUBLIC_PORTOFOLIO !== '1'` (hanya aktif di profil `eas.json` `pilot`) |
| `/portofolio-tulis` | `app/(app)/portofolio-tulis.tsx` | **NONAKTIF** | **NONAKTIF** | `EXPO_PUBLIC_PORTOFOLIO !== '1'` |
| `/portofolio-butir` | `app/(app)/portofolio-butir.tsx` | **NONAKTIF** | **NONAKTIF** | `EXPO_PUBLIC_PORTOFOLIO !== '1'` |
| `/hapus-akun` | `app/(app)/hapus-akun.tsx` | **NONAKTIF** (Redirect ke `/akun`) | **NONAKTIF** (Redirect ke `/akun`) | `EXPO_PUBLIC_KELOLA_DATA_AKUN !== '1'` (hanya aktif di profil `eas.json` `pilot`) |

### 2.4 Rute v1 & Alat Belajar (`EXPO_PUBLIC_ALAT_BELAJAR=0`)

| Rute | Berkas | Status Dev Aktual (`NAVIGASI_V2=0`) | Status `web:jelajah` (`NAVIGASI_V2=1`, `ALAT_BELAJAR=0`) | Mekanisme Pengalihan / Penjagaan |
| --- | --- | --- | --- | --- |
| `/linimasa` | `app/(app)/linimasa.tsx` | **AKTIF (Beranda v1)** | **TERALIHKAN ke `/arah-saya`** | `SlotAplikasi` & `AppShellV2` (`PENGALIHAN_V1_DI_V2`) mengalihkan tanpa me-mount layar v1 |
| `/daftar-periksa` | `app/(app)/daftar-periksa.tsx` | **AKTIF (Checklist v1)** | **TERALIHKAN ke `/langkah-saya`** | `SlotAplikasi` & `AppShellV2` (`PENGALIHAN_V1_DI_V2`) |
| `/arsip`, `/arsip-kartu`, `/arsip-tulis`, `/arsip-modul`, `/arsip-modul-unggah` | `app/(app)/arsip*.tsx` | **AKTIF (v1)** | **TERTUTUP → alih ke `/arah-saya`** | `ruteAlatBelajarTertutup` (`RUTE_ALAT_BELAJAR_TERTUTUP` di `lib/navigasiV2.ts`) |
| `/latihan`, `/latihan-riwayat` | `app/(app)/latihan*.tsx` | **AKTIF (v1)** | **TERTUTUP → alih ke `/arah-saya`** | `ruteAlatBelajarTertutup` |
| `/level-in` | `app/(app)/level-in.tsx` | **AKTIF (v1)** | **TERTUTUP → alih ke `/arah-saya`** | `ruteAlatBelajarTertutup` |
| `/ngobrol` | `app/(app)/ngobrol.tsx` | **AKTIF (v1)** | **TERTUTUP → alih ke `/arah-saya`** | `ruteAlatBelajarTertutup` (`EXPO_PUBLIC_MIKROFON_NGOBROL=0`) |
| `/persetujuan-ortu` | `app/(app)/persetujuan-ortu.tsx` | **AKTIF (v1)** | **TERTUTUP → alih ke `/arah-saya`** | `ruteAlatBelajarTertutup` |
| `/jenjang-saya`, `/pilih-mapel`, `/eksplorasi-tujuan`, `/cek-posisi`, `/gaya-belajar`, `/cerita-alumni` | `app/(app)/*.tsx` | **AKTIF (v1)** | **TERTUTUP → alih ke `/arah-saya`** | `ruteAlatBelajarTertutup` |
| `/khusus-smk` | `app/(app)/khusus-smk.tsx` | **Redirect ke `/jenjang-saya`** | **TERTUTUP → alih ke `/arah-saya`** | `ruteAlatBelajarTertutup` + redirect internal |

### 2.5 Gerbang Overlay Tanpa URL Khusus (`app/(app)/_layout.tsx`)

1. **`BuatSandiBaruScreen`**: Menutup semua rute `(app)` bila `pengguna.perlu_sandi_baru === true`.
2. **`IsiKelasScreen` / `IsiJenisSekolahScreen`**: Menahan rute selain `/akun` bila `kelas` atau `jenis_sekolah` (kelas 10–12) belum terisi.
3. **`GerbangArahV2`**: Aktif hanya saat `EXPO_PUBLIC_ALUR_MASUK_V2=1` setelah gerbang 1 & 2 beres dan `useTanyaArahV2` bernilai `'tanya'`.
4. **`PromptKebijakanV2`**: Muncul setelah gerbang 1–3 selesai bila `kebijakan_terkini` belum dipenuhi (kecuali di `/terima-kebijakan`).
