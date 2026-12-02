# Audit Aktivasi Web LANJUT (`LANJUT_043`) — Hanya Baca

> **Tanggal audit:** 30 November 2026  
> **Repository diaudit:** `lippbyte/lanjut_app` (folder lokal `LANJUT - App`) pada branch `lanjut-v2-dev`, commit `9477371` (`LANJUT_042`)  
> **Sifat audit:** **Read-only (hanya baca).** Selama audit tidak ada perubahan kode aplikasi, konfigurasi Expo/Metro, `package.json`/lockfile, paket, basis data/migrasi, saklar fitur, teks kebijakan, maupun `docs/persetujuan-teks-rilis.json`.  
> **Sumber bukti:** verifikasi langsung berkas repository, keluaran `npx expo config --type public`, `npx tsc --noEmit`, `node server/tools/audit-siap-tester.js --tanpa-db`, bundling Metro lokal (`npx expo start --web --clear`), dan verifikasi render nyata di Chrome headless (viewport desktop `1280×800` dan ponsel `360×800`, tanpa menyentuh basis data maupun server produksi).

---

## 1. Ringkasan Eksekutif

| Pertanyaan Utama | Jawaban | Ringkasan Bukti |
|---|---|---|
| **Apakah Expo Web layak dilanjutkan?** | **YA — Layak dan sangat kuat untuk dilanjutkan.** | Seluruh fondasi Expo Web (`react-dom`, `react-native-web`, `@expo/metro-runtime`, `@expo/html-elements`, `expo-router`, `phosphor-react-native`, `react-native-svg`) sudah terpasang dan bekerja rapi. Modul native (`expo-secure-store`, `expo-image-picker`, `expo-image-manipulator`, `expo-file-system`, `expo-sharing`, `expo-document-picker`) sudah memiliki fallback web atau pemuatan malas (*lazy require*) sehingga **tidak ada crash di browser**. Tidak ditemukan alasan teknis untuk menulis ulang ke Vite/React DOM. |
| **Apakah aplikasi berhasil dirender di browser?** | **YA — Terbukti nyata dirender di Chrome.** | Bundling web Metro selesai bersih (`4.300` modul, `0` galat terminal, `tsc --noEmit` keluar kode `0`). Verifikasi nyata di Chrome headless membuktikan layar autentikasi (`/`, Pengantar v2, `/masuk`, `/daftar` termasuk gerbang usia & persetujuan orang tua, `/kebijakan-privasi`) serta **seluruh 11 rute utama v2 dalam sesi** (`/arah-saya`, `/discover`, `/jejak-waktu`, `/langkah-saya`, `/jalur-tujuan`, `/portofolio`, `/portofolio-tulis`, `/discover-profil`, `/akun`, `/hapus-akun`, `/terima-kebijakan`) berhasil dirender dengan **`0` galat konsol**, **`0` pengecualian JS**, **`0` gambar rusak**, font `Poppins` & `Source Sans 3` termuat penuh, dan mode gelap (`#0C1B33`) berjalan aktif. |
| **Apa hambatan terbesar saat ini?** | **Bukan ketidakcocokan teknis Expo Web, melainkan kesiapan operasional dev, pengalaman desktop, dan konten.** | 1. **Bahaya operasional `.env` lokal (K52 belum dijalankan):** `LANJUT - App/.env` masih memuat `NODE_ENV=production` dan `EXPO_PUBLIC_API_URL` non-lokal (`https://`), sehingga menjalankan `npm run web` tanpa override berisiko mengarahkan browser dev ke server produksi. Selain itu `.env.example` salah menulis URL tanpa `/api/v1`.<br>2. **Belum ada adaptasi layout & navigasi desktop:** seluruh layar terkunci pada kolom sempit `420 px` di tengah layar `1280 px` (~67% ruang kosong), sementara `TabBarV2` tetap tampil di bawah dan melebar penuh `1280 px` (4 tab masing-masing `320 px`). Belum ada state *hover*, *cursor*, atau sidebar desktop.<br>3. **Celah routing & web UX:** belum ada `app/+not-found.tsx` (URL salah menampilkan halaman *"Unmatched Route / Sitemap"* berbahasa Inggris); rute v1 tersembunyi masih menembakkan 1–4 permintaan `GET` mubazir sebelum redirect ke `/arah-saya`; `/kebijakan-privasi` meluap `10 px` pada lebar `360 px`.<br>4. **Keamanan sesi web jangka panjang:** saat ini token sesi 90 hari di web disimpan di `localStorage` (`api/penyimpananAman.web.ts`). Cukup untuk evaluasi dev lokal, tetapi **tidak memadai untuk produksi Web-first** (rawan XSS, perlu evaluasi cookie `HttpOnly` sebelum rilis web nyata).<br>5. **Konten draf (0 jalur & 0 kartu Jelajah disetujui):** tetap membuat 4 layar utama tampil kosong di browser sampai T13 & K39 dipenuhi (atau memakai `benih-persetujuan-dummy` khusus dev lokal). |

---

## 2. Kondisi Repository

### 2.1 Lokasi, Branch, dan Working Tree

Ditemukan perbedaan penting antara struktur folder yang dicatat pada dokumen konteks (`LANJUT_App` dan `EDILAKSO-LANJUT-repo`) dengan susunan aktual di mesin lokal:

