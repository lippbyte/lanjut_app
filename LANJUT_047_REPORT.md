# Laporan LANJUT_047 — Product & UX Quality Audit

> **Proyek:** `LANJUT - App` (Expo SDK 57 / React Native 0.86 / Expo Router + Express 4 + MySQL 8)  
> **Lingkungan Audit:** Development lokal (`http://localhost:8081`, API `http://127.0.0.1:4000/api/v1`, MySQL `127.0.0.1:3309` `lanjut_dev`)  
> **Mode Pengerjaan:** **Audit saja — `0` perubahan source code aplikasi, konfigurasi, skema DB, maupun saklar fitur.**  
> **Repositori Bukti Lengkap:** [docs/audit-047/README.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/README.md)

---

## 1. Executive Summary

Audit kualitas produk, pengalaman pengguna (UX), desain visual, mobile responsiveness, aksesibilitas, microcopy, serta kepercayaan & privasi telah diselesaikan secara menyeluruh terhadap **LANJUT Student App**.

Secara teknis (`LANJUT_044`–`046`), aplikasi sudah stabil di Web maupun mobile dengan `0` console error, `0` JS exception, `0` horizontal overflow pada 5 viewport, isolasi IDOR server yang kuat, dan tata letak v2 yang bersih. Namun, evaluasi kritis dari perspektif **siswa SMA/SMK pertama kali** menemukan **26 temuan (`4` P0 Critical, `10` P1 High, `8` P2 Medium, `4` P3 Low)** yang menghambat produk menjawab janji intinya secara merata:

- **Untuk Persona B (siswa SMA ingin kuliah pada salah satu dari 19 prodi tersedia):** Perjalanan dasar berjalan, langkah SNBT/SNBP konkret, progres terlihat nyata, dan `Arah Saya` dinamis menuntun langkah selanjutnya. Meski demikian, siswa **tetap buntu bila ingin mengubah kelas/prodi setelah daftar** karena editor profil hilang dari `AkunPrivasiV2`, serta tidak bisa menghapus/membatalkan tujuan.
- **Untuk Persona A (belum punya tujuan), Persona C (siswa SMK ingin bekerja), dan Persona D (mempertimbangkan multi-jalur / kelas 10–11):** Pengalaman saat ini **gagal memenuhi janji *"tiga jalur setara (Melanjutkan, Bekerja, Wirausaha)"***. Semua fitur aktif masih sangat bias ke PTN/SNPMB (`15/15` butir checklist, `prodi impian` ditanyakan paksa, jadwal `SNPMB 2027`), sementara fitur pendukung utama (`jalur_minat` masih `draf`, `DISCOVER=0`, `PORTOFOLIO=0`) masih terkunci mati.
- **Pada sisi Aksesibilitas, Trust & Modal UX:** Tombol keyboard **`Space`** gagal mengaktifkan radio/checkbox Web (`react-native-web`), heading `<h1>` Desktop hilang di `LangkahSayaV2` dan `JalurSayaV2`, **19 placeholder `[ISI: ...]` dan label `"DRAF — belum berlaku"`** tampil mentah ke pengguna, serta ditemukan cacat visual `badgeLogo` Mode Terang, kotak header putih di `KerangkaV2`, overlap keyboard simulasi `360×480`, dan ghost modal sesaat di `DialogV2`.

---

## 2. Metodologi Audit

> **Penegasan kejujuran metode:** Audit ini dilaksanakan melalui **expert review, inspeksi source code mendalam, pengukuran otomatis Chrome DevTools Protocol (CDP), pengujian alur API & DB nyata, serta simulasi 4 persona sintetis** — **bukan** usability testing dengan partisipan siswa sungguhan.

