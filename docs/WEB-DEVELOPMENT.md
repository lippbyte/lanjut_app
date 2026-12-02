# Panduan Pengembangan Web LANJUT (Expo Web)

> **Berlaku untuk:** `LANJUT - App` (`lippbyte/lanjut_app`, Expo SDK 57, React Native 0.86, Expo Router, TypeScript)  
> **Sistem operasi rujukan:** Windows (PowerShell), kompatibel dengan macOS/Linux.  
> **Aturan emas:** Pengembangan Web lokal **tidak boleh** terhubung ke API atau basis data produksi. Jangan pernah menulis kata sandi, token, kunci API, atau alamat produksi di berkas contoh, dokumentasi, maupun log.

---

## 1. Arsitektur Expo Web

LANJUT menggunakan **satu codebase aplikasi** di dalam folder `LANJUT - App/` untuk **Android, iOS, dan Web** sekaligus:

```text
LANJUT - Project/
├── LANJUT - App/              <- Satu-satunya codebase aplikasi (Android, iOS, Web) + backend
│   ├── app/                   <- Rute berbasis berkas (Expo Router)
│   ├── api/                   <- Klien API, autentikasi, dan penyimpanan sesi (web & native)
│   ├── components/            <- Komponen UI v1 dan v2 (lintas platform)
│   ├── hooks/ & lib/          <- Logika domain, validasi, dan hook React Query
│   ├── scripts/web-dev.js     <- Peluncur Web development aman (isolasi .env + validasi URL lokal)
│   ├── server/                <- Backend Express 4 + MySQL 8
│   └── docs/                  <- Dokumentasi teknis & audit
└── LANJUT - Landpage/         <- Situs landing terpisah (Vite)
```

- Tidak ada proyek frontend React/Vite kedua. Folder `LANJUT - Web` (jika masih ada di workspace) **bukan** tempat pengembangan aplikasi.
- Di browser, React Native dijalankan melalui `react-native-web` + `@expo/html-elements` + `expo-router` dengan Metro Web bundler (`http://localhost:8081`).
- Modul khusus HP (`expo-secure-store`, `expo-file-system`, `expo-sharing`, `expo-image-picker`) sudah memiliki cadangan web atau pemuatan malas (*lazy require*) sehingga aman dijalankan di browser.

---

## 2. Pemisahan Konfigurasi Environment

Agar konfigurasi development tidak pernah tercampur dengan konfigurasi Docker/produksi, LANJUT memisahkan berkas lingkungan per komponen:

| Berkas | Pemilik | Dilacak Git? | Fungsi |
|---|---|---|---|
| `LANJUT - App/.env.example` | Klien Expo | Ya | Templat contoh variabel klien development (bawaan aman, tanpa rahasia). |
| `LANJUT - App/.env.development.local` | **Klien Expo (lokal)** | **Tidak** (`.env*.local`) | Konfigurasi lokal untuk sesi Web/Expo dev (`NODE_ENV=development`, `EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1`, saklar fitur). |
| `LANJUT - App/.env.dev.local` | Docker MySQL Dev | **Tidak** (`.env*.local`) | Sandi & port MySQL lokal untuk `docker-compose.dev.yml` (`lanjut_dev` & `lanjut_test`). |
| `LANJUT - App/server/.env` | Backend Express (lokal) | **Tidak** | Konfigurasi server lokal (`PORT=4000`, `NODE_ENV=development`, `DB_HOST=127.0.0.1`, `DB_NAME=lanjut_dev`, daftar origin CORS). |
| `LANJUT - App/.env` | Docker Compose / Lingkungan lain | **Tidak** | **Jangan dipakai untuk Expo Web dev.** Skrip `npm run web` / `npm run web:dev` sengaja mematikan pemuatan berkas ini dengan `EXPO_NO_DOTENV=1`. |

### Menyiapkan `.env.development.local` (Sekali di Awal)

Di PowerShell dari folder `LANJUT - App`:

```powershell
Copy-Item .env.example .env.development.local
```

Pastikan isi pokok `.env.development.local` memakai alamat lokal dengan akhiran **`/api/v1`**:

