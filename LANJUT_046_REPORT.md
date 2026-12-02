# Laporan LANJUT_046 — Validasi Fungsional Web & Penyempurnaan UX

> **Proyek:** `LANJUT - App` (Expo SDK 57 / Expo Router + Express 4 + MySQL 8, branch `lanjut-v2-dev`)  
> **Lingkungan Pengujian:** Windows, Docker MySQL 8.0 (`127.0.0.1:3309`), Express lokal (`http://127.0.0.1:4000/api/v1`), Expo Metro Web (`http://localhost:8081`), Google Chrome headless (CDP)

---

## A. Executive Summary

Task **LANJUT_046** menyelesaikan aktivasi serta validasi fungsional end-to-end versi Web terhadap **backend Express nyata dan basis data MySQL development lokal** (tanpa API tiruan/stub pada pembuktian akhir), diikuti perbaikan UX Web hasil temuan pengujian langsung.

Hasil utama yang dicapai:
- **Backend & Basis Data Aktif:** Kontainer MySQL lokal (`lanjut-dev-mysql-dev-1` pada `127.0.0.1:3309`) aktif dengan `lanjut_dev` dan `lanjut_test` (masing-masing 35 tabel, 33 migrasi diterapkan). Express berjalan pada `127.0.0.1:4000` dengan prefix `/api/v1` dan CORS aktif untuk `http://localhost:8081`.
- **Autentikasi & Keamanan Sesi Terverifikasi:** Registrasi penuh, validasi masukan kosong/sandi salah/akun belum terdaftar, penyimpanan sesi (`Tetap masuk di HP ini` aktif vs nonaktif), pemulihan token `401` kedaluwarsa, penanganan server mati (`JARINGAN`), `Keluar`, perlindungan rute terlindungi, hingga penghapusan akun permanen (`/hapus-akun`) berhasil diverifikasi di Chrome terhadap MySQL nyata.
- **Fitur Siswa Aktif Berfungsi & Persisten:** `Arah Saya`, `Jejak Waktu`, `Langkah Saya`, `Jalur Tujuan`, dan `Akun & Privasi` terverifikasi memuat, mengubah data ke MySQL, mempertahankan perubahan sesudah muat ulang penuh browser (`F5`/reload), serta mendukung ekspor data JSON (`Berkas disiapkan.`). Fitur yang memang dinonaktifkan oleh saklar/kebijakan (`ALAT_BELAJAR=0`, `PORTOFOLIO=0`, `DISCOVER=0`, `ai_aktif=0`, `SMTP=false`, `GOOGLE=false`) tetap terjaga mati.
- **4 Perbaikan UX & Reliabilitas Web Diimplementasikan:**
  1. Halaman `404` khusus Bahasa Indonesia dua mode Light/Dark (`app/+not-found.tsx` + `TEKS_TIDAK_DITEMUKAN_V2` di `lib/responsifV2.ts`).
  2. Penghilangan jebakan ulang layar pengantar (`PengantarV2`) saat deep-link langsung `/daftar` maupun sesudah login/logout di sesi tab Web (`app/(auth)/_layout.tsx` menggunakan `window.sessionStorage` + pencocokan pathname).
  3. Batas waktu request `20 detik` (`AbortController` di `api/client.ts`), penghentian pengulangan otomatis galat klien `4xx` (`providers/QueryProvider.tsx`), serta `staleTime` `5 menit` untuk empat hook katalog statis (`useProdi`, `useMapel`, `useTahapanLinimasa`, `useButirDaftarPeriksa`).
  4. Pengiriman formulir dengan tombol `Enter` (`kunciKirim="done"`, `onKirim={kirim}`) pada kolom terakhir `FormTujuanV2` (`components/screens/v2/JalurSayaV2.tsx`).
- **Kebersihan Kualitas Akhir:** `tsc --noEmit` keluar `0`, **251/251** tes unit & regresi UI/Web lulus, **132/136** tes integrasi server + onboarding pada `lanjut_test` lulus (**0 gagal**, 4 dilewati khusus karena `LEWATI_TES_LUAR_REPO=1`), E2E Chrome mencatat **0 console error**, **0 JS exception**, **0 panggilan ke domain produksi**, dan **0** sisa pengguna uji (`uji_w046_%`) di `lanjut_dev`.

