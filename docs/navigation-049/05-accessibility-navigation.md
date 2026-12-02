# Tahap E — Accessibility Navigation (`05-accessibility-navigation.md`)

> **Pedoman (§9 & §11):** WCAG 2.2 AA, WAI-ARIA Authoring Practices, dan Google Chrome Modern Web Guidance disesuaikan dengan batasan React Native & React Native Web (`react-native-web` 0.21).  
> **Catatan Regresi Task 048:** Penanganan tombol `Space` pada `radio`/`checkbox`/`switch` (`UX-047-004`), navigasi `Arrow*`/`Home`/`End` dalam `radiogroup`, serta pembersihan `aria-selected` pada `radio`/`link` dari Task 048 wajib tetap lulus.

---

## 1. Audit Kondisi Awal Aksesibilitas Navigasi (Baseline Chrome)

| Kriteria §9 | Status Baseline | Masalah Ditemukan | Rencana Perbaikan Task 049 |
|---|---|---|---|
| **§9.1 Skip Link Web** | **Gagal (`skipLinks: 0`)** | Tidak ada Skip Link di `AppShellV2`; pengguna keyboard harus men-Tab melewati seluruh item sidebar sebelum mencapai isi utama. | Tambahkan tautan `<A href="#konten-utama">` (`"Lewati ke konten utama"`) sebagai kontrol terfokus **pertama** pada Web di `AppShellV2` yang tersembunyi secara visual saat tidak fokus namun muncul jelas (`zIndex`, kontras tinggi `aksen` / `teksPadaAksen`, tinggi >= 44 px) saat menerima fokus, dan memindahkan fokus ke `<Main id="konten-utama" tabIndex={-1}>`. |
| **§9.2 Focus Management** | **Sebagian** | 1) Berpindah halaman lewat sidebar / Back-Forward browser membiarkan fokus di sidebar lama. 2) Membuka/menutup modal `DialogV2` tidak memindahkan fokus awal ke dalam dialog dan tidak mengembalikan fokus ke tombol pemicu saat dialog ditutup. | 1) Pada perpindahan route pasca-mount di `AppShellV2` (Web), reset gulir ke `0` dan pindahkan fokus halus ke `#konten-utama` (`outline: none` pada kontainer `<main>` agar tidak memunculkan kotak fokus bagi klik mouse). 2) Di `DialogV2`, simpan `document.activeElement` sebelum buka, fokuskan dialog/kontrol pertama saat buka, pasang `Tab`/`Shift+Tab` **focus trap** Web selama terbuka, dan pulihkan `.focus()` ke pemicu saat tutup (`Esc` maupun tombol). |
| **§9.3 Modal & Dialog** | **Gagal (`dialogCount: 2`, `nestedDialogs: 1`)** | `ModalKebijakanV2` dan dialog lain merender nested `role="dialog"` (`hasAriaLabel: false`), overlay fade RNW tertinggal (`UX-047-014`), tanpa tombol `Tutup` di header atas `ModalKebijakanV2`, tanpa `overscroll-behavior: contain`, dan konten luar tidak ber-`inert`/bebas fokus saat terbuka. | 1) Hapus duplikasi `role="dialog"` pada inner box (RN `<Modal>` sudah menyediakan wadah modal) dan berikan `accessibilityLabel` bermakna pada dialog. 2) Di Web pakai `animationType="none"` agar overlay tertutup instan tanpa sisa ghost fade. 3) Tambahkan bilah atas dengan tombol `Tutup` di `ModalKebijakanV2` + `overscrollBehavior: 'contain'` + focus trap keyboard. |
| **§9.4 Semantic Navigation** | **Gagal** | 1) `TabBarV2` memakai `role="tablist"` & `role="tab"` untuk navigasi halaman biasa (§9.4 melarang keras pola ini). 2) `ArahSayaV2` memancarkan 3 `<H1 ariaLevel: null>` dan `Teks.tsx` tidak memancarkan `aria-level`. 3) `/langkah-saya` & `/jalur-tujuan` Desktop punya **0 `<h1>`**. 4) `/masuk`, `/daftar`, `/+not-found`, `/kebijakan-privasi` tanpa `<main>`. 5) `5–14` SVG ikon per layar tanpa `aria-hidden="true"`; `PlaceholderMemuat` kehilangan `aria-busy` di Web. | 1) Ubah `TabBarV2` ke `<Nav>` + item `peran="link"` + `aria-current="page"`. 2) Pada `Teks.tsx`, kirim `<H1>` untuk `h1`, `<H2 aria-level={2}>` untuk `h2`, dan periksa urutan heading tiap layar agar tepat **1 `<h1>`** per layar. 3) Tambahkan `<Main>` pada layar auth, 404, dan kebijakan privasi. 4) Bungkus ikon dekoratif di `IkonV2.tsx` dengan `aria-hidden` di Web; tambahkan `aria-busy={true}` pada `PlaceholderMemuat`. |
| **§9.5 Keyboard Navigation** | **Perlu Verifikasi End-to-End** | `:focus-visible` vs klik mouse di Web, `:focus-within`/tumpang tindih fokus error, serta urutan `Tab` / `Shift+Tab` / `Enter` / `Space` / `Escape` lintas seluruh shell, modal, dan form belum terverifikasi otomatis lengkap untuk Task 049. | Gunakan `:focus-visible` (Web `focusVisibleStyle` / CSS `@media`/RNW check) atau pertahankan indikator fokus keyboard kontras >= 3:1; verifikasi keyboard otomatis di Chrome untuk Tab, Shift+Tab, Enter, Space, Arrow, Escape tanpa *keyboard trap*. |

