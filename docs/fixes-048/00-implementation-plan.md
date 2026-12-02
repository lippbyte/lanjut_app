# Rencana Implementasi LANJUT_048 — Critical Integrity & Safety Fixes

- **Tanggal:** 30 November 2026
- **Branch:** `lanjut-v2-dev`
- **Target Ruang Lingkup:** 4 temuan **Kritis (P0)** dari `LANJUT_047` (`UX-047-001` s.d. `UX-047-004`) + dependensi konsistensi langsung.
- **Prinsip Non-Regresi & Batasan Keras:**
  - Saklar fitur tetap **MATI** (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `SMTP=false`, `GOOGLE=false`).
  - `lib/kebijakan-privasi.json` **TIDAK** diubah (menjaga gerbang rilis `periksa-gerbang-rilis.js` tetap memblokir rilis hingga 19 `[ISI: ...]` disahkan ahli hukum/PO).
  - `.env` produksi tidak disentuh; pengujian DB hanya via `lanjut_test` (automated test) dan `lanjut_dev` (Chrome E2E dengan pembersihan total akun uji).
  - Layar v1 (`AkunScreen.tsx`, `KebijakanPrivasiScreen.tsx`, `TerimaKebijakan.tsx`) tetap kompatibel dan bebas impor `theme/v2`.
  - Tidak menambah dependensi npm baru dan tidak memigrasi Bearer token ke `HttpOnly` cookie pada batch ini.

---

## Ringkasan Daftar Berkas yang Akan Diubah / Ditambahkan

