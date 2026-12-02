# Fase 4 — Audit Desain Visual (`05-visual-design-audit.md`)

> **Lingkup:** Evaluasi tipografi, warna & kontras, tata letak & spasi, komponen UI bersama, serta kepribadian visual LANJUT v2 pada mode Terang (`#FFFFFF`) dan Gelap (`#0C1B33`), merujuk bukti kode serta 25 tangkapan layar Chrome aktual.

---

## 1. Typography

- **Kelebihan:** Token `tipografi` (`theme/v2/token.ts:29-37`) konsisten memakai `Poppins` (heading/tombol) dan `Source Sans 3` (badan 15–17 pt), dengan rasio `lineHeight` sehat (~1,3–1,53) dan tanpa mematikan font scaling (`allowFontScaling`).
- **Temuan Kritis & Sedang:**
  1. **Hirarki heading terputus di Web:** `Teks.tsx:34-37` memetakan `h1` dan `h2` sama-sama ke `role="heading"` **tanpa `aria-level`**, dan tidak merender heading pada `judulKecil`. Akibatnya, di `Arah Saya` (`audit-047-metrics.json:297-318`) `"Halo, ..."` (`28px`) dan sub-judul `"Arahku"`/`"Langkah berikutnya"` (`20px`) terdeteksi dengan peran identik; sementara di Desktop `/langkah-saya` (`14-personaA-langkah-1280-light.png`) dan `/jalur-tujuan` (`15-personaA-jalur-1280-light.png`), **`<h1>` utama tidak ada sama sekali**!
  2. **Pemuatan font `Source Sans 3` & fallback Web:** `app/_layout.tsx:33-38` hanya memuat font badan saat `ALUR_MASUK_V2=1`, padahal `+not-found.tsx` dan `KebijakanV2` juga memakainya; `AppShellV2.tsx:61-64` memanggil `useFonts` tanpa memeriksa status `loaded`; dan `theme/v2/token.ts:16-21` tidak menyertakan fallback CSS `sans-serif`.
  3. **Ketidakseragaman minor:** `SidebarV2`, `TabBarV2`, dan `PilihModeTampilanV2` harus menimpa `fontFamily: keluargaHuruf.badanTebal` secara manual karena tidak ada peran `badanTebal` di `Teks`; belum ada `tabular-nums` pada angka/kode OTP.

---

## 2. Color & Contrast

- **Kelebihan:** 28 pasangan depan/latar di `theme/v2/warna.ts` terukur lulus AA di Light & Dark mode (`kontras.ts`), status & pilihan aktif tidak pernah mengandalkan warna saja (selalu dipadukan ikon/teks/border), dan Dark Mode Midnight Navy (`#0C1B33` / `#16294A`) terasa tenang di mata (`10-personaA-arah-768-dark.png`, `16-personaA-akun-1280-dark.png`).
- **Temuan Visual Nyata (`Verified` lewat tangkapan layar & kode):**
  1. **Logo `Lanjut.` di `badgeLogo` Mode Terang bermasalah (`08`, `11`, `13`):**
     - Di berkas PNG `lanjut-wordmark.png`, huruf **`L`** berwarna biru redup sedangkan `anjut.` berwarna putih. Pada mode gelap (`16-personaA-akun-1280-dark.png`), logo tampil tanpa `badgeLogo` sehingga `Lanjut.` terbaca bersih; namun pada mode terang di atas latar `badgeLogo: #78A4CB` (`AppShellV2`, `SidebarV2`), **kontras putih di `#78A4CB` hanya `2,63:1`** dan huruf **`L` nyaris menyatu hilang ke dalam latar biru**! ![Kontras badge logo pada Light Mode](evidence/screenshots/11-personaA-arah-1280-light.png)
  2. **Kotak Putih `#FFFFFF` `HeaderLayar` di Dalam Kartu Abu-Biru `#F4F7FB` (`01`, `03`, `07`):**
     - Pada `MasukV2` (`01-pengantar-1280-light.png`, `03-masuk-1280-light.png`) dan `DaftarV2` (`07-modal-kebijakan-1280-light.png`), kartu terpusat `KerangkaV2` memakai `warna.permukaan` (`#F4F7FB`), sedangkan `<HeaderLayar tanpaTepi />` memaksa `backgroundColor: warna.halaman` (`#FFFFFF`). Hasilnya tampak sebagai **blok persegi putih menyolok di dalam kartu membulat berwarna kebiruan**! ![Blok header putih di dalam kartu KerangkaV2](evidence/screenshots/03-masuk-1280-light.png)
  3. **Tabrakan Token Semantik (`theme/v2/warna.ts`):**
     - `aksen === fokus` (`#3B5F80` / `#95BDD7`) membuat cincin fokus pada tombol primer atau kartu `Pilihan` terpilih berbaur dengan warna elemennya sendiri, dan di `Isian.tsx:89-90` fokus menimpa garis tepi merah galat (`warna.galat`).
     - Di mode gelap, `brand === permukaan` (`#16294A`), sehingga kartu varian `brand` tidak berbeda dari kartu biasa; dan pada `DialogV2.tsx:80-81`, backdrop gelap (`#0C1B33` `opacity: 0.72` di atas `#0C1B33`) kurang memisahkan dialog dari halaman di belakangnya (`25-modal-kebijakan-open-1280-light.png`).
  4. **Meta Theme Color & Potongan v1:** `app/+html.tsx:22` mengunci `<meta name="theme-color" content="#456A8C" />` (biru v1, terbaca di `audit-047-metrics.json:430` meski Dark Mode aktif); `<TombolGoogle />` dan `<PembukaKelinci />` belum diadaptasi ke mode gelap; `KeadaanGalat` (`aksen` di atas `galatLatar`) & hint `Isian` (`nonaktifTeks` di atas `halaman`) belum tercakup dalam matriks pengujian kontras `PASANGAN`.