---

## B. Kondisi Awal

Saat audit awal (Fase 0):
- Kontainer Docker MySQL development `lanjut-dev-mysql-dev-1` (`mysql:8.0`, binding `127.0.0.1:3309->3306`) berada dalam status `Exited (255)` sehingga belum melayani koneksi.
- `server/.env` sudah terkonfigurasi ke pengembangan lokal (`NODE_ENV=development`, `PORT=4000`, `DB_HOST=127.0.0.1`, `DB_PORT=3309`, `DB_NAME=lanjut_dev`, `CORS_ORIGINS` mencakup `http://localhost:8081`, `PORTOFOLIO_AKTIF=false`, `JALUR_TUJUAN_AKTIF=true`, `DISCOVER_AKTIF=false`, `SMTP=false`, `GOOGLE=false`), sedangkan `.env.development.local` mengarah ke `http://localhost:4000/api/v1` dengan saklar siswa utama mati bawaan kecuali di-override untuk sesi uji v2 Web.
- Belum ada berkas `app/+not-found.tsx` sehingga rute tak dikenal atau rute fitur nonaktif di Metro (`DISCOVER=0`, `PORTOFOLIO=0`) jatuh ke layar bawaan Expo Web berbahasa Inggris (*Unmatched Route / Sitemap*).
- Navigasi Web pada `AuthGroupLayoutV2` masih menampilkan `PengantarV2` kembali ketika pengguna menekan muat ulang penuh atau mengunjungi `/daftar` maupun rute terlindungi setelah keluar akun pada sesi tab yang baru me-reload memori `AuthProvider`.
- `apiFetch` belum memasang `AbortController` timeout, `QueryProvider` masih me-retry galat `4xx`, dan 4 hook katalog statis memakai `staleTime: 0` bawaan.

---

## C. Backend & Database

| Komponen | Konfigurasi & Bukti Verifikasi | Status |
|---|---|---|
| **Kontainer MySQL Dev** | `docker start lanjut-dev-mysql-dev-1` (`mysql:8.0`, port `127.0.0.1:3309->3306`) | Aktif & sehat |
| **Basis Data `lanjut_dev`** | `35` tabel, `33` migrasi `_migrasi` (terakhir `033_discover.sql`), data rujukan aktif (`mapel: 10`, `prodi: 19`, `tahapan_linimasa: 6`, `kategori_checklist: 4`, `jalur_minat: 3` status `draf`, `kartu_discover: 6` status `draf`, `ai_aktif: '0'`, `event_sekolah_aktif: '0'`) | Terverifikasi |
| **Basis Data `lanjut_test`** | `35` tabel, `33` migrasi `_migrasi`, terisolasi khusus untuk suite tes integrasi backend (`DB_NAME=lanjut_test`) | Terverifikasi |
| **Server Express Lokal** | `http://127.0.0.1:4000`, `NODE_ENV=development`, prefix `/api/v1`, binding lokal | Aktif & sehat |
| **Health Check** | `GET /health` → `200 {"ok":true}`, `GET /api/v1/health` → `200 {"ok":true}`, `GET /api/v1/sehat` → `200` | Lulus |
| **CORS Preflight Web** | `OPTIONS` dengan `Origin: http://localhost:8081` menghasilkan `204` dan header `Access-Control-Allow-Origin: http://localhost:8081` | Lulus |
| **Kebersihan Produksi** | `0` permintaan ke API/domain produksi selama seluruh sesi | Lulus |

---

## D. Authentication

Seluruh alur diuji di Google Chrome terhadap Express + MySQL `lanjut_dev` nyata (saklar sesi Web v2 menyala: `EXPO_PUBLIC_ALUR_MASUK_V2=1`, `EXPO_PUBLIC_NAVIGASI_V2=1`, `EXPO_PUBLIC_MODE_GELAP=1`, `EXPO_PUBLIC_JALUR_TUJUAN=1`, `EXPO_PUBLIC_KELOLA_DATA_AKUN=1`; saklar terlarang tetap `0`):