Langkah audit yang dijalankan:
1. **Inspeksi Repository & Konfigurasi (Fase 0):** Memeriksa 44 berkas `app/`, komponen v1/v2, `theme/v2`, hooks, API, backend `server/src/`, migrasi SQL, `Dockerfile`, dan dokumen keputusan `LANJUT - App/docs/`.
2. **Eksekusi Live App & Simulasi 4 Persona Sintetis (Fase 1–3):** Menjalankan Express nyata + MySQL `lanjut_dev` + Expo Metro Web + Chrome headless dengan 4 akun sintetis terisolasi (`uji_w047_a`–`d`, seluruhnya dihapus bersih pasca-audit tanpa mengubah data permanen): **Persona A** (SMA 12 belum punya tujuan), **Persona B** (SMA 12 prodi Informatika bertujuan), **Persona C** (SMK 12 ingin bekerja), dan **Persona D** (SMA 11 mempertimbangkan multi-jalur).
3. **Pemeriksaan Visual, 5 Viewport, & Aksesibilitas Terukur (Fase 4–6):** Mengumpulkan **25 tangkapan layar PNG aktual** di `docs/audit-047/evidence/screenshots/`, mengukur DOM lintas `360×800`, `390×844`, `768×1024`, `1280×800`, dan `1440×900` (Light & Dark Mode) ditambah simulasi tinggi keyboard `360×480`, menguji tombol `Space`/`Tab`/`Escape`, memeriksa semantik `react-native-web`, serta memantau jaringan rute tersembunyi/nonaktif.
4. **Audit Copy, Trust, Privasi & Arsitektur Masa Depan (Fase 7–10):** Mengevaluasi keterbacaan teks pelajar, keabsahan konsen usia/ortu/hapus akun/ekspor, IDOR, `localStorage`/CSP, dan desain privasi Parent/Counselor Dashboard.

---

## 3. Kondisi Produk Saat Ini

- **Aktif di Web v2 (via saklar sesi):** `/masuk`, `/daftar`, `/kebijakan-privasi`, `/+not-found`, `/arah-saya`, `/jejak-waktu`, `/langkah-saya`, `/jalur-tujuan`, `/jalur-tujuan-tulis`, `/akun`, `/hapus-akun`, `/terima-kebijakan`. *(Catatan: nilai bawaan `.env.development.local` tetap `= 0` sesuai keputusan rilis sehingga menjalankan `npm run web:dev` tanpa env override akan mem-boot tampilan v1).*
- **Nonaktif (tetap dijaga mati):** `ai_aktif='0'`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `MIKROFON_NGOBROL=0`, `event_sekolah_aktif='0'`, `SMTP=false`, `GOOGLE=false`.
- **Celah Isolasi Rute Terungkap (`Verified`):**
  - `/discover` & `/portofolio` aman jatuh ke 404 `+not-found.tsx` dengan `0` call API fitur.
  - `/arsip` & `/ngobrol` (`ALAT_BELAJAR=0`) me-mount layar v1 secara tersembunyi dan sempat menembak **`GET /modul`, `GET /kartu`, `GET /konten/mapel`** sebelum redirect ke `/arah-saya`.
  - **`/linimasa` & `/daftar-periksa` belum ditutup** oleh `RUTE_ALAT_BELAJAR_TERTUTUP` (`lib/navigasiV2.ts:283-284`) dan tetap merender UI v1 lengkap dengan menu nonaktif di dalam `AppShellV2`.
- **Status Gerbang Rilis (`periksa-gerbang-rilis.js`):** Masih memblokir build produksi dengan **22 masalah** (`19` isian `[ISI: ...]` + `3` teks draf di `docs/persetujuan-teks-rilis.json`).

---

## 4. Temuan Utama

