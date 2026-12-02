# Laporan Task `LANJUT_045` — Responsive Desktop UI & Navigation

> **Tanggal:** 30 November 2026  
> **Repository:** `lippbyte/lanjut_app` (`LANJUT - App`), branch `lanjut-v2-dev`  
> **Referensi:** `LANJUT_044_REPORT.md`, `docs/WEB-DEVELOPMENT.md`, dan spesifikasi `task/LANJUT_045_Responsive_Desktop_UI_Navigation.md`

---

## A. Ringkasan

Antarmuka dan navigasi v2 **LANJUT** dioptimalkan untuk layar **tablet (`768–1023 px`)** dan **desktop (`>= 1024 px`)** tanpa merusak pengalaman **mobile (`< 768 px`)**, tetap di dalam **satu codebase Expo** (`LANJUT - App`) tanpa membuat codebase frontend kedua dan tanpa menambah dependency baru:

1. **Fondasi responsif terpusat (`lib/responsifV2.ts` + `hooks/useResponsifV2.ts`):**
   - Menyatukan breakpoint (`mobile < 768`, `tablet 768–1023`, `desktop >= 1024`), ukuran sidebar, lebar wadah proporsional untuk dashboard/baca/formulir/onboarding, dan pemetaan rute anak ke grup sidebar.
2. **Navigasi kiri adaptif (`SidebarV2.tsx` + integrasi `AppShellV2.tsx`):**
   - Menampilkan `SidebarV2` di tablet (`88 px` rail kompak bawaan) dan desktop (`256 px` diperluas bawaan, dapat diciutkan/diluaskan) sambil menyembunyikan `<Header>` dan `<TabBarV2>` mobile di layar lebar, menjaga navigasi bawah v2 tetap utuh di mobile (`< 768 px`).
3. **Tata letak halaman, grid, dan modal adaptif:**
   - Memperkenalkan `GridResponsifV2` (1–3 kolom dengan tinggi baris alami) dan `DialogV2` (modal layar penuh di mobile, kartu dialog terpusat `540–580 px` di tablet/desktop dengan penutupan tombol `Escape` dan `role="dialog"`).
   - Menyesuaikan seluruh halaman v2 utama, halaman anak, alur masuk/daftar (`KerangkaV2`), `PengantarV2`, dan `KebijakanV2`, sekaligus memperbaiki dua sumber horizontal overflow bawaan (`PembukaKelinci` di `app/_layout.tsx` dan `KebijakanV2`).
4. **Interaksi Web, Light Mode & Dark Mode:**
   - Menambahkan hover state terarah, fokus keyboard (`focus-visible` dengan ring `2px solid` warna fokus), `cursor: pointer`, dan `aria-current="page"` pada navigasi aktif tanpa satu pun warna HEX langsung di komponen.

---

## B. Audit Awal

Sebelum perubahan `LANJUT_045`:
- **Shell terkunci seperti HP di desktop:** `AppShellV2` selalu merender `<Header>` atas, kolom konten maksimal `420 px` (`tataLetak.lebarMaks`), serta `<TabBarV2>` bawah yang ikut melebar penuh selebar jendela browser (`1280 px`).
- **Belum ada pola desktop & tablet:** Halaman berdaftar panjang menumpuk satu kolom sempit di tengah ruang kosong yang lebar, modal terbuka penuh layar di desktop tanpa dukungan tombol `Escape`, dan elemen sentuh belum memancarkan hover maupun `aria-current="page"`.
- **Dua sumber horizontal overflow saat dirender di Chrome (tercatat pada `LANJUT_044_REPORT.md`):**
  - Pada `/kebijakan-privasi` viewport `360×800`, flex container di `KebijakanV2` tanpa `minWidth: 0` menyebabkan `scrollWidth: 370`.
  - Pada `/masuk` (`PengantarV2`) dan animasi keluar `PembukaKelinci` (`SKALA_KELUAR = 1.06`) pada desktop `1280×800`, elemen animasi melewati batas viewport (`scrollWidth: 1318`).

---

## C. Arsitektur UI

Prinsip arsitektur: **satu codebase Expo, responsif menurut ukuran layar** (`useWindowDimensions()` via `hooks/useResponsifV2.ts`), bukan memisahkan halaman web dengan mobile.

