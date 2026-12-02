# Tahap 4 — Rencana Penyempurnaan Per Layar MVP (`docs/refinement-051/04-screen-refinement.md`)

> Memetakan perubahan aksesibilitas, hierarki visual, dan interaksi di seluruh layar MVP LANJUT tanpa mengubah aturan produk (§1 & §12).

---

## 1. Shell & Navigasi (`AppShellV2`, `SidebarV2`, `TabBarV2`, `KerangkaV2`)
- **Skip Link & Route Focus:** Berikan cincin fokus terlihat pada `#konten-utama`, batas kontras tinggi pada `skipTampil`, fallback `scrollIntoView`, aktifkan fokus halaman awal saat masuk `/arah-saya`, dan tampilkan Skip Link + `<Main>` pada layout Auth & Kebijakan Privasi. Perbarui `document.title` Web sesuai rute aktif.
- **Native Header Landmark Fix:** Hindari membungkus bilah atas interaktif dengan `<Header>` (`accessibilityRole="header"`) pada iOS/Android; gunakan `<View role="banner">` di Web.
- **Kontrol Border >= 3:1:** Ganti border tombol pil `Akun` di AppBar mobile ke `warna.garisKontrol`; normalisasi path pada `butuhWadahTerangV1` dan tambahkan `aria-controls` + label konsisten pada tombol lipat `SidebarV2`.

## 2. Layar Autentikasi & Pendukung (`PengantarV2`, `MasukV2`, `DaftarV2`, `KecenderunganV2`, `KebijakanV2`, `TerimaKebijakan`, `+not-found`, `App/(app)/_layout.tsx`)
- **`MasukV2`:** Toggle lihat kata sandi di `Isian`; validasi per kolom saat kosong dengan penghapusan galat saat diketik; rantai `Enter` `Nama pengguna` → `Kata sandi`; fokus ke kolom salah pertama; hierarki `<h1>` → `<Teks varian="label">` untuk label form; naikkan ambang scroll `layarPendek` pada step kode.
- **`DaftarV2`:** Toggle lihat kata sandi; hapus galat server `useAuth` saat mengubah input/kembali; fokus judul langkah tiap transisi step; format daftar ringkasan kebijakan dengan hanging indent rapi tanpa mengubah teks JSON.
- **`PengantarV2`:** Tambah tombol `Sebelumnya` + navigasi panah kiri/kanan agar ramah desktop/keyboard; sembunyikan slide tidak aktif (`aria-hidden` + `inert`) dan pastikan hanya 1 `<h1>` aktif di AX-Tree.
- **`TerimaKebijakan` (`PromptKebijakan` & `TerimaKebijakanV2`):** Bungkus modal `PromptKebijakan` memakai `DialogV2` ketika mode V2/Gelap menyala (membuang nested `role="dialog"`, mendukung Mode Gelap & Enter di link); tambahkan `<HeaderLayar tanpaTepi />` (`<h1>`) dan kotak status berkontras pada `KebijakanV2`.
- **Rute pendukung V1 aktif di mode Gelap (`masuk-google`, `BuatSandiBaru`, `IsiKelas`):** Pastikan aman/terbaca di kedua mode tanpa menyentuh mekanisme auth atau persetujuan.

## 3. Layar Inti 4 Pilar & Akun (`ArahSayaV2`, `LangkahSayaV2`, `JejakWaktuV2`, `JalurSayaV2`, `AkunPrivasiV2`, `HapusAkunV2`)
- **`ArahSayaV2`:** Hapus pemotongan `baris={2}` pada sapaan nama; perbaiki `galatJaringan` (`pilihanJalur`, `tujuanQuery`); rapikan pembungkusan chip & `barisBelumTahu` di `Zoom 200%`; samakan ikon akordeon (`'bawah'` / `'panah'`) dan hapus border ganda pada kartu arah.
- **`LangkahSayaV2`:**
  - Tempatkan `<h1>Langkah Saya</h1>` di urutan awal DOM/AX-Tree sebelum kartu & pastikan header tetap terbaca di `360px`/Zoom 200%.
  - Bungkus `barisButir` dengan `flexWrap: 'wrap'` agar judul langkah (terutama di `Ditunda`) tidak terjepit menjadi ~82px di layar `360px`/Zoom 200%.
  - Tambahkan live announcement (`role="status"` / `aria-live="polite"`) dan manajemen fokus deterministik pada `Tunda`, `Aktifkan lagi`, `Hapus`, `Batal`, `Ya, hapus`, serta pergantian step `ModalRisetProdiV2`.
  - Perbaiki filter konteks: tambah ikon centang aktif, `accessibilityLabel` pada semua `radiogroup`, tab semantik `tablist`/`tab` di modal tambah, kartu kosong khusus filter beserta tombol `"Tampilkan semua"`, pindahkan `galatAksiButir` keluar agar galat `BagianDitundaV2` selalu terlihat, auto-reset filter bila ID tujuan hilang, sinkronkan state `ModalTambahLangkahV2` tiap dibuka, letakkan error simpan di dekat tombol kirim, dan beri `(wajib)` + `barisGanda` catatan.
- **`JejakWaktuV2`:** Sertakan `tujuanQuery`, `jalurQuery`, `perjalananQuery` pada `memuat` & `galatJaringan`; ubah `HeaderLayar` menjadi `tanpaTepi` selalu agar margin `16px` mobile konsisten dengan kartu; tambahkan `aria-controls` pada lipatan & `petunjuk={butir.judul}` pada `"Buka Langkah Saya"`; ganti border interaktif kartu ke `garisKontrol` bila bermakna atau pastikan hover jelas.
- **`JalurSayaV2`:**
  - Tambah konfirmasi sebaris sebelum `Selesai` (menggenapkan pola konfirmasi yang tenang di kedua aksi akhir `Selesai` & `Hentikan`), manajemen fokus saat kartu diarsipkan/diaktifkan/dijeda, serta pengumuman `role="status"` persisten.
  - Tambah `petunjuk={tujuan.judul}` pada seluruh aksi kartu tujuan dan `ModalPanduanJalurV2`, `aria-expanded` pada `Riwayat`, `barisGanda` di *Cerita singkat*, `(wajib)` pada judul tujuan, reset galat umum server saat form diedit, dan fokus ke kolom salah pertama.
- **`AkunPrivasiV2`, `PilihModeTampilanV2`, & `HapusAkunV2`:**
  - Rapikan hirarki heading (`<h1>` -> `<h2>` -> `<h3>`), buat pemilih tema `Tampilan` membungkus aman di `360px` & `Zoom 200%` (selaras dengan `PilihModeTampilanV2`), serta umumkan pergantian tema ke screen reader (`role="status"`).
  - Bungkus `DialogUbahProfilV2` dengan `KeyboardAvoidingView` + `keyboardShouldPersistTaps="handled"`, tombol tutup/batal header modal konsisten, fokus ke kolom salah, dan penanda `(wajib)`.
  - Tambahkan error per-kolom dan fokus ke kontrol yang belum terpenuhi pada `HapusAkunV2`, pakai varian `Tombol varian="destruktif"`, dan perkuat `minWidth: 0` + wrap email/username panjang.
