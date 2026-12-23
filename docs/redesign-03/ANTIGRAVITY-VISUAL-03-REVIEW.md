# LANJUT — ANTIGRAVITY VISUAL 03 REVIEW
## Independent Mobile UX & Browser QA: Kelompok 3 (Onboarding & Authentication)

- **Reviewer:** Antigravity (Independent Mobile UX & Browser QA, Read-Only terhadap source code)
- **Target Review:** Implementasi Codex GPT-6.3 Astra High untuk **Kelompok 3: Onboarding & Authentication** (`HEAD` lokal `3df9966` pada branch `lanjut-ui-01b-arah-saya`, perubahan belum di-commit)
- **Baseline:** Arah Saya 01D, Hasil Verifikasi Redesign 02C (`docs/redesign-02/ANTIGRAVITY-02C-VERIFICATION.md`), EDILAKSO Design Standard, Apple HIG, Mockup Living Companion (`LANJUT_Visual_References_v1/`), `docs/redesign-03/*`
  *(Catatan keterbatasan dokumen: berkas `LANJUT Design Standard 02` tidak ditemukan di workspace sehingga penilaian standar mengacu pada Arah Saya 01D, Redesign 02C, EDILAKSO Design Standard, dan referensi Living Companion.)*
- **Rekomendasi Akhir:** **CONDITIONAL GO** (khusus Web / uji internal dengan 4 perbaikan P1 sebelum penerimaan penuh; native Android & iOS tetap **`UNVERIFIED`**)

---

## 1. Ringkasan Eksekutif & Penilaian 10 Area Fokus

Kelompok 3 melakukan pembaruan menyeluruh pada alur pembuka (`PembukaKelinci`, `PengantarV2`), login & OTP (`MasukV2`), registrasi bertahap (`DaftarV2` + `ModalKebijakanV2`), gerbang akun lanjutan (`BuatSandiBaruScreen`, `IsiKelasScreen`, `IsiJenisSekolahScreen`, `/masuk-google`), dan pemilihan kecenderungan arah (`GerbangArahV2`). Peningkatan dari UI v1 ke v2 sangat signifikan: ilustrasi Living Companion hadir kontekstual (`menyapa`, `eksplorasi`, `membaca`, `folder`), kartu desktop `1280 px` terbagi seimbang dua kolom, alur formulir registrasi lebih fokus per langkah, dan perilaku sesi serta error recovery bekerja konsisten di pengujian browser.

Ditemukan **0 temuan P0 (blocker)**, **4 temuan P1** (perlu diperbaiki sebelum penerimaan penuh), dan **5 temuan P2** (perbaikan minor & penyelarasan).

