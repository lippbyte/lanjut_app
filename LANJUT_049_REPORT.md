# Laporan Audit & Penguatan Core User Journey & Navigasi — `LANJUT_049`

> **Status:** Selesai diverifikasi di kode sumber, TypeScript, rangkaian tes terfokus (`246/246`), dan pengujian Web + Express + MySQL nyata di Chrome headless (`VERIFY_049_OK`).  
> **Catatan Rilis Jujur (§12.3 & §17):** Perbaikan `LANJUT_049` **BUKAN tanda siap rilis publik**. Aplikasi masih tertahan oleh **22 pemblokir pra-rilis** di `periksa-gerbang-rilis.js` (19 isian hukum `[ISI]` pada `lib/kebijakan-privasi.json` dan 3 bundel teks berstatus DRAF), serta fitur bertanda flag nonaktif (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `SMTP=false`, `GOOGLE=false`).

---

## 1. Ringkasan Eksekutif & Kondisi Baseline

Sebelum suntingan apa pun dilakukan, audit baseline di `AppShellV2`, `TabBarV2`, `SidebarV2`, rute `app/(app)/*`, dan DOM headless Chrome ([00-baseline-audit.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/00-baseline-audit.md)) membuktikan beberapa celah struktural serius pada alur utama siswa:

1. **Ketidaksinkronan navigasi Mobile vs Desktop & `active state` keliru:** Mobile `TabBarV2` hanya menampilkan 3 tab (`Arah Saya`, `Jejak Waktu`, `Profil Saya`), sedangkan `/langkah-saya` menyorot tab `Jejak Waktu`, `/jalur-tujuan` tidak punya tab dan menyorot `Arah Saya`, dan `Profil Saya` membuka layar `Akun & Privasi` (`/akun`).
2. **Kehilangan judul `<h1>` Desktop & kotak latar header:** Pada Desktop (`1280×800`), `/langkah-saya` dan `/jalur-tujuan` memiliki **0 `<h1>`**, sementara `HeaderLayar` berlatar putih merusak kartu abu-abu muda Desktop (`#F4F7FB`) maupun kanvas gelap.
3. **Aksesibilitas semantik Web & modal dialog:** `TabBarV2` memakai `role="tablist"` + `role="tab"` untuk navigasi halaman; belum ada Skip Link (`#konten-utama`); auth/404/kebijakan tanpa `<main>`; `ModalKebijakanV2` memancarkan `dialogCount: 2` (`nestedDialogs: 1`) tanpa focus trap/return dan animasi fade Web; seluruh ikon SVG (`5–14` per layar) tanpa `aria-hidden="true"`.
4. **Kebocoran rute v1 & background API:** Membuka langsung `/linimasa` & `/daftar-periksa` masih merender layar v1, sedangkan membuka `/arsip` (`ALAT_BELAJAR=0`) menembak `GET /modul`, `GET /konten/mapel`, dan `GET /kartu?sumber=pengguna` sebelum redirect selesai.
5. **Tumpang tindih Virtual Keyboard & jalan buntu SMP:** Pada viewport pendek `360×480`, tombol `Masuk` menimpa kolom `Kata sandi` sebesar **`6 px`** (`pwBottom: 322 > btnTop: 316`); sementara siswa SMP tanpa event aktif tidak mendapat CTA pada keadaan kosong `/langkah-saya`.

---

## 2. Investigasi & Analisis Struktur Produk & Persona

Evaluasi lengkap didokumentasikan pada [01-information-architecture.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/01-information-architecture.md) dan [03-core-user-journey.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/03-core-user-journey.md) menggunakan **4 persona sintetis** (SMK Kelas 12 Bekerja, SMA Kelas 12 Prodi Informatika, SMA Kelas 11 multi-jalur, dan SMP Kelas 8):