| Skenario Auth | Hasil Observasi di Browser & DB | Status |
|---|---|---|
| **Registrasi (`/daftar`)** | 8 langkah registrasi (termasuk penolakan masukan tidak valid, penutupan `ModalKebijakanV2` dengan `Escape`, opsi prodi) mengirim `POST /api/v1/auth/daftar` → `201`, menyimpan pengguna & persetujuan kebijakan v1 ke MySQL, masuk ke `/arah-saya`. | **PASS** |
| **Login Valid & Sesi Persist** | Dengan `Tetap masuk di HP ini` aktif (`localStorage`: `auth_pengguna`, `auth_token`), `reload` penuh pada `/arah-saya` memulihkan sesi secara mulus. | **PASS** |
| **Login `Tetap masuk = OFF`** | Sesuai kontrak keamanan `LANJUT_030` (`lib/sesiAman.ts`), token hanya disimpan di memori (`localStorage.getItem('auth_token') === null`); saat halaman di-`reload`, sesi terlepas bersih kembali ke form `/masuk`. | **PASS** |
| **Validasi Login Gagal** | Form kosong (`Isi nama pengguna dan kata sandi dulu.`), kata sandi salah (`Nama pengguna atau kata sandi belum cocok.`), dan pengguna tak terdaftar ditangani seragam tanpa kebocoran informasi. | **PASS** |
| **Token `401` Kedaluwarsa** | Menyuntikkan token invalid pada `localStorage` lalu membuka `/arah-saya` memicu pengalihan ke `/masuk`, menghapus token dari `localStorage` (`null`), dan menampilkan `"Sesi kamu sudah berakhir. Masuk lagi untuk melanjutkan."`. | **PASS** |
| **Backend Mati (`Offline`)** | Saat proses Express dimatikan (`SIGKILL`) di tengah sesi, upaya login menampilkan pesan terarah `"Tidak bisa menghubungi server. Periksa koneksimu."` (bebas crash/freeze) dan kembali berhasil masuk begitu Express dinyalakan ulang. | **PASS** |
| **Logout (`Keluar`)** | Menekan `Keluar` di `/akun` memanggil `POST /api/v1/auth/keluar` (`200`), mencabut sesi di DB, dan mengosongkan `auth_token`. | **PASS** |
| **Protected Route Guard** | Mengakses `/arah-saya` setelah `Keluar` langsung diarahkan ke formulir `/masuk` (`Lanjutkan dengan akun yang sudah kamu buat.`) tanpa mengulang layar onboarding. | **PASS** |
| **Login Kode Email & Google** | Tidak diaktifkan pada lingkungan lokal (`SMTP=false`, `GOOGLE=false`). | **NOT APPLICABLE (Config Off)** |

---

## E. Feature Testing

