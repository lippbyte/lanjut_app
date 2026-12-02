# Spesifikasi UI/UX & Aksesibilitas (`05-uiux-specification.md`) — Task 050

> **Tahap:** Tahap 3–4 — Spesifikasi Visual, Interaksi & Kepatuhan Responsif.  
> **Rujukan Desain:** Token v2 LANJUT (`Poppins` + `Source Sans 3`, palet biru & Midnight Navy, Phosphor Icons, Light & Dark Mode) diselaraskan dengan **Apple Human Interface Guidelines** (kejelasan, pengungkapan bertahap, kendali pengguna, target sentuh >= 44 pt) dan **Google Chrome Modern Web Guidance** (kontras WCAG 2.2 AA, fokus keyboard terlihat, landmark semantik, bebas CLS & *overflow* mendatar).

---

## 1. Kepatuhan Identitas Visual & Token Desain (`theme/v2/`)

- **Huruf:** `Poppins_600SemiBold` / `Poppins_500Medium` untuk judul/tombol, `SourceSans3_400Regular` / `600SemiBold` untuk badan (`<= 80` karakter lebar baca optimal).
- **Warna:** Seluruh layar & komponen baru wajib memakai `useTemaV2()` (`warna.halaman`, `warna.permukaan`, `warna.permukaanLembut`, `warna.aksen`, `warna.teks`, `warna.teksSekunder`, `warna.garisHalus`, `warna.garisKontrol`, `warna.sukses`/`suksesLatar`, `warna.galat`/`galatLatar`, `warna.latarMaskot`). **`0` HEX/RGB literal** dan **`0` warna ungu**.
- **Pembeda Non-Warna:** Ketiga jalur (`Bekerja`, `Melanjutkan Pendidikan`, `Wirausaha`) dan status (`Dipilih`, `Fokus`, `Aktif`, `Selesai`, `Ditunda`, `Dihentikan`, `Tercapai`) selalu dibedakan lewat **ikon Phosphor** + **label teks eksplisit** + garis fokus/bingkai, bukan lewat warna semata.
- **Ikonografi:** Menggunakan `components/v2/IkonV2.tsx` (bila butuh ikon baru untuk kategori jalur, gunakan ikon Phosphor netral seperti `Briefcase`, `GraduationCap`, `Storefront`, `Star`/`Flag`, `PauseCircle`/`Clock`, `ArrowCounterClockwise` — tidak pernah emoji sebagai ikon).
- **Batas Kata Teks Tetap:** Mempertahankan pengukur kata murni pada tiap modul `lib/*.ts` agar setiap keadaan layar utama v2 tetap ringkas (`<= 40` kata pada layar inti; `<= 60` kata pada onboarding).

---

## 2. Spesifikasi UI per Layar

### 2.1 `DaftarV2` & `KecenderunganV2` (`GerbangArahV2`)
- **DaftarV2:** Langkah `usia -> [orang_tua] -> akun -> email -> persetujuan -> jenjang -> kelas -> [jenis] -> siap` tampil 1 pertanyaan per layar dengan indikator kemajuan yang jujur dan tanpa layar paksaan `prodi_impian`.
- **GerbangArahV2:** Menampilkan daftar 3 kartu jalur (`Bekerja`, `Melanjutkan Pendidikan`, `Wirausaha`) dalam pola checkbox banyak pilihan (`Pilihan mode="banyak"` + opsi eksklusif `Belum tahu`). Urutan kartu konsisten & setara; ketuk kartu memilih tanpa memaksa satu pilihan.

### 2.2 `ArahSayaV2` (`/arah-saya`)
- **Blok Arahku:**
  - Kondisi `ada_jalur`: chip jalur aktif dalam tata letak fleksibel (`>= 44 pt`), plus keterangan status ringkas (mis. jumlah tujuan aktif atau eksplorasi).
  - Kondisi `belum_tahu`: kartu netral tenang dengan tombol `Ubah` / `Jelajahi jalur` (`/jalur-tujuan`).
  - Kondisi `belum_memilih`: kartu panggil `Pilih arahmu` untuk membuka pemilih jalur.