| # | Area Fokus | Status | Ringkasan Hasil Observasi Langsung |
|---|---|---|---|
| 1 | **Konsistensi visual Living Companion** | **Lulus (dengan catatan P1/P2)** | `LangitMasukV2` menghadirkan kelinci & sekolah biru LANJUT secara seragam di Pengantar, Masuk, Daftar, Gerbang Arah, dan Gate v2 (`Poppins` & `Source Sans 3` terdeteksi ter-load di DOM). Catatan pada splash Light Mode (`VIS03-01b` / `VIS03-02`) dan copy `"Data Akun"` (`VIS03-07`). |
| 2 | **Kualitas first impression** | **Perlu Perbaikan (P1)** | Kartu `PengantarV2` portrait & desktop (`360–1280`) rapi dan moderen dibanding lingkaran cyan v1, tetapi `PembukaKelinci` Light Mode (`01-splash-light-390.png`) merender wordmark putih langsung di atas latar terang (`#F4F7FB`) sehingga nyaris tak terbaca (`VIS03-02`). |
| 3 | **Pengalaman formulir** | **Baik (dengan catatan P2)** | `MasukV2`, `DaftarV2` (`usia` -> `orang_tua` -> `akun` -> `email` -> `persetujuan` -> `jenjang` -> `kelas` -> `jenis`/`prodi` -> `siap`), dan `GerbangArahV2` alurnya jelas. SMP kelas 9 otomatis melewati `jenis sekolah`; `<18` memunculkan gerbang orang tua; namun langkah `orang_tua` menonaktifkan tombol `Lanjut` dengan ring focus aktif (`VIS03-06`). |
| 4 | **Validasi, loading, error, recovery** | **Lulus** | `MasukV2` (`401 KREDENSIAL_SALAH`, OTP `12` digit -> `"Kode terdiri dari 6 angka."`, OTP `999999` -> `"Kodenya belum cocok..."`, tombol `Ganti email`), `DaftarV2` recovery setelah error `500` saat `Buat akun` tanpa kehilangan isian, serta `GerbangArahV2` `503` menampilkan `"Pilihan jalur belum bisa dimuat"` + `"Coba lagi"` + `"Lanjut dulu"` ke `/arah-saya`. |
| 5 | **Keyboard & fokus** | **Perlu Perbaikan (P1)** | `MasukV2` & `DaftarV2` akun memindahkan fokus ke input saat submit kosong dan toggle sandi berukuran `48×48 px`. Namun `PengantarV2` menjatuhkan fokus ke `BODY` saat menekan `Sebelumnya` dari Kartu 2 ke Kartu 1 (`VIS03-03`), `role="status"` dot tidak berisi teks, dan `BuatSandiBaruScreen` v2 tidak memiliki `fokusAwal` (`VIS03-05`). |
| 6 | **Android-like back behavior (dapat diuji di web)** | **Lulus (sebagian code-verified)** | Hook `useKembaliMasuk` & `BackHandler` di `PengantarV2`, `MasukV2` (`kode` -> `email` -> `sandi`), `DaftarV2` (`langkah` mundur), dan `KerangkaV2` (`router.back()`) terpasang. Uji tombol kembali UI di web pada `PengantarV2` (`Sebelumnya`), `MasukV2` (`Ganti email`), dan `DaftarV2` (`Kembali`, `Kembali` antar jenjang/kelas) berjalan mulus. |
| 7 | **Keamanan navigasi & sesi** | **Perlu Perbaikan (P1)** | `tetapMasuk = false` tidak menulis kunci ke `localStorage` dan reload otomatis mengembalikan ke `/masuk`; sesi `401` membersihkan state dan menampilkan `"Sesi kamu sudah berakhir..."` di `/masuk`; `/arah-saya` di belakang `GerbangArahV2` tersembunyi dengan `display: none`. **Temuan P1:** `/masuk-google` gagal membersihkan fragmen `#id_token=...` dari URL bar di Expo Router Web (`VIS03-01`). |
| 8 | **Safe area & layar pendek** | **Perlu Perbaikan (P1)** | Pada `360×640` portrait, `PengantarV2` & `MasukV2` muat utuh, namun `Buat akun` pada `DaftarV2` step `siap` (`04-daftar-siap-360.png`) dan `Simpan dan lanjut` pada `IsiKelasScreen` (`07-isi-kelas-360.png`) terpotong sebagian di lipatan bawah. Lebih kritis pada lanskap ponsel `812×375` (`VIS03-04`), mode `kartuDesktop` aktif tanpa batas tinggi sehingga maskot dan CTA utama terpotong di bawah fold. |
| 9 | **Responsivitas desktop** | **Lulus** | `1024×768` & `1280×800` menampilkan kartu split dua kolom yang proporsional (`scrollW === vw`, zero overflow horizontal) dengan CTA berada dalam jangkauan pandang awal. |
| 10 | **Konsistensi terang/gelap & reduced motion** | **Lulus (dengan catatan `VIS03-02`)** | Dark mode (`welcome-390-gelap`, `masuk-390-gelap`, `daftar-usia-1280-dark`, `gerbang-arah-503-dark`) memiliki kontras baik dan latar kartu/permukaan konsisten dengan 02C. `PembukaKelinci` & animasi transisi menghormati `prefers-reduced-motion`; pengecualian utama pada `PembukaKelinci` Light Mode (`VIS03-02`). |

