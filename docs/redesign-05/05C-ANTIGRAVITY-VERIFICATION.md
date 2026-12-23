# LANJUT — Task 05C: Independent Stabilization Verification

**Tanggal Verifikasi:** 17 Desember 2026  
**Reviewer:** Antigravity (Gemini 4 Hydrogen — Independent Technical Reviewer)  
**Target Verifikasi:** Perbaikan Task 05B oleh Claude Code pada `LANJUT - App` (branch `lanjut-ui-01b-arah-saya`, `HEAD 3df9966e3f217168c35c2fbd81d62589eabc6371` dengan seluruh perubahan lokal 01D–05B dipertahankan)  
**Mode Kerja:** Read-only terhadap source code, backend, database, SDK, feature flags, konfigurasi produksi, dan riwayat git. Pengujian browser dijalankan secara independen terhadap `npm run web:jelajah` (port `8089`, `EXPO_NO_DOTENV=1`) dengan API sintetis in-memory di Chrome/Playwright.

---

## 1. Ringkasan Eksekutif & Rekomendasi

> **Rekomendasi untuk Tahap Berikutnya:** **`CONDITIONAL GO` (Stabilisasi 05B Diterima pada Web; Teridentifikasi 2 Temuan Tambahan P1 pada `useButirDaftarPeriksa` & `useKemajuan`)**  
> - **Keempat temuan fungsional/UI dari 05A (`REV05-01`, `REV05-02`, `REV05-03`, `REV05-04`) terverifikasi `CLOSED` secara independen** di kode, unit test, dan browser Web (API sintetis).  
> - **`REV05-05` berstatus `PARTIAL` (sesuai kontrak 05B):** kedua kegagalan `redesign-01d.test.js` dan `redesign-02-kelompok1.test.js` telah diselaraskan secara sah ke kontrak `HalamanLangit` 04B (`132/132 PASS` pada suite lintas layar), sedangkan **3 kegagalan baseline `alur-masuk-v2.test.js` tetap `OPEN`** (tidak diubah).  
> - **Investigasi Seksi C mengonfirmasi 2 temuan reliabilitas tambahan (`REV05C-01` P1 dan `REV05C-02` P1):** payload cacat pada `GET /konten/checklist` (`useButirDaftarPeriksa`) dan `GET /kemajuan` (`useKemajuan`) menyebabkan **crash `TypeError`** pada `/arah-saya` (kelas 12) dan `/langkah-saya`, serta berisiko menjatuhkan layar yang aktif pada konfigurasi `pilot` (`/daftar-periksa`, `/akun`, `/cek-posisi`).  
> - **Batas Verifikasi (`NOT VERIFIED`):** Persistensi server/database nyata (`R7`), OAuth Google nyata, perangkat fisik Android/iOS (`TalkBack`, `VoiceOver`, safe area, tombol kembali fisik), serta `fontScale` sistem asli tetap **`NOT VERIFIED`**.

---

## 2. Verifikasi Independen Lima Temuan (`REV05-01` – `REV05-05`)

