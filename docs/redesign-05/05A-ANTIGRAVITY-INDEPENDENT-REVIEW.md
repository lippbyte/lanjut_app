# LANJUT — Task 05A: Independent Cross-App Review & Browser QA

**Tanggal Review:** 17 Desember 2026  
**Reviewer:** Antigravity (Gemini 4 Hydrogen — Independent QA Reviewer)  
**Basis Kode:** `LANJUT - App` (`HEAD 3df9966e3f217168c35c2fbd81d62589eabc6371` pada branch `lanjut-ui-01b-arah-saya` dengan seluruh perubahan lokal uncommitted 01D–04D dipertahankan)  
**Mode Kerja:** Read-only terhadap source code, backend, API, database, SDK, feature flags, dan riwayat git. Pengujian browser dijalankan terhadap server Metro dev aman (`npm run web:jelajah`) dan ekspor web statis sementara di Chrome dengan API sintetis in-memory (`http://localhost:4000/api/v1/**` di-intercept Playwright).

---

## 1. Ringkasan Eksekutif & Rekomendasi

> **Rekomendasi untuk Tahap Stabilisasi Berikutnya:** **`CONDITIONAL GO` (Web QA & Stabilisasi Terarah)**  
> - **Seluruh 4 item closure Kelompok 3** (`VIS03-01` web URL cleanup, `VIS03-02` kontras wordmark splash, `VIS03-03` fokus keyboard & live region `PengantarV2`, dan `VIS03-04` short landscape `812×375` / `360×410`) **terverifikasi `CLOSED` di Web**.  
> - **Kualitas visual & arsitektur produk lintas aplikasi sangat kohesif:** `Arah Saya 01D`, Kelompok 1, 2, 3, dan 4 terasa sebagai satu produk Living Companion yang konsisten (tipografi Poppins, palet token terang/gelap, maskot tunggal kontekstual, navigasi 4/5 pilar mobile & sidebar desktop).  
> - **Ditemukan 3 temuan P1 baru dan 2 temuan P2 baru** di luar backlog lama, yang perlu diselesaikan pada tahap stabilisasi oleh Claude Code sebelum dinyatakan siap penuh:
>   1. **`REV05-01` (P1):** Validasi bentuk respons API 04D hanya diterapkan pada 3 hook (`useJelajahV2`, `useJalurSayaV2`, `useButirPribadi`), sementara `useArahSaya`, `useLangkahSayaV2`, dan `useJejakWaktuV2` masih dapat **crash (`TypeError`)** saat menerima payload cacat sebelum halaman lain dikunjungi; `/langkah-saya` juga tidak menampilkan aksi `Coba lagi` saat `GET /butir-pribadi` gagal validasi.
>   2. **`REV05-02` (P1):** Chip penyaring jalur di `JelajahV2` (`/discover`) dan label jalur di `ProfilEksplorasiV2` (`/discover-profil`) menampilkan **`"Belum bisa dipilih"`** untuk jalur resmi yang disetujui (`bekerja`, dll.) karena `daftarJalur` tidak diteruskan dan `lib/jelajahV2.ts` menganggap `nama.toLowerCase() === id.toLowerCase()` sebagai kebocoran id mentah.
>   3. **`REV05-03` (P1):** Pill filter tujuan berjudul panjang di `LangkahSayaV2` (`PilFilterKonteksV2`) **terpotong melewati batas kanan** layar mobile (`390×844`).
>   4. **`REV05-04` (P2):** Halaman `/discover-refleksi` tidak memiliki elemen heading `<h1>` pada konten halaman (`h1Count = 0`).
>   5. **`REV05-05` (P2):** Drift baseline unit test bertambah menjadi **5 kegagalan** di dua suite (3 lama di `alur-masuk-v2.test.js` + 2 di `redesign-01d.test.js` akibat pembaruan `RUTE_LANGIT` pada 04B).
> - **Batas Verifikasi (`NOT VERIFIED`):** Persistensi server/database nyata (`R7`), OAuth Google sungguhan, serta perangkat fisik Android & iOS (`TalkBack`, `VoiceOver`, safe-area fisik, keyboard lunak OS, tombol kembali perangkat keras) tetap **`NOT VERIFIED`**.

---

## 2. Verifikasi Statis & Baseline Pengujian (Diamati Langsung)

