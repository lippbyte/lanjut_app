# Tahap 6 — Ulasan Keamanan, Privasi, Ekspor Data, & Feature Flags (`docs/acceptance-052/03-security-privacy-review.md`)

> **Lingkup Verifikasi:** Pengujian runtime HTTP server (`layani-web.js` port `5500` dan Express API port `4000`), audit berkas keamanan (`serve.json`, `server/config/nginx.conf.example`, `server/src/app.js`, `server/src/config/env.js`), verifikasi JSON `GET /api/v1/pengguna/saya/ekspor`, serta pemeriksaan saklar fitur non-MVP dan gerbang rilis.

---

## 1. Security Headers & Proteksi Jaringan (§7.1)

| Sumber / Layanan | Header / Kebijakan Terverifikasi | Hasil Aktual | Catatan |
|---|---|---|---|
| **Web Runtime ([`layani-web.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tools/layani-web.js) & [`serve.json`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/serve.json))** | `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self' http://localhost:4000 http://127.0.0.1:4000 https:; ... object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` | Terverifikasi live di `http://127.0.0.1:5500/` (`200`) |
| Web Runtime | `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` | `DENY`, `nosniff`, `strict-origin-when-cross-origin`, `camera=(), microphone=(), geolocation=(), payment=(), usb=()`, `same-origin-allow-popups` | Terverifikasi live |
| **API Express (`helmet` + [`app.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/app.js))** | `X-Content-Type-Options`, `X-Frame-Options`, `X-Powered-By` | `nosniff`, `SAMEORIGIN`, `X-Powered-By: null` (dinonaktifkan) | Terverifikasi live di `/health` |
| **CORS Origin Asing** (`Origin: https://evil.example.com`) | `Access-Control-Allow-Origin` | `null` (origin tidak diizinkan tidak mendapat header CORS) | Terverifikasi live + env menolak wildcard `*` |
| **Nginx Produksi Contoh ([`nginx.conf.example`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/config/nginx.conf.example))** | `Strict-Transport-Security`, CSP, `X-Frame-Options: DENY`, pembatasan IP klien | Terdefinisi statis di repositori (`server/config/nginx.conf.example`) | Pemeriksaan statis; server produksi fisik di luar jangkauan CLI lokal |

---

## 2. Penyimpanan Sesi, Rate Limiting, & Privasi Log (§7.2)

- **Model Token Web vs Native ([`api/auth.ts`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/api/auth.ts), [`lib/sesiAman.ts`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/sesiAman.ts)):**
  - Sesuai keputusan terarsip pada Task 048, sesi persistent di Web (`tetap_masuk: true`) masih menggunakan `localStorage` (`AsyncStorage`), sedangkan `tetap_masuk: false` menjaga token hanya di memori selama proses halaman berjalan dan hilang saat reload (`AUTH-08`/`AUTH-15` diverifikasi).
  - Risiko XSS atas `localStorage` Web dicatat jujur pada [`07-release-blockers.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/07-release-blockers.md) (`REL-02`) sebagai kebutuhan desain `HttpOnly` cookie backend+web sebelum rilis Web publik.
- **Sidik Sesi & SQL Guard:** Token sesi di-hash SHA-256 non-reversibel (`sesi_pengguna`), seluruh query terhadap 16 tabel pribadi melewati pemeriksaan `periksa-sql.js` (`0` pelanggaran nyata; 3 temuan hanyalah komentar dokumentasi di `app.js:63` dan `butir-bukti.rute.js:9,12`).

---

## 3. Audit Ekspor Data Pribadi (`GET /api/v1/pengguna/saya/ekspor`, §7.3)

- **Kelengkapan:** JSON ekspor memuat seluruh `19` kunci resmi (`versi_ekspor`, `dibuat_pada`, `pengguna`, `percobaan_masuk`, `sesi_pengguna`, `kemajuan`, `butir_pribadi`, `kartu`, `sesi_latihan`, `riwayat_latihan`, `persetujuan`, `modul`, `event_sekolah`, `pengguna_jalur_minat`, `tujuan`, `butir_bukti`, `lampiran_butir_bukti`, `refleksi_discover`, `profil_eksplorasi`) termasuk jalur teraktif, seluruh riwayat versi tujuan, dan langkah terhubung/tertunda.
- **Kerapian & Keamanan Isi:** Terverifikasi `export_excludes_hash_and_tokens: true` — kolom `kata_sandi_hash`, `token_hash`, dan `kode_hash` **tidak** pernah disertakan dalam muatan ekspor; sesi hanya menampilkan metadata `sidik_sesi` terpotong, IP, dan penanda waktu.

---

## 4. Verifikasi Feature Flags Terkunci & Keutuhan Gerbang Rilis (§7.4–§7.5)

| Saklar / Fitur Non-MVP | Status Terkunci | Bukti Runtime / Statis |
|---|---|---|
| **AI / Obrolan (`ai_aktif`)** | **Terkunci Mati (`'0'`)** | Terkunci di DB `konfigurasi_levelin` (`ai_aktif='0'`) baik `lanjut_dev` maupun `lanjut_test`; UI & `/ngobrol` teralihkan; nol panggilan API AI dari Chrome E2E |
| **Discover (`DISCOVER`)** | **Terkunci Mati (`0`)** | Bundel Web mengecualikan `/discover*` via `metro.config.js`; API `/api/v1/discover` membalas `404` (`discover_404: 404`) |
| **Portofolio (`PORTOFOLIO`)** | **Terkunci Mati (`0`)** | Bundel Web mengecualikan `/portofolio*` via `metro.config.js`; API `/api/v1/butir-bukti` membalas `404` (`portofolio_404: 404`) |
| **Alat Belajar v1 (`ALAT_BELAJAR`)** | **Terkunci Mati (`0`)** | `audit-siap-tester.js`: `0` dari `17` rute v1 terjangkau saat saklar mati; Chrome memverifikasi `/arsip`, `/latihan`, `/ngobrol` dialihkan aman ke `/arah-saya` |
| **Email OTP (`SMTP`)** | **Nonaktif (`false`)** | `POST /api/v1/auth/otp/kirim` membalas `503` (terkelola jujur tanpa klaim terkirim) |
| **Masuk Google (`GOOGLE`)** | **Nonaktif (`false`)** | `POST /api/v1/auth/google` membalas `400` dan tombol Google tidak ditampilkan saat client ID belum dikonfigurasi |
| **Kebijakan Privasi & Teks DRAF** | **Utuh 22 Pemblokir** | `periksa-gerbang-rilis.js` masih menghentikan rilis dengan **22 pemblokir** (`19` `[ISI]` di `lib/kebijakan-privasi.json` + `3` bundel DRAF); tidak ada isi hukum yang dikarang (`INV-01` s.d. `BLK-22` di [`07-release-blockers.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/07-release-blockers.md)). |