| Berkas | Tujuan Perubahan | Temuan |
|---|---|---|
| `LANJUT - App/lib/kebijakanPrivasi.ts` | Model status eksplisit (`draf` \| `menunggu_peninjauan` \| `disetujui` \| `berlaku`), deteksi `adaIsianKosong`, penyaringan otomatis isi/butir berisi penanda belum terisi pada output UI, inventaris peninjauan hukum 19 item, tanpa menyentuh `lib/kebijakan-privasi.json` | `UX-047-001` |
| `LANJUT - App/components/screens/v2/KebijakanV2.tsx` | Menampilkan lencana status dokumen yang jujur dan konsisten pada `/kebijakan-privasi` & `/terima-kebijakan` serta menyembunyikan teks placeholder dari pengguna akhir | `UX-047-001` |
| `LANJUT - App/components/screens/v2/DaftarV2.tsx` | Menampilkan penanda status dokumen singkat pada langkah `persetujuan` dan konsistensi status di `ModalKebijakanV2` | `UX-047-001` |
| `LANJUT - App/serve.json` *(baru)* & `LANJUT - App/Dockerfile` | Konfigurasi header keamanan HTTP Web statis (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`) untuk `serve -s dist` | `UX-047-002` |
| `LANJUT - App/server/tools/layani-web.js` | Memasang header keamanan HTTP Web yang konsisten serta validasi path traversal (`path.relative`) | `UX-047-002` |
| `LANJUT - App/server/config/nginx.conf.example` | Menambahkan `Content-Security-Policy`, `Referrer-Policy`, dan `Permissions-Policy` agar selaras antara dev, Docker, dan template produksi | `UX-047-002` |
| `LANJUT - App/hooks/useTundaKebijakan.ts` & `LANJUT - App/api/auth.ts` | Menghilangkan penyimpanan potongan token (`token.slice(-16)`) di `AsyncStorage` (`localStorage`) dengan sidik jari non-reversibel serta memastikan kunci `lanjut.kebijakan.ditunda.v1` ikut dibersihkan saat `hapusSesiLokal()` (logout/401/hapus akun) | `UX-047-002` |
| `LANJUT - App/lib/akunPrivasiV2.ts` & `LANJUT - App/docs/draf-teks-akun-privasi-v2.md` | Menambahkan label/teks draf manajemen profil (`nama_tampilan`, `kelas`, `jenis_sekolah`, `prodi_impian` opsional, `gaya_belajar` opsional) & status persetujuan orang tua/wali **read-only**, sambil menjaga batas kata layar utama `<= 40` dan sinkronisasi dokumen draf | `UX-047-003` |
| `LANJUT - App/components/screens/v2/AkunPrivasiV2.tsx` | Memulihkan tampilan profil lengkap + dialog ubah profil (integrasi `useUbahProfil`, `useProdi`, `useSaringDaftarPeriksa`) & status persetujuan orang tua/wali read-only yang jujur di kartu `Akunku` | `UX-047-003` |
| `LANJUT - App/components/screens/v2/Sentuh.tsx` | Dukungan tombol `Space` di Web untuk `radio`, `checkbox`, `switch`, dan `tab` (tanpa double-toggle dengan `Enter` RNW `PressResponder`, dan mencegah scroll default), navigasi panah (`ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight`/`Home`/`End`) di dalam `radiogroup`, serta emisi `aria-selected` khusus untuk `peran === 'tab'` | `UX-047-004` |
| `LANJUT - App/server/tests/fondasi-desain-v2.test.js` & `LANJUT - App/server/tests/perbaikan-kritis-048.test.js` *(baru)* | Menyesuaikan ekspektasi ARIA `aria-selected` khusus tab di `fondasi-desain-v2.test.js` + menambahkan suite regresi penuh 048 | Semua P0 |
| `LANJUT - App/docs/fixes-048/*` & `LANJUT - App/LANJUT_048_REPORT.md` *(baru)* | Dokumentasi teknis per temuan, inventaris peninjauan, bukti screenshot sebelum/sesudah 5 viewport (Light & Dark), hasil regresi, dan laporan akhir | Audit Trail |

---

## Rencana Teknis per Temuan Kritis

### 1. UX-047-001 — Integritas Kebijakan Privasi & Pelestarian Gerbang Rilis
- **Akar Masalah:** `lib/kebijakanPrivasi.ts` mengekspor mentah `STATUS_KEBIJAKAN` (`"DRAF — belum berlaku..."`) dan `ISI_KEBIJAKAN` (19 penanda `[ISI: ...]`) langsung ke layar pengguna (`/kebijakan-privasi`, `/terima-kebijakan`, dan `ModalKebijakanV2`).
- **Solusi Terukur:**
  1. Membiarkan `lib/kebijakan-privasi.json` **100% utuh** agar `server/tools/periksa-gerbang-rilis.js`, `kebijakan-privasi.test.js`, `perbaikan-mode-gelap-039.test.js`, dan `persetujuan-orang-tua-041.test.js` tetap valid dan **gerbang rilis tetap memblokir build produksi** sampai seluruh 19 `[ISI: ...]` diselesaikan tim hukum/PO.
  2. Meng-upgrade `lib/kebijakanPrivasi.ts`:
     - Mendefinisikan status eksplisit `'draf' | 'menunggu_peninjauan' | 'disetujui' | 'berlaku'`.
     - Menyediakan fungsi pemindai internal (`adaIsianKosong`) dan eksport terstruktur `INVENTARIS_PENINJAUAN_KEBIJAKAN` (19 item beserta letak & deskripsi keputusan yang dibutuhkan) untuk ditinjau di dokumentasi tanpa membocorkannya ke layar siswa.
     - Saat status bukan `'berlaku'`:
       - `STATUS_KEBIJAKAN` menampilkan pemberitahuan status pra-rilis yang jelas dalam Bahasa Indonesia (bahwa dokumen masih draf pengembangan, belum berlaku mengikat, dan identitas pengelola/penyedia resmi sedang dalam verifikasi hukum).
       - `PENANDA_STATUS_SINGKAT_KEBIJAKAN` diekspor untuk kartu persetujuan di `DaftarV2.tsx` dan `TerimaKebijakanV2`.
       - `RINGKASAN_KEBIJAKAN` dan `ISI_KEBIJAKAN` menyaring bersih paragraf/butir yang masih berisi penanda `[ISI: ...]` dan menyisipkan catatan netral terpadu pada bagian terdampak sehingga **0** karakter `[ISI` maupun placeholder mentah pernah ter-render ke DOM atau UI (`KebijakanV2.tsx`, `KebijakanPrivasiScreen.tsx`, `DaftarV2.tsx` Light & Dark).

### 2. UX-047-002 — Penguatan Keamanan Web & Audit Siklus Hidup Token
- **Akar Masalah:** Lapisan statis Web (`layani-web.js`, `Dockerfile`/`serve -s dist`) tidak mengirim header keamanan HTTP (`Content-Security-Policy`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), template `nginx.conf.example` belum memiliki CSP/Referrer-Policy/Permissions-Policy, `layani-web.js` belum memiliki penjaga `path.relative` traversal yang tegas, serta `useTundaKebijakan.ts` menyimpan `token.slice(-16)` di `AsyncStorage` (`localStorage`) dan tidak dibersihkan oleh `hapusSesiLokal()`.
- **Solusi Terukur:**
  1. Mengaudit bundel `dist/index.html` aktual: skrip dimuat eksternal via `/_expo/static/js/web/entry-*.js` (`script-src 'self'`), sedangkan reset Expo & `react-native-web` menyuntikkan `<style>` runtime (`style-src 'self' 'unsafe-inline'`), font TTF lokal & data URI (`font-src 'self' data:`), ikon/maskot lokal & blob (`img-src 'self' data: blob:`).
  2. Menerapkan header konsisten across `serve.json` (untuk `Dockerfile` `serve -s dist -c serve.json`), `server/tools/layani-web.js`, dan `server/config/nginx.conf.example`:
     - `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self' http://localhost:4000 http://127.0.0.1:4000 https:; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` (pada `nginx.conf.example` disesuaikan dengan proxy `/api/` same-origin + catatan bila memakai subdomain terpisah).
     - `X-Content-Type-Options: nosniff`
     - `X-Frame-Options: DENY`
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
     - `Cross-Origin-Opener-Policy: same-origin-allow-popups`
  3. Di `layani-web.js`, memvalidasi path dengan `path.resolve` + `path.relative(distDir, filePath)` (menolak escape `..` dengan HTTP 403/404 tanpa bocor stack trace).
  4. Di `hooks/useTundaKebijakan.ts` & `api/auth.ts`: mengganti penyimpanan `token.slice(-16)` menjadi sidik jari FNV-1a non-reversibel (tidak pernah menulis fragmen Bearer token ke `localStorage`), serta menghapus kunci `lanjut.kebijakan.ditunda.v1` di `hapusSesiLokal()` saat logout, sesi 401 berakhir, atau penghapusan akun. Mendokumentasikan analisis risiko `localStorage` dan rencana `HttpOnly` cookie fase lanjutan.

### 3. UX-047-003 — Pemulihan Manajemen Profil & Konsistensi Lintas Layar
- **Akar Masalah:** `AkunPrivasiV2.tsx` hanya menampilkan nama/username/email tanpa menampilkan atau memungkinkan pengeditan `kelas`, `jenis_sekolah`, `prodi_impian` (opsional), `gaya_belajar` (opsional), dan status persetujuan orang tua/wali; sementara `JalurSayaV2.tsx` tetap merujuk `'Prodi impian · Akun & Privasi'`.
- **Solusi Terukur:**
  1. Mempertahankan urutan kartu wajib di `AkunPrivasiV2.tsx` (`Akunku` -> `Tampilan` -> `Datamu` -> `Hapus akun` -> `Keluar`), kepatuhan token 100% (`0` HEX langsung), dan penggunaan eksklusif komponen v2 (`Sentuh`, `Tombol`, `Isian`, `Pilihan`, `DialogV2`, `PesanStatus`, `Ikon`).
  2. Di dalam kartu `Akunku`:
     - Menampilkan ringkasan profil terbaca jelas: `Kelas · Sekolah`, `Prodi impian (opsional)` (tersinkron nama prodi dari `useProdi()` dan fallback `Belum dipilih`), `Gaya belajar (opsional)` (dari `labelGayaBelajar`), dan **Status izin pendamping / orang tua-wali** (`Sudah tercatat` vs `Belum tercatat`, bersifat **hanya-baca / read-only** langsung dari `usePersetujuan().data` — tidak dapat diubah atau dipalsukan pengguna di klien).
     - Menyediakan tombol `Ubah profil` yang membuka `DialogV2` formulir edit lengkap untuk `nama_tampilan`, `kelas`, `jenis_sekolah` (otomatis `SMP` untuk kelas 7–9, pilihan `SMA`/`SMK`/`MA` wajib saat kelas 10–12), `prodi_impian` (**opsional** dengan pilihan eksplisit mengosongkan ke `null` / `Belum dipilih` bagi siswa jalur non-kuliah), dan `gaya_belajar` (**opsional** dengan pilihan `Belum dipilih`).
  3. Mengirimkan **hanya medan profil yang diedit** ke `useUbahProfil()` (`PATCH /api/v1/pengguna/saya`) sehingga medan lain (`minat_rumpun`, `mapel_pilihan`, `kesiapan_ujian`, `email`) terjaga utuh, menyelaraskan `useSaringDaftarPeriksa` saat `kelas` berubah (sesuai `AkunScreen.tsx` v1), serta memverifikasi sinkronisasi langsung di `JalurSayaV2.tsx`.
  4. Menjaga kompatibilitas tes regresi lama: menghormati aturan `alur-masuk-v2.test.js:374` (tidak memakai substring terlarang di `components/screens/v2/*`), `akun-privasi-v2.test.js` (`<= 40` kata tetap di `teksTetapAkunPrivasiV2`, sinkronisasi `docs/draf-teks-akun-privasi-v2.md`, larangan `"Jalur Saya"`).

### 4. UX-047-004 — Aksesibilitas Keyboard Radio, Checkbox, Switch, Tab & ARIA
- **Akar Masalah:** `PressResponder` pada `react-native-web` v0.21.2 hanya memicu `onPress` untuk tombol `Space` bila DOM `role === 'button'` atau `<button>`. Akibatnya seluruh `Sentuh` ber-peran `radio`, `checkbox`, `switch`, dan `tab` mengabaikan `Space` dan justru menggulirkan halaman; belum ada navigasi tombol panah di `radiogroup`; serta `aria-selected` terpancar di elemen non-tab.
- **Solusi Terukur:**
  1. Di `components/v2/Sentuh.tsx` (khusus `Platform.OS === 'web'` agar Android/iOS native tidak terdampak):
     - Menambahkan handler `onKeyDown` Web:
       - Untuk tombol `Space` (`e.key === ' ' || e.key === 'Spacebar'`) ketika `!mati`, `!e.repeat`, dan `peran` bukan `'button'` & bukan `'link'` (`radio`, `checkbox`, `switch`, `tab`): memanggil `e.preventDefault()`, `e.stopPropagation()`, dan memicu `onPress()` tepat satu kali. Tombol `Enter` dibiarkan ditangani secara native oleh `PressResponder` sehingga **0 risiko double-toggle**.
       - Untuk `peran === 'radio'` di dalam kontainer `[role="radiogroup"]`: mendukung `ArrowDown`/`ArrowRight` (maju melingkar), `ArrowUp`/`ArrowLeft` (mundur melingkar), `Home` (pertama), dan `End` (terakhir) di antara radio aktif (melewati `[aria-disabled="true"]`), memanggil `e.preventDefault()`, memindahkan fokus DOM, serta memilih opsi sasaran.
  2. Memperbaiki konsistensi atribut ARIA di `Sentuh.tsx`: memancarkan `aria-selected={peran === 'tab' ? terpilih : undefined}` dan `aria-checked={peran === 'radio' || peran === 'checkbox' || peran === 'switch' ? dicentang : undefined}` sehingga seluruh `role="radio"` / `role="checkbox"` / `role="link"` tetap valid secara WAI-ARIA tanpa merusak kontrak prop `terpilih`/`dicentang` pada pemanggil maupun tes `039`/`037`. Memperbarui pemeriksaan string `aria-selected` di `server/tests/fondasi-desain-v2.test.js` agar mencerminkan aturan ARIA tab yang benar.

---

## Analisis Risiko Regresi & Strategi Verifikasi

| Risiko | Dampak Bila Terjadi | Mitigasi |
|---|---|---|
| `perbaikan-mode-gelap-039.test.js` gagal karena perubahan `KebijakanV2` atau `lib/kebijakan-privasi.json` | Suite 039 merah | Membiarkan `lib/kebijakan-privasi.json` identik byte-per-byte dengan `HEAD` dan menjaga struktur penggunaan ekspor `ISI_KEBIJAKAN`, `RINGKASAN_KEBIJAKAN`, `STATUS_KEBIJAKAN` di `KebijakanV2.tsx` serta `DaftarV2.tsx` |
| `alur-masuk-v2.test.js:374` gagal karena string `ortu`/`/persetujuan` di layar v2 | Suite 030 merah | Pemetaan status persetujuan pendamping dilakukan di `lib/akunPrivasiV2.ts` dengan penamaan bersih tanpa menyentuh `/persetujuan` atau kata `ortu` di `components/screens/v2/*` |
| `akun-privasi-v2.test.js` gagal karena kata > 40 atau teks belum ada di `docs/draf-teks-akun-privasi-v2.md` | Suite 037 merah | Mempertahankan teks tetap utama `teksTetapAkunPrivasiV2` <= 40 kata dan menyelaraskan `docs/draf-teks-akun-privasi-v2.md` untuk setiap kunci di `TEKS_AKUN_PRIVASI_V2` |
| Double-toggle keyboard pada `Space` atau `Enter` di `Sentuh` | Checkbox/radio berbalik 2× atau halaman tergulir | `Space` hanya ditangani di `onKeyDown` untuk peran selain `button`/`link` (di mana `PressResponder` RNW melewati `Space`), disertai guard `!e.repeat` dan pengujian nyata di Chrome DOM |
| CSP memblokir font/style/API `react-native-web` | Blank screen atau API call gagal di Chrome | Audit `dist/index.html`, uji nyata di Chrome via `layani-web.js` + backend lokal (`localhost:4000`) & cek 0 pelanggaran CSP di console Chrome |

### Rencana Pengujian Akhir
1. `.\node_modules\.bin\tsc.cmd --noEmit` (TypeScript strict check).
2. Suite test Node App + Server (`NODE_ENV=test DB_NAME=lanjut_test LEWATI_TES_LUAR_REPO=1`), termasuk suite baru `server/tests/perbaikan-kritis-048.test.js` dan `npm run periksa-gerbang-rilis`.
3. Pengujian Browser Chrome nyata terhadap backend + `lanjut_dev` & `layani-web.js` pada 5 viewport (`360×800`, `390×844`, `768×1024`, `1280×800`, `1440×900`) dalam Mode Terang & Mode Gelap:
   - Pendaftaran + `/kebijakan-privasi` & `ModalKebijakanV2` (verifikasi 0 `[ISI`, 0 error CSP/console).
   - Keyboard navigation `Tab` + `Space` + `ArrowDown/Up/Left/Right` + anti-double-toggle di `DaftarV2`, `AkunPrivasiV2`, `LangkahSayaV2`.
   - Manajemen profil lengkap + reload persistensi + sinkronisasi `JalurSayaV2` + verifikasi status persetujuan orang tua/wali read-only.
   - Audit `localStorage` sebelum/sesudah logout & hapus akun uji (`0` sisa akun/data uji di `lanjut_dev`).
4. Pengambilan screenshot Sebelum/Sesudah ke `docs/fixes-048/evidence/screenshots/`.

---

## Ketergantungan Eksternal (Di Luar Kendali Kode 048)
1. **Pengisian & Pengesahan Hukum 19 Bagian Kebijakan Privasi (`UX-047-001`):** Tim hukum/PO (Khalifa) wajib mengisi identitas pengelola, penyedia model & server, periode retensi, prosedur penghapusan pihak ketiga, dan kontak resmi sebelum merilis ke publik (`periksa-gerbang-rilis` tetap sengaja memblokir rilis hingga selesai).
2. **Verifikasi Header Produksi & TLS (`UX-047-002`):** Infrastruktur reverse proxy/Nginx/Railway produksi aktual tetap harus diverifikasi setelah deploy agar HSTS, TLS, dan domain CSP produksi sesuai.
3. **Pengalaman Jalur Bekerja/Wirausaha Menyeluruh (`UX-047-003`):** Pembahasan onboarding multi-tujuan & kurikulum non-kuliah tetap berada pada cakupan **Task 050**, sedangkan 048 memastikan `prodi_impian` bersifat opsional dan tidak memblokir siswa non-kuliah.
