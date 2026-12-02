# Hasil Uji Regresi, E2E Chrome, Keamanan, & Basis Data (LANJUT_048)

- **Tanggal Verifikasi:** 30 November 2026
- **Branch:** `lanjut-v2-dev`
- **Basis Data Pengujian:** `lanjut_test` (integrasi otomatis) & `lanjut_dev` (Chrome E2E; akun uji bersih dihapus kembali, `REMAINING: []`).

---

## 1. Pemeriksaan Statis, Build, & Gerbang Rilis

| Pemeriksaan | Perintah | Hasil | Catatan |
|---|---|---|---|
| TypeScript check | `.\node_modules\.bin\tsc.cmd --noEmit` | **LOLOS** (`exit 0`) | 0 galat tipe lintas seluruh berkas |
| Ekspor Web (E2E v2 flags ON) | `npx expo export --platform web` (ke `dist-e2e` sementara) | **LOLOS** (`4203 modules`, 43 aset) | Bundel Web termuat di Chrome tanpa galat |
| Ekspor Web (Bawaan saklar mati) | `npx expo export --platform web --clear` (`EXPO_PUBLIC_*=0`) | **LOLOS** (`4188 modules`, 43 aset) | Menjaga `dist/` lokal bersih dengan seluruh saklar draf mati |
| Keutuhan `lib/kebijakan-privasi.json` | `git diff --stat -- lib/kebijakan-privasi.json` | **LOLOS** (`0` perubahan) | Hash file sumber kebijakan identik dengan `HEAD` |
| Gerbang Rilis | `npm run periksa-gerbang-rilis` | **TERPELIHARA** | Tetap menahan rilis dengan 19 isian `[ISI]` kosong + 3 kelompok teks draf |

---

## 2. Suite Pengujian Otomatis Node (`NODE_ENV=test`, `DB_NAME=lanjut_test`, `LEWATI_TES_LUAR_REPO=1`)

### A. Paket Terfokus 20 Suite (`048`, UI v2, Keamanan Web, & DB Auth/Profil/Persetujuan)
- **Total dijalankan:** `274` tes dalam `64` suite.
- **Hasil:** **`274` LULUS, `0` gagal, `0` dilewati**.
- Mencakup:
  - `tests/perbaikan-kritis-048.test.js` (seluruh verifikasi `UX-047-001` s.d. `UX-047-004` + uji HTTP nyata `layani-web.js` dan path traversal `403`).
  - `tests/alur-masuk-v2.test.js`, `tests/akun-privasi-v2.test.js`, `tests/perbaikan-mode-gelap-039.test.js`, `tests/persetujuan-orang-tua-041.test.js`.
  - `tests/jejak-waktu-langkah-saya-v2.test.js`, `tests/jelajah-v2.test.js`, `tests/jalur-saya-v2.test.js`, `tests/rekam-jejak-v2.test.js`, `tests/navigasi-v2.test.js`, `tests/mode-gelap-v2.test.js`.
  - `tests/responsif-web-045.test.js`, `tests/web-fungsional-046.test.js`.
  - `tests/layani-web.test.js`, `tests/pengerasan-produksi.test.js`, `tests/periksa-gerbang-rilis.test.js`.
  - `tests/pengguna.test.js`, `tests/auth.test.js`, `tests/persetujuan.test.js`, `tests/persetujuan-ortu-app.test.js`.

### B. `tests/fondasi-desain-v2.test.js` (Dijalankan Terpisah)
- **Hasil:** **`29` dari `30` LULUS, `1` gagal**.
- **Rincian 1 kegagalan pra-eksis (di luar cakupan 048):** `fondasi-desain-v2.test.js:415` menolak `app/+not-found.tsx` yang ditambahkan pada `LANJUT_046` karena memakai komponen v2 di folder `app/`. Seluruh pengujian `Sentuh`, target sentuh `>= 44 pt`, kontras token, serta anti-HEX lulus.

### C. Ringkasan Lengkap `npm test` (`tests/*.test.js`)
- **Total dilaporkan `pelapor-ringkasan.js`:** `1547` tes (`210` suite) -> **`1499` LULUS**, **`42` dilewati** (`LEWATI_TES_LUAR_REPO=1` + 1 cek indeks FULLTEXT di `modul.test.js`), **`6` gagal**:
  1. `fondasi-desain-v2.test.js:415` (`app/+not-found.tsx` dari `LANJUT_046`, pra-eksis).
  2. `info-penting-tanggal.test.js:166` (`ENOENT` path historis `LANJUT_App`, pra-eksis).
  3. `kebijakan-privasi.test.js:1` (`ENOENT` path historis `LANJUT_App`, pra-eksis).
  4. `konten-banner.test.js:328` (`ENOENT` path historis `LANJUT_App`, pra-eksis).
  5–6. `server-hapus-samarkan-035.test.js:105` & `:147` (kegagalan konkurensi saat 139 berkas berjalan paralel; diverifikasi ulang secara mandiri dengan `node --test tests/server-hapus-samarkan-035.test.js` dan hasil **9/9 LULUS, `0` gagal**).
- **Kesimpulan Regresi Otomatis:** **0 kegagalan yang disebabkan perubahan `LANJUT_048`**.

---

## 3. Hasil Pengujian Browser Chrome E2E Nyata (`localhost:5500` + `localhost:4000` + `lanjut_dev`)

