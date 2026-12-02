# Tahap 0 — Repository & Baseline Audit (`00-baseline-audit.md`)

> **Proyek:** `LANJUT - App` (`lanjut-v2-dev`)  
> **Lingkungan Baseline:** Bundel Web export lokal (`http://localhost:5500`) + API Express (`http://127.0.0.1:4000/api/v1`) + MySQL `lanjut_dev` (`127.0.0.1:3309`)  
> **Feature Flags Dipertahankan Nonaktif:** `ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `MIKROFON_NGOBROL=0`, `SMTP=false`, `GOOGLE=false`. Flag sesi Web v2 menyala (`ALUR_MASUK_V2=1`, `NAVIGASI_V2=1`, `MODE_GELAP=1`, `JALUR_TUJUAN=1`, `KELOLA_DATA_AKUN=1`).

---

## 1. Inventaris Lengkap Struktur `app/` (44 Berkas: 3 Layout, 1 HTML Shell, 40 Rute)

### 1.1 Tabel Rute Utama, Sekunder, Lama, & Terproteksi/Ditutup

| Route | Nama halaman | Fungsi | Parent section | Entry point | Status |
|---|---|---|---|---|---|
| `/` | Root Redirect (`app/index.tsx`) | Mengarahkan ke `/arah-saya` (`NAVIGASI_V2=1`) atau `/linimasa` (`v1`) | Root | URL awal aplikasi | Aktif (Internal Redirect) |
| `/+not-found` | Halaman Tidak Ditemukan | Fallback 404 Bahasa Indonesia (Light/Dark) | Publik / Sistem | URL tak dikenal & rute blokir Metro | Aktif |
| `/masuk` | Masuk (`MasukV2`) | Login nama pengguna+sandi atau kode email (saat `SMTP=true`) | Auth (`(auth)/_layout`) | `PengantarV2`, `/daftar`, redirect tak terautentikasi | Aktif |
| `/daftar` | Daftar (`DaftarV2`) | Wizard registrasi 8–9 langkah + modal kebijakan | Auth (`(auth)/_layout`) | `PengantarV2`, `/masuk`, deep link `/daftar` | Aktif |
| `/masuk-google` | Penerus Google OAuth | Callback OAuth Google (`GOOGLE=false` di config aktif) | Auth eksternal | Tombol Google di `/masuk` | Nonaktif oleh config (`GOOGLE=false`) |
| `/kebijakan-privasi` | Kebijakan Privasi (`KebijakanPrivasiV2`) | Baca dokumen kebijakan privasi (pra-login / pasca-login) | Publik / `Akun & Privasi` | Link dari `/daftar`, `/akun` | Aktif (Sekunder) |
| `/arah-saya` | Arah Saya (`ArahSayaV2`) | Beranda v2: sapaan, status `Arahku`, 1 `Langkah berikutnya`, kartu pintu | **Utama** (`Arah Saya`) | Tab 1 Mobile, Sidebar 1 Desktop/Tablet, post-login | **Aktif (Utama)** |
| `/jejak-waktu` | Jejak Waktu (`JejakWaktuV2`) | Jadwal tahapan ke depan (`Segera`, `Berikutnya`, `Sudah lewat`) | **Utama** (`Jejak Waktu`) | Tab 2 Mobile (saat ini), Sidebar 2 Desktop, kartu Arah Saya | **Aktif (Utama)** |
| `/langkah-saya` | Langkah Saya (`LangkahSayaV2`) | Checklist seleksi PTN, langkah pribadi riset prodi, jadwal SMP | *(Baseline salah: `Jejak Waktu` di Mobile)* / **Utama** Desktop | Sidebar 3 Desktop, kartu Arah Saya, pintu di Jejak Waktu | **Aktif (tanpa tab Mobile mandiri)** |
| `/jalur-tujuan` | Jalur Saya (`JalurSayaV2`) | Pilihan jalur minat (kini `draf`), `prodi_impian`, tujuan berversi, perjalanan | *(Baseline tak terdaftar di `TAB_INDUK_V2` → `Arah Saya`)* | Sidebar 4 Desktop, kartu Arah Saya | **Aktif (tanpa posisi navigasi Mobile)** |
| `/jalur-tujuan-tulis` | Tulis Tujuan (`TujuanTulisV2`) | Form mandiri tulis/ubah tujuan (`jalur-tujuan` juga pakai modal) | Anak `Jalur Saya` (`/jalur-tujuan`) | Deep link / modal fallback dari `JalurSayaV2` | Aktif (Sekunder / Internal) |
| `/akun` | Akun & Privasi (`AkunPrivasiV2`) | Info profil + editor profil (048), mode tema, ekspor JSON, pintu kebijakan/hapus/keluar | Pendukung (`Akun & Privasi`) | Sidebar Bawah Desktop; Tab 3 **`Profil Saya`** di Mobile (inkonsisten!) | **Aktif (Label Mobile rancu)** |
| `/hapus-akun` | Hapus Akun (`HapusAkunV2`) | Alur konfirmasi & hapus akun permanen + rincian dampak (048) | Anak `Akun & Privasi` (`/akun`) | Kartu Hapus akun saya di `/akun` | Aktif (Sekunder) |
| `/terima-kebijakan` | Terima Kebijakan (`TerimaKebijakanV2`) | Persetujuan versi kebijakan privasi terkini | Anak `Akun & Privasi` (`/akun`) | Banner kebijakan / tautan `/akun` | Aktif (Sekunder) |
| `/linimasa` | Beranda / Linimasa v1 (`LinimasaScreen`) | Halaman beranda v1 lama | Digantikan oleh `/arah-saya` & `/jejak-waktu` | Direct URL `/linimasa` | **Halaman lama BOCOR di Web v2 (`Verified`)** |
| `/daftar-periksa` | Daftar Periksa v1 (`DaftarPeriksaScreen`) | Halaman checklist v1 lama | Digantikan oleh `/langkah-saya` | Direct URL `/daftar-periksa` | **Halaman lama BOCOR di Web v2 (`Verified`)** |
| `/discover`, `/discover-refleksi`, `/discover-profil` | Jelajah & Profil Eksplorasi | Fitur Jelajah (`DISCOVER=0`) | Tidak tersedia | Direct URL | Tidak tersedia (blokir Metro → 404 `+not-found`) |
| `/portofolio`, `/portofolio-tulis`, `/portofolio-butir` | Rekam Jejak | Fitur Portofolio (`PORTOFOLIO=0`) | Tidak tersedia | Direct URL | Tidak tersedia (blokir Metro → 404 `+not-found`) |
| 17 rute Alat Belajar (`/arsip*`, `/latihan*`, `/level-in`, `/ngobrol`, `/persetujuan-ortu`, `/jenjang-saya`, `/khusus-smk`, `/pilih-mapel`, `/eksplorasi-tujuan`, `/cek-posisi`, `/gaya-belajar`, `/cerita-alumni`) | Alat Belajar v1 | Fitur belajar/AI v1 (`ALAT_BELAJAR=0`) | Dialihkan ke `/arah-saya` | Direct URL | Ditutup oleh `AppShellV2`, **namun mount hidden sempat menembak API v1** (`GET /modul`, `/kartu`, `/konten/mapel`) |
| `/galeri-komponen` | Galeri Komponen UI v2 | Preview desain developer (`GALERI_KOMPONEN=0`) | Internal Dev | URL dev (`__DEV__` + flag) | Tidak tersedia (blokir Metro → 404) |

---

## 2. Kondisi Navigasi, Header, Modal & Shell Saat Ini

- **Layout Grup:**
  - `app/_layout.tsx`: Provider tema (`TemaV2Provider`), query (`QueryProvider`), auth (`AuthProvider`), serta `PembukaKelinci`.
  - `app/(auth)/_layout.tsx`: Merender `PengantarV2` (3 kartu swipe) di atas `<Slot />` pada Web bila belum dilihat di `sessionStorage` dan bukan `/daftar`.
  - `app/(app)/_layout.tsx`: Gerbang pasca-login berurutan (`BuatSandiBaruScreen` → `IsiKelasScreen` → `IsiJenisSekolahScreen` → `GerbangArahV2` → `PromptKebijakan`) lalu membungkus `<Slot />` dengan `AppShellV2` (bila `NAVIGASI_V2=1`).
- **Desktop (`>= 1024 px`) & Tablet (`768–1023 px`) (`SidebarV2`):**
  - Sidebar kiri menampilkan **Navigasi utama** (`Arah Saya`, `Jejak Waktu`, `Langkah Saya`, `Jalur Saya`) dan **Area pendukung** (`Akun & Privasi`).
  - Header atas desktop **disembunyikan** pada rute utama (`adalahUtamaSidebar`). Akibatnya `LangkahSayaV2` dan `JalurSayaV2` tampil tanpa `<h1>` di Desktop!
  - Tablet memakai rail ringkas `88 px` dengan `baris={2}`, tanpa `useSafeAreaInsets()`.
- **Mobile (`< 768 px`) (`AppShellV2` + `TabBarV2`):**
  - Top AppBar hanya berisi wordmark `Lanjut.` di tengah (tanpa tombol akun/aksi di kanan), atau tombol `<` + judul saat membuka rute non-tab (`/langkah-saya`, `/jalur-tujuan`, `/akun`, `/hapus-akun`, `/terima-kebijakan`).
  - Bottom `TabBarV2` memakai **`role="tab"`** (di dalam `<nav>`), menampilkan **3 tab**: `Arah Saya`, `Jejak Waktu`, dan **`Profil Saya`** (membuka `/akun`!).
  - Mengunjungi `/langkah-saya` menyalakan **`Jejak Waktu`** (`TAB_INDUK_V2['/langkah-saya'] = 'jejak_waktu'`). Mengunjungi `/jalur-tujuan` menyalakan **`Arah Saya`** (`fallback` karena tidak terdaftar).

---

## 3. Baseline Terukur Sebelum Perubahan Task 049

### 3.1 Baseline TypeScript, Audit Statis, & Test Suites
- **`npx tsc --noEmit`:** Lulus bersih (`TSC_EXIT=0`).
- **13 Focused V2 Test Suites (`server/tests`):** **`180/181` lulus** across 58 sub-suites.
  - *1 fail pra-049 yang sudah diketahui:* `tests/fondasi-desain-v2.test.js:415` (`app/+not-found.tsx` yang ditambahkan di `LANJUT_046` mengimpor `theme/v2` / `components/v2`).
- **`node tools/audit-siap-tester.js --tanpa-db`:**
  - `ringkas031bGagal: 0`, `pasanganKomponenGagal: []`, `ruteV1DalamShellGelap.gagal: 0`.
  - `gerbangRilis.totalMasalah: 22` (`19` `[ISI]` kebijakan + `3` bundel teks draf — wajib dipertahankan tidak berubah selama pra-hukum).
  - `kesegaranJadwal.segar: true` (`diperiksaPada: 2026-11-27`, 4 hari vs batas 14 hari).

### 3.2 Baseline Chrome Headless (`baseline-049-metrics.json`) & Screenshot Sebelum

Pengukuran DOM nyata di Chrome terhadap bundel export `dist-e2e` (`http://localhost:5500` + Express `4000` + MySQL `lanjut_dev`, 0 console error, 0 page error, 0 HTTP 5xx, horizontal overflow = 0 di semua layar uji):