---

## 2. Daftar Temuan (P0 / P1 / P2)

### Temuan P1 (Wajib Diperbaiki Sebelum Penerimaan Penuh)

#### `[VIS03-01]` P1 — Fragmen Token `/masuk-google#id_token=...` Tidak Terhapus dari URL Web
- **Route / File:** `/masuk-google` (`app/masuk-google.tsx:34-41`)
- **Viewport:** `390×844` (berlaku di seluruh viewport Web)
- **Bukti Screenshot:** [`bukti-antigravity/08-masuk-google-invalid-clean-390.png`](./bukti-antigravity/08-masuk-google-invalid-clean-390.png) & log runtime `verify-03-targeted-results.json` (`loc_before_click`)
- **Langkah Reproduksi:**
  1. Buka `http://localhost:8089/masuk-google#id_token=fake-secret-token&state=bad&access_token=abc` di Chromium Web.
  2. Tunggu 3 detik hingga proses verifikasi nonce gagal dan layar fallback `"Masuk dengan Google belum berhasil..."` tampil.
  3. Periksa `window.location.href` dan `window.location.hash`.
- **Expected vs Actual:**
  - *Expected:* Sesuai komentar `app/masuk-google.tsx:40` ("Token tidak dibiarkan di bilah alamat maupun riwayat peramban"), fragmen `#id_token=...` sudah hilang dari URL (`window.location.hash === ""`).
  - *Actual:* Meskipun komponen memanggil `window.history.replaceState(null, '', window.location.pathname)` di `useEffect`, **3 detik setelah render** `window.location.href` dan `window.location.hash` masih mempertahankan `#id_token=fake-secret-token&state=bad&access_token=abc` secara utuh (sinkronisasi URL / linking Expo Router menimpa ulang state history awal).
- **Dampak UX & Keamanan:** Fragmen sensitif/OAuth callback tertinggal di bilah alamat browser web hingga pengguna mengeklik CTA fallback ke `/masuk`.
- **Rekomendasi Perbaikan:** Panggil pembersihan fragmen setelah hidrasi router web selesai (mis. melalui `requestAnimationFrame` / navigasi `router.replace('/masuk-google')` saat hash masih ada) atau bersihkan hash di entry linking web sebelum Expo Router membaca state awal, lalu verifikasi di Playwright bahwa `window.location.hash === ''`.

#### `[VIS03-02]` P1 — Wordmark Putih `PembukaKelinci` Hampir Tidak Terlihat pada Light Mode
- **Route / File:** Root splash overlay (`components/layout/PembukaKelinci.tsx:167-184`)
- **Viewport:** `390×844` Light Mode
- **Bukti Screenshot:**
  - Bermasalah: [`bukti-antigravity/01-splash-light-390.png`](./bukti-antigravity/01-splash-light-390.png)
  - Pembanding Dark Mode: [`bukti-antigravity/01-splash-dark-390.png`](./bukti-antigravity/01-splash-dark-390.png)
- **Langkah Reproduksi:**
  1. Buka aplikasi (`/` atau `/masuk`) dalam browser mode terang (`colorScheme: light`).
  2. Amati layar pembuka selama 0–1,8 detik pertama sebelum memudar keluar.
- **Expected vs Actual:**
  - *Expected:* Logo kelinci dan wordmark `Lanjut` terbaca jelas dengan kontras memadai sejak kesan pertama, seperti pada `LangitMasukV2` (yang membungkus wordmark putih dengan kapsul navy `#2F4F74`) maupun pada Dark Mode.
  - *Actual:* `lanjut-wordmark.png` yang bertulisan putih dirender polos di atas `color.surfacePage` (`#F4F7FB`), membuat kata `anjut` menyatu dengan latar terang dan nyaris tak terlihat.
