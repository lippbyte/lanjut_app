# Fase 0 — Inventaris Produk Aktual (`01-product-inventory.md`)

> **Lingkup:** Audit baca-saja terhadap seluruh direktori `LANJUT - App/app/`, `components/`, `lib/`, `hooks/`, `providers/`, `api/`, `theme/`, `server/`, `metro.config.js`, `app.config.ts`, dan `docs/` pada kondisi Web v2 (`LANJUT_046`).

---

## 1. Peta Arsitektur Teknis & Konfigurasi Saat Ini

- **Codebase tunggal:** `LANJUT - App/` (Expo SDK 57, React Native 0.86, Expo Router, TypeScript, React Query v5 tanpa persistensi disk).
- **Desain token & tema v2:** `theme/v2/token.ts` (`Poppins` + `Source Sans 3`, kelipatan `ruang` 8 pt), `theme/v2/warna.ts` (`warnaTerang` `#FFFFFF`/`#F4F7FB`, `warnaGelap` Midnight Navy `#0C1B33`/`#16294A`), `theme/v2/kontras.ts`.
- **Feature Flags (`app.config.ts`, `lib/fiturApp.ts`):**
  - **Aktif pada sesi uji Web v2:** `EXPO_PUBLIC_ALUR_MASUK_V2=1`, `EXPO_PUBLIC_NAVIGASI_V2=1`, `EXPO_PUBLIC_MODE_GELAP=1`, `EXPO_PUBLIC_JALUR_TUJUAN=1` (+ server `JALUR_TUJUAN_AKTIF=true`), `EXPO_PUBLIC_KELOLA_DATA_AKUN=1`.
  - **Nonaktif (wajib dipertahankan mati):** `EXPO_PUBLIC_ALAT_BELAJAR=0`, `EXPO_PUBLIC_DISCOVER=0` (`DISCOVER_AKTIF=false`), `EXPO_PUBLIC_PORTOFOLIO=0` (`PORTOFOLIO_AKTIF=false`), `EXPO_PUBLIC_MIKROFON_NGOBROL=0`, `EXPO_PUBLIC_GALERI_KOMPONEN=0`, DB `ai_aktif='0'`, DB `event_sekolah_aktif='0'`, `SMTP=false`, `GOOGLE=false`.
  - **Catatan penting bawaan repo:** `.env.example`, `.env.development.local`, dan `docs/WEB-DEVELOPMENT.md:58-68` masih menyetel semua saklar klien `= 0` secara bawaan, sehingga menjalankan `npm run web:dev` tanpa override sesi PowerShell akan membuka **tampilan v1** (`/linimasa`), bukan pengalaman v2.

---

## 2. Diagram Hubungan Halaman & Rute Aktual

```mermaid
flowchart TD
    Root["/ (app/index.tsx)"] -->|ruteAwalApp| AuthOrApp{"Status Sesi (AuthProvider)"}
    AuthOrApp -->|Keluar + perluOnboarding| Pengantar["PengantarV2 (3 kartu)"]
    AuthOrApp -->|Keluar + deep link /daftar atau sudahLihatWeb| Daftar["/daftar (DaftarV2 · 8–9 langkah)"]
    AuthOrApp -->|Keluar| Masuk["/masuk (MasukV2)"]
    Pengantar --> Masuk
    Pengantar --> Daftar
    Masuk -->|"Lanjut / Masuk"| Gerbang{"Gerbang Pasca-Masuk ((app)/_layout.tsx)"}
    Daftar -->|"Buat akun"| Gerbang
    Gerbang -->|"Sandi sementara"| BuatSandi["BuatSandiBaruScreen (v1)"]
    Gerbang -->|"Kelas kosong"| IsiKelas["IsiKelasScreen (v1)"]
    Gerbang -->|"SMA/SMK/MA belum diisi"| IsiSekolah["IsiJenisSekolahScreen (v1)"]
    Gerbang -->|"Belum pilih arah v2"| GerbangArah["GerbangArahV2"]
    Gerbang -->|"Kebijakan baru + perlu tanya"| PromptKebijakan["PromptKebijakan (v1)"]
    Gerbang -->|"Lengkap"| ArahSaya["/arah-saya (ArahSayaV2 · Beranda)"]

    ArahSaya -->|Sidebar / Kartu| JejakWaktu["/jejak-waktu (JejakWaktuV2)"]
    ArahSaya -->|Sidebar / Kartu| LangkahSaya["/langkah-saya (LangkahSayaV2)"]
    ArahSaya -->|Sidebar / Kartu| JalurSaya["/jalur-tujuan (JalurSayaV2)"]
    JalurSaya -->|Tulis / Ubah| JalurTulis["/jalur-tujuan-tulis (TujuanTulisV2)"]
    ArahSaya -->|Sidebar / Tab 'Profil Saya'| Akun["/akun (AkunPrivasiV2)"]
    Akun --> HapusAkun["/hapus-akun (HapusAkunV2)"]
    Akun --> TerimaKebijakan["/terima-kebijakan (TerimaKebijakanV2)"]
    Masuk --> KebijakanPub["/kebijakan-privasi (KebijakanPrivasiV2)"]
    Daftar --> ModalKebijakan["ModalKebijakanV2"]

    DisabledBlock["/discover*, /portofolio*, /galeri-komponen (Diblokir metro.config.js)"] --> NotFound["/+not-found (HalamanTidakDitemukan)"]
    AlatBelajar["17 Rute Alat Belajar v1 (/arsip, /ngobrol, dll.)"] -->|"Mount hidden + API GET sesaat lalu redirect"| ArahSaya
    BocoranV1["/linimasa & /daftar-periksa (Tidak ditutup!)"] -->|"Masih merender UI v1 di dalam AppShellV2"| LinimasaV1["LinimasaScreen / DaftarPeriksaScreen"]
```