| ID | Status 05C | Ringkasan Hasil Verifikasi Independen |
| --- | :---: | --- |
| **`REV05-01`** | **`CLOSED` (Web, API sintetis)** | `lib/responsSah.ts` dan `hooks/ambilResponsSah.ts` memvalidasi `jalur`, `pilihan`, `tujuan`, `perjalanan`, `riwayat:*`, dan `prodi` tanpa mengubah payload valid maupun daftar kosong (`[]`, `{ tujuan: [] }`). Uji independen di browser (tunggu **6,5 detik** melewati 1× retry `QueryProvider`) memastikan 0 crash, tampil `Coba lagi`, dan pemulihan penuh untuk seluruh kasus cacat. Terbukti pula temuan 05A pada `GET /butir-pribadi = {}` terjadi di dalam jendela retry otomatis (`reqCountBeforeClick = 3`, sesudah 6,5 detik `Coba lagi` tampil dan memulihkan data). |
| **`REV05-02`** | **`CLOSED`** | `Melanjutkan`, `Bekerja`, dan `Wirausaha` tampil benar di `/discover` dan `/discover-profil`. Jalur berstatus `draf` (dengan nama rahasia) dan id tak dikenal (`asing-99`) tidak bocor, tetap tampil `"Belum bisa dipilih"` dengan `aria-disabled="true"`, dan tidak merespons klik (`aria-checked` tetap `"false"`). `useDaftarJalurV2` tetap tunduk pada `FITUR_AKTIF` (`jalurTujuanAktif && navigasiV2Aktif`), tanpa bypass saklar. |
| **`REV05-03`** | **`CLOSED` (Web + simulasi DOM 130%)** | Diuji dengan judul tujuan 158 karakter pada `360×640`, `390×844`, `1280×800`, serta simulasi teks DOM `130%` pada `360×640` & `390×844`. Semua ukuran menunjukkan `overflowX: false` (`scrollW === vw`), `pillRect.right <= vw`, bungkus 2 baris dengan elipsis, `aria-label` lengkap identik 158 karakter, serta interaksi klik & `Space` berfungsi. *`fontScale` sistem Android/iOS asli tetap `NOT VERIFIED`.* |
| **`REV05-04`** | **`CLOSED`** | `/discover-refleksi?kartu=k-1` pada `390×844` dan `1280×800` merender tepat **1** `<h1>` (`tag: "H1"`, teks judul kartu, `fontSize: 17px` sesuai `tipografiPoppins.judulKecil`), tanpa duplikasi heading visual dan dengan `"Tulis Refleksi"` tetap sebagai label app bar. |
| **`REV05-05`** | **`PARTIAL`** | **2 tes `RUTE_LANGIT` `CLOSED`** (`redesign-01d.test.js` dan `redesign-02-kelompok1.test.js` kini selaras dengan penggunaan `<HalamanLangit>` di `JelajahV2.tsx`, serta secara ketat melarang rute anak `/discover-*` memakai `HalamanLangit`). **3 kegagalan baseline `alur-masuk-v2.test.js` tetap `OPEN`** (`TampilanAkunV2.tsx`, `ProfilEksplorasiV2.tsx`, `LatarLangit.tsx`). |

### Rincian Pengujian Independen per Temuan

#### 2.1 `REV05-01` — API Reliability & Jendela Retry Otomatis
Pemeriksaan kode terhadap `lib/responsSah.ts`, `hooks/ambilResponsSah.ts`, `hooks/useArahSaya.ts`, `hooks/useJalurSayaV2.ts`, `hooks/useJejakWaktuV2.ts`, `hooks/useLangkahSayaV2.ts`, `hooks/useProdi.ts`, dan `providers/QueryProvider.tsx`:
- `QueryProvider.tsx:12-15` melakukan `retry` 1× untuk error non-4xx (termasuk `ApiError` status `502` `RESPONS_TIDAK_SAH` pada `useButirPribadi` dan `useProdi` yang tidak menyetel `retry: false`).
- Hasil pengujian Playwright independen (menunggu **6,5 detik** sebelum evaluasi):
  - `/arah-saya` + `GET /tujuan` = `{"tujuan": [null]}`: `crashed: false`, `reqCountBeforeClick: 2`, `Coba lagi` tampil, klik `Coba lagi` memulihkan tampilan (`recoveredAfterRetry: true`).
  - `/arah-saya` + `GET /tujuan` = `{"tujuan": [{"id": "t1", "judul": "NoStatus"}]}` (hilang field wajib `status`): `crashed: false`, ditolak sebagai galat + `Coba lagi`, pulih saat retry (`recoveredAfterRetry: true`).
  - `/arah-saya` + `GET /jalur-minat` = `[{"id": 123, "nama": "X"}]` (tipe `id` salah): `crashed: false`, `Coba lagi` tampil dan pulih saat retry.
  - `/jejak-waktu` + `GET /tujuan/perjalanan` = `{}` dan `[{"jenis": "a", "pada": 20261217}]` (`pada` bukan string): `crashed: false`, `Coba lagi` tampil dan pulih saat retry.
  - `/langkah-saya` + `GET /butir-pribadi` = `{}` setelah menunggu 6,5 detik: `crashed: false`, `reqCountBeforeClick: 3`, **`Belum bisa memuat langkah` + `Coba lagi` tampil** dan pulih saat diklik (`recoveredAfterRetry: true`). Hal ini mengonfirmasi temuan 05A (`hasRetry: false` pada tunggu 1,3 detik) terjadi di dalam jendela retry otomatis.
  - `/langkah-saya` + `GET /konten/prodi` = `{}`: `crashed: false`, daftar langkah tetap tampil utuh (`stepsVisible: true`); modal error prodi dengan `Coba lagi` juga terverifikasi secara visual di [rev05-01-sesudah-prodi-galat-modal.png](05B-screenshots/rev05-01-sesudah-prodi-galat-modal.png).