| Pemeriksaan | Perintah | Hasil Observasi Langsung |
| --- | --- | --- |
| **TypeScript** | `npx tsc --noEmit --pretty false` | **PASS** (Exit code `0`) |
| **Release Gate** | `npm run periksa-gerbang-rilis` | **EXIT `1` (`BELUM BOLEH BUILD`)**: 19 `[ISI` kebijakan kosong, 3 draf belum disetujui, 45 berkas lain memuat 153 penanda `DRAF`. Sesuai kebijakan bahwa saklar tetap `0` di konfigurasi rilis. |
| **Suite Kelompok 3** | `node --test server/tests/redesign-03b.test.js server/tests/pembuka-kelinci.test.js server/tests/alur-masuk-v2.test.js` | **57/60 PASS, 3 FAIL** (`redesign-03b` & `pembuka-kelinci` lulus penuh; 3 gagal di `alur-masuk-v2.test.js`: `TampilanAkunV2.tsx`, `ProfilEksplorasiV2.tsx`, `LatarLangit.tsx`). |
| **Suite Kelompok 4 & Navigasi** | `node --test server/tests/jelajah-v2.test.js server/tests/jelajah-bidang.test.js server/tests/discover-app.test.js server/tests/jalur-saya-v2.test.js server/tests/navigasi-049.test.js server/tests/responsif-web-045.test.js server/tests/restore-v1-arah-saya.test.js` | **87/87 PASS** (22 suites, 0 gagal). |
| **Gabungan 8 Berkas (04D ref)** | `node --test ... (7 berkas di atas + alur-masuk-v2.test.js)` | **118/121 PASS, 3 FAIL** (ketiga kegagalan seluruhnya di `alur-masuk-v2.test.js`). |
| **Suite Redesign 01D–03** | `node --test server/tests/redesign-01d.test.js server/tests/redesign-02-kelompok1.test.js server/tests/redesign-02-kelompok2.test.js server/tests/redesign-03.test.js server/tests/akun-privasi-v2.test.js server/tests/jejak-waktu-langkah-saya-v2.test.js server/tests/mode-gelap-v2.test.js` | **73/75 PASS, 2 FAIL**. Kedua kegagalan berasal dari `redesign-01d.test.js` (`RUTE_LANGIT` di `AppShellV2.tsx` kini memasukkan `/discover` dan `/discover-bidang` sejak 04B). |

---

## 3. Independent Closure Review

### 3.1 Kelompok 3 (`VIS03-01` – `VIS03-04`)

| ID | Fokus | Status Independen | Bukti Observasi Langsung |
| --- | --- | :---: | --- |
| **`VIS03-01`** | OAuth URL cleanup (`/masuk-google`) | **`CLOSED` (Web)** | Diuji pada Metro dev (`http://localhost:8089/masuk-google#id_token=fake-secret-token&state=bad&access_token=abc`) dan ekspor statis (`expo export --platform web`). `public/index.html` memuat `<meta name="referrer" content="strict-origin">` dan `/callback-google.js`. `location.hash` dan `location.search` kosong (`""`) segera setelah load dan tetap kosong setelah 3 detik (`0` pageerror, fallback `KerangkaV2` tampil). *OAuth Google nyata & deep-link native: `NOT VERIFIED`.* |
| **`VIS03-02`** | Kontras wordmark splash (`PembukaKelinci`) | **`CLOSED` (Web)** | Diuji pada `360×640`, `390×844`, dan `1280×800` (Light & Dark). Mode terang menampilkan wordmark `Lanjut` di dalam kapsul navy `warnaTerang.badgeLogo` (`#2F5273`), kontras tajam. Mode gelap menampilkan wordmark putih langsung di atas latar gelap. Bukti: [k3-splash-light-390x844.png](screenshots/k3-splash-light-390x844.png), [k3-splash-dark-390x844.png](screenshots/k3-splash-dark-390x844.png). |
| **`VIS03-03`** | Fokus keyboard & live region (`PengantarV2`) | **`CLOSED` (Web)** | Pada `390×844`: menekan `Berikutnya` lalu `Enter` pada `Sebelumnya` mengarahkan fokus ke tombol `Berikutnya` (`tag: BUTTON`, bukan `BODY`). Maju hingga kartu 3 memindahkan fokus ke `Mulai`. Kontainer `role="status"` (`aria-live="polite"`) memiliki teks aksesibel `"Kartu 2 dari 3. Tiga jalur"`. *Pembaca layar fisik TalkBack/VoiceOver: `NOT VERIFIED`.* |
| **`VIS03-04`** | Short landscape (`812×375`) & layar pendek (`360×410`) | **`CLOSED` (Web)** | Pada `812×375`: `PengantarV2` menampilkan mode ringkas (ikon kelinci kecil + `Lewati`, `Berikutnya`, `Mulai`, `Saya sudah punya akun` utuh di `y <= 355 px`), `MasukV2` menyandingkan input nama & sandi sehingga seluruh CTA (`Masuk`, `Masuk dengan kode email`, `Daftar`) terlihat dalam fold (`y <= 374 px`), `DaftarV2` menampilkan `Lanjut` utuh (`y <= 336 px`). Pada `360×410`: `PengantarV2` muat utuh (`y <= 377 px`), `0` overflow horizontal. Bukti: [k3-vis03-04-pengantar-812x375.png](screenshots/k3-vis03-04-pengantar-812x375.png), [k3-vis03-04-masuk-812x375.png](screenshots/k3-vis03-04-masuk-812x375.png), [k3-vis03-04-pengantar-360x410.png](screenshots/k3-vis03-04-pengantar-360x410.png). |