---

## 3. Layout, Spacing, & Kepribadian Visual

- **Kelebihan:** Penggunaan ruang kosong cukup lega, tidak terasa seperti *admin dashboard* yang dingin berkat lingkaran maskot `#B4E1EB` (terlihat konsisten di light & dark mode, mis. `04`, `10`, `13`, `15`), kartu membulat `16 pt`, dan nada pesan ramah.
- **Kelemahan:**
  - `SidebarV2.tsx:257,259` memakai `ruang.r1 / 2` (`4 px`) yang menyimpang dari kelipatan 8 token `ruang`; `AppShellV2.tsx:243` menduplikasi `paddingHorizontal` terhadap komponen anak yang sudah memiliki padding.
  - Inkonsistensi orientasi visual antar menu desktop: `Arah Saya`, `Jejak Waktu`, `Akun & Privasi` memulai konten dengan judul `28 pt` tebal, sementara `Langkah Saya` (`14`) dan `Jalur Saya` (`15`) langsung dimulai dari kalimat deskripsi abu-abu `17 pt` — membuat dua layar inti tampak seolah kehilangan kepala halaman.

---

## 4. Evaluasi Komponen UI (`components/v2/` & `components/screens/v2/`)

| Komponen | Kekuatan | Masalah Ditemukan (`Verified` / Kode) |
|---|---|---|
| **Button (`Tombol.tsx`)** | Spinner + label tetap tampil; `sibuk` blok double-submit; target sentuh `>= 44 pt`. | Mengunci `peran="button"` pada aksi navigasi (`Masuk`, `Daftar`, `+not-found`), sehingga tidak menjadi `<a>` di Web. |
| **Input (`Isian.tsx`)** | `minHeight: 44`, `autoComplete` baik pada email/sandi, tidak memblokir paste (`pastePrevented: false`). | Tanpa tombol **tampilkan/sembunyikan kata sandi**; label `<Teks>` tidak pakai `htmlFor`; `petunjuk` (`accessibilityHint`) terbuang di RNW; fokus menimpa tepi galat; `autoFocus` aktif juga di Mobile. |
| **Checkbox & Radio (`Centang.tsx`, `Pilihan.tsx`)** | Label + kontrol dalam satu target klik tanpa *dead zone*; status non-warna jelas. | **Tombol `Space` mati di Web** (`PressResponder.js`); `role="radio"` mengirim `aria-selected` + `aria-checked` bersamaan. |
| **Dialog (`DialogV2.tsx`, `ModalKebijakanV2`)** | Kartu terpusat di desktop, mendukung `Escape`. | **Ghost modal semitransparan muncul menimpa layar usai `Simpan`** (`19-personaB-jalur-1280-light.png`); duplikasi nested `role="dialog"` tanpa `aria-label`; tanpa `overscroll-behavior: contain`; header pojok terpotong di border radius & tidak ada tombol `Tutup` di atas modal panjang (`25-modal-kebijakan-open-1280-light.png`). ![Ghost modal di atas banner sukses](evidence/screenshots/19-personaB-jalur-1280-light.png) ![Sudut header terpotong di ModalKebijakanV2](evidence/screenshots/25-modal-kebijakan-open-1280-light.png) |
| **Card & Badge (`Kartu.tsx`)** | Radius & hairline rapi; elevasi tenang. | Di mode gelap `Kartu variant="brand"` sama warnanya dengan `biasa` (`#16294A`). |
| **Toast / Status (`PesanStatus.tsx`)** | Selalu memadukan ikon + warna + teks. | Varian sukses dipasang kondisional dengan role `text`/`null` sehingga rawan tak terbaca *screen reader* saat muncul dinamis. |
| **Tooltip** | — | Tidak digunakan pada UI v2 (dan tidak terdeteksi jargon yang membutuhkannya selain `"JSON"`). |
| **Navigation (`SidebarV2`, `TabBarV2`)** | Sidebar collapsible rapi, indikator non-warna jelas (`aria-current="page"`). | `TabBarV2` pakai `role="tablist"` alih-alih link navigasi `<nav>`; `SidebarV2` mengirim `aria-selected` ke `role="link"`. |
| **Empty & Loading State (`KeadaanKosong`, `PlaceholderMemuat`)** | Nada jujur, lingkaran maskot ramah, skeleton blok rapi. | `PlaceholderMemuat` kurang `aria-busy={true}` di Web; ikon dekoratif kosong belum ber-`aria-hidden="true"`. |
