# Harness verifikasi UX Refinement 01

Skrip yang dipakai untuk menghasilkan bukti di `docs/ux-refinement-01/`. Semuanya memakai **browser nyata dan backend development nyata**; tidak ada `page.route`, mock, atau interception (hanya mencatat respons `/api/v1`). Tidak ada kredensial di folder ini.

## Prasyarat

1. Lingkungan development aman sesuai `docs/redesign-05/DEVELOPMENT-RUNBOOK.md`: MySQL dev (Docker, `127.0.0.1:3309`), API dev (`127.0.0.1:4000`), Metro lewat `node scripts/web-dev.js --jelajah --port 8081 --localhost`. Jangan pernah `expo start` langsung: `.env` di akar repositori menunjuk API produksi.
2. Gerbang isolasi lulus: `DB_NAME=lanjut_test node docs/redesign-05/05D-harness/gerbang.js`.
3. `playwright-core` terpasang di luar repositori dan `NODE_PATH` menunjuk ke `node_modules`-nya. Jalur Chromium ada di `ui.js` (`CHROME`); sesuaikan di mesin lain.
4. Akun sintetis: `node akun.js akun-ux.json 12 SMA` membuat akun lewat API pendaftaran dan menulis kredensialnya ke berkas lokal `akun-*.json` (jangan di-commit; kredensial acak, tidak dicetak). Batas pendaftaran 5 per jam per IP.

## Batas laju API (penting)

API dev membatasi **300 permintaan per 15 menit per IP** (`server/src/middleware/batasLaju.js`; header `ratelimit-remaining` dan `ratelimit-reset` ada di setiap respons). Pengambilan massal yang melampauinya tidak gagal dengan jelas: halaman jatuh ke "Belum bisa memuat data". Karena itu:

- `jatah.js <butuh>` menunggu sampai sisa jatah cukup sebelum tahap berikutnya; `rantai7.sh` memakainya antar tahap.
- Di Git Bash (Windows), nilai variabel lingkungan yang diawali `/` (mis. `RUTE_PILIH=/akun`) diubah menjadi path Windows. Setel `MSYS_NO_PATHCONV=1` (sudah ada di `rantai7.sh`).
- `tangkap2.js` memakai satu konteks per viewport dan akun, berpindah halaman lewat klik tab, dan mendeteksi teks galat lalu mengulang.
- Jangan mengubah konfigurasi batas laju untuk pengujian.

## Skrip

| Skrip | Tugas |
|---|---|
| `ui.js` | helper: buka browser, tangkap respons, `masuk(akun)` |
| `akun.js` | membuat akun sintetis ke berkas lokal |
| `tangkap2.js` | matriks tangkapan 10 halaman x 5 viewport x terang/gelap, ukur luapan horizontal dan CLS (`HALAMAN=...` untuk sebagian) |
| `artefak.js` | bukti artefak tekan: diam, hover, ditekan, sesudah batal, papan ketik, dengan nilai CSS terhitung (`HANYA=<target>` dan `SUFIKS=<teks>` untuk sebagian target tanpa menimpa JSON lain) |
| `audit-persegi.js` | audit kontrol **tanpa sudut** (baris, panel, sel tab): tekan tanpa melepas dan ukur latar, skala, dan sudut lapisan; harapan: latar tidak berganti, lapisan membulat (`AKUN`, `VIEWPORT`, `RUTE_PILIH`, `BUKA=1` membuka pelipat) |
| `uji.js` | `MODUL=gerak` (Kurangi gerakan lawan normal), `papan` (cincin fokus hanya dari Tab, Enter dan Spasi), `kinerja` (statistik frame rAF), `font130` (teks 130 persen), `sentuh` (layar sentuh yang diemulasikan lewat CDP) |
| `rekam.js` | klip video pendek (`KLIP=tekan|tab|jelajah|langkah`). Playwright 1.58 mencari `ffmpeg-1011` di `PLAYWRIGHT_BROWSERS_PATH`; bila hanya ada versi lain, salin ffmpeg penuh sistem ke `<jalur>/ffmpeg-1011/ffmpeg-win64.exe` |
| `jalan-ux.js` | perjalanan nyata dengan akun sintetis baru, tanpa mock: Jelajah, Detail Bidang, Pilih Jalur, Tulis Tujuan, Tambah Langkah, Arah Saya, Selesaikan Langkah, Jejak Waktu |
| `db-baca.js` | pembaca basis data **hanya-baca** (menolak host non-lokal dan basis data selain `lanjut_dev`) untuk membuktikan persistensi |
| `balik-b.js` | mengembalikan akun uji ke keadaan awal yang diketahui |
| `lembar.py`, `rakit.py` | merakit lembar kontak dan folder `banding/`, `sebelum/`, `sesudah/` dari tangkapan |
| `rantai7.sh` | rantai verifikasi final dengan penunggu kuota: audit kontrol tanpa sudut, uji sentuh, empat klip video, mengembalikan akun uji |
| `rakit-akhir.sh` | menyalin hasil uji dan tangkapan teks 130 persen ke `bukti/uji`, dan mengubah klip webm menjadi mp4 di `rekaman/` (ffmpeg) |

Jalankan dari folder ini, misalnya:

```
export NODE_PATH="<jalur>/node_modules"
node jatah.js 60 && KELUAR=shot/sesudah node tangkap2.js
KELUAR=shot/jalan node jalan-ux.js
MODUL=gerak KELUAR=shot/uji node uji.js
```