```text
AppShellV2 (layout utama layar v2 ber-auth)
├── < 768 px (mobile)
│   ├── <Header /> atas + <TabBarV2 /> bawah (dipertahankan utuh)
│   ├── pintuTab mobile aktif bila diperlukan rute
│   └── DialogV2 -> Modal penuh layar
│
└── >= 768 px (tablet & desktop)
    ├── <SidebarV2 /> kiri (88 px kompak di tablet / 256 px diperluas di desktop)
    ├── <Header /> & <TabBarV2 /> disembunyikan; navigasi anak memakai header kembali inline
    ├── Konten kanan (`minWidth: 0`) dibatasi proporsional per jenis rute:
    │   ├── Dashboard / daftar -> GridResponsifV2 (1–3 kolom, baris tinggi alami)
    │   ├── Baca (`KebijakanV2`) -> area baca terfokus (680 px tablet / 720 px desktop)
    │   ├── Formulir / auth (`KerangkaV2`, daftar, hapus akun) -> kartu terpusat (maks 520 px)
    │   └── Pengantar (`PengantarV2`) -> bingkai terpusat desktop (maks 480 px)
    └── DialogV2 -> Modal kartu terpusat 540–580 px + backdrop + tombol Escape
```

Pemisahan tanggung jawab dijaga ketat: business logic, hooks data/React Query, panggilan API, auth, dan route Expo Router tidak diubah. Navigasi sidebar di Web memakai `router.push` agar tombol **Back** dan **Forward** browser bekerja normal.

---

## D. Breakpoints

Seluruh breakpoint dan ukuran wadah dikelola terpusat di [`lib/responsifV2.ts`](lib/responsifV2.ts) dan dibaca melalui [`hooks/useResponsifV2.ts`](hooks/useResponsifV2.ts):

| Mode (`modeLayarDariLebar`) | Rentang Lebar | `SidebarV2` | `TabBarV2` & Header | Perilaku Wadah & Grid (`LEBAR_KONTEN_V2`, `GridResponsifV2`) |
|---|---|---|---|---|
| **Mobile** | `< 768 px` | Tidak tampil | Tampil | Layout mobile 1 kolom dipertahankan; wadah auth/pengantar/baca mengikuti lebar layar dengan padding aman; `DialogV2` layar penuh. |
| **Tablet** | `768–1023 px` | Rail `88 px` (bisa diperluas ke `256 px`) | Disembunyikan | Area kanan menyesuaikan sisa lebar; `KebijakanV2` `680 px`; kartu auth `KerangkaV2` maks `520 px`; `GridResponsifV2` adaptif; `DialogV2` kartu terpusat. |
| **Desktop** | `>= 1024 px` | Penuh `256 px` (bisa diciutkan ke `88 px`) | Disembunyikan | Grid 2–3 kolom pada halaman beranda/daftar/eksplorasi; `KebijakanV2` `720 px`; `KerangkaV2` maks `520 px`; `PengantarV2` maks `480 px`; `DialogV2` `540–580 px`. |

---

## E. Sidebar

Komponen [`SidebarV2.tsx`](components/screens/v2/SidebarV2.tsx) menyediakan navigasi kiri konsisten untuk tablet dan desktop:

1. **Struktur visual & identitas LANJUT:**
   - Bagian atas menampilkan badge logo [`badgeLogo`](components/screens/v2/AppShellV2.tsx) terang (`[PERLU DIKONFIRMASI]`) dan tombol ciutkan/luaskan rail (`88 px` <-> `256 px`).
   - Daftar item terbagi atas grup **utama**, garis pemisah (`divider`), dan grup **pendukung** (`Akun & Privasi`).
2. **Daftar item & penghormatan saklar fitur (`SAKLAR`):**
   - Item diambil melalui [`daftarSidebarV2`](lib/responsifV2.ts) dari konfigurasi rute aktual v2 dan saklar aktif.
   - Label utama (`Arah Saya`, `Jelajah`, `Jejak Waktu`, `Langkah Saya`, `Jalur Saya`, `Rekam Jejak`, `Profil Saya`, `Akun & Privasi`) hanya muncul jika saklar fiturnya aktif; `EXPO_PUBLIC_ALAT_BELAJAR` tetap `0` dan **0** rute Alat belajar v1 ditampilkan di sidebar.