- Keempat fungsi inti siswa pasca-masuk adalah **Arah Saya** (`/arah-saya`), **Langkah Saya** (`/langkah-saya`), **Jejak Waktu** (`/jejak-waktu`), dan **Jalur Saya** (`/jalur-tujuan`).
- **Akun & Privasi** (`/akun` beserta `/hapus-akun`, `/terima-kebijakan`, `/kebijakan-privasi`) berstatus area utilitas pendukung, sehingga perlu terpisah jelas dari tugas perjalanan siswa tanpa mengaburkannya dengan `/discover-profil` (`Profil Saya`, yang saat ini mati di balik `DISCOVER=0`).

---

## 3. Keputusan Desain Arsitektur Informasi & Pola Navigasi

Setelah membandingkan 4 alternatif pada [07-implementation-decisions.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/07-implementation-decisions.md), dipilih pola **4 Pilar Utama + Utilitas Header/Sidebar 1-Ketuk**:

- **Navigasi Utama Seragam (Desktop Sidebar `Utama` = Tablet Rail `Utama` = Mobile Bottom `TabBarV2`):**
  1. **Arah Saya** (`/arah-saya`, wajib)
  2. *(Jelajah `/discover` hanya bila `EXPO_PUBLIC_DISCOVER=1`, maks. tetap <= 5 tab)*
  3. **Langkah Saya** (`/langkah-saya`, wajib)
  4. **Jejak Waktu** (`/jejak-waktu`, wajib)
  5. **Jalur Saya** (`/jalur-tujuan`, saat `EXPO_PUBLIC_JALUR_TUJUAN=1`)
- **Area Pendukung (`Akun & Privasi`, `/akun`):** Tersedia 1 ketukan di kelompok `Pendukung` Sidebar Desktop/Tablet serta tombol pil berikon + label **`Akun`** (`>= 44 pt`, `accessibilityLabel="Akun & Privasi"`) di sisi kanan Mobile AppBar. Pada rute sekunder (`/akun`, `/hapus-akun`, `/jalur-tujuan-tulis`), Mobile AppBar menampilkan `<- Kembali` + judul layar sementara seluruh 4 tab bawah tetap tidak aktif (`aria-current` kosong).

---

## 4. Konsistensi Navigasi & Penyelarasan Route/Active State

1. **Normalisasi & Active State Terpusat (`lib/navigasiV2.ts`, `lib/responsifV2.ts`):** Fungsi bersama `normalisasiPathnameV2(pathname)` menghilangkan duplikasi sanitasi query/trailing slash. `TAB_INDUK_V2` memetakan `/langkah-saya` → `langkah_saya`, `/jalur-tujuan` & `/jalur-tujuan-tulis` → `jalur_saya`, sementara rute area akun/sekunder (`RUTE_SEKUNDER_NON_TAB`) mengembalikan `null` di `tabAktifV2` dan mengaktifkan `adalahAreaAkunV2`.
2. **Menghapus pintu duplikat & menambahkan fallback Back logis (`tujuanKembaliV2`):** Pintu redundan `/jejak-waktu -> /langkah-saya` dihapus dari `PINTU_TAB_V2`; `/hapus-akun` & `/terima-kebijakan` bila tanpa stack (`canGoBack=false`) memulangkan ke `/akun`, `/jalur-tujuan-tulis` ke `/jalur-tujuan`, `/discover-profil` & `/discover-refleksi` ke `/discover`.
3. **Penjagaan Route V1 & Anti-Leak Request API (`app/(app)/_layout.tsx`, `AppShellV2.tsx`, `lib/navigasiV2.ts`):**
   - `tujuanPengalihanV1DiV2` mengalihkan `/linimasa` → `/arah-saya` dan `/daftar-periksa` → `/langkah-saya` ketika `NAVIGASI_V2=1` tanpa menyentuh rute/komponen v1 saat `NAVIGASI_V2=0`.
   - `app/(app)/_layout.tsx` membungkus `<Shell>` dalam `<Navigator initialRouteName={NAVIGASI_V2 ? 'arah-saya' : 'linimasa'}>` dengan **`<SlotAplikasi />`** berpenjaga sehingga navigator Expo Router tidak kehilangan state, sekaligus mencegah `ArsipScreen`/`LinimasaScreen` ter-mount dan mengirim request latar (`0` GET `/modul`, `/kartu`, `/konten/mapel` di `/arsip`).

