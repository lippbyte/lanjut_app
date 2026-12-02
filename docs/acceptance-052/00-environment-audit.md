# Tahap 0 — Audit Repository dan Lingkungan (`docs/acceptance-052/00-environment-audit.md`)

> **Tanggal Audit:** 2026-12-02  
> **Lingkup:** Branch aktif, integritas working tree Git, pemisahan perubahan antar-task, migrasi dan basis data MySQL (`lanjut_dev` vs `lanjut_test`), variabel lingkungan, feature flags, konfigurasi Docker/Nginx/Web, dan target API bundel klien.

---

## 1. Integritas Git & Pemisahan Perubahan

| Aspek | Kondisi Aktual | Keterangan / Pemisahan |
|---|---|---|
| **Branch aktif** | `lanjut-v2-dev` (HEAD `9477371`) | Lanjutan `LANJUT_042` (42 commit di depan `main` `c2f9a62`) |
| **Status working tree** | Berisi perubahan aktif uncommitted dari rangkaian task sebelumnya | Sengaja **tidak** di-reset/checkout (§3.1) |
| **Perubahan Task 044–051 yang ada** | `app/*`, `components/v2/*`, `components/screens/v2/*`, `theme/v2/*`, `hooks/*`, `lib/*`, `api/*`, `providers/*`, `scripts/*`, `serve.json`, `Dockerfile`, `server/config/nginx.conf.example`, `server/data-konten/jalur-minat.json`, `server/src/db/migrasi{,-turun}/034_langkah_tujuan_inklusif.sql`, `server/src/modul/{tujuan,butir-pribadi,data-pengguna}/*`, `server/src/util/respons.js`, `docs/{audit-047,fixes-048,navigation-049,pathways-050,refinement-051}/*`, `LANJUT_044..051_REPORT.md`, `server/tests/*` | Seluruh implementasi Task 048–051 masih berada di working tree sebelum *commit* rilis dibuat |
| **Perubahan Task 052** | `docs/acceptance-052/*`, `LANJUT_052_REPORT.md` (serta perbaikan bila ditemukan regresi tervalidasi) | Dipisahkan eksplisit dari perubahan Task 048–051 |
| **File sementara & terabaikan Git** | `.env`, `.env.dev.local`, `.env.development.local`, `dist/`, `node_modules/`, `.expo/` diabaikan oleh [`.gitignore`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/.gitignore); log & skrip probe E2E disimpan di direktori scratch di luar repositori | `server/.env` & `server/.env.cadangan-lokal` berada di disk lokal (untracked / gitignored di `server/`) dan **tidak** dipublikasikan nilainya |
| **Konflik / berkas mencurigakan** | `0` merge conflict | Terdapat asersi historis di suite sprint lama (`039`, `046` vs `fondasi-desain-v2`) yang gagal karena working tree belum di-*commit* |

---

## 2. Integritas Lingkungan, Secret, & Konfigurasi Server/Web