3. **Active state non-warna & aksesibilitas:**
   - Status aktif memakai **kombinasi indikator non-warna dan token tema**: bilah aksen vertikal di sisi kiri (`garis.fokus + garis.tipis`), ikon Phosphor varian terisi (`fill`), teks tebal, serta atribut `aria-current="page"`.
4. **Pemetaan rute anak (`itemSidebarAktifV2`, `adalahRuteUtamaSidebar`):**
   - Rute anak tetap menjaga parent-nya aktif di sidebar, misalnya `/portofolio-tulis` menyorot **Rekam Jejak** dan `/hapus-akun` menyorot **Akun & Privasi**, disertai header kembali inline di area konten ketika `!adalahRuteUtamaSidebar`.

---

## F. Halaman yang Diadaptasi

Seluruh alur layar v2 telah disesuaikan dengan breakpoint, lebar wadah, grid, modal, serta tema Light/Dark:

- **Shell, pengantar, kebijakan, & autentikasi:**
  - `AppShellV2` (integrasi `SidebarV2`, inline back header rute anak, pemisahan slot mobile vs desktop).
  - `TabBarV2` (hover state terarah di web tanpa merusak mobile).
  - `PengantarV2` (bingkai terpusat maks `480 px` di desktop, clipping overflow slide).
  - `KerangkaV2` (kartu terpusat maks `520 px`, menjaga `opacity: 1` pada initial mount agar form langsung tampak, dukungan konteks `DialogV2`).
  - `DaftarV2` (alur pendaftaran & modal kebijakan terintegrasi `DialogV2`).
  - `KebijakanV2` (area baca nyaman `680–720 px`, perbaikan `minWidth: 0` di flex container).
- **Layar v2 terautentikasi (utama & anak):**
  - `ArahSayaV2` (`GridResponsifV2`, penghapusan padding duplikat pada wadah desktop).
  - `JejakWaktuV2` (tata letak responsif & penyesuaian grid/wadah).
  - `LangkahSayaV2` (`GridResponsifV2` & kontrol checklist adaptif).
  - `JalurSayaV2` (`GridResponsifV2` & panel/modal jalur responsif).
  - `JelajahV2` (`GridResponsifV2` 2–3 kolom & detail responsif).
  - `ProfilEksplorasiV2` (`GridResponsifV2` / wadah profil adaptif).
  - `RekamJejakV2` (mencakup daftar `/portofolio` & rute anak `/portofolio-tulis`).
  - `AkunPrivasiV2` (mencakup pilihan mode tampilan, unduh data, dan dialog).
  - `HapusAkunV2` (kartu terfokus dengan pemisahan visual tetap tenang).

---

## G. File yang Diubah

### 1. Berkas baru & diubah oleh `LANJUT_045`