---

## 5. Penemuan Masalah Baru Selama Eksekusi & Investigasi E2E

Tiga temuan nyata tertangkap langsung oleh rangkaian pengujian berulang Chrome/Node selama Task 049 dan diperbaiki tuntas:
1. **`ruteTerjangkauV2` tanpa default array (`TypeError: pintuArahSaya is not iterable`):** Menambahkan nilai bawaan `pintuArahSaya = []` di `lib/navigasiV2.ts`.
2. **`Teks.tsx` kehilangan `accessibilityRole="header"` pada varian `judulKecil`:** Diperbaiki dengan memancarkan `<H1 aria-level={1}>`, `<H2 aria-level={2}>`, serta `<Text accessibilityRole={judul ? 'header' : undefined} aria-level={judul && web ? 3 : undefined}>` sehingga hierarki H1→H2→H3 valid sekaligus memenuhi `fondasi-desain-v2.test.js:183`.
3. **Mount transient `<Slot />` pada pengalihan `/arsip`:** Chrome network trace mengungkap bahwa menyembunyikan `<Slot />` hanya di `AppShellV2` tetap sempat me-mount `ArsipScreen` selama transisi `router.replace` (dan bila `<Redirect>` diletakkan di luar `<Slot>`, navigator jatuh ke `/akun`). Pemindahan penjaga ke `<Navigator>` + `<SlotAplikasi />` di `app/(app)/_layout.tsx` menghilangkan kebocoran ke **0**.

---

## 6. Perbaikan Core User Journey (`J01–J12`) & Menghilangkan Jalan Buntu

- **`JalurSayaV2` & `lib/jalurSayaV2.ts`:** Kartu `prodi_impian` kini interaktif (menekan kartu membuka langsung `/akun`) dan `petunjukTarget` diperjelas menjadi `'Format Tahun-Bulan-Tanggal, mis. 2027-06-30'`. Siswa non-kuliah (Persona A SMK) tetap tidak melihat paksaan prodi.
- **`LangkahSayaV2` & `lib/langkahSayaV2.ts`:** Ditambahkan fallback `kosongTombolTujuan` (`'Buka Jalur Saya'` → `/jalur-tujuan`) dan pesan `'Simpan langkah atau atur tujuanmu saat kamu siap.'` agar siswa SMP/kelas 10–11 saat `ALAT_BELAJAR=0` tidak menemui jalan buntu.
- **Efisiensi hook (`hooks/useTahapanLinimasa.ts`, `hooks/useMapel.ts`, `hooks/useArahSaya.ts`):** Pemanggilan `useTahapanLinimasa(aktif && kelas12)` dan `useMapel(aktif && untukSmp)` dikunci agar hanya berjalan untuk jenjang yang tepat.

---

## 7. Perbaikan Aksesibilitas & Navigasi Keyboard (WCAG 2.2 AA & Regresi 048)

Rincian penuh di [05-accessibility-navigation.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/05-accessibility-navigation.md):
- **Web Skip Link + Fokus Utama:** `<A href="#konten-utama">` (`"Lewati ke konten utama"`) tampil saat `Tab` di posisi `(16, 16)`, memindahkan fokus lewat `Enter` ke `<Main id="konten-utama" tabIndex={-1}>` (`Tab` berikutnya masuk ke kontrol utama); pindah rute pasca-mount di Web mereset gulir ke `0` dan memfokuskan `#konten-utama`.
- **Semantik Landmark & Heading:** `<Nav accessibilityLabel="Navigasi utama">` + `peran="link"` `aria-current="page"` di `TabBarV2` & `SidebarV2`; `<Main>` hadir di `AppShellV2`, `app/(auth)/_layout.tsx`, `app/+not-found.tsx`, dan `KebijakanV2.tsx`; seluruh ikon dekoratif memakai `aria-hidden` Web (`svgsNoAriaHidden: 0`); `PlaceholderMemuat` memancarkan `aria-busy`.
- **`DialogV2` & seluruh 7 pemanggil modal (`DaftarV2`, `ArahSayaV2`, `AkunPrivasiV2`, `JalurSayaV2`, `LangkahSayaV2`, `JelajahV2`, `ProfilEksplorasiV2`):** Duplikasi inner `role="dialog"` dihapus (`dialogCount: 1`, `nestedDialogs: 0`), `label` eksplisit wajib diteruskan, `Tab`/`Shift+Tab` terperangkap aman di dalam dialog, `Escape` menutup instan (`animationType="none"` Web) serta memulihkan fokus ke tombol pemicu (`"Baca lengkap"`), ditambah `overscrollBehavior: 'contain'` dan tombol `Tutup` bilah atas di `ModalKebijakanV2`.