---

## 3. Inventaris Lengkap 44 Berkas di `app/` & Fitur

Direktori `app/` berisi **44 berkas**: `3` `_layout.tsx`, `1` `+html.tsx`, `1` `+not-found.tsx`, dan **`39` rute halaman** (`6` root/auth + `33` di `(app)/`). *(Catatan pembaruan dokumentasi: `docs/peta-navigasi-v2.md:23` sebelumnya masih mencatat 43 berkas sebelum penambahan `+not-found.tsx`).*

### 3.1 Fitur & Rute Aktif (Web v2)

| Rute | Layar / Komponen | Status | Fungsi Aktual & Catatan Implementasi |
|---|---|---|---|
| `/` | `app/index.tsx` | **Aktif** | Mengarahkan otomatis ke `ruteAwalApp` (`/arah-saya` bila `NAVIGASI_V2=1`). |
| `/masuk` | `(auth)/masuk.tsx` → `MasukV2` | **Aktif** | Masuk via nama pengguna + kata sandi; menyediakan tab mode `kode email` (nonaktif oleh `SMTP=false` baru saat submit) & `<TombolGoogle />` (mengembalikan `null` bila `GOOGLE=false`). |
| `/daftar` | `(auth)/daftar.tsx` → `DaftarV2` | **Aktif** | Wizard 8–9 langkah (`usia >=18`, `orang_tua` opsional, `nama` + `sandi`, `email` opsional, `privasi`, `jenjang`, `kelas`, `jenis_sekolah`, `prodi_impian`, `siap`). |
| `/kebijakan-privasi` | `app/kebijakan-privasi.tsx` → `KebijakanPrivasiV2` | **Aktif** | Menampilkan `lib/kebijakan-privasi.json` beserta 19 placeholder `[ISI: ...]` dan banner `"DRAF — belum berlaku"`. |
| `/+not-found` | `app/+not-found.tsx` | **Aktif** | Layar 404 kustom Bahasa Indonesia (Light/Dark) untuk rute tak dikenal dan rute blokir Metro (`/discover`, `/portofolio`). |
| `/arah-saya` | `(app)/arah-saya.tsx` → `ArahSayaV2` | **Aktif** | Beranda v2: sapaan nama, chip/pintu `Arahku`, 1 kartu `Langkah berikutnya`, kartu navigasi ke `Jalur Saya` & `Langkah Saya`. |
| `/jejak-waktu` | `(app)/jejak-waktu.tsx` → `JejakWaktuV2` | **Aktif** | Menampilkan jadwal SNPMB/TKA (`Segera`, `Berikutnya`, `Sudah lewat`). Kosong (jujur) untuk kelas 7–11 dan 2027 belum resmi. |
| `/langkah-saya` | `(app)/langkah-saya.tsx` → `LangkahSayaV2` | **Aktif** | Kelas 12: filter `TKA / SNBP / SNBT` + checklist PTN + `Tambah langkah riset prodi`. Kelas 10–11: hanya riset prodi. |
| `/jalur-tujuan` | `(app)/jalur-tujuan.tsx` → `JalurSayaV2` | **Aktif** | Pilihan jalur minat (saat ini kosong karena 3 baris `jalur_minat` berstatus `draf`), `prodi_impian` read-only, daftar `Tujuanmu` berversi, & `Perjalananmu`. |
| `/jalur-tujuan-tulis` | `(app)/jalur-tujuan-tulis.tsx` → `TujuanTulisV2` | **Aktif** | Form `/jalur-tujuan-tulis` (tulis baru / ubah tujuan ke versi baru). |
| `/akun` | `(app)/akun.tsx` → `AkunPrivasiV2` | **Aktif** | Menampilkan nama/username/email read-only, pilihan tema `Ikuti sistem / Terang / Gelap`, `Unduh data saya` (JSON), pintu `Hapus akun saya`, dan `Keluar`. **Tidak ada editor profil.** |
| `/hapus-akun` | `(app)/hapus-akun.tsx` → `HapusAkunV2` | **Aktif** | Konfirmasi hapus akun permanen (checkbox + kata sandi atau kode email). |
| `/terima-kebijakan` | `(app)/terima-kebijakan.tsx` → `TerimaKebijakanV2` | **Aktif** | Ringkasan + ekspansi kebijakan lengkap + tombol `Terima`. |