Rangkuman lintas fase (detail lengkap tersedia per berkas di `docs/audit-047/`):
1. **Kesenjangan Janji 3 Jalur vs Produk Kuliah-Sentris (`UX-047-005`):** Produk v2 sangat condong ke persiapan PTN/SNPMB; `jalur_minat` masih kosong `draf`, `Checklist` 15/15 bertema kuliah, `butir-pribadi` menolak langkah tanpa `prodi_id`, dan siswa SMK ingin bekerja tidak punya ruang maupun langkah relevan.
2. **Regresi Fungsional Kontrol Profil (`UX-047-003`):** `AkunPrivasiV2` menghilangkan fitur edit `kelas`, `jenis_sekolah`, `prodi_impian`, `gaya_belajar`, `nama_tampilan`, serta status izin orang tua — bertolak belakang dengan rujukan dari `JalurSayaV2` dan `lib/kebijakan-privasi.json`.
3. **Friksi Arsitektur Navigasi Mobile vs Desktop (`UX-047-006`, `UX-047-010`):** Desktop menampilkan 5 menu sidebar, sedangkan Mobile hanya 3 tab di mana tab ke-3 berjudul `Profil Saya` membuka layar berjudul `Akun & Privasi`, `Langkah Saya` menyalakan tab `Jejak Waktu`, `Jalur Saya` tersembunyi tanpa induk tab, dan dua halaman utama Desktop (`Langkah Saya` & `Jalur Saya`) tidak memiliki `<h1>`.
4. **Hambatan Aksesibilitas Web & Modal (`UX-047-004`, `UX-047-013`, `UX-047-014`):** Tombol `Space` mati untuk radio/checkbox di RNW Web, tidak ada Skip Link, nested `role="dialog"`, tanpa tombol tutup di atas modal kebijakan ~2.900 kata, serta overlay `DialogV2` tertinggal semitransparan sesudah `Simpan`.
5. **Paparan DRAF Kebijakan, Keamanan Web & Informed Consent (`UX-047-001`, `UX-047-002`, `UX-047-007`, `UX-047-008`, `UX-047-009`):** 19 `[ISI: ...]` tampil langsung ke pengguna, Web production tanpa `CSP`/`X-Frame-Options`, `SMTP=false` menjebak di akhir `/daftar`, kebocoran `nama_tersimpan` di ekspor JSON, dan hilangnya `YANG_TIDAK_TERHAPUS` di `HapusAkunV2`.

---

## 5. Masalah Kritis (P0 — Wajib Ditangani Sebelum Skala Pengguna Nyata)

| ID | Ringkasan Masalah Kritis | Bukti Utama (`Verified`) |
|---|---|---|
| **UX-047-001** | Kebijakan privasi masih berstatus `DRAF — belum berlaku` dengan **19 placeholder `[ISI: ...]`** yang dirender langsung ke user di `/kebijakan-privasi` & `ModalKebijakanV2`. | [17-personaA-kebijakan-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/evidence/screenshots/17-personaA-kebijakan-1280-light.png), [25-modal-kebijakan-open-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/evidence/screenshots/25-modal-kebijakan-open-1280-light.png) (`rawIsiCount: 19`). |
| **UX-047-002** | `Dockerfile` / `docker-compose.yml` menyajikan SPA Web via `serve -s dist` tanpa header `CSP`, `X-Frame-Options`, dan `Referrer-Policy`, sementara `auth_token` 90 hari berada di `localStorage`. | `Dockerfile:36-50`, `docker-compose.yml:61-80`, `api/penyimpananAman.web.ts:9` (eksposur prod **Likely**). |
| **UX-047-003** | `AkunPrivasiV2` kehilangan form edit profil (`kelas`, `jenis_sekolah`, `prodi_impian`, `gaya_belajar`, `nama_tampilan`) dan status izin ortu, memutus jalan ubah prodi/naik kelas yang dijanjikan `JalurSayaV2` & kebijakan. | [16-personaA-akun-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/evidence/screenshots/16-personaA-akun-1280-dark.png), [19-personaB-jalur-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/evidence/screenshots/19-personaB-jalur-1280-light.png), `AkunPrivasiV2.tsx:62-111`. |
| **UX-047-004** | Tombol keyboard **`Space`** gagal mengaktifkan seluruh `role="radio"` & `role="checkbox"` di Web akibat batasan `PressResponder.js` `react-native-web`. | Uji keyboard CDP Chrome pada `/daftar` (`spaceSelectedRadio.ariaChecked: "false"`, `spaceSelectedCheckbox: "false"`). |

