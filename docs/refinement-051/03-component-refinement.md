# Tahap 2 — Spesifikasi Penyempurnaan Komponen (`docs/refinement-051/03-component-refinement.md`)

> Daftar perbaikan terstruktur untuk primitif `components/v2/*`, `DialogV2`, dan komponen shell.

---

## 1. `Sentuh` (`components/v2/Sentuh.tsx`) & `aksesibilitasKeyboardV2.ts`
- **Aktivasi `Enter` untuk `peran="link"` di Web (P0):** Pastikan menekan `Enter` saat fokus pada kontrol `peran="link"` memicu `onPress` dengan `preventDefault()` & `stopPropagation()`.
- **Dukungan `tab` (`ArrowLeft`/`ArrowRight`/`Home`/`End`):** Aktifkan navigasi panah dan `Home`/`End` untuk `peran="tab"` dan `radiogroup`/`radio`.
- **Memisahkan `sibuk` vs `nonaktif` (P1):** Saat `sibuk === true` (memuat), pertahankan kontrol agar tetap fokus (`disabled={nonaktif}` saja di native, `aria-disabled="true"` + `aria-busy="true"`) sementara handler `onPress` menahan submit ganda.
- **Props ARIA lengkap:** Terima & teruskan `aria-describedby` (`dijelaskanOleh`), `aria-invalid` (`tidakSah`), `aria-controls` (`kontrole`), `tabIndex` (untuk roving `tabIndex`), serta dukungan `:focus-visible` di Web tanpa memicu ring biru saat klik pointer atau terpotong `overflow: 'hidden'`.

## 2. `Tombol` (`components/v2/Tombol.tsx`)
- Menambah `varian="destruktif"` memakai token `bahaya`, `bahayaTekan`, dan `teksPadaBahaya`.
- Menambah dukungan prop `terbuka` (`aria-expanded`), `kontrole` (`aria-controls`), dan `petunjuk` agar tombol lipatan (`Riwayat`, `Buka materi`, `Baca lengkap`) dan tombol berulang di daftar dapat diakses penuh.
- Menyembunyikan `<ActivityIndicator>` memuat dari screen reader (`aria-hidden`) & menonaktifkan rotasi CSS bila `useKurangiGerak()` aktif.
- Menambahkan `flexShrink: 1` pada teks dan `maxWidth: '100%'` pada tombol non-penuh agar tidak meluber pada `Zoom 200%`.

## 3. `Isian`, `Centang`, `Pilihan`, `BarisDaftar`, & `Kartu`
- **`Isian.tsx` (P1):**
  - Mengganti visual label `<Teks varian="judulKecil">` menjadi `<Teks varian="label">` (bebas polusi heading `<h3>`).
  - Memakai `useId()` untuk `nativeID` label, `petunjuk`, dan `<PesanStatus>` galat, mengaitkan `aria-labelledby`, `aria-describedby`, `aria-required`, serta `aria-invalid`.
  - Menambahkan tombol tampil/sembunyikan kata sandi (`>= 44×44`, ikon Phosphor `lihat`/`sembunyi`, `aria-pressed`) pada `jenis === 'sandi' | 'sandiBaru'`.
  - Menambah prop `wajib?: boolean` & `opsional?: boolean`; menyetel `spellCheck={false}` + `autoCapitalize="none"` pada `kode`.
  - Menjaga `borderWidth` tetap agar fokus tidak menggeser teks 1px dan tidak menutupi batas merah saat `galat` aktif.
- **`Centang.tsx` & `Pilihan.tsx`:**
  - Menggabungkan `keterangan` ke aksesibilitas kontrol (tidak dibungkam `aria-label`), menghubungkan `aria-describedby` ke teks galat, mengatur ukuran ikon centang (`16px` di dalam kotak `24×24`), memperbaiki tampilan `nonaktif && dicentang`, serta menerapkan roving `tabIndex` di `Pilihan mode="satu"` dan `role="group"` di `mode="banyak"`.
- **`BarisDaftar.tsx` & `Kartu.tsx`:**
  - Meneruskan `keterangan` ke label aksesibel saat interaktif (`Sentuh`), menjaga batas `minWidth: 0` agar teks panjang aman pada 360px/Zoom 200%, dan memastikan varian `Kartu` tetap berbeda di Mode Gelap.

## 4. `Teks`, `HeaderLayar`, `IkonV2`, `PesanStatus`, `PlaceholderMemuat`, `KeadaanKosong`, `RingkasanSelengkapnya`
- **`Teks.tsx`:** Tambah varian `'label'` & `'badanTebal'`, dukungan `tabularNums`, reset `fontWeight` Web pada `<H1>`/`<H2>`, serta dukungan `nativeID`.
- **`HeaderLayar.tsx`:** Tambah state hover/tekan & radius pada tombol kembali, pertahankan `<h1>` meski sedang `memuat` agar landmark tidak hilang.
- **`PesanStatus.tsx`:** Pancarkan `role="status"` (`aria-live="polite"`) untuk `sukses` dan `role="alert"` untuk `galat`, ditambah dukungan `nativeID`.
- **`IkonV2.tsx`:** Wajibkan `label` yang mengaitkan `aria-label` + `role="img"` saat `dekoratif={false}`; sembunyikan ikon dekoratif (`aria-hidden="true"`).
- **`PlaceholderMemuat.tsx` & decorative views:** Tambahkan `aria-hidden` Web eksplisit (`IndikatorLangkah`, `KeadaanKosong`, `PlaceholderMemuat` balok dekoratif) dan inisialisasi sinkron `useKurangiGerak()`.
- **`RingkasanSelengkapnya.tsx`:** Tambahkan state hover/tekan, `aria-controls`, dan pastikan konten terungkap berada *setelah* kontrol pemicu agar urutan Tab/Screen Reader logis.

## 5. `DialogV2` (`components/screens/v2/DialogV2.tsx`)
- Menuntaskan seluruh 9 kasus pengujian Task 051 §5.4:
  - Stabilkan `useEffect([terbuka])` lewat ref `onTutup` (hilangkan bug pencurian fokus saat mengetik di `FormTujuanV2`, `ModalTambahLangkahV2`, `ModalRisetProdiV2`).
  - Hormati fokus anak (`fokusAwal`) saat modal terbuka; fallback ke `#konten-utama` bila pemicu sudah terlepas dari DOM; hindari race fokus antar-modal beruntun (`ModalPanduanJalurV2` → `FormTujuanV2`).
  - Teruskan `aria-label` (atau `aria-labelledby`/`aria-describedby`) langsung pada `<Modal>` dan sinkronkan saat `label` berubah (`ModalRisetProdiV2`).
  - Terapkan scroll lock Web + `inert`/`aria-hidden` pada sibling background portal, `useSafeAreaInsets()` terpusat pada dialog mobile, dukungan `tutupSaatKlikLatar` di backdrop desktop/tablet, `amanTutup` saat mutasi, anti-double `Escape` + `e.isComposing`, trap yang mencakup `[role="switch"]`/`[role="tab"]` & dialog 0-focusable (`dialogKartu tabIndex={-1}`), serta penjepitan `tinggiDialogDesktop` untuk Zoom 200%.