| Bagian | Tercatat di Dokumen Konteks | Kondisi Aktual Terverifikasi | Status Working Tree |
|---|---|---|---|
| **Folder workspace / repo induk** | `EDILAKSO-LANJUT-repo` (`lippbyte/lanjut-app`) | `LANJUT - Project` (`origin` → `https://github.com/lippbyte/lanjut-app.git`), branch `main` (`4ae0722`, PR #8 `LANJUT_028`) | **Kotor (815 perubahan):** folder lama (`LANJUT_App/`, `docs/`, `landing/`, `LANJUT UI mockups/`, `MVP-PWA/`) berstatus deleted (`D`), sedangkan `LANJUT - App/`, `LANJUT - Landpage/`, `task/`, `package.json` berstatus untracked (`??`). Tidak disentuh selama audit. |
| **Repository aplikasi (target audit)** | `LANJUT_App` (`lippbyte/lanjut_app`) | `LANJUT - App` (`origin` → `https://github.com/lippbyte/lanjut_app.git`), branch aktif **`lanjut-v2-dev`** | **Bersih total (0 file diubah/untracked)** sebelum penulisan laporan ini. |
| **Folder `LANJUT - Web`** | Tidak tercatat | Ada di root workspace, **kosong** (0 file). | — |
| **Folder `LANJUT - Landpage`** | `landing/` di repo induk | Repo git terpisah berbasis Vite di `LANJUT - Landpage/`. | Di luar cakupan audit aplikasi Expo. |
| **Lokasi aplikasi, server, dan docs** | Aplikasi & server dalam satu repo | Terverifikasi berada dalam `LANJUT - App/`: klien Expo (`app/`, `api/`, `components/`, `hooks/`, `lib/`, `providers/`, `theme/`), backend Express (`server/`), dokumentasi (`docs/`), aset (`assets/`, `public/`). | Selaras. |

### 2.2 Verifikasi Commit Penting (`9477371`)

Hasil verifikasi langsung lewat `git -C "LANJUT - App" rev-parse` dan `branch -a --contains 9477371` (berdasarkan ref lokal; audit sandbox berjalan luring tanpa `git fetch`):

| Ref / Branch | Hash Commit | Tanggal & Pesan | Memuat `9477371`? |
|---|---|---|---|
| `HEAD` (`lanjut-v2-dev`) | `9477371d66847ff0dba90d6932a06a69f9a80c81` | `2026-11-28 15:41 +0700` — `feat(v2): Jejak Waktu jujur 2027 dan Langkah Saya riset prodi semua jenjang (LANJUT_042)` | **Ya** |
| `origin/lanjut-v2-dev` | `9477371d66847ff0dba90d6932a06a69f9a80c81` | Sama dengan `HEAD` | **Ya** |
| `origin/main` *(ref lokal terakhir)* | `6eff750e7be295e7ee14ef529c458511306d5b7e` | `2026-11-27 21:23 +0700` — `Merge pull request #35 from lippbyte/lanjut-v2-dev` (memuat hingga `LANJUT_041` `500ed00`) | **Belum terlihat di ref lokal** *(perlu `git fetch` atau cek PR di GitHub)* |
| `main` *(branch lokal)* | `c2f9a62365710203c56e3d1c7a9e50a0bdffbafb` | `2026-11-14 22:11 +0700` — `Merge pull request #18 from lippbyte/lanjut-v2-023-jalur-tujuan` | **Tidak** *(tertinggal jauh di belakang `origin/main`)* |

> [!WARNING]
> Status merge commit `9477371` ke `main` **belum terverifikasi** pada ref lokal (`origin/main` lokal masih di PR #35 / `LANJUT_041`). Jangan berasumsi `main` lokal sudah mutakhir sebelum menjalankan `git fetch` dan memeriksa status PR #36 di GitHub.

### 2.3 Versi Stack Aktual Terverifikasi

| Komponen | Versi Aktual | Sumber Verifikasi |
|---|---|---|
| **Node.js** | `v24.13.0` | `node -v` |
| **Package Manager** | `npm 11.6.2` (`package-lock.json` dipakai di aplikasi & server; `pnpm` juga tersedia di PATH) | `npm -v`, `LANJUT - App/package-lock.json` |
| **Expo** | `57.0.23` (`~57.0.23`, SDK `57.0.0`) | `package.json`, `node_modules/expo/package.json` |
| **Expo Router** | `57.0.21` (`~57.0.21`) | `package.json`, `node_modules/expo-router/package.json` |
| **React & React DOM** | `19.2.3` | `package.json`, `node_modules/react-dom/package.json` |
| **React Native** | `0.86.3` | `package.json` |
| **React Native Web** | `0.21.2` (`^0.21.2`) | `package.json`, `node_modules/react-native-web/package.json` |
| **TypeScript** | `~6.0.3` (`npx tsc --noEmit` lulus 0 galat) | `package.json`, `npx tsc --noEmit` |
| **Backend** | Express `^4.19.2`, `cors ^2.8.5`, `helmet ^7.1.0`, `mysql2 ^3.11.0`, `zod ^3.23.8` | `server/package.json` |
| **Database dev (konfigurasi lokal)** | MySQL 8 di `127.0.0.1:3309`, `DB_NAME=lanjut_dev` | `server/.env` (hanya nama host/port/db non-rahasia) |

### 2.4 Pemeriksaan Dokumen Sumber & Perbedaan dengan Konteks Ekspor (Bagian 11)

Audit memeriksa dokumen sumber yang tersedia di lokal:
- **Ditemukan dan dibaca:** `docs/audit-siap-tester.md` (038), `docs/rencana-040.md`, `docs/peta-persetujuan-041.md`, `docs/pertanyaan-peninjau-hukum-041.md`, `docs/rencana-042.md`, `docs/peta-navigasi-v2.md`, `docs/profil-build-tester-v2.md`, `docs/uji-hp-expo-go.md`, `docs/lingkungan-dev.md`, `docs/persetujuan-teks-rilis.json`, `docs/log-keputusan.md`, `task/keputusan-lanjut-v2-11-13-nov.md`, `README.md`.
- **Tidak ditemukan di workspace lokal:** `claude/status-dan-keputusan-berjalan.md` (K58–K71) dan `claude/alur-dan-ia-app-v2.md` tidak ada di file lokal maupun di `HEAD` repo induk. `prd-sdd-lanjut.md` dan `salinan-teks-lanjut.md` hanya ada di histori git `HEAD` repo induk (`docs/prd-sdd-lanjut.md`, `docs/salinan-teks-lanjut.md`) karena folder `docs/` di root terhapus pada working tree lokal.

**Perbedaan penting antara temuan lama (`audit-siap-tester.md` task 038) dengan kode aktual (`9477371`, pasca-042):**
1. **Perbaikan LANJUT_039 sudah masuk kode aktual** (terverifikasi lewat `audit-siap-tester.js --tanpa-db`):
   - `ModalKebijakanV2` di `DaftarV2.tsx:441` sudah memakai `IsiKebijakanV2` di mode gelap (kontras naik dari `1.01:1` menjadi `15.2:1` / `12.79:1` / `5.54:1` — **LOLOS**).
   - `/kebijakan-privasi` dan `/terima-kebijakan` sudah memakai `KebijakanPrivasiV2` & `TerimaKebijakanV2` saat `MODE_GELAP=1` atau `NAVIGASI_V2=1`.
   - Seluruh 18 rute v1 di dalam `AppShellV2` mode gelap sudah dibungkus permukaan terang (`butuhWadahTerangV1`, `0` gagal kontras).
   - Lingkaran maskot `PengantarV2.tsx:60` sudah memakai `warna.latarMaskot` (`#B4E1EB`).
   - Kebocoran istilah `"Data Akun"` di layar v2 sudah berubah menjadi `"Akun & Privasi"`.
2. **Perbaikan LANJUT_040 sudah masuk kode aktual:** saklar `EXPO_PUBLIC_ALAT_BELAJAR` (mati bawaan) menyembunyikan 17 rute Alat belajar v1 di `AppShellV2` + `PATCH /tujuan/bukti/:butirId` sudah memakai `samarkanJalur`.
3. **Perbaikan LANJUT_041 sudah masuk kode aktual:** gerbang usia 18 tahun & konfirmasi orang tua (klien saja, tanpa penyimpanan server) sudah aktif di awal `DaftarV2`.
4. **Perbaikan LANJUT_042 sudah masuk kode aktual:** `JejakWaktuV2` menampilkan keadaan kosong jujur jadwal 2027 (`Dicek 27 November 2026 · snpmb.id (beranda)`, umur 3 hari / segar dari batas 14 hari) dan `LangkahSayaV2` memiliki modal *"Tambah langkah riset prodi"* untuk kelas 10–12.
5. **Status gerbang rilis tetap sama (terverifikasi aktual):** `22` pemblokir (`19` isian `[ISI]` kebijakan + `3` kelompok teks pilot belum disetujui, `0` disetujui di `docs/persetujuan-teks-rilis.json`, `41` berkas dengan `144` tanda DRAF di luar gerbang).
6. **Keputusan K52 (20 Nov) masih BELUM dijalankan di lokal:** `LANJUT - App/.env` masih berisi alamat non-lokal (`https://`) dan `NODE_ENV=production`.

---

## 3. Kondisi Konfigurasi Web

### 3.1 Konfigurasi yang Sudah Tersedia

| Area | Lokasi | Status Aktual |
|---|---|---|
| **Scripts NPM** | `package.json:43-44` | Sudah ada `"web": "expo start --web"` dan `"build:web": "expo export --platform web"`. |
| **Dependensi runtime web** | `package.json:7,26-27,32` | `react 19.2.3`, `react-dom 19.2.3`, `react-native-web 0.21.2`, `@expo/html-elements 57.0.0`, `@expo/metro-runtime 57.0.15` seluruhnya sudah terpasang. |
| **Entry point & routing** | `package.json:4`, `app/` | `"main": "expo-router/entry"`; seluruh 39 rute tersusun dengan Expo Router berbasis berkas; `platforms: ["ios", "android", "web"]`. |
| **Metadata web & PWA** | `app.config.ts:121-131`, `app/+html.tsx`, `public/manifest.webmanifest` | Favicon (`./assets/favicon.png`), `lang: 'id'`, `display: 'standalone'`, `startUrl: '/'`, `scope: '/'`, `apple-touch-icon.png`, ikon 192/512 (normal & maskable) sudah tersedia. |
| **HTML root & style reset** | `app/+html.tsx`, `public/index.html` | Keduanya sudah ada (`ScrollViewStyleReset` di `+html.tsx` dan reset `#root`/`body` di `public/index.html`). |
| **Tema gelap web** | `components/screens/v2/TemaV2Provider.tsx:25-54,81-88` | Sudah mendengarkan `window.matchMedia('(prefers-color-scheme: dark)')`, membaca `localStorage` sinkron, serta menyinkronkan `document.documentElement.style.backgroundColor` & `colorScheme`. |
| **Font & Ikon** | `app/_layout.tsx`, `AppShellV2.tsx`, `assets/fonts/`, `components/v2/IkonV2.tsx` | Poppins 400/500/600 (`@expo-google-fonts/poppins`), Source Sans 3 Regular & SemiBold (berkas `.ttf` lokal SIL OFL), dan Phosphor Icons (`phosphor-react-native` + `react-native-svg`) semuanya dimuat dan dirender bersih di browser. |
| **Pipeline build & server statis web** | `Dockerfile`, `docker-compose.yml`, `server/tools/layani-web.js` | Sudah ada `Dockerfile` multi-stage (`npx expo export --platform web` → `serve -s dist`) dan skrip uji lokal `server/tools/layani-web.js` dengan SPA fallback ke `index.html`. |
| **Pemblokiran web** | `app.config.ts`, `metro.config.js` | **Tidak ada** konfigurasi yang mematikan platform web (`platforms` memuat `"web"`). `metro.config.js` hanya mengecualikan berkas rute fitur tertentu saat saklar `EXPO_PUBLIC_*` mati. |

### 3.2 Konfigurasi yang Belum Tersedia

1. **Tidak ada `app/+not-found.tsx`:** URL yang tidak cocok atau rute fitur yang sedang diblokir oleh `metro.config.js` akan jatuh ke halaman bawaan Expo Router berbahasa Inggris (*"Unmatched Route / Page could not be found / Sitemap"*).
2. **Tidak ada `web.bundler` / `web.output` eksplisit di `app.config.ts`:** saat ini mengandalkan bawaan Expo SDK 57 (Metro SPA/`single`). Penetapan eksplisit (`bundler: 'metro'`, `output: 'single'`) disarankan agar perilaku dev dan export selalu dapat diprediksi.
3. **`EXPO_PUBLIC_ALAT_BELAJAR` tidak terdaftar di `app.config.ts` `extra`:** berbeda dari 8 saklar lain yang dibaca dari `Constants.expoConfig?.extra`, saklar ini hanya dibaca dari `process.env.EXPO_PUBLIC_ALAT_BELAJAR` (inline Babel).
4. **`Dockerfile` dan `docker-compose.yml` belum membawa saklar v2:** hanya meneruskan 6 argumen lama (`API_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_REDIRECT_URI`, `MIKROFON_NGOBROL`, `KELOLA_DATA_AKUN`, `PORTOFOLIO`), belum memiliki `EXPO_PUBLIC_ALUR_MASUK_V2`, `EXPO_PUBLIC_NAVIGASI_V2`, `EXPO_PUBLIC_MODE_GELAP`, `EXPO_PUBLIC_JALUR_TUJUAN`, `EXPO_PUBLIC_DISCOVER`, dan `EXPO_PUBLIC_ALAT_BELAJAR`.
5. **Tidak ada konfigurasi header keamanan HTTP untuk bundel web statis (`serve`):** CSP di `server/src/app.js` hanya berlaku pada respons API Express, bukan pada dokumen HTML/JS web statis yang disajikan `serve -s dist` (tidak ada `serve.json` untuk CSP, `X-Frame-Options`, `Referrer-Policy`).
6. **Tidak ada `babel.config.*` kustom:** memakai preset bawaan Expo (`babel-preset-expo`) — aman dan bersih, namun perlu dicatat saat menambah plugin web di masa depan.

### 3.3 Temuan Konfigurasi yang Berisiko

- **[KRITIS — Operasional] `LANJUT - App/.env` memuat konfigurasi produksi/non-lokal:** terverifikasi secara non-destruktif (tanpa membaca nilai rahasia) bahwa berkas `.env` lokal berisi `NODE_ENV=production` dan `EXPO_PUBLIC_API_URL` berawalan `https://` yang bukan `localhost`/`127.0.0.1`, serta seluruh variabel Docker/server (`DB_PASSWORD`, `DB_ROOT_PASSWORD`, `CORS_ORIGINS`, dll.). Saat `npx expo start --web` dijalankan, Expo CLI mencetak `env: load .env` dan otomatis memuat berkas tersebut. Tanpa override eksplisit di sesi shell, browser lokal dapat langsung menghubungi backend produksi!
- **[TINGGI] `LANJUT - App/.env.example:9` salah format URL API:** tertulis `EXPO_PUBLIC_API_URL=http://127.0.0.1:4000` (tanpa akhiran `/api/v1`). Padahal `api/client.ts:104,179` langsung menyambung `BASE_URL + path` (mis. `/auth/masuk`), sementara Express memasang semua rute di `/api/v1/...`. Menyalin `.env.example` mentah akan menyebabkan semua permintaan API gagal `404`.
- **[TINGGI] Cache Metro menyimpan nilai `EXPO_PUBLIC_*` lama:** terbukti langsung dalam uji audit ini: menjalankan `npx expo start --web` tanpa `--clear` setelah mengganti `EXPO_PUBLIC_API_URL` tetap menyajikan bundel lama yang menunjuk URL API sebelumnya.
- **[SEDANG] `app.config.ts:45-53` menggagalkan `expo export --platform web` tanpa `EXPO_PUBLIC_API_URL`:** ini pagar pengaman yang baik untuk build produksi, namun perlu didokumentasikan jelas agar build uji web lokal selalu menyertakan `EXPO_PUBLIC_API_URL`.
- **[SEDANG] Pemuatan `SourceSans3` terpecah di `app/_layout.tsx:33`:** `HURUF_V2` di root layout hanya dimuat saat `ALUR_MASUK_V2=1`. Bila `NAVIGASI_V2=1` atau `MODE_GELAP=1` dinyalakan tanpa `ALUR_MASUK_V2=1`, font isi v2 baru dimuat belakangan oleh `AppShellV2` (menyebabkan kilatan font pengganti) dan tidak dimuat sama sekali pada rute luar shell seperti `/kebijakan-privasi`.
- **[RENDAH] Ketidaksinkronan warna & duplikasi berkas HTML:** `themeColor` di `app.config.ts:129`, `app/+html.tsx:22`, dan `public/manifest.webmanifest:12` masih memakai biru v1 `#456A8C` (bukan aksen v2 `#3B5F80`); `app/+html.tsx` (mode static export) dan `public/index.html` (mode SPA dev/single) berjalan paralel dengan isi sedikit berbeda (`theme-color` tidak ada di `public/index.html`); serta folder `dist/` berisi sisa build lama tertanggal `14 Oktober 2026`.

---

## 4. Matriks Kompatibilitas Dependensi

### 4.1 Paket di `LANJUT - App/package.json`

| Nama Paket | Versi | Fungsi di LANJUT | Status Web | Bukti / Alasan Teknis | Rekomendasi |
|---|---|---|---|---|---|
| `expo` | `~57.0.23` | Runtime & CLI Expo (Metro web bundler) | **Penuh** | Terbukti bundling 4.300 modul & berjalan di Chrome (`0` galat). | Pertahankan. |
| `expo-router` | `~57.0.21` | Routing berbasis berkas (`app/`), `Link`, `Redirect`, `Slot` | **Penuh** | Terbukti di Chrome; URL bersih (`/arah-saya`, `/akun`, dsb.). | Pertahankan; tambah `app/+not-found.tsx`. |
| `react` / `react-dom` | `19.2.3` | Renderer web React 19 | **Penuh** | Sudah terpasang dan selaras versi; 0 galat hidrasi/render. | Pertahankan. |
| `react-native` / `react-native-web` | `0.86.3` / `^0.21.2` | Komponen UI inti (`View`, `Text`, `Pressable`, `ScrollView`, `Modal`, `TextInput`) | **Penuh** *(catatan interaksi desktop)* | Semua layar v2 & v1 memakai komponen RN standar. Catatan: RNW 0.21 mengabaikan `accessibilityState` (sudah dimitigasi dengan `aria-*` di `Sentuh.tsx:69-73`) dan memeringatkan prop `pointerEvents` usang (`PembukaKelinci.tsx:151`). | Pertahankan; tambah state *hover*, *cursor*, dan breakpoint responsif desktop. |
| `@expo/html-elements` | `^57.0.0` | Tag HTML semantik (`Header`, `Main`, `Nav`, `H1`) | **Penuh** | Dipakai di `AppShell`, `AppShellV2`, `TabBarV2`, `AuthUI`; menghasilkan `<header>`, `<main>`, `<nav>` asli di DOM web. | Pertahankan. |
| `@tanstack/react-query` | `^5.103.1` | Caching & sinkronisasi data API | **Penuh** | Murni JS lintas platform; dipakai seluruh `hooks/`. | Pertahankan. |
| `@expo-google-fonts/poppins` | `^0.4.1` | Font judul & tombol (Poppins 400/500/600) | **Penuh** | Terverifikasi `document.fonts` memuat `Poppins_600SemiBold` di Chrome. | Pertahankan. |
| `expo-font` | `~57.0.4` | Pemuat font lokal (`SourceSans3_*.ttf`) | **Penuh** | Terverifikasi `SourceSans3_400Regular` & `SourceSans3_600SemiBold` termuat di Chrome. | Pertahankan; muat `SourceSans3` di root saat salah satu saklar v2 menyala. |
| `phosphor-react-native` | `^3.0.6` | Seluruh ikon v2 (`components/v2/IkonV2.tsx`) | **Penuh** | Merender `<svg>` melalui `react-native-svg`; terbukti 0 galat di Chrome. | Pertahankan. |
| `react-native-svg` | `15.15.4` | Ikon garis v1 (`components/ui/Ikon.tsx`) & backend Phosphor | **Penuh** | Terbukti merender elemen `<svg>` bersih di Chrome. | Pertahankan. |
| `react-native-safe-area-context` | `~5.7.0` | Inset area aman (`SafeAreaProvider`, `useSafeAreaInsets`) | **Penuh** | Mengembalikan inset `0` dengan aman di desktop web tanpa crash. | Pertahankan. |
| `react-native-screens` | `~4.26.0` | Primitif navigasi layar Expo Router | **Penuh** | Didukung penuh bersama Expo Router web. | Pertahankan. |
| `expo-constants` | `~57.0.18` | Membaca `Constants.expoConfig?.extra` (URL API & saklar) | **Penuh** | Terbukti bekerja di web dev (dipakai di 44 titik). Catatan: wajib `--clear` bila env berubah. | Pertahankan. |
| `expo-linear-gradient` | `~57.0.2` | Gradasi kepala Beranda v1 (`LinimasaScreen`), `OnboardingScreen`, `components/ui` | **Penuh** | Memakai CSS `linear-gradient` di web. | Pertahankan (hanya dipakai v1). |
| `expo-status-bar` | `~57.0.1` | Gaya status bar (`TemaV2Provider.tsx`) | **Aman (no-op di web)** | Tidak menimbulkan galat di browser. | Pertahankan. |
| `@react-native-async-storage/async-storage` | `2.2.0` | Penyimpanan lokal profil, tanda arah, mode tema, fallback token | **Penuh (via `localStorage`)** | Terbukti bekerja mulus di Chrome (`window.localStorage`). | Pertahankan untuk preferensi non-rahasia; **jangan andalkan untuk token produksi web-first**. |
| `expo-image-picker` | `~57.0.21` | Memilih foto galeri / kamera di Rekam Jejak (`lib/portofolioFoto.ts`) | **Sebagian (via `<input type="file">`)** | Berkas `ExponentImagePicker.web.ts` memakai elemen `<input type="file" accept="image/*">`. Di desktop, tombol *"Ambil foto"* (kamera) tetap hanya membuka dialog file (`capture="camera"` diabaikan desktop) dan izin kamera selalu dianggap `granted`. | Pertahankan; di web desktop sebaiknya tampilkan satu tombol *"Pilih gambar"* alih-alih tombol kamera terpisah + hindari `Linking.openSettings()`. |
| `expo-image-manipulator` | `~57.0.22` | Resize & konversi gambar ke JPEG (`lib/portofolioFoto.ts`) | **Sebagian (Canvas web; tanpa HEIC)** | Memiliki `NativeImageManipulatorModule.web` berbasis HTML Canvas. Terbukti bekerja untuk PNG/JPEG (`audit-siap-tester.md:192`). Browser non-Safari gagal mendekode HEIC (sudah ditangani kode `FOTO_HEIC_PERAMBAN` di `lib/portofolioFoto.ts:104`). | Pertahankan; beri petunjuk format JPG/PNG/WebP pada web. |
| `expo-document-picker` | `~57.0.3` | Unggah berkas modul `.txt/.md/.pdf` (`lib/modul.ts`) | **Penuh (via `<input type="file">`)** | Memiliki `ExpoDocumentPicker.web.js` dan `lib/modul.ts:107` sudah mengatur filter ekstensi khusus `Platform.OS === 'web'`. | Pertahankan (aktif bila Alat belajar diaktifkan). |
| `expo-secure-store` | `~57.0.4` | Penyimpanan token di Android Keystore / iOS Keychain | **Native-only (fallback web sudah ada)** | `ExpoSecureStore.web.js` kosong (`export default {}`). Proyek **sudah memisahkan** `api/penyimpananAman.web.ts` (`export const penyimpananAman = null`) sehingga web tidak pernah mengimpornya dan jatuh ke `AsyncStorage` (`localStorage`). | Aman untuk dev; untuk produksi web-first perlu strategi sesi cookie `HttpOnly` di backend. |
| `expo-file-system` | `~57.0.7` | Cache sementara foto & JSON ekspor di HP (`lib/fotoSementara.ts`, `lib/eksporSementara.ts`, `lib/portofolioFoto.ts`) | **Native-only (guard web sudah ada)** | `ExpoFileSystem.web.ts` mencetak `console.warn` jika dipanggil. Seluruh 3 pemanggil sudah dipagari `Platform.OS === 'web'` + lazy `require()`, dan di web diganti `fetch(uri).blob()` / `URL.revokeObjectURL`. | Pertahankan; sudah sangat rapi. |
| `expo-sharing` | `~57.0.25` | Lembar berbagi sistem HP untuk Unduh Data Saya (`lib/eksporSementara.ts`) | **Native-only (alternatif web sudah ada)** | `hooks/useDataAkun.ts:12-22` sudah bercabang khusus `Platform.OS === 'web'` memakai `Blob` + `<a download>` langsung di browser tanpa menyentuh `expo-sharing`. | Pertahankan; sudah bekerja ideal untuk browser. |
| `expo-linking` | `~57.0.10` | Deep linking skema `lanjut://` | **Tidak diimpor langsung** | 0 impor di `app/` maupun `components/` (dipakai internal oleh `expo-router`). Lihat catatan `Linking` dari `react-native` di bawah. | Pertahankan sebagai dependensi Expo Router. |
| `expo-build-properties` | `~57.0.22` | Config plugin native (`usesCleartextTraffic` Android) | **Build-only native** | Hanya dieksekusi saat `eas build` / prebuild Android; tidak masuk bundel JS web. | Pertahankan. |
| `expo-dev-client` | `~57.0.19` | Development client untuk build APK dev HP | **Build-only native** | 0 impor di kode sumber; tidak berdampak pada web. | Pertahankan. |
| `@types/react` / `typescript` | `~19.2.2` / `~6.0.3` | Pemeriksaan tipe statis | **Dev-only (lulus)** | `npx tsc --noEmit` lulus dengan `0` galat. | Pertahankan. |

### 4.2 API Platform / Browser Tambahan yang Ditemukan di Kode

| API / Fitur | Lokasi | Status di Web | Catatan & Risiko |
|---|---|---|---|
| **Web Speech API (`SpeechRecognition`)** | `lib/suara.ts`, `NgobrolScreen.tsx` | **Khusus peramban didukung (Chrome/Edge)**; nonaktif bawaan | Terkunci di balik `EXPO_PUBLIC_MIKROFON_NGOBROL=0` dan fitur AI `ai_aktif=0` (serta tersembunyi saat `ALAT_BELAJAR=0`). |
| **`Linking.openSettings()`** (`react-native`) | `RekamJejakFotoV2.tsx:264`, `PortofolioFoto.tsx:153` | **Tidak didukung di web** | Hanya muncul pada state `izin_ditolak` kamera (jarang terpicu di web karena `requestCameraPermissionsAsync` selalu mengembalikan `granted`), namun tetap perlu dipagari `Platform.OS !== 'web'`. |
| **`Linking.openURL()`** (`react-native`) | `RekamJejakV2.tsx:513`, `TombolGoogle.tsx:37`, layar v1 | **Penuh** | Membuka tautan eksternal di browser. Pada `TombolGoogle.tsx:36`, web memakai `window.location.assign(url)`. |
| **`BackHandler`** (`react-native`) | `AppShellV2.tsx:90-99`, `OnboardingScreen.tsx:151` | **Aman (dipagari `Platform.OS === 'android'`)** | Tidak mengganggu browser. |
| **Notifikasi & Lokasi** | — | **Tidak digunakan** | Tidak ada paket notifikasi push maupun GPS di repository. |

---

## 5. Inventaris Route dan Layar

Total ditemukan **39 berkas rute** di `LANJUT - App/app/` (ditambah 3 berkas `_layout.tsx` dan 1 `app/+html.tsx`) serta **4 kelompok lapisan non-rute**.

> **Catatan pola layout global (berlaku pada SEMUA 39 rute):**
> - Seluruh layar v2 maupun v1 dikunci oleh `tataLetak.lebarMaks = 420` px (`theme/v2/token.ts:95`) dan `layout.lebarMaks = 420` px (`theme/tokens.ts`).
> - Hanya `2` berkas memakai `useWindowDimensions` (`PengantarV2.tsx`, `LinimasaScreen.tsx`); **0** berkas memiliki breakpoint desktop (`>= 768 px` / `>= 1024 px`), **0** kontrol memiliki state *hover* atau *cursor pointer* eksplisit (`Sentuh.tsx`), dan `AppShellV2` selalu merender `TabBarV2` di bagian bawah selebar penuh viewport.

### 5.1 Lapisan Non-Rute dan Modal

| Lapisan | Lokasi | Komponen | Status Render Web | Catatan Web & Desktop | Prioritas |
|---|---|---|---|---|---|
| **Pembuka Kelinci & Layar Memuat** | `app/_layout.tsx`, `PembukaKelinci.tsx`, `LayarMemuat.tsx` | `Animated.View` + `Image` | **Berhasil** *(terbukti Chrome)* | Menampilkan splash 800 ms (v2) / 2000 ms (v1). **Temuan:** `pointerEvents="none"` sebagai prop memicu warning RNW; latar keras `#F5F8FC`/`#FFFFFF` berkedip terang di mode gelap. | Rendah–Sedang |
| **Pengantar v2 / Onboarding v1** | `app/(auth)/_layout.tsx`, `PengantarV2.tsx`, `OnboardingScreen.tsx` | `ScrollView horizontal pagingEnabled` | **Berhasil** *(terbukti Chrome)* | Terkunci kolom `420 px`. Selalu muncul setiap muat ulang tanpa sesi meski pengguna membuka langsung `/masuk` atau `/daftar`. `onMomentumScrollEnd` tidak andal saat geser mouse/trackpad web (tombol *"Berikutnya"* berfungsi). | Sedang |
| **Modal Kebijakan v2** | `DaftarV2.tsx:432` | RN `Modal` + `IsiKebijakanV2`/`IsiKebijakan` | **Berhasil** *(statis + 039)* | Sudah dua mode sejak 039. Pada desktop, RNW `Modal` tampil full-screen alih-alih dialog terpusat yang bisa ditutup klik luar / tombol `Esc`. | Sedang |
| **Gerbang Pasca-Masuk** (`GerbangArahV2`, `BuatSandiBaru`, `IsiKelas`, `IsiJenisSekolah`, `PromptKebijakan`) | `app/(app)/_layout.tsx:66-73` | Overlay absolut + layar v2/v1 | **Berhasil** *(`GerbangArahV2` terbukti Chrome)* | Selama gerbang aktif, `<Shell><Slot /></Shell>` tetap terpasang tersembunyi (`display: 'none'`) dan tetap memicu permintaan `GET` di latar belakang. 4 gerbang v1 masih berlatar terang tetap di mode gelap. | Sedang |

### 5.2 Rute Luar Sesi, Akar, dan Dev (6 berkas rute)

| Route & Berkas | Tujuan Layar | Wajah & Komponen | Status Render Web | Kebutuhan Data/API | Penyesuaian Web / Desktop | Prioritas |
|---|---|---|---|---|---|---|
| `/` (`app/index.tsx`) | Pengalihan akar ke `/arah-saya` (v2) atau `/linimasa` (v1) | `Redirect` | **Berhasil** *(terbukti Chrome → `/masuk` saat belum login)* | Tidak (membaca status sesi) | Tidak ada (internal). | — |
| `/masuk` (`app/(auth)/masuk.tsx`) | Masuk kata sandi, kode email OTP, atau Google | `MasukV2` (`KerangkaV2`, RN standar) / `LoginScreen` v1 | **Berhasil** *(terbukti Chrome)* | `POST /auth/masuk`, `/auth/otp/*`, `/auth/google/*` | Layout kartu terpusat desktop; ubah teks *"Tetap masuk di HP ini"* agar cocok untuk perangkat browser; hormati deep link `/masuk` tanpa dipaksa lewat `PengantarV2` bila diinginkan. | **Tinggi** |
| `/daftar` (`app/(auth)/daftar.tsx`) | Daftar bertahap 8–9 langkah + gerbang usia 18 thn & konfirmasi ortu (041) | `DaftarV2` (`KerangkaV2`, `Modal`, RN standar) / `RegisterScreen` v1 | **Berhasil** *(terbukti Chrome: gerbang usia & ortu)* | `GET /konten/prodi`, `POST /auth/daftar*` | Sama seperti `/masuk` (kolom 420 px + tombol bawah lebar); ubah modal kebijakan jadi dialog desktop nyaman; pastikan navigasi keyboard (`Enter`/`Tab`). | **Tinggi** |
| `/kebijakan-privasi` (`app/kebijakan-privasi.tsx`) | Baca dokumen kebijakan privasi lengkap (tanpa wajib login) | `KebijakanPrivasiV2` (saat `MODE_GELAP`/`NAVIGASI_V2`) / v1 | **Berhasil dengan cacat ringan** *(terbukti Chrome)* | Tidak (JSON lokal) | **Temuan live:** overflow horizontal `10 px` pada lebar `360 px` (`scrollWidth: 370`, `KebijakanV2.tsx:214` `flex: 1` tanpa `minWidth: 0`). Di desktop, lebar baca 680–720 px jauh lebih nyaman daripada 420 px. | **Sedang** |
| `/masuk-google` (`app/masuk-google.tsx`) | Penerus callback OAuth Google (`#id_token` di web) | `AuthLayout` v1 + `window.location.hash` | **Potensial berhasil** *(analisis statis; aktif bila Client ID diisi)* | `POST /auth/google` | Logika web (`hasilDariFragmen` + `history.replaceState`) sudah sangat baik. Tampilan masih v1 terang tetap di mode gelap. | Rendah |
| `/galeri-komponen` (`app/galeri-komponen.tsx`) | Galeri komponen v2 khusus pengembang | `GaleriKomponen` (`__DEV__` + `EXPO_PUBLIC_GALERI_KOMPONEN=1`) | **Potensial berhasil** *(diblokir Metro saat flag mati)* | Tidak | Khusus dev; sudah dipagari ganda (`metro.config.js` & `app.config.ts`). | Rendah |

### 5.3 Rute Siswa Utama v2 Dalam Sesi (14 berkas rute berwajah v2)

Seluruh rute di bawah berjalan di dalam `AppShellV2` saat 7 saklar v2 menyala:

| Route & Berkas | Tujuan Layar | Komponen Khusus | Status Render Web | Kebutuhan Data/API | Penyesuaian Web / Desktop | Prioritas |
|---|---|---|---|---|---|---|
| `/arah-saya` (`app/(app)/arah-saya.tsx`) | Beranda utama v2: sapaan, Arahku, Langkah berikutnya, kartu pintu fitur | RN standar + `Modal` (`GerbangArahV2`) | **Berhasil** *(terbukti Chrome 1280px terang & gelap)* | **9 GET:** `auth/saya`, `jalur-minat`, `jalur-minat/saya`, `butir-pribadi`, `konten/checklist`, `kemajuan`, `konten/linimasa`, `konten/mapel`, `persetujuan/saya` | **Prioritas utama desktop:** ubah ke grid multi-kolom (2 kolom kartu pintu) dalam shell sidebar; evaluasi 9 GET paralel terhadap rate limit 300/15 mnt. | **Tinggi** |
| `/discover` (`app/(app)/discover.tsx`) | Tab Jelajah: daftar kartu eksplorasi bidang/profesi/usaha + saring jalur | RN standar + `Modal` rincian kartu | **Berhasil** *(terbukti Chrome 1280px)* | `GET /discover/kartu`, `GET /discover/refleksi` | Grid kartu 2–3 kolom di desktop; modal rincian diubah jadi drawer/dialog desktop. *(Kosong bila belum ada kartu disetujui K39.)* | **Tinggi** |
| `/discover-refleksi` (`app/(app)/discover-refleksi.tsx`) | Tulis/ubah refleksi untuk satu kartu Jelajah (`?kartu=`) | RN standar + `KeyboardAvoidingView` | **Potensial berhasil** *(komponen RN standar)* | `GET /discover/*`, `POST/DELETE /discover/refleksi` | Lebar formulir responsif desktop (maks. 640–720 px); penanganan saat dibuka langsung tanpa `?kartu=`. | Sedang |
| `/discover-profil` (`app/(app)/discover-profil.tsx`) | Tab Profil Saya: Profil Eksplorasi, riwayat versi, pintu Akun & Privasi | RN standar + `Modal` ubah catatan | **Berhasil** *(terbukti Chrome 1280px)* | `GET/POST /discover/profil`, `GET /discover/profil/riwayat` | Layout 2 kolom (ringkasan profil + aksi/riwayat); modal catatan dibuat dialog desktop. | **Tinggi** |
| `/jejak-waktu` (`app/(app)/jejak-waktu.tsx`) | Tab Jejak Waktu: jadwal resmi (`Segera`, `Berikutnya`, `Sudah lewat`) + kosong jujur 2027 (042) | RN standar | **Berhasil** *(terbukti Chrome 1280px — kartu 2027 tampil benar)* | `GET /konten/linimasa`, `GET /konten/mapel`, `GET /pengguna/event` (SMP) | Layout timeline lebih lebar di desktop; pintu ke Langkah Saya bisa sejajar di header/sidebar. | **Tinggi** |
| `/langkah-saya` (`app/(app)/langkah-saya.tsx`) | Daftar langkah persiapan, progres, tambah riset prodi (042), jadwal SMP | RN standar + `Modal` riset prodi & jadwal SMP | **Berhasil** *(terbukti Chrome 1280px)* | `GET /konten/checklist`, `/konten/prodi`, `/kemajuan`, `/butir-pribadi`, `POST/PUT/DELETE` | Layout split/2 kolom (progres + filter di kiri/atas, checklist di kanan); modal pilih prodi dibuat dialog desktop dengan pencarian nyaman keyboard. | **Tinggi** |
| `/jalur-tujuan` (`app/(app)/jalur-tujuan.tsx`) | Jalur Saya: pilih jalur minat, tulis/ubah tujuan, riwayat versi, perjalanan | RN standar + `Modal` tulis tujuan | **Berhasil** *(terbukti Chrome 1280px)* | `GET/POST/PATCH /jalur-minat*`, `GET/POST/PATCH /tujuan*` | Kartu 3 jalur berdampingan (3 kolom desktop) + panel tujuan di bawah/samping. *(Jalur kosong sebelum T13.)* | **Tinggi** |
| `/jalur-tujuan-tulis` (`app/(app)/jalur-tujuan-tulis.tsx`) | Rute anak tulis/ubah tujuan (selain modal di `/jalur-tujuan`) | RN standar + `KeyboardAvoidingView` | **Potensial berhasil** *(komponen RN standar)* | `POST /tujuan`, `POST /tujuan/:id/versi` | Lebar formulir responsif desktop. | Sedang |
| `/portofolio` (`app/(app)/portofolio.tsx`) | Daftar catatan Rekam Jejak (karya, proses, refleksi) + thumbnail foto | RN standar + `FotoTerlindungV2` (fetch data URI) | **Berhasil** *(terbukti Chrome 1280px)* | `GET /butir-bukti`, `GET /jalur-minat`, `GET /butir-bukti/:id/foto/:fid` | Grid kartu Rekam Jejak 2–3 kolom di desktop; hilangkan duplikasi judul `"Rekam Jejak"` (muncul di appbar dan H1). | **Tinggi** |
| `/portofolio-tulis` (`app/(app)/portofolio-tulis.tsx`) | Tambah/ubah catatan Rekam Jejak | RN standar + `KeyboardAvoidingView` | **Berhasil** *(terbukti Chrome 1280px)* | `GET/POST/PATCH /butir-bukti` | Lebar formulir desktop; input tanggal (`YYYY-MM-DD`) bisa dipertimbangkan memakai date picker browser opsional nanti. | Sedang |
| `/portofolio-butir` (`app/(app)/portofolio-butir.tsx`) | Rincian satu catatan Rekam Jejak + unggah/hapus foto (`?id=`) | `expo-image-picker`, `expo-image-manipulator`, `Linking.openSettings` & `openURL` | **Potensial berhasil** *(galeri terbukti di 038; lihat catatan kamera)* | `GET/DELETE /butir-bukti/:id`, `POST/DELETE .../foto`, XHR upload | **Khusus web:** sembunyikan tombol *"Ambil foto"* (kamera) atau gabung jadi *"Pilih foto dari perangkat"* di desktop; pagari `Linking.openSettings()`; beri info format JPG/PNG (non-HEIC). | **Tinggi** |
| `/akun` (`app/(app)/akun.tsx`) | Akun & Privasi: identitas, mode tampilan, Unduh data JSON, Hapus akun, Keluar | `AkunPrivasiV2` (saat `NAVIGASI_V2` & `KELOLA_DATA_AKUN`) / `AkunScreen` v1; `Blob` download web | **Berhasil** *(terbukti Chrome 1280px)* | `GET /persetujuan/saya`, `GET /pengguna/saya/ekspor`, `POST /auth/keluar` | Hilangkan duplikasi judul `"Akun & Privasi"` (appbar + H1); tata kartu 2 kolom di desktop. Unduh data JSON via `<a download>` sudah native-browser. | **Tinggi** |
| `/hapus-akun` (`app/(app)/hapus-akun.tsx`) | Konfirmasi hapus akun permanen (kata sandi / kode email) | `HapusAkunV2` / `HapusAkunScreen` v1 | **Berhasil** *(terbukti Chrome 1280px)* | `POST /pengguna/saya/hapus/kirim-kode`, `DELETE /pengguna/saya` | Lebar kolom formulir desktop yang nyaman. | Sedang |
| `/terima-kebijakan` (`app/(app)/terima-kebijakan.tsx`) | Membaca & menerima pembaruan kebijakan privasi dalam sesi | `TerimaKebijakanV2` (saat `MODE_GELAP`/`NAVIGASI_V2`) / v1 | **Berhasil** *(terbukti Chrome 1280px)* | `GET /persetujuan/saya`, `POST /persetujuan/kebijakan` | Lebar baca desktop lebih lega; perbaikan `minWidth: 0` bersama `IsiKebijakanV2`. | Sedang |

### 5.4 Rute Dalam Sesi v1 — Alat Belajar & Rute Digantikan (19 berkas rute)

Saat `EXPO_PUBLIC_NAVIGASI_V2=1` dan `EXPO_PUBLIC_ALAT_BELAJAR=0` (bawaan LANJUT_040), **17 rute Alat belajar** disembunyikan dan dialihkan ke `/arah-saya`; **2 rute digantikan** (`/linimasa`, `/daftar-periksa`) tidak punya tautan di UI v2. Seluruh 19 berkas memakai komponen RN standar (kecuali catatan khusus di tabel) dan telah dibungkus wadah terang di mode gelap (`butuhWadahTerangV1`, LANJUT_039) bila dibuka saat `ALAT_BELAJAR=1`.

| Kelompok & Route | Tujuan Layar | Komponen Khusus | Status Web (`ALAT_BELAJAR=0` / `=1`) | Kebutuhan Data/API | Catatan Web & Prioritas |
|---|---|---|---|---|---|
| `/arsip`, `/arsip-tulis`, `/arsip-kartu` (3 rute) | F6 Arsip Belajar: daftar, tulis, baca kartu | RN standar | **`=0`:** redirect ke `/arah-saya` *(terbukti Chrome, **menembak 3 GET sebelum redirect**)*<br>**`=1`:** potensial berhasil (tampilan v1) | `GET/POST/PATCH/DELETE /kartu`, `GET /konten/mapel`, `GET /modul` | **Tinggi** untuk mencegah pre-redirect GET; **Rendah** untuk reskin desktop (menunggu keputusan apakah Alat belajar ikut web v2). |
| `/arsip-modul`, `/arsip-modul-unggah` (2 rute) | Modul pelajaran (`.txt`/`.md`/`.pdf` atau tempel teks) | `expo-document-picker` (web-ready) | **`=0`:** redirect ke `/arah-saya` *(1–2 GET sebelum redirect)*<br>**`=1`:** potensial berhasil | `GET/POST/DELETE /modul`, `GET /konten/mapel` | `pilihBerkas()` sudah mendukung `<input type="file">` web. Prioritas **Rendah** (tunggu keputusan scope Alat belajar). |
| `/latihan`, `/latihan-riwayat` (2 rute) | F7 Sesi latihan kartu & riwayat sesi | RN standar | **`=0`:** redirect ke `/arah-saya` *(terbukti Chrome, **menembak 3 GET sebelum redirect**)*<br>**`=1`:** potensial berhasil | `GET /kartu`, `/modul/latihan`, `/konten/mapel`, `POST/GET /riwayat-latihan` | Prioritas **Rendah** (kecuali pencegahan pre-redirect GET). |
| `/level-in` (1 rute) | Dashboard Level-In (kalibrasi & saran harian) | RN standar | **`=0`:** redirect ke `/arah-saya` *(terbukti Chrome, **menembak 4 GET sebelum redirect**)*<br>**`=1`:** potensial berhasil | `GET /kalibrasi/ringkasan`, `/saran-harian`, `/konfigurasi/levelin`, `/konten/mapel` | K33: isi & logika tidak disentuh; pencegahan pre-redirect GET perlu ditangani. |
| `/ngobrol`, `/persetujuan-ortu` (2 rute) | Ngobrol AI (`ai_aktif=0` di pilot) & konfirmasi ortu AI | `WebSpeechAPI` (`lib/suara.ts`, mati bawaan), `KeyboardAvoidingView`, `Linking.openURL` | **`=0`:** redirect ke `/arah-saya` *(terbukti Chrome, **menembak `GET /persetujuan/saya` sebelum redirect**)*<br>**`=1`:** potensial berhasil (AI terkunci `ai_aktif=0`) | `GET /persetujuan/saya`, `/ngobrol/*`, `POST /persetujuan/ortu-wali` | Tetap `ai_aktif=0` & mikrofon mati untuk pilot. |
| `/jenjang-saya`, `/khusus-smk` (2 rute) | Hub per jenjang + alias lama `/khusus-smk` → `/jenjang-saya` | `Redirect` pada `/khusus-smk` | **`=0`:** redirect ke `/arah-saya`<br>**`=1`:** potensial berhasil | `GET /konten/khusus-smk` (SMK) | `/khusus-smk` sempat memicu `<Redirect>` sementara sebelum `router.replace('/arah-saya')`. |
| `/pilih-mapel`, `/eksplorasi-tujuan`, `/cek-posisi`, `/gaya-belajar`, `/cerita-alumni` (5 rute) | Fitur pendamping v1 (Pilih Mapel, Eksplorasi Kampus, Cek Posisi, Gaya Belajar, Cerita Alumni) | RN standar + `Linking.openURL` (`CeritaAlumniScreen`) | **`=0`:** redirect ke `/arah-saya` *(0–2 GET sebelum redirect)*<br>**`=1`:** potensial berhasil | `GET /konten/prodi*`, `/konten/mapel*`, `/konten/cerita-alumni`, `/butir-pribadi`, `PATCH /pengguna/saya` | Tersembunyi saat `ALAT_BELAJAR=0`; putuskan di Milestone 2 apakah perlu direskin atau tetap tersembunyi. |
| `/linimasa`, `/daftar-periksa` (2 rute) | Beranda v1 & Daftar Periksa v1 (digantikan `/arah-saya`, `/jejak-waktu`, `/langkah-saya`) | `LinearGradient`, `useWindowDimensions` (`LinimasaScreen`) | **Tidak dialihkan** (hanya terbuka bila URL diketik langsung saat v2 menyala; tetap layar utama saat `NAVIGASI_V2=0`) | `GET /konten/linimasa`, `/konten/checklist`, `/kemajuan`, `/butir-pribadi`, dll. | Pertahankan utuh agar v1 tidak rusak saat saklar mati; di web v2 tidak ada tautan UI ke keduanya. |

---

## 6. Audit Autentikasi, API, dan Feature Flags

### 6.1 Base URL API & Environment Variable

- **Resolusi URL (`app.config.ts:24-46` → `api/client.ts:32-46`):**
  1. `extra.apiUrl` (`EXPO_PUBLIC_API_URL`) selalu mengalahkan semua nilai lain.
  2. Jika kosong saat `__DEV__`: web memilih `extra.apiUrlDevWeb` (bawaan `'http://localhost:4000/api/v1'`), sedangkan native memilih `extra.apiUrlDevAndroid` (`http://<hostMetro>:4000/api/v1` atau `10.0.2.2:4000/api/v1`).
  3. Di luar `__DEV__` (termasuk `expo export --platform web`): wajib mengisi `EXPO_PUBLIC_API_URL` atau build langsung dibatalkan (`throw Error`).
- **Temuan risiko:**
  1. **`LANJUT - App/.env` melanggar K52:** masih memuat `NODE_ENV=production` dan `EXPO_PUBLIC_API_URL` non-lokal (`https://.../api/v1`). Berkas juga bercampur dengan variabel Docker/MySQL/SMTP. *(Catatan audit: nilai rahasia/URL tidak dicantumkan sesuai aturan keamanan.)*
  2. **`LANJUT - App/.env.example:9` salah:** menulis `EXPO_PUBLIC_API_URL=http://127.0.0.1:4000` tanpa `/api/v1`, padahal `api/client.ts` tidak menambahkan `/api/v1` otomatis.
  3. **`server/.env` vs `server/.env.example`:** di lokal, `server/.env` memakai nama alias lama `ASAL_DIIZINKAN`, `DB_PORT=3309`, `DB_NAME=lanjut_dev`, `JALUR_TUJUAN_AKTIF=1`, sementara `PORTOFOLIO_AKTIF` dan `DISCOVER_AKTIF` **belum diset** (bawaan `0`).

### 6.2 CORS & Kebutuhan Origin Web

- **Konfigurasi backend (`server/src/app.js:53-58`, `server/src/config/env.js:39-72`):**
  - Memakai daftar putih ketat `CORS_ORIGINS` (alias `ASAL_DIIZINKAN`), menolak `*`, dan di `NODE_ENV=production` memaksa `https://` (atau `http://localhost`/`127.0.0.1` untuk uji).
  - `credentials: false` (cocok dengan skema `Authorization: Bearer <token>` saat ini).
- **Kesiapan dev web lokal:** `server/.env` lokal sudah mencantumkan `http://localhost:8081`, `http://127.0.0.1:8081`, `http://localhost:5500`, `http://127.0.0.1:5500`, dan `http://localhost:19006` — sehingga origin `expo start --web` (port `8081`) dan `layani-web.js` (port `5500`) **sudah diizinkan**.
- **Catatan risiko:** bila port `8081` terpakai dan Expo berpindah ke `8082`, permintaan API dari browser akan diblokir CORS kecuali origin baru ditambahkan ke `CORS_ORIGINS`.

### 6.3 Penyimpanan Token, Sesi, Login, Logout, dan Proteksi Route

| Mekanisme | Kondisi Aktual | Risiko untuk Web-First | Rekomendasi |
|---|---|---|---|
| **Penyimpanan token** | Mobile: `expo-secure-store` (Keystore/Keychain) + migrasi sekali jalan dari `AsyncStorage`. Web: `api/penyimpananAman.web.ts` mengembalikan `null`, sehingga jatuh ke `AsyncStorage` → **`window.localStorage`** (`auth_token`). | **Tinggi untuk produksi web:** `localStorage` dapat dibaca skrip JS jika terjadi XSS. Untuk evaluasi lokal/dev, risiko dapat diterima sementara; untuk web siswa/ortu/guru BK di produksi, tidak memadai. | Evaluasi migrasi autentikasi web ke **cookie `HttpOnly; Secure; SameSite=Lax`** (sambil mempertahankan Bearer token untuk Android/iOS). |
| **Masa berlaku & refresh token** | **Tidak ada refresh token.** Sesi memakai satu token buram (*opaque Bearer token*) yang di-hash di DB dengan perpanjangan bergulir (*sliding*) `SESI_UMUR_HARI=90` hari (`autentikasi.js:32`). | Di web bersama (lab komputer sekolah / laptop keluarga), sesi 90 hari di `localStorage` berisiko tertinggal jika siswa lupa mematikan *"Tetap masuk"*. | Di web, pertimbangkan umur sesi lebih singkat atau default *"Tetap masuk"* mati di perangkat publik; perjelas label copy web. |
| **Mode *"Tetap masuk"* mati** | `lib/sesiAman.ts:73-76`: token hanya hidup di state memori JS (`AuthProvider`), tidak ditulis ke penyimpanan. | Di browser, menekan **Refresh (F5)** langsung mengeluarkan pengguna (berbeda dari mobile yang jarang di-refresh). | Pertimbangkan `sessionStorage` (bertahan saat F5, hilang saat tab ditutup) atau cookie sesi browser. |
| **Login / Logout / 401** | `AuthProvider` membersihkan seluruh 12 `queryKey` akun (`KUNCI_DATA_AKUN`), memanggil `POST /auth/keluar`, dan menyetel `status='keluar'` saat 401 `TIDAK_MASUK`/`SESI_KEDALUWARSA`. | Berjalan rapi dan konsisten di web maupun native. | Pertahankan; tambahkan sinkronisasi logout antartab browser (`storage` event) di tahap web matang. |
| **Google OAuth** | `lib/googleMasuk.ts` + `app/masuk-google.tsx` memakai `response_type=id_token` dengan `nonce` di `AsyncStorage` dan membersihkan fragmen `#id_token` lewat `window.history.replaceState`. | Sudah dirancang khusus untuk web (hanya aktif bila `EXPO_PUBLIC_GOOGLE_CLIENT_ID` diisi). | Pertahankan (verifikasi origin web di Google Console sebelum diaktifkan). |
| **Proteksi route & Onboarding** | Grup `(auth)` dan `(app)` menjaga status sesi dengan `<Redirect>`. Saat tidak ada sesi tersimpan, `AuthProvider` selalu menyetel `perluOnboarding = true`, sehingga membuka URL langsung `/masuk` atau `/daftar` tetap menampilkan `PengantarV2` terlebih dulu. | Di web, pengguna yang mengetik langsung `/masuk` atau mem-bookmark `/daftar` mungkin terkejut selalu disambut 3 kartu Pengantar di setiap muat ulang. | Simpan status *"pernah melihat pengantar"* atau izinkan URL `/masuk` & `/daftar` langsung membuka formulir saat diakses eksplisit. |
| **Kesiapan peran (Multi-role)** | Tabel `pengguna` (`001_pengguna_dan_sesi.sql:16`) saat ini memiliki `peran ENUM('siswa', 'tim') NOT NULL DEFAULT 'siswa'`. `req.pengguna` membawa `{ id, peran }`. | Belum ada peran `orang_tua`/`wali` maupun `guru_bk`, belum ada tabel pengaitan/persetujuan lintas-peran, dan belum ada otorisasi RBAC multi-role. | Jangan mengubah skema di Milestone 1–2; jadikan fondasi eksplisit pada Milestone 3 (Multi-role Foundation) dengan otorisasi di sisi server. |

### 6.4 Feature Flags & Perbedaan Perilaku Web vs Native

| Saklar | Sumber Baca | Bawaan | Perilaku Saat Mati | Perilaku Saat Menyala | Sinkronisasi Server / Risiko |
|---|---|---|---|---|---|
| `EXPO_PUBLIC_ALUR_MASUK_V2` | `app.config.ts` `extra` | `0` | Onboarding, Masuk, Daftar v1; pembuka 2 dtk | `PengantarV2`, `MasukV2`, `DaftarV2` (gerbang usia 041), `GerbangArahV2`, pembuka 800 ms, muat `SourceSans3` | Klien saja (teks draf memblokir gerbang rilis). |
| `EXPO_PUBLIC_NAVIGASI_V2` | `app.config.ts` `extra` + `metro.config.js` | `0` | `AppShell` v1; rute `/arah-saya`, `/jejak-waktu`, `/langkah-saya` diblokir Metro | `AppShellV2`, `TabBarV2`, wajah v2 seluruh layar utama | Klien saja (teks draf). |
| `EXPO_PUBLIC_MODE_GELAP` | `app.config.ts` `extra` | `0` | Tema terkunci terang; `userInterfaceStyle: 'light'` | Mode Ikuti sistem/Terang/Gelap (`TemaV2Provider`) | Klien saja (teks draf). |
| `EXPO_PUBLIC_PORTOFOLIO` | `app.config.ts` `extra` + `metro.config.js` | `0` | Rute `/portofolio*` dikeluarkan Metro | Kartu Rekam Jejak di Arah Saya + 3 rute `/portofolio*` | **Wajib serasi** dengan `PORTOFOLIO_AKTIF=1` & `DIREKTORI_BERKAS` di server (`server/.env` lokal saat ini **belum menyala** → 404). |
| `EXPO_PUBLIC_JALUR_TUJUAN` | `app.config.ts` `extra` + `metro.config.js` | `0` | Rute `/jalur-tujuan*` dikeluarkan Metro | Kartu Jalur Saya + 2 rute `/jalur-tujuan*` | **Wajib serasi** dengan `JALUR_TUJUAN_AKTIF=1` (`server/.env` lokal menyala; 0 jalur disetujui di DB). |
| `EXPO_PUBLIC_DISCOVER` | `app.config.ts` `extra` + `metro.config.js` | `0` | 3 tab (`Profil Saya` → `/akun`); rute `/discover*` dikeluarkan Metro | 4 tab (`Jelajah`, `Profil Saya` → `/discover-profil`) | **Wajib serasi** dengan `DISCOVER_AKTIF=1` (`server/.env` lokal **belum menyala** → 404; 0 kartu disetujui). |
| `EXPO_PUBLIC_KELOLA_DATA_AKUN` | `app.config.ts` `extra` | `0` | `/akun` memakai `AkunScreen` v1 (meski `NAVIGASI_V2=1`!); `/hapus-akun` redirect ke `/akun` | `/akun` memakai `AkunPrivasiV2` + Unduh data + `/hapus-akun` (`HapusAkunV2`) | Endpoint ekspor/hapus selalu aktif di server. |
| `EXPO_PUBLIC_ALAT_BELAJAR` | **`process.env.EXPO_PUBLIC_ALAT_BELAJAR`** *(tidak ada di `app.config.ts` `extra`!)* | `0` | Bagian lipat Alat belajar disembunyikan; 17 rute v1 dialihkan ke `/arah-saya` | 17 rute v1 tampil di lipatan Alat belajar (wadah terang di mode gelap) | Hanya berpengaruh saat `NAVIGASI_V2=1`. **Verifikasi catatan teknis 8.2.E:** pola `try { return process.env.EXPO_PUBLIC_ALAT_BELAJAR === '1'; } catch { return false; }` di `lib/fiturApp.ts:100-104` **terverifikasi hadir dan bekerja benar di bundel web** (tanpa `typeof process`). |
| `EXPO_PUBLIC_MIKROFON_NGOBROL` | `app.config.ts` `extra` | `0` | Tombol mikrofon tersembunyi | Tombol Web Speech API tampil di `/ngobrol` (khusus browser didukung) | Wajib tetap `0` sampai tinjauan hukum selesai (K30). |
| `EXPO_PUBLIC_GALERI_KOMPONEN` | `app.config.ts` `extra` + `metro.config.js` + `__DEV__` | `0` | `/galeri-komponen` diblokir Metro & redirect ke `/` | Galeri komponen v2 terbuka di dev | Khusus dev; diblokir di non-development. |
| **Flag DB Server** | Tabel `konfigurasi` (`ai_aktif`, `event_sekolah_aktif`) | `0` / `0` | AI mati (`503`), jadwal sekolah SMP kosong | AI aktif / jadwal SMP aktif | `ai_aktif` wajib tetap `0` untuk pilot. |

### 6.5 Verifikasi Permintaan `GET` Mubazir Sebelum Redirect (Bagian 8.2.E)

Audit memverifikasi catatan historis tentang `router.replace('/arah-saya')` di `useEffect` sambil memasang anak tersembunyi (`<View style={{ display: 'none' }}>{children}</View>`) terhadap kode aktual (`AppShellV2.tsx:113-134` dan `app/(app)/_layout.tsx:66-70`) serta mengujinya langsung di Chrome:

- **Terbukti di kode dan di browser (Chrome):**
  1. Saat `EXPO_PUBLIC_NAVIGASI_V2=1` dan `EXPO_PUBLIC_ALAT_BELAJAR=0`, membuka langsung rute Alat belajar v1 memang **berhasil dialihkan** ke `/arah-saya` tanpa merusak navigator Expo Router.
  2. **Namun sebelum redirect selesai, komponen anak tetap di-mount selama 1+ render cycle dan menembakkan `GET` baca ke API:**
     - `/arsip` → memicu `GET /api/v1/modul`, `GET /api/v1/konten/mapel`, `GET /api/v1/kartu` sebelum pindah ke `/arah-saya`.
     - `/level-in` → memicu `GET /api/v1/kalibrasi/ringkasan`, `GET /api/v1/saran-harian`, `GET /api/v1/konfigurasi/levelin`, `GET /api/v1/konten/mapel` sebelum pindah ke `/arah-saya`.
     - `/latihan` → memicu `GET /api/v1/modul/latihan`, `GET /api/v1/kartu`, `GET /api/v1/konten/mapel` sebelum pindah ke `/arah-saya`.
     - `/ngobrol` → memicu `GET /api/v1/persetujuan/saya` (0 mutasi, 0 pemanggilan AI).
     - Secara statis (`docs/peta-persetujuan-041.md` Bagian 3), **15 dari 17 rute** memicu 1–4 `GET` mubazir, **0/17** memicu mutasi tulis, dan **0/17** memicu izin kamera/mikrofon.
  3. Pola serupa juga terjadi pada `app/(app)/_layout.tsx:66-70`: saat gerbang pasca-masuk (`GerbangArahV2`, `BuatSandiBaruScreen`, `IsiKelasScreen`) aktif, `<Shell><Slot /></Shell>` di bawahnya tetap terpasang tersembunyi sehingga rute tujuan di belakangnya sudah menembakkan kueri API.
  4. Selain itu, membuka `/arah-saya` sendiri memicu **9 permintaan `GET` paralel** per muat ulang penuh, yang pada web (di mana pengguna sering menekan F5) mempercepat tercapainya batas laju server `300 permintaan / 15 menit`.

---

## 7. Hasil Uji Browser (Lokal, Aman, Read-Only)

### 7.1 Prasyarat Keamanan yang Dipenuhi

Uji web lokal dilakukan tanpa mengubah berkas repository, tanpa memasang paket, tanpa menyentuh MySQL/database, dan tanpa menghubungi produksi:
- Variabel sesi shell di-override eksplisit (`NODE_ENV=development`, `EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1` pada Uji 1, dan `http://127.0.0.1:4099/api/v1` pada Uji 2) sehingga nilai produksi di `.env` tidak pernah dipakai.
- Uji 2 (rute dalam sesi) memakai server stub HTTP read-only murni di memori (`127.0.0.1:4099`) dan profil Chrome sementara di folder temp yang dihapus otomatis sesudahnya, dengan 1 akun dummy fiktif (`audit_web_dummy`, `@contoh.test`).
- Verifikasi akhir `git -C "LANJUT - App" status --short` memastikan **0 berkas repository berubah** selama seluruh pengujian.

### 7.2 Perintah yang Digunakan

1. **Uji bundling Metro & rute tanpa sesi:**
   ```powershell
   # Dijalankan di dalam LANJUT - App dengan override aman:
   # NODE_ENV=development, EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1,
   # 7 saklar v2 = 1, EXPO_PUBLIC_ALAT_BELAJAR = 0, CI = 1
   npx expo start --web --port 8081 --clear
   ```
2. **Uji render rute dalam sesi + audit lalu lintas API + layout desktop (`1280×800`) & mode gelap:**
   ```powershell
   # Sama seperti di atas dengan EXPO_PUBLIC_API_URL=http://127.0.0.1:4099/api/v1 (stub read-only di memori)
   npx expo start --web --port 8082 --clear
   ```
   Diperiksa melalui Google Chrome headless (`--headless=new`) lewat Chrome DevTools Protocol (CDP).

### 7.3 Hasil Bundling & Render

| Metrik | Hasil Terukur |
|---|---|
| **Bundling Metro Web (`--clear`)** | **BERHASIL** — `Web Bundled 18472ms node_modules\expo-router\entry.js (4300 modules)`, HTML `200` (`1.793 B`), JS dev bundle `200` (`15,34 MB` tidak terminifikasi), `0` galat STDERR. |
| **Pemeriksaan TypeScript (`npx tsc --noEmit`)** | **LULUS** (exit code `0`, `0` galat). |
| **Galat konsol browser (`console.error`)** | **`0`** di seluruh 20+ kunjungan rute (Uji 1 & Uji 2). |
| **Pengecualian JS (`Runtime.exceptionThrown`)** | **`0`**. |
| **Host jaringan yang dihubungi** | Hanya `http://localhost:8081` (Uji 1) dan `http://localhost:8082` + `http://127.0.0.1:4099` (Uji 2). **`0` permintaan ke produksi.** |
| **Pemuatan font & gambar** | `Poppins_600SemiBold`, `SourceSans3_400Regular`, `SourceSans3_600SemiBold` berstatus `loaded`; `0` gambar rusak. |
| **Mode gelap browser** | Terbukti aktif penuh (`documentElement` & latar `#0C1B33` / `rgb(12, 27, 51)`). |
| **Peringatan konsol (`console.warn`)** | `props.pointerEvents is deprecated. Use style.pointerEvents` (muncul tiap muat ulang, dari `PembukaKelinci.tsx:151`) dan `Image: style.resizeMode is deprecated` (pada layar 404 bawaan Expo Router). |

### 7.4 Hasil Per Route & Interaksi

| Route Diuji | Sesi & Viewport | Route Akhir | Status Render | Temuan Nyata di Browser |
|---|---|---|---|---|
| `/` | Tanpa sesi, `1280×800` | `/masuk` (`PengantarV2`) | **Berhasil** | Redirect bersih ke `/masuk`, tampil 3 kartu Pengantar v2 (`0` overflow). |
| `/masuk` & `/daftar` (akses langsung) | Tanpa sesi, `1280×800` | `/masuk` / `/daftar` (`PengantarV2`) | **Berhasil** *(catatan UX)* | Selalu tertutup `PengantarV2` setiap muat ulang tanpa sesi. Klik *"Mulai"* → masuk `DaftarV2` Langkah 1 (*"Umurmu sudah 18 tahun atau lebih?"*) → klik *"Belum"* + *"Lanjut"* → tampil Langkah 2 (*"Persetujuan orang tua atau wali"*) → klik *"Kembali ke Masuk"* → tampil formulir `MasukV2` lengkap dengan `autocomplete="username"` & `"current-password"`. |
| `/arah-saya` (tanpa sesi) | Tanpa sesi, `1280×800` | `/masuk` | **Berhasil** | Proteksi rute `(app)/_layout.tsx` mengalihkan bersih ke `/masuk`. |
| `/kebijakan-privasi` | Tanpa sesi, `1280×800` & `360×800` | `/kebijakan-privasi` | **Berhasil (cacat `360px`)** | Tampil 20.064 karakter kebijakan. Di `1280×800` aman; di **`360×800` overflow horizontal `10 px`** (`scrollWidth: 370`, `innerWidth: 360`). |
| `/rute-tidak-ada-uji` | Tanpa sesi, `1280×800` | `/rute-tidak-ada-uji` | **Gagal UX (404 Inggris)** | Menampilkan halaman bawaan Expo Router: *"Unmatched Route / Page could not be found / Go back • Sitemap"* (tidak ada `+not-found.tsx`). |
| `/arah-saya`, `/discover`, `/jejak-waktu`, `/langkah-saya`, `/jalur-tujuan`, `/portofolio`, `/portofolio-tulis`, `/discover-profil`, `/akun`, `/hapus-akun`, `/terima-kebijakan` (11 rute) | Dengan sesi dummy, `1280×800` (terang & gelap) | Sesuai rute diminta | **Berhasil semua (11/11)** | **`0` galat, `0` overflow.** Terbukti di `1280×800`: `header` `1280×65 px`, **kolom konten hanya `420 px` (`left: 423–430 px`)**, `nav` bawah `1280×97 px` (`top: 703 px`) dengan 4 tab masing-masing `320 px` lebar. `/jejak-waktu` menampilkan kartu jujur 2027 (042); `/langkah-saya` menampilkan *"Tambah langkah riset prodi"* (042). Terlihat duplikasi judul di `/akun` (*"Akun & Privasi"* 2×) dan `/portofolio` (*"Rekam Jejak"* 2×). |
| `/arsip`, `/level-in`, `/latihan`, `/ngobrol` (4 rute Alat belajar saat `ALAT_BELAJAR=0`) | Dengan sesi dummy, `1280×800` | `/arah-saya` | **Redirect berhasil (dengan GET mubazir)** | Seluruh 4 rute dialihkan bersih ke `/arah-saya`, tetapi terbukti menembakkan `1–4` permintaan `GET` v1 (`/modul`, `/kartu`, `/kalibrasi/ringkasan`, `/saran-harian`, `/konfigurasi/levelin`, `/modul/latihan`, `/persetujuan/saya`) sebelum pengalihan selesai. |

---

## 8. Klasifikasi Temuan

### Blocker (Menghalangi web dijalankan dengan aman)

1. **[B-1 — Blocker Operasional/Keamanan] `LANJUT - App/.env` masih berisi `NODE_ENV=production` dan `EXPO_PUBLIC_API_URL` non-lokal (`https://`).**
   - *Dampak:* menjalankan `npm run web` atau `npx expo start --web` secara langsung akan memuat `.env` ini dan mengarahkan browser lokal ke server produksi (pelanggaran K52 & batas keamanan).
   - *Catatan teknis:* tidak ada **blocker teknis** pada kode Expo/RNW sendiri — begitu env di-override ke lokal, web langsung berjalan dengan 0 galat.

### High (Fungsi penting terganggu, risiko keamanan, atau pengalaman web-first tidak layak)

2. **[H-1] Tidak ada adaptasi layout & navigasi desktop (`AppShellV2`, `TabBarV2`, `tataLetak.lebarMaks = 420`).**
   - Di layar `1280 px`, konten terjepit di kolom `420 px` (67% layar kosong) sementara tab bar bawah melebar `1280 px` (tiap tab `320 px`). Untuk arah Web-first (dan calon dashboard Orang Tua & Guru BK), shell desktop responsif adalah syarat utama.
3. **[H-2] Token sesi web 90 hari tersimpan di `localStorage` (`api/penyimpananAman.web.ts`).**
   - Cukup untuk dev lokal, tetapi untuk web produksi melayani siswa di bawah umur, orang tua, dan guru BK, `localStorage` rentan XSS dan sesi 90 hari berisiko tertinggal di komputer bersama.
4. **[H-3] `LANJUT - App/.env.example:9` salah menulis `EXPO_PUBLIC_API_URL=http://127.0.0.1:4000` (tanpa `/api/v1`).**
   - Siapa pun yang menyiapkan lingkungan dev dari `.env.example` akan mengalami `404` di seluruh panggilan API.
5. **[H-4] Tidak ada halaman `app/+not-found.tsx`.**
   - URL salah, bookmark lama, atau rute fitur yang sedang diblokir `metro.config.js` menampilkan layar developer berbahasa Inggris (*"Unmatched Route / Sitemap"*).
6. **[H-5] Permintaan `GET` mubazir sebelum redirect pada 15/17 rute Alat belajar (`AppShellV2.tsx:130-133`) & mount tersembunyi di belakang gerbang (`app/(app)/_layout.tsx:66-70`).**
   - Terbukti di Chrome menembak hingga 4 GET sia-sia sebelum pindah rute, membebani API dan rate limit.
7. **[H-6] Ketidaksinkronan saklar server lokal (`server/.env`) dan `Dockerfile`/`docker-compose.yml` terhadap saklar v2.**
   - Di lokal, `PORTOFOLIO_AKTIF` dan `DISCOVER_AKTIF` belum dinyalakan di `server/.env` (membuat Rekam Jejak & Jelajah mendapat `404` bila dibuka dengan server dev lokal). Di `Dockerfile`/`docker-compose.yml`, 6 saklar v2 belum diteruskan ke build web.
8. **[H-7] Konten draf (`0` jalur disetujui T13, `0` kartu Jelajah K39) membuat 4 layar utama kosong saat evaluasi.**
   - Memengaruhi langsung tujuan visibilitas produk di browser (sebelum T13/K39 beres, evaluasi UI dev membutuhkan data dummy terkendali atau `benih-persetujuan-dummy`).

### Medium (Perlu penyesuaian agar pengalaman browser layak)

9. **[M-1] Tidak ada interaksi pointer & keyboard desktop (`hover`, `cursor: pointer`, tombol `Esc` / klik luar pada `Modal`).** (`components/v2/Sentuh.tsx`, `Tombol.tsx`, layar-layar bermodal).
10. **[M-2] UI foto Rekam Jejak di desktop menampilkan tombol *"Ambil foto"* (kamera) dan memanggil `Linking.openSettings()` yang tidak didukung web.** (`RekamJejakFotoV2.tsx:264,289`).
11. **[M-3] Overflow horizontal `10 px` pada `/kebijakan-privasi` di viewport `360 px`** (`KebijakanV2.tsx:214` `flex: 1` tanpa `minWidth: 0`).
12. **[M-4] Deep link `/masuk` & `/daftar` tanpa sesi selalu tertutup `PengantarV2` tiap muat ulang** (`AuthProvider.tsx:102`, `app/(auth)/_layout.tsx:72`).
13. **[M-5] Mode *"Tetap masuk"* mati kehilangan sesi setiap pengguna menekan Refresh (F5) di browser** (`lib/sesiAman.ts:73-76`).
14. **[M-6] 9 permintaan `GET` paralel saat memuat `/arah-saya`** (`hooks/useArahSaya.ts`) berpotensi cepat menghabiskan batas laju `300 req / 15 menit` saat evaluasi interaktif di browser.
15. **[M-7] Copy mobile-sentris & duplikasi judul:** teks *"Tetap masuk di HP ini"* tampil di browser desktop (`MasukV2`, `PengantarV2`, `DaftarV2`); judul *"Akun & Privasi"* dan *"Rekam Jejak"* tampil ganda (di bilah atas `AppShellV2` dan di `H1` dalam layar).
16. **[M-8] Pemuatan `SourceSans3` di `app/_layout.tsx:33` hanya bergantung pada `ALUR_MASUK_V2`** (bukan gabungan semua saklar v2), serta `EXPO_PUBLIC_ALAT_BELAJAR` belum seragam masuk `app.config.ts` `extra`.
17. **[M-9] `PengantarV2` memakai `ScrollView horizontal pagingEnabled` (`onMomentumScrollEnd`)** yang tidak optimal untuk scroll horizontal mouse/trackpad desktop (meski tombol *"Berikutnya"* bekerja).
18. **[M-10] `TabBarV2` label terpotong pada simulasi font `1,3×` dan `2,0×` di lebar `360 px`** (tercatat di `audit-siap-tester.md:167-170`, tetap relevan untuk browser ponsel & aksesibilitas zoom).
19. **[M-11] Belum ada header keamanan HTTP (CSP, `X-Frame-Options`, `Referrer-Policy`) pada layanan statis web (`Dockerfile` / `serve`).**

### Low (Kosmetik atau penyempurnaan)

20. **[L-1] Peringatan konsol `props.pointerEvents is deprecated`** dari `PembukaKelinci.tsx:151` dan kilatan latar terang `#F5F8FC` selama 800 ms saat membuka web dalam mode gelap.
21. **[L-2] `themeColor` lama `#456A8C`** (v1) masih tertulis di `app.config.ts:129`, `app/+html.tsx:22`, dan `public/manifest.webmanifest:12` (bukan aksen v2 `#3B5F80`).
22. **[L-3] Duplikasi `app/+html.tsx` vs `public/index.html`** serta sisa folder `dist/` lama (`14 Okt 2026`).
23. **[L-4] Kondisi working tree repo induk `LANJUT - Project` (815 perubahan) & `main` lokal tertinggal** di `LANJUT - App` (`c2f9a62` vs `origin/main` `6eff750`).
24. **[L-5] Teks izin native `app.config.ts:100-101`** masih menyebut istilah v1 *"catatan portofoliomu"* alih-alih *"catatan Rekam Jejakmu"* (berdampak saat build mobile nanti).

---

## 9. Rekomendasi Arsitektur

### 9.1 Apa yang Dapat Dipertahankan (Mayoritas Codebase)

**Sekitar 90–95% codebase yang ada dapat langsung dipertahankan tanpa penulisan ulang:**
- **Stack inti:** Expo SDK 57 + React Native 0.86 + React 19 + Expo Router + TypeScript + TanStack React Query.
- **Backend & database:** Express 4 + MySQL 8 + seluruh kontrak API `/api/v1/*`, migrasi, skema Zod, dan 1.500+ pengujian otomatis.
- **Seluruh lapisan domain & data (`api/`, `hooks/`, `lib/`, `providers/`):** seluruh modul murni bisnis, validasi, format tanggal, penyamaran jalur draf, manajemen state, dan API client sudah lintas platform.
- **Sistem desain v2 (`theme/v2/`, `components/v2/`):** token warna terang/gelap (lolos WCAG 2.2 AA), tipografi `Poppins` + `Source Sans 3`, ikon `Phosphor`, dan komponen aksesibel dasar (`Sentuh`, `Kartu`, `Tombol`, `Isian`, `Teks`, `KeadaanKosong`, `KeadaanGalat`, `PlaceholderMemuat`).
- **Abstraksi native yang sudah aman:** pemisahan `.web.ts` untuk penyimpanan sesi, lazy `require` + guard `Platform.OS === 'web'` di `lib/portofolioFoto.ts`, `lib/eksporSementara.ts`, `lib/fotoSementara.ts`, `lib/modul.ts`, dan `hooks/useDataAkun.ts`.

### 9.2 Apa yang Memerlukan Implementasi Platform-Specific / Responsif

Gunakan hook responsif (`useWindowDimensions` dengan breakpoint jelas, mis. `< 768 px` ponsel, `768–1023 px` tablet, `>= 1024 px` desktop) dan file `.web.tsx` **hanya** pada bagian yang benar-benar berbeda antara browser dan HP:
1. **Shell navigasi adaptif (`AppShellV2`):**
   - Mobile (`< 768 px`): pertahankan `Header` + `TabBarV2` bawah (pengalaman Apple HIG / mobile tetap 100% utuh).
   - Desktop (`>= 768 px` / `>= 1024 px`): tampilkan **sidebar navigasi kiri** (berisi wordmark LANJUT, item navigasi dari `daftarTabV2` yang sama, serta indikator peran di Milestone 3 nanti) + area konten lebar responsif (`maxWidth: 960–1120 px` dengan grid kartu 2–3 kolom, sementara layar formulir/baca tetap nyaman di `640–720 px`).
2. **Interaksi pointer & keyboard web (`Sentuh.tsx`, `Tombol.tsx`, `Modal`):**
   - Tambahkan state *hover* halus, `cursor: 'pointer'` pada web, *focus-visible* yang rapi, serta komponen dialog terpusat yang mendukung tombol `Esc` & klik backdrop di desktop.
3. **Alur unggah foto web (`RekamJejakFotoV2`):**
   - Pada web desktop, tampilkan pola unggah berkas browser (*"Pilih foto"* + drag/drop opsional nanti) tanpa tombol kamera terpisah dan tanpa `Linking.openSettings()`.
4. **Autentikasi & sesi web produksi (menuju Milestone 4 & 6):**
   - Untuk web produksi, tambahkan dukungan cookie `HttpOnly; Secure; SameSite=Lax` di Express (`cors({ credentials: true })` + `credentials: 'include'` pada web `apiFetch`), sementara mobile tetap memakai `Authorization: Bearer` di `expo-secure-store`.
5. **Fondasi Multi-Role (Milestone 3, tidak dibangun sekarang):**
   - Pertahankan struktur grup Expo Router dengan memisahkan grup rute peran di masa depan (mis. `(siswa)` / rute yang ada, `(ortu)`, `(guru-bk)`) yang berbagi `api/`, `lib/`, `theme/v2/`, dan `components/v2/`, dengan **otorisasi dan persetujuan pengaitan akun ditegakkan di sisi server** (memperluas `pengguna.peran` serta menambah tabel relasi/izin eksplisit setelah persetujuan Khalifa & tinjauan hukum).

### 9.3 Apakah React Native Web Cukup untuk Kebutuhan Web?

**YA — React Native Web (`0.21.2`) + Expo Router + `@expo/html-elements` cukup dan sangat tepat untuk kebutuhan Web-first LANJUT**, termasuk fase *UI Complete* (Milestone 2), *Multi-role Foundation* (Milestone 3), dan *Functional Completion* (Milestone 4):
- **Bukti empiris:** seluruh 15 layar v2 utama sudah dirender nyata di Chrome dengan `0` galat, tag HTML semantik (`<header>`, `<main>`, `<nav>`), ARIA lengkap, kontras WCAG AA, mode gelap sinkron `prefers-color-scheme`, dan unduh/unggah berkas browser yang bekerja.
- **Efisiensi tim kecil:** satu codebase menghasilkan web responsif (laptop, tablet, browser ponsel) sekaligus tetap menjaga target Android/iOS dari proyek Expo yang sama.
- **Ruang keluar lokal jika butuh UI web berat:** bila pada tahap lanjut (mis. dashboard laporan massal Guru BK) ada satu komponen tabel/grafik yang lebih nyaman memakai elemen DOM murni, Expo Web mengizinkan berkas `Komponen.web.tsx` di dalam proyek yang sama tanpa harus memisahkan aplikasi.

### 9.4 Apakah Ada Alasan Kuat Mempertimbangkan React DOM / Vite Terpisah?

**TIDAK.** Berdasarkan bukti audit saat ini, membuat proyek Vite React terpisah **tidak direkomendasikan** karena:
1. Tidak ditemukan hambatan platform Expo Web / RNW yang memaksa penulisan ulang bagian utama aplikasi.
2. Membuat aplikasi Vite terpisah akan memaksa duplikasi routing, autentikasi, provider state, sistem desain v2, serta seluruh 16 layar v2 yang sudah jadi — memperlambat visibilitas produk dan menggandakan biaya pemeliharaan (dua aplikasi frontend untuk satu tim).
3. Keputusan ini baru layak ditinjau ulang apabila di kemudian hari kebutuhan web (mis. portal administrasi sekolah/BK berskala sangat besar) terbukti mentok secara teknis di RNW dan biaya komprominya melampaui biaya merawat dua frontend.

---

## 10. Rencana Transisi Minimum

Urutan kerja berikut disusun untuk membawa LANJUT ke kondisi **nyaman dibuka, dilihat, dan dievaluasi setiap hari di browser** dengan perubahan minimum dan tanpa merusak mobile:

| Tahap | Ruang Lingkup Pekerjaan | Dependensi | Risiko Utama | Kriteria Selesai | Kompleksitas Relatif |
|---|---|---|---|---|---|
| **Tahap 1: Pengamanan & Kebersihan Lingkungan Dev Web** | 1. Hapus/pindahkan variabel produksi dari `LANJUT - App/.env` (eksekusi K52 oleh pemilik).<br>2. Perbaiki `.env.example` agar memuat `/api/v1`.<br>3. Sediakan perintah/skrip dev web v2 yang aman (mengunci `EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1` + `--clear`) dan selaraskan saklar dev di `server/.env` (`PORTOFOLIO_AKTIF`, `JALUR_TUJUAN_AKTIF`, `DISCOVER_AKTIF`) + dokumentasi satu halaman cara buka di browser. | Persetujuan Khalifa atas K52 & komposisi saklar dev web. | Salah menyentuh `.env` produksi atau lupa `--clear` sehingga Metro melayani config lama. | `npm run web` (atau skrip dev web) langsung membuka aplikasi v2 di `http://localhost:8081` terhubung ke backend dev lokal `127.0.0.1:4000`, `0` permintaan ke produksi. | **Kecil** |
| **Tahap 2: Pembersihan Celah Web Dasar (Milestone 1 selesai)** | 1. Tambah `app/+not-found.tsx` berbahasa Indonesia v2 (dua mode).<br>2. Hentikan `GET` mubazir sebelum redirect pada rute Alat belajar tertutup (cek sebelum mount anak / guard query).<br>3. Perbaiki overflow `10 px` `KebijakanV2.tsx` (`minWidth: 0`), `PembukaKelinci.tsx` (`style.pointerEvents` + latar mode gelap), pemuatan `SourceSans3` untuk semua saklar v2, dan daftarkan `alatBelajar` di `app.config.ts` `extra`.<br>4. Rapikan tombol unggah foto web di `RekamJejakFotoV2` (tanpa `Linking.openSettings` & tombol kamera membingungkan di desktop) serta duplikasi judul di `/akun` & `/portofolio`. | Tahap 1. | Melanggar tes kontrak lama (031/039/040/042) yang mengunci baris kode tertentu — wajib verifikasi suite `npm test` tetap lulus tanpa melonggarkan tes. | Seluruh rute utama & URL tak dikenal tampil rapi di Chrome `360 px` & `1280 px`, `0` galat konsol, `0` warning `pointerEvents`, `0` GET mubazir sebelum redirect, seluruh tes lama lulus. | **Kecil–Sedang** |
| **Tahap 3: Shell Desktop Responsif & Konsolidasi UI (Milestone 2)** | 1. Buat `AppShellV2` adaptif breakpoint: **sidebar kiri di desktop (`>= 768/1024 px`)** dan **tetap `TabBarV2` bawah di mobile (`< 768 px`)**.<br>2. Perluas wadah konten responsif (grid 2–3 kolom untuk kartu Arah Saya, Jalur Saya, Jelajah, Rekam Jejak; kolom baca/form nyaman `640–720 px`).<br>3. Tambah *hover*, *cursor*, dukungan keyboard/dialog desktop pada `Sentuh`, `Tombol`, dan `Modal`.<br>4. Perbaiki perilaku deep link `/masuk` & `/daftar` terhadap `PengantarV2`, copy netral perangkat (tidak selalu *"di HP ini"*), serta label `TabBarV2` pada skala font besar.<br>5. Sediakan mode demo data dummy dev yang jelas agar layar Jalur & Jelajah bisa dievaluasi secara visual meski T13/K39 masih berjalan. | Tahap 2 + persetujuan arah layout desktop oleh Khalifa. | Regresi tampilan 360 px / mobile jika breakpoint atau padding tidak dipisahkan rapi. | Seluruh alur inti siswa (`Masuk/Daftar → Arah Saya → Jalur Saya → Jelajah → Jejak Waktu → Langkah Saya → Rekam Jejak → Profil & Akun`) dapat dijelajahi end-to-end tanpa dead end di desktop (`1280 px`) maupun mobile (`360–412 px`), mode terang & gelap. | **Sedang** |
| **Tahap 4: Penguatan Sesi Web & Kesiapan Multi-Role (Jembatan Milestone 3–4)** | 1. Perbarui `Dockerfile` & `docker-compose.yml` agar mendukung saklar v2 + header keamanan HTTP untuk web statis.<br>2. Rancang & implementasikan autentikasi web produksi berbasis cookie `HttpOnly` (dan perilaku *"Tetap masuk"* mati agar tahan F5 di tab aktif).<br>3. Siapkan peta role, matriks akses/persetujuan, dan struktur rute grup untuk Orang Tua/Wali (*Parent Companion*) dan Guru BK (*Counseling Dashboard*) sebelum menulis kode fitur multi-role. | Tahap 3 + keputusan arsitektur sesi web & desain multi-role + tinjauan hukum terkait persetujuan lintas-role. | Perubahan skema auth berdampak lintas klien (mobile Bearer vs web Cookie); risiko privasi bila akses orang tua/guru dibangun sebelum matriks izin disetujui. | Desain akses & privasi multi-role disepakati, sesi web siap produksi tanpa token jangka panjang di `localStorage`, dan build web produksi reproducible. | **Besar** |

---

## 11. Daftar Keputusan yang Membutuhkan Persetujuan Khalifa

Audit ini bersifat read-only dan tidak mengambil keputusan sepihak. Keputusan berikut diperlukan sebelum melangkah ke implementasi:

1. **Pembersihan `LANJUT - App/.env` (Eksekusi K52 — Mendesak):**
   - Apakah Khalifa mengizinkan pemisahan/pembersihan variabel produksi di `LANJUT - App/.env` lokal agar tidak lagi memuat URL server produksi dan `NODE_ENV=production` saat sesi Expo Web dev berjalan?
2. **Konfigurasi Saklar & Data Dummy untuk Evaluasi Web Harian:**
   - Apakah evaluasi web harian di Milestone 1–2 menyalakan seluruh **7 saklar v2** (`ALUR_MASUK_V2`, `NAVIGASI_V2`, `MODE_GELAP`, `PORTOFOLIO`, `JALUR_TUJUAN`, `DISCOVER`, `KELOLA_DATA_AKUN`) dengan `ALAT_BELAJAR=0`?
   - Sementara menunggu persetujuan teks 3 jalur (T13) dan sumber 2–3 kartu Jelajah (K39), apakah evaluasi UI di browser dev boleh memakai data contoh terkendali (`benih-persetujuan-dummy` / mock dev) agar 4 layar utama tidak tampil kosong?
3. **Arah Shell & Layout Desktop Web:**
   - Apakah disetujui pola **sidebar navigasi kiri di desktop (`>= 768/1024 px`) + grid konten lebar** sambil **mempertahankan `TabBarV2` bawah pada layar ponsel (`< 768 px`)** di dalam satu proyek Expo yang sama?
4. **Nasib 17 Rute "Alat Belajar" v1 di Web v2:**
   - Apakah selama Milestone 2 (*UI Consolidation*), 17 fitur Alat belajar v1 (`Arsip`, `Latihan`, `Level-In`, `Ngobrol`, `Pilih Mapel`, dll.) **tetap disembunyikan (`EXPO_PUBLIC_ALAT_BELAJAR=0`)** agar fokus merampungkan 15 layar v2 dulu, atau ada fitur v1 tertentu yang ingin langsung masuk cakupan web v2?
5. **Strategi Autentikasi Web Produksi (`localStorage` vs Cookie `HttpOnly`):**
   - Apakah disetujui bahwa untuk **dev/evaluasi lokal** sementara tetap memakai mekanisme saat ini, namun sebelum **web dibuka ke pengguna nyata (produksi)** sesi web dipindahkan ke cookie `HttpOnly; Secure; SameSite=Lax` (sementara mobile tetap memakai `expo-secure-store`)?
6. **Perilaku Deep Link `/masuk` & `/daftar` di Browser:**
   - Saat pengguna web membuka langsung `/masuk` atau `/daftar` tanpa sesi, apakah tetap wajib melihat 3 kartu `PengantarV2` setiap muat ulang, atau cukup tampil saat membuka `/` (atau sekali per browser)?
7. **Status Git Repo Induk & Sinkronisasi Branch `main`:**
   - Mohon konfirmasi status merge commit `9477371` (`LANJUT_042`) ke `origin/main` di GitHub serta apakah struktur folder baru (`LANJUT - Project` dengan `LANJUT - App` & `LANJUT - Landpage`, serta folder kosong `LANJUT - Web`) memang disengaja menggantikan susunan lama di repo induk.
8. **Urutan & Batasan MVP Multi-Role (Milestone 3):**
   - Setelah UI inti siswa stabil di web (Milestone 2), peran mana yang diprioritaskan terlebih dahulu untuk pemetaan MVP & matriks persetujuan: **Orang Tua/Wali (*Parent Companion*)**, **Guru BK (*Counseling Dashboard*)**, atau pemetaan keduanya bersamaan sebelum membangun satu pun fitur? *(Sekaligus mengonfirmasi pertanyaan hukum mengenai pengaitan akun anak di bawah 18 tahun dan batasan visibilitas catatan konseling.)*

---

> **Akhir Laporan Audit (`LANJUT_043`).** Tidak ada perubahan kode, konfigurasi, paket, basis data, maupun deployment yang dilakukan. Menunggu tinjauan dan keputusan Khalifa sebelum memasuki tahap implementasi.