### 3.2 Fitur & Rute Nonaktif oleh Saklar / Env

| Kelompok | Rute / Kemampuan | Mekanisme Pengaman & Kondisi Aktual |
|---|---|---|
| **Jelajah (`DISCOVER=0`)** | `/discover`, `/discover-refleksi`, `/discover-profil` | Diblokir di `metro.config.js:24-29`, backend `DISCOVER_AKTIF=false`. Terverifikasi di Chrome: akses URL langsung jatuh bersih ke `+not-found.tsx` tanpa panggilan API discover (**Verified**). |
| **Portofolio / Rekam Jejak (`PORTOFOLIO=0`)** | `/portofolio`, `/portofolio-tulis`, `/portofolio-butir` | Diblokir di `metro.config.js:9-14`, backend `PORTOFOLIO_AKTIF=false`. Terverifikasi di Chrome jatuh bersih ke `+not-found.tsx` (**Verified**). |
| **Alat Belajar v1 (`ALAT_BELAJAR=0`)** | 17 rute: `/arsip`, `/arsip-tulis`, `/arsip-kartu`, `/arsip-modul`, `/arsip-modul-unggah`, `/latihan`, `/latihan-riwayat`, `/level-in`, `/ngobrol`, `/persetujuan-ortu`, `/jenjang-saya`, `/khusus-smk`, `/pilih-mapel`, `/eksplorasi-tujuan`, `/cek-posisi`, `/gaya-belajar`, `/cerita-alumni` | Diarahkan ulang ke `/arah-saya` oleh `AppShellV2.tsx:138-165` (`RUTE_ALAT_BELAJAR_TERTUTUP`). **Temuan kritis:** `{children}` tetap di-mount dalam `display: 'none'` sesaat sehingga memicu request API v1 sebelum pindah (**Verified** pada `/arsip`, `/ngobrol`, `/khusus-smk`). |
| **Galeri Dev (`GALERI_KOMPONEN=0`)** | `/galeri-komponen` | Diblokir `metro.config.js:34-39` + guard komponen. |
| **Layanan Eksternal & DB** | `ai_aktif='0'`, `event_sekolah_aktif='0'`, `MIKROFON_NGOBROL=0`, `SMTP=false`, `GOOGLE=false` | AI & Event mengembalikan 403/503; OTP email gagal `503 OTP_TIDAK_TERSEDIA`; tombol Google mengembalikan `null` (namun rute `/masuk-google` tetap ada). |

### 3.3 Rute Terbuka / Bocor & Kesenjangan vs Dokumentasi

1. **Rute v1 yang seharusnya digantikan tetapi MASIH TERBUKA (`Verified`):**
   - `/linimasa` (`app/(app)/linimasa.tsx`) dan `/daftar-periksa` (`app/(app)/daftar-periksa.tsx`) dikecualikan dari `RUTE_ALAT_BELAJAR_TERTUTUP` (`lib/navigasiV2.ts:283-284`). Di browser v2, mengetik `/linimasa` langsung merender `LinimasaScreen` v1 (lengkap dengan kartu tautan ke `Profil Saya · Eksplorasi Kampus · Arsip Belajar · Level-In · Cerita Alumni`) dan `/daftar-periksa` merender `DaftarPeriksaScreen` v1.
   - `/khusus-smk` (`app/(app)/khusus-smk.tsx:7`) redirect ke `/jenjang-saya`, sempat terlihat kosong (`finalPath: "/jenjang-saya"`, `text: ""`) dalam pemantauan pengalihan.
2. **Fitur terdokumentasi namun belum siap / baru sebagian tersedia:**
   - **3 Kartu `jalur_minat` (`Melanjutkan`, `Bekerja`, `Wirausaha`):** Tabel sudah ada di DB (`030_model_data_v2.sql`), namun 3 baris `server/data-konten/jalur-minat.json` masih `status_teks: "draf"`, sehingga `GET /jalur-minat` mengembalikan `[]`.
   - **Langkah & Jadwal non-PTN & Kelas 10–11:** `docs/peta-data-jejak-waktu-v2.md:12-31,58` & kode `checklist.json` (15/15 butir PTN) serta `butir-pribadi.skema.js` (memaksa `mapel_tka` atau `riset_kampus` dengan `prodi_id`) membuktikan belum ada dukungan langkah umum/kerja/wirausaha maupun jadwal kelas 10–11.
   - **Gerbang persetujuan orang tua nyata & 19 isian kebijakan (`persetujuan-teks-rilis.json`):** Terdokumentasi di `docs/peta-modul-v2.md:37` dan `docs/pertanyaan-peninjau-hukum-041.md`, belum disetujui.
   - **Edit profil v2 (`AkunPrivasiV2`) & Penanda `Jalankan v1 vs v2` pada `PengantarV2` / Gerbang Pasca-Masuk:** `IsiKelasScreen`, `BuatSandiBaruScreen`, `IsiJenisSekolahScreen`, `PromptKebijakan`, dan `/masuk-google` belum di-port ke komponen `theme/v2` dua mode.