*Catatan P2 Kelompok 3 yang masih terbuka dari backlog lama:* `VIS03-06` teramati masih terjadi pada [k3-daftar-ortu-390-light.png](screenshots/k3-daftar-ortu-390-light.png) (tombol `Lanjut` berstatus `disabled` di langkah persetujuan orang tua `<18`, namun mempertahankan garis tepi gelap).

### 3.2 Kelompok 4 (Jelajah, Detail Bidang, & Reliability 04D)

| Aspek Review | Status | Bukti Observasi Langsung |
| --- | :---: | --- |
| **Jelajah (`/discover`) & penyaringan draf** | **PASS (dengan temuan `REV05-02`)** | Kartu `Kuliner` tampil lengkap dengan pratinjau 3 jalur; kartu server berstatus `disetujui` tampil; kartu `status_teks: "draf"` tersaring bersih. **Temuan `REV05-02`:** chip filter jalur pada kartu server merender `"Belum bisa dipilih"`. |
| **Detail Bidang (`/discover-bidang`) & 3 jalur** | **PASS** | `GambaranBidang` menampilkan `Melanjutkan`, `Bekerja`, dan `Wirausaha` sejajar secara visual (horizontal 3 kolom pada `1280×800`, daftar berikon di `360–390 px`), `Contoh kegiatan` dan `Keterampilan yang dipakai` expand/collapse bersih, serta fallback `Konten belum tersedia` tampil pada `?bidang=tidak-ada`. |
| **Progressive disclosure & sumber** | **PASS** | Pada `?bidang=kuliner&jalur=bekerja`: tab berpindah bersih antar jalur (`Wirausaha` / `Bekerja`), pengantar pilihan tampil lebih dulu dan `Lihat detail` membuka rincian lanjutan, panel `Kelebihan`, `Tantangan`, `Yang perlu disiapkan`, dan daftar `Sumber` berfungsi. |
| **Konversi bidang → tujuan → langkah → Arah Saya** | **PASS** | Alur `Kerja di dapur` → `Jadikan tujuan` → `Simpan` (`POST /tujuan`) → `Langkah persiapan` → centang saran → `Tambahkan langkah terpilih` (`POST /butir-pribadi`) → `Lihat di Arah Saya` berhasil terintegrasi di kartu `Tujuan` & `Langkah berikutnya` pada `ArahSayaV2`. Bukti: [k4-rencana-tujuan-390-terang.png](screenshots/k4-rencana-tujuan-390-terang.png), [k4-arah-saya-integrated-390.png](screenshots/k4-arah-saya-integrated-390.png). |
| **R1 Gagal simpan langkah (parsial 503 + retry)** | **PASS** | Validasi kosong menampilkan pesan kesalahan. Pada 2 langkah terpilih dengan langkah ke-2 gagal `503`: tampil pesan `Sebagian langkah belum tersimpan. Coba lagi.` + `1 langkah ditambahkan.`, langkah 1 terkunci selesai, langkah 2 tetap tercentang, dan klik ulang mengirim tepat `1` `POST /butir-pribadi` untuk langkah yang belum tersimpan. Bukti: [k4-r1-partial-fail-390.png](screenshots/k4-r1-partial-fail-390.png). |
| **R2 Sesi berakhir (`401 SESI_KEDALUWARSA`)** | **PASS** | Respons `401 SESI_KEDALUWARSA` pada `/discover` membersihkan sesi dan mengarahkan ke `/masuk` dengan banner sesi berakhir. |
| **R3 Offline / network abort & pemulihan** | **PASS** | Abort jaringan pada `/discover/kartu` menampilkan `Belum bisa memuat data` + `Coba lagi`; setelah koneksi dipulihkan, tombol `Coba lagi` memuat kembali `Kuliner` dan kartu server. |
| **R4 Validasi respons API rusak** | **SEBAGIAN (`REV05-01`)** | `useJelajahV2` (`/discover`), `useJalurSayaV2` (`/jalur-tujuan`), dan `useButirPribadi` tidak crash untuk payload cacat yang dihardening di 04D (`discover` & `jalur-tujuan` menampilkan `Coba lagi`). **Namun**, rute lintas aplikasi (`Arah Saya`, `Langkah Saya`, `Jejak Waktu`) crash pada endpoint tidak tervalidasi (`REV05-01`). |
| **R5 Loading lambat & R6 Langkah selesai** | **PASS** | Pada penundaan respons `/discover/kartu` selama 3,5 detik, data muncul utuh setelah respons selesai. Penandaan langkah selesai pada `/langkah-saya` (`PUT /butir-pribadi/:id/selesai`) menghilangkan langkah tersebut dari kartu `Langkah berikutnya` di `/arah-saya`. |
| **R7 Persistensi server/DB nyata** | **`NOT VERIFIED`** | Tidak ada API development lokal yang aktif pada port `4000`; seluruh QA menggunakan mock API in-memory dan tidak menyentuh database lokal maupun produksi. |