#### 2.2 `REV05-02` — Pathway Availability & Draft Guard
- Di `/discover` dengan 3 kartu jalur resmi (`melanjutkan`, `bekerja`, `wirausaha`): ketiga chip tampil `"Melanjutkan"`, `"Bekerja"`, `"Wirausaha"` dan klik `"Bekerja"` menyaring kartu secara akurat (`"Juru Masak Pemula"` tampil, `"Kuliner Dasar"` tersaring keluar).
- Di `/discover-profil`: menampilkan `"Melanjutkan, Bekerja, Wirausaha"`.
- Dengan `wirausaha` berstatus `draf` (`nama: "Wirausaha Rahasia Draf"`) dan kartu berjalur tak dikenal (`"asing-99"`): tidak ada kebocoran teks draf maupun id mentah (`draft_text_leaked: false`), kedua chip tampil netral `"Belum bisa dipilih"` dengan `aria-disabled="true"`, dan upaya klik paksa tidak mencentangnya ([rev05-02-draft-guard-390.png](05C-screenshots/rev05-02-draft-guard-390.png)).

#### 2.3 `REV05-03` — Pil Filter Tujuan Panjang
Hasil pengukuran langsung di Chrome dengan judul tujuan 158 karakter:

| Viewport & Skala | `scrollW / vw` | `pillRect.right` | Bungkus & Elipsis | `aria-label` Penuh | Klik & `Space` |
| --- | :---: | :---: | :---: | :---: | :---: |
| `360×640` (normal) | `360 / 360` | `340 px` (h: 62) | Ya (2 baris) | Identik 158 kar | Lulus |
| `360×640` (130% DOM) | `360 / 360` | `340 px` (h: 75) | Ya (2 baris) | Identik 158 kar | Lulus ([bukti](05C-screenshots/rev05-03-pill-360x640_130.png)) |
| `390×844` (normal) | `390 / 390` | `370 px` (h: 62) | Ya (2 baris) | Identik 158 kar | Lulus ([bukti](05C-screenshots/rev05-03-pill-390x844.png)) |
| `390×844` (130% DOM) | `390 / 390` | `370 px` (h: 75) | Ya (2 baris) | Identik 158 kar | Lulus |
| `1280×800` (normal) | `1280 / 1280` | `1240 px` (h: 62) | Ya | Identik 158 kar | Lulus |

#### 2.4 `REV05-05` — Perubahan Assertion `RUTE_LANGIT`
- `server/tests/redesign-01d.test.js:72-76`: Memperbarui daftar ekspektasi `RUTE_LANGIT` untuk memasukkan `/discover` (yang memang memakai `<HalamanLangit>` sejak Task 04B) sekaligus menambah assertion bahwa `JelajahV2.tsx` memakai `<HalamanLangit>`.
- `server/tests/redesign-02-kelompok1.test.js:102-111`: Memastikan hanya `/discover` yang berada di `RUTE_LANGIT` dan tidak ada rute anak `/discover-*` (`BidangV2.tsx`, `ProfilEksplorasiV2.tsx`) yang memakai `HalamanLangit`. Kontrak perlindungan regresi menjadi lebih ketat, bukan melemah.
- **3 kegagalan baseline `alur-masuk-v2.test.js` tetap `OPEN`:** (1) `TampilanAkunV2.tsx` baris 238 membaca `ortu_wali_aktif`; (2) teks langsung di `ProfilEksplorasiV2.tsx` & `TampilanAkunV2.tsx`; (3) ukuran literal ilustrasi di `LatarLangit.tsx` dkk.

---

## 3. Investigasi Temuan Reliability Tambahan (Seksi C)

Pemeriksaan terarah terhadap `hooks/useButirDaftarPeriksa.ts` (`GET /konten/checklist`) dan `hooks/useKemajuan.ts` (`GET /kemajuan`) mengonfirmasi bahwa **keduanya tidak memvalidasi bentuk respons API**, dan menghasilkan crash nyata di browser untuk pengguna kelas 12.

### Temuan Baru 05C

