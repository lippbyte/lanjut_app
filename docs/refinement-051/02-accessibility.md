# Tahap 3 — Rencana Penyempurnaan Aksesibilitas WCAG 2.2 AA (`docs/refinement-051/02-accessibility.md`)

> Fokus utama Task 051 sesuai §6 (*Keyboard Navigation*, *Screen Reader Semantics*, *Focus Management*, *Reduced Motion*, *Touch Targets*, *Zoom 200% & Text Scaling*).

---

## 1. Keyboard Navigation (§6.1)
1. **Perbaikan kritis `Sentuh peran="link"` (`Enter`):** Di `lib/aksesibilitasKeyboardV2.ts` & `components/v2/Sentuh.tsx`, tangkap `Enter` pada Web ketika `peran === 'link' && !mati && !e.repeat` agar seluruh tab `TabBarV2`, menu `SidebarV2`, tombol `Akun` di header, dan baris `BarisDaftar` aktif persis seperti tautan asli.
2. **`Tab` pada kontrol memuat (`Tombol memuat={true}`):** Mempertahankan tombol tetap fokus dengan `aria-disabled="true"` + `aria-busy="true"` (tanpa HTML `disabled={true}` saat hanya `memuat`) sehingga penekanan `Enter`/`Space` tidak melempar fokus ke `document.body`.
3. **Navigasi Radio & Tab:** Mempertahankan `ArrowUp/Down/Left/Right` + `Home/End` untuk `radio`, menambahkan dukungan panah kiri/kanan/Home/End untuk `peran="tab"`, serta roving `tabIndex` pada `Pilihan` (`mode="satu"`).
4. **Slide `PengantarV2`:** Menambah tombol `"Sebelumnya"` + dukungan tombol panah dan menyembunyikan slide non-aktif via `aria-hidden` + `inert` di Web.
5. **Tautan V1 yang masih terjangkau:** Mengganti `<Text onPress accessibilityRole="link">` pada `TerimaKebijakan.tsx` dan `AuthUI.tsx` dengan kontrol tombol/tautan yang mendukung `Enter`.

---

## 2. Focus Visibility & Focus Management (§6.3)
1. **CSS `:focus-visible` Web terpusat (`app/+html.tsx`):** Menyuntikkan aturan `:focus-visible` kontras tinggi serta menekan garis fokus berulang saat klik pointer (`:focus:not(:focus-visible)`), melengkapi gaya fokus pada `Sentuh` dan `Isian` agar tidak menggeser tata letak (`borderWidth` stabil) dan tidak terpotong oleh `overflow: 'hidden'`.
2. **`scroll-margin` untuk elemen sticky/fixed (`app/+html.tsx` + `TabBarV2`):** Memberi `scroll-margin-top: 72px; scroll-margin-bottom: 84px;` pada elemen terfokus di Web agar tidak tertutup header mobile atau `TabBarV2` saat berpindah dengan `Tab`.
3. **Skip Link (`AppShellV2`, `AuthGroupLayoutV2`, `KebijakanV2`):** Memberikan gaya cincin fokus yang kontras pada `#konten-utama` (mengganti `outlineStyle: 'none'`), memakai outline jelas di luar latar tombol `skipTampil`, dan melakukan `scrollIntoView` fallback bila perlu.
4. **Perpindahan Rute & Step `DaftarV2`:** Memindahkan fokus ke `#konten-utama` saat masuk halaman app atau berpindah rute auth (`/masuk <-> /daftar`), memfokuskan judul langkah pada transisi step `DaftarV2`, dan memperbarui `document.title` Web sesuai rute aktif.
5. **Manajemen Fokus Penghapusan/Pemindahan Item (`LangkahSayaV2`, `JalurSayaV2`):** Memindahkan fokus terprogram ke `Batal` saat konfirmasi hapus dibuka, kembali ke tombol `Hapus` saat dibatalkan, dan ke item tetangga / trigger bagian lipatan (`Ditunda` / `Selesai & dihentikan`) / live status container saat item dipindahkan atau dihapus.
6. **Manajemen Fokus Dialog (`DialogV2`):**
   - Menstabilkan `useEffect` hanya pada `[terbuka]` memakai ref untuk `onTutup` (menghindari pencurian fokus saat mengetik).
   - Tidak memaksa fokus ke tombol header `"Batal"` bila field ber-`fokusAwal` di dalam dialog sudah fokus.
   - Memblokir penutupan saat mutasi kritis berjalan (`amanTutup`), mencegah pemicu ganda `Escape` (`keydown` + `keyup` RNW), menangani `e.isComposing`, menangani dialog 0-focusable via `dialogKartu tabIndex={-1}`, mengisolasi latar Web (`inert` + `aria-hidden="true"`), dan mengembalikan fokus ke pemicu atau fallback `#konten-utama` bila pemicu sudah terlepas dari DOM.

