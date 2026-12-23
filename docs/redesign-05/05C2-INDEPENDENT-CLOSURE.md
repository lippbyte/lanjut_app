# LANJUT — Task 05C.2: Independent Final Reliability Closure

**Tanggal Verifikasi:** 17 Desember 2026  
**Reviewer:** Antigravity (Hydrogen — Independent QA Reviewer)  
**Target Verifikasi:** Patch reliabilitas Task `05C.1` oleh Claude Code Haiku pada working tree lokal `LANJUT - App` (`docs/redesign-05/05C1-RELIABILITY-PATCH.md`)  
**Metode:** Review only (read-only terhadap source code, test assertions, backend, DB, dan feature flags permanen). Pengujian runtime dijalankan independen dengan skrip Playwright/Chrome terhadap Metro web lokal: mode `v2` (`npm run web:jelajah -- --port 8089`) dan mode `pilot / v1` sementara via env proses (`EXPO_PUBLIC_NAVIGASI_V2=0 EXPO_PUBLIC_PORTOFOLIO=1 EXPO_PUBLIC_KELOLA_DATA_AKUN=1 npm run web -- --port 8090`), seluruhnya memakai API sintetis in-memory (`**/api/v1/**`).

---

## 1. Ringkasan Eksekutif & Rekomendasi

> **Rekomendasi Menuju 05D:** **`CONDITIONAL GO`** *(Penerimaan Penuh Stabilisasi Web `05C.1` pada Mode `v2` dan Kompatibilitas `pilot / v1`)*
> - **`REV05C-01` (`GET /konten/checklist`) dan `REV05C-02` (`GET /kemajuan`) terverifikasi `CLOSED`** di kedua antarmuka (`v2` dan `pilot / v1`) pada lingkungan Web dengan API sintetis: **0 crash / `pageerror`**, payload cacat ditolak sebagai `ApiError 502 RESPONS_TIDAK_SAH` setelah jendela *auto-retry* `QueryProvider`, tidak ada data kosong atau progres palsu, dan klik **`Coba lagi`** benar-benar memuat ulang *endpoint* yang gagal serta memulihkan data aktual.
> - **Seluruh skenario regresi terarah lulus** (`tsc --noEmit`: exit `0`; `stabilisasi-05c1.test.js`: `37/37`; `stabilisasi-05b.test.js`: `39/39`; suite lintas layar 12 berkas: `132/132`; *core journey* Jelajah → Arah Saya: lulus dengan `0` `pageerror`).
> - **Syarat `CONDITIONAL` (di luar cakupan stabilisasi web 05C.1):** Persistensi backend/database development nyata, OAuth Google nyata, serta uji perangkat fisik Android/iOS (`TalkBack`, `VoiceOver`, `fontScale` OS, safe area/keyboard native) tetap **`NOT VERIFIED`**. Selain itu, baseline lama di luar patch `05C.1` (`alur-masuk-v2.test.js` 3 fail, `beranda-hero-navigasi.test.js` 4 fail) perlu diselesaikan sebelum rilis penuh.

---

## 2. Status `REV05C-01` & `REV05C-02` (Verifikasi Browser Independen `v2` — Kelas 12)

Pengujian dijalankan pada Chrome/Playwright (`390×844`, `kelas: "12"`, `jenis_sekolah: "SMA"`, dan `lanjut.profil.lokal.v1:u1 = {"kelas":"12","jalur":"SNBP"}` untuk rute yang memerlukan saringan jalur), menunggu `6.800 ms` melewati pembuka dan `1×` *auto-retry* `QueryProvider` (`gagalKe < 1` pada `ApiError 502`), lalu menekan `Coba lagi` dan menunggu `3.500 ms`.

### 2.1 Tabel Hasil `REV05C-01` & `REV05C-02` (Mode `v2`, Port `8089`)