```env
NODE_ENV=development
EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1

# Seluruh saklar fitur bawaan mati (0)
EXPO_PUBLIC_KELOLA_DATA_AKUN=0
EXPO_PUBLIC_PORTOFOLIO=0
EXPO_PUBLIC_JALUR_TUJUAN=0
EXPO_PUBLIC_DISCOVER=0
EXPO_PUBLIC_MIKROFON_NGOBROL=0
EXPO_PUBLIC_ALUR_MASUK_V2=0
EXPO_PUBLIC_NAVIGASI_V2=0
EXPO_PUBLIC_MODE_GELAP=0
EXPO_PUBLIC_ALAT_BELAJAR=0
EXPO_PUBLIC_GALERI_KOMPONEN=0
```

> **Catatan saklar fitur:**
> - Semua saklar bawaan bernilai `0` (mati).
> - `EXPO_PUBLIC_ALAT_BELAJAR` tetap `0` (mati) sesuai keputusan proyek.
> - Jangan menyalakan `EXPO_PUBLIC_PORTOFOLIO` atau `EXPO_PUBLIC_DISCOVER` untuk build penguji pengguna di bawah 18 tahun sebelum syarat konten dan tinjauan hukum terpenuhi.
> - Untuk menguji tampilan v2 secara lokal di komputer sendiri tanpa mengubah berkas permanen, gunakan override variabel sesi PowerShell (lihat Bagian 4).

---

## 3. Cara Menjalankan Backend Lokal

Backend berjalan di port **`4000`** (sesuai `server/.env` dan `server/.env.example`) dan secara bawaan hanya mendengarkan di **`127.0.0.1`** (komputer ini saja).

### Langkah 1 — Pastikan MySQL dev lokal berjalan

Jika memakai Docker MySQL dev (panduan lengkap ada di [lingkungan-dev.md](lingkungan-dev.md)):

```powershell
cd "LANJUT - App"
docker compose --env-file .env.dev.local -f docker-compose.dev.yml up -d
```

Pastikan `server/.env` mengarah ke basis data lokal:
- `NODE_ENV=development`
- `PORT=4000`
- `DB_HOST=127.0.0.1`
- `DB_PORT` sesuai port MySQL lokal Anda (mis. `3309` atau `3307`)
- `DB_NAME=lanjut_dev`
- `CORS_ORIGINS` (atau alias `ASAL_DIIZINKAN`) memuat `http://localhost:8081`

### Langkah 2 — Jalankan server Express lokal

Buka terminal PowerShell pertama:

```powershell
cd "LANJUT - App\server"
npm start
```

Keluaran normal saat berhasil:
```text
[server] LANJUT API berjalan di port 4000 (development)
[server] Hanya untuk komputer ini (127.0.0.1). Untuk uji HP: docs/uji-hp-expo-go.md.
```

> **Catatan:** Jika basis data dev belum diinisialisasi di komputer baru, lihat [lingkungan-dev.md](lingkungan-dev.md) untuk `npm run migrasi`, `npm run benih`, dan `npm run benih-dummy` (hanya ke `lanjut_dev`, tidak pernah ke produksi).

---

## 4. Cara Menjalankan Aplikasi Web

Buka terminal PowerShell kedua di folder `LANJUT - App`:

```powershell
cd "LANJUT - App"
npm run web
```

Atau gunakan alias eksplisitnya (identik):

```powershell
npm run web:dev
```

Perintah tersebut menjalankan `scripts/web-dev.js` yang secara otomatis:
1. Menyetel `EXPO_NO_DOTENV=1` sehingga `LANJUT - App/.env` **tidak pernah dimuat**.
2. Memaksa `NODE_ENV=development` dan menghapus `EXPO_PUBLIC_API_URL_PROD`.
3. Hanya membaca `EXPO_PUBLIC_*` dari `.env.development.local` dan sesi PowerShell Anda.
4. Menolak menyala apabila `EXPO_PUBLIC_API_URL` bukan `http://localhost:...` / `http://127.0.0.1:...` atau tidak berakhiran `/api/v1`.
5. Mengecek apakah backend lokal di `http://localhost:4000` sudah aktif (hanya baca, tanpa mengubah data).
6. Menjalankan `expo start --web --clear` di `http://localhost:8081` dengan cache Metro yang selalu bersih.

### Menjalankan dengan Saklar Tampilan v2 di Sesi PowerShell (Opsional)

Jika ingin meninjau layar v2 di browser lokal tanpa mengubah berkas konfigurasi:

```powershell
cd "LANJUT - App"
$env:EXPO_PUBLIC_ALUR_MASUK_V2 = "1"
$env:EXPO_PUBLIC_NAVIGASI_V2 = "1"
$env:EXPO_PUBLIC_MODE_GELAP = "1"
$env:EXPO_PUBLIC_ALAT_BELAJAR = "0"
npm run web:dev
```