| Berkas | Status | Alasan Perubahan |
|---|---|---|
| [`lib/responsifV2.ts`](lib/responsifV2.ts) | Baru | Pusat breakpoint, ukuran sidebar/wadah/dialog, konfigurasi item sidebar, dan pemetaan rute anak (mengambil label dari kamus v2 agar tidak menggandakan literal terlarang). |
| [`hooks/useResponsifV2.ts`](hooks/useResponsifV2.ts) | Baru | Hook React responsif berbasis `useWindowDimensions()` untuk seluruh komponen/layar v2. |
| [`components/screens/v2/SidebarV2.tsx`](components/screens/v2/SidebarV2.tsx) | Baru | Komponen navigasi kiri tablet/desktop (`256 px` / `88 px`), collapsible, aktif non-warna, ikut tema Light/Dark. |
| [`components/screens/v2/GridResponsifV2.tsx`](components/screens/v2/GridResponsifV2.tsx) | Baru | Pembungkus grid 1/2/3 kolom dengan tinggi baris alami dan `minWidth: 0`. |
| [`components/screens/v2/DialogV2.tsx`](components/screens/v2/DialogV2.tsx) | Baru | Dialog adaptif: layar penuh di mobile, kartu terpusat `540–580 px` di tablet/desktop, mendukung tombol `Escape` dan `role="dialog"`. |
| [`server/tests/responsif-web-045.test.js`](server/tests/responsif-web-045.test.js) | Baru | 8 uji unit & kepatuhan untuk breakpoint, sidebar, saklar, active state rute anak, `DialogV2`, `aria-current`, target sentuh `>= 44 pt`, serta `0` HEX langsung. |
| [`app/_layout.tsx`](app/_layout.tsx) | Diubah | Menambahkan `overflow: 'hidden'` pada `s.akar` untuk memotong efek skala keluar `PembukaKelinci` (`SKALA_KELUAR = 1.06`) agar tidak menimbulkan scrollbar horizontal sesaat di desktop. |
| [`components/screens/v2/AppShellV2.tsx`](components/screens/v2/AppShellV2.tsx) | Diubah | Mengintegrasikan `SidebarV2` (`>= 768 px`), `router.push`, header kembali anak, serta `minWidth: 0` sambil mempertahankan kontrak selector mode gelap (`039`) & mobile `<Header>`/`<TabBarV2>`. |
| [`components/screens/v2/TabBarV2.tsx`](components/screens/v2/TabBarV2.tsx) | Diubah | Menambahkan hover highlight halus pada tab Web tanpa mengubah tampilan mobile. |
| [`components/screens/v2/KerangkaV2.tsx`](components/screens/v2/KerangkaV2.tsx) | Diubah | Kartu desktop terpusat maks `520 px`, guard animasi initial mount agar isi form langsung tampil, serta penghormatan `DialogKonteks`. |
| [`components/screens/v2/KebijakanV2.tsx`](components/screens/v2/KebijakanV2.tsx) | Diubah | Lebar baca `680–720 px` dan perbaikan `minWidth: 0` untuk menghilangkan overflow mobile `360 px`. |
| [`components/screens/v2/PengantarV2.tsx`](components/screens/v2/PengantarV2.tsx) | Diubah | Bingkai terpusat desktop maks `480 px` dan `overflow: 'hidden'` pada container pengantar. |
| [`components/screens/v2/DaftarV2.tsx`](components/screens/v2/DaftarV2.tsx), [`ArahSayaV2.tsx`](components/screens/v2/ArahSayaV2.tsx), [`JejakWaktuV2.tsx`](components/screens/v2/JejakWaktuV2.tsx), [`LangkahSayaV2.tsx`](components/screens/v2/LangkahSayaV2.tsx), [`JalurSayaV2.tsx`](components/screens/v2/JalurSayaV2.tsx), [`JelajahV2.tsx`](components/screens/v2/JelajahV2.tsx), [`ProfilEksplorasiV2.tsx`](components/screens/v2/ProfilEksplorasiV2.tsx), [`RekamJejakV2.tsx`](components/screens/v2/RekamJejakV2.tsx), [`AkunPrivasiV2.tsx`](components/screens/v2/AkunPrivasiV2.tsx), [`HapusAkunV2.tsx`](components/screens/v2/HapusAkunV2.tsx) | Diubah | Adaptasi breakpoint (`useResponsifV2`), grid multi-kolom (`GridResponsifV2`), modal (`DialogV2`), serta penyesuaian padding desktop agar proporsional. |
| [`components/v2/IkonV2.tsx`](components/v2/IkonV2.tsx) | Diubah | Menambahkan pemetaan ikon Phosphor untuk sidebar (`langkah`, `jalur`, `rekamJejak`, `akun`, `sidebar`, `tutup`). |
| [`components/v2/Sentuh.tsx`](components/v2/Sentuh.tsx), [`Tombol.tsx`](components/v2/Tombol.tsx), [`Kartu.tsx`](components/v2/Kartu.tsx), [`BarisDaftar.tsx`](components/v2/BarisDaftar.tsx), [`Centang.tsx`](components/v2/Centang.tsx), [`Pilihan.tsx`](components/v2/Pilihan.tsx) | Diubah | Menambahkan `hover` web yang konsisten, `saatIni?: boolean` (`aria-current="page"`), dan gaya interaksi berbasis token `theme/v2`. |
| [`docs/WEB-DEVELOPMENT.md`](docs/WEB-DEVELOPMENT.md) | Diubah | Menambahkan Bagian 11 mengenai breakpoint responsif, perilaku `SidebarV2`/`DialogV2`, dan daftar 5 viewport pengujian Light & Dark. |
| [`LANJUT_045_REPORT.md`](LANJUT_045_REPORT.md) | Baru | Laporan hasil implementasi dan verifikasi Task `LANJUT_045`. |

