# 05D — Kesiapan Lingkungan Development

**Tanggal:** 18 Desember 2026
**Pelaksana:** Claude Code (Sonnet)
**Cakupan:** Phase A (discovery), B (gerbang isolasi), C (bootstrap), F (Expo Go), G (Google OAuth).
**Pasangan dokumen:** [05D-REAL-PERSISTENCE-VERIFICATION.md](05D-REAL-PERSISTENCE-VERIFICATION.md) (Phase D dan E) dan [DEVELOPMENT-RUNBOOK.md](DEVELOPMENT-RUNBOOK.md) (perintah).

Tidak ada kode produk, skema, kontrak API, feature flag permanen, `eas.json`, atau SDK yang diubah. Tidak ada commit, push, merge, stash, atau reset. Tidak ada rahasia yang dicetak di dokumen ini.

## 1. Ringkasan

| Hal | Status |
|---|---|
| Gerbang isolasi database | **LULUS** (dengan dua catatan di bagian 3.4) |
| Backend nyata + MySQL nyata di mesin ini | Berjalan, loopback saja |
| Migrasi | 34 sudah terpasang, "tidak ada migrasi baru" |
| Benih | Dijalankan (idempoten), konten resmi masuk |
| Web dev dengan backend nyata | Berjalan (Metro, port 8081) |
| Persistensi nyata (web) | **TERBUKTI** (lihat dokumen pasangan) |
| Expo Go di perangkat fisik | **BELUM DIUJI**; butuh keputusan PO soal jaringan |
| Google OAuth | **NOT VERIFIED** |

## 2. Phase A — Arsitektur aktual

| Komponen | Temuan |
|---|---|
| Backend | Express (Node), `server/src/index.js`, port 4000, prefix `/api/v1`, health di `/health` (di luar prefix) |
| Database | MySQL 8.0.46 (`mysql:8.0`) di Docker, kontainer `lanjut-dev-mysql-dev-1` |
| Migrasi | Pelari buatan sendiri, `npm run migrasi`, tabel `_migrasi`, 34 berkas `001`–`034` |
| Benih | `npm run benih` dari `server/data-konten/*.json`, idempoten |
| Auth | Nama pengguna + sandi; token sesi (`/auth/masuk`); OTP email dan Google butuh SMTP / `GOOGLE_CLIENT_ID` |
| Gerbang persetujuan | `/jalur-minat`, `/tujuan`, `/discover/*` menjawab 403 `AI_BELUM_DIIZINKAN` sampai kebijakan privasi diterima |
| Frontend | Expo SDK 57, React Native Web; web dev via `scripts/web-dev.js` |
| Base URL API (dev) | `http://localhost:4000/api/v1` (di `.env.development.local`, gitignored) |
| CORS | `ASAL_DIIZINKAN` di `server/.env` mengizinkan `http://localhost:8081`, **bukan** 8089 |
| Rate limit | Auth 10 percobaan / 15 menit per IP; daftar 5/jam; global 300/15 menit |

### Profil

| Profil | Isi |
|---|---|
| development | Lokal. Backend 4000, Metro 8081. Dipakai di 05D. |
| preview | `eas.json`. Tidak disentuh. |
| pilot | `eas.json`, env `PORTOFOLIO=1`, `KELOLA_DATA_AKUN=1`. Tidak disentuh. |
| production | `eas.json`. Tidak disentuh. |

### Peringatan: `.env` di root repo menunjuk produksi

`.env` di root berisi `EXPO_PUBLIC_API_URL` ke domain **produksi** dan `NODE_ENV=production`. Expo CLI memuat `.env` otomatis. Menjalankan `npx expo start` biasa akan membuat app berbicara dengan produksi. `scripts/web-dev.js` aman karena memakai `EXPO_NO_DOTENV=1` dan menolak API yang bukan `localhost` / `127.0.0.1`. **Selalu pakai `npm run web:jelajah` atau skrip serupa, jangan `expo start` langsung.**

### Pagar bawaan di kode

- Di luar production, `DB_HOST` harus `localhost` atau `127.0.0.1`, dan `DB_NAME` tidak boleh diawali `lanjut_db`.
- `migrasi` dan `benih` mencetak baris "Tujuan" (host, basis data, `NODE_ENV`) sebelum menulis.
- `benih-dummy` hanya jalan lokal. `DEV_DENGAN_JARINGAN_LOKAL=1` hanya untuk DB `lanjut_dev` lokal.

## 3. Phase B — Bukti gerbang isolasi

### 3.1 Identitas dan host