- **Blok Langkah berikutnya:**
  - Menampilkan tepat 1 kartu tindakan konkret yang dipilih otomatis dari data nyata siswa (`butir_pribadi` fokus -> tujuan aktif tanpa langkah -> PTN hanya bila jalur pendidikan PTN aktif -> saran pembuka jalur aktif -> eksplorasi 3 jalur).
  - Menghormati empty state kelinci di lingkaran `warna.latarMaskot` (`#B4E1EB`) pada mode Terang & Gelap.

### 2.3 `JalurSayaV2` (`/jalur-tujuan` & `/jalur-tujuan-tulis`)
1. **Bagian Pilihan & Eksplorasi 3 Jalur:**
   - `GridResponsifV2 maksKolom={3}` menampilkan **`Bekerja`**, **`Melanjutkan Pendidikan`**, dan **`Wirausaha`** dengan ukuran & gaya kartu identik.
   - Setiap kartu punya dua aksi jelas (`>= 44 pt`):
     - Pilih / Jeda jalur (checkbox interaktif dengan label `"Dipilih"`).
     - Tombol teks/sekunder **`Lihat panduan`** yang membuka modal/dialog eksplorasi jalur (`ModalPanduanJalurV2`, memakai `DialogV2`) berisi: tujuan jalur, area eksplorasi nyata, daftar langkah awal yang bisa langsung ditambahkan ke `Langkah Saya` dengan umpan balik sukses seketika, dan tombol `Tulis tujuan di jalur ini`.
2. **Bagian Tujuanmu:**
   - **Prodi impian (`prodi_impian`):** Ditampilkan sebagai kartu lembut opsional di `Tujuanmu` **hanya jika** siswa sudah mengisi `prodi_impian` **atau** sedang mengaktifkan jalur `Melanjutkan Pendidikan` (diberi label jujur *"Prodi (opsional) · Ubah di Akun & Privasi"*). Tidak ditampilkan mengganggu bagi siswa jalur `Bekerja`/`Wirausaha` yang tidak mengisi prodi.
   - **Kartu Tujuan Aktif:** Memuat judul, lencana status `Aktif` + lencana `Fokus` (bila `prioritas: true`), nama jalur + tanggal target + ringkasan hitungan langkah terkait (mis. `"1/3 langkah"`), uraian opsional, serta bar aksi pembungkus rapi (`flexWrap: 'wrap'`, gap `8 px`, seluruh tombol `>= 44 pt`): **`Ubah`**, **`Langkah`**, **`Fokus`**/`Lepas fokus`, **`Selesai`**, **`Hentikan`**, dan **`Lihat perubahan`** (bila `jumlah_versi > 1`).
   - **Kelompok Arsip / Selesai (`Tujuan selesai & dihentikan`):** Lipatan tersembunyi bawaan (menunjukkan hitungan saat ada item), menampilkan tujuan berstatus `tercapai` dan `ditinggalkan`. Untuk `ditinggalkan`, tersedia tombol **`Lanjutkan lagi`** (`aktif`) serta `Lihat perubahan`.
3. **Modal / Layar Tulis Tujuan (`FormTujuanV2`):**
   - Medan: `Tujuan` (wajib <= 200), pil radio `Jalur (opsional)` (`Belum terkait jalur` / 3 jalur setara), `Cerita singkat (opsional)` (<= 2000), `Target waktu (opsional)` (input `YYYY-MM-DD` jelas dengan petunjuk format + opsi kosongkan cepat), dan centang sukarela `Jadikan prioritas fokus` (`prioritas`).
   - Validasi menolak duplikasi identik aktif secara ramah tanpa menghilangkan isian pengguna.

### 2.4 `LangkahSayaV2` (`/langkah-saya`)
1. **Header & Filter Konteks:**
   - `<HeaderLayar tanpaTepi judul="Langkah Saya" ringkasan="Satu per satu, sesuai ritmemu." />` (H1 penuh baik Desktop maupun Mobile).
   - Baris pil saring konteks bila siswa punya >= 1 jalur aktif atau >= 1 tujuan aktif: **`Semua`**, tiap jalur aktif, dan tiap tujuan aktif.
   - Ringkasan progres tenang (`X dari Y selesai` + batang progres tanpa animasi berlebihan).
