# Fase 10 — Rekomendasi Roadmap Perbaikan (`11-recommended-roadmap.md`)

> **Prinsip Pengurutan:** Fokus pada perbaikan yang paling berdampak terhadap kemampuan siswa memahami dan memakai produk (**Batch A → B → C**), diikuti pertimbangan arsitektur jangka panjang (**Batch D**) yang membutuhkan persetujuan eksplisit sebelum dieksekusi. **Jangan mengimplementasikan seluruh daftar sekaligus tanpa prioritas Product Owner.**

---

## Batch A — Essential UX & Release Readiness (Wajib Prioritas Pertama)

Tujuan: Menutup *dead-end* fungsional nyata, blokir kepatuhan privasi/keamanan, dan hambatan akses dasar agar aplikasi layak dipakai penguji/siswa secara utuh.

1. **Kembalikan Editor Profil & Perbaiki Keselarasan `Akun & Privasi` (`UX-047-003`, P0):**
   - Tambahkan kembali suntingan `nama_tampilan`, `kelas`, `jenis_sekolah`, `prodi_impian`, dan `gaya_belajar` + tampilan status izin orang tua ke `AkunPrivasiV2.tsx` (selaras dengan rujukan di `JalurSayaV2` dan `lib/kebijakan-privasi.json`).
2. **Selesaikan Kebijakan Privasi DRAF & Header Keamanan Web (`UX-047-001`, `UX-047-002`, P0):**
   - Bersama ahli hukum & pemilik produk, lengkapi seluruh **19 isian `[ISI: ...]`** dan setujui 3 bundel teks di `docs/persetujuan-teks-rilis.json`.
   - Selaraskan gerbang usia 18+ / izin orang tua di `DaftarV2` + `Masuk dengan Google` agar sesuai klaim kebijakan (`UX-047-008`).
   - Pasang security headers (`CSP`, `X-Frame-Options`, `Referrer-Policy`) pada serving Web production (`Nginx`/hosting di depan kontainer `web`).
3. **Perbaiki Kontrol Keyboard `Space` Web & `DialogV2` (`UX-047-004`, `UX-047-014`, P0/P1):**
   - Tambahkan penanganan tombol `Space` pada `Sentuh.tsx` untuk `checkbox`/`radio`/`tab`.
   - Bereskan ghost overlay fade `DialogV2`, hapus nested `role="dialog"`, tambah tombol tutup atas di `ModalKebijakanV2`, serta aktifkan `overscroll-behavior: contain`.
4. **Tangani `SMTP=false` dengan Jujur Sebelum Ujung Form (`UX-047-007`, P1):**
   - Informasikan/nonaktifkan opsi kode email di Langkah 4 `DaftarV2` dan `MasukV2` bila layanan email server sedang mati, serta siapkan jalur penghapusan akun aman bagi pengguna tanpa kata sandi lokal.
5. **Kembalikan Informed Consent Hapus Akun & Sanitasi Ekspor (`UX-047-009`, P1):**
   - Kembalikan `YANG_TIDAK_TERHAPUS` + saran unduh ke `HapusAkunV2.tsx`, bersihkan `lanjut.kebijakan.ditunda.v1` saat akun dihapus, dan saring field internal `nama_tersimpan` / `rujukan_*` dari JSON ekspor.

---

## Batch B — Product Experience, Balance Jalur, & Navigasi (Tinggi Dampak Produk)

Tujuan: Menjembatani kesenjangan janji *"tiga jalur setara"* dan merapikan navigasi Mobile/Desktop agar Persona A, C (`SMK Bekerja`), dan D merasakan manfaat nyata.

1. **Seimbangkan Pengalaman `Bekerja` & `Wirausaha` (`UX-047-005`, `UX-047-022`, P1/P2):**
   - Tinjau & setujui konten 3 kartu **`jalur_minat`** (`Melanjutkan`, `Bekerja`, `Wirausaha`) dari `draf` ke aktif agar fitur `GerbangArahV2` dan `Jalur Saya` hidup.
   - Jangan memaksa pertanyaan `prodi impian` ke anak SMP dan siswa SMK yang tidak menuju kuliah; ubah pesan kosong `Jejak Waktu` 2027 agar tidak memonopoli perspektif SNPMB.
   - Buka dukungan butir pribadi bebas (non-`prodi_id`) di `butir-pribadi.skema.js` & tambah daftar awal persiapan `Bekerja`/`Wirausaha` serta Kelas 10–11.
2. **Selaraskan Navigasi Mobile vs Desktop & Tambah `H1` Desktop (`UX-047-006`, `UX-047-010`, P1):**
   - Ganti label tab Mobile `Profil Saya` → `Akun` / `Akun & Privasi` saat `DISCOVER=0`, evaluasi 4 tab Mobile agar `Langkah Saya` tidak meminjam tab `Jejak Waktu`, dan petakan `/jalur-tujuan` ke `TAB_INDUK_V2`.
   - Tambahkan `<h1>` eksplisit di Desktop untuk `LangkahSayaV2` dan `JalurSayaV2`.
