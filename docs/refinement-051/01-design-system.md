# Tahap 1 — Evaluasi & Penyempurnaan Sistem Desain Visual (`docs/refinement-051/01-design-system.md`)

> Evaluasi atas [theme/v2/warna.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/theme/v2/warna.ts), [theme/v2/token.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/theme/v2/token.ts), [theme/v2/kontras.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/theme/v2/kontras.ts), dan [TemaV2Provider.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/TemaV2Provider.tsx).

---

## 1. Color System (Light Mode & Dark Mode)

### Kondisi Sebelum Refinement
- **Identitas biru & netral Terang** (`halaman: #FFFFFF`, `permukaan: #F4F7FB`, `permukaanLembut: #E4F3F7`, `brand: #B4E1EB`, `aksen: #3B5F80`) sudah solid dan lolos seluruh 28 pasangan di `kontras-token.js`.
- **Cacat Mode Gelap (`warnaGelap`):**
  1. `brand` (`#16294A`) dan `permukaan` (`#16294A`) bernilai sama (`1.00:1`), sementara `permukaanLembut` (`#172B4D`) nyaris tak berbeda (`1.02:1`). Efek hover/pressed pada kartu/tombol sekunder serta pembedaan kartu `lembut` / `brand` menjadi tak terlihat di Mode Gelap.
  2. `garisHalus` (`#D9E1EC` terang, `#2B4268` gelap) terpakai pada elemen kontrol interaktif (accordion & pil), padahal kontrasnya `< 2:1` (harus `garisKontrol >= 3:1`).
  3. Tidak ada token semantik khusus tombol destruktif (`bahaya`, `bahayaTekan`, `bahayaLatar`, `teksPadaBahaya`), *warning*, dan *informational* yang terpusat.

### Keputusan Penyempurnaan Token Warna
Mempertahankan arsitektur terpusat `theme/v2/warna.ts` (0 HEX di komponen):
- **Mode Gelap:**
  - `permukaan`: `#16294A` (kartu dasar).
  - `permukaanLembut`: `#1E3761` (elevasi lembut, item terpilih, & hover di atas kartu `#16294A`).
  - `brand`: `#1A3158` (kartu sorotan merek; berbeda dari `#16294A` tanpa merusak kehangatan Midnight Navy).
  - `garisHalus`: `#324B75` (pemisah dekoratif yang tetap terbaca di atas `#0C1B33`/`#16294A`).
- **Mode Terang:**
  - `garisHalus`: `#CBD6E6` (pemisah lebih jelas dari `#F4F7FB` / `#FFFFFF`).
- **Token Semantik Destruktif, Info, & Peringatan (kedua mode):**
  - Mode Terang: `bahaya: '#A33A3A'`, `bahayaTekan: '#822828'`, `bahayaLatar: '#FBEDED'`, `teksPadaBahaya: '#FFFFFF'`, `peringatan: '#7A5410'`, `peringatanLatar: '#FAF3E1'`, `info: '#2F5273'`, `infoLatar: '#E4F3F7'`.
  - Mode Gelap: `bahaya: '#F28B82'`, `bahayaTekan: '#F6A69F'`, `bahayaLatar: '#3B1D24'`, `teksPadaBahaya: '#0C1B33'`, `peringatan: '#F2C94C'`, `peringatanLatar: '#332A12'`, `info: '#95BDD7'`, `infoLatar: '#1E3761'`.
- **Verifikasi Wajib:** Seluruh pasangan baru dimasukkan ke `PASANGAN` di `theme/v2/warna.ts` dan diverifikasi `>= 4.5:1` (teks) & `>= 3:1` (kontrol) oleh `server/tools/kontras-token.js` dan `audit-siap-tester.js`.

---

## 2. Typography (`Poppins` + `Source Sans 3`)

- **Mempertahankan** `Poppins_600SemiBold`/`500Medium` untuk heading & tombol, dan `SourceSans3_400Regular`/`600SemiBold` untuk teks isi.
- **Perbaikan:**
  1. Memuat `SourceSans3` di `app/_layout.tsx` whenever *any* flag v2 aktif (termasuk `NAVIGASI_V2` / `MODE_GELAP` / `JALUR_TUJUAN` / `KELOLA_DATA_AKUN`, bukan hanya `ALUR_MASUK_V2`), sehingga `/kebijakan-privasi` & `+not-found` tidak fallback huruf sistem.
  2. Menambah varian **`label`** (gaya identik `judulKecil` `17/24` Poppins SemiBold, **tanpa** `role="heading"`) untuk label form/sub-judul non-heading sehingga hierarki heading halaman tetap bersih (`h1 -> h2 -> h3`).
  3. Menambah varian **`badanTebal`** (`SourceSans3_600SemiBold`, `17/26`) serta dukungan gaya `tabularNums` (`fontVariant: ['tabular-nums']`) untuk hitungan hari/progress (`N/M langkah`).
  4. Di Web (`Teks.tsx`), mereset `fontWeight` elemen `<H1>`/`<H2>` agar browser tidak menebalkan paksa (*faux-bold*) di atas Poppins SemiBold/Medium (`@expo/html-elements` `Headings.tsx` bawaan menyetel `'bold'`).

---

## 3. Spacing, Radius, Elevation & Iconography

- Menambah `r05: 4` ke `ruang` (`4/8dp` ritme konsisten untuk jarak rapat chip/ikon) dan `kolomGandaMin: 96` pada `ukuran` alih-alih mendompleng `lingkaranIkon`.
- Menstandarkan padding layar mobile/desktop, menyamakan `HeaderLayar tanpaTepi` agar sejajar dengan tepi `16px` kartu, serta membatasi lebar modal desktop tinggi agar tetap masuk viewport `Zoom 200%`.
- **Phosphor Icons (`components/v2/IkonV2.tsx`):**
  - Memastikan ikon dekoratif eksplisit memakai `aria-hidden="true"` di Web (`dekoratif={true}` bawaan) dan ikon bermakna (`dekoratif={false}`) mewajibkan `label` (`title`/`aria-label`/`role="img"`).
  - Menambah ikon mata (`lihat`: `Eye`, `sembunyi`: `EyeSlash`) untuk toggle kata sandi di `Isian` dan `daftarPeriksa`/status sesuai makna.