2. **Daftar Langkah Aktif & Terkelompok:**
   - Langkah pribadi dikelompokkan berdasarkan tujuan terkait atau kategori jalur (`Bekerja`, `Melanjutkan Pendidikan`, `Wirausaha`, `Langkah Pribadi`, `Riset Kampus`, `Pendaftaran`).
   - Tiap item mendukung: kotak centang `>= 44 pt` (`role="checkbox"` + `aria-checked`), tombol **`Tunda`**, dan tombol **`Hapus`** dengan konfirmasi aman inline (`Ya, hapus` / `Batal`), serta tombol aksi cepat **`Tambah langkah`** (`>= 44 pt`) yang membuka `ModalTambahLangkahV2` (Tab `Saran jalur` + Tab `Tulis sendiri`, lengkap dengan pilih Tujuan & Jalur).
   - **Bagian Terlipat `Ditunda (N)`:** Menampilkan langkah yang ditunda dengan tombol **`Aktifkan lagi`** atau `Hapus`.
   - **Sub-Alur Seleksi PTN (SNBP / SNBT / TKA):**
     - Tidak pernah mengunci layar atau menyembunyikan langkah `Bekerja`/`Wirausaha`/`Langkah Pribadi`!
     - Disajikan sebagai kartu lipat/bagian khusus bertajuk **`Daftar persiapan seleksi PTN (opsional)`** bagi kelas 11–12 ketika `Melanjutkan Pendidikan` aktif (atau otomatis terbuka untuk pengguna kelas 12 yang sebelumnya memakai checklist TKA/SNBP/SNBT).
     - Tombol **`Tambah riset prodi`** tampil di bawah/opsi bagian pendidikan, bukan CTA dominan untuk siswa kerja/wirausaha.

### 2.5 `JejakWaktuV2` (`/jejak-waktu`)
- Menampilkan butir `Segera` (`<= 30 hari`), `Berikutnya`, dan lipatan `Sudah lewat` secara terurut:
  - Target waktu pribadi dari `Tujuan.target_pada` (`Aktif`) tampil jelas berlabel jenis **`Target tujuan`** beserta nama jalur & tombol buka `/jalur-tujuan` atau `/langkah-saya`.
  - Jadwal resmi `tahapan_linimasa` (`SNPMB` / `TKA`) tetap terpisah berlabel sumber resmi untuk kelas 12, dan `event_sekolah` untuk SMP saat aktif.
  - Tambah bagian ringkas terlipat/kartu tenang **`Perkembangan terbaru`** (riwayat perjalanan jalur/tujuan dari `GET /tujuan/perjalanan`, maks 5 peristiwa terbaru) agar siswa jalur apa pun melihat perkembangan usahanya tanpa harus membuka modal lain.
  - Empty state jujur & bebas bias PTN ketika siswa fokus `Bekerja` atau `Wirausaha`.

---

## 3. Spesifikasi Responsif, Keyboard & Aksesibilitas Web (`Task 048/049` Invariants)

1. **5 Viewport Target (Light & Dark Mode):** `360×800`, `390×844`, `768×1024`, `1280×800`, `1440×900`, + uji short/virtual keyboard `360×480` pada form & modal dialog. Zero horizontal overflow (`scrollWidth <= clientWidth`), semua chip/pil menggunakan `flexWrap: 'wrap'` agar label tidak terpotong di `360 px`.
2. **Keyboard & Focus Management:**
   - Seluruh `<Sentuh peran="checkbox"|"radio"|"button"|"link">` memakai handler `Space`/`Arrow`/`Enter` dari `LANJUT_048`.
   - Semua dialog (`ModalPanduanJalurV2`, `ModalTambahLangkahV2`, `FormTujuanV2`) memakai `<DialogV2>` ber-focus trap (`Tab`/`Shift+Tab`), `Escape` tutup, dan restore fokus ke pemicu saat ditutup (`LANJUT_049`).
3. **Screen Reader & Landmark:**
   - Skip link `#konten-utama` + 1 `<main>` + `<H1>` per halaman tetap konsisten.
   - Seluruh ikon SVG memakai `aria-hidden` (`dekoratif=true`).
   - Tidak ada timer berdetak atau warna merah/oranye pemicu cemas pada target tanggal.