### Sesi E2E Utama (`verify_048_chrome.py`)
- **Header Keamanan Respons HTTP (`/daftar`, SPA fallback):**
  - `Content-Security-Policy`: memuat `default-src 'self'`, `script-src 'self'`, `style-src 'self' 'unsafe-inline'`, `frame-ancestors 'none'`, `object-src 'none'`.
  - `X-Frame-Options`: `DENY`, `X-Content-Type-Options`: `nosniff`, `Referrer-Policy`: `strict-origin-when-cross-origin`, `Permissions-Policy`: `camera=(), microphone=(), geolocation=(), payment=(), usb=()`.
  - Pelanggaran CSP di console Chrome: **`0`** (`csp_violations: []`), galat halaman: **`0`**, galat console: **`0`**, respons HTTP `5xx`: **`0`**.
- **Kebijakan Privasi (`UX-047-001`):**
  - `ModalKebijakanV2` (Light) dan `/kebijakan-privasi` (Desktop `1280×800` & Mobile `360×800`) menampilkan status `"Draf pra-rilis (belum berlaku resmi)"` tanpa satu pun `[ISI` maupun `"Wajib direview ahli hukum"`. Escape menutup modal dengan bersih.
- **Keyboard & ARIA (`UX-047-004`):**
  - `role="radio"` di `DaftarV2` & `AkunPrivasiV2` tema: tidak memancarkan `aria-selected`, merespons `ArrowDown` / `ArrowRight` secara melingkar.
  - `role="checkbox"` pada persetujuan orang tua, persetujuan privasi, kotak "Tetap masuk", `LangkahSayaV2`, dan konfirmasi `HapusAkunV2`: tombol `Space` beralih **tepat 1×** per penekanan tanpa scroll halaman dan tanpa double-toggle.
- **Manajemen Profil & Sinkronisasi (`UX-047-003`):**
  - Registrasi akun baru memilih `"Belum, aku belum tahu"` pada prodi berhasil menembus ke `Arah Saya`.
  - `/akun` (`AkunPrivasiV2`) menampilkan kartu `Akunku` sebelum `Tampilan`, baris `Kelas & Sekolah`, `Prodi impian`, `Gaya belajar`, dan `Persetujuan orang tua/wali` **read-only** (`Belum tercatat`, `0` kontrol switch/checkbox palsu).
  - Edit profil (`Nama tampilan`, prodi `"Administrasi Bisnis"`, `Gaya belajar` `"Visual"`) tersimpan via `PATCH /api/v1/pengguna/saya`, langsung muncul sinkron pada `/jalur-tujuan` (`Prodi impian · Akun & Privasi`), dan bertahan setelah `page.reload()`.
  - Pengosongan prodi (`Belum memilih / Jalur non-kuliah (opsional)` -> `null`), ganti `SMK`, dan ganti `Kinestetik` tersimpan persisten setelah reload.
- **Siklus Hidup Token & `localStorage` (`UX-047-002`):**
  - Saat `Keluar`: `auth_token`, `auth_pengguna`, dan `lanjut.kebijakan.ditunda.v1` terhapus total.
  - Saat login dengan `Tetap masuk` nonaktif (via `Space`): `auth_token` dan `auth_pengguna` tidak ditulis ke `localStorage` (hanya di memori).
  - Penghapusan akun uji lewat `/hapus-akun` UI membuang seluruh data akun dan membersihkan `localStorage`.

### Pengujian Responsif 5 Viewport (Semua `scrollWidth === clientWidth`, 0 Overflow)
| Viewport | Mode | Halaman / Keadaan Diuji | Hasil |
|---|---|---|---|
| `360 × 800` | Light | `/kebijakan-privasi`, `/akun`, & modal `Ubah profil` | Lulus (`sw=360, cw=360`) |
| `390 × 844` | Dark | `/akun` pasca-ubah SMK & kosongkan prodi | Lulus (`sw=390, cw=390`) |
| `768 × 1024` | Light | `/akun` layout tablet + rail sidebar | Lulus (`sw=768, cw=768`) |
| `1280 × 800` | Light & Dark | `/daftar`, `ModalKebijakanV2`, `/kebijakan-privasi`, `/akun`, `/jalur-tujuan`, `/langkah-saya` | Lulus (`sw=1280, cw=1280`) |
| `1440 × 900` | Dark | `/akun` wide desktop layout | Lulus (`sw=1440, cw=1440`) |

### Regresi Lintas Fitur (`verify_048_cross_regression.py`)
- **`8/8` pemeriksaan lulus:**
  - `protected_routes_redirect_ok`: akses `/akun` & `/jalur-tujuan` tanpa sesi langsung dialihkan ke `/masuk`.
  - `expired_token_scrub_redirect_ok`: token kedaluwarsa/tidak sah menerima `401`, langsung membersihkan `auth_token`, dan mengarahkan ke `/masuk`.
  - `disabled_flags_404_ok`: endpoint `/api/v1/discover` dan `/api/v1/butir-bukti` tetap mengembalikan `404`.
  - `export_data_after_profile_edit_ok`: tombol `Unduh data saya` mengunduh berkas `.json` dan menampilkan `"Berkas disiapkan."` sesudah profil diperbarui.
  - `jalur_tujuan_create_edit_ok`: menulis dan menyunting tujuan (`POST /tujuan` & `/tujuan/:id/versi`) tetap berjalan normal.
  - `browser_back_forward_ok`: `go_back()` dan `go_forward()` bekerja normal antara `/jalur-tujuan` dan `/akun`.
  - `cross_account_isolation_ok`: akun B tidak pernah melihat nama profil atau tujuan akun A.
  - `cleanup_ok` + verifikasi DB `lanjut_dev`: `REMAINING: []` (0 akun uji tertinggal).