---

## 8. Perbaikan Responsif (5 Viewport Terang/Gelap + VK `360×480`)

Rincian lengkap di [06-responsive-navigation.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/06-responsive-navigation.md):
- **`KerangkaV2.tsx` (`360×480` VK):** Saat `!kartuDesktop && tinggi > 0 && tinggi < 580`, blok `{aksi}` mengalir di dalam `<ScrollView>`, menurunkan overlap tombol `Masuk` terhadap input kata sandi dari **`6 px` → `0 px`** (`pwBottom: 322`, `btnTop: 457`).
- **`HeaderLayar.tsx` & Layar Utama:** Latar transparan (`warna.transparan`) ketika `tanpaTepi=true`; `JalurSayaV2` dan `LangkahSayaV2` merender `<HeaderLayar tanpaTepi />` sehingga `<h1>` konsisten di Desktop/Mobile tanpa kotak warna.
- **Perlindungan Tablet, Scroll & Safe Area:** `SidebarV2` menerapkan `useSafeAreaInsets()`, `app/+html.tsx` menambah `viewport-fit=cover`, `PengantarV2.tsx` dan `app/+not-found.tsx` memakai `<ScrollView>` vertikal, `AppShellV2.tsx` menambahkan `KeyboardAvoidingView`, dan `HapusAkunV2.tsx` menjaga jarak bawah (`paddingBottom: ruang.r5`) di atas `TabBarV2`.

---

## 9. Penyelarasan Copy, Batas Kata <= 40 & Dokumen Draf

- Mengganti istilah *"HP ini"* → **`"perangkat ini"`** di `lib/alurMasukV2.ts` & [draf-teks-alur-masuk-v2.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/draf-teks-alur-masuk-v2.md); menghapus pengulangan *"Boleh pilih lebih dari satu."* pada `TEKS_ARAH.ringkasan`.
- Memperjelas `penjelasUnduh` (`'Salinan teks (JSON) data akunmu; foto tidak ikut.'`) & `BAGIKAN_TIDAK_TERSEDIA` (`'Buka lewat browser untuk mengunduh.'`) dalam batas `<= 40` kata (39/40), disinkronkan ke [draf-teks-akun-privasi-v2.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/draf-teks-akun-privasi-v2.md).
- Memperbarui [draf-teks-navigasi-v2.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/draf-teks-navigasi-v2.md), [draf-teks-jalur-saya-v2.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/draf-teks-jalur-saya-v2.md), [draf-teks-jejak-waktu-v2.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/draf-teks-jejak-waktu-v2.md), dan [peta-navigasi-v2.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/peta-navigasi-v2.md).

---

## 10. Bukti Visual Sebelum vs Sesudah (`evidence/screenshots/`)

