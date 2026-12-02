# Laporan Task `LANJUT_044` — Web Development Environment

> **Tanggal:** 30 November 2026  
> **Repository:** `lippbyte/lanjut_app` (`LANJUT - App`), branch `lanjut-v2-dev` (berbasis commit `9477371`)  
> **Referensi:** `LANJUT_043` (`docs/WEB-ACTIVATION-AUDIT.md`) & spesifikasi `LANJUT_044_Web_Development_Environment.md`

---

## A. Ringkasan

Lingkungan pengembangan Web lokal untuk **LANJUT** di dalam satu codebase (`LANJUT - App`) telah disiapkan dan diverifikasi secara end-to-end tanpa membuat proyek frontend kedua, tanpa menambah dependency baru, tanpa mengubah UI/database/konfigurasi produksi, dan tanpa menghapus atau menimpa berkas `.env` yang ada:

1. **Isolasi lingkungan development vs produksi (2 lapis):**
   - Menambahkan peluncur aman berbasis Node.js murni ([`scripts/web-dev.js`](scripts/web-dev.js)) yang menyetel `EXPO_NO_DOTENV=1` sehingga Expo CLI **tidak pernah membaca `LANJUT - App/.env`**, memaksa `NODE_ENV=development`, menghapus `EXPO_PUBLIC_API_URL_PROD`, memvalidasi bahwa `EXPO_PUBLIC_API_URL` wajib lokal (`http://localhost:...` atau `http://127.0.0.1:...`) dengan akhiran `/api/v1`, serta selalu membersihkan cache Metro dengan `--clear`.
   - Menyiapkan berkas lokal terabaikan git (`.env.development.local`, diabaikan oleh `.env*.local` di `.gitignore`) dengan bawaan aman `NODE_ENV=development`, `EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1`, dan seluruh saklar fitur bernilai `0` — menjadi lapisan pelindung kedua bila seseorang menjalankan `npx expo start --web` secara langsung.
2. **Perbaikan `.env.example` & skrip NPM:**
   - Memperbaiki [`.env.example`](.env.example) agar mengarah ke `http://localhost:4000/api/v1` (dengan prefix `/api/v1`, selaras dengan port `4000` di `server/.env` dan `server/.env.example`) dan mengarahkan developer menyalinnya ke `.env.development.local` (bukan `.env`).
   - Memasang skrip `npm run web`, `npm run web:dev`, dan `npm run web:cek` di [`package.json`](package.json).
3. **Verifikasi langsung:**
   - Lulus `npx tsc --noEmit`, lulus 84/84 tes regresi terkait konfigurasi/saklar/pagar dev, lulus uji unit pagar URL & isolasi env, lulus verifikasi CORS Express lokal (`Origin: http://localhost:8081` → `http://localhost:4000/api/v1/sehat`), dan lulus bundling Metro `--clear` + render nyata di Google Chrome headless pada viewport desktop (`1280×800`) maupun mobile (`360×800`) dengan **`0` galat konsol**, **`0` JS exception**, dan **`0` permintaan ke produksi**.
4. **Dokumentasi developer:**
   - Menyusun [`docs/WEB-DEVELOPMENT.md`](docs/WEB-DEVELOPMENT.md) berisi panduan lengkap Windows PowerShell dari awal sampai troubleshooting.

---

## B. File yang Diubah

| Berkas | Status | Alasan Perubahan |
|---|---|---|
| `.env.example` | Diubah (dilacak git) | Memperbaiki `EXPO_PUBLIC_API_URL` menjadi `http://localhost:4000/api/v1` (menambahkan `/api/v1`), menambahkan `NODE_ENV=development`, dan mengarahkan penyalinan ke `.env.development.local` agar tidak menimpa `.env` Docker/produksi. Seluruh 10 saklar fitur tetap `=0` (termasuk `EXPO_PUBLIC_ALAT_BELAJAR=0`). |
| `.env.development.local` | Baru (diabaikan git oleh `.env*.local`) | Menyediakan konfigurasi klien development lokal yang aman (`NODE_ENV=development`, `EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1`, seluruh saklar `=0`, tanpa rahasia/kredensial). Tetap mempertahankan `.env` lama tanpa diubah atau dihapus. |
| `scripts/web-dev.js` | Baru (dilacak git) | Peluncur lintas-platform (Windows PowerShell/CMD/macOS/Linux) tanpa dependency tambahan: mengisolasi Expo dari `.env` (`EXPO_NO_DOTENV=1`), memaksa `NODE_ENV=development`, menghapus `EXPO_PUBLIC_API_URL_PROD`, menolak URL non-lokal/HTTPS/tanpa `/api/v1`, mengecek status backend lokal non-destruktif (`--cek`), dan menjalankan `expo start --web --clear`. |
| `package.json` | Diubah (dilacak git) | Mengarahkan `"web"` ke `node scripts/web-dev.js`, menambahkan `"web:dev"` dan `"web:cek"`. **0 perubahan pada `dependencies` maupun `devDependencies`.** |
| `docs/WEB-DEVELOPMENT.md` | Baru (dilacak git) | Dokumentasi resmi developer untuk arsitektur Expo Web, backend lokal, perintah menjalankan Web di Windows, pemisahan env, cek target API, pembersihan cache Metro, cara menghentikan server, troubleshooting, perbedaan dev vs prod, dan peringatan keamanan. |
| `LANJUT_044_REPORT.md` | Baru (dilacak git) | Laporan penyelesaian Task 044 ini. |