- **Dampak UX:** First impression saat splash tampil terkesan aset logo hilang atau rusak pada pengguna Light Mode.
- **Rekomendasi Perbaikan:** Bungkus wordmark pada `PembukaKelinci.tsx` dengan badge biru gelap (`#2F4F74`) saat mode terang agar konsisten dengan `LangitMasukV2`, atau sediakan aset wordmark warna gelap khusus Light Mode.

#### `[VIS03-03]` P1 — Fokus Keyboard Jatuh ke `BODY` Saat Mundur ke Kartu 1 `PengantarV2` & `role="status"` Dot Tanpa Teks
- **Route / File:** `/` (`components/screens/v2/PengantarV2.tsx:57-65, 107-122, 165-166`)
- **Viewport:** `390×844` (Web keyboard accessibility)
- **Bukti:** Hasil pengecekan DOM & fokus (`verify-03-targeted-results.json` blok `pengantar_interactions`): `after_back_focus = { tag: "BODY", tabIndex: -1 }` dan `dot_status = { ariaLabel: "Kartu 1 dari 3", innerText: "", childCount: 3 }`.
- **Langkah Reproduksi:**
  1. Buka `/` dan klik `Berikutnya` untuk masuk ke Kartu 2 (`"Tiga jalur"`).
  2. Pindahkan fokus keyboard ke tombol `Sebelumnya` lalu tekan `Enter`.
  3. Periksa `document.activeElement`.
- **Expected vs Actual:**
  - *Expected:* Saat tombol `Sebelumnya` menghilang di Kartu 1, fokus berpindah terarah ke kontrol relevan (tombol `Berikutnya` atau heading Kartu 1), seperti halnya saat maju ke Kartu 3 yang memindahkan fokus ke `Mulai`. Selain itu live region `role="status"` berisi teks yang andal dibaca screen reader.
  - *Actual:* `Sebelumnya` di-unmount (`if (target < 0) return null`) tanpa mengarahkan ulang fokus sehingga `document.activeElement` jatuh ke `BODY` (`tabIndex: -1`). Di samping itu, `View` indikator titik memakai `role="status"` dengan 3 anak `<View>` kosong tanpa teks (`innerText === ""`).
- **Dampak UX:** Pengguna keyboard/screen reader kehilangan posisi fokus di halaman saat menavigasi kartu pengantar ke belakang, dan perubahan status kartu berisiko tidak diumumkan oleh sebagian assistive technology.
- **Rekomendasi Perbaikan:** Tambahkan ref untuk tombol `Berikutnya` (atau heading kartu) dan arahkan fokus saat `indeks` turun dari `1` ke `0`; sisipkan teks tersembunyi visual (`sr-only`) berisi `"Kartu X dari 3"` di dalam container `role="status"` alih-alih hanya mengandalkan `aria-label` pada wrapper kosong.

#### `[VIS03-04]` P1 — Layout Split Desktop Aktif pada Lanskap Ponsel `812×375`, Memotong Maskot & Menyembunyikan CTA Utama
- **Route / File:** `/`, `/masuk`, `/daftar` (`components/screens/v2/PengantarV2.tsx`, `components/screens/v2/KerangkaV2.tsx`)
- **Viewport:** `812×375` (lanskap ponsel) dan `360×410` (layar sangat pendek)
- **Bukti Screenshot:**
  - [`bukti-antigravity/02-pengantar-812x375-short.png`](./bukti-antigravity/02-pengantar-812x375-short.png)
  - [`bukti-antigravity/03-masuk-812x375-short.png`](./bukti-antigravity/03-masuk-812x375-short.png)
  - [`bukti-antigravity/02-pengantar-360x410-short.png`](./bukti-antigravity/02-pengantar-360x410-short.png)
- **Langkah Reproduksi:**
  1. Atur ukuran jendela peramban ke `812×375` (lanskap smartphone) lalu buka `/` dan `/masuk`.
  2. Uji juga `360×410` pada `/`.