#### `[REV05C-01]` P1 — `useButirDaftarPeriksa` (`GET /konten/checklist`) Menyebabkan Crash `TypeError` pada `/arah-saya` (Kelas 12) dan Berdampak ke Rute Aktif `pilot`
- **Akar Masalah:** `hooks/useButirDaftarPeriksa.ts:25-28` memanggil `apiFetch<DaftarPeriksaResponse>('/konten/checklist', ...)` tanpa validasi bahwa respons adalah objek berproperti array `kategori`. Di `hooks/useArahSaya.ts:208`, `butirUmum.data?.kategori.flatMap(...)` langsung mengakses `.flatMap` pada `kategori` meskipun query berjalan untuk seluruh siswa kelas 12 (`enabled: aktif && kelas12 && !profil.isPending`).
- **Reproduksi Terkonfirmasi (Chrome, `kelas: "12"`):**
  - `GET /konten/checklist` mengembalikan `[]` → **`Uncaught Error: Cannot read properties of undefined (reading 'flatMap')`** di `hooks/useArahSaya.ts:208` ([rev05c-arah_saya_k12_checklist_array.png](05C-screenshots/rev05c-arah_saya_k12_checklist_array.png)).
  - `GET /konten/checklist` mengembalikan `{}` → **`Uncaught Error: Cannot read properties of undefined (reading 'flatMap')`** di `hooks/useArahSaya.ts:208`.
- **Halaman & Perjalanan Terdampak:**
  - Pada antarmuka v2 (`NAVIGASI_V2=1`): `/arah-saya` (beranda utama siswa kelas 12), serta potensi di `/langkah-saya` dan `/akun` via `useProgresDaftarPeriksa` (`hooks/useProgresDaftarPeriksa.ts:68` → `lib/daftarPeriksa.ts:64` `kategori.map(...)`) apabila `jalur_seleksi` sudah dipilih.
  - **Status pada konfigurasi `pilot` (`eas.json` `pilot`, `NAVIGASI_V2=0`):** **AKTIF.** Pada profil `pilot`, `DaftarPeriksaScreen` (`/daftar-periksa`), `AkunScreen` (`/akun`), dan `/cek-posisi` (`usePosisi.ts`) semuanya memanggil `useProgresDaftarPeriksa` → `useButirDaftarPeriksa`.
- **Severity:** **P1** (crash penuh halaman utama `/arah-saya` untuk kelas 12 saat respons `/konten/checklist` cacat, serta berdampak langsung pada rute aktif `pilot` `/daftar-periksa`).

#### `[REV05C-02]` P1 — `useKemajuan` (`GET /kemajuan`) Menyebabkan Crash `TypeError` pada `/langkah-saya` dan Berdampak ke Rute Aktif `pilot`
- **Akar Masalah:** `hooks/useKemajuan.ts:14` memanggil `apiFetch<Kemajuan[]>('/kemajuan', { token: token! })` tanpa memvalidasi bahwa respons adalah array berisi objek dengan `butir_id`. Konsumennya langsung memanggil `.some`, `for..of`, atau `.filter` (`hooks/useLangkahSayaV2.ts:208, 260`, `hooks/useProgresDaftarPeriksa.ts:72`).
- **Reproduksi Terkonfirmasi (Chrome, `kelas: "12"`):**
  - `GET /kemajuan` mengembalikan `{}` (non-array) pada `/langkah-saya` → **`Uncaught Error: (kemajuanQuery.data ?? []).some is not a function`** ([rev05c-langkah_saya_k12_kemajuan_obj.png](05C-screenshots/rev05c-langkah_saya_k12_kemajuan_obj.png)).
  - `GET /kemajuan` mengembalikan `[null]` pada `/langkah-saya` → **`Uncaught Error: Cannot read properties of null (reading 'selesai_pada')`**.
- **Halaman & Perjalanan Terdampak:**
  - Pada v2 (`NAVIGASI_V2=1`): `/langkah-saya` (perjalanan utama pengelolaan langkah), serta `/akun` via `useProgresDaftarPeriksa` bila `jalur_seleksi` terisi.
  - **Status pada konfigurasi `pilot` (`eas.json` `pilot`, `NAVIGASI_V2=0`):** **AKTIF.** `LinimasaScreen` (`/linimasa`), `DaftarPeriksaScreen` (`/daftar-periksa`), `AkunScreen` (`/akun`), dan `/cek-posisi` semuanya bergantung pada `useKemajuan`.
- **Severity:** **P1** (crash penuh halaman `/langkah-saya` saat respons `/kemajuan` cacat, dan menjangkau rute inti `pilot`).

*Rekomendasi untuk `REV05C-01` & `REV05C-02`:* Tambahkan pemeriksa bentuk respons pada `lib/responsSah.ts` untuk `GET /konten/checklist` (`adalahObjekBiasa(d) && Array.isArray(d.kategori) && d.kategori.every(...)`) dan `GET /kemajuan` (`Array.isArray(d) && d.every((k) => adalahObjekBiasa(k) && typeof k.butir_id === 'string')`), lalu salurkan lewat `ambilResponsSah` di `useButirDaftarPeriksa` dan `useKemajuan` (serta pertahankan opsi pemulihan `Coba lagi` di konsumennya).