### 2. Berkas lain di working tree & berkas yang sengaja TIDAK disentuh

- **Status working tree sebelumnya (dari Task 043/044, belum di-commit):** `.env.example`, `package.json`, `scripts/web-dev.js`, `docs/WEB-ACTIVATION-AUDIT.md`, dan `LANJUT_044_REPORT.md` tetap ada di working tree dan tidak diubah oleh Task 045.
- **Sengaja tidak diubah:** `app.config.ts`, `eas.json`, `server/src/*`, skema database, alur auth/API, `docs/persetujuan-teks-rilis.json`, `server/tests/kompatibel-apk-lama.test.js`, komponen/layar v1, saklar fitur bawaan, maupun folder `LANJUT - Web`.

---

## H. Hasil Pengujian

| Aspek | Metode / Perintah | Hasil Aktual Terverifikasi |
|---|---|---|
| **TypeScript** | `.\node_modules\.bin\tsc.cmd --noEmit` | **LULUS** (`exit code 0`, `0` galat tipe). |
| **Tes Unit & Regresi v2 (17 berkas)** | `node --test` pada `responsif-web-045.test.js` dan 16 berkas regresi v2 (`apk-v2-app`, `fondasi-desain-v2`, `navigasi-v2`, `mode-gelap-v2`, `alur-masuk-v2`, `jejak-waktu-langkah-saya-v2`, `jejak-waktu-langkah-saya-042`, `jalur-saya-v2`, `jelajah-v2`, `rekam-jejak-v2`, `akun-privasi-v2`, `perbaikan-mode-gelap-039`, `alat-belajar-saklar-040`, `persetujuan-orang-tua-041`, `periksa-gerbang-rilis`, `layani-web`) | **274 / 274 LULUS** (`75` suites, `0` gagal, `0` dibatalkan, `0` dilewati). |
| **Audit Siap Tester (tanpa DB)** | `node server/tools/audit-siap-tester.js --tanpa-db` | **LULUS** (`exit code 0`): `28/28` pasangan kontras komponen `0` gagal, `18/18` rute v1 di shell gelap `0` gagal, `17/17` rute `Alat belajar` v1 teralih saat mati (`0` terjangkau), `0` kata terlarang, `0` ungu terlarang, `0` gagal batas kata, jadwal seleksi segar (`3` hari <= `14`). |
| **Gerbang Rilis (baseline)** | `npm run periksa-gerbang-rilis` | `exit code 1` (**kondisi awal terduga**): `22` butir belum dirilis (`19` isian kebijakan kosong + `3` dokumen teks belum disetujui) sesuai baseline sebelum Task 045; **0** masalah baru ditimbulkan oleh Task 045. |
| **Chrome Desktop (`1024×768`, `1280×800`, `1440×900`)** | Google Chrome headless (`localhost:8083`, stub API lokal `127.0.0.1:4099`) | **LULUS** — `SidebarV2` tampil `256 px` dengan area konten `768 px` (`1024×768`), `1024 px` (`1280×800`), `1184 px` (`1440×900`); toggle collapse/expand `88 <-> 256 px`; seluruh rute (`/arah-saya`, `/discover`, `/jejak-waktu`, `/langkah-saya`, `/jalur-tujuan`, `/portofolio`, `/portofolio-tulis`, `/discover-profil`, `/akun`, `/hapus-akun`, `/daftar`, `/masuk`, `/kebijakan-privasi`) berstatus `overflow: false`. |
| **Chrome Tablet (`768×1024`)** | Google Chrome headless | **LULUS** — `SidebarV2` rail kompak `88 px`, area konten `680 px`, `hasTabBar: false`, `hasHeader: false`, `overflow: false` di Light Mode, Dark Mode, maupun `/masuk`. |
| **Chrome Mobile (`360×800`)** | Google Chrome headless | **LULUS** — `hasSidebar: false`, `<TabBarV2>` & `<Header>` tetap tampil utuh selebar `360 px`, `overflow: false` di `/arah-saya` (Light & Dark), `PengantarV2`, `MasukV2`, dan `/kebijakan-privasi` (`scrollWidth: 360`). |
| **Light Mode & Dark Mode** | Google Chrome headless (5 viewport penuh `/arah-saya` + `/akun` Dark) | **LULUS** — Light Mode (`bgDoc: rgb(255, 255, 255)`) dan Dark Mode (`bgDoc: rgb(12, 27, 51)`) konsisten pada sidebar, item aktif, background dokumen, modal, serta seluruh viewport uji (`overflow: false`). |
| **Navigasi, Keyboard, & Modal** | Interaksi nyata di Chrome headless | **LULUS** — klik `Jelajah` -> `/discover`, **Back** -> `/arah-saya`, **Forward** -> `/discover`; reload langsung di `/portofolio-tulis` menjaga active state `"Rekam Jejak"`; `Tab` memancarkan `outline: 2px solid rgb(59, 95, 128)` pada `"Arah Saya"` (`role="link"`); link sidebar memakai `cursor: pointer`; tombol `Escape` menutup `DialogV2` (`closedAfterEscape: true`). |
| **Console, JS Exception, & Jaringan** | CDP Chrome pada seluruh skenario di atas | **`0` console error, `0` JavaScript exception, `0` stderr error Metro**, dan origin jaringan hanya `http://localhost:8083` + stub lokal `http://127.0.0.1:4099` (`0` permintaan ke API produksi). |