---

## 6. Evaluasi Setiap Fitur

Detail lengkap 10 aspek per fitur terdokumentasi pada [04-feature-ux-audit.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/04-feature-ux-audit.md):
- **Arah Saya (`/arah-saya`):** Hierarki ringkas efektif & `Langkah berikutnya` adaptif, namun `useArahSaya` tetap menembak endpoint linimasa/mapel pada kelas 7–11 dan menyarankan checklist PTN kepada siswa SMK-Bekerja.
- **Jejak Waktu (`/jejak-waktu`):** Penyajian tenang tanpa countdown panik + sumber terverifikasi baik; namun nama berkonotasi masa lalu, kosong bagi kelas 10–11 & jalur Bekerja/Wirausaha, dan terputus dari `target_pada` di `Jalur Tujuan`.
- **Langkah Saya (`/langkah-saya`):** Mekanisme centang + riset prodi + konfirmasi hapus solid; namun hilang `<h1>` Desktop, terkunci hanya ke butir PTN/`prodi_id` (0 langkah non-kuliah), SMP tanpa CTA saat `event_sekolah=0`, dan di Mobile menyorot tab `Jejak Waktu`.
- **Jalur Tujuan / Jalur Saya (`/jalur-tujuan`):** Fitur riwayat versi sangat kuat & manusiawi; namun hilang `<h1>` Desktop, jalur minat masih kosong `draf`, janji palsu `'Prodi impian · Akun & Privasi'`, tanpa tombol batal/hapus tujuan aktif, dan overlay `DialogV2` fade tertinggal usai `Simpan`.
- **Masuk & Daftar (`/masuk`, `/daftar`):** Pendaftaran bertahap rapi; namun blok putih `HeaderLayar` di dalam `#F4F7FB` `KerangkaV2`, tidak ada toggle sandi, dan `SMTP=false` menjebak pendaftar ber-email baru ditolak di langkah ke-8.
- **Akun & Privasi (`/akun`, `/hapus-akun`, `/kebijakan-privasi`):** Tema dua mode & proteksi ganda hapus akun rapi; namun editor profil hilang, ekspor membocorkan `nama_tersimpan` internal & jargon `JSON`, dan `HapusAkunV2` membuang peringatan `YANG_TIDAK_TERHAPUS`.
- **Fitur Nonaktif (`DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`):** Tersembunyi di UI utama, namun `/arsip` memicu request GET sebelum redirect dan `/linimasa` + `/daftar-periksa` masih terbuka.

---

## 7. Evaluasi Pengalaman Mobile

Laporan lengkap ada di [06-responsive-mobile-audit.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/06-responsive-mobile-audit.md):
- **5 Viewport Lulus 0 Overflow & Target Sentuh ≥ 44 pt:** `360×800`, `390×844`, `768×1024`, `1280×800`, dan `1440×900` di Light maupun Dark Mode seluruhnya mencatat `scrollWidth === innerWidth` dan `0` kontrol < 44 pt atau berjarak < 8 px.
- **Masalah Nyata di Smartphone & Tablet:**
  1. **Tumpang tindih simulasi virtual keyboard (`360×480`) di `/masuk` (`Verified`):** `btnTop (316 px)` menutupi `pwBottom (320 px)` sebesar `4 px`; `KerangkaV2` hanya menyalakan `KeyboardAvoidingView` pada iOS.
  2. **Keterpotongan di layar pendek:** Tombol bahaya `"Hapus akun permanen"` terpotong tipis di tepi atas `TabBarV2` pada guliran awal `360×800` ([18-personaA-hapus-akun-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/evidence/screenshots/18-personaA-hapus-akun-360-light.png)); `app/+not-found.tsx` dan `PengantarV2` belum punya scroll vertikal.
  3. **Disorientasi Navigasi Bawah & Jarak Ibu Jari:** Tab bawah hanya 3 item (`Profil Saya` → `Akun & Privasi`; `Langkah Saya` menyalakan `Jejak Waktu`; `Jalur Saya` terselip); tombol `< Kembali` berada di pojok kiri atas.
  4. **Safe Area iPad & Orientasi:** `SidebarV2` belum menerapkan `useSafeAreaInsets()`, `+html.tsx` belum memakai `viewport-fit=cover`, dan `app.config.ts` mengunci `portrait` untuk mobile native.