1. **Pelapisan Env Frontend ([`scripts/web-dev.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/scripts/web-dev.js) & [`app.config.ts`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app.config.ts)):**
   - **Dev lokal (`npm run web` / `web:dev`):** `scripts/web-dev.js` menyetel `EXPO_NO_DOTENV=1`, memaksa `NODE_ENV=development`, menghapus `EXPO_PUBLIC_API_URL_PROD`, memvalidasi `EXPO_PUBLIC_API_URL` harus `http://localhost|127.0.0.1:.../api/v1`, dan hanya membaca [` .env.development.local`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/.env.development.local) + variabel sesi shell. Di `.env.development.local`, seluruh flag non-MVP (`PORTOFOLIO`, `JALUR_TUJUAN`, `DISCOVER`, `MIKROFON_NGOBROL`, `ALUR_MASUK_V2`, `NAVIGASI_V2`, `MODE_GELAP`, `ALAT_BELAJAR`, `GALERI_KOMPONEN`) bernilai `0` dan API menunjuk `http://localhost:4000/api/v1`.
   - **Temuan Kesiapan Konfigurasi Root `.env` (Penting untuk Build Web Lokal):** Berkas root `.env` lokal menyimpan konfigurasi Docker/produksi sekolah (`NODE_ENV=production`, `CORS_ORIGINS=https://lanjut.smkn4bdg.sch.id`, `EXPO_PUBLIC_API_URL=https://lanjut.smkn4bdg.sch.id/api/v1`, `EXPO_PUBLIC_JALUR_TUJUAN=1`). Menjalankan `npx expo export --platform web` **secara langsung tanpa override env / `EXPO_NO_DOTENV=1`** akan menyerap `.env` tersebut! Bundel `dist/` aktif saat ini sudah diverifikasi tidak memuat URL produksi (`hasProdUrl: false`, `hasLocalhost4000: true`).
2. **Backend Env & Pagar Produksi ([`server/src/config/env.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/config/env.js) & [`pagar-tujuan.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/pagar-tujuan.js)):**
   - `server/.env` berjalan dengan `NODE_ENV=development`, `PORT=4000`, `DB_HOST=127.0.0.1`, `DB_PORT=3309`, `DB_NAME=lanjut_dev`, `JALUR_TUJUAN_AKTIF=1`, serta daftar `CORS_ORIGINS`/`ASAL_DIIZINKAN` lokal (`localhost`/`127.0.0.1` + LAN dev).
   - `server/.env` memiliki nilai `OPENROUTER_API_KEY` lokal (73 karakter, ter-redaksi) dan `DUMMY_KATA_SANDI`, namun `ai_aktif='0'` pada tabel `konfigurasi_levelin` mengunci seluruh fitur AI secara persisten di database.
   - `env.js` memblokir `DB_HOST` non-lokal dan `DB_NAME` berawalan `lanjut_db*` di luar `NODE_ENV=production`.
   - `server/src/config/env.js` menolak `CORS_ORIGINS` bernilai `*`, dan di `production` mewajibkan origin `https://` (atau localhost) serta `TRUST_PROXY` numerik/non-`true`.
3. **Konfigurasi Deployment (`Dockerfile`, `docker-compose.yml`, `serve.json`, `nginx.conf.example`, `eas.json`):**
   - `docker-compose.yml` mendefinisikan `db` (MySQL 8.0), `api`, dan `web` (`PORT=3031` di `Dockerfile` / `3000` di `docker-compose.yml` via `serve -s dist -c /app/serve.json`) dengan `PORTOFOLIO_AKTIF=${PORTOFOLIO_AKTIF:-0}`.
   - `serve.json` dan `server/config/nginx.conf.example` konsisten memuat header keamanan web (`CSP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, plus `HSTS` pada contoh Nginx HTTPS). **Catatan:** Ini adalah berkas konfigurasi statis; penerapan runtime pada server produksi belum diuji secara langsung (§7.1).

---

## 3. Pemisahan Basis Data Development & Test (`127.0.0.1:3309`)

Layanan database berjalan melalui container Docker `lanjut-dev-mysql-dev-1` ([`docker-compose.dev.yml`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docker-compose.dev.yml), MySQL 8.0 di `127.0.0.1:3309`).

| Parameter | `lanjut_dev` | `lanjut_test` |
|---|---|---|
| **Tujuan** | Pengembangan & Chrome E2E | Automated integration tests (`bantuan.js` menolak DB selain `lanjut_test*`) |
| **Jumlah Tabel** | `35` tabel | `35` tabel |
| **Migrasi Terpasang** | `34` berkas (`001` s.d. `034_langkah_tujuan_inklusif.sql`) | `34` berkas (`001` s.d. `034_langkah_tujuan_inklusif.sql`) |
| **Total Akun Saat Audit** | `19` akun (`demo_*`, `uji_*`, `uji_v2_030_*`; `0` data pengguna produksi) | `16.451` akun sintetis (`uji_*` dari rangkaian tes integrasi) |
| **`jalur_minat`** | `3` jalur (`melanjutkan`, `bekerja`, `wirausaha`), semua `status_teks = 'disetujui'` | `3` jalur identik, semua `status_teks = 'disetujui'` |
| **Flag `konfigurasi_levelin`** | `ai_aktif = '0'`, `event_sekolah_aktif = '0'`, `persetujuan_versi_kebijakan = '1'`, `persetujuan_versi_min_ortu = '1'` | Identik (`ai_aktif = '0'`, `event_sekolah_aktif = '0'`, versi `1`) |

**Kesimpulan Tahap 0:** Lingkungan pengembangan (`lanjut_dev`) dan pengujian terautomasi (`lanjut_test`) terpisah ketat baik di level `server/tests/bantuan.js`, `server/src/config/env.js`, maupun `pagar-tujuan.js`. Tidak ada kebocoran secret ke Git ataupun pemanggilan API produksi dari bundel Web `dist/` aktif, dengan satu catatan prosedur agar `expo export` lokal selalu dijalankan eksplisit dengan env lokal/`EXPO_NO_DOTENV=1` agar tidak mewarisi `.env` Docker.
