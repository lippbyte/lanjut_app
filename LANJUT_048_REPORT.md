# Laporan Pelaksanaan LANJUT_048 — Critical Integrity & Safety Fixes

**Proyek:** LANJUT (`LANJUT - App`)  
**Branch:** `lanjut-v2-dev`  
**Tanggal:** 30 November 2026  
**Sumber Audit:** [LANJUT_047_REPORT.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/LANJUT_047_REPORT.md) & [10-prioritized-findings.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/10-prioritized-findings.md)  

---

## 1. Executive Summary

Batch **LANJUT_048 (A0 — Safety & Integrity)** menyelesaikan ke-**4 temuan Kritis (P0)** dari audit produk & UX Web-first (`LANJUT_047`) beserta ketergantungan konsistensi langsungnya, tanpa membuka fitur yang dimatikan, tanpa melemahkan gerbang rilis, dan tanpa menyentuh konfigurasi atau API produksi:

1. **`UX-047-001` (`DONE` secara teknis aplikasi; menunggu kelengkapan eksternal hukum/PO untuk rilis publik):** Antarmuka (`/kebijakan-privasi`, `/terima-kebijakan`, langkah persetujuan `DaftarV2`, dan `ModalKebijakanV2` di Light & Dark Mode) tidak lagi membocorkan **19** penanda internal `[ISI: ...]` ataupun status internal pengembang mentah kepada pengguna, sementara sumber `lib/kebijakan-privasi.json` dibiarkan 100% utuh agar `periksa-gerbang-rilis.js` tetap memblokir build rilis hingga ahli hukum/PO mengesahkannya.
2. **`UX-047-002` (`DONE` pada seluruh lapisan penyajian repo; verifikasi infra produksi & migrasi `HttpOnly` cookie ditandai untuk tahap deploy/arsitektur berikutnya):** Seluruh titik penyajian statis Web yang dikelola repo (`serve.json` + `Dockerfile`, `server/tools/layani-web.js`, dan `server/config/nginx.conf.example`) kini mengirim header keamanan lengkap (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`), path traversal di `layani-web.js` ditolak `403`, dan sidik jari penundaan kebijakan (`useTundaKebijakan.ts`) tidak lagi menyimpan potongan token Bearer mentah serta ikut dihapus bersih oleh `hapusSesiLokal()`.
3. **`UX-047-003` (`DONE` untuk pemulihan profil & fleksibilitas opsional; ekspansi alur 3-jalur onboarding komprehensif tetap di Task 050):** Layar `Akun & Privasi` v2 (`AkunPrivasiV2.tsx`) memulihkan ringkasan profil dan dialog suntingan lengkap (`nama_tampilan`, `kelas`, `jenis_sekolah`, opsional `prodi_impian`, opsional `gaya_belajar`), menampilkan status `Persetujuan orang tua/wali` secara **hanya-baca / read-only** dari server, memungkinkan pengosongan `prodi_impian` (`null`) bagi siswa non-kuliah, menyinkronkan saringan daftar periksa saat kelas berubah, dan tetap sinkron langsung dengan `JalurSayaV2`.
4. **`UX-047-004` (`DONE`):** Komponen terpusat `Sentuh.tsx` (bersama aturan murni `lib/aksesibilitasKeyboardV2.ts`) memperbaiki aktivasi tombol `Space` pada seluruh kontrol `radio`, `checkbox`, `switch`, dan `tab` di Web tanpa scroll halaman dan tanpa double-toggle dengan `Enter` (`PressResponder`), menambahkan navigasi tombol panah (`ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight`/`Home`/`End`) di seluruh `[role="radiogroup"]`, serta menertibkan `aria-selected` agar hanya terbit pada `tab`.

---

## 2. Temuan yang Berhasil Diselesaikan

| ID | Prioritas | Judul | Status Akhir | Ringkasan Bukti Verifikasi |
|---|---|---|---|---|
| `UX-047-001` | P0 (Kritis) | Integritas Kebijakan Privasi & Pelestarian Gerbang Rilis | **DONE** | Model 4 status (`draf`/`menunggu_peninjauan`/`disetujui`/`berlaku`), 0 penanda `[ISI` pada DOM modal & `/kebijakan-privasi` (termasuk Light/Dark), 19 item inventaris tercatat, `lib/kebijakan-privasi.json` hash utuh & `periksa-gerbang-rilis` tetap memblokir |
| `UX-047-002` | P0 (Kritis) | Penguatan Header Keamanan Web & Audit Token | **DONE** | CSP + `X-Frame-Options: DENY` + `nosniff` + `Referrer-Policy` + `Permissions-Policy` konsisten di `serve.json`/`Dockerfile`/`layani-web.js`/`nginx.conf.example`; 0 pelanggaran CSP di Chrome; `useTundaKebijakan` memakai sidik jari non-reversibel & dibersihkan saat logout/401/hapus akun |
| `UX-047-003` | P0 (Kritis) | Pemulihan Manajemen Profil & Konsistensi Lintas Layar | **DONE** | `AkunPrivasiV2` memulihkan ringkasan + modal `Ubah profil`, status persetujuan orang tua/wali read-only jujur, `prodi_impian` & `gaya_belajar` opsional/dapat dikosongkan ke `null`, sinkron di `JalurSayaV2` dan bertahan setelah reload |
| `UX-047-004` | P0 (Kritis) | Aksesibilitas Papan Ketik Radio, Checkbox, Tab & ARIA | **DONE** | `Space` mengaktifkan radio/checkbox tanpa double-toggle/scroll; `Arrow` menavigasi `radiogroup` di seluruh 7 layar terkait + dialog profil; `role="radio"` bersih dari `aria-selected` yang tidak sah |

---

## 3. Perubahan Source Code

| Berkas | Jenis | Ringkasan Perubahan |
|---|---|---|
| [kebijakanPrivasi.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/kebijakanPrivasi.ts) | Modifikasi | Penambahan `StatusDokumenKebijakan`, `INVENTARIS_PENINJAUAN_KEBIJAKAN` (19 item), `STATUS_DOKUMEN_KEBIJAKAN`, `PENANDA_STATUS_SINGKAT_KEBIJAKAN`, dan penyaringan otomatis isi/butir berisi penanda `[ISI: ...]` saat dokumen belum `berlaku` |
| [KebijakanV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/KebijakanV2.tsx) | Modifikasi | Menambahkan blok catatan status `PENANDA_STATUS_SINGKAT_KEBIJAKAN` di `TerimaKebijakanV2` dengan token tema v2 (`0` HEX) |
| [DaftarV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/DaftarV2.tsx) | Modifikasi | Menambahkan kartu penanda status `PENANDA_STATUS_SINGKAT_KEBIJAKAN` di langkah `persetujuan` |
| [sesiAman.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/sesiAman.ts) | Modifikasi | Menambahkan `KUNCI_TUNDA_KEBIJAKAN` dan sidik jari searah `tandaSesiNonReversibel()` sebagai sumber tunggal |
| [useTundaKebijakan.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useTundaKebijakan.ts) | Modifikasi | Mengganti `token.slice(-16)` dengan `tandaSesiNonReversibel(token)` agar fragmen Bearer token tidak pernah ditulis ke `localStorage` |
| [auth.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/api/auth.ts) | Modifikasi | Menghapus `KUNCI_TUNDA_KEBIJAKAN` bersamaan dengan `KUNCI_PENGGUNA` dalam `hapusSesiLokal()` |
| [akunPrivasiV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/akunPrivasiV2.ts) | Modifikasi | Menambahkan `TEKS_PROFIL_AKUN_V2`, `statusPendampingAkun()`, `labelSekolahProfilV2()`, `validasiProfilV2()`, dan `buatMuatanUbahProfilV2()` sambil menjaga `teksTetapAkunPrivasiV2 <= 40` kata |
| [AkunPrivasiV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/AkunPrivasiV2.tsx) | Modifikasi | Memulihkan tampilan profil lengkap, status persetujuan orang tua/wali read-only di kartu `Akunku`, tombol `Ubah profil`, dan `DialogUbahProfilV2` dengan saringan kelas ter-sinkron |
| [aksesibilitasKeyboardV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/aksesibilitasKeyboardV2.ts) | Baru | Logika murni `perluAktivasiSpasiKustom()`, `indeksSasaranPanahRadio()`, `nilaiAriaSelectedV2()`, `nilaiAriaCheckedV2()` |
| [Sentuh.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/v2/Sentuh.tsx) | Modifikasi | Handler keyboard Web (`Space`, `Arrow*`/`Home`/`End` pada `[role="radiogroup"]`), `e.preventDefault()`, serta pemfilteran `aria-selected`/`aria-checked` yang valid secara WAI-ARIA |
| [fondasi-desain-v2.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/fondasi-desain-v2.test.js) | Modifikasi | Penyesuaian ekspektasi atribut ARIA terfilter (`ariaSelected`/`ariaChecked`) pada `Sentuh.tsx` |
| [jejak-waktu-langkah-saya-v2.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/jejak-waktu-langkah-saya-v2.test.js) | Modifikasi | Penyesuaian ekspektasi atribut `aria-checked={ariaChecked}` dan `accessibilityState` pada `Sentuh.tsx` |
| [perbaikan-kritis-048.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/perbaikan-kritis-048.test.js) | Baru | Suite regresi khusus `LANJUT_048` mencakup seluruh 4 temuan P0 + uji HTTP server statis & path traversal |
| [draf-teks-akun-privasi-v2.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/draf-teks-akun-privasi-v2.md) | Modifikasi | Menambahkan §4 dokumentasi draf teks pemulihan profil di kartu `Akunku` |

---

## 4. Perubahan Konfigurasi

| Berkas Konfigurasi | Perubahan | Tujuan |
|---|---|---|
| [serve.json](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/serve.json) *(baru)* | Aturan header keamanan global & Cache-Control statis/`index.html` untuk `serve@14` | Memastikan container Docker Web menyajikan CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, dan COOP |
| [Dockerfile](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/Dockerfile) | Menyalin `serve.json` ke `/app/serve.json` dan menjalankan `serve -s dist -c /app/serve.json -l ${PORT:-3000}` | Mengaktifkan header keamanan di image Docker produksi tanpa membocorkan `serve.json` ke `dist/` |
| [layani-web.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tools/layani-web.js) | Memasang `buatHeaderKeamananWeb()` serta `selesaikanJalurAman()` untuk mencegah escape direktori `..` | Menyamakan header keamanan di server pratinjau lokal/LAN serta mencegah path traversal |
| [nginx.conf.example](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/config/nginx.conf.example) | Menambahkan CSP, `Referrer-Policy`, `Permissions-Policy`, COOP, serta mengulang seluruh header di blok `location ~*` & `location = /index.html` | Mencegah kehilangan header di level `location` Nginx sekaligus menyelaraskan template produksi |

*(Seluruh saklar fitur nonaktif di `app.config.ts`, `eas.json`, `server/.env`, dan `.env` produksi tetap **MATI** dan tidak diubah.)*

---

## 5. Perubahan Database

- **Tidak ada perubahan skema maupun migrasi database.**
- Kolom yang sudah ada pada tabel `pengguna` (`nama_tampilan`, `kelas`, `jenis_sekolah`, `prodi_tujuan`, `gaya_belajar`) di `lanjut_test` dan `lanjut_dev` mendukung `NULL` secara native via `PATCH /api/v1/pengguna/saya`.
- Seluruh akun pengujian E2E sementara (`uji_w048_%`) di `lanjut_dev` telah dihapus permanen hingga `REMAINING: []`.

---

## 6. Privacy Policy Integrity

- Rincian implementasi penuh tercatat pada [01-privacy-policy-integrity.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/01-privacy-policy-integrity.md), termasuk tabel inventaris **19** item (`INV-01` s.d. `INV-19`) yang menunggu keputusan ahli hukum dan Product Owner.
- `lib/kebijakan-privasi.json` tetap 100% identik dengan `HEAD`; halaman `/kebijakan-privasi`, `/terima-kebijakan`, dan `ModalKebijakanV2` (termasuk Mode Terang `<IsiKebijakan />` dan Mode Gelap `<IsiKebijakanV2 />`) menyaring otomatis seluruh baris placeholder dan selalu menampilkan banner status jujur `"Draf pra-rilis (belum berlaku resmi)"`.
- `npm run periksa-gerbang-rilis` tetap gagal secara sengaja (exit non-zero bila dipicu pada build rilis) terhadap 19 isian `[ISI]` kosong dan 3 kelompok teks draf sampai keputusan hukum & PO dicatat resmi.

---

## 7. Security Hardening

- Rincian audit seluruh lapis penyajian Web dan siklus hidup token tercatat pada [02-web-security-hardening.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/02-web-security-hardening.md).
- Kebijakan CSP (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src ...; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`) telah diaudit terhadap `dist/index.html` aktual dan terbukti menimbulkan **`0` pelanggaran CSP** di Chrome selama alur registrasi, login, profil, kebijakan, ekspor, dan penghapusan akun.
- Fragmen Bearer token (`token.slice(-16)`) dihilangkan dari `localStorage` via sidik jari FNV-1a searah (`tandaSesiNonReversibel`) pada `useTundaKebijakan.ts`, serta dibersihkan penuh oleh `hapusSesiLokal()` ketika logout (`keluar`), sesi ditolak `401` (`akhiriSesi`), dan hapus akun (`selesaiHapusAkun`).

---

## 8. Profile Management Integrity

- Rincian implementasi tercatat pada [03-profile-integrity.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/03-profile-integrity.md).
- Kartu `Akunku` di `/akun` kini menampilkan `Kelas & Sekolah`, `Prodi impian`, `Gaya belajar`, dan `Persetujuan orang tua/wali` secara **hanya-baca** langsung dari `GET /api/v1/persetujuan/saya`.
- Modal `Ubah profil` memakai komponen v2 murni, menjaga `prodi_impian` dan `gaya_belajar` opsional/nullable, memvalidasi `jenis_sekolah` untuk kelas 10–12 (dan otomatis `SMP` untuk 7–9), menyinkronkan saringan daftar periksa saat kelas berubah, serta mengirim pembaruan **parsial** agar data lain akun (`minat_rumpun`, `mapel_pilihan`, `kesiapan_ujian`) tidak pernah tertimpa.
- Rujukan kartu `'Prodi impian · Akun & Privasi'` di `JalurSayaV2` kini konsisten dengan data yang tampil dan dapat disunting di `Akun & Privasi`.

---

## 9. Keyboard Accessibility

- Rincian implementasi tercatat pada [04-keyboard-accessibility.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/04-keyboard-accessibility.md).
- Penekanan `Space` pada kontrol Web v2 ber-peran `radio`, `checkbox`, `switch`, dan `tab` mengaktifkan komponen tepat 1× tanpa scroll default halaman dan tanpa bentrok double-toggle dengan `Enter` pada RNW `PressResponder`.
- Seluruh `[role="radiogroup"]` mendukung navigasi panah (`ArrowDown`/`ArrowRight`/`ArrowUp`/`ArrowLeft`/`Home`/`End`) melingkar dengan fokus yang berpindah ke opsi sasaran.
- Atribut `aria-selected` hanya diterbitkan pada `role="tab"`, sedangkan `role="radio"`, `checkbox`, dan `switch` menerbitkan `aria-checked`.

---

## 10. Regression Testing

- Rincian hasil lengkap tercatat pada [05-regression-results.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/05-regression-results.md).
- `.\node_modules\.bin\tsc.cmd --noEmit`: **0 galat** (`TSC_EXIT=0`).
- Paket terfokus 20 suite (`perbaikan-kritis-048.test.js`, v2 UI suites, Web security suites, release gate, serta backend DB `auth`/`pengguna`/`persetujuan` pada `lanjut_test`): **274 / 274 LULUS**.
- `tests/fondasi-desain-v2.test.js` standalone: **29 / 30 LULUS**, 1 gagal pra-eksis pada `app/+not-found.tsx` (dari `LANJUT_046`).
- `npm test` menyeluruh (`tests/*.test.js` dengan `LEWATI_TES_LUAR_REPO=1`): **1499 LULUS / 1547 total** (**42 dilewati** aset luar repo/FULLTEXT, **6 gagal pra-eksis/konkurensi**: `fondasi-desain-v2:415`, 3 path historis `LANJUT_App`, dan 2 timeout konkurensi `server-hapus-samarkan-035` yang lulus **9/9** saat dijalankan mandiri). **0 kegagalan akibat `LANJUT_048`.**

---

## 11. Hasil Browser E2E

Verifikasi dijalankan di Google Chrome headless nyata terhadap `http://localhost:5500` (`layani-web.js` + bundel `expo export --platform web`) dan API lokal `http://localhost:4000` (`lanjut_dev`):
- **Layar & Alur Lulus 100%:** `/daftar` (panah radio + spasi checkbox tanpa scroll + modal kebijakan + `Escape` + opsi non-kuliah), `/kebijakan-privasi` (desktop & mobile 0 `[ISI`), `/akun` (alihan Mode Gelap via panah keyboard, baca status persetujuan read-only, ubah & muat ulang profil, kosongkan prodi + ganti SMK, `Unduh data saya`), `/jalur-tujuan` (sinkronisasi prodi & buat/ubah tujuan), `/langkah-saya` (`Space` checkbox), `Keluar` & `Tetap masuk = false` (pembersihan `localStorage`), pengalihan rute terproteksi & token `401` kedaluwarsa, navigasi Back/Forward, isolasi lintas akun, dan hapus akun UI.
- **5 Viewport Lintas Light & Dark Mode:** `360×800`, `390×844`, `768×1024`, `1280×800`, dan `1440×900` seluruhnya menunjukkan `scrollWidth === clientWidth` (`0` overflow horizontal), `0` pelanggaran CSP, dan `0` galat HTTP `5xx`.

---

## 12. Bukti Sebelum dan Sesudah

| Skenario | Sebelum (`LANJUT_047`) | Sesudah (`LANJUT_048`) | Verifikasi Visual |
|---|---|---|---|
| Modal Kebijakan (1280 Light) | [25-modal-kebijakan-open-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/evidence/screenshots/25-modal-kebijakan-open-1280-light.png) | [01-modal-kebijakan-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/01-modal-kebijakan-1280-light.png) | Banner `"Draf pra-rilis (belum berlaku resmi)"` jelas, 0 `[ISI` |
| Halaman Kebijakan (1280 & 360 Light) | [17-personaA-kebijakan-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/evidence/screenshots/17-personaA-kebijakan-1280-light.png) | [02-kebijakan-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/02-kebijakan-1280-light.png), [03-kebijakan-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/03-kebijakan-360-light.png) | 0 `[ISI`, tata letak baca bersih tanpa overflow di 1280 & 360 px |
| Akun & Privasi (1280 Dark — Sebelum vs Sesudah Sunting Profil) | [16-personaA-akun-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/evidence/screenshots/16-personaA-akun-1280-dark.png) | [04-akun-before-edit-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/04-akun-before-edit-1280-dark.png), [05-akun-after-edit-prodi-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/05-akun-after-edit-prodi-1280-dark.png) | Kelas, Sekolah, Prodi impian, Gaya belajar, status Izin Orang Tua/Wali read-only, & tombol `Ubah profil` pulih lengkap |
| Sinkronisasi `Jalur Saya` (1280 Dark) | [15-personaA-jalur-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/evidence/screenshots/15-personaA-jalur-1280-light.png) | [06-jalur-saya-synced-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/06-jalur-saya-synced-1280-dark.png) | Kartu `Administrasi Bisnis` · `Prodi impian · Akun & Privasi` langsung sinkron |
| Responsif 360, Modal Mobile 360, 390, 768, 1440 | *Belum ada editor profil di `AkunPrivasiV2`* | [07-akun-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/07-akun-360-light.png), [08-modal-edit-profil-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/08-modal-edit-profil-360-light.png), [09-akun-390-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/09-akun-390-dark.png), [10-akun-768-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/10-akun-768-light.png), [11-akun-1440-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/fixes-048/evidence/screenshots/11-akun-1440-dark.png) | Seluruh 5 viewport tampil utuh tanpa terpotong |

---

## 13. Temuan yang Belum Selesai

- **22 temuan P1–P3 (`UX-047-005` s.d. `UX-047-026`)** sengaja **tidak** dikerjakan karena berada di luar cakupan `LANJUT_048` (Batch A0 khusus P0 Safety & Integrity).
- **Isi Hukum Kebijakan Privasi (19 `[ISI]` + status rilis):** masih berstatus **belum lengkap secara legal** dan menunggu pengesahan Product Owner serta ahli hukum eksternal (`periksa-gerbang-rilis` tetap memblokir).
- **4 kegagalan test suite pra-eksis non-048:** `fondasi-desain-v2.test.js:415` (`app/+not-found.tsx` dari `LANJUT_046`) serta 3 referensi path folder lama `LANJUT_App` pada `info-penting-tanggal.test.js`, `kebijakan-privasi.test.js`, dan `konten-banner.test.js` dibiarkan tidak diubah karena berada di luar cakupan 048.

---

## 14. Risiko yang Masih Terbuka

1. **Penyimpanan Bearer Token pada Web (`localStorage`):** Meskipun CSP telah diperketat (`script-src 'self'`), sesi persisten (`Tetap masuk`) di Web masih menyimpan Bearer token melalui `AsyncStorage` (`localStorage`). Serangan XSS jika suatu saat muncul tetap berisiko membaca token hingga migrasi sesi Web ke **`HttpOnly` Cookie** dilakukan.
2. **Header Infrastruktur Produksi Aktual:** Header yang ditambahkan pada `serve.json`, `Dockerfile`, dan `nginx.conf.example` telah diuji lokal, namun konfigurasi proxy produksi aktual (TLS/HSTS/domain API pada `connect-src`) belum terverifikasi sebelum deployment live.
3. **Alur Registrasi & Konsent Pengguna di Bawah 18 Tahun (Release Blocker Hukum):** Gerbang usia dan persetujuan orang tua di `DaftarV2` hanya memeriksa state klien tanpa mengirim catatan ke server (mengikuti keputusan historis `LANJUT_041` dan pertanyaan hukum terbuka di `docs/pertanyaan-peninjau-hukum-041.md`). Pada `AkunPrivasiV2`, status persetujuan orang tua/wali kini jujur menampilkan catatan server (`Belum tercatat` / `Sudah tercatat`), yang berarti ahli hukum tetap harus memutuskan kecukupan mekanisme persetujuan bawah umur sebelum rilis publik (ditandai sebagai **release blocker hukum**, tidak dikarang oleh klien).

---

## 15. Keputusan yang Membutuhkan Product Owner

1. **Pengisian & Pengesahan 19 Item Kebijakan Privasi (`INV-01` s.d. `INV-19`):** Badan hukum pengelola, alamat, kontak resmi/DPO, konfirmasi penyedia AI/email/cloud, retensi log, dan aturan hak cipta modul.
2. **Keputusan Hukum Persetujuan Bawah 18 Tahun:** Apakah konfirmasi lokal saat `/daftar` memadai untuk akun dasar (tanpa AI), atau seluruh akun di bawah 18 tahun wajib persetujuan orang tua/wali terverifikasi server sejak awal.
3. **Domain API & Konfigurasi Reverse Proxy Produksi:** Menetapkan origin API produksi final pada aturan CSP Nginx/hosting bila frontend dan API tidak berada di origin yang sama.
4. **Persetujuan Salinan Draf Teks `TEKS_PROFIL_AKUN_V2`:** Peninjauan Khalifa pada bagian §4 `docs/draf-teks-akun-privasi-v2.md` sebelum menyalakan saklar v2 di build produksi.

---

## 16. Rekomendasi Pekerjaan Berikutnya

1. **Task 049 / A1 (P1 High-Impact UX & Accessibility):** Fokuskan pada pelurusan label tombol vs halaman (mis. `/akun` vs `"Profil Saya"`), fokus keyboard modal/skip-link/contrast minor, serta perapian temuan P1 dari `LANJUT_047`.
2. **Task 050 (Product Flow Non-Kuliah & Multi-Jalur):** Rancang ulang pengalaman onboarding `DaftarV2` dan beranda bagi siswa jalur *Bekerja* & *Wirausaha* secara menyeluruh.
3. **Tahap Infra / Security Fase Lanjutan:** Verifikasi header HTTP + HSTS di staging/produksi aktual serta rancang migrasi token sesi Web ke **`HttpOnly; Secure; SameSite` cookies** bersama rotasi token.