- **Expected vs Actual:**
  - *Expected:* Layar lanskap ponsel (`height: 375 px`) tetap memprioritaskan judul, isian/pesan utama, dan tombol CTA utama dalam jangkauan pandang yang nyaman tanpa memotong separuh maskot atau menumpukkan tautan `Lewati` di atas ilustrasi gelap.
  - *Actual:* Karena logika `kartuDesktop` hanya mengecek lebar (`>= 720 px`) tanpa mengecek tinggi layar, viewport `812×375` memicu split card desktop ber-tinggi tetap sehingga pada tampilan awal kepala kelinci terpotong di tepi bawah dan seluruh tombol aksi utama (`Mulai`, `Saya sudah punya akun`, `Masuk`) tenggelam di bawah lipatan layar. Pada `360×410`, `PengantarV2` juga tetap merender hero atas penuh sehingga teks tautan biru `Lewati` bertumpuk dengan atap biru tua gedung sekolah (`02-pengantar-360x410-short.png`).
- **Dampak UX:** Pengguna ponsel mode lanskap atau viewport keyboard terbuka (`height < 520`) tidak melihat aksi utama tanpa scrolling dan mengalami penurunan legibilitas pada tombol `Lewati`.
- **Rekomendasi Perbaikan:** Tambahkan ambang tinggi minimum pada `kartuDesktop` (mis. `height >= 540`) agar lanskap ponsel memakai tata letak ringkas, dan sembunyikan/padatkan `LangitMasukV2` di `PengantarV2` saat `height < 520` (serta beri latar pill lembut pada `Lewati` saat ilustrasi tampil).

---

### Temuan P2 (Perbaikan Minor & Penyelarasan)

#### `[VIS03-05]` P2 — `BuatSandiBaruScreen` v2 Kurang `fokusAwal`, Fokus Validasi Kosong, dan Kunci `Keluar` Saat `memuat`
- **Route / File:** Gate `perlu_sandi_baru` (`components/screens/BuatSandiBaruScreen.tsx:45-60`)
- **Viewport:** `360×640`
- **Bukti:** [`bukti-antigravity/06-buat-sandi-baru-360.png`](./bukti-antigravity/06-buat-sandi-baru-360.png) & `verify-03-p2-results.json` (`initial_focus.tag = "BODY"`, `empty_submit_focus.tag = "BUTTON"`).
- **Expected vs Actual:** Versi v1 `BuatSandiBaruScreen` memiliki `autoFocus`, sedangkan versi v2 tidak memasang `fokusAwal`, membiarkan fokus di tombol `"Simpan kata sandi"` saat submit kosong, dan belum meneruskan `nonaktif={memuat}` ke tombol `Keluar`.
- **Rekomendasi:** Pasang `fokusAwal` dan `inputRef` untuk mengarahkan fokus saat validasi gagal (menyamai `MasukV2`), serta set `nonaktif={memuat}` pada `Keluar`.

#### `[VIS03-06]` P2 — Ketidakkonsistenan Pola Validasi & Visual Disabled pada Langkah `orang_tua` (`<18`)
- **Route / File:** `/daftar` langkah `orang_tua` (`components/screens/v2/DaftarV2.tsx`)
- **Viewport:** `360×640`
- **Bukti:** [`bukti-antigravity/04-daftar-ortu-360.png`](./bukti-antigravity/04-daftar-ortu-360.png) & log Playwright (`button disabled aria-disabled="true"`).
- **Expected vs Actual:** Pada langkah `persetujuan` (`sesudah/privasi-cta.png`), tombol `Lanjut` tetap dapat ditekan untuk memunculkan pesan validasi `"Centang kotak kebijakan privasi di atas dulu..."`. Sebaliknya, pada langkah `orang_tua`, tombol `Lanjut` berstatus `disabled` sebelum kotak dicentang—namun mewarisi outline/border biru gelap sehingga tampak seperti tombol aktif yang tidak merespons klik.
- **Rekomendasi:** Aktifkan tombol `Lanjut` untuk memunculkan pesan galat inline yang jelas seperti langkah `persetujuan`, atau pastikan state disabled tampil meredup konsisten tanpa ring fokus aktif tersisa.