---

## 2. Catatan Batasan Teknis React Native Web vs Web Guidance (§11.2)

- **Link `<a href>` vs `Pressable` `role="link"` dengan `router.replace`:** Pada navigasi tab bawah Mobile (`TabBarV2`), Expo/RNW memanggil `router.replace(href)` agar tombol kembali perangkat keras Android keluar aplikasi secara wajar tanpa menumpuk riwayat ping-pong antartab (keputusan produk teruji). Oleh sebab itu `TabBarV2` dan `SidebarV2` mempertahankan kontrol `<Sentuh peran="link" saatIni={sedang}>` yang memancarkan `role="link"` + `aria-current="page"` yang valid untuk screen reader Web tanpa merusak perilaku `replace` di Web/Native.
- **Modal `Dialog` Portal RNW:** `Modal` pada `react-native-web` membungkus anak di portal dialog (`role="dialog"`). Oleh karena itu kontainer di dalam `DialogV2` tidak lagi memasang `accessibilityRole="dialog"` ganda (memakai `accessibilityLabel={label}` + `accessibilityViewIsModal`).

---

## 3. Hasil Audit Aksesibilitas & Keyboard Terukur Sesudah Implementasi

Diverifikasi langsung di Chromium headless nyata (`verify_049_chrome.py`, bundel `dist-e2e` v2) dan tes AST (`navigasi-049.test.js`):

| Pemeriksaan | Hasil Baseline | Hasil Sesudah Task 049 |
|---|---|---|
| **Web Skip Link (`#konten-utama`)** | `0` skip link | **Lulus:** Elemen fokus pertama saat `Tab` = `<a href="#konten-utama">` ("Lewati ke konten utama", tampil visible di `x=16, y=16, 187×55 px`), tekan `Enter` → `document.activeElement.id === "konten-utama"`, tekan `Tab` lagi → masuk ke kontrol di dalam `#konten-utama`. |
| **Landmark `<Main>` & `<Nav>`** | Auth, 404, Kebijakan tanpa `<main>` | **Lulus (`mainCount >= 1` di semua layar):** Auth layout, `+not-found.tsx`, `KebijakanV2`, serta `AppShellV2` semua memakai `<Main>`; `SidebarV2` & `TabBarV2` memakai `<Nav accessibilityLabel="Navigasi utama">`. |
| **Hierarki Heading `H1` / `H2` / `H3`** | `/langkah-saya` & `/jalur-tujuan` Desktop `0` `<h1>`; `ArahSayaV2` 3× `<h1>` tanpa level | **Lulus:** `Teks.tsx` memancarkan `<H1 aria-level={1}>` (`h1`), `<H2 aria-level={2}>` (`h2`), serta `accessibilityRole="header" aria-level={3}` (`judulKecil`). Desktop `/arah-saya`, `/langkah-saya`, `/jejak-waktu`, `/jalur-tujuan`, `+not-found`, `/masuk` masing-masing punya **`h1Count >= 1`**. |
| **Navigasi Semantik `TabBarV2`** | `tablistCount: 1`, `role="tab"` tanpa `aria-selected` yang benar | **Lulus:** **`tablistCount: 0`, `roleTabCount: 0`** di semua layar & viewport; item aktif memancarkan `role="link"` + `aria-current="page"`. |
| **Modal `DialogV2` (`ModalKebijakanV2` & modal app)** | `dialogCount: 2`, `nestedDialogs: 1`, tanpa trap/return focus | **Lulus:** **`dialogCount: 1`, `nestedDialogs: 0`, `hasAriaLabel: true`** (`"Kebijakan Privasi"`), `Tab` x5 terjaga di dalam dialog (`modal_tab_trap_ok: true`), `Escape` menutup instan (`animationType="none"` Web) dan mengembalikan fokus ke pemicu **`"Baca lengkap"`** (`modal_focus_restored_label`). |
| **Ikon SVG Dekoratif & `aria-busy`** | `5–14` SVG tanpa `aria-hidden` per layar | **Lulus:** **`svgsNoAriaHidden === 0`** di seluruh 14 pengukuran rute & 8 viewport (`IkonV2.tsx` memberi `aria-hidden` Web + `accessibilityElementsHidden`), dan `PlaceholderMemuat.tsx` memberi `aria-busy={true}` Web. |
| **Regresi Keyboard Task 048** | — | **Lulus tetap utuh:** `role="radio"` tanpa `aria-selected`, `ArrowDown`/`ArrowRight` berpindah grup radio, `Space` pada checkbox membalik `aria-checked` tanpa scroll jump & persist setelah reload. |