---

## 8. Evaluasi Accessibility

Laporan lengkap pemisahan otomatis/manual & RN vs RNW ada di [07-accessibility-audit.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Profesional/LANJUT%20-%20App/docs/audit-047/07-accessibility-audit.md):
- **Sudah Kuat:** Target sentuh `>= 44 pt`, status non-warna + ikon, menghormati system font scaling, `useKurangiGerak` dinamis pada komponen v2, `alt` gambar, serta focus ring kontras tinggi saat `Tab`.
- **Belum Patuh WCAG 2.2 AA & Web Guidelines:**
  - `Space` tidak memilih `radio`/`checkbox` di Web (**P0**).
  - Tidak ada Skip Link; Desktop `/langkah-saya` & `/jalur-tujuan` tanpa `<h1>`; `Teks.tsx` tidak memancarkan `aria-level` (**P1**).
  - `TabBarV2` memakai `role="tablist"` pada navigasi halaman; `SidebarV2` & `Pilihan` memakai `aria-selected` invalid pada `role="link"`/`role="radio"`; `PlaceholderMemuat` kurang `aria-busy={true}` (**P1–P2**).
  - `htmlForLabelsCount = 0`; `accessibilityHint` (`petunjuk`) dan `accessibilityElementsHidden` ter-strip di RNW Web (`7–13` SVG per halaman tanpa `aria-hidden="true"`); nested `role="dialog"` di `DialogV2`; belum ada uji manual pembaca layar (NVDA/VoiceOver/TalkBack).

---

## 9. Evaluasi Content & Microcopy

Tabel lengkap `Teks sekarang | Masalah | Usulan | Alasan` tersedia di [08-content-microcopy-audit.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/08-content-microcopy-audit.md):
- **Kekuatan:** Tone suportif, tenang, bebas pemicu stres/janji palsu keberhasilan masa depan.
- **Perbaikan diperlukan:** Menghilangkan `[ISI: ...]`, mengganti istilah teknis/kaku (`JSON`, `peramban`, `HP ini` di desktop), menyatukan penamaan v1/v2 (`Daftar Periksamu` → `Langkah Saya`, `Data Akun` → `Akun & Privasi`, `Portofolio` → `Rekam Jejak`, `Profil Saya` → `Akun`), menghapus duplikasi kalimat *"Boleh pilih lebih dari satu"* pada `GerbangArahV2`, serta menetralkan pesan SNPMB/prodi yang terlalu kuliah-sentris.

---

## 10. Evaluasi Trust & Privacy

Detail lengkap ada di [09-trust-privacy-audit.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/09-trust-privacy-audit.md):
- **Keamanan Data Antar-Pengguna (IDOR): LULUS (`Verified`)** di seluruh endpoint pribadi (`req.pengguna.id` dari token sesi + filter `pengguna_id = ?`).
- **Kesenjangan Trust & Kepatuhan:**
  1. Kebijakan privasi masih memuat 19 `[ISI: ...]` dan tidak mencatat penyimpanan `localStorage`/`sessionStorage` terbaru maupun mekanisme swadaya `/persetujuan-ortu`.
  2. Gerbang usia 18+ (`DaftarV2`) tidak meninggalkan jejak audit di server, dilewati Google Login / API langsung, dan bertabrakan makna dengan izin `ortu_wali` untuk AI.
  3. Regresi kontrol user (`AkunPrivasiV2` tanpa edit profil), `HapusAkunV2` tanpa `YANG_TIDAK_TERHAPUS`, Google login mengabaikan `tetapMasuk=false`, ekspor membocorkan `nama_tersimpan`, `useTundaKebijakan` menyisakan potongan token pasca hapus akun, serta SPA produksi tanpa `CSP`.