| Fitur / Rute | Kondisi Saklar | Hasil Pengujian Nyata (Chrome + Express + MySQL) | Persistensi Reload | Status |
|---|---|---|---|---|
| **Arah Saya** (`/arah-saya`) | Aktif (`NAVIGASI_V2=1`) | Memuat profil pengguna terdaftar (`Halo, ...`), kartu `Arahku` (`Pilih arahmu`), kartu `Langkah berikutnya` (`Siapkan KTP` yang dinamis berubah menjadi `Cari tahu lebih lanjut soal Informatika` setelah KTP selesai & prodi ditambahkan), serta navigasi cepat. | Mempertahankan sesi & pembaruan status progres dari DB saat `reload`. | **PASS** |
| **Jejak Waktu** (`/jejak-waktu`) | Aktif (`NAVIGASI_V2=1`) | Menampilkan daftar linimasa tahun 2027 secara jujur (keadaan kosong terarah untuk tahap mendatang + 3 tahap pada kelompok `Sudah lewat`), tanpa duplikasi data. | Tetap konsisten pada `/jejak-waktu` sesudah `reload`. | **PASS** |
| **Langkah Saya** (`/langkah-saya`) | Aktif (`NAVIGASI_V2=1`) | Filter `Kelas 12` + jalur seleksi `SNBT`, penyelesaian centang `Siapkan KTP` (`PUT /api/v1/kemajuan/ktp` → `200`), serta penambahan langkah riset prodi `"Informatika"` (`POST /api/v1/butir-pribadi` → `201`). | Status tercentang KTP (`aria-checked="true"`) dan butir `"Informatika"` tetap termuat dari MySQL sesudah `reload`. | **PASS** |
| **Jalur Tujuan** (`/jalur-tujuan`) | Aktif (`JALUR_TUJUAN=1`, `NAVIGASI_V2=1`) | Pembuatan tujuan `"Lulus UTBK Informatika 2027"` dengan target `"2027-06-30"` via tombol `Enter` (`POST /api/v1/tujuan` → `201`), penyuntingan versi baru `" v2"` (`POST /api/v1/tujuan/.../versi` → `201`), dan pembukaan `"Lihat perubahan"` (`GET /api/v1/tujuan/.../riwayat` → `200`, tampil `"Versi ke-1"`). Pilihan jalur menampilkan keadaan jujur `Pilihan jalur sedang disiapkan` karena 3 baris `jalur_minat` masih berstatus `draf`. | Tujuan v2 & riwayat versi tetap termuat penuh dari MySQL sesudah `reload`. | **PASS** |
| **Akun & Privasi** (`/akun`, `/hapus-akun`) | Aktif (`KELOLA_DATA_AKUN=1`, `NAVIGASI_V2=1`, `MODE_GELAP=1`) | Pengubahan tema `Gelap` ↔ `Terang` persisten setelah `reload` (`rgb(255, 255, 255)` vs `rgb(12, 27, 51)`), unduh salinan data (`GET /api/v1/pengguna/saya/ekspor` → `200`, pesan `"Berkas disiapkan."`), serta penghapusan akun uji permanen via `/hapus-akun` (`"Akunmu sudah dihapus."`, terverifikasi `0` sisa akun uji di `lanjut_dev`). | Tema dan status penghapusan akun terverifikasi bertahan setelah `reload`. | **PASS** |
| **Jelajah** (`/discover`) | Nonaktif (`DISCOVER=0`) | Tidak muncul di navigasi (`SidebarV2`/`TabBarV2`), bundel rute diblokir oleh `metro.config.js`, dan akses URL langsung dilayani oleh halaman `404` kustom Bahasa Indonesia tanpa panggilan API tak diinginkan. | N/A | **DISABLED BY FLAG** |
| **Portofolio / Rekam Jejak** (`/portofolio`) | Nonaktif (`PORTOFOLIO=0`) | Tidak muncul di navigasi dan bundel rute diblokir; tetap terkunci off hingga tinjauan hukum K29/K30 selesai. | N/A | **DISABLED BY FLAG** |
| **Alat Belajar v1** (`/arsip`, `/ngobrol`, dll.) | Nonaktif (`ALAT_BELAJAR=0`) | Tidak ada tautan di `SidebarV2`/`TabBarV2`; akses langsung `/arsip` diarahkan ulang oleh `AppShellV2` ke `/arah-saya`. *(Catatan keterbatasan pemasangan `Slot` sebelum redirect dijelaskan pada Bagian K).* | N/A | **DISABLED BY FLAG** |

---

## F. Web Navigation

- **Deep Link Langsung:**
  - Mengakses `/daftar` langsung saat belum login kini langsung membuka formulir registrasi `Langkah 1 dari 8` (bukan terhalang `PengantarV2`).
  - Mengakses `/arah-saya` setelah `Keluar` langsung membuka halaman `/masuk`.
- **Nested Route & Browser Reload:**
  - `reload` pada `/arah-saya`, `/jejak-waktu`, `/langkah-saya`, `/jalur-tujuan`, dan `/akun` tetap mempertahankan lokasi rute, status `aria-current="page"` di `SidebarV2`, mode tema aktif, dan data dari server.
  - Rute anak tak dikenal `/arah-saya/bukan-halaman` langsung ditangani bersih oleh `+not-found.tsx`.