#### `[VIS03-07]` P2 — Copy `"Data Akun"` Belum Disesuaikan ke `"Akun & Privasi"` & CTA `360×640` Terpotong di Lipatan Bawah
- **Route / File:** `IsiKelasScreen.tsx` & `IsiJenisSekolahScreen` (`IsiKelasScreen.tsx:65, 131, 184`), `DaftarV2.tsx` step `siap`
- **Viewport:** `360×640`
- **Bukti:**
  - [`bukti-antigravity/07-isi-kelas-360.png`](./bukti-antigravity/07-isi-kelas-360.png)
  - [`bukti-antigravity/04-daftar-siap-360.png`](./bukti-antigravity/04-daftar-siap-360.png)
  - `verify-03-micro-results.json` (`buka_data_akun` menampilkan judul layar `/akun` adalah `"Akun & Privasi"`).
- **Expected vs Actual:** Layar `/akun` memakai judul `"Akun & Privasi"`, namun `IsiKelasScreen` & `IsiJenisSekolahScreen` masih menampilkan teks `"Nanti bisa diubah di Data Akun."` dan tombol `"Buka Data Akun"`. Selain itu pada `360×640`, tombol `"Simpan dan lanjut"` (`IsiKelasScreen`) dan `"Buat akun"` (`DaftarV2` step `siap`) terpotong setengah di tepi bawah viewport awal (tombol `"Keluar"` tersembunyi di bawah fold).
- **Rekomendasi:** Selaraskan copy ke `"Akun & Privasi"`, dan rapikan tinggi hero/padding vertikal pada kedua layar agar tombol CTA utama utuh di atas lipatan `360×640`.

#### `[VIS03-08]` P2 — Inkonsistensi Deep-Link Web Antara `/masuk` dan `/daftar` Saat Sesi Baru
- **Route / File:** `(auth)/_layout.tsx:103-106`
- **Expected vs Actual:** Membuka URL langsung `/daftar` pada tab browser baru melewati `PengantarV2` dan langsung menampilkan formulir daftar, sedangkan membuka `/masuk` secara langsung pada tab baru tetap menampilkan `PengantarV2` lebih dulu hingga onboarding diselesaikan/dilewati (walau jika terjadi `401` sesi berakhir saat login, `/masuk` tampil normal dengan `PESAN_SESI_BERAKHIR`).
- **Rekomendasi:** Tambahkan `/masuk` ke daftar pengecualian `lewatiPengantarWeb` bersama `/daftar` bila pengguna membuka URL login secara eksplisit di Web.

#### `[VIS03-09]` P2 — Teks Draf Belum Disetujui PO & Placeholder Kebijakan Pra-Rilis
- **Route / File:** `lib/alurMasukV2.ts`, `docs/redesign-03/LAPORAN.md`, `ModalKebijakanV2`
- **Bukti:** [`bukti-antigravity/04-daftar-kebijakan-modal-360.png`](./bukti-antigravity/04-daftar-kebijakan-modal-360.png)
- **Keterangan:** Seperti dicatat di `docs/redesign-03/LAPORAN.md`, dua teks pengantar/masuk baru masih berstatus draf menunggu persetujuan Product Owner dan modal kebijakan masih memuat catatan draf pra-rilis ("19 rincian hukum & operasional"). Pertahankan `EXPO_PUBLIC_ALUR_MASUK_V2=0` untuk rilis publik sampai persetujuan PO & legal terbit.

---

## 3. Perbandingan Sebelum vs Sesudah & Cakupan Pengujian Browser