- **Syarat Arsitektur Parent Companion & Counseling Dashboard (Batch D):** Kedua peran masa depan harus berakun & bertoken terpisah (`opt-in` pairing dari siswa), memisahkan tegas *izin penggunaan aplikasi* vs *izin berbagi data*, menjaga `Ngobrol` & refleksi pribadi tetap **privat secara default**, menyediakan kontrol granular, log akses, dan **pencabutan akses instan** dari `Akun & Privasi`.

---

## 11. Prioritas Perbaikan

Matriks lengkap **26 temuan (`UX-047-001` s.d. `UX-047-026`)** dengan `Bukti`, `Dampak`, `Kompleksitas (S/M/L)`, & `Dependensi` tersedia pada [10-prioritized-findings.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/10-prioritized-findings.md):
- **P0 — Critical (4):** `UX-047-001` (19 `[ISI]` DRAF kebijakan), `UX-047-002` (Web `CSP` headers & token `localStorage`), `UX-047-003` (editor profil hilang di `AkunPrivasiV2`), `UX-047-004` (`Space` mati di radio/checkbox Web).
- **P1 — High (10):** `UX-047-005` (bias PTN vs Bekerja/Wirausaha), `UX-047-006` (IA tab Mobile vs Desktop), `UX-047-007` (dead-end `SMTP=false`), `UX-047-008` (konsistensi gerbang usia/ortu), `UX-047-009` (consent hapus akun & sanitasi ekspor), `UX-047-010` (`<h1>` hilang Desktop & `aria-level`), `UX-047-011` (mount latar `/arsip` & `/linimasa` terbuka), `UX-047-012` (keyboard `360×480` overlap & scroll `+not-found`), `UX-047-013` (Skip Link, `TabBarV2` landmark, ARIA invalid), `UX-047-014` (`DialogV2` ghost modal, nested dialog, tutup atas).
- **P2 — Medium (8):** `UX-047-015` (blok `#FFFFFF` `HeaderLayar` & kontras `badgeLogo`), `UX-047-016` (toggle sandi, `htmlFor`, focus error), `UX-047-017` (batalkan tujuan, date picker), `UX-047-018` (token `aksen===fokus`, `Source Sans 3`, `theme-color`), `UX-047-019` (nama `Jejak Waktu` & microcopy), `UX-047-020` (Google `tetapMasuk`, fallback `SecureStore`), `UX-047-021` (`aria-hidden` SVG, `aria-busy`, `PembukaKelinci`), `UX-047-022` (kelas 10–11 & SMP).
- **P3 — Low (4):** `UX-047-023` (`<Link>` Web, `:focus-visible`, `Enter` pindah kolom), `UX-047-024` (iPad `SidebarV2` safe area, `viewport-fit`), `UX-047-025` (status unduh & log query), `UX-047-026` (`Lanjut` disabled & `batasDaftar` IP sekolah).

---

## 12. Rekomendasi Roadmap

Rincian lengkap tersedia di [11-recommended-roadmap.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/audit-047/11-recommended-roadmap.md):
- **Batch A — Essential UX & Release Readiness:** Kembalikan editor profil ke `AkunPrivasiV2`, selesaikan 19 `[ISI: ...]` + legal review + header `CSP`, perbaiki tombol `Space` Web & `DialogV2`, tangani `SMTP=false` di hulu, dan perbaiki informed consent hapus akun + sanitasi ekspor JSON.
- **Batch B — Product Experience & Navigasi:** Setujui 3 kartu `jalur_minat`, buka dukungan checklist/langkah non-PTN (`Bekerja`/`Wirausaha` & Kelas 10–11), selaraskan tab Mobile (`Profil Saya` → `Akun`, pertimbangkan 4 tab), tambah `<h1>` Desktop, tutup kebocoran `/arsip`/`/linimasa`/`/daftar-periksa`, dan rapikan microcopy pelajar.
- **Batch C — Visual Polish, Responsive & WCAG Hardening:** Bereskan `HeaderLayar` transparan + `badgeLogo` Light Mode, overlap keyboard `360×480` + toggle sandi, Skip Link + landmark `TabBarV2` + `aria-level` + `aria-hidden` SVG, serta lakukan **uji screen reader manual nyata**.
- **Batch D — Future Considerations (Task & Persetujuan Terpisah):** Arsitektur opt-in **Parent Companion** & **Counseling Dashboard**, konten mendalam vokasi/wirausaha + aktivasi terkendali `Jelajah` & `Rekam Jejak`, serta migrasi `HttpOnly` cookie Web.