| Rute & Skenario | Kondisi Endpoint (Percobaan 1–2 → 3+) | `pageerror` | Keadaan Error (Sebelum `Coba lagi`) | Hitungan Request (Sebelum → Sesudah Klik) | Status Setelah `Coba lagi` | Hasil |
| --- | --- | :---: | --- | --- | --- | :---: |
| **`/arah-saya`** (`checklist = []`) | `checklist`: `[]` → valid 2 butir | `0` | `"Belum bisa memuat ... Coba lagi"`, **0 status/angka palsu** | `checklist`: `2 → 3`, `kemajuan`: `1 → 2` | Tombol `Coba lagi` hilang (`0`), tujuan `"Menjadi juru masak pemula..."` + `"Siapkan CV"` pulih | **PASS** |
| **`/arah-saya`** (`checklist = {}`) | `checklist`: `{}` → valid 2 butir | `0` | `"Belum bisa memuat ... Coba lagi"`, **0 status/angka palsu** | `checklist`: `2 → 3`, `kemajuan`: `1 → 2` | Tujuan + langkah pulih lengkap | **PASS** |
| **`/arah-saya`** (kosong sah) | `checklist`: `{ kategori: [], total_butir: 0 }`, `kemajuan`: `[]` | `0` | Tidak muncul error (`0` tombol `Coba lagi`), layar tampil normal | `checklist`: `1`, `kemajuan`: `1` | N/A (tidak ada galat) | **PASS** |
| **`/langkah-saya` K12** (`checklist = []`) | `checklist`: `[]` → valid 2 butir (`kemajuan`: 1 selesai) | `0` | `"Belum bisa memuat langkah ... Coba lagi"`, **0 daftar/angka palsu** | `checklist`: `2 → 3`, `kemajuan`: `1 → 3` | `"1 dari 3 selesai"` + `"Langkahku Siapkan CV"` + `"Dokumen Pendaftaran"` (`Ijazah...`, `Rekap nilai...`) pulih | **PASS** |
| **`/langkah-saya` K12** (`checklist = {}`) | `checklist`: `{}` → valid 2 butir | `0` | `"Belum bisa memuat langkah ... Coba lagi"`, **0 daftar/angka palsu** | `checklist`: `2 → 3`, `kemajuan`: `1 → 3` | Data & progres `"1 dari 3 selesai"` pulih | **PASS** |
| **`/langkah-saya` K12** (`kemajuan = {}`) | `kemajuan`: `{}` → valid 1 selesai | `0` | `"Belum bisa memuat langkah ... Coba lagi"`, **0 `"0 dari N"` / `"Belum ada yang dicentang"`** | `kemajuan`: `2 → 3`, `checklist`: `1 → 2` | `"1 dari 3 selesai"` + item checklist pulih | **PASS** |
| **`/langkah-saya` K12** (`kemajuan = [null]`) | `kemajuan`: `[null]` → valid 1 selesai | `0` | `"Belum bisa memuat langkah ... Coba lagi"`, **0 progres palsu** | `kemajuan`: `2 → 3`, `checklist`: `1 → 2` | `"1 dari 3 selesai"` + item checklist pulih | **PASS** |
| **`/langkah-saya` K12** (kosong sah) | `kemajuan`: `[]`, `checklist`: valid 2 butir | `0` | Tidak ada error (`0` `Coba lagi`), menampilkan `"0 dari 1 selesai"` secara jujur | `kemajuan`: `1`, `checklist`: `1` | N/A (kosong sah diterima) | **PASS** |