| Cek | Hasil |
|---|---|
| Kontainer | `lanjut-dev-mysql-dev-1`, image `mysql:8.0`, label compose project `lanjut-dev`, workdir = repo ini |
| Volume | `lanjut-dev_lanjut_dev_data` (khusus proyek; tidak dibuat atau dihapus) |
| Port | `127.0.0.1:3309 -> 3306` (hanya loopback) |
| Restart policy | `no` |
| `DB_HOST` | `127.0.0.1` |
| `DB_NAME` | `lanjut_dev` |
| `NODE_ENV` | `development` |
| Versi server | 8.0.46 |
| `@@read_only` | 0 (bisa ditulis, tetapi hanya DB dev) |
| Database terlihat oleh user dev | `lanjut_dev`, `lanjut_test` |

Keadaan awal kontainer: `Exited (255)` selama sekitar 15 jam. Saya menyalakannya dengan `docker start`. Tidak ada `docker rm`, `docker volume rm`, atau `down -v`.

### 3.2 Hak akses

User dev (`lanjut`, disamarkan): `USAGE` global (artinya tidak ada hak global, termasuk `SUPER`), `ALL` pada `lanjut_dev.*`, `ALL` pada `lanjut_test%.*`. Tidak ada hak pada skema lain.

### 3.3 Data

- 35 tabel, 34 migrasi (terakhir `034_langkah_tujuan_inklusif.sql`).
- 32 pengguna sebelum 05D, semuanya peran `siswa`, dibuat 12 Nov – 15 Des 2026 (jendela development).
- 15 email semuanya berakhiran `@contoh.test`; 17 tanpa email; **0 email non-sintetis**.

### 3.4 Catatan

1. **Dua akun bernama tidak berpola sintetis** (disamarkan `a***p`, `l***p`; tanpa email, kelas 12, tanpa kemajuan). Saya tidak menyentuhnya. Mohon PO memastikan keduanya akun uji. Bukti ini mengarah ke "bukan pengguna nyata" tetapi tidak membuktikannya.
2. Mesin ini juga menjalankan kontainer proyek lain (`levelin-mysql` 3307, `sms-mysql` 3308, dan lainnya). Tidak disentuh.

### 3.5 Putusan

Isolasi terbukti dari lima sisi yang saling mengunci: host loopback, port yang terikat ke 127.0.0.1, nama DB `lanjut_dev`, hak akses terbatas pada skema dev dan test, dan pagar kode yang menolak host non-lokal. Tidak ada jalur konfigurasi dari `server/.env` ke produksi. **Gerbang LULUS.**

## 4. Phase C — Bootstrap

| Langkah | Hasil |
|---|---|
| `docker start lanjut-dev-mysql-dev-1` | Hidup di 127.0.0.1:3309 |
| `npm run migrasi` (server) | Tujuan: host 127.0.0.1, basis data `lanjut_dev`, development. "Tidak ada migrasi baru." |
| `npm run benih` (server) | prodi 19, mapel 10, prodi_mapel 76, profil_prodi 18, tahapan_linimasa 6, butir_khusus_smk 6, cerita_alumni 2, kategori_checklist 4 / butir_daftar_periksa 15, kartu resmi 12, konfigurasi_levelin 11, jalur_minat 3, kartu_discover 6 |
| Status data kunci | 3 jalur `disetujui`; 6 kartu Discover berstatus `draf` (tidak diaktifkan) |
| Backend | `OPENROUTER_API_KEY= JALUR_TUJUAN_AKTIF=1 DISCOVER_AKTIF=1 node src/index.js` di `server/`, mendengarkan `127.0.0.1:4000` |
| Web dev | `node scripts/web-dev.js --jelajah --port 8081 --localhost` |
| Konektivitas | Frontend ke backend nyata terbukti lewat permintaan `/api/v1` yang tercatat dari browser |

Catatan konfigurasi:

- `server/.env` berisi `OPENROUTER_API_KEY` yang terisi nilai nyata. Saya menimpa kosong saat start supaya fitur AI tidak memanggil layanan luar. **Fitur AI tidak diuji.** Mohon PO menilai apakah kunci itu sebaiknya dipindah atau dirotasi.
- `GOOGLE_CLIENT_ID` dan `SMTP_*` kosong.
- Feature flag hanya diberikan sebagai variabel proses, tidak ditulis ke berkas. `.env.development.local` tidak diubah (semua saklar tetap 0).
- Akun uji: `uji_05d_*`, didaftarkan lewat `POST /auth/daftar` (API) atau form pendaftaran (UI), sandi acak, disimpan hanya di luar repo.

## 5. Phase F — Kesiapan Expo Go