---

## 4. Hasil Regression Verification (Seksi D — Diamati Langsung)

| Pemeriksaan | Perintah Aktual & Berkas | Hasil |
| --- | --- | --- |
| **TypeScript** | `npx tsc --noEmit --pretty false` | **PASS** (Exit code `0`) |
| **Suite 05B** | `node --test server/tests/stabilisasi-05b.test.js` | **39/39 PASS** (6 suites, 0 fail) |
| **Suite Lintas Layar 05A (12 berkas)** | `node --test server/tests/redesign-01d.test.js server/tests/redesign-02-kelompok1.test.js server/tests/redesign-02-kelompok2.test.js server/tests/redesign-03.test.js server/tests/redesign-03b.test.js server/tests/pembuka-kelinci.test.js server/tests/akun-privasi-v2.test.js server/tests/jejak-waktu-langkah-saya-v2.test.js server/tests/mode-gelap-v2.test.js server/tests/core-journey-01.test.js server/tests/arah-saya-01a.test.js server/tests/arah-saya-01b.test.js` | **132/132 PASS** (17 suites, 0 fail) |
| **Suite 04D (8 berkas)** | `node --test server/tests/jelajah-v2.test.js server/tests/jelajah-bidang.test.js server/tests/discover-app.test.js server/tests/jalur-saya-v2.test.js server/tests/navigasi-049.test.js server/tests/responsif-web-045.test.js server/tests/restore-v1-arah-saya.test.js server/tests/alur-masuk-v2.test.js` | **118/121 PASS, 3 FAIL** (ketiga kegagalan seluruhnya di `alur-masuk-v2.test.js` baseline; bukan regresi 05B) |
| **Suite 042 (observasi tambahan)** | `node --test server/tests/jejak-waktu-langkah-saya-042.test.js` | **8/9 PASS, 1 FAIL** (kegagalan lama batas ≤ 40 kata pada `lib/jejakWaktuV2.ts` yang tidak disentuh 05B) |
| **Tes DB** | `server-hapus-samarkan-035.test.js` dkk. | **TIDAK DIJALANKAN** (memerlukan koneksi database; di luar batas isolasi review) |
| **Browser Smoke Test (16 run)** | 8 rute terdampak (`/arah-saya`, `/langkah-saya`, `/jejak-waktu`, `/jalur-tujuan`, `/discover`, `/discover-bidang?bidang=kuliner`, `/discover-profil`, `/discover-refleksi?kartu=k-1`) × (`360×640`, `1280×800`) | **16/16 PASS**: `0` pageErrors, `0` overflow horizontal (`scrollW === vw`), tepat `1` `<h1>` per rute |
| **Core Journey Jelajah → Arah Saya** | Chrome + API sintetis (`Kuliner` → `Bekerja` → `Kerja di dapur` → `Jadikan tujuan` → `Simpan` → 2 langkah → `Tambahkan langkah terpilih` → `Lihat di Arah Saya`) | **PASS**: `0` crash, `1` tujuan & `2` langkah tersimpan sintetis, Arah Saya menampilkan tujuan `"Bekerja di dapur"` dan `"0/2 langkah"` |

---

## 5. Risiko & Blocker Tersisa

1. **Blocker Stabilisasi Sebelum Penerimaan Penuh:** Menutup **`REV05C-01`** (`useButirDaftarPeriksa`) dan **`REV05C-02`** (`useKemajuan`) agar payload cacat dari `/konten/checklist` dan `/kemajuan` ditolak sebagai `RESPONS_TIDAK_SAH` + `Coba lagi` tanpa menjatuhkan `/arah-saya`, `/langkah-saya`, maupun rute aktif `pilot` (`/daftar-periksa`, `/linimasa`, `/akun`, `/cek-posisi`).
2. **Baseline & Tata Kelola Tes:** 3 kegagalan lama `alur-masuk-v2.test.js`, 1 kegagalan `jejak-waktu-langkah-saya-042.test.js`, serta `periksa-gerbang-rilis` (`BELUM BOLEH BUILD`, 19 `[ISI` kebijakan & teks draf menunggu tinjauan PO/hukum).
3. **`NOT VERIFIED`:** Persistensi backend/database development nyata (`R7`), OAuth Google nyata, perangkat fisik Android/iOS (`TalkBack`, `VoiceOver`, safe area, tombol kembali hardware, keyboard lunak), serta `fontScale` sistem OS.