**Berkas yang sengaja TIDAK diubah:**
- `.env` (tetap utuh menjaga konfigurasi & kredensial Docker/produksi tanpa disentuh atau dibaca oleh Expo Web).
- `app.config.ts`, `api/client.ts`, `eas.json`, `Dockerfile`, `docker-compose.yml`, `docker-compose.dev.yml`, `server/src/*`, `server/.env`, `docs/persetujuan-teks-rilis.json`, seluruh layar UI & komponen, dan folder kosong `LANJUT - Web`.

---

## C. Environment

Konfigurasi kini terpisah tegas menurut tanggung jawabnya:

1. **Klien Expo Web Dev (`.env.development.local` + `scripts/web-dev.js`):**
   - `scripts/web-dev.js` membaca **hanya** variabel berawalan `EXPO_PUBLIC_*` dari `.env.development.local` (mengabaikan variabel DB/server/rahasia apa pun).
   - Urutan prioritas: **variabel sesi shell PowerShell** > **`.env.development.local`** > **bawaan aman (`http://localhost:4000/api/v1`)**.
   - Saat memanggil Expo CLI, skrip menyetel `EXPO_NO_DOTENV=1`, `NODE_ENV=development`, menghapus `EXPO_PUBLIC_API_URL_PROD`, dan memvalidasi URL API sebelum Metro sempat menyala.
   - Lapisan pengaman kedua: bila seseorang tetap memanggil `npx expo start --web` langsung tanpa skrip, Expo CLI menjalankan `setNodeEnv('development')` lebih dulu lalu memuat `.env.development.local` pada prioritas tertinggi di atas `.env`, sehingga target API tetap mengarah ke `http://localhost:4000/api/v1` dan tidak mewarisi `EXPO_PUBLIC_JALUR_TUJUAN=1` dari `.env`.
2. **Backend Express Dev (`server/.env`):**
   - Terverifikasi lewat `server/src/config/env.js`: `NODE_ENV=development`, `PORT=4000`, `hostDengar=127.0.0.1`, `DB_HOST=127.0.0.1`, `DB_PORT=3309`, `DB_NAME=lanjut_dev`, `CORS_ORIGINS` sudah mencantumkan `http://localhost:8081`, `http://127.0.0.1:8081`, `http://localhost:5500`, dan `http://localhost:19006`.
3. **MySQL Dev (`.env.dev.local` + `docker-compose.dev.yml`):**
   - Tetap terpisah dan tidak disentuh.
4. **Konfigurasi Docker/Produksi (`.env` + `docker-compose.yml`):**
   - Tidak diubah, tidak disalin, dan tidak pernah dimuat ke proses Expo Web dev.

---

## D. Cara Menjalankan

Seluruh perintah berikut telah diverifikasi di Windows PowerShell dari folder `LANJUT - App`:

1. **Periksa keamanan environment & status API lokal sebelum menjalankan Web:**
   ```powershell
   cd "LANJUT - App"
   npm run web:cek
   ```
2. **Jalankan backend lokal (terminal terpisah; pastikan MySQL dev menyala untuk fitur berbasis DB):**
   ```powershell
   cd "LANJUT - App\server"
   npm start
   ```
3. **Jalankan Expo Web lokal (mode aman, otomatis `--clear`):**
   ```powershell
   cd "LANJUT - App"
   npm run web
   # atau:
   npm run web:dev
   ```
4. **Opsional — tinjau antarmuka v2 di sesi PowerShell tanpa mengubah berkas permanen:**
   ```powershell
   cd "LANJUT - App"
   $env:EXPO_PUBLIC_ALUR_MASUK_V2 = "1"
   $env:EXPO_PUBLIC_NAVIGASI_V2 = "1"
   $env:EXPO_PUBLIC_MODE_GELAP = "1"
   $env:EXPO_PUBLIC_ALAT_BELAJAR = "0"
   npm run web:dev
   ```
   *(Tetap menjaga `EXPO_PUBLIC_ALAT_BELAJAR=0`, `EXPO_PUBLIC_PORTOFOLIO=0`, `EXPO_PUBLIC_DISCOVER=0` sesuai batasan Task 044.)*

