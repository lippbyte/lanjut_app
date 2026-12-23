# LANJUT — Astra Implementation Independent Review (Redesign 02B)

**Tanggal review:** 16 Desember 2026  
**Reviewer:** Antigravity (Independent Senior Mobile UX Reviewer + Visual QA)  
**Objek review:** Implementasi LANJUT Redesign 02B (Kelompok 1 & Kelompok 2) oleh Codex GPT-6.3 Astra High pada working tree branch `lanjut-ui-01b-arah-saya` (`HEAD 3df9966`, uncommitted & unpushed)  
**Mode kerja:** Read-only terhadap source code, skrip tes, database, dan data bisnis  
**Rekomendasi akhir:** **CONDITIONAL GO**

---

## 1. Ringkasan Eksekutif & Rekomendasi

> **Rekomendasi: CONDITIONAL GO (0 P0 · 6 P1 · 5 P2)**
>
> Implementasi Codex GPT-6.3 Astra High pada Kelompok 1 (`/langkah-saya`, `/jalur-tujuan`, `/jalur-tujuan-tulis`, `/jejak-waktu`) dan Kelompok 2 (`/akun`, `/discover-profil`, `/terima-kebijakan`, `/kebijakan-privasi`, `PromptKebijakanV2`) memiliki fondasi fungsional, keamanan privasi, integritas kebijakan, dan aksesibilitas dasar yang **kuat dan bebas blocker (0 P0)**. Seluruh alur privasi PII, persetujuan kebijakan, feature flags, target sentuh >= 48 pt, kontras WCAG, serta isolasi berkas Jelajah lulus audit independen.
>
> Namun, terdapat **6 temuan P1 (perbaikan wajib sebelum penerimaan)** yang nyata secara visual maupun aksesibilitas: (1) double header pada `/jalur-tujuan-tulis` di tablet/desktop, (2) token `tipografiPoppins.label` berukuran `20 pt` yang membuat label formulir lebih besar dari judul modal/seksi, (3) tumpang-tindih lencana centang di atas ilustrasi ubin `Jalur Saya` pada `360–375 px`, (4) `SidebarV2` tablet/desktop masih merender `Source Sans 3` bukan Poppins, (5) konflik dual-maskot + lingkaran terang `#B4E1EB` di mode gelap + tombol CTA tidak sejajar pada keadaan kosong Kelompok 1, serta (6) perilaku fokus awal `DialogV2` yang berisiko menggulir `PromptKebijakanV2` melewati judul & status draf pada layar mobile pendek (`360×640`).
>
> **Syarat menuju GO (sebelum Kelompok 3 dimulai):** selesaikan seluruh 6 temuan P1 (`ASTRA-01` s.d. `ASTRA-06`) dan verifikasi ulang tangkapan layar pada `360`, `375`, `390`, `768`, dan `1280 px` (terang & gelap). Seluruh perbaikan P1 bersifat terlokalisasi di lapisan presentasi tanpa menyentuh API, database, atau logika bisnis.

### Ringkasan Jumlah Temuan

| Severity | Jumlah | ID Temuan | Ringkasan |
| --- | :---: | --- | --- |
| **P0 (Blocker)** | **0** | — | Tidak ada crash, kebocoran PII, hilangnya teks kebijakan, perubahan perilaku tindakan sensitif, atau kebocoran rute Jelajah/feature flag. |
| **P1 (Wajib sebelum penerimaan)** | **6** | `ASTRA-01` – `ASTRA-06` | Double header desktop `/jalur-tujuan-tulis`, `tipografiPoppins.label` 20 pt, overlap lencana centang ubin jalur `360–375 px`, font `Source Sans 3` pada `SidebarV2`, dual-maskot + CTA meleset pada empty state Kelompok 1, auto-scroll fokus awal `PromptKebijakanV2`. |
| **P2 (Minor / polish)** | **5** | `ASTRA-07` – `ASTRA-11` | Pratinjau mode gelap menyatu di `PilihModeTampilanV2`, kartu `Prodi pilihan` kosong di atas tujuan aktif, label lama `"Daftar Periksa"` berdampingan dengan `"Langkah Saya"`, celah semantik a11y minor (`h1 → h3`, `aria-controls`, live-region ganda), dan penyelarasan minor Kelompok 1–2 / dokumentasi. |

---

## 2. Ruang Lingkup, Referensi, Metodologi & Batasan

### Referensi yang Digunakan
1. **Arah Saya 01D (disetujui PO):** `docs/redesign-01/fase-1d/LAPORAN.md`, `VISUAL-COMPARISON.md`, `banding-1-mockup-01c-01d.png`.
2. **EDILAKSO Design Standard & Token v2:** `docs/desain-token-v2.md`, `task/08-instruksi-desain-lanjut.md`, `docs/refinement-051/01-design-system.md`, `theme/v2/token.ts`.
3. **Mockup Living Companion:** `LANJUT_Visual_References_v1/LANJUT_UI_Visual_References_v1/` dengan koreksi pemetaan berkas di `docs/redesign-01/MANIFEST-REFERENSI-VISUAL.md` (`07_level_in.png` = Jalur Saya, `08_arsip_belajar.png` = Tulis Tujuan).
4. **Apple Human Interface Guidelines (prinsip mobile UX):** Clarity, Deference, Visual Hierarchy, Touch Targets & Hit Testing, Adaptive Layout, Dark Mode Elevation, Destructive Action Confirmation, Dynamic Type.
5. **Laporan Codex:** `docs/redesign-02/KELOMPOK-1-CLOSURE.md`, `docs/redesign-02/KELOMPOK-2-LAPORAN.md`, `docs/redesign-02/bukti-02b/hasil-web.csv`, `docs/redesign-02/INVENTARIS-RUTE.md`.
6. **Catatan keterbukaan dokumen:** Dokumen standalone *"LANJUT DESIGN STANDARD 02 — Living Companion"* dan *"Serah terima LANJUT Redesign 02B ke Codex.md"* **tidak ditemukan** di dalam workspace (selaras dengan catatan Codex pada `KELOMPOK-2-LAPORAN.md` baris 72). Evaluasi dilakukan secara ketat berdasarkan seluruh acuan aktual yang tersedia di repo.

### Verifikasi Statis, Tes Unit & Integritas Repo (Independen)
- **Git status & kebersihan diff:** Branch `lanjut-ui-01b-arah-saya` (`HEAD 3df9966`), `git diff --check` exit code `0`, `npx tsc --noEmit` exit code `0`.
- **Isolasi area terlarang (Jelajah):** Seluruh 4 berkas Jelajah terkonfirmasi **tidak tersentuh** (`BidangV2.tsx`, `JelajahV2.tsx`, `JelajahUI.tsx`, `GridResponsifV2.tsx`).
- **Kontras warna WCAG:** `node server/tools/kontras-token.js` -> **45/45 pasangan terang LULUS**, **45/45 pasangan gelap LULUS**.
- **Tes otomatis relevan (15 suite):** **187/187 LULUS** (`jalur-saya-v2`, `jalur-tujuan-app`, `jejak-waktu-langkah-saya-v2`, `redesign-01d`, `redesign-02-kelompok1`, `refinement-051`, `akun-privasi-v2`, `data-akun-app` dengan `--env-file=server/.env`, `mode-gelap-v2`, `perbaikan-mode-gelap-039`, `perbaikan-kritis-048`, `alat-belajar-saklar-040`, `redesign-02-kelompok2`, `restore-v1-arah-saya`, `navigasi-049`).