| Item | Temuan |
|---|---|
| Kompatibilitas | SDK 57. Expo Go **wajib APK 57.0.9** (rujukan: `docs/jelajah-02/ANDROID-EXPO-GO.md`, `docs/core-journey-01/ANDROID-EXPO-GO-SDK57.md`). Versi Play Store yang lebih baru menolak SDK ini. SDK tidak diubah. |
| Command | Satu perintah: `npm run android:jelajah:server` (server) dan `npm run android:jelajah` (Expo). Detail di runbook. |
| Base URL perangkat | `susunEnvApp()` menghasilkan `http://10.111.248.200:4000/api/v1` (IP Wi-Fi saat ini). Dihitung saja; server tidak dibuka ke LAN. |
| Jaringan | Wi-Fi aktif "Badan Gizi Nasional  213" berkategori **Public**. Antarmuka lain: Radmin VPN 26.102.90.210 (Public), vEthernet WSL 172.31.192.1. |
| Firewall | Aktif di semua profil. Sudah ada aturan Inbound Allow untuk `node.exe` di profil Public dan Private. Tidak ada aturan khusus 4000 / 8081. |

### Mengapa LAN mode tidak saya nyalakan

Mode LAN (`DEV_DENGAN_JARINGAN_LOKAL=1`) mengikat backend ke antarmuka LAN. Karena firewall sudah mengizinkan `node.exe` di profil Public, API dev dan database berisi data uji akan terjangkau semua perangkat di Wi-Fi itu. Hal yang sama sempat terjadi pada Metro (terikat `0.0.0.0:8081`); saya hentikan dan jalankan ulang dengan `--localhost`.

### Keputusan yang dibutuhkan dari PO

Pilih salah satu:

1. **Hotspot HP milik sendiri** (disarankan): jaringan privat, hanya perangkat PO. Setelah itu LAN mode aman.
2. **USB + `adb reverse`** dengan `REACT_NATIVE_PACKAGER_HOSTNAME=127.0.0.1`: tidak ada yang terbuka ke jaringan. `adb` ada di `C:/Users/ADVAN AI GEN/AppData/Local/Android/Sdk/platform-tools/adb.exe` tetapi tidak di PATH.
3. Tetap di Wi-Fi sekarang: tidak saya sarankan kecuali jaringannya dipastikan tertutup.

**Tidak ada pengujian perangkat fisik yang dilakukan atau diklaim.**

## 6. Phase G — Google OAuth

| Item | Temuan |
|---|---|
| Client ID | Kosong di dev. Tombol Google tidak tampil di app. |
| Server | `GET /auth/google/nonce` menjawab 200 (nonce terbit; tidak bergantung pada Client ID). `POST /auth/google` dengan badan sah secara bentuk menjawab **503 `GOOGLE_TIDAK_TERSEDIA`**. |
| Redirect web | `<asal web>/masuk-google` (`lib/googleMasuk.ts`) |
| Redirect Android/iOS | Halaman penerus `landing/google-kembali.html` meneruskan ke `lanjut://masuk-google`. **Berkas itu tidak ada di workspace ini.** |
| Scheme / package | `lanjut`, `com.edilakso.lanjut` |
| Expo Go | Tidak mendukung deep link `lanjut://`. Uji Google di perangkat butuh dev build atau APK. |
| Verifikasi token | Server memverifikasi RS256 lewat JWKS Google (fetch ke luar) dan butuh `GOOGLE_CLIENT_ID`. |
| Bypass | Tidak dipakai. |

**Status: NOT VERIFIED.** Yang dibutuhkan: (a) OAuth client development di Google Cloud dengan redirect URI web `http://localhost:8081/masuk-google` dan URI relay untuk mobile; (b) `EXPO_PUBLIC_GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_ID` di konfigurasi lokal; (c) berkas relay `google-kembali.html` dan tempat hosting-nya; (d) dev build untuk uji Android. Tidak ada konfigurasi Google Cloud atau kredensial produksi yang diubah.

## 7. Blocker dan risiko

| # | Tingkat | Hal |
|---|---|---|
| 1 | Keputusan PO | Jaringan untuk Expo Go (bagian 5). |
| 2 | Keputusan PO | OAuth: butuh kredensial dev dan berkas relay (bagian 6). |
| 3 | Konfirmasi PO | Dua akun non-berpola di DB dev (bagian 3.4). |
| 4 | Risiko | `.env` root menunjuk produksi; jangan jalankan `expo start` langsung. |
| 5 | Risiko | `OPENROUTER_API_KEY` nyata ada di `server/.env`. |
| 6 | Risiko | Rate limit auth 10/15 menit mudah terkena saat uji berulang. Jangan diubah; tunggu atau gunakan sesi tersimpan. |
| 7 | Risiko | CORS hanya mengizinkan 8081. Metro di port lain gagal. |
| 8 | Terbatas | Fitur AI, SMTP/OTP, dan perangkat fisik tidak diuji. |

## 8. Rekomendasi

**CONDITIONAL GO menuju 05E.** Isolasi, backend, migrasi, benih, dan persistensi web nyata sudah beres. Syaratnya: PO memutuskan jaringan Expo Go (bagian 5) sebelum uji perangkat, dan menerima bahwa OAuth tetap NOT VERIFIED sampai kredensial dev tersedia.
