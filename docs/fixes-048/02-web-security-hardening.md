# Perbaikan UX-047-002 — Penguatan Keamanan Web & Siklus Hidup Token

- **Temuan:** `UX-047-002` (Kritis / P0)
- **Status Akhir:** `DONE` (seluruh lapis penyajian Web yang dikelola repositori telah diperkeras; verifikasi header produksi aktual dan migrasi `HttpOnly` cookie menjadi tindak lanjut infrastruktur/fase berikutnya sesuai cakupan)

---

## 1. Masalah yang Ditemukan pada LANJUT_047
1. Server statis Web pengembangan/pratinjau (`server/tools/layani-web.js`) hanya mengirim `Content-Type` dan `X-Content-Type-Options: nosniff` tanpa `Content-Security-Policy`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, maupun validasi path traversal `..`.
2. Konfigurasi Docker Web (`Dockerfile` menjalankan `serve -s dist`) belum memiliki `serve.json` sehingga header keamanan Web sama sekali absen di kontainer statis.
3. Template reverse proxy produksi (`server/config/nginx.conf.example`) belum memiliki `Content-Security-Policy`, `Referrer-Policy`, maupun `Permissions-Policy`, dan blok `location` statis/`/index.html` yang memakai `add_header Cache-Control` menimpa seluruh `add_header` keamanan di level `server`.
4. `hooks/useTundaKebijakan.ts` menyimpan `token.slice(-16)` (potongan asli Bearer token sesi) di `AsyncStorage` (`localStorage` pada Web) dan kunci `lanjut.kebijakan.ditunda.v1` tidak dibersihkan saat `hapusSesiLokal()` berjalan.

---

## 2. Audit Aset Bundel Web Aktual (`dist/index.html`)

Pemeriksaan bundel ekspor aktual (`LANJUT - App/dist/index.html`) menunjukkan:
- **Skrip (`script-src 'self'`):** hanya memuat berkas eksternal `/_expo/static/js/web/entry-*.js` (`defer`), **tidak ada skrip sebaris (`inline script`)** pada hasil ekspor statis.
- **Gaya (`style-src 'self' 'unsafe-inline'`):** `dist/index.html` menyertakan `<style id="expo-reset">` dan `react-native-web` v0.21 menyuntikkan stylesheet runtime ke DOM. Tanpa `'unsafe-inline'`, tata letak akan rusak (tanpa menambahkan nonce dinamis pada server statis).
- **Font & Gambar (`font-src 'self' data:`, `img-src 'self' data: blob:`):** Poppins & Source Sans 3 TTF lokal, ikon PWA `/icon-*.png`, `/apple-touch-icon.png`, serta kemungkinan URI `data:`/`blob:`.
- **Anti-framing (`frame-ancestors 'none'` + `X-Frame-Options: DENY`):** dipasang pada header respons HTTP (karena meta `<meta http-equiv="Content-Security-Policy">` mengabaikan `frame-ancestors`).

---

## 3. Header Keamanan yang Diterapkan Lintas Lapis

| Header | Nilai yang Diterapkan | `layani-web.js` | `serve.json` + `Dockerfile` | `nginx.conf.example` | Express (`app.js` Helmet) |
|---|---|---|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src ...; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` | Ada (`connect-src` `'self' localhost:4000 127.0.0.1:4000 https:` + origin `EXPO_PUBLIC_API_URL`) | Ada (`serve -s dist -c /app/serve.json`) | Ada di blok `server`, `location ~*`, dan `location = /index.html` | Sudah terpasang Helmet |
| `X-Content-Type-Options` | `nosniff` | Ada | Ada | Ada | Sudah terpasang |
| `X-Frame-Options` | `DENY` | Ada | Ada | Ada | Helmet aktif |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Ada | Ada | Ada | Helmet aktif |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | Ada | Ada | Ada | N/A (API JSON) |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` | Ada | Ada | Ada | Helmet aktif |

### Tambahan di Lapis Penyajian
- **`server/tools/layani-web.js`:** menambahkan `selesaikanJalurAman()` memakai `decodeURIComponent`, `path.resolve`, dan `path.relative` agar permintaan `..` / `..%2f` keluar akar `dist/` ditolak dengan status `403`/`400` tanpa membocorkan informasi sistem.
- **`server/config/nginx.conf.example`:** mengulang header keamanan pada `location = /index.html` dan `location ~* \.(?:css|js|...)$` agar tidak tertimpa perilaku standar Nginx `add_header`.

---

## 4. Audit Siklus Hidup Token Sesi & `localStorage` Web

1. **Pembersihan Sidik Jari Token (`hooks/useTundaKebijakan.ts` & `api/auth.ts`):**
   - `tandaSesi(token)` sebelumnya menulis `token.slice(-16)` langsung ke kunci `lanjut.kebijakan.ditunda.v1` (`localStorage` Web).
   - Diganti dengan `tandaSesiNonReversibel(token)` (sidik jari FNV-1a ganda ber-prefix `fp_`) sehingga potongan karakter Bearer token asli tidak pernah ditulis ke `localStorage`.
   - `hapusSesiLokal()` di `api/auth.ts` kini menghapus `auth_pengguna` **dan** `lanjut.kebijakan.ditunda.v1` melalui `AsyncStorage.multiRemove(...)`, bersama `hapusToken(...)` untuk `auth_token`.
2. **Mode Sesi Sementara (`tetapMasuk = false`):** `lib/sesiAman.ts` dan `api/auth.ts` menjaga token & objek pengguna hanya di memori React/ref; penyimpanan disk Web tetap kosong.
3. **Sesi Berakhir (401), Keluar, & Hapus Akun:** `AuthProvider.tsx` memanggil `authApi.hapusSesiLokal()`, membuang cache query (`hapusDataAkun`), serta untuk hapus akun turut menghapus profil lokal & tanda arah akun (`hapusProfilLokalAkun`).
4. **Ketiadaan Kebocoran Log / Galat:** `api/client.ts` dan `api/auth.ts` (`catatanSesi`) hanya mencatat konstanta statis dan pesan galat JSON tanpa menyertakan header `Authorization` atau string token.

### Batasan Arsitektural & Tindak Lanjut Lanjutan
- Sesuai batasan ruang lingkup LANJUT_048, autentikasi Web masih menggunakan Bearer token di `AsyncStorage` (`localStorage`) saat `tetapMasuk = true`; CSP ketat (`script-src 'self'; object-src 'none'`) mengurangi permukaan injeksi XSS secara signifikan, namun mitigasi menyeluruh terhadap pembacaan JS tetap memerlukan migrasi ke cookie sesi **`HttpOnly; Secure; SameSite`** pada fase arsitektur terpisah.
- Header infrastruktur produksi aktual (reverse proxy / Railway / Nginx domain produksi) dan sertifikat TLS/HSTS wajib diverifikasi di lingkungan deployment aktual setelah rilis.