### Metodologi QA Browser Independen (Zero DB Mutation)
- Dijalankan langsung menggunakan **Expo Web** (`scripts/web-dev.js --jelajah --port 8089`, 5 saklar pilot aktif: `navigasiV2=1`, `alurMasukV2=1`, `modeGelap=1`, `jalurTujuan=1`, `discover=1`; saklar nonaktif: `kelolaDataAkun=0`, `portofolio=0`, `alatBelajar=0`) terhubung ke **mock API in-memory** (zero sentuhan terhadap PostgreSQL atau data produksi) dan diautomasi via **Playwright + Chrome lokal**.
- **Matriks visual penuh:** 9 rute (`/arah-saya`, `/jalur-tujuan`, `/langkah-saya`, `/jalur-tujuan-tulis`, `/jejak-waktu`, `/akun`, `/discover-profil`, `/terima-kebijakan`, `/kebijakan-privasi`) × 7 viewport (`360×640`, `375×812`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×800`) × 2 mode (`terang`, `gelap`) = **126 pemeriksaan telemetri DOM & tata letak**.
- **Kondisi tepi (39 pemeriksaan):** layar sangat pendek landscape `812×375`, teks/nama sangat panjang (`long`), skala teks `130%` pada `360×640` & `390×844`, keadaan kosong (`empty`) terang & gelap, pengguna belum menyetujui kebijakan (`unconsented` -> `PromptKebijakanV2` + `AjakanVerifikasiEmail`), serta ketidakcocokan versi kebijakan (`version_mismatch`).
- **Bukti visual independen:** 35 tangkapan layar bersih disimpan pada `docs/redesign-02/bukti-antigravity/`.

### Pengungkapan Status Perangkat Native (Wajib)
- **Android native device & iOS native device: `UNVERIFIED`.** Review ini memverifikasi Web Chromium, TypeScript, kontras token, dan unit tests. Keberhasilan browser Web maupun bundel Android sebelumnya **tidak** diklaim sebagai bukti pengujian perangkat native (inset safe-area perangkat fisik, keyboard lunak Android/iOS, `fontScale` sistem OS, dan gesture back native tetap perlu diuji pada perangkat sebelum rilis).

---

## 3. Hasil Visual Review (10 Pertanyaan Kunci)

Setiap penilaian di bawah ini ditautkan langsung pada bukti visual dan pengukuran DOM aktual.

| No | Pertanyaan Evaluasi | Penilaian | Bukti Spesifik & Observasi |
| :---: | --- | :---: | --- |
| 1 | **Apakah tampilannya modern dan tidak terasa kaku?** | **Sebagian besar baik, ada catatan** | Bahasa Living Companion (`HalamanLangit` + lembar putih bersudut 28 + kartu lembut + ikon berwarna) terasa modern, hangat, dan tidak kaku di `/arah-saya`, `/jalur-tujuan`, `/jejak-waktu`, `/akun`, `/discover-profil`, dan `/kebijakan-privasi` ([akun-1280-terang.png](bukti-antigravity/akun-1280-terang.png), [jejak-waktu-390-terang.png](bukti-antigravity/jejak-waktu-390-terang.png)). Namun kesan modern turun ketika double header muncul di `/jalur-tujuan-tulis` desktop ([tulis-tujuan-1280-double-header.png](bukti-antigravity/tulis-tujuan-1280-double-header.png)) dan saat lingkaran kosong lama `#B4E1EB` muncul di mode gelap ([langkah-saya-390-gelap-dual-maskot.png](bukti-antigravity/langkah-saya-390-gelap-dual-maskot.png)). |
| 2 | **Apakah hierarchy jelas?** | **Perlu perbaikan (P1)** | Pada layar baca (`/kebijakan-privasi`, `/discover-profil`, `/akun`) hierarki `h1 (24 pt) → h2 (20 pt) → badan (16 pt)` bersih dan mudah dipindai. Sebaliknya, pada seluruh **formulir & modal** (`/jalur-tujuan-tulis`, modal `Ubah profil`, modal `Ubah Profil`, modal `Tambah Langkah`), token `tipografiPoppins.label` (`20 pt Medium`) terlalu besar—bahkan **lebih besar dari judul modal `"Ubah Profil"` (`18 pt SemiBold`)** ([profil-saya-modal-ubah-390.png](bukti-antigravity/profil-saya-modal-ubah-390.png), [akun-modal-ubah-profil-390.png](bukti-antigravity/akun-modal-ubah-profil-390.png)) (`ASTRA-02`). |
| 3 | **Apakah aksi utama mudah ditemukan?** | **Baik (dengan 1 catatan P2)** | Satu CTA utama per layar tampil jelas (`Tambah langkah` di kepala `Langkah Saya`, `Lengkapi jalurmu`/`Ubah` di kartu identitas `/akun`, `Simpan` di `Tulis Tujuan`, `Terima` + `Nanti saja` di `PromptKebijakanV2`). Seluruh tombol memenuhi ukuran sentuh >= 48 pt (`0` target kecil di 126 cek) dan tidak ada yang tertutup `TabBarV2` saat digulir ke bawah. Catatan kecil: di `/jalur-tujuan` `360×640`, kartu kosong `"Prodi pilihan"` mendorong kartu tujuan aktif ke bawah lipatan layar (`ASTRA-08`). |
| 4 | **Apakah komposisi terasa seimbang?** | **Baik kecuali 2 titik (P1)** | Proporsi ruang napas pada `390–1280 px` seimbang, termasuk penanganan nama panjang yang cerdas di `/akun` (ilustrasi otomatis disembunyikan saat nama > 32 karakter sehingga tidak menumpuk, [akun-nama-panjang-360.png](bukti-antigravity/akun-nama-panjang-360.png)). Namun pada `360–375 px`, 3 ubin jalur terlalu sesak sehingga lencana centang menimpa ilustrasi (`ASTRA-03`), dan di empty state `Jejak Waktu`, tombol CTA `"Langkah Saya"` rata kiri di bawah ikon & teks yang rata tengah ([jejak-waktu-kosong-390-gelap.png](bukti-antigravity/jejak-waktu-kosong-390-gelap.png)) (`ASTRA-05`). |
| 5 | **Apakah setiap card benar-benar diperlukan?** | **Baik, 1 kartu dapat diringkas (P2)** | Penghapusan pembungkus kartu ganda pada `/akun` (Kelompok 2) efektif: daftar tautan (`Profil Saya`, `Nama pengguna dan email`, `Baca kebijakan privasi`, `Keluar`) memakai baris ringan berbatas garis halus, bukan kartu bertumpuk. Satu kartu yang kurang tepat posisinya adalah kartu penuh `"Prodi pilihan — Prodi opsional · Ubah di Akun & Privasi"` di atas tujuan utama pada `/jalur-tujuan` ([jalur-saya-360-terang.png](bukti-antigravity/jalur-saya-360-terang.png)) (`ASTRA-08`). |
| 6 | **Apakah Poppins dan identitas biru konsisten?** | **Belum penuh (P1)** | Palet biru EDILAKSO/LANJUT (`#3B5F80`, `#D6EEFA`, `#0C1B33`, `#9CC3E2`) konsisten dan seluruh 90 pasangan kontras lulus WCAG. Di mobile (`TabBarV2`, `AppBarV2`, isi halaman, input/textarea), Poppins terpasang konsisten. Namun pada **tablet & desktop (`768`, `1024`, `1280 px`)**, seluruh 7 item **`SidebarV2` masih memakai `SourceSans3_400Regular` / `SourceSans3_600SemiBold`** berdampingan langsung dengan isi berhuruf Poppins (`48/48` cek desktop terdeteksi oleh telemetri DOM) (`ASTRA-04`). |
| 7 | **Apakah dark mode dirancang dengan baik?** | **Baik secara umum, ada 3 cacat lokal** | Fondasi Midnight Navy (`#0C1B33` halaman, `#112442` permukaan, `#9CC3E2` aksen, `#F1F5FA` teks) sangat nyaman dibaca di `/jalur-tujuan`, `/akun`, `/discover-profil`, dan `/kebijakan-privasi` ([kebijakan-privasi-1280-gelap.png](bukti-antigravity/kebijakan-privasi-1280-gelap.png), [profil-saya-kosong-390-gelap.png](bukti-antigravity/profil-saya-kosong-390-gelap.png)). Cacat lokal yang perlu diperbaiki: (a) lingkaran `#B4E1EB` pada empty state Kelompok 1 terlalu menyilaukan (`ASTRA-05`), (b) pratinjau kotak `"Gelap"` dan separuh kanan `"Ikuti sistem"` di `PilihModeTampilanV2` menyatu tanpa batas ke kartu gelap `#0C1B33` ([akun-390-gelap.png](bukti-antigravity/akun-390-gelap.png)) (`ASTRA-07`), dan (c) ilustrasi sekolah kartu identitas `/akun` lebih terang (`opacity: 0.78`) dibanding langit Kelompok 1 (`opacity: 0.5`) (`ASTRA-11`). |
| 8 | **Apakah ilustrasi dan maskot digunakan secara bermakna?** | **Perlu penyelarasan (P1)** | Pada Kelompok 2, penggunaan ilustrasi **sangat tepat**: `/akun` hanya memakai pemandangan sekolah (tanpa maskot berlebih), `/discover-profil` kosong memakai `OBJEK.tabletPena` yang bersih ([profil-saya-kosong-390-gelap.png](bukti-antigravity/profil-saya-kosong-390-gelap.png)), dan `/terima-kebijakan` / `/kebijakan-privasi` bebas dekorasi agar fokus bacaan hukum terjaga. Sebaliknya, pada Kelompok 1 (`/langkah-saya`, `/jejak-waktu`, `/jalur-tujuan` kosong), muncul **dua maskot berbeda gaya bersamaan di satu layar**: kelinci Living Companion berwarna di header + kelinci garis lama `mascot-blue.png` di bawahnya ([langkah-saya-390-gelap-dual-maskot.png](bukti-antigravity/langkah-saya-390-gelap-dual-maskot.png), [jejak-waktu-kosong-390-gelap.png](bukti-antigravity/jejak-waktu-kosong-390-gelap.png)) (`ASTRA-05`). |
| 9 | **Apakah layar berbeda terasa sebagai satu produk?** | **Hampir menyatu, perlu jembatan minor** | Kelompok 1 menyatu kuat dengan Arah Saya 01D (`HalamanLangit` + `TabBarV2` melayang). Kelompok 2 terasa tenang dan senada pada tipografi/warna, namun masih menyisakan beberapa jahitan lintas-layar: (a) `/akun` memakai istilah lama `"Buka Daftar Periksa"` tepat di samping sidebar/tab `"Langkah Saya"` ([akun-1280-terang.png](bukti-antigravity/akun-1280-terang.png)) (`ASTRA-09`), (b) gaya empty state Kelompok 1 vs Kelompok 2 berbeda jauh (`ASTRA-05`), dan (c) perilaku header anak desktop berbeda antara `/terima-kebijakan` (bersih 1 header) dan `/jalur-tujuan-tulis` (double header) (`ASTRA-01`). |
| 10 | **Apakah adaptive web menggunakan ruang desktop dengan baik?** | **Baik pada `/akun` & `/jalur-tujuan`, ada catatan** | Tata letak 2 kolom `/akun` pada `1024–1280 px` ([akun-1280-terang.png](bukti-antigravity/akun-1280-terang.png), [akun-1280-gelap.png](bukti-antigravity/akun-1280-gelap.png)) memanfaatkan ruang desktop dengan sangat efektif dan seimbang. Tiga ubin `Jalur Saya` pada `1280 px` ([jalur-saya-1280-gelap.png](bukti-antigravity/jalur-saya-1280-gelap.png)) dan lebar baca (`baca`) pada `/discover-profil` serta `/kebijakan-privasi` nyaman dibaca tanpa baris terlalu panjang. Perbaikan wajib di desktop adalah double header `/jalur-tujuan-tulis` (`ASTRA-01`) dan font `SidebarV2` (`ASTRA-04`), plus tombol `"Kembali"` ganda di `/terima-kebijakan` desktop saat kebijakan sudah diterima ([terima-kebijakan-1280-terang.png](bukti-antigravity/terima-kebijakan-1280-terang.png)) (`ASTRA-11`). |

---

## 4. Hasil Interaction Review & Audit Khusus Kelompok 2

### 4.1 Matriks Interaction Review (12 Aspek)

| Aspek | Status | Hasil Uji Independen & Catatan |
| --- | :---: | --- |
| **Navigation** | **LULUS (dengan catatan `ASTRA-01`, `ASTRA-09`)** | Navigasi antar tab, tombol kembali, pengalihan `/daftar-periksa → /langkah-saya`, dan kembali dari `/kebijakan-privasi` (login -> `/akun`, logout -> `back`/`/daftar`) berfungsi stabil. Tidak ada konten bawah yang tertutup `TabBarV2` di `360×640` (`lastBottom: 510–525 px <= navTop: 542 px` pada semua 7 rute). |
| **Input forms** | **LULUS (dengan catatan `ASTRA-02`)** | Validasi kosong pada `Tulis Tujuan`, `Tambah Langkah (Tulis sendiri)`, dan `Ubah profil` bekerja dan memindahkan fokus ke kolom bermasalah. Pemilih tanggal (`PemilihTanggal`), batas 500 karakter (`x*501` memicu alert langsung di `/discover-profil`), dan validasi kode verifikasi 6 digit (`12` -> `"Kode terdiri dari 6 angka."`, `123456` -> terverifikasi) berjalan akurat. Input & textarea sudah memakai `Poppins_400Regular`. |
| **Focus** | **PERLU PERBAIKAN (`ASTRA-06`)** | Trap fokus `Tab` di dalam `DialogV2` berfungsi (`18/18` perpindahan tetap di dalam dialog), cincin fokus terlihat jelas (`2px solid rgb(59, 95, 128)`), dan fokus kembali ke tombol pemicu (`Panduan Bekerja`) saat dialog ditutup. Namun fokus awal `DialogV2` (`targets[0].focus()` tanpa `preventScroll`) sempat menggulir `PromptKebijakanV2` ke bawah pada `360×640` (`ASTRA-06`). |
| **Keyboard** | **LULUS** | Navigasi panah radio (`ArrowRight` pada `PilihModeTampilanV2`: `Terang → Gelap` + persistensi `localStorage` lintas reload) lulus. `Escape` menutup modal Panduan dan Konfirmasi Keluar dengan bersih. Pada modal hapus catatan `/discover-profil`, `Escape` satu kali hanya menutup lapisan konfirmasi dan mempertahankan draf textarea (`nestedEsc=(True, True, True)`). |
| **Feedback** | **LULUS (dengan catatan `ASTRA-10`)** | Pesan status sukses (`Pilihan jalur tersimpan.`, `Jalur dijeda.`, simpan profil, tambah langkah) selalu disertai ikon dan kalimat (tidak hanya warna). Catatan P2: `/jalur-tujuan` memancarkan `role="status"` dua kali bersamaan (`#status-jalur-saya` + `PesanStatus`). |
| **Errors** | **LULUS** | Simulasi galat server HTTP `500` pada `Terima` (`/terima-kebijakan`) dan `Hapus catatan` (`/discover-profil`) menampilkan `role="alert"` yang ramah tanpa menghilangkan input/state, dan retry berikutnya berhasil bersih. Zero console error tak terduga selama seluruh sesi QA. |
| **Confirmation** | **LULUS** | Aksi keluar (`Keluar dari akun?`) dan hapus catatan (`Hapus catatan dari semua versi profil?`) menampilkan dialog konfirmasi penuh, batal aman lewat tombol `Batal` maupun `Escape`, dan tidak menembak endpoint sebelum dikonfirmasi. |
| **Loading** | **LULUS** | `PlaceholderMemuat` tersedia di seluruh layar (`JalurSayaV2`, `LangkahSayaV2`, `JejakWaktuV2`, `TampilanAkunV2`, `ProfilEksplorasiV2`, `TerimaKebijakanV2`) dan tombol `memuat` menjaga fokus tetap aman saat request berjalan. |
| **Empty state** | **PERLU PERBAIKAN (`ASTRA-05`)** | Teks dan alur empty state tersedia di semua rute (termasuk saat jalur/tujuan/jadwal/profil kosong). Namun empty state Kelompok 1 masih memakai dual-maskot + lingkaran terang `#B4E1EB` + tombol rata kiri di `Jejak Waktu`, kontras dengan empty state Kelompok 2 (`/discover-profil`) yang jauh lebih bersih. |
| **Reduced motion** | **LULUS** | `useKurangiGerak()` dihormati di `AppBarV2`, `TabBarV2`, `SidebarV2`, `DialogV2`, dan `Tombol` (transisi dimatikan dan `ActivityIndicator` diganti elipsis statis `…`). Konteks `prefers-reduced-motion: reduce` terverifikasi aktif. |
| **Feature flags** | **LULUS** | Saat `kelolaDataAkun=0`: tidak ada teks/tautan `Hapus akun`, `Unduh data`, atau `Ekspor` di `/akun`. Saat `alatBelajar=0`: akses langsung ke `/cek-posisi` dan `/arsip` langsung dialihkan ke `/arah-saya`. |
| **Responsiveness** | **LULUS (dengan catatan `ASTRA-01`, `ASTRA-03`)** | Zero horizontal overflow nyata di `360`, `375`, `390`, `430`, `768`, `1024`, `1280 px`, `812×375` landscape, teks panjang, dan skala font `130%`. Pada font `130%` di `360 px`, ubin jalur otomatis beralih menjadi tumpukan horizontal yang sangat terbaca ([jalur-saya-font130-360.png](bukti-antigravity/jalur-saya-font130-360.png)). |

### 4.2 Audit Khusus Kelompok 2 (Privasi, Consent, Teks Kebijakan & Tindakan Sensitif)

| Kriteria Khusus Kelompok 2 | Hasil | Bukti Verifikasi Independen |
| --- | :---: | --- |
| **Keamanan tampilan informasi pribadi (PII)** | **LULUS** | Pada muat awal `/akun`, `nama_pengguna` (`rani_qa`) dan `email` (`rani@contoh.test`) **tersembunyi total** dari DOM. Baru tampil setelah tombol `"Nama pengguna dan email"` ditekan ([akun-kontak-terbuka-390.png](bukti-antigravity/akun-kontak-terbuka-390.png)), dan tersembunyi kembali saat ditekan ulang. Blok `AjakanVerifikasiEmail` (ketika email belum terverifikasi) juga **tidak membocorkan alamat email mentah**. |
| **Alur consent (`PromptKebijakanV2` & `/terima-kebijakan`)** | **LULUS (catatan P1 scroll `ASTRA-06`)** | Saat `kebijakan_terkini: false`, `PromptKebijakanV2` tampil di atas latar yang terisolasi (`inert=6`). Menekan `"Nanti saja"` menutup prompt tanpa memanggil `POST /api/v1/persetujuan` dan tetap tertunda lintas reload sesi. Pada `/terima-kebijakan`, ringkasan dan isi lengkap (20 subjudul `<h2>`) dapat dibuka, gagal simpan (`500`) menampilkan galat dengan aman, lalu retry sukses mengirim payload tepat `{"jenis":"kebijakan_privasi","versi":1}`. Pada skenario `version_mismatch` (`versi_kebijakan_berlaku: 2 > VERSI_KEBIJAKAN: 1`), tombol `"Terima"` **tidak dirender (`hasTerimaBtn=0`)** ([terima-kebijakan-versi-berbeda-390.png](bukti-antigravity/terima-kebijakan-versi-berbeda-390.png)). |
| **Kelengkapan teks kebijakan privasi** | **LULUS** | Seluruh **20 dari 20 judul bagian** dari `lib/kebijakan-privasi.json` tampil utuh (`missing=[]`, panjang teks `20.350` karakter) baik saat **belum login** (rute publik `/kebijakan-privasi`) maupun saat **sudah login** (di `/kebijakan-privasi` & ekspansi `/terima-kebijakan`). **0 kebocoran** penanda internal `[ISI:...]` (`hasRawISI=False`), dan kotak status pra-rilis (`Draf pra-rilis (belum berlaku resmi)`) tampil jelas. |
| **Tindakan sensitif tidak berubah perilaku** | **LULUS** | (1) `PATCH /api/v1/pengguna/saya` dari modal `Ubah profil` hanya mengirim field yang berubah (`{"nama_tampilan":"Rani Baru"}`). (2) `Keluar` wajib melewati dialog konfirmasi dan batal aman dengan `Escape` (`logoutCalls=0`). (3) `Hapus catatan` pada `/discover-profil` wajib melewati konfirmasi 2 langkah dengan `Escape` bertingkat menjaga draf, dan memanggil `DELETE /api/v1/discover/profil/catatan` hanya setelah tombol destruktif dikonfirmasi. (4) `kelolaDataAkun=0` tetap menyembunyikan `/hapus-akun` & ekspor. |

---

## 5. Daftar Temuan Terperinci (P1 & P2)

> Tidak ada temuan **P0 (Blocker)**. Seluruh 11 temuan di bawah terdiri dari **6 P1 (Wajib sebelum penerimaan)** dan **5 P2 (Minor)**.

---

### `ASTRA-01` — Double Header pada `/jalur-tujuan-tulis` di Tablet & Desktop
- **Severity:** **P1** (Perbaikan wajib sebelum penerimaan)
- **Route:** `/jalur-tujuan-tulis` (`768×1024`, `1024×768`, `1280×800`, Terang & Gelap)
- **Screenshot:**
  - [tulis-tujuan-768-double-header.png](bukti-antigravity/tulis-tujuan-768-double-header.png)
  - [tulis-tujuan-1280-double-header.png](bukti-antigravity/tulis-tujuan-1280-double-header.png)
  - [tulis-tujuan-1280-gelap-double-header.png](bukti-antigravity/tulis-tujuan-1280-gelap-double-header.png)
- **Expected vs Actual:**
  - **Expected:** Satu judul halaman `"Tulis Tujuan"` (H1 di dalam `HalamanLangit`) disertai satu tombol kembali yang ringkas, konsisten dengan layar anak desktop Kelompok 2 (`/terima-kebijakan` pada [terima-kebijakan-1280-terang.png](bukti-antigravity/terima-kebijakan-1280-terang.png)).
  - **Actual:** Muncul **dua** judul `"Tulis Tujuan"` bertumpuk: bar `kepalaAnakDesktop` (`< Tulis Tujuan`, `y=36`, `17 px`, dipisah garis horizontal) diikuti kartu kepala langit `HalamanLangit` (`Tulis Tujuan`, `y=195`, `24 px H1`) tepat di bawahnya.
- **Langkah reproduksi:**
  1. Buka aplikasi pada viewport `768 px`, `1024 px`, atau `1280 px` (mode terang atau gelap).
  2. Navigasi ke `/jalur-tujuan-tulis` (atau klik `Tambah tujuan` lalu buka rute langsungnya).
  3. Amati area atas konten utama di sebelah kanan sidebar.
- **Dampak UX:** Pengulangan judul halaman dalam jarak ~120 px membuat komposisi desktop terasa kaku/tempelan, memboroskan ruang vertikal di atas formulir (mendorong tombol `Simpan` keluar layar pada `1280×800`), dan tidak konsisten dengan `/terima-kebijakan` desktop.
- **Saran perbaikan spesifik:**
  - Di `components/screens/v2/AppShellV2.tsx` baris `291`: perluas kondisi penyembunyian `kepalaAnakDesktop` agar tidak hanya mengecualikan `!ringkas`, tetapi juga `!RUTE_LANGIT.has(pathname)`.
  - Di `components/screens/v2/JalurSayaV2.tsx` (`TujuanTulisV2`, baris `373–412`): saat `pakaiSidebar === true`, tampilkan satu tombol kembali ringkas (`< Kembali`) tepat di atas `HalamanLangit`, mengikuti pola bersih `TerimaKebijakanV2.tsx` baris `312`.

---

### `ASTRA-02` — Token `tipografiPoppins.label` Berukuran `20 pt` Merusak Hierarki Formulir Kelompok 1 & 2
- **Severity:** **P1** (Perbaikan wajib sebelum penerimaan)
- **Route:** `/jalur-tujuan-tulis`, `/langkah-saya` (modal `Tambah Langkah`), `/akun` (modal `Ubah profil`), `/discover-profil` (modal `Ubah Profil`) — seluruh viewport, Terang & Gelap
- **Screenshot:**
  - [profil-saya-modal-ubah-390.png](bukti-antigravity/profil-saya-modal-ubah-390.png)
  - [akun-modal-ubah-profil-390.png](bukti-antigravity/akun-modal-ubah-profil-390.png)
  - [langkah-saya-modal-tulis-sendiri-390.png](bukti-antigravity/langkah-saya-modal-tulis-sendiri-390.png)
  - [tulis-tujuan-768-double-header.png](bukti-antigravity/tulis-tujuan-768-double-header.png)
- **Expected vs Actual:**
  - **Expected:** Label field formulir jelas lebih kecil dari judul modal (`18–20 pt`) dan seragam antar-field dalam satu formulir (misal `15–16 pt` Poppins Medium/SemiBold sesuai prinsip hierarki Apple HIG & EDILAKSO).
  - **Actual:** Karena `tipografiPoppins.label` ditetapkan `20 pt / 27 pt` (`theme/v2/token.ts:66`, sama dengan `h2: 20 pt` dan lebih besar dari `judulKecil: 18 pt`):
    1. Pada modal `Ubah Profil` (`/discover-profil`), label input `"Catatan pribadi"` (**`20 px`**) **lebih besar daripada judul modal `"Ubah Profil"` (`18 px`)**!
    2. Pada modal `Ubah profil` (`/akun`), label `"Nama tampilan (wajib)"` (**`20 px`**) menyamai judul modal (`20 px`) dan jauh lebih besar dari `"Kelas"`, `"Jenis sekolah"`, `"Target prodi"`, `"Gaya belajar"` (**`16 px`**) tepat di bawahnya.
    3. Pada `/jalur-tujuan-tulis`, `"Tujuan (wajib)"`, `"Cerita singkat (opsional)"`, `"Target waktu (opsional)"` (**`20 px Medium`**) bertabrakan visual dengan `"Jalur (opsional)"` (**`18 px SemiBold`**) di antaranya.
    4. Pada modal `Tambah Langkah` (`Tulis sendiri`), keempat label field (`20 px`) sama besarnya dengan judul modal `"Tambah Langkah"` (`20 px`).
- **Langkah reproduksi:**
  1. Buka `/discover-profil` -> ketuk `Ubah` -> bandingkan ukuran `"Ubah Profil"` vs `"Catatan pribadi"`.
  2. Buka `/akun` -> ketuk `Lengkapi jalurmu` / `Ubah` -> bandingkan `"Nama tampilan (wajib)"` vs `"Kelas"`.
  3. Buka `/jalur-tujuan-tulis` -> bandingkan `"Tujuan (wajib)"` vs `"Jalur (opsional)"`.
- **Dampak UX:** Hierarki visual formulir terbalik; label field bersaing langsung dengan judul layar/modal sehingga halaman input terasa berat dan tidak rapi, sekaligus memicu ketidakselarasan bobot/ukuran antar-field yang bertetangga.
- **Saran perbaikan spesifik:**
  - Ubah `tipografiPoppins.label` pada `theme/v2/token.ts` baris `66` dari `{ fontFamily: keluargaHuruf.judulSedang, fontSize: 20, lineHeight: 27 }` menjadi `{ fontFamily: keluargaHuruf.judulTebal, fontSize: 16, lineHeight: 22 }` (atau `15–16 pt` `judulSedang`).
  - Selaraskan label grup radio `"Jalur (opsional)"` di `JalurSayaV2.tsx` baris `1153` dari `varian="judulKecil"` (yang juga memancarkan `h3` melompati `h2`) menjadi `varian="label"`, dan selaraskan judul grup pilihan di `TampilanAkunV2.tsx` baris `331` memakai `varian="label"`.

---

### `ASTRA-03` — Lencana Centang `UbinPilihanJalurV2` Menimpa Ilustrasi pada `360 px` & `375 px`
- **Severity:** **P1** (Perbaikan wajib sebelum penerimaan)
- **Route:** `/jalur-tujuan` (`360×640` & `375×812`, Terang & Gelap)
- **Screenshot:**
  - [jalur-saya-360-3terpilih-overlap.png](bukti-antigravity/jalur-saya-360-3terpilih-overlap.png)
  - [jalur-saya-360-terang.png](bukti-antigravity/jalur-saya-360-terang.png)
  - [jalur-saya-360-gelap.png](bukti-antigravity/jalur-saya-360-gelap.png)
- **Expected vs Actual:**
  - **Expected:** Tiga ubin ringkas pada `360–375 px` menampilkan ilustrasi, lencana centang terpilih, dan judul jalur secara rapi tanpa tabrakan elemen atau teks mepet tepi kartu.
  - **Actual:** Pengukuran bounding-box DOM membuktikan lencana centang sudut kanan-atas (`tandaPilihSudut`, `16×16 px` di `top: 4, right: 4`) **menimpa area ilustrasi** pada ketiga ubin saat terpilih di `360 px` (`lebar ubin = 97–99 px`):
    - `Melanjutkan Pendidikan`: overlap **`5 × 8 px` (`43 px²`)**, dan kata `"Melanjutkan"` / `"Pendidikan"` hanya berjarak `2 px` dari batas kiri-kanan (`paddingHorizontal: 2`).
    - `Bekerja`: overlap **`8 × 8 px` (`63 px²`)** tepat menutupi sebagian roda gigi laptop.
    - `Wirausaha`: overlap **`10 × 8 px` (`79 px²`)** tepat menutupi kilau kuning & sudut atap toko.
    - Pada `375 px` (`lebar ubin = 104 px`): `Melanjutkan Pendidikan` masih overlap (`15 px²`), lebih dalam pada `Bekerja`/`Wirausaha`.
    - Selain itu, saat fokus berada di tombol checkbox ubin (terlihat pada ubin `Wirausaha` di [jalur-saya-360-3terpilih-overlap.png](bukti-antigravity/jalur-saya-360-3terpilih-overlap.png)), garis fokus persegi memotong lurus di atas pemisah `Panduan` dan lebar border berpindah `1 → 2 px` tanpa kompensasi padding (tidak seperti `PilihModeTampilanV2.tsx:72`).
- **Langkah reproduksi:**
  1. Buka `/jalur-tujuan` pada viewport `360×640` (terang atau gelap).
  2. Ketuk ketiga ubin (`Melanjutkan Pendidikan`, `Bekerja`, `Wirausaha`) hingga ketiganya terpilih.
  3. Periksa sudut kanan-atas ilustrasi tiap ubin serta jarak teks `"Melanjutkan Pendidikan"` ke sisi kartu.
- **Dampak UX:** Pada lebar perangkat Android entry-level paling umum (`360 px`), layar kunci `Jalur Saya` tampak terpotong/bertabrakan tepat di elemen visual utamanya, mengurangi kesan presisi Living Companion.
- **Saran perbaikan spesifik:**
  - Di `components/screens/v2/JalurSayaV2.tsx` (`UbinPilihanJalurV2`, baris `534–562` & style `1534–1560`): untuk mode 3 kolom pada lebar `< 390 px`, kecilkan tinggi ilustrasi ubin dari `56 px` ke `44–48 px` dan tambah `paddingTop` menjadi `18–20 px` (atau letakkan ruang atas khusus lencana centang) sehingga terdapat jarak bersih `>= 4 px` antara lencana centang dan semua ilustrasi.
  - Tambah kompensasi padding saat `borderWidth` naik dari `1 → 2 px` (mengikuti pola `PilihModeTampilanV2.tsx:72`) dan beri `borderTopLeftRadius` / `borderTopRightRadius` pada area `Sentuh` ubin agar cincin fokus mengikuti lengkungan kartu.

---

### `ASTRA-04` — `SidebarV2` Tablet & Desktop Masih Memakai `Source Sans 3` (Inkonsistensi Font Poppins)
- **Severity:** **P1** (Perbaikan wajib sebelum penerimaan)
- **Route:** Seluruh rute dalam `AppShellV2` pada `768×1024`, `1024×768`, `1280×800`, dan `812×375` landscape (Terang & Gelap)
- **Screenshot:**
  - [akun-1280-terang.png](bukti-antigravity/akun-1280-terang.png)
  - [tulis-tujuan-1280-double-header.png](bukti-antigravity/tulis-tujuan-1280-double-header.png)
  - [jalur-saya-1280-gelap.png](bukti-antigravity/jalur-saya-1280-gelap.png)
  - [jalur-saya-landscape-812x375.png](bukti-antigravity/jalur-saya-landscape-812x375.png)
- **Expected vs Actual:**
  - **Expected:** Seluruh navigasi utama (termasuk `SidebarV2`) memakai identitas huruf **Poppins** secara konsisten seperti `AppBarV2` dan `TabBarV2` mobile.
  - **Actual:** Telemetri DOM pada **48/48 pemeriksaan tablet & desktop** mencatat ke-7 label navigasi `SidebarV2` (`Arah Saya`, `Jelajah`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`, `Profil Saya`, `Akun & Privasi`) dirender dengan **`SourceSans3_400Regular` / `SourceSans3_600SemiBold`** berdampingan langsung dengan isi layar yang memakai Poppins.
- **Langkah reproduksi:**
  1. Buka rute mana pun (mis. `/akun` atau `/jalur-tujuan`) pada lebar `>= 768 px`.
  2. Inspeksi `getComputedStyle` pada label item sidebar kiri, atau bandingkan bentuk huruf `a`, `g`, `y` pada `"Akun & Privasi"` di sidebar vs heading `"Akun & Privasi"` di panel kanan.
- **Dampak UX:** Menciptakan percampuran dua jenis huruf (Source Sans 3 + Poppins) secara permanen di setiap halaman Web tablet/desktop, melemahkan kohesi identitas visual LANJUT.
- **Saran perbaikan spesifik:**
  - Bungkus pohon `<Nav>` di `components/screens/v2/SidebarV2.tsx` (baris `131–214`) dengan `<GayaHurufV1>` (persis seperti yang sudah dilakukan di `TabBarV2.tsx:97` dan `AppBarV2.tsx:53`). `Teks.tsx` akan otomatis memetakan `keluargaHuruf.badan` dan `keluargaHuruf.badanTebal` ke `Poppins_400Regular` / `Poppins_500Medium`.

---

### `ASTRA-05` — Konflik Dual-Maskot, Lingkaran Terang `#B4E1EB` di Mode Gelap, & CTA Rata Kiri pada Empty State Kelompok 1
- **Severity:** **P1** (Perbaikan wajib sebelum penerimaan)
- **Route:** `/langkah-saya`, `/jejak-waktu`, `/jalur-tujuan` (keadaan kosong & `Pilih jalur seleksimu dulu`) — seluruh viewport, terutama terlihat mencolok di Mode Gelap
- **Screenshot:**
  - [langkah-saya-390-gelap-dual-maskot.png](bukti-antigravity/langkah-saya-390-gelap-dual-maskot.png)
  - [jejak-waktu-kosong-390-gelap.png](bukti-antigravity/jejak-waktu-kosong-390-gelap.png)
  - Kontras langsung dengan implementasi bersih Kelompok 2: [profil-saya-kosong-390-gelap.png](bukti-antigravity/profil-saya-kosong-390-gelap.png)
- **Expected vs Actual:**
  - **Expected:** Mengikuti prinsip Arah Saya 01D ("satu maskot saja per layar") dan pola bersih Kelompok 2 (`ProfilEksplorasiV2`), empty state menggunakan ilustrasi objek Living Companion atau ikon tenang yang menyatu dengan permukaan gelap Midnight Navy, serta tombol CTA rata tengah selaras dengan ikon dan teks di atasnya.
  - **Actual:**
    1. **Dual maskot beda gaya:** Kelinci Living Companion penuh warna di kepala `HalamanLangit` tampil bersamaan dengan kelinci garis lama `mascot-blue.png` di dalam kartu kosong tepat di bawahnya.
    2. **Kontras visual menyilaukan di mode gelap:** Lingkaran `warna.latarMaskot` (`#B4E1EB`) muncul sebagai piringan cyan terang di atas permukaan `#112442` Midnight Navy.
    3. **Tombol CTA meleset ke kiri:** Pada [jejak-waktu-kosong-390-gelap.png](bukti-antigravity/jejak-waktu-kosong-390-gelap.png), tombol `"Langkah Saya"` menempel ke sisi kiri kartu di bawah lingkaran maskot dan teks yang rata tengah, karena `Tombol.tsx:102` menetapkan `pas: { alignSelf: 'flex-start' }` yang mengalahkan `alignItems: 'center'` milik kartu induk.
- **Langkah reproduksi:**
  1. Aktifkan mode gelap.
  2. Buka `/langkah-saya` (ketika jalur seleksi belum dipilih) atau `/jejak-waktu` (skenario tanpa jadwal aktif).
  3. Bandingkan tampilan kartu kosong tersebut dengan `/discover-profil` (skenario profil belum disusun).
- **Dampak UX:** Membuat layar Kelompok 1 terasa seperti tempelan dua generasi desain berbeda (aset v1 lama + Living Companion baru), mengganggu ketenangan mode gelap, dan menciptakan ketidakseimbangan tata letak yang langsung terlihat pada kartu kosong `Jejak Waktu`.
- **Saran perbaikan spesifik:**
  - Ganti `mascot-blue.png` + lingkaran `warna.latarMaskot` pada `LangkahSayaV2.tsx` (baris `610–621`), `JejakWaktuV2.tsx` (baris `75–86`), dan `JalurSayaV2.tsx` (`KartuMaskotKosongV2`, baris `451–479`) dengan ilustrasi objek Living Companion (`OBJEK.*`, meniru `ProfilEksplorasiV2.tsx:131–138`) atau ikon Phosphor di atas permukaan lembut `warna.permukaanLembut`.
  - Bungkus `<Tombol>` di dalam `JejakWaktuV2.tsx:98–102` dan `LangkahSayaV2.tsx:628–631` dengan `<View style={{ alignItems: 'center', marginTop: ruang.r1 }}>` (mengikuti `ProfilEksplorasiV2.tsx:135–137`) agar CTA sejajar tengah.

---

### `ASTRA-06` — Fokus Awal `DialogV2` Berisiko Menggulir `PromptKebijakanV2` Melewati Judul & Status Draf pada Layar Mobile Pendek
- **Severity:** **P1** (Perbaikan wajib sebelum penerimaan)
- **Route:** `PromptKebijakanV2` (muncul di `/arah-saya` dll. saat `kebijakan_terkini: false`) pada `360×640`
- **Screenshot:**
  - Kondisi auto-scroll ke bawah: [prompt-kebijakan-360-autoscroll.png](bukti-antigravity/prompt-kebijakan-360-autoscroll.png)
  - Kondisi alternatif fokus container mentah: [prompt-kebijakan-360-atas.png](bukti-antigravity/prompt-kebijakan-360-atas.png)
- **Expected vs Actual:**
  - **Expected:** Saat `PromptKebijakanV2` (persetujuan hukum/privasi) terbuka di layar mobile pendek, tampilan **selalu** dimulai di paling atas (`scrollTop = 0`) menampilkan judul `"Kebijakan privasi"`, pengantar, kotak `"Versi 1"` & `"Draf pra-rilis"`, serta butir ringkasan pertama secara konsisten di semua browser.
  - **Actual:** `DialogV2.tsx:171–174` memanggil `pertama.focus()` tanpa `preventScroll: true` dan tanpa target fokus judul/wadah di bagian atas. Pada skenario QA di `360×640` ([prompt-kebijakan-360-autoscroll.png](bukti-antigravity/prompt-kebijakan-360-autoscroll.png)), elemen interaktif pertama yang tertangkap adalah tombol `"Baca kebijakan privasi lengkap"` di dasar `ScrollView` — sehingga browser langsung menggulir modal ke bawah dan **menyembunyikan judul, pengantar, status versi/draf, serta 2 butir privasi pertama dari pandangan awal pengguna**. Ketika Chromium kebetulan menjadikan `ScrollView` fokus pertama ([prompt-kebijakan-360-atas.png](bukti-antigravity/prompt-kebijakan-360-atas.png)), muncul outline hitam bawaan browser mengelilingi seluruh area gulir — menunjukkan perilaku yang rapuh dan bergantung timing/engine browser (berisiko lebih sering terjadi di Safari/WebKit).
- **Langkah reproduksi:**
  1. Masuk dengan akun yang `kebijakan_terkini: false` pada viewport `360×640`.
  2. Buka `/arah-saya` hingga `PromptKebijakanV2` terbuka otomatis.
  3. Amati posisi gulir `ScrollView` dan elemen yang menerima fokus pertama (`document.activeElement`).
- **Dampak UX:** Pada layar persetujuan kebijakan privasi (aliran sensitif Kelompok 2), siswa tidak boleh disambut oleh potongan akhir teks tanpa melihat judul, versi kebijakan, dan keterangan status draf terlebih dahulu.
- **Saran perbaikan spesifik:**
  - Di `components/screens/v2/DialogV2.tsx` (baris `171–188`): tambahkan opsi (mis. `fokusAwalWadah?: boolean`, aktif pada `PromptKebijakanV2`) atau fokuskan heading/kontainer dialog (`tabIndex="-1"`) menggunakan `.focus({ preventScroll: true })`, serta pastikan tombol pertama di bawah lipatan tidak pernah memicu auto-scroll saat modal dibuka.

---

### `ASTRA-07` — Pratinjau Mode Gelap pada `PilihModeTampilanV2` Menyatu dengan Latar Kartu Gelap
- **Severity:** **P2** (Perbaikan minor)
- **Route:** `/akun` (`360–1280 px`, Mode Gelap)
- **Screenshot:**
  - [akun-390-gelap.png](bukti-antigravity/akun-390-gelap.png)
  - [akun-1280-gelap.png](bukti-antigravity/akun-1280-gelap.png)
- **Expected vs Actual:**
  - **Expected:** Ketiga kotak pratinjau (`Ikuti sistem`, `Terang`, `Gelap`) memiliki tepi yang jelas di mode terang maupun mode gelap.
  - **Actual:** Pada mode gelap, separuh kanan pratinjau `"Ikuti sistem"` memakai `warnaGelap.halaman` (`#0C1B33`) tanpa border di atas kartu yang juga `#0C1B33`, sehingga terlihat seperti kotak putih separuh yang timpang. Kotak pratinjau `"Gelap"` juga hampir menyatu saat tidak terpilih.
- **Langkah reproduksi:** Buka `/akun` dalam mode gelap, amati bagian `Tampilan` -> ketiga kotak pratinjau.
- **Dampak UX:** Menurunkan kejelasan affordance pratinjau tema di mode gelap (terutama `"Ikuti sistem"`).
- **Saran perbaikan spesifik:** Tambahkan `borderWidth: garis.tipis, borderColor: warna.garisHalus` pada style `s.contoh` di `components/screens/v2/PilihModeTampilanV2.tsx:14, 107`.

---

### `ASTRA-08` — Kartu `"Prodi pilihan"` Kosong Muncul di Atas Tujuan Utama pada `/jalur-tujuan`
- **Severity:** **P2** (Perbaikan minor)
- **Route:** `/jalur-tujuan` (`360×640` & `390×844` saat `Melanjutkan Pendidikan` aktif dan `prodi_impian === null`)
- **Screenshot:**
  - [jalur-saya-360-terang.png](bukti-antigravity/jalur-saya-360-terang.png)
  - [jalur-saya-390-gelap.png](bukti-antigravity/jalur-saya-390-gelap.png)
- **Expected vs Actual:**
  - **Expected:** Di bawah subjudul `"Tujuanmu"`, kartu tujuan aktif milik siswa (terutama yang bertanda `Fokus`) tampil pertama agar langsung terlihat di layar mobile `360×640`.
  - **Actual:** Kartu kosong `"Prodi pilihan — Prodi opsional · Ubah di Akun & Privasi"` dirender di urutan paling atas (`JalurSayaV2.tsx:630–637`), mendorong kartu tujuan utama (`Kuliah di jurusan Keperawatan`) sepenuhnya keluar layar pada `360×640`.
- **Langkah reproduksi:** Pilih jalur `Melanjutkan Pendidikan` dengan akun yang memiliki 1 tujuan aktif dan `prodi_impian: null`, lalu buka `/jalur-tujuan` pada `360×640`.
- **Dampak UX:** Data opsional yang kosong mendahului data utama milik siswa sendiri, menambah guliran yang tidak perlu pada layar pendek.
- **Saran perbaikan spesifik:** Pindahkan `KartuProdiPilihan` di `components/screens/v2/JalurSayaV2.tsx:630–637` ke bawah daftar tujuan aktif (atau tampilkan sebagai baris ringkas opsional ketika `prodi_impian` masih kosong).

---

### `ASTRA-09` — Ketidaksinkronan Istilah `"Daftar Periksa"` vs `"Langkah Saya"` pada `/akun`
- **Severity:** **P2** (Perbaikan minor / koordinasi copy PO)
- **Route:** `/akun` (`360–1280 px`, Terang & Gelap)
- **Screenshot:**
  - [akun-1280-terang.png](bukti-antigravity/akun-1280-terang.png)
  - [akun-1280-gelap.png](bukti-antigravity/akun-1280-gelap.png)
- **Expected vs Actual:**
  - **Expected:** Saat `navigasiV2` aktif, label tautan kemajuan di `/akun` selaras dengan nama layar tujuan (`Langkah Saya`), bukan istilah v1 lama.
  - **Actual:** Pada `TampilanAkunV2.tsx:203, 213, 218`, teks masih menulis `"Pilih kelas dan jalurmu di Daftar Periksa..."` dan `"Buka Daftar Periksa"`, tepat di sebelah sidebar & tab bar yang berlabel `"Langkah Saya"`. Ketika diketuk, tautan `router.push('/daftar-periksa')` langsung dialihkan ke `/langkah-saya`.
- **Langkah reproduksi:** Buka `/akun` pada `1280 px`, bandingkan seksi `Kemajuan` dengan item sidebar `Langkah Saya`, lalu klik `"Buka Daftar Periksa"`.
- **Dampak UX:** Memunculkan dua nama berbeda untuk fitur yang sama secara berdampingan di satu layar desktop.
- **Saran perbaikan spesifik:** Setelah persetujuan copy PO (selaras K47), perbarui salinan di `TampilanAkunV2.tsx:203, 213, 218` menjadi `"Langkah Saya"` / `"Buka Langkah Saya"` saat `NAVIGASI_V2` aktif dan arahkan langsung ke `/langkah-saya`.

---

### `ASTRA-10` — Celah Semantik Aksesibilitas Minor (`h1 → h3`, `aria-controls` PII `/akun`, & Live-Region Ganda `/jalur-tujuan`)
- **Severity:** **P2** (Perbaikan minor)
- **Route:** `/discover-profil`, `/jalur-tujuan-tulis`, `/langkah-saya`, `/akun`, `/jalur-tujuan`
- **Screenshot:**
  - [profil-saya-390-terang.png](bukti-antigravity/profil-saya-390-terang.png)
  - [akun-kontak-terbuka-390.png](bukti-antigravity/akun-kontak-terbuka-390.png)
- **Expected vs Actual:**
  - **Expected:** Hierarki heading berurutan (`h1 → h2 → h3`), tombol disclosure PII menyertakan `aria-controls`, dan setiap aksi status memancarkan satu pengumuman `aria-live`.
  - **Actual:**
    1. **Heading skip (`h1 → h3`):** `/discover-profil` (`ProfilEksplorasiV2.tsx:237, 249`), `/jalur-tujuan-tulis` (`JalurSayaV2.tsx:1153`), dan `/langkah-saya` (`LangkahSayaV2.tsx`) memancarkan `aria-level="3"` tanpa `h2` di atasnya karena memakai `<Teks varian="judulKecil">`.
    2. **Tanpa `aria-controls`:** Tombol `"Nama pengguna dan email"` di `TampilanAkunV2.tsx:100–103` memiliki `aria-expanded`, namun `aria-controls` bernilai `null`.
    3. **Pengumuman `role="status"` ganda:** Di `JalurSayaV2.tsx:175–185`, mengubah jalur mengisi `#status-jalur-saya` (`role="status" aria-live="polite"`) **sekaligus** merender `<PesanStatus jenis="sukses">` (`role="status" aria-live="polite"`) dengan kalimat identik (`dupLiveCount=2`).
- **Langkah reproduksi:** Jalankan audit DOM heading/ARIA pada rute di atas, atau aktifkan pembaca layar saat memilih/menjeda jalur di `/jalur-tujuan`.
- **Dampak UX:** Pengguna pembaca layar mengalami lompatan struktur heading, kehilangan tautan relasi kontrol pada panel PII, dan mendengar pengumuman status tersimpan dua kali berurutan.
- **Saran perbaikan spesifik:**
  - Gunakan `varian="h2"` untuk judul subbagian di `/discover-profil`, ubah `"Jalur (opsional)"` ke `varian="label"` (lihat `ASTRA-02`).
  - Tambahkan `kontrole="kontak-akun-v2"` pada `BarisAksi` dan `nativeID="kontak-akun-v2"` pada wadah kontak di `TampilanAkunV2.tsx:100–107`.
  - Hapus duplikasi pengumuman di `JalurSayaV2.tsx:175–185` (cukup satu sumber `aria-live="polite"` saat banner `PesanStatus` sudah tampil).

---

### `ASTRA-11` — Penyelarasan Visual & Dokumentasi Minor (Opasitas Ilustrasi `/akun` Gelap, Double `"Kembali"` `/terima-kebijakan` Desktop, Rail Compact `768 px`, & `INVENTARIS-RUTE.md`)
- **Severity:** **P2** (Perbaikan minor)
- **Route:** `/akun`, `/terima-kebijakan`, `SidebarV2` (`768 px`), `JalurSayaV2.tsx`, `docs/redesign-02/INVENTARIS-RUTE.md`
- **Screenshot:**
  - [akun-390-gelap.png](bukti-antigravity/akun-390-gelap.png)
  - [terima-kebijakan-1280-terang.png](bukti-antigravity/terima-kebijakan-1280-terang.png)
  - [tulis-tujuan-768-double-header.png](bukti-antigravity/tulis-tujuan-768-double-header.png)
- **Expected vs Actual:**
  - **Expected:** Nuansa redup ilustrasi malam seragam antar-layar, navigasi kembali tidak berulang dekat, aset sidebar compact selaras Living Companion, dan dokumen inventaris rute mutakhir.
  - **Actual:**
    1. Opasitas ilustrasi sekolah mode gelap pada kartu identitas `/akun` adalah `0.78` (`TampilanAkunV2.tsx:373`), lebih terang dari `0.5` di `LatarLangit.tsx:28`.
    2. Pada `/terima-kebijakan` desktop saat kebijakan sudah diterima ([terima-kebijakan-1280-terang.png](bukti-antigravity/terima-kebijakan-1280-terang.png)), muncul dua tombol `"Kembali"` bertumpuk dekat (`< Kembali` di atas H1 dan tombol pil penuh `Kembali` tepat di bawah 1 baris status).
    3. Pada rail compact tablet `768 px` (`SidebarV2.tsx:153–160`), ikon merek masih memakai `mascot-blue.png` di lingkaran terang `#B4E1EB`.
    4. Style tidak terpakai `barisIkonJudul` tersisa di `JalurSayaV2.tsx:1598`, dan `docs/redesign-02/INVENTARIS-RUTE.md` masih menandai rute Kelompok 2 sebagai `Belum`.
- **Langkah reproduksi:** Amati `/akun` mode gelap, `/terima-kebijakan` desktop (akun sudah menyetujui), `SidebarV2` pada `768 px`, dan baca `docs/redesign-02/INVENTARIS-RUTE.md`.
- **Dampak UX:** Polish minor lintas layar & kerapian dokumentasi serah terima.
- **Saran perbaikan spesifik:**
  - Turunkan `s.redup` di `TampilanAkunV2.tsx:373` ke `0.55` agar selaras dengan `LatarLangit.tsx:28`.
  - Pada `TerimaKebijakanV2.tsx`, ketika `pakaiSidebar && keadaan === 'diterima'`, cukup pertahankan satu tombol `Kembali` (tidak perlu dua bertumpuk).
  - Bersihkan style mati `barisIkonJudul` (`JalurSayaV2.tsx:1598`) dan perbarui status Kelompok 2 di `docs/redesign-02/INVENTARIS-RUTE.md`.

---

## 6. Kesiapan untuk Kelompok 3 & Daftar Periksa Exit Criteria

Sebelum Product Owner memberikan **GO** penuh untuk Kelompok 1 & Kelompok 2 dan membuka Kelompok 3:

1. **Wajib (Exit Criteria dari CONDITIONAL GO → GO):**
   - [ ] `ASTRA-01`: Hilangkan double header `/jalur-tujuan-tulis` pada `768 / 1024 / 1280 px` (terang & gelap).
   - [ ] `ASTRA-02`: Perbaiki skala `tipografiPoppins.label` (`20 pt → 15–16 pt`) dan seragamkan label formulir di `Tulis Tujuan`, `Tambah Langkah`, `Ubah profil`, dan `Ubah Profil`.
   - [ ] `ASTRA-03`: Hilangkan tumpang-tindih lencana centang dengan ilustrasi pada `UbinPilihanJalurV2` di `360 px` & `375 px`, serta rapikan padding border & radius fokus ubin.
   - [ ] `ASTRA-04`: Bungkus `SidebarV2` dengan `<GayaHurufV1>` agar 100% Poppins pada `768 / 1024 / 1280 px`.
   - [ ] `ASTRA-05`: Ganti dual-maskot + lingkaran `#B4E1EB` pada empty state Kelompok 1 agar setara dengan `ProfilEksplorasiV2`, dan tengahkan tombol CTA kosong di `JejakWaktuV2` / `LangkahSayaV2`.
   - [ ] `ASTRA-06`: Pastikan `PromptKebijakanV2` selalu terbuka di `scrollTop = 0` (judul, versi, dan status draf terlihat) dengan memperbaiki fokus awal `DialogV2` (`preventScroll` / fokus judul/wadah).
2. **Disarankan (P2 — bisa dikerjakan sekaligus dalam batch polish kecil):**
   - [ ] `ASTRA-07` s.d. `ASTRA-11` (border pratinjau tema gelap, urutan kartu `Prodi pilihan`, penyelarasan copy `"Langkah Saya"` dengan PO, perbaikan a11y minor, dan pembaruan `INVENTARIS-RUTE.md`).
3. **Verifikasi Platform Sebelum Rilis:**
   - [ ] Uji perangkat **Android fisik** (dan iOS bila ditargetkan) untuk safe-area, keyboard lunak, `fontScale` OS, dan hardware back — saat ini status native masih **`UNVERIFIED`**.