3. **Tutup Kebocoran Mount `/arsip` & Rute `/linimasa`, `/daftar-periksa` (`UX-047-011`, P1):**
   - Cegah mount tersembunyi `{children}` pada `AppShellV2` sebelum redirect `ALAT_BELAJAR=0`; alihkan `/linimasa` → `/arah-saya` & `/daftar-periksa` → `/langkah-saya` saat `NAVIGASI_V2=1`.
4. **Sempurnakan Kegunaan `Jalur Saya` & Microcopy Pelajar (`UX-047-017`, `UX-047-019`, P2):**
   - Tambah aksi batalkan/hapus tujuan di `JalurSayaV2`, pertimbangkan date picker ramah pelajar, dan terapkan tabel pembersihan istilah teknis (`JSON`, `peramban`, `HP ini`, `Daftar Periksamu`, `Data Akun`).

---

## Batch C — Visual Polish, Responsive & Accessibility Hardening

Tujuan: Mengangkat kualitas interaksi, semantik pembaca layar, dan kehalusan tampilan di seluruh ukuran perangkat.

1. **Perbaikan Visual Blok Header & Badge Logo (`UX-047-015`, `UX-047-018`, P2):**
   - Hilangkan blok `#FFFFFF` `HeaderLayar` di dalam kartu `#F4F7FB` `KerangkaV2`, perbaiki kontras `lanjut-wordmark.png` pada `badgeLogo` Mode Terang (`>= 4,5:1`), dan pisahkan token `fokus` vs `aksen` / `galat`.
2. **Pengerasan Form Mobile, Keyboard & Scroll (`UX-047-012`, `UX-047-016`, P1/P2):**
   - Perbaiki tumpang tindih keyboard `360×480` pada `KerangkaV2`, tambah padding bawah `HapusAkunV2`, aktifkan scroll di `+not-found.tsx` & `PengantarV2`, tambahkan tombol *show/hide password* & `htmlFor` di `Isian.tsx`, serta matikan `autoFocus` di mobile.
3. **WCAG 2.2 AA Semantics & Safe Area (`UX-047-013`, `UX-047-021`, `UX-047-023`, `UX-047-024`, P1–P3):**
   - Tambahkan **Skip Link**, ubah `TabBarV2` dari `tablist` ke link navigasi `<nav>`, bersihkan `aria-selected` invalid, tambahkan `aria-level` pada `Teks`, `aria-hidden` pada SVG dekoratif Web, `aria-busy` pada `PlaceholderMemuat`, dukungan `:focus-visible`, `<Link>`/`<a>` semantik di Web, dan `useSafeAreaInsets()` pada `SidebarV2`.
   - Lakukan **uji manual dengan screen reader nyata** (NVDA/Chrome, VoiceOver iOS/macOS, TalkBack Android) setelah perbaikan selesai.

---

## Batch D — Future Considerations (Pertimbangan Jangka Panjang — Memerlukan Task & Persetujuan Terpisah)

> **Catatan Keras:** Tidak boleh dikerjakan sekarang dalam cakupan LANJUT_047.

1. **Parent Companion (Pendamping Orang Tua) — Syarat Arsitektur Wajib:**
   - Akun dan peran `'orang_tua'` terpisah dari akun siswa; pairing berbasis kode opt-in berbatas waktu yang diinisiasi oleh **siswa sendiri**.
   - Pemisahan tegas antara *"persetujuan orang tua untuk memakai aplikasi"* vs *"izin berbagi data pribadi"* — default data bersifat **privat**; siswa memilih granular per kategori (progres checklist/jalur vs refleksi privat); **riwayat obrolan/refleksi sensitif tetap privat**; tombol pencabutan akses instan + log akses transparan bagi siswa (`09-trust-privacy-audit.md` §6).
2. **Counseling Dashboard (Guru BK / Konselor Sekolah) — Syarat Arsitektur Wajib:**
   - Peran terverifikasi `'konselor'` berafiliasi sekolah, hanya mengakses agregat atau item yang diberi `visibilitas = 'konselor'` oleh siswa secara eksplisit, dengan log akses audit yang terbaca di akun siswa dan pencabutan otomatis saat lulus/hapus akun.
3. **Pengembangan Ekosistem Jalur `Bekerja` & `Wirausaha` Mendalam + Aktivasi Terkendali `Jelajah` & `Rekam Jejak`:**
   - Penambahan katalog karier vokasi/SMK, jadwal BKK/UKK/magang/bursa kerja, serta aktivasi `Jelajah` & `Rekam Jejak` setelah konten & gerbang hukum K29/K30 lulus.
4. **Migrasi Sesi Web ke `HttpOnly` Cookie BFF:**
   - Menggantikan `localStorage` bearer token 90 hari di browser demi keamanan jangka panjang setelah kompatibilitas klien v1 selesai dimigrasikan.