| Skenario | Sebelum 049 | Sesudah 049 (Terverifikasi) |
|---|---|---|
| `360×480` VK `/masuk` | [before-01-masuk-vk-360x480.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/before-01-masuk-vk-360x480.png) (`6 px` overlap) | [after-01-masuk-vk-360x480.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-01-masuk-vk-360x480.png) (`0 px` overlap, copy *"perangkat ini"*) |
| `360×800` Terang `/arah-saya` | [before-02-arah-saya-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/before-02-arah-saya-360-light.png) (3 tab + `Profil Saya`) | [after-02-arah-saya-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-02-arah-saya-360-light.png) (4 pilar + tombol `Akun` header) |
| `390×844` Terang `/langkah-saya` | [before-03-langkah-saya-390-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/before-03-langkah-saya-390-light.png) (menyorot `Jejak Waktu`) | [after-03-langkah-saya-390-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-03-langkah-saya-390-light.png) (menyorot `Langkah Saya` tepat) |
| `1280×800` Terang `/langkah-saya` | [before-04-langkah-saya-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/before-04-langkah-saya-1280-light.png) (tanpa `<h1>`) | [after-04-langkah-saya-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-04-langkah-saya-1280-light.png) (`<h1>Langkah Saya</h1>` + paritas sidebar) |
| `1280×800` Gelap `/jalur-tujuan` | [before-05-jalur-saya-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/before-05-jalur-saya-1280-dark.png) (tanpa `<h1>`) | [after-05-jalur-saya-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-05-jalur-saya-1280-dark.png) (`<h1>Jalur Saya</h1>` + latar transparan) |
| `768×1024` Gelap `/arah-saya` | [before-06-arah-saya-768-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/before-06-arah-saya-768-dark.png) (3 item rail utama) | [after-06-arah-saya-768-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-06-arah-saya-768-dark.png) (4 item rail + safe area) |
| `/linimasa` langsung `1280×800` | [before-07-linimasa-v1-leak-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/before-07-linimasa-v1-leak-1280-light.png) (bocor UI v1) | [after-07-linimasa-redirect-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-07-linimasa-redirect-1280-light.png) (dialihkan mulus ke `/arah-saya`) |
| `360×800` Terang `/hapus-akun` | *(belum ditangkap)* | [after-08-hapus-akun-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-08-hapus-akun-360-light.png) (tombol utuh, 0 tab aktif) |

---

## 11. Ringkasan Hasil Uji & Regresi

Rincian penuh tersedia di [08-regression-results.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/08-regression-results.md):
- `npx tsc --noEmit`: **Lulus (`exit 0`)**.
- **18 rangkaian tes terfokus (`server/tests/navigasi-049.test.js` + 17 suite v2/039/040/041/042/045/046/048/gerbang-rilis/sandi-baru):** **`246/246` lulus** (`74` sub-rangkaian, `0` gagal).
- `tests/fondasi-desain-v2.test.js`: **`29/30` lulus** (1 gagal pra-ada pada `app/+not-found.tsx` sejak Task 046).
- `audit-siap-tester.js --tanpa-db`: `0/28` gagal kontras komponen, `18/18` kontras layar v1 di shell gelap lulus, `semuaAlatDialihkanSaatMati: true`.
- Chrome Headless E2E nyata (`verify_049_chrome.py`): `VERIFY_049_OK`, **0 overflow** di 14 rute & 8 viewport, **0** error halaman, **0** HTTP 5xx, **0** request API `/modul`/`/kartu`/`/konten/mapel` di `/arsip`, regresi Task 048 utuh (`logout_scrubs_ok`, `ephemeral_session_ok`, `theme_arrow_key_ok`, `langkah_saya_space_persist`, `parent_consent_readonly`), serta **0 akun tersisa** di `lanjut_dev` (`REMAINING: []`).

---

## 12. Kepatuhan Kebijakan, Keamanan, Kontrak API & Skema DB

- `lib/kebijakan-privasi.json`: **`0` perubahan** (`git diff --stat` kosong).
- Seluruh saklar sensitif & bertanda tunda tetap sesuai penetapan PO (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `SMTP=false`, `GOOGLE=false`).
- Tidak ada migrasi basis data maupun perubahan kontrak payload API backend; isolasi jalur v1 saat `NAVIGASI_V2=0` terjaga penuh.

---

## 13. Daftar Berkas yang Diubah & Ditambah

