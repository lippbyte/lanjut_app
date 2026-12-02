# Fase 6 — Audit Aksesibilitas (`07-accessibility-audit.md`)

> **Standar Acuan:** WCAG 2.2 AA & Vercel Web Interface Guidelines.  
> **Transparansi Metode:** Hasil di bawah memisahkan tegas antara **pemeriksaan otomatis/terukur di Chrome DOM & kode** vs **tinjauan manual arsitektur React Native vs React Native Web**. Aplikasi **belum dinyatakan patuh penuh WCAG 2.2 AA** hingga seluruh temuan P0/P1 berikut diselesaikan dan diuji langsung dengan *screen reader* nyata (NVDA/VoiceOver/TalkBack).

---

## Ringkasan Pemisahan Pengujian

| Aspek WCAG 2.2 AA | Metode | Hasil Saat Ini | Kepastian |
|---|---|---|---|
| **Kontras warna & teks komponen** | Otomatis (`kontras.ts` + inspeksi visual) | Lulus untuk 28 pasangan v2 dasar; **gagal visual di `badgeLogo` Mode Terang (`2,63:1` putih di `#78A4CB` + huruf `'L'` hilang)** & backdrop gelap `DialogV2`. | **Verified** |
| **Target sentuh ≥ 44 pt / ≥ 24 px** | Otomatis DOM Chrome (5 viewport) | **0 elemen < 44 pt** & **0 jarak < 8 px** pada seluruh layar v2 yang diuji. | **Verified** |
| **Operasi Keyboard (`Space` di Web)** | Otomatis CDP `Input.dispatchKeyEvent` | **GAGAL (`UX-047-004`):** Tombol `Space` tidak mengaktifkan `role="radio"` maupun `role="checkbox"` di `/daftar` (`ariaChecked` tetap `"false"`). | **Verified** |
| **Heading Hierarchy (`h1`–`h6`)** | Otomatis DOM Chrome | **GAGAL (`UX-047-010`):** Semua `H1` & `H2` tanpa `aria-level`; `LangkahSayaV2` Desktop `headings: []` (`0` heading); `JalurSayaV2` Desktop langsung dari `Tujuanmu` (`20px`); `PengantarV2` merender 3 `H1` sekaligus di DOM (`audit-047-metrics.json:220-241`). | **Verified** |
| **Skip Link & Landmark Web** | Otomatis DOM Chrome + Manual | **GAGAL (`UX-047-013`):** `skipLinks: 0`; layar luar `AppShellV2` tanpa `<main>`; `TabBarV2` pakai `role="tablist"` alih-alih nav link. | **Verified** |
| **ARIA Role & State Validity** | Otomatis DOM Chrome + Manual | **GAGAL:** `SidebarV2` memasang `aria-selected` pada `role="link"`; `Pilihan` & `PilihModeTampilanV2` memasang `aria-selected` pada `role="radio"`; `PlaceholderMemuat` kurang `aria-busy={true}`. | **Verified** |
| **Label Form & Input Semantics** | Otomatis DOM + Manual | **SEBAGIAN:** Input punya `aria-label`, tetapi `htmlForLabelsCount = 0` (`<label>` bukan HTML `<label for>`), tanpa `name`, `petunjuk` (`accessibilityHint`) terhapus di RNW Web, dan `Isian` tidak memindahkan fokus ke field galat saat validasi gagal. | **Verified** |
| **Dekorasi SVG & Gambar (`aria-hidden`)** | Otomatis DOM Chrome | **SEBAGIAN (`UX-047-021`):** `imgsMissingAlt: 0`, tetapi **1–13 `<svg>` per halaman** tidak memakai `aria-hidden="true"` karena RNW membuang `accessibilityElementsHidden`. | **Verified** |
| **Dialog Focus Trap & Return Focus** | Otomatis DOM + Kode | **GAGAL sebagian (`UX-047-014`):** `Escape` bekerja, tetapi terjadi nested `role="dialog"` (`dialogCount: 2`), `ariaLabel: null`, tanpa penahanan scroll luar (`overscroll-behavior`), serta transisi tutup `fade` tertinggal secara visual di atas layar (`19-personaB-jalur-1280-light.png`). Pengujian return focus via screen reader belum dijalankan manual penuh. | **Verified** (DOM) / **Hypothesis** (SR) |
| **Reduced Motion (`prefers-reduced-motion`)** | Inspeksi Kode | `useKurangiGerak` sudah baik di komponen v2, **tetapi** `PembukaKelinci` membaca async sekali (animasi sempat jalan bila gambar cepat muat) dan `ActivityIndicator` terus berputar. | **Verified** |
| **Focus Visibility** | Otomatis Chrome `Tab` + Kode | Garis fokus `2px` ada dan kontras jelas (`outline: rgb(59, 95, 128) solid 2px`), **tetapi** menyala juga saat klik mouse (belum `:focus-visible`), `Isian` fokus menimpa garis merah galat, dan kontainer `overflow: hidden` berisiko memotong `outlineOffset: 2`. | **Verified** |
| **Screen Reader Pengumuman Aktual** | Manual Kode (`aria-live`) | `PesanStatus` sukses dipasang kondisional (`role="text"` di-strip ke `null` oleh RNW), berisiko tidak diumumkan oleh NVDA/JAWS/VoiceOver Web. | **Likely** |

---

## Perbedaan Perilaku React Native Native vs React Native Web (`react-native-web` 0.21)

Audit kode `node_modules/react-native-web` membuktikan beberapa divergensi kritis yang membuat kode tampak "patuh" di React Native Android/iOS namun **rusak di Web**:

1. **Keyboard `Space` di `Pressable` (`PressResponder.js:66-72,251`):**
   - Di Native, TalkBack/VoiceOver mengaktifkan komponen ber-`accessibilityRole="radio" | "checkbox" | "tab"` lewat ketuk ganda.
   - Di Web, RNW `PressResponder` hanya memetakan tombol `Space` bila `tagName === 'button'` atau `role === 'button'`. Ketika `Sentuh.tsx` meneruskan `role="radio"`, `role="checkbox"`, atau `role="tab"`, menekan `Space` di keyboard Web **menggulir halaman ke bawah** tanpa memilih opsi!
2. **Prop yang dibuang RNW di DOM (`forwardedProps/index.js` & `propsToAriaRole.js`):**
   - `accessibilityHint`, `accessibilityElementsHidden`, `importantForAccessibility`, dan `accessibilityState` (untuk `busy`) tidak semuanya diterjemahkan ke atribut HTML standar (`aria-describedby`, `aria-hidden`, `aria-busy`), sehingga harus dipancarkan eksplisit untuk platform Web.
   - `accessibilityRole="header"` di `Teks.tsx` tidak otomatis membawa `aria-level`, sedangkan `h1` & `h2` sama-sama menghasilkan `<h1>` atau `role="heading"` tanpa pembeda hirarki.
3. **Navigasi Semantik Web (`<div role="link|button">` vs `<a href>` / `<button>`):**
   - `<Pressable>` memproduksi `<div role="...">`, tidak mendukung klik kanan *"Open in new tab"*, Ctrl/Cmd+click, maupun navigasi fokus standar `<button>` native HTML.
4. **Kepatuhan Terukur untuk Orientasi & Pembesaran (`1.3.4` & `1.4.4`):**
   - `app.config.ts:82` mengunci orientasi `portrait` di native, sedangkan Web dapat di-resize bebas — tetapi layar `+not-found.tsx` dan `PengantarV2` tidak memiliki scroll vertikal bila konten melebihi tinggi viewport (mis. saat zoom 200%).