- **Browser History (Back / Forward):**
  - Navigasi `history.back()` dari `/jalur-tujuan` kembali tepat ke `/langkah-saya` beserta rendering kontennya, dan `history.forward()` maju kembali ke `/jalur-tujuan`.
- **Halaman 404 (`app/+not-found.tsx`):**
  - Memverifikasi `/halaman-tidak-ada-uji-046`, `/discover`, dan `/arah-saya/bukan-halaman` pada **Light Mode (`#FFFFFF`)**, **Dark Mode (`#0C1B33`)**, serta **Mobile (`360×800`)**: tidak ada teks teknis bahasa Inggris, `0` horizontal overflow (`scrollWidth === innerWidth`), tombol pemulihan `Ke halaman Masuk` (saat keluar) dan `Kembali ke beranda` (saat masuk) berfungsi normal. Tangkapan layar visual `404-desktop-light.png` dan `404-desktop-dark.png` telah diperiksa langsung.
- **Responsif Multi-Viewport:**
  - Diuji ulang pasca-perbaikan pada Desktop (`1280×800`), Tablet (`768×1024`), dan Mobile (`360×800`) dengan hasil **`overflow: false`** (`scrollWidth === innerWidth`) di seluruh pemeriksaan.

---

## G. UX Refinement

| # | Temuan Sebelum Perbaikan | Perbaikan yang Diterapkan | Validasi Pasca-Perbaikan |
|---|---|---|---|
| **1** | Rute tak dikenal & fitur nonaktif menampilkan layar bawaan Expo *"Unmatched Route / Sitemap"* berbahasa Inggris. | Menambahkan `LANJUT - App/app/+not-found.tsx` (`HalamanTidakDitemukan`) dan `TEKS_TIDAK_DITEMUKAN_V2` di `LANJUT - App/lib/responsifV2.ts` dengan token warna v2 (`Light` & `Dark`), maskot LANJUT, copy Bahasa Indonesia tenang, serta tombol pemulihan dinamis sesuai status sesi. | Lulus uji unit `web-fungsional-046.test.js` dan E2E visual Light/Dark/Mobile `404`. |
| **2** | Deep-link ke `/daftar`, refresh halaman auth, atau pengalihan ke `/masuk` sesudah `Keluar` masih dapat memunculkan ulang layar pengantar penuh (`PengantarV2`) saat state `AuthProvider` baru memulihkan tab Web. | Memperbarui `AuthGroupLayoutV2` pada `LANJUT - App/app/(auth)/_layout.tsx` agar merekam tanda sesi tab ringan (`sessionStorage` kunci `lanjut_pengantar_dilihat`) saat pengantar dilewati atau akun masuk, serta langsung melewati pengantar pada rute `/daftar` (baik via `usePathname()` maupun `window.location.pathname`). | Lulus E2E: `/daftar` langsung membuka `Langkah 1 dari 8`; `/arah-saya` sesudah `Keluar` langsung membuka form `/masuk`. |
| **3** | `apiFetch` tidak memiliki timeout jaringan (bisa menunggu tanpa batas saat koneksi menggantung), `QueryProvider` mengulang request gagal `4xx`, dan 4 hook katalog statis terus menembak `GET` pada perpindahan layar. | Menambahkan `AbortController` (`20_000 ms`) di `LANJUT - App/api/client.ts` yang memetakan `AbortError` → `ApiError(..., 'JARINGAN')`; menambahkan filter `retry` di `LANJUT - App/providers/QueryProvider.tsx` agar galat klien `4xx` tidak di-retry; menambahkan `staleTime: 5 * 60 * 1000` di `useProdi`, `useMapel`, `useTahapanLinimasa`, dan `useButirDaftarPeriksa`. | Lulus uji AST/unit `046` & teramati di jaringan Chrome: perpindahan `Arah -> Jejak -> Langkah -> Jalur` hanya memicu `1x GET /konten/prodi` saat belum pernah dimuat, tanpa pengulangan `tahapan-linimasa`/`daftar-periksa`/`mapel`. |
| **4** | Pada `FormTujuanV2`, pengisian kolom tunggal terakhir (`Target waktu (opsional)`) belum mengirimkan formulir ketika menekan tombol `Enter`. | Menambahkan `kunciKirim="done"` dan `onKirim={kirim}` pada isian `labelTarget` di `LANJUT - App/components/screens/v2/JalurSayaV2.tsx`. | Lulus E2E Chrome: menekan `Enter` pada isian target langsung menyimpan tujuan (`enterSubmittedTujuan: true`). |