> **Catatan cakupan pengujian Chrome:** Karena layanan MySQL dev lokal (`127.0.0.1:3309`) tidak aktif/terjangkau di dalam lingkungan sandbox, sesi inspeksi Chrome menggunakan stub API baca in-memory pada `http://127.0.0.1:4099/api/v1` (tetap lokal, bukan produksi) agar seluruh layar terautentikasi dapat dirender nyata. Pengujian alur tulis/mutasi terhadap Express + MySQL `lanjut_dev` nyata tetap perlu dijalankan di lingkungan yang menyalakan MySQL dev.

---

## I. Kendala

1. **MySQL dev lokal (`127.0.0.1:3309`) belum tersedia di lingkungan sandbox:** Pengujian Chrome terhadap rute terautentikasi memakai API stub lokal (`127.0.0.1:4099`) untuk memverifikasi layout, responsivitas, tema, dan navigasi, sedangkan uji E2E simpan/ubah data ke basis data `lanjut_dev` menunggu mesin dengan MySQL dev menyala.
2. **Penanda merek sidebar (`[PERLU DIKONFIRMASI]`):** `SidebarV2` memakai token `badgeLogo` terang sementara (`[PERLU DIKONFIRMASI]`) selaras dengan `AppShellV2` sambil menunggu keputusan aset/naskah brand final.
3. **Gerbang rilis (`periksa-gerbang-rilis`) baseline:** Masih menahan `22` butir draf/kebijakan pra-eksisting (bukan regresi `LANJUT_045`) sehingga belum boleh di-build ke produksi sebelum disetujui pemilik/hukum.

---

## J. Status Task

**DONE**

Seluruh acceptance criteria tata letak responsif (mobile, tablet, desktop), navigasi sidebar & riwayat browser, interaksi Web/keyboard/`Escape`, dukungan Light & Dark Mode, pencegahan horizontal overflow, dokumentasi, `tsc --noEmit`, 274/274 tes regresi & unit, serta audit Chrome headless pada 5 viewport telah terpenuhi dan terverifikasi.

---

## K. Rekomendasi Task 046

1. **Verifikasi Web E2E dengan Express + MySQL dev (`lanjut_dev`):** Nyalakan kontainer MySQL dev lalu jalankan `cd server && npm start` dan `npm run web:dev` untuk memverifikasi alur mutasi penuh (daftar, masuk OTP/sandi, simpan langkah/jejak/rekam jejak, unduh data, hapus akun) di browser Chrome Desktop & Mobile tanpa stub.
2. **Audit aksesibilitas & fokus lanjutan Web:** Uji navigasi keyboard end-to-end dengan pembaca layar (*screen reader*), pemeriksaan focus trap saat modal `DialogV2` terbuka, serta pemeriksaan kontras hover/focus pada browser desktop nyata.
3. **Finalisasi konten/identitas brand & gerbang rilis (`periksa-gerbang-rilis`):** Jadwalkan penyelesaian 19 isian kebijakan privasi dan peninjauan naskah (`[PERLU DIKONFIRMASI]`, teks Portofolio/Unduh Data/Hapus Akun) pada jalur persetujuan rilis sebelum deployment web atau rilis publik.