Untuk mengembalikan variabel sesi PowerShell ke kosong setelah selesai:

```powershell
Remove-Item Env:EXPO_PUBLIC_ALUR_MASUK_V2, Env:EXPO_PUBLIC_NAVIGASI_V2, Env:EXPO_PUBLIC_MODE_GELAP -ErrorAction SilentlyContinue
```

### Jika Backend Lokal Belum Berjalan

Anda tetap dapat menjalankan `npm run web:dev` untuk memeriksa antarmuka awal (`/`, Pengantar, `/masuk`, `/daftar`, `/kebijakan-privasi`) secara UI-only. Permintaan data API akan gagal jaringan secara aman ke `localhost:4000` dan **tidak akan pernah** dialihkan ke server produksi.

---

## 5. Cara Memeriksa API Target

Lakukan salah satu (atau semua) pemeriksaan berikut untuk memastikan browser benar-benar mengarah ke backend lokal:

1. **Pemeriksaan cepat sebelum menjalankan Metro:**
   ```powershell
   cd "LANJUT - App"
   npm run web:cek
   ```
   Pastikan keluaran menampilkan:
   - `Mode          : development (NODE_ENV=development)`
   - `Isolasi .env  : aktif (EXPO_NO_DOTENV=1; .env tidak dimuat)`
   - `Target API    : http://localhost:4000/api/v1`

2. **Pemeriksaan konfigurasi Expo publik:**
   ```powershell
   $env:EXPO_NO_DOTENV="1"; $env:NODE_ENV="development"; $env:EXPO_PUBLIC_API_URL="http://localhost:4000/api/v1"
   npx expo config --type public --json
   ```
   Periksa field `extra.apiUrl` — nilainya harus `"http://localhost:4000/api/v1"`.

3. **Pemeriksaan langsung di Google Chrome DevTools:**
   - Buka `http://localhost:8081` di Chrome, tekan `F12` → tab **Network** → saring `Fetch/XHR`.
   - Pastikan seluruh permintaan API hanya mengarah ke `http://localhost:4000/api/v1/...` dan **tidak ada satu pun** permintaan menuju domain `https://` produksi.

---

## 6. Cara Membersihkan Cache Metro

Metro menyimpan hasil kompilasi dan nilai `EXPO_PUBLIC_*` di cache lokal. Jika Anda mengubah variabel lingkungan atau saklar fitur tanpa membersihkan cache, bundel browser dapat masih membawa nilai lama.

- **`npm run web` dan `npm run web:dev` sudah otomatis menyertakan `--clear`** di setiap jalankan.
- Jika perlu memaksa port lain sambil tetap membersihkan cache:
  ```powershell
  npm run web:dev -- --port 8081 --clear
  ```
- Jika sebelumnya pernah menjalankan `npx expo start --web` langsung, hentikan dulu lalu jalankan ulang lewat `npm run web:dev`.

---

## 7. Cara Menghentikan Server

1. **Hentikan Expo Web (Metro):** klik terminal Expo lalu tekan `Ctrl + C` (konfirmasi `Y` jika PowerShell menanyakan *"Terminate batch job?"*).
2. **Hentikan Backend Express:** klik terminal server lalu tekan `Ctrl + C`. Server akan menjalankan penutupan halus (*graceful shutdown*) dan menutup koneksi pool MySQL otomatis.
3. **Hentikan MySQL Dev Docker (opsional, data tetap tersimpan di volume):**
   ```powershell
   cd "LANJUT - App"
   docker compose --env-file .env.dev.local -f docker-compose.dev.yml down
   ```

---

## 8. Troubleshooting Umum