---

## E. Hasil Pengujian

| Pemeriksaan | Perintah / Metode | Hasil Aktual |
|---|---|---|
| **TypeScript** | `npx tsc --noEmit` (di `LANJUT - App`) | **LULUS** (exit code `0`, `0` galat). |
| **Pagar keamanan `web-dev.js`** | Uji unit fungsi `validasiUrlApiLokal` & `susunEnvWebDev` + `npm run web:cek` | **LULUS** — menolak `https://api.contoh.test/api/v1`, `http://192.168.1.5:4000/api/v1`, dan `http://localhost:4000` (tanpa `/api/v1`); menerima `http://localhost:4000/api/v1` & `http://127.0.0.1:4000/api/v1/`; memaksa `NODE_ENV=development` dan `EXPO_NO_DOTENV=1`; menghapus `EXPO_PUBLIC_API_URL_PROD`; mengabaikan kunci non-`EXPO_PUBLIC_*`. |
| **Prioritas `.env.development.local` di Expo CLI** | `$env:NODE_ENV='development'; npx expo config --type public --json` | **LULUS** — `extra.apiUrl` = `"http://localhost:4000/api/v1"`, semua saklar = `false` (tidak bocor dari `.env`). |
| **Verifikasi API lokal & CORS** | Menjalankan `server/src/index.js` lokal (`127.0.0.1:4000`) + `OPTIONS` & `GET /api/v1/sehat` (`Origin: http://localhost:8081`) + `fetch()` langsung dari halaman Chrome | **LULUS** — preflight `204` dengan `Access-Control-Allow-Origin: http://localhost:8081`; `GET /api/v1/sehat` dari browser Chrome mengembalikan `200 { ok: true, data: { status: "ok" } }`. (`GET /health` mengembalikan `503` karena MySQL port `3309` belum menyala di lingkungan sandbox — lihat Bagian F.) |
| **Metro bundling** | `node scripts/web-dev.js --port 8081` (`expo start --web --clear --port 8081`) | **LULUS** — `Web Bundled 19034ms node_modules\expo-router\entry.js (4254 modules)`, `0` baris `env: load .env`, `0` galat STDERR. |
| **Verifikasi Chrome (`1280×800` & `360×800`)** | Google Chrome headless via CDP pada `http://localhost:8081/` dan klik menuju `/masuk` | **LULUS** — halaman awal (`PengantarV2`) dan layar masuk (`MasukV2`) terender penuh di desktop `1280×800` dan mobile `360×800`. |
| **Console errors & exceptions** | Pemantauan `Runtime.consoleAPICalled` & `Runtime.exceptionThrown` | **`0` console error, `0` JavaScript exception.** (Hanya 2 warning RNW bawaan lama: `props.pointerEvents is deprecated` dari `PembukaKelinci.tsx`, di luar cakupan Task 044.) |
| **Verifikasi target API & jaringan** | Pemantauan `Network.requestWillBeSent` di Chrome | Origin yang dihubungi hanya **`http://localhost:8081`** dan **`http://localhost:4000`**. **`0` permintaan ke produksi.** |
| **Tes regresi terkait (6 berkas)** | `node --test` untuk `alat-belajar-saklar-040`, `perbaikan-mode-gelap-039`, `periksa-gerbang-rilis`, `jaringan-lokal`, `rekam-jejak-v2`, dan `pagar-dev` (dengan `DB_NAME=lanjut_test`) | **84 / 84 LULUS (0 gagal).** *(Catatan: 1 tes awal `pagar-dev.test.js:59` sempat gagal ketika dijalankan tanpa menyetel `DB_NAME=lanjut_test` karena `server/.env` memakai `lanjut_dev`; setelah `DB_NAME=lanjut_test` disetel sesuai `docs/lingkungan-dev.md`, `pagar-dev.test.js` lulus 16/16.)* |
| **Status Git (`LANJUT - App`)** | `git status --short --branch` | Branch `lanjut-v2-dev` (commit `9477371`). Hanya perubahan Task 044 (`.env.example`, `package.json`, `scripts/web-dev.js`, `docs/WEB-DEVELOPMENT.md`, `LANJUT_044_REPORT.md`) dan laporan audit 043 sebelumnya (`docs/WEB-ACTIVATION-AUDIT.md`). `.env.development.local` terabaikan git. |

---

## F. Kendala

