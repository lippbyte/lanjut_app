# LANJUT — Runbook Development (backend nyata, terisolasi)

**Berlaku untuk:** mesin development ini, Windows, repo `LANJUT - App`.
**Dibuat:** 18 Desember 2026 (Task 05D). Latar dan bukti: [05D-ENVIRONMENT-READINESS.md](05D-ENVIRONMENT-READINESS.md), [05D-REAL-PERSISTENCE-VERIFICATION.md](05D-REAL-PERSISTENCE-VERIFICATION.md).

Hanya untuk development. Jangan dipakai untuk produksi. Tidak ada rahasia di dokumen ini; nilainya ada di `server/.env` (gitignored).

## 0. Aturan keras

1. **Jangan** menjalankan `npx expo start` atau `expo start` langsung. `.env` di root repo menunjuk API **produksi** dan Expo memuatnya otomatis. Pakai skrip di bawah (`EXPO_NO_DOTENV=1`).
2. Web dev **harus di port 8081**. CORS di `server/.env` hanya mengizinkan `http://localhost:8081`.
3. Ikat Metro ke loopback (`--localhost`). Di Wi-Fi berkategori Public, firewall mengizinkan `node.exe`, sehingga tanpa itu Metro dan API terjangkau perangkat lain.
4. Jangan menghapus volume `lanjut-dev_lanjut_dev_data`. Jangan `docker compose down -v`.
5. Jangan menyentuh kontainer proyek lain di mesin ini (`levelin-mysql`, `sms-mysql`, dll.).

## 1. Prasyarat

- Docker Desktop berjalan.
- Dependensi terpasang (`npm install` di root repo dan di `server/`).
- `server/.env` ada dan menunjuk `DB_HOST=127.0.0.1`, `DB_PORT=3309`, `DB_NAME=lanjut_dev`.
- `.env.development.local` di root berisi `EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1` (sudah ada; gitignored).

## 2. Startup (urutan penting)

Jalankan dari root repo (`LANJUT - App`). Bash dan PowerShell dibedakan.

### 2.1 Database

```bash
docker start lanjut-dev-mysql-dev-1
docker ps --filter name=lanjut-dev-mysql-dev-1   # harus 127.0.0.1:3309->3306
```

### 2.2 Migrasi dan benih (aman diulang)

```bash
cd server
npm run migrasi     # baca baris "Tujuan": host 127.0.0.1, basis data lanjut_dev, NODE_ENV=development
npm run benih
```

Jika baris "Tujuan" menyebut host atau nama DB lain, **berhenti**.

### 2.3 Backend

`OPENROUTER_API_KEY=` dikosongkan sengaja agar tidak memanggil layanan AI luar (kunci nyata ada di `server/.env`).

Bash:

```bash
cd server
OPENROUTER_API_KEY= JALUR_TUJUAN_AKTIF=1 DISCOVER_AKTIF=1 node src/index.js
```

PowerShell:

```powershell
cd server
$env:OPENROUTER_API_KEY=''; $env:JALUR_TUJUAN_AKTIF='1'; $env:DISCOVER_AKTIF='1'; node src/index.js
```

Cek: `curl http://127.0.0.1:4000/health` → 200. Backend hanya mendengarkan `127.0.0.1:4000`.

### 2.4 Web (Jelajah v2)

```bash
node scripts/web-dev.js --jelajah --port 8081 --localhost
```

Buka `http://localhost:8081`. Bundle pertama bisa lama (beberapa menit). `--jelajah` menyalakan `NAVIGASI_V2`, `ALUR_MASUK_V2`, `MODE_GELAP`, `JALUR_TUJUAN`, `DISCOVER` hanya untuk proses ini, tanpa mengubah berkas konfigurasi.

## 3. Akun uji

Akun sintetis, bukan data nyata.

- **Lewat UI:** pengantar → "Saya sudah punya akun" → atau daftar lewat form pendaftaran (form mengirim persetujuan kebijakan versi 1).
- **Lewat API:** `POST /api/v1/auth/daftar` dengan `nama_pengguna`, `kata_sandi`, `nama_tampilan`, dan **`versi_kebijakan: 1`**. Tanpa `versi_kebijakan`, akun kena 403 `AI_BELUM_DIIZINKAN` sampai membuka `/terima-kebijakan` dan menekan "Terima".
- Pakai awalan `uji_05d_` agar mudah dikenali. Sandi acak, simpan di luar repo.
- **Rate limit auth: 10 percobaan / 15 menit per IP** (percobaan yang ditolak ikut terhitung). Jangan login berulang. Jangan mengubah batasnya; tunggu atau pakai sesi tersimpan.

## 4. Verifikasi cepat

```bash
curl http://127.0.0.1:4000/health                      # 200
curl http://127.0.0.1:4000/api/v1/konten/prodi         # 200, 19 prodi
```

Bukti DB (hanya `SELECT`): [05D-harness/verifikasi-db.js](05D-harness/verifikasi-db.js) `<nama_pengguna>`. Skrip membaca kredensial dari `server/.env`, tidak mencetaknya.