| Gejala | Penyebab Umum | Solusi |
|---|---|---|
| **`[web-dev] DIHENTIKAN: Host API "..." bukan host lokal` atau protokol `https:`** | `EXPO_PUBLIC_API_URL` di sesi PowerShell atau `.env.development.local` mengarah ke alamat non-lokal / HTTPS. | Ubah menjadi `http://localhost:4000/api/v1` dan hapus variabel sesi lama (`Remove-Item Env:EXPO_PUBLIC_API_URL`). |
| **`[web-dev] DIHENTIKAN: Path EXPO_PUBLIC_API_URL adalah "/", padahal Express memakai prefix "/api/v1"`** | Lupa menambahkan `/api/v1` di belakang port `4000`. | Gunakan `http://localhost:4000/api/v1`. |
| **`Status API: Backend lokal belum berjalan (ECONNREFUSED)`** | Server Express belum dinyalakan di port `4000`. | Jalankan `cd server && npm start` di terminal terpisah. |
| **`GET /health -> 503` saat backend aktif** | Express menyala, tetapi MySQL dev lokal belum berjalan atau `DB_PORT` di `server/.env` belum cocok dengan kontainer MySQL. | Nyalakan kontainer MySQL dev (`docker compose --env-file .env.dev.local -f docker-compose.dev.yml up -d`) dan pastikan `DB_PORT` di `server/.env` sama dengan `DEV_DB_PORT` di `.env.dev.local`. |
| **Galat CORS di Console Chrome** | Expo Web berjalan di port selain `8081` (mis. `8082`) yang belum terdaftar di `CORS_ORIGINS` / `ASAL_DIIZINKAN` pada `server/.env`. | Pastikan port `8081` kosong (tutup proses Expo lama), atau tambahkan origin lokal tersebut ke `server/.env` lalu mulai ulang server. |
| **Saklar `EXPO_PUBLIC_*` yang diubah tidak berefek di browser** | Browser atau Metro masih memakai cache bundel lama. | Jalankan ulang `npm run web:dev` (otomatis `--clear`) lalu tekan `Ctrl + Shift + R` (hard reload) di Chrome. |
| **Halaman Jalur Saya / Jelajah tampil kosong saat sudah login** | Konten `jalur_minat` & `kartu_discover` masih berstatus `draf` (belum disetujui T13/K39) atau `JALUR_TUJUAN_AKTIF` / `DISCOVER_AKTIF` di `server/.env` masih `0`. | Ini perilaku normal yang disengaja agar draf tidak bocor. Untuk melihat tampilan contoh khusus di `lanjut_dev` lokal, lihat [lingkungan-dev.md](lingkungan-dev.md) Bagian 6–8 (`benih-persetujuan-dummy`, data jelas bertanda `[DUMMY]`). |

---

## 9. Perbedaan Development dan Production

| Aspek | Development Web Lokal | Production |
|---|---|---|
| **Perintah** | `npm run web` / `npm run web:dev` (`scripts/web-dev.js` → `expo start --web --clear`) | `npm run build:web` (`npx expo export --platform web`) via Docker / deployment setelah persetujuan eksplisit |
| **`NODE_ENV`** | `development` (dipaksa oleh `scripts/web-dev.js`) | `production` |
| **URL API** | Wajib `http://localhost:4000/api/v1` (atau `http://127.0.0.1:4000/api/v1`) | Wajib `https://.../api/v1` dari lingkungan deployment |
| **Basis data** | MySQL lokal `lanjut_dev` (terpisah dari `lanjut_test`); `server/src/config/env.js` menolak host non-lokal & nama `lanjut_db*` di luar produksi | Basis data produksi terisolasi (tidak pernah disentuh dari mesin dev) |
| **Bind alamat backend** | Hanya `127.0.0.1` (`jaringan-lokal.js`) | Semua antarmuka di dalam kontainer belakang reverse proxy |
| **CORS** | Origin lokal (`http://localhost:8081`, `http://localhost:5500`) | Hanya domain resmi `https://` |
| **Data & AI** | Akun & data dummy (`@contoh.test`), `ai_aktif=0` | Data pengguna nyata sesudah gerbang rilis & tinjauan hukum lulus; `ai_aktif=0` untuk pilot |

---

## 10. Peringatan Keamanan Development

> [!CAUTION]
> **JANGAN PERNAH mengarahkan Expo Web development ke API atau basis data produksi.**
> 1. Jangan mengisi URL `https://` produksi ke `.env.development.local` atau ke variabel sesi PowerShell saat menjalankan `npm run web` / `npm run web:dev`.
> 2. Jangan menyalin sandi, kunci API, token, atau kredensial produksi dari `.env` ke `.env.development.local`, `.env.example`, kode sumber, chat, atau dokumentasi.
> 3. Jangan menggunakan data siswa asli untuk demonstrasi atau pengujian lokal — selalu gunakan akun dummy (`@contoh.test`) dan pastikan `ai_aktif=0`.
> 4. Jika Anda tidak sengaja menjalankan `npx expo start --web` secara langsung tanpa `npm run web:dev`, pastikan `.env.development.local` tersedia dan periksa tab Network Chrome untuk memastikan tidak ada permintaan ke domain produksi.