---

## 13. Hal yang Belum Dapat Diverifikasi

1. **Uji Pengguna dengan Siswa Sungguhan:** Audit memakai 4 persona sintetis dan telaah ahli (*Hypothesis* efektivitas perubahan nama menu / alur di lapangan perlu divalidasi langsung bersama siswa SMA/SMK).
2. **Screen Reader & Hardware Keyboard Mobile Nyata:** Pembacaan aktual oleh **NVDA/JAWS di Web, TalkBack di Android, dan VoiceOver di iOS** serta perilaku **iOS/Android IME virtual keyboard fisik & iPadOS Safe Area** belum diuji di perangkat fisik pada audit ini (`Likely`/`Hypothesis`).
3. **Alur Bergantung Layanan Terkunci (`Not Applicable` pada Config Ini):** Alur OTP Email lengkap (`SMTP=true`), Google OAuth nyata (`GOOGLE=true`), isi kartu `Jelajah` terpublikasi (`DISCOVER=1`), unggah foto `Rekam Jejak` (`PORTOFOLIO=1`), serta percakapan `Ngobrol` (`ai_aktif=1`).
4. **Header Reverse-Proxy Produksi Aktual:** Apakah deployment produksi menambah header `CSP`/`X-Frame-Options` di luar kontainer `docker-compose.yml` tidak dapat diamati karena produksi tidak diakses.

---

## 14. Kesimpulan dan Keputusan yang Membutuhkan Persetujuan Product Owner

**Kesimpulan:** Fondasi engineering LANJUT v2 Web sudah kuat dan tangguh secara teknis, tetapi **produk belum siap secara UX & kepatuhan untuk dibuka luas** sebelum regresi kontrol profil (`AkunPrivasiV2`), draf kebijakan privasi, keyboard `Space` Web, dan ketimpangan pengalaman jalur **Bekerja / Wirausaha** diselesaikan. **Audit selesai sesuai seluruh acceptance criteria; `0` file kode sumber diubah.**

### Keputusan yang Membutuhkan Persetujuan Product Owner Sebelum Implementasi (`LANJUT_048+`):
1. **Arah Produk Jalur Non-Kuliah:** Apakah registrasi wajib tetap menanyakan `prodi_impian` kepada siswa SMP/SMK, dan kapan 3 kartu `jalur_minat` + dukungan langkah pribadi non-PTN disetujui untuk dibuka?
2. **Penamaan & Struktur Tab Mobile:** Menyetujui pengubahan label tab ke-3 Mobile (`Profil Saya` → `Akun` / `Akun & Privasi` saat `DISCOVER=0`), pemekaran tab Mobile (mis. 4 tab agar `Langkah Saya` mandiri), dan apakah istilah *"Jejak Waktu"* tetap dipakai atau diperjelas menjadi *"Jadwal"*.
3. **Penyelesaian 19 Isian Legal + `persetujuan-teks-rilis.json` & Mekanisme Usia/Izin Orang Tua:** Penentuan resmi badan pengelola, kebijakan akun <18 tahun (termasuk jalur Google), dan izin menyunting `teks` terkunci v1/v2.
4. **Prioritas Eksekusi Batch A vs B vs C & Aset Logo Light Mode:** Persetujuan aset logo `Lanjut.` versi kontras tinggi untuk Mode Terang serta persetujuan eksekusi Batch A lebih dulu.