- **Konfigurasi Navigasi & Responsif:** [lib/navigasiV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/navigasiV2.ts), [lib/responsifV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/responsifV2.ts)
- **Layout, Shell, & Komponen Navigasi/Aksesibilitas:** [app/(app)/_layout.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/(app)/_layout.tsx), [app/(auth)/_layout.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/(auth)/_layout.tsx), [app/+not-found.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/+not-found.tsx), [app/+html.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/+html.tsx), [components/screens/v2/AppShellV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/AppShellV2.tsx), [components/screens/v2/TabBarV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/TabBarV2.tsx), [components/screens/v2/SidebarV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/SidebarV2.tsx), [components/screens/v2/DialogV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/DialogV2.tsx), [components/screens/v2/KerangkaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/KerangkaV2.tsx), [components/v2/Teks.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/v2/Teks.tsx), [components/v2/HeaderLayar.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/v2/HeaderLayar.tsx), [components/v2/IkonV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/v2/IkonV2.tsx), [components/v2/PlaceholderMemuat.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/v2/PlaceholderMemuat.tsx)
- **Layar, Hook, & Salinan Teks v2:** [components/screens/v2/PengantarV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/PengantarV2.tsx), [components/screens/v2/DaftarV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/DaftarV2.tsx), [components/screens/v2/ArahSayaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/ArahSayaV2.tsx), [components/screens/v2/LangkahSayaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/LangkahSayaV2.tsx), [components/screens/v2/JalurSayaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/JalurSayaV2.tsx), [components/screens/v2/AkunPrivasiV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/AkunPrivasiV2.tsx), [components/screens/v2/HapusAkunV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/HapusAkunV2.tsx), [components/screens/v2/KebijakanV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/KebijakanV2.tsx), [components/screens/v2/JelajahV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/JelajahV2.tsx), [components/screens/v2/ProfilEksplorasiV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/ProfilEksplorasiV2.tsx), [hooks/useArahSaya.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useArahSaya.ts), [hooks/useTahapanLinimasa.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useTahapanLinimasa.ts), [hooks/useMapel.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useMapel.ts), [lib/alurMasukV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/alurMasukV2.ts), [lib/akunPrivasiV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/akunPrivasiV2.ts), [lib/jalurSayaV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/jalurSayaV2.ts), [lib/langkahSayaV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/langkahSayaV2.ts)
- **Tes & Dokumentasi:** [server/tests/navigasi-049.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/navigasi-049.test.js), pembaruan 7 berkas tes v2 terkait, sinkronisasi `docs/peta-navigasi-v2.md` & 5 `docs/draf-teks-*-v2.md`, serta seluruh folder [docs/navigation-049/](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/README.md).

---

## 14. Batasan & Hal yang Tidak Diubah

Tidak ada pengaktivan fitur draf (`jalur_minat`, `DISCOVER`, `PORTOFOLIO`, `ALAT_BELAJAR`, `AI`), tidak ada perubahan database/API, tidak ada penghapusan rute v1, serta tidak ada persetujuan teks rilis sepihak (`docs/persetujuan-teks-rilis.json` tetap kosong untuk PO).

---

## 15. Rekomendasi Keputusan untuk Product Owner (PO) & Tim

1. **Peninjauan Nama Menu *"Jejak Waktu"*:** Secara UI, `Jejak Waktu` menampilkan jadwal seleksi mendatang; pertimbangkan persetujuan menggantinya menjadi *"Jadwal"* atau *"Jadwal Saya"* agar selaras dengan ekspektasi siswa.
2. **Task 050 (Kurikulum Non-Kuliah & Jalur Minat):** Mengaktifkan dan menyusun konten jalur *Bekerja* dan *Wirausaha* (termasuk mengaktifkan `jalur_minat` dari `draf` serta checklist non-PTN) agar seluruh siswa mendapat rekomendasi langkah setara tanpa ketergantungan pada seleksi PTN.
3. **Aset Merek Dual-Mode:** Desainer menyediakan varian PNG wordmark LANJUT berkontras baik di kanvas terang tanpa memerlukan badge latar `#78A4CB`.
4. **Penutupan 22 Pemblokir Rilis:** Konsultasi hukum atas 19 isian `[ISI]` kebijakan privasi + persetujuan salinan teks DRAF sebelum flag v2 dinyalakan di profil produksi/beta publik.

---

## 16. Status Akhir Task

Task **`LANJUT_049 — Core User Journey & Navigation`** **selesai**, siap dilanjutkan ke **Task 050** maupun review PO atas rekomendasi di bagian §15.