---

## H. API & Security

- **Request Efficiency:** `refetchOnWindowFocus: false`, retry hanya sekali untuk galat `5xx`/jaringan (tidak pernah me-retry `400/401/403/404`), dan `staleTime` `5 menit` untuk katalog prodi/mapel/linimasa/daftar-periksa mencegah request berulang saat berpindah tab sidebar/mobile di browser.
- **Data Consistency:** Pembentukan langkah riset prodi, perubahan KTP, penulisan & penyuntingan berversi Tujuan, riwayat versi, ekspor data, serta pembaruan kartu `Langkah berikutnya` pada `Arah Saya` seluruhnya konsisten antara UI Web dan basis data MySQL `lanjut_dev` setelah `reload`.
- **Audit Keamanan Sesi Web (`localStorage` vs `HttpOnly` Cookie):**
  - Saat `Tetap masuk di HP ini` aktif, Web menyimpan `auth_token` di `window.localStorage` melalui `api/penyimpananAman.web.ts` (sementara Native menggunakan `expo-secure-store`). Ketika fitur ini dimatikan, `auth_token` tidak ditulis ke `localStorage` sama sekali (`null`) sesuai kontrak `lib/sesiAman.ts`.
  - **Risiko:** Penyimpanan bearer token di `localStorage` rentan terhadap serangan XSS apabila ada injeksi skrip di masa mendatang; `HttpOnly` + `SameSite` cookie belum dipakai demi mempertahankan kompatibilitas APK 1.0.0 yang ada (dan secara eksplisit berada di luar cakupan perubahan LANJUT_046). Rekomendasi mitigasi jangka menengah dicatat di Bagian M.
- **Zero Production Traffic & Kebersihan Error:** Seluruh permintaan jaringan Chrome E2E terpantau hanya berasal dari `http://localhost:8081` dan `http://localhost:4000`, dengan **0 console error**, **0 JS exception**, dan **0 server stderr error**. Token/kata sandi tidak pernah dicetak di UI maupun log.

---

## I. File yang Diubah

Perubahan kode dan dokumentasi yang dibuat pada **LANJUT_046** di dalam `LANJUT - App/` (di atas workspace v2/Web sebelumnya dari 043–045):
1. [app/+not-found.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/+not-found.tsx) — layar `404` kustom Bahasa Indonesia (Light & Dark Mode) dengan tombol pemulihan aman.
2. [lib/responsifV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/responsifV2.ts) — penambahan konstanta teks `TEKS_TIDAK_DITEMUKAN_V2`.
3. [app/(auth)/_layout.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/(auth)/_layout.tsx) — pembaruan `AuthGroupLayoutV2` (`sessionStorage` + deep-link `/daftar`).
4. [api/client.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/api/client.ts) — timeout `AbortController` `20_000 ms` pada `apiFetch`.
5. [providers/QueryProvider.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/providers/QueryProvider.tsx) — penghentian retry untuk `ApiError` status `4xx`.
6. [hooks/useProdi.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useProdi.ts), [hooks/useMapel.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useMapel.ts), [hooks/useTahapanLinimasa.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useTahapanLinimasa.ts), [hooks/useButirDaftarPeriksa.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useButirDaftarPeriksa.ts) — `staleTime: 5 * 60 * 1000` untuk katalog statis.
7. [components/screens/v2/JalurSayaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/JalurSayaV2.tsx) — dukungan submit `Enter` (`kunciKirim="done"`, `onKirim={kirim}`) pada `FormTujuanV2`.
8. [server/tests/web-fungsional-046.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/web-fungsional-046.test.js) — suite uji unit & kepatuhan token untuk LANJUT_046 (7 skenario).
9. [docs/WEB-DEVELOPMENT.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/WEB-DEVELOPMENT.md) — dokumentasi ringkas 404, deep-link, dan efisiensi jaringan Web pada Bagian 11.
10. [LANJUT_046_REPORT.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/LANJUT_046_REPORT.md) — laporan akhir ini.