---

## 11. Antarmuka Responsif Web (Mobile, Tablet, Desktop)

Seluruh antarmuka Web tetap berjalan di codebase `LANJUT - App/` tanpa codebase kedua, menggunakan token ukuran & breakpoint terpusat pada `lib/responsifV2.ts` dan hook `hooks/useResponsifV2.ts` (`useWindowDimensions()`).

### Breakpoint & Perilaku Shell (`AppShellV2`)

| Mode Layar | Lebar Viewport | Navigasi Utama | Lebar Sidebar | Perilaku Tata Letak |
|---|---|---|---|---|
| **Mobile** | `< 768 px` | `<Header>` atas + `<TabBarV2>` bawah | Tidak tampil | Layout mobile v2 dipertahankan; `DialogV2` membuka modal layar penuh. |
| **Tablet** | `768–1023 px` | `SidebarV2` kiri | `88 px` (rail kompak bawaan, dapat diperluas ke `256 px`) | `TabBarV2` dan `<Header>` mobile disembunyikan; konten menyesuaikan lebar tersisa secara proporsional. |
| **Desktop** | `>= 1024 px` | `SidebarV2` kiri | `256 px` (diperluas bawaan, dapat diciutkan ke `88 px`) | Navigasi riwayat browser (`router.push`), grid kartu 2–3 kolom (`GridResponsifV2`), kartu dialog `540–580 px` (`DialogV2`, mendukung `Escape`). |

Aturan pengembangan UI v2 di Web:
- **Jangan menulis breakpoint atau ukuran layar lepas di komponen halaman** — gunakan `useResponsifV2()` dan konstanta di `lib/responsifV2.ts` (`BREAKPOINT_V2`, `LEBAR_SIDEBAR_V2`, `LEBAR_KONTEN_V2`, `LEBAR_KARTU_AUTH_V2`, `LEBAR_PENGANTAR_DESKTOP_V2`).
- **Jaga `0` warna HEX langsung di komponen** — pakai token `warna` dari `TemaV2Provider` / `theme/v2` agar Light Mode dan Dark Mode tetap seimbang dan lulus audit kontras.
- **Hormati saklar fitur & gerbang rilis** — `SidebarV2` hanya merender route yang diizinkan oleh `SAKLAR` (`EXPO_PUBLIC_ALAT_BELAJAR` tetap `0`).
- **Interaksi Web** — gunakan `Sentuh` (`components/v2/Sentuh.tsx`) untuk hover state terarah, fokus keyboard (`focus-visible`), `cursor: pointer`, serta `DialogV2` untuk modal agar tombol `Escape` dan fokus tetap konsisten.
- **Halaman 404 & Deep Link Web** — rute tak dikenal maupun rute berfitur nonaktif (`DISCOVER=0`, `PORTOFOLIO=0`) dilayani oleh `app/+not-found.tsx` dalam Bahasa Indonesia (Light & Dark Mode) dengan tombol pemulihan ke beranda/Masuk; `app/(auth)/_layout.tsx` mengenali deep-link `/daftar` dan tanda sesi tab `sessionStorage` agar muat ulang/pengalihan auth tidak kembali ke pengantar.
- **Efisiensi Jaringan Web** — `apiFetch` memakai batas waktu `20 detik` (`AbortController`), `QueryProvider` tidak mengulang kegagalan klien `4xx`, dan hook katalog statis (`useProdi`, `useMapel`, `useTahapanLinimasa`, `useButirDaftarPeriksa`) memakai `staleTime` `5 menit`.

### Pengujian Multi-Viewport yang Disarankan (Chrome DevTools)

Saat mengubah komponen v2 atau tata letak, periksa tampilan Web minimal pada 5 viewport berikut di **Light Mode** dan **Dark Mode** (aktifkan saklar sesi dev terlebih dahulu sesuai Bagian 4):
1. **Mobile:** `360×800`
2. **Tablet:** `768×1024`
3. **Desktop kecil:** `1024×768`
4. **Desktop standar:** `1280×800`
5. **Desktop lebar:** `1440×900`

Pastikan di setiap viewport: tidak ada *horizontal overflow*, active state sidebar sesuai halaman (termasuk setelah reload di nested route seperti `/portofolio-tulis`), tombol Back/Forward browser berfungsi, navigasi `Tab` + `Escape` berjalan, dan tab Console bersih dari error maupun JavaScript exception.