Perjalanan inti otomatis: [05D-harness/jF.js](05D-harness/jF.js) (butuh `playwright-core`, Chromium, dan `akun-j.json` berisi `nama_pengguna` + `kata_sandi` yang **tidak ada di repo**; buat sendiri).

## 5. Shutdown

Hentikan hanya proses yang Anda nyalakan.

```powershell
# cari PID pendengar
Get-NetTCPConnection -LocalPort 4000,8081 -State Listen | Select-Object LocalAddress,LocalPort,OwningProcess
# hentikan sesuai PID
Stop-Process -Id <PID_API>
Stop-Process -Id <PID_METRO>
```

Database (opsional; data aman di volume):

```bash
docker stop lanjut-dev-mysql-dev-1
```

## 6. Restart backend (uji persistensi)

Hentikan proses API (bagian 5), jalankan ulang bagian 2.3. Sesi login di browser tetap sah dan data tetap ada (terbukti di 05D).

## 7. Expo Go (perangkat fisik) — belum disiapkan

**Belum bisa dipakai sampai PO memutuskan jaringan.** Lihat bagian 5 di [05D-ENVIRONMENT-READINESS.md](05D-ENVIRONMENT-READINESS.md).

- Expo Go wajib **APK 57.0.9** (SDK 57). Versi Play Store yang lebih baru menolak. Jangan upgrade SDK. Rujukan: `docs/jelajah-02/ANDROID-EXPO-GO.md`.
- Perintah (setelah jaringan aman): `npm run android:jelajah:server` lalu `npm run android:jelajah`. Skrip itu menyalakan `DEV_DENGAN_JARINGAN_LOKAL=1`, memilih IP privat, mengecek `/health`, dan menjalankan `expo start --go --lan --clear`.
- **Jangan** jalankan di Wi-Fi berkategori Public. Opsi aman: hotspot HP sendiri, atau USB dengan `adb reverse` dan `REACT_NATIVE_PACKAGER_HOSTNAME=127.0.0.1`.
- Jangan membuka port 3309 (MySQL) ke jaringan mana pun. Jangan mematikan firewall.
- Deep link `lanjut://` tidak jalan di Expo Go.

## 8. Google OAuth

Tidak tersedia di dev (Client ID kosong; `POST /auth/google` → 503). Status NOT VERIFIED. Langkah yang dibutuhkan ada di bagian 6 dokumen kesiapan.

## 9. Pemecahan masalah

| Gejala | Penyebab | Tindakan |
|---|---|---|
| App memanggil domain produksi | Menjalankan Expo tanpa `EXPO_NO_DOTENV=1` | Hentikan. Pakai `scripts/web-dev.js` |
| Permintaan diblokir CORS | Port Metro bukan 8081 | Pakai `--port 8081` |
| `POST /auth/masuk` 429 | Rate limit 10/15 menit | Tunggu reset (header `RateLimit-Reset`) |
| 403 `AI_BELUM_DIIZINKAN`, onboarding "Pilihan jalur belum tersedia" | Kebijakan belum diterima | `/terima-kebijakan` → Terima |
| Kontainer tidak mau naik / port 3309 terpakai | Proses lain | Periksa `docker ps -a`; jangan hapus volume |
| `migrasi` mencetak host/DB selain 127.0.0.1 / `lanjut_dev` | Konfigurasi salah | **Berhenti**, periksa `server/.env` |
| Centang Langkah Saya "tidak berubah" di otomasi | Tidak optimistis; menunggu server | Gunakan `.click()` dan tunggu ±2 detik |

## 10. Menjalankan tes server terhadap database uji (ditambahkan di Task 05D.2)

Tes integrasi memakai MySQL nyata dan **hanya** boleh di basis data berawalan `lanjut_test` (`server/tests/bantuan.js` menolak yang lain). Kontainer dev yang sama memiliki `lanjut_test`, dan user dev punya hak `ALL` pada `lanjut_test%`. Ulangi gerbang isolasi (identitas, host, hak akses) sebelum menjalankan:

```bash
# gerbang isolasi: baca-saja
DB_NAME=lanjut_test node docs/redesign-05/05D-harness/gerbang.js | grep -v NAMA_PENGGUNA

cd server
# NODE_ENV=test wajib: menaikkan batas laju (daftar 5/jam, auth 10/15 menit) supaya tes tidak saling memblokir.
NODE_ENV=test DB_NAME=lanjut_test OPENROUTER_API_KEY= node --test tests/perjalanan-langkah-05d2.test.js
```

- Tes tanpa database (mis. `stabilisasi-05b/05c1/05d2.test.js`) tidak butuh variabel di atas.
- Jangan menjalankan tes integrasi dengan `DB_NAME=lanjut_dev`; tes itu menulis data sungguhan.
- `OPENROUTER_API_KEY=` dikosongkan agar tidak ada panggilan layanan AI luar.