*(Catatan: `server/.env`, `.env.development.local`, skema DB, kontrak API, v1 screens, `docs/persetujuan-teks-rilis.json`, dan `LANJUT - Web` tidak diubah).*

---

## J. Hasil Pengujian

Seluruh pengujian di bawah ini dijalankan ulang dan diamati **setelah seluruh suntingan kode aplikasi & tes selesai** (`tsc`, suite unit/regresi, integrasi server, dan audit tester juga berjalan sesudah pembaruan `docs/WEB-DEVELOPMENT.md`):

1. **Verifikasi End-to-End Chrome + Express + MySQL `lanjut_dev` (`scratch/e2e-verify-046.mjs`):**
   - **Keluar `0`**, 11 tahapan lulus (`1`–`5`, `5b`, `6`–`10`), akun uji sementara (`uji_w046_3hviy`) dibuat & dihapus permanen melalui `/hapus-akun`.
   - `consoleErrorCount: 0`, `exceptionCount: 0`, `serverErrCount: 0`, `webStderrCount: 0`, origin jaringan hanya `["http://localhost:8081", "http://localhost:4000"]`.
2. **TypeScript Check (`.\node_modules\.bin\tsc.cmd --noEmit`):**
   - **Keluar `0` (`0` galat tipe).**
3. **Suite Unit & Regresi UI/Web (`LEWATI_TES_LUAR_REPO=1` pada 17 berkas tes):**
   - `web-fungsional-046`, `responsif-web-045`, `alur-masuk-v2`, `navigasi-v2`, `mode-gelap-v2`, `jalur-saya-v2`, `jelajah-v2`, `rekam-jejak-v2`, `akun-privasi-v2`, `jejak-waktu-langkah-saya-v2`, `jejak-waktu-langkah-saya-042`, `perbaikan-mode-gelap-039`, `alat-belajar-saklar-040`, `persetujuan-orang-tua-041`, `periksa-gerbang-rilis`, `apk-v2-app`, `layani-web`:
   - **251 lulus, 0 gagal, 0 dilewati** (72 suites).
4. **Suite Integrasi Backend DB `lanjut_test` & Onboarding (`NODE_ENV=test DB_NAME=lanjut_test LEWATI_TES_LUAR_REPO=1` pada 12 berkas tes):**
   - `auth`, `kemajuan`, `butir-pribadi`, `jalur-tujuan`, `hapus-akun-ekspor`, `pengguna`, `perbaikan-080b`, `smoke`, `jaringan-lokal`, `pagar-dev`, `kompatibel-apk-lama`, `onboarding`:
   - **132 lulus, 0 gagal, 4 dilewati** (`onboarding.test.js`: 3 kasus dilewati karena berkas induk `MVP-PWA/onboarding.html` & `docs/salinan-teks-lanjut.md` berada di luar repo; `perbaikan-080b.test.js`: 1 kasus dilewati karena `docs/salinan-teks-lanjut.md` & `docs/lembar-review-draf-teks.md` berada di luar repo).
5. **Audit Kesiapan Tester (`node server/tools/audit-siap-tester.js --tanpa-db`):**
   - **Keluar `0`:** `kontras.ringkas031bGagal: 0`, `pasanganKomponenGagal: []`, `ruteV1DalamShellGelap.gagal: 0`, `alatBelajar.semuaAlatDialihkanSaatMati: true`, `pengecualianTetapTerbuka: true`, `kesegaranJadwal.segar: true`.
6. **Baseline Gerbang Rilis (`npm run periksa-gerbang-rilis`):**
   - Keluar `1` sebagaimana dijangkakan pra-rilis (`BELUM BOLEH BUILD. Ada 22 hal yang harus dibereskan` — 19 isian kebijakan & 3 persetujuan teks draf di `docs/persetujuan-teks-rilis.json`, tidak boleh dimodifikasi tanpa persetujuan manusia).