---

## 4. Evaluasi Visual & UX Lintas Aplikasi (Acuan: Arah Saya 01D)

1. **Kesatuan Produk & Living Companion:** Sangat baik. Bahasa visual `HalamanLangit` + `LatarLangit` (gradasi langit biru pucat/malam, siluet sekolah & awan, maskot tunggal sesuai konteks) menyatu mulus dari `Arah Saya` hingga `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`, `Jelajah`, `Bidang`, dan alur masuk `PengantarV2`/`MasukV2`/`DaftarV2`.
2. **Hierarki, Kepadatan, & Keterbacaan:** Kartu permukaan memiliki ruang napas yang baik; seluruh teks terlihat pada halaman v2 merender `Poppins` (`poppinsLoaded: true`), sementara `SourceSans3_400Regular` hanya muncul pada teks pengumuman screen-reader tersembunyi (`sr-only` di `AppShellV2`).
3. **Navigasi Mobile & Desktop:**
   - Mobile (`360×640`, `390×844`): Floating pill `TabBarV2` menampilkan 5 pilar (`Arah Saya`, `Jelajah`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`) dan tombol utilitas `Akun` di AppBar atas tanpa tumpang-tindih maupun overflow horizontal (`scrollW === vw` di semua rute yang diaudit).
   - Tablet (`768×1024`) & Desktop (`1280×800`): `SidebarV2` ciut (rail pada `768 px`) dan penuh (pada `1280 px`) menempatkan 5 pilar utama di atas pemisah serta `Profil Saya` + `Akun & Privasi` di bawah pemisah, menjaga paritas penuh dengan mobile.
4. **Mode Terang & Gelap:** Palet mode gelap (`#0D1B2A` halaman, permukaan lembut biru malam, aksen biru langit lembut) konsisten di seluruh rute v2 termasuk `JelajahV2`, `BidangV2`, `TampilanAkunV2`, dan `TerimaKebijakanV2`.
5. **Empty / Loading / Error & Journey Tambahan:**
   - Perjalanan `Login gagal → Login sukses`, `GerbangArahV2` (`503` → `Lanjut dulu` ke `/arah-saya`), `Ubah profil` (`/akun` `PATCH /pengguna/saya`), dan `Keluar` (`POST /auth/keluar` + bersihkan token `localStorage`) berjalan bersih.

---

## 5. Daftar Temuan (Baru vs Backlog)

### 5.1 Temuan Baru (Hasil Review 05A)

#### `[REV05-01]` P1 — Hook Lintas Layar (`useArahSaya`, `useLangkahSayaV2`, `useJejakWaktuV2`) Belum Memvalidasi Bentuk Respons API, Memicu Crash Saat Payload Cacat
- **Halaman:** `/arah-saya`, `/langkah-saya`, `/jejak-waktu`
- **Komponen / Berkas Terkait:** `hooks/useArahSaya.ts`, `hooks/useLangkahSayaV2.ts`, `hooks/useJejakWaktuV2.ts`, `hooks/useProdi.ts`, `lib/langkahSayaV2.ts` (`saringDaftarProdi`), `components/screens/v2/LangkahSayaV2.tsx`
- **Langkah Reproduksi:**
  1. Buka aplikasi langsung ke `/arah-saya` (sebelum mengunjungi `/jalur-tujuan`) ketika `GET /tujuan` mengembalikan `{"tujuan": [null]}`.
  2. Atau buka `/jejak-waktu` ketika `GET /tujuan/perjalanan` mengembalikan `{}` (non-array).
  3. Atau buka `/langkah-saya` ketika `GET /konten/prodi` mengembalikan `{}` (atau `GET /butir-pribadi` mengembalikan `{}`).
- **Expected vs Actual:**
  - *Expected:* Sama seperti 04D di `/discover` dan `/jalur-tujuan`, respons cacat ditolak secara aman dan menampilkan keadaan galat dengan tombol `Coba lagi`.
  - *Actual:* Terjadi uncaught `pageerror` yang merobohkan tampilan halaman (`textSample === ""`):
    - `/arah-saya`: `TypeError: Cannot read properties of null (reading 'status')`
    - `/jejak-waktu`: `TypeError: perjalananQuery.data is not iterable`
    - `/langkah-saya` (`/konten/prodi` non-array): `TypeError: daftar is not iterable`
    - Tambahan di `/langkah-saya`: saat `GET /butir-pribadi` mengembalikan `{}` (yang sudah melempar `RESPONS_TIDAK_SAH` di `useButirPribadi.ts`), halaman merender tanpa crash tetapi tidak menampilkan banner galat maupun tombol `Coba lagi` (`hasRetry: false`).
- **Rekomendasi Perbaikan:** Ekstrak helper validasi/parser respons bersama (untuk `/tujuan`, `/jalur-minat`, `/jalur-minat/saya`, `/tujuan/perjalanan`, `/konten/prodi`, `/konten/mapel`) agar seluruh hook yang berbagi kunci query `['jalur_tujuan', ...]` atau endpoint daftar melakukan validasi seragam sebelum mengembalikan data ke komponen; tampilkan status galat + `Coba lagi` di `LangkahSayaV2` saat `pribadiQuery.isError`.

#### `[REV05-02]` P1 — Chip Filter `JelajahV2` dan Label Jalur `ProfilEksplorasiV2` Menampilkan `"Belum bisa dipilih"` untuk Jalur Resmi yang Disetujui
- **Halaman:** `/discover` dan `/discover-profil`
- **Komponen / Berkas Terkait:** `components/screens/v2/JelajahV2.tsx` (baris 91), `components/screens/v2/ProfilEksplorasiV2.tsx`, `lib/jelajahV2.ts` (`jalurPenyaringKartu` baris 180–194, `labelJalurProfilV2` baris 207–242)
- **Bukti Screenshot:** [ca-discover-390x844-light.png](screenshots/ca-discover-390x844-light.png), [ca-discover-1280x800-light.png](screenshots/ca-discover-1280x800-light.png), [ca-discover-profil-1280x800-light.png](screenshots/ca-discover-profil-1280x800-light.png)
- **Langkah Reproduksi:**
  1. Buka `/discover` saat API `/discover/kartu` mengembalikan kartu `disetujui` yang memiliki `jalur_minat_id: "bekerja"`.
  2. Buka `/discover-profil` saat `profil.jalur` berisi `[{"id": "bekerja", "nama": "Bekerja"}]`.
- **Expected vs Actual:**
  - *Expected:* Chip filter di `/discover` dan daftar jalur di `/discover-profil` menampilkan nama jalur resmi `"Bekerja"`.
  - *Actual:* Keduanya menampilkan `"Belum bisa dipilih"`. Di `JelajahV2.tsx:91`, `jalurPenyaringKartu(daftarKartuSah)` dipanggil tanpa argumen kedua `daftarJalur`, sehingga `labelJalur("bekerja", undefined)` mengembalikan `null` dan jatuh ke `LABEL_JALUR_NETRAL`. Di `ProfilEksplorasiV2`, `daftarLabelJalurProfilV2` juga tidak menerima `daftarJalur` dan `lib/jelajahV2.ts:232` memeriksa `namaBersih.toLowerCase() === idBersih.toLowerCase()` (`"Bekerja".toLowerCase() === "bekerja"`), sehingga jalur resmi dengan nama sama dengan id (case-insensitive) salah dikira sebagai kebocoran id mentah.
- **Rekomendasi Perbaikan:** Ambil/teruskan `daftarJalur` (`useDaftarJalurV2` / `/jalur-minat`) ke `jalurPenyaringKartu` di `JelajahV2.tsx` serta `daftarLabelJalurProfilV2` di `ProfilEksplorasiV2.tsx`, dan perbaiki heuristik `labelJalurProfilV2` agar memvalidasi terhadap daftar jalur disetujui dari `/jalur-minat` (bukan memblokir `nama` yang kebetulan sama ejaan dengan `id`).

#### `[REV05-03]` P1 — Pill Filter Tujuan Panjang di `LangkahSayaV2` Terpotong Melewati Batas Kanan Mobile
- **Halaman:** `/langkah-saya`
- **Komponen / Berkas Terkait:** `components/screens/v2/LangkahSayaV2.tsx` (`PilFilterKonteksV2`, baris 786–827, gaya `s.pil` baris 2030–2038)
- **Bukti Screenshot:** [ca-langkah-saya-390x844-light.png](screenshots/ca-langkah-saya-390x844-light.png)
- **Langkah Reproduksi:**
  1. Buat tujuan aktif dengan judul cukup panjang (mis. `"Menjadi juru masak pemula yang siap kerja di dapur"`).
  2. Buka `/langkah-saya` pada viewport `390×844` (atau `360×640`).
- **Expected vs Actual:**
  - *Expected:* Pill filter tujuan menyesuaikan lebar kontainer (membungkus teks atau `ellipsizeMode="tail"` dalam `maxWidth: '100%'`) sehingga seluruh bingkai pill dan teks terbaca rapi di dalam batas kartu/layar.
  - *Actual:* Pill memanjang melewati tepi kanan kontainer sehingga kata terakhir dan tepi kanan bingkai terpotong.
- **Rekomendasi Perbaikan:** Tambahkan `maxWidth: '100%'` pada gaya `s.pil` serta `flexShrink: 1` (dan `numberOfLines={1}` / wrap yang rapi) pada `<Teks>` di dalam `PilFilterKonteksV2`.

#### `[REV05-04]` P2 — Halaman `/discover-refleksi` Tidak Memiliki Heading `<h1>` pada Konten
- **Halaman:** `/discover-refleksi?kartu=<id>`
- **Komponen / Berkas Terkait:** `components/screens/v2/JelajahV2.tsx` (`RefleksiJelajahV2` / `FormRefleksiV2`, baris 636–649)
- **Bukti Screenshot:** [ca-discover-refleksi-390x844-light.png](screenshots/ca-discover-refleksi-390x844-light.png)
- **Expected vs Actual:** Halaman anak v2 lain (`RencanaBidangV2`, `ProfilEksplorasiV2`, `TujuanTulisV2`) menyediakan `<h1>` (`varian="h1"`) sebagai penanda topik halaman, sedangkan `FormRefleksiV2` memakai `varian="judulKecil"` sehingga `h1Count === 0` pada `390×844` maupun `1280×800`.
- **Rekomendasi Perbaikan:** Tambahkan heading `varian="h1"` (mis. `"Tulis refleksi"` atau judul utama kartu/formulir yang konsisten dengan header anak) di atas kartu ringkas pada `FormRefleksiV2`.

#### `[REV05-05]` P2 — 5 Kegagalan Tes Unit Lintas Layar & Baseline (`alur-masuk-v2.test.js` & `redesign-01d.test.js`)
- **Berkas:** `server/tests/alur-masuk-v2.test.js` (3 gagal) dan `server/tests/redesign-01d.test.js` (2 gagal)
- **Expected vs Actual:** 3 pemeriksaan statis `alur-masuk-v2.test.js` masih gagal pada pola lama (`TampilanAkunV2.tsx`, `ProfilEksplorasiV2.tsx`, `LatarLangit.tsx`), dan 2 tes di `redesign-01d.test.js` gagal karena masih mengasumsikan `RUTE_LANGIT` di `AppShellV2.tsx` tidak menyertakan `/discover` dan `/discover-bidang` yang sengaja ditambahkan pada Task 04B.
- **Rekomendasi Perbaikan:** Pemilik tes meninjau dan menyelaraskan cakupan pemindaian `alur-masuk-v2.test.js` serta memperbarui ekspektasi `RUTE_LANGIT` pada `redesign-01d.test.js` (dan `redesign-02-kelompok1.test.js` jika terkait) sesuai keputusan desain 04B.

---

### 5.2 Backlog Tercatat (Non-Baru) yang Tetap Terbuka

- **`VIS03-06` (P2):** Pada `/daftar` langkah persetujuan orang tua (`<18`), tombol `Lanjut` dalam keadaan `disabled` tetap menampilkan garis tepi gelap ([k3-daftar-ortu-390-light.png](screenshots/k3-daftar-ortu-390-light.png)).
- **`VIS03-05`, `VIS03-07`, `VIS03-08`, `VIS03-09` (P2):** Sesuai catatan backlog pada `docs/redesign-03/03B-SELF-VERIFICATION.md` dan `docs/redesign-03/ANTIGRAVITY-VISUAL-03-REVIEW.md` (menunggu konfirmasi PO/legal & perbaikan minor terpisah).
- **`R7` & Native Device (`NOT VERIFIED`):** Pengujian persistensi server/database development yang terisolasi, OAuth Google nyata, dan pengujian fisik Android/iOS (safe area, keyboard lunak, `fontScale` sistem, tombol kembali hardware, TalkBack/VoiceOver) belum dijalankan.

---

## 6. Lampiran Bukti Screenshot Utama

Seluruh tangkapan layar disimpan di `docs/redesign-05/screenshots/` (tidak termasuk file sementara di luar repo). Sampel perwakilan:

- **Kelompok 3:** [Splash Light 390](screenshots/k3-splash-light-390x844.png) · [Splash Dark 390](screenshots/k3-splash-dark-390x844.png) · [Pengantar 812×375](screenshots/k3-vis03-04-pengantar-812x375.png) · [Masuk 812×375](screenshots/k3-vis03-04-masuk-812x375.png) · [Pengantar 360×410](screenshots/k3-vis03-04-pengantar-360x410.png) · [Daftar Ortu 390](screenshots/k3-daftar-ortu-390-light.png)
- **Kelompok 4 & Temuan:** [Jelajah 390 (REV05-02)](screenshots/ca-discover-390x844-light.png) · [Jelajah 1280 (REV05-02)](screenshots/ca-discover-1280x800-light.png) · [Profil 1280 (REV05-02)](screenshots/ca-discover-profil-1280x800-light.png) · [Bidang Kuliner 390](screenshots/ca-bidang-kuliner-390x844-light.png) · [Bidang Kuliner 1280](screenshots/ca-bidang-kuliner-1280x800-light.png) · [Bidang Bekerja 1280 Dark](screenshots/ca-bidang-bekerja-1280x800-dark.png) · [Rencana Tujuan 390](screenshots/k4-rencana-tujuan-390-terang.png) · [Rencana Langkah 390](screenshots/k4-rencana-langkah-390-terang.png) · [R1 Partial Fail 390](screenshots/k4-r1-partial-fail-390.png) · [Refleksi 390 (REV05-04)](screenshots/ca-discover-refleksi-390x844-light.png)
- **Cross-App & Living Companion:** [Arah Saya 390 Terang](screenshots/k4-arah-saya-integrated-390.png) · [Arah Saya 390 Gelap](screenshots/ca-arah-saya-390x844-dark.png) · [Arah Saya 768](screenshots/ca-arah-saya-768x1024-light.png) · [Langkah Saya 390 (REV05-03)](screenshots/ca-langkah-saya-390x844-light.png) · [Jejak Waktu 390](screenshots/ca-jejak-waktu-390x844-light.png) · [Jalur Saya 390](screenshots/ca-jalur-tujuan-390x844-light.png) · [Akun 390 Gelap](screenshots/ca-akun-390x844-dark.png) · [Terima Kebijakan 390 Gelap](screenshots/ca-terima-kebijakan-390x844-dark.png)