1. **MySQL dev lokal (`127.0.0.1:3309`) belum menyala / tidak terjangkau dari sesi sandbox:**
   - Express lokal (`127.0.0.1:4000`) berhasil dijalankan dan terverifikasi penuh untuk CORS & endpoint `/api/v1/sehat` (`200`), tetapi endpoint `/health` mengembalikan `503` karena layanan MySQL dev pada port `3309` sedang tidak aktif/terjangkau. Oleh karena itu, pengujian login akun dummy ke basis data `lanjut_dev` perlu dijalankan oleh developer setelah menyalakan kontainer MySQL dev (`docker compose --env-file .env.dev.local -f docker-compose.dev.yml up -d`).
2. **Status merge commit `9477371` di `origin/main` belum dapat diperiksa daring:**
   - Pada ref git lokal, `9477371` berada di `lanjut-v2-dev` dan `origin/lanjut-v2-dev`, sedangkan `origin/main` lokal masih menunjuk `6eff750` (PR #35 / `LANJUT_041`) dan `main` lokal di `c2f9a62`. Karena lingkungan eksekusi luring, verifikasi sinkronisasi `main` perlu dilakukan dengan `git fetch` di mesin pengguna.
3. **Berkas `.env` lama di `LANJUT - App/` tetap dipertahankan sesuai aturan keselamatan:**
   - Sesuai larangan menghapus/menimpa `.env` maupun mengubah konfigurasi produksi di Task 044, `.env` tidak dimodifikasi; isolasi dijamin oleh `EXPO_NO_DOTENV=1` di `scripts/web-dev.js` dan prioritas `.env.development.local`. Jika suatu saat Khalifa ingin memindahkan konfigurasi Docker produksi tersebut ke berkas terpisah (mis. `.env.docker.local` yang dipakai dengan `--env-file`), hal itu dapat dilakukan terpisah atas persetujuan pemilik.

---

## G. Status Task

**DONE**

Seluruh kriteria keberhasilan environment, Expo Web, dokumentasi, dan integritas proyek terpenuhi. Catatan mengenai kontainer MySQL dev lokal yang belum menyala di sandbox serta sinkronisasi ref `origin/main` sudah didokumentasikan secara transparan pada Bagian F.

---

## H. Rekomendasi Task Selanjutnya (`LANJUT_045` — Responsive Desktop UI & Navigation)

Berdasarkan hasil pengamatan aktual di Chrome (`1280×800` dan `360×800`) selama Task 043–044:

1. **Shell navigasi adaptif breakpoint (`AppShellV2` + `TabBarV2`):**
   - Pada `1280×800`, konten saat ini terkunci di kolom `420 px` (`theme/v2/token.ts` `tataLetak.lebarMaks`) sementara `TabBarV2` melebar penuh `1280 px`. Gunakan `useWindowDimensions()` di `AppShellV2` untuk menampilkan **sidebar navigasi kiri pada desktop (`>= 768/1024 px`)** yang membaca `daftarTabV2(SAKLAR)` yang sama, sambil mempertahankan `TabBarV2` bawah utuh pada layar ponsel (`< 768 px`).
2. **Wadah lebar responsif & grid kartu layar inti v2:**
   - Perluas `maxWidth` konten di desktop untuk layar daftar/beranda (`ArahSayaV2`, `JalurSayaV2`, `JelajahV2`, `RekamJejakV2`, `LangkahSayaV2`, `JejakWaktuV2`) menjadi grid 2–3 kolom, sementara layar formulir/baca (`MasukV2`, `DaftarV2`, `KebijakanV2`, `AkunPrivasiV2`) tetap nyaman pada `600–720 px`.
3. **Perbaiki overflow kecil yang tertangkap langsung di Chrome:**
   - Pada `desktopHome` (`1280×800`, `PengantarV2` horizontal `ScrollView`), terdeteksi `scrollWidth: 1318` vs `innerWidth: 1280` (`overflow: true`) akibat kartu horizontal di dalam wadah `ScrollView` web.
   - Pada `/kebijakan-privasi` di `360×800`, terdeteksi `scrollWidth: 370` vs `360` (`KebijakanV2.tsx:214` `flex: 1` tanpa `minWidth: 0`).
4. **Siapkan kontrak tes sebelum menyentuh `AppShellV2` / layar v2:**
   - Beberapa tes lama (`navigasi-v2.test.js`, `alat-belajar-saklar-040.test.js`, `perbaikan-mode-gelap-039.test.js`, `jejak-waktu-langkah-saya-042.test.js`) memeriksa struktur tertentu dan batas `40` kata teks tetap serta `0` HEX langsung — selalu gunakan token `theme/v2` dan verifikasi tes terkait agar tidak terjadi regresi.