7. **Pembersihan Basis Data:**
   - Query `SELECT id, nama_pengguna FROM pengguna WHERE nama_pengguna LIKE 'uji_w046_%'` pada `lanjut_dev` mengembalikan `[]`.

---

## K. Kendala & Keterbatasan

1. **Fitur Sengaja Nonaktif di Lingkungan Saat Ini:** `EXPO_PUBLIC_DISCOVER=0`, `EXPO_PUBLIC_PORTOFOLIO=0`, `EXPO_PUBLIC_ALAT_BELAJAR=0`, `ai_aktif=0`, `SMTP=false`, `GOOGLE=false`, serta 3 baris `jalur_minat` masih berstatus `draf` (sehingga UI `Jalur Saya` menampilkan keadaan kosong terarah untuk daftar jalur). Bagian tersebut divalidasi penutupannya tanpa memaksa pengaktifan di luar keputusan rilis.
2. **Permintaan `GET` Sesaat Sebelum Redirect `/arsip` (`ALAT_BELAJAR=0`):** Pada `AppShellV2`, `router.replace('/arah-saya')` berjalan sembari `<View style={s.tersembunyi}>{children}</View>` terpasang; karena `alat-belajar-saklar-040.test.js` dan batasan proyek mengunci struktur pengalihan ini beserta larangan menyentuh 17 rute/layar v1, akses langsung URL `/arsip` tetap dapat memicu permintaan baca latar sesaat sebelum dialihkan ke `/arah-saya`.
3. **Sesi `Tetap masuk = OFF` pada Reload Web:** Karena token tidak ditulis ke penyimpanan browser saat `Tetap masuk` dimatikan (`lib/sesiAman.ts` dikunci `alur-masuk-v2.test.js`), menekan `F5` di Web melepas sesi ke `/masuk` (perilaku yang diinginkan untuk perangkat bersama, namun perlu dipahami bila ekspektasi UX Web berbeda di masa depan).
4. **Berkas Referensi Induk di Luar Repo:** Empat kasus uji (`onboarding.test.js` 3 kasus, `perbaikan-080b.test.js` 1 kasus) memeriksa dokumen di luar root `LANJUT - App/` sehingga berjalan dengan `LEWATI_TES_LUAR_REPO=1`.

---

## L. Status Task

**DONE** — Seluruh kriteria penerimaan **LANJUT_046** (aktivasi backend & MySQL lokal, validasi autentikasi & fitur nyata di Chrome, perbaikan navigasi/404/deep-link/timeout/4xx retry/staleTime/keyboard, responsivitas 0 overflow, pengujian lengkap pasca-perubahan, dan kebersihan data uji) terpenuhi dengan transparan terhadap fitur yang sengaja dinonaktifkan oleh saklar kebijakan.

---

## M. Rekomendasi untuk LANJUT_047

1. **Keamanan Sesi Web (`HttpOnly` Cookie BFF / CSP):** Setelah masa kompatibilitas APK 1.0.0 aman ditingkatkan, pertimbangkan mekanisme sesi Web berbasis `HttpOnly; Secure; SameSite=Lax` cookie serta header *Content Security Policy* (CSP) ketat agar tidak bergantung pada `localStorage` untuk token di browser.
2. **Blokir Mount Konten Terlarang Sebelum Redirect (`/arsip`):** Jika batasan saklar `040` suatu saat diperbarui untuk skenario Web, pertimbangkan menunda pemuatan layar anak di `AppShellV2` ketika `ruteTerlarang === true` (sambil memperbarui kontrak tes `040`) agar pengalihan rute alat belajar memicu `0` request API v1 sama sekali.
3. **Verifikasi Ulang E2E Jalur Minat & Discover:** Ketika draf konten `jalur_minat` disetujui (bukan `draf`) serta saklar `DISCOVER` dan `PORTOFOLIO` siap dibuka oleh gerbang rilis hukum, jalankan skrip E2E Chrome serupa untuk memvalidasi render kartu pilihan jalur, unggah foto `Rekam Jejak`, dan fitur email OTP (`SMTP=true`).