*Catatan kontrak kode ([lib/responsSah.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/responsSah.ts#L81-L98)):* `daftarPeriksaSah` memvalidasi objek biasa dengan array `kategori` (tiap elemen memiliki `id`, `nama`, dan array `butir` berisi `id`, `judul`) sambil menerima `kategori: []` dan `butir: []`; `kemajuanSah` memvalidasi array berisi objek dengan `butir_id` bertipe `string` dan `selesai_pada` berupa `string` atau `null` sambil menerima `[]`. Keduanya dipanggil lewat [ambilResponsSah.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/ambilResponsSah.ts#L9-L19) di [useButirDaftarPeriksa.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useButirDaftarPeriksa.ts#L22-L38) dan [useKemajuan.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useKemajuan.ts#L10-L22).

**Kesimpulan Status:**
- **`REV05C-01`:** **`CLOSED`** (Web, API sintetis; tetap menunggu verifikasi payload server nyata di lingkungan backend dev).
- **`REV05C-02`:** **`CLOSED`** (Web, API sintetis; sama untuk payload server nyata).

---

## 3. Verifikasi Retry & Investigasi Manual Kasus `/akun` v2

Pada `05C1-RELIABILITY-PATCH.md`, harness [skenario-05c1.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/redesign-05/05B-harness/skenario-05c1.js#L42) menandai `adaStatusPalsu: true` pada tiga kasus `/akun` pasca-`Coba lagi` (`checklist-akun-array`, `checklist-akun-objek`, `kemajuan-akun-objek`). Pengujian manual terarah pada `TampilanAkunV2` (`/akun`, mode `v2`) memeriksa teks penuh sebelum dan sesudah `Coba lagi` dengan data kemajuan bervariasi (`1 dari 3` dan `0 dari 3`):

| Skenario `/akun` v2 | Teks Kartu `Kemajuan` Saat Galat (Sebelum Klik) | Hitungan Request (Sebelum → Sesudah Klik) | Teks Kartu `Kemajuan` Setelah `Coba lagi` | Kesimpulan |
| --- | --- | --- | --- | --- |
| `checklist = []` (1 item kemajuan nyata) | `"Kemajuan Kemajuan belum bisa dimuat. Coba lagi sebentar lagi. Coba lagi Buka Daftar Periksa"` | `checklist`: `2 → 3`, `kemajuan`: `1 → 2` | `"Kemajuan 1 dari 3 langkah Daftar Periksa selesai Kelas 12 · SNBP Buka Daftar Periksa"` | Bebas status palsu saat galat; pulih akurat (`1/3`) |
| `checklist = {}` (1 item kemajuan nyata) | `"Kemajuan Kemajuan belum bisa dimuat. Coba lagi sebentar lagi. Coba lagi Buka Daftar Periksa"` | `checklist`: `2 → 3`, `kemajuan`: `1 → 2` | `"Kemajuan 1 dari 3 langkah Daftar Periksa selesai Kelas 12 · SNBP Buka Daftar Periksa"` | Bebas status palsu saat galat; pulih akurat (`1/3`) |
| `kemajuan = {}` (1 item kemajuan nyata) | `"Kemajuan Kemajuan belum bisa dimuat. Coba lagi sebentar lagi. Coba lagi Buka Daftar Periksa"` | `kemajuan`: `2 → 3`, `checklist`: `1 → 2` | `"Kemajuan 1 dari 3 langkah Daftar Periksa selesai Kelas 12 · SNBP Buka Daftar Periksa"` | Bebas status palsu saat galat; pulih akurat (`1/3`) |
| `kemajuan = {}` (kemajuan nyata kosong `[]`) | `"Kemajuan Kemajuan belum bisa dimuat. Coba lagi sebentar lagi. Coba lagi Buka Daftar Periksa"` | `kemajuan`: `2 → 3`, `checklist`: `1 → 2` | `"Kemajuan 0 dari 3 langkah Daftar Periksa selesai Kelas 12 · SNBP Buka Daftar Periksa"` | Bebas status palsu saat galat; pulih jujur (`0/3`) |
| `kemajuan = [null]` (1 item kemajuan nyata) | `"Kemajuan Kemajuan belum bisa dimuat. Coba lagi sebentar lagi. Coba lagi Buka Daftar Periksa"` | `kemajuan`: `2 → 3`, `checklist`: `1 → 2` | `"Kemajuan 1 dari 3 langkah Daftar Periksa selesai Kelas 12 · SNBP Buka Daftar Periksa"` | Bebas status palsu saat galat; pulih akurat (`1/3`) |

**Penjelasan *false positive* harness 05C.1:** Pada skrip Haiku, `checklist-akun-array` dan `checklist-akun-objek` memakai default [harness.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/redesign-05/05B-harness/harness.js#L64) (`GET /kemajuan` = `[]`) sehingga setelah pulih layar memang jujur menampilkan `"0 dari N langkah Daftar Periksa selesai"`—lalu regex detektor `/\b0 dari \d+ langkah/` membacanya sebagai status palsu (sementara `kemajuan-akun-objek` dengan `CHECKLIST_VALID` 1 item dan custom step 1 item menjadi `0 dari 2` atau `1 dari 2` tergantung pencocokan ID). Dari verifikasi manual di atas, **ketiganya bebas status palsu saat error dan memulihkan progres aktual setelah `Coba lagi`**.

---

## 4. Verifikasi Kompatibilitas `v1` & Konfigurasi `pilot` (`NAVIGASI_V2=0`)

### 4.1 Status Rute pada Konfigurasi `pilot`
Berdasarkan [eas.json](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT - App/eas.json#L33-L43), profil `pilot` hanya menyalakan `EXPO_PUBLIC_PORTOFOLIO="1"` dan `EXPO_PUBLIC_KELOLA_DATA_AKUN="1"`, sedangkan `EXPO_PUBLIC_NAVIGASI_V2` tidak disetel (`0`). Berdasarkan pemetaan rute ([_layout.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/(app)/_layout.tsx#L23-L95) dan [akun.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/(app)/akun.tsx#L12-L13)):
- **`LinimasaScreen` (`/linimasa`):** **AKTIF** (layar awal `pilot` ketika `NAVIGASI_V2=0`).
- **`DaftarPeriksaScreen` (`/daftar-periksa`):** **AKTIF** pada tab navigasi `v1` / `pilot`.
- **`CekPosisiScreen` (`/cek-posisi`):** **AKTIF** ("Profil Saya" pada grid Beranda & Jenjang Saya).
- **`AkunScreen` (`/akun`):** **AKTIF** ("Data Akun" v1 tanpa `TampilanAkunV2`).

### 4.2 Hasil Pengujian Browser `v1 / pilot` (Port `8090`, Env Proses Sementara)
Server dijalankan dengan `$env:EXPO_PUBLIC_NAVIGASI_V2="0"; $env:EXPO_PUBLIC_PORTOFOLIO="1"; $env:EXPO_PUBLIC_KELOLA_DATA_AKUN="1"; npm run web -- --port 8090` (log startup mencatat `[web-dev] Saklar aktif : EXPO_PUBLIC_PORTOFOLIO, EXPO_PUBLIC_KELOLA_DATA_AKUN`, tanpa mengubah berkas konfigurasi). Seluruh 12 kasus selesai dengan `0` `pageerror`:

| Layar (`pilot`) & Skenario | Payload Uji | `pageerror` | Keadaan Error (Sebelum `Coba lagi`) | Request (Sebelum → Sesudah) | Pemulihan Setelah `Coba lagi` | Hasil |
| --- | --- | :---: | --- | --- | --- | :---: |
| `/daftar-periksa` (valid) | checklist 2 butir, kemajuan 1 | `0` | N/A | `checklist: 1`, `kemajuan: 1` | `"1 dari 2 beres. Jalan terus."` + butir tampil | **PASS** |
| `/daftar-periksa` (`checklist=[]`) | `[]` → valid | `0` | `"Belum bisa dimuat. Periksa sambungan internetmu, lalu coba lagi. Coba lagi"`, 0 hitungan palsu | `checklist: 2 → 3`, `kemajuan: 1 → 2` | Pulih: `"1 dari 2 beres..."` + `"Ijazah..."`, `"Rekap..."` | **PASS** |
| `/daftar-periksa` (`kemajuan=[null]`) | `[null]` → valid | `0` | `"Belum bisa dimuat... Coba lagi"`, 0 hitungan palsu | `checklist: 1 → 2`, `kemajuan: 2 → 3` | Pulih: `"1 dari 2 beres..."` + daftar lengkap | **PASS** |
| `/akun` v1 (valid) | checklist 2, kemajuan 1 | `0` | N/A | `checklist: 1`, `kemajuan: 1` | `"KEMAJUAN 1 dari 2 langkah Daftar Periksa selesai"` | **PASS** |
| `/akun` v1 (`checklist={}`) | `{}` → valid | `0` | `"KEMAJUAN Kemajuan belum bisa dimuat. Coba lagi sebentar lagi. Coba lagi"`, 0 angka palsu | `checklist: 2 → 3`, `kemajuan: 1 → 2` | Pulih: `"KEMAJUAN 1 dari 2 langkah Daftar Periksa selesai"` | **PASS** |
| `/akun` v1 (`kemajuan={}`) | `{}` → valid | `0` | `"KEMAJUAN Kemajuan belum bisa dimuat. Coba lagi sebentar lagi. Coba lagi"`, 0 angka palsu | `checklist: 1 → 2`, `kemajuan: 2 → 3` | Pulih: `"KEMAJUAN 1 dari 2 langkah Daftar Periksa selesai"` | **PASS** |
| `/cek-posisi` (valid, klik `Lewati`) | checklist 2, kemajuan 1 | `0` | N/A | `checklist: 1`, `kemajuan: 1` | `"Tahap 3 dari 4 Persiapan Aktif ... 50% selesai"` | **PASS** |
| `/cek-posisi` (`checklist=[]`) | `[]` → valid | `0` | `"Posisimu belum bisa dihitung sekarang karena data Daftar Periksa atau kemajuanmu belum bisa dibaca. Coba lagi"`, **0 tahap palsu** | `checklist: 2 → 3`, `kemajuan: 1 → 2` | Pulih: `"Tahap 3 dari 4 Persiapan Aktif ... 50% selesai"` | **PASS** |
| `/cek-posisi` (`kemajuan=[null]`) | `[null]` → valid | `0` | `"Posisimu belum bisa dihitung sekarang... Coba lagi"`, **0 tahap palsu** | `checklist: 1 → 2`, `kemajuan: 2 → 3` | Pulih: `"Tahap 3 dari 4 Persiapan Aktif ... 50% selesai"` | **PASS** |
| `/linimasa` (valid) | kemajuan 1 selesai | `0` | N/A | `kemajuan: 1` | `"2 dari 3 langkah selesai"` (tanpa `Mulai dari Sini`) | **PASS** |
| `/linimasa` (`kemajuan={}`) | `{}` → valid | `0` | `"Progres belum bisa dimuat. Coba lagi"`, **tanpa `"0 dari 3"` maupun `"Mulai dari Sini"`** | `kemajuan: 2 → 3` | Pulih: `"2 dari 3 langkah selesai"` | **PASS** |
| `/linimasa` (`kemajuan=[null]`) | `[null]` → valid | `0` | `"Progres belum bisa dimuat. Coba lagi"`, **tanpa `"0 dari 3"` maupun `"Mulai dari Sini"`** | `kemajuan: 2 → 3` | Pulih: `"2 dari 3 langkah selesai"` | **PASS** |

---

## 5. Hasil Regression Checks & Investigasi 4 Kegagalan Beranda

### 5.1 Ringkasan Eksekusi Regresi

| Pemeriksaan | Perintah Aktual | Hasil Aktual |
| --- | --- | --- |
| **TypeScript** | `npx tsc --noEmit --pretty false` | **PASS** (exit code `0`) |
| **Suite `05C.1`** | `node --test server/tests/stabilisasi-05c1.test.js` | **37 / 37 PASS** (`6` suites, `0` fail) |
| **Suite `05B`** | `node --test server/tests/stabilisasi-05b.test.js` | **39 / 39 PASS** (`6` suites, `0` fail) |
| **Suite Lintas Layar (12 berkas)** | `node --test server/tests/redesign-01d.test.js server/tests/redesign-02-kelompok1.test.js server/tests/redesign-02-kelompok2.test.js server/tests/redesign-03.test.js server/tests/redesign-03b.test.js server/tests/pembuka-kelinci.test.js server/tests/akun-privasi-v2.test.js server/tests/jejak-waktu-langkah-saya-v2.test.js server/tests/mode-gelap-v2.test.js server/tests/core-journey-01.test.js server/tests/arah-saya-01a.test.js server/tests/arah-saya-01b.test.js` | **132 / 132 PASS** (`17` suites, `0` fail) |
| **Core Journey Jelajah → Arah Saya** | Chrome/Playwright (port `8089`, jalur awal `bekerja`): `/discover` → `Kuliner` → `Bekerja` → `Jadikan tujuan` → `Simpan` (`POST /tujuan = 1`) → centang 2 saran → `Tambahkan langkah terpilih` (`POST /butir-pribadi = 2`) → `Lihat di Arah Saya` (`/arah-saya`) | **PASS** (`0` `pageerror`, `/arah-saya` menampilkan `"Tujuan Bekerja di dapur 0/2 langkah ... Langkah berikutnya Latih satu resep sampai hasilnya konsisten, lalu catat takarannya"`) |
| **Beranda Hero & Navigasi** | `node --test server/tests/beranda-hero-navigasi.test.js` | **23 / 27 PASS, 4 FAIL** (rincian investigasi pada §5.2) |
| **Tes DB (`kemajuan.test.js`, `persiapan-ujian.test.js`, dll.)** | Tidak dijalankan | **TIDAK DIJALANKAN** (pembatasan isolasi DB) |

### 5.2 Investigasi Empat Kegagalan `beranda-hero-navigasi.test.js`

Pemeriksaan read-only terhadap [beranda-hero-navigasi.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/beranda-hero-navigasi.test.js#L8-L314), [luar-repo.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/luar-repo.js#L13-L99), `git show HEAD:components/screens/IsiKelasScreen.tsx`, serta metadata berkas lokal [IsiKelasScreen.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/IsiKelasScreen.tsx#L61-L140):

1. **Tiga kegagalan path di luar repo (`[PATH LUAR REPO HILANG]`) — MASALAH LINGKUNGAN (bukan regresi `05C.1`):**
   - Ketiga subtes (`Label lama tidak ada lagi di kode app, server, README, salinan teks, dan lembar review`, `Teks baru LANJUT_074 tercatat DRAF...`, `Teks lama yang menunjuk ke halaman akun ikut diganti "Data Akun"...`) dibungkus oleh `tesDokumenTeks` ([beranda-hero-navigasi.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/beranda-hero-navigasi.test.js#L8-L10)), yang memeriksa berkas `..\docs\salinan-teks-lanjut.md` dan `..\docs\lembar-review-draf-teks.md` pada folder induk (`D:\DATA ALIF\Project - Profesional\EDILAKSO Group\LANJUT - Project`).
   - Direktori induk tersebut memang tidak memiliki folder `docs\`. Ketika dijalankan dengan saklar resmi `LEWATI_TES_LUAR_REPO=1`, hasil berubah menjadi `23 pass, 1 fail, 3 skipped`, mengonfirmasi kegagalan berasal dari tata letak workspace/lingkungan.
2. **Satu kegagalan `IsiKelasScreen.tsx` (`actual: 4 !== expected: 2`) — KEGAGALAN BASELINE WORKING TREE PRA-`05C.1` (bukan regresi `05C.1`):**
   - [beranda-hero-navigasi.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/beranda-hero-navigasi.test.js#L281) menuntut `gerbang.split('Nanti bisa diubah di Data Akun.').length - 1 === 2`.
   - `git show HEAD:components/screens/IsiKelasScreen.tsx` (commit `4815b82`) hanya memuat **2** kemunculan (masing-masing satu pada jalur v1 `IsiKelasScreen` dan `IsiJenisSekolahScreen`).
   - Pada working tree lokal, penambahan cabang `if (ALUR_V2)` oleh redesign Kelompok 3 menduplikasi string tersebut ke `HeaderLayar ringkasan=...` pada kedua komponen, menaikkan total menjadi **4** kemunculan.
   - `LastWriteTime` berkas `components/screens/IsiKelasScreen.tsx` tercatat **`16/12/2026 22:01:27`** — lebih awal dari seluruh rangkaian perbaikan `05B`–`05C.1` (`17/12/2026`), dan berkas ini tidak tersentuh oleh `05C.1`.
   - **Catatan riwayat (`UNCONFIRMED`):** Waktu tepat kapan berkas uji `beranda-hero-navigasi.test.js` pertama kali gagal saat Kelompok 3 berjalan tidak terdokumentasi di laporan `03`/`04` (laporan sebelumnya memakai `npm test` penuh dengan banyak kegagalan atau subset 132 tes), sehingga keterkaitan `05C.1` terbantahkan 100%, sementara catatan log historis pra-`05A` untuk subtes ini bertanda `UNCONFIRMED`.

---

## 6. Risiko Tersisa & Batas Verifikasi

1. **`NOT VERIFIED`:**
   - Persistensi server/database nyata (`R7`, termasuk `GET /konten/checklist`, `GET /kemajuan`, `POST /tujuan`, dan `POST /butir-pribadi` terhadap PostgreSQL dev/prod).
   - Alur OAuth Google nyata.
   - Perangkat fisik Android/iOS (termasuk `fontScale` sistem asli, layar kunci, tombol kembali fisik, safe area nyata, serta `TalkBack` / `VoiceOver`).
2. **Baseline terlama yang masih terbuka di working tree:**
   - 3 kegagalan `alur-masuk-v2.test.js` (dicatat sejak 04B/05A/05C).
   - 1 kegagalan `jejak-waktu-langkah-saya-042.test.js` (dicatat di 05C).
   - 1 kegagalan `IsiKelasScreen.tsx` pada `beranda-hero-navigasi.test.js` akibat cabang `if (ALUR_V2)` + 3 pemeriksaan path luar repo bila `LEWATI_TES_LUAR_REPO` tidak disetel.
3. **Catatan UI/teks non-blocker yang diamati di runtime:**
   - Pada `/akun` (v1 maupun `v2`) saat `persetujuan/saya` mengembalikan `versi_kebijakan_berlaku: 1` tanpa `kebijakan_privasi`, UI memunculkan `"Kebijakan privasi Diterima (versi undefined)"` ketika `kebijakan_privasi` mock bernilai `null` (perilaku mock sintetis; bukan regresi `05C.1`).
   - Sesuai catatan `05C.1`, validasi ketat `kemajuanSah` mengasumsikan `selesai_pada` selalu `string | null`, dan layar non-12 `/daftar-periksa` (`BukanKelas12`) belum diuji terpisah dengan payload cacat di browser (layar tersebut tidak membaca `useButirDaftarPeriksa` maupun `useKemajuan`).

---

## 7. Checklist Penutup Tugas 05C.2

- `REV05C-01` & `REV05C-02` diverifikasi pada payload cacat & kosong sah: **Selesai (`CLOSED` pada Web sintetis)**.
- Verifikasi retry (`/langkah-saya` K12, `/akun` v2 termasuk 3 kasus false-positive harness, `/arah-saya`): **Selesai (`PASS`)**.
- Kompatibilitas `v1 / pilot` (`NAVIGASI_V2=0`) pada `DaftarPeriksaScreen`, `AkunScreen`, `CekPosisiScreen`, `LinimasaScreen`: **Selesai (`12/12 PASS`)**.
- Regresi `tsc`, `05C1`, `05B`, 12 berkas lintas layar, *core journey*, dan investigasi 4 gagal Beranda: **Selesai**.
- Kebersihan working tree: tidak ada source code, assertion, flag permanen, atau proses background dev server yang tertinggal.