---

## 3. Screen Reader Semantics & Live Regions (§6.2 & §5.5)
1. **Hierarki Heading (`h1 -> h2 -> h3` tanpa lompatan):**
   - `Teks` memisahkan `varian="label"` (bukan heading) untuk label input/pilihan/kartu anak.
   - `HeaderLayar` tetap menjaga `<h1>` saat memuat/selesai; `LangkahSayaV2` merender `<h1>` lebih awal dari daftar isi di pohon DOM; `AkunPrivasiV2`, `HapusAkunV2`, `KebijakanV2`, `TerimaKebijakanV2`, dan `TujuanTulisV2` mematuhi urutan heading ketat `h1 -> h2 -> h3`.
2. **Landmark Semantik:** Menambah `<Main>` pada `GerbangArahV2` & `LayarMemuat`; menghindari `<Header>` (Native `accessibilityRole="header"`) membungkus kontrol interaktif di native; menyembunyikan seluruh elemen dekoratif (`aria-hidden={Platform.OS === 'web' ? true : undefined}`).
3. **Asosiasi Form Lengkap (`Isian`, `Centang`, `Pilihan`):** `useId()` menyambungkan `aria-labelledby`, `aria-describedby` (mencakup teks `petunjuk` + `galat`), `aria-required`, dan `aria-invalid`; menggabungkan `keterangan` ke aksesibilitas kontrol `Centang`/`Pilihan`/`BarisDaftar` agar tidak dibungkam `aria-label`.
4. **Live Status Regions (`PesanStatus` & layar inti):** Mengubah non-galat `PesanStatus` agar memancarkan `role="status"` (`aria-live="polite"`) dan menyediakan live-region persisten yang mengumumkan keberhasilan tambah/ubah/tunda/hapus/filter/ganti tema.
5. **Konteks Aksi & Disclosure:** Menambahkan `aria-expanded` & `aria-controls` pada seluruh tombol lipatan/`Riwayat`/`Buka materi`/`Baca lengkap`, serta `petunjuk` judul item pada seluruh tombol aksi kartu tujuan/langkah/jadwal/panduan.

---

## 4. Reduced Motion, Touch Targets, Zoom 200% (§6.4–§6.6)
- **`prefers-reduced-motion`:** Sinkron pada inisialisasi `useKurangiGerak()` Web via `matchMedia`, aturan CSS global di `app/+html.tsx`, dan penghentian putar CSS `ActivityIndicator` saat memuat.
- **Target Sentuh (`>= 44×44`):** Diperkuat pada toggle kata sandi di `Isian` dan seluruh tombol aksi di kartu/header/modal (`minHeight: 44, minWidth: 44` dengan celah `>= 8px`).
- **Zoom 200% & Teks Panjang:** Menghapus `baris={2}` pemotong sapaan siswa di `ArahSayaV2`, membolehkan pembungkusan `flexWrap: 'wrap'` + `minWidth: 0` di `barisButir`, `segmenWadah` tema, kartu jalur/draf, chip filter, dan membebaskan pembatasan tinggi dialog desktop.