### Perbandingan Visual Utama (Diperiksa Langsung)
- **Onboarding (`PengantarV2`):** `docs/redesign-03/bukti/sebelum/welcome-small.png` (ikon lingkaran cyan polos + 3 tombol bertumpuk penuh) vs `docs/redesign-03/bukti/sesudah/welcome-360-terang.png`, `welcome-390-gelap.png`, `welcome-1280-terang.png` -> Peningkatan besar pada identitas Living Companion, komposisi pill `Berikutnya` sejajar indikator titik, serta split layout desktop dua kolom.
- **Masuk (`MasukV2`):** `docs/redesign-03/bukti/sebelum/masuk-small.png` vs `docs/redesign-03/bukti/sesudah/masuk-360-terang.png`, `masuk-390-gelap.png`, `masuk-1280-terang.png` & [`03-masuk-error-390.png`](./bukti-antigravity/03-masuk-error-390.png), [`03-masuk-otp-error-390.png`](./bukti-antigravity/03-masuk-otp-error-390.png), [`03-masuk-expired-390.png`](./bukti-antigravity/03-masuk-expired-390.png) -> Hirarki bersih, pesan error/banner sesi berakhir sangat jelas.
- **Daftar (`DaftarV2`):** `docs/redesign-03/bukti/sebelum/usia-390-terang.png` vs `docs/redesign-03/bukti/sesudah/usia-390-terang.png` & [`04-daftar-usia-1280-dark.png`](./bukti-antigravity/04-daftar-usia-1280-dark.png) -> Konteks produk jauh lebih kuat lewat ilustrasi dan bar progres 7 tahap.
- **Kecenderungan Arah (`GerbangArahV2`):** `docs/redesign-03/bukti/sebelum/arah-390-terang.png` vs [`05-gerbang-arah-360-light.png`](./bukti-antigravity/05-gerbang-arah-360-light.png) & [`05-gerbang-arah-503-dark-360-zoom130.png`](./bukti-antigravity/05-gerbang-arah-503-dark-360-zoom130.png) -> Opsi jalur resmi lengkap dengan deskripsi, multi-select & `"Belum tahu"` eksklusif (0 `POST /jalur-minat/saya`), serta state galat `503` ter-handle dengan `"Lanjut dulu"`.

### Verifikasi Teknis & Batasan Ruang Lingkup (Observed Directly)
1. **TypeScript check:** `tsc --noEmit --pretty false` -> **Exit code `0`**.
2. **Unit test suite terarah:**
   - `server/tests/redesign-03.test.js` & `server/tests/pembuka-kelinci.test.js`: **24/24 PASS** (`0` fail, `4` suites).
   - `server/tests/alur-masuk-v2.test.js`: **31/34 PASS, 3 FAIL** (`7` suites). Ketiga kegagalan merupakan temuan scan lintas repo dari kelompok sebelumnya (`TampilanAkunV2.tsx`, `ProfilEksplorasiV2.tsx`, `BidangV2.tsx`), bukan file baru/ubahan Kelompok 3. *(Gabungan ketiga berkas tes: 55 pass, 3 fail dari 58 tes).*
   - Catatan: berkas `scripts/kontras-token.js` tidak ada di direktori kerja ini (`MODULE_NOT_FOUND`).
3. **Batas pekerjaan Jelajah:** Berkas `JelajahV2.tsx` (`15/12/2026 04.58.31`) dan `useDiscover.ts` (`14/11/2026 22.40.33`) tetap tidak disentuh selama review Kelompok 3.
4. **Native Device Verification:** **`UNVERIFIED`** — Pengujian dilakukan melalui source review, unit test Node, dan Playwright Chromium desktop/emulasi mobile web (Windows); tidak ada pengujian di perangkat Android atau iOS fisik.

---

## 4. Kesimpulan Kesiapan Kelompok 3

- **Keputusan:** **CONDITIONAL GO** (layak masuk uji internal Web setelah 4 temuan **P1** — `VIS03-01` pembersihan fragmen hash `/masuk-google`, `VIS03-02` kontras wordmark splash Light Mode, `VIS03-03` fokus keyboard Kartu 2->1 & teks `role="status"` di `PengantarV2`, serta `VIS03-04` layout `812×375` lanskap / `360×410` — diperbaiki dan diverifikasi ulang).
- **Status Native:** Pengujian fisik Android/iOS (`BackHandler` native, keyboard inset iOS/Android, animasi splash perangkat riil) tetap **`UNVERIFIED`** sampai diuji di perangkat target.