| Pengukuran Baseline | Temuan Aktual Terukur (`Verified`) | Status Pra-049 |
|---|---|---|
| **Skip Link (`skipLinks`)** | **`0`** di seluruh rute (`/arah-saya`, `/langkah-saya`, `/jalur-tujuan`, `/jejak-waktu`, `/akun`, `/masuk`) | Masalah P1 (baru ditangani di 049) |
| **Semantic TabBar Mobile** | Setiap item pakai **`role="tab"`** (`aria-selected="true"`), **`aria-current="page"` = `0`** di Mobile | Masalah P1 (§9.4 / UX-047-013) |
| **Active Tab di Mobile (`/langkah-saya`)** | Header atas `Langkah Saya`, tab aktif bawah **`Jejak Waktu`** (`before-03-langkah-saya-390-light.png`) | Masalah P1 (§6.1 / UX-047-006) |
| **Tab 3 Mobile vs Judul Layar** | Label tab **`Profil Saya`** (`before-02-arah-saya-360-light.png`), membuka **`Akun & Privasi`** (`/akun`) | Masalah P1 (§6.1 / UX-047-006) |
| **Judul `<h1>` Desktop** | `/langkah-saya`: **`headings: []` (0 heading)** (`before-04-langkah-saya-1280-light.png`); `/jalur-tujuan`: **0 H1 judul halaman**, hanya `Tujuanmu` (`20px`) (`before-05-jalur-saya-1280-dark.png`) | Masalah P1 (UX-047-010) |
| **`aria-level` pada Heading (`ArahSayaV2`)** | Ketiga judul (`Halo...` 28px, `Arahku` 20px, `Langkah berikutnya` 20px) semuanya **`<H1 ariaLevel: null>`** | Masalah P1 (UX-047-010) |
| **Landmark `<main>`** | **`mainCount: 0`** di luar `AppShellV2` (`/masuk`, `/daftar`, `/+not-found`) | Masalah P1 (UX-047-013) |
| **Kebocoran Rute v1 di v2 (`/linimasa`, `/daftar-periksa`)** | Merender UI v1 penuh (`LinimasaScreen`, `DaftarPeriksaScreen`) di dalam `AppShellV2` (`before-07-linimasa-v1-leak-1280-light.png`) | Masalah P1 (UX-047-011) |
| **Kebocoran Mount Latar `/arsip`** | Mengakses `/arsip` saat `ALAT_BELAJAR=0` sempat memicu **`GET /modul`, `GET /konten/mapel`, `GET /kartu?sumber=pengguna`** sebelum redirect | Masalah P1 (UX-047-011) |
| **Dialog Modal (`ModalKebijakanV2` / `DialogV2`)** | **`dialogCount: 2` (`nestedDialogs: 1`)**, **`hasAriaLabel: false`** | Masalah P1 (UX-047-014) |
| **Simulasi Virtual Keyboard (`360×480` di `/masuk`)** | `pwBottom: 322 px`, `btnTop: 316 px` → **overlap `6 px`** (`before-01-masuk-vk-360x480.png`) | Masalah P1 (UX-047-012) |
| **SVG Dekoratif tanpa `aria-hidden`** | `1–14` `<svg>` per rute tidak memiliki `aria-hidden="true"` (`svgsNoAriaHidden`) | Masalah P2 (UX-047-021) |
| **Browser Back / Forward** | Bekerja pada Sidebar desktop (`push`), namun belum menggeser fokus ke konten utama / `#konten-utama` | Masalah P1/P2 (§9.2) |

### 3.3 Pemisahan Masalah Pra-049 vs Perubahan Baru
- **Masalah pra-049 yang sengaja di luar cakupan 049 (Task 050+ / menunggu keputusan PO & hukum):**
  1. 19 placeholder & draf `lib/kebijakan-privasi.json` serta 3 bundel draf `periksa-gerbang-rilis.js` (sudah diamankan sanitasi tampilan di Task 048).
  2. 3 baris `jalur_minat` masih berstatus `draf` di server/konten, bias checklist 15/15 PTN & `butir_pribadi` non-`prodi_id` (cakupan Task 050 per §7.1 catatan L377).
  3. Status `SMTP=false`, `GOOGLE=false`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `ai_aktif=0` (§2.4).
  4. `tests/fondasi-desain-v2.test.js:415` terkait `app/+not-found.tsx` (pra-049 dari LANJUT_046).
- **Bukti Tangkapan Layar Baseline:** Tujuh PNG awal tersimpan di `docs/navigation-049/evidence/screenshots/before-01-*.png` hingga `before-07-*.png`.
