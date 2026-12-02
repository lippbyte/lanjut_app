# Laporan Implementasi & Verifikasi — `TASK 050: Inclusive Pathway Experience`

> **Status:** Selesai diverifikasi penuh di basis data (`034` pada `lanjut_dev` & `lanjut_test`), TypeScript (`tsc --noEmit`), 27 suite aplikasi/regresi v2 (`319/319`), 11 suite integrasi server (`127/127`), serta E2E Chrome headless nyata (`VERIFY_050_CHROME_OK`).
> **Catatan Rilis Jujur (§9):** Task 050 **BUKAN tanda siap rilis publik**. Aplikasi tetap ditahan oleh **22 pemblokir pra-rilis** di `periksa-gerbang-rilis.js` (`19` isian `[ISI]` pada `lib/kebijakan-privasi.json` + `3` bundel teks berstatus DRAF), dan seluruh saklar non-MVP tetap terkunci (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `SMTP=false`, `GOOGLE=false`).

---

## 1. Ringkasan Transformasi Pengalaman Tiga Jalur

Sebelum Task 050, tiga jalur utama PO di `jalur-minat.json` masih berstatus `draf`, `DaftarV2` memaksa langkah `prodi_impian` sebelum selesai mendaftar, siswa Kelas 12 non-kuliah dihadapkan langsung ke checklist/jadwal PTN (`TKA`/`SNBP`/`SNBT`), dan `butir_pribadi` belum mendukung langkah jalur, langkah kustom, tautan ke `tujuan_id`, catatan, maupun status tunda.

Sesudah Task 050 ([08-implementation-summary.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/08-implementation-summary.md)):
1. **Kesetaraan 3 Jalur PO & Anti-Bias:** Ketiga jalur (`melanjutkan` **Melanjutkan Pendidikan**, `bekerja` **Bekerja**, `wirausaha` **Wirausaha**) resmi berstatus `disetujui` dengan deskripsi netral 1 kalimat; seluruh panduan ([lib/panduanJalurV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/panduanJalurV2.ts)) bebas bias PTN/kuliah, bebas stereotip `SMK`/`SMA`, dan bebas asumsi modal/usaha keluarga.
2. **Onboarding Inklusif & Siswa `Belum tahu`:** `DaftarV2` ([lib/alurMasukV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/alurMasukV2.ts)) tidak lagi memaksa langkah `prodi_impian` (`periksaLangkah('siap')` lolos dengan `prodi: null`). Siswa yang memilih `Belum tahu` di `GerbangArahV2` disambut hangat di `ArahSayaV2` dengan langkah berikutnya ke eksplorasi 3 jalur (tanpa tekanan SNBP/SNBT/TKA).
3. **Jalur Saya Multi-Jalur, Fokus, & Pengarsipan (`JalurSayaV2`):**
   - Kartu jalur besar non-bersarang (kotak centang `Dipilih` + tombol `Panduan` terpisah menuju `ModalPanduanJalurV2` berbasis `DialogV2` tunggal).
   - Kartu `Prodi pilihan` (`Prodi opsional · Ubah di Akun & Privasi`) hanya tampil kondisional via `tampilProdiImpianV2` saat `Melanjutkan Pendidikan` aktif atau siswa sudah mengisi `prodi_impian` — tersembunyi untuk siswa `Bekerja` / `Wirausaha` murni.
   - Dukungan tujuan ganda lintas jalur, tanda `Fokus` (`PATCH /tujuan/:id/prioritas`), pembaruan versi yang memigrasikan `butir_pribadi.tujuan_id` secara atomik, penandaan `Selesai`, pengarsipan `Hentikan`, pengaktifan ulang `Lanjutkan lagi`, serta pengaman duplikasi `409 TUJUAN_SUDAH_ADA`.
4. **Langkah Saya Berkonteks Jalur/Tujuan (`LangkahSayaV2`) & PTN Adil:**
   - Filter chip `Semua`, jalur aktif, dan tujuan aktif (`?jalurId=` & `?tujuanId=`).
   - Modal `ModalTambahLangkahV2` (`Saran jalur` & `Tulis sendiri` dengan catatan opsional & penautan jalur/tujuan), tunda (`PUT /butir-pribadi/:id/tunda`), aktifkan lagi (`DELETE .../tunda`), serta lipatan `Ditunda (N)`.
   - Siswa Kelas 12 non-PTN (`Bekerja`/`Wirausaha`) melihat `Persiapan seleksi PTN (opsional)` dalam keadaan terlipat (`tampilanBagianSeleksiPtnV2: 'lipatan_opsional'`), bukan dipaksa sebagai checklist utama.
5. **Jejak Waktu Inklusif (`JejakWaktuV2`):** Target waktu dari tujuan aktif (`Tujuan.target_pada`) tampil sebagai `Target tujuan`, disertai bagian lipat `Perkembangan terbaru (N)` dan keadaan kosong Kelas 12 non-PTN yang netral.

---

## 2. Hasil Verifikasi Pasca-Suntingan Terakhir

Rincian penuh di [06-testing-report.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/06-testing-report.md):
- `npx tsc --noEmit`: **Lulus (`exit 0`)**.
- **27 suite aplikasi & regresi v2 (`NODE_ENV=test DB_NAME=lanjut_test`):** **`319 / 319` tes lulus** (`77` sub-suite, `0` gagal).
- **11 suite integrasi backend (`NODE_ENV=test DB_NAME=lanjut_test`):** **`127 / 127` tes lulus** (`0` gagal).
- **Audit Siap Tester & Token (`audit-siap-tester.js`):** `0/28` gagal kontras komponen, `18/18` kontras rute v1 dalam shell gelap, `batasKataGagal: []` (`32` keadaan), `0` ungu terlarang, `0/17` rute Alat belajar terjangkau saat saklar mati, `jalurMinat: { total: 3, disetujui: 3, draf: 0 }`.
- **Google Chrome Headless E2E nyata (`VERIFY_050_CHROME_OK`):** **0** horizontal overflow di 6 viewport (`360×480` VK overlap `0 px`, `360×800`, `390×844`, `768×1024`, `1280×800` Terang/Gelap, `1440×900`), **0** error halaman/konsol, **0** HTTP 5xx, serta **0** akun sintetis tersisa di `lanjut_dev` (`REMAINING: []`).

---

## 3. Bukti Visual Terverifikasi (`docs/pathways-050/evidence/screenshots/`)

| Skenario & Viewport | Tangkapan Layar | Hal Terverifikasi |
|---|---|---|
| Persona A (`Belum tahu`, `360×800` Terang) | [01-arah-belum-tahu-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/01-arah-belum-tahu-360-light.png) | `Kenali 3 jalur setelah lulus`, 0 bias PTN, 4 pilar navigasi + `Akun` |
| Persona B (`Panduan Bekerja`, `1280×800` Terang) | [02-panduan-bekerja-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/02-panduan-bekerja-1280-light.png) | `DialogV2` tunggal, panduan netral & contoh langkah awal |
| Persona B (`Jalur Saya + Fokus`, `1280×800` Terang) | [03-jalur-bekerja-fokus-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/03-jalur-bekerja-fokus-1280-light.png) | 3 jalur setara, lencana `Fokus`, tanpa kartu `Prodi` paksa |
| Persona B (`Langkah Saya`, `390×844` Terang) | [04-langkah-bekerja-390-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/04-langkah-bekerja-390-light.png) | Filter tujuan aktif, `Persiapan seleksi PTN (opsional)` terlipat |
| Persona B (`Jalur Saya`, `1280×800` Gelap) | [05-jalur-saya-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/05-jalur-saya-1280-dark.png) | Mode Gelap terbaca penuh, ringkasan `0/1 langkah` pada tujuan |
| Persona C (`Jejak Waktu Wirausaha`, `768×1024` Tablet) | [06-jejak-waktu-wirausaha-768-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/06-jejak-waktu-wirausaha-768-light.png) | `Target tujuan` dari `target_pada` + `Perkembangan terbaru (2)` |
| Persona D (`Multi-jalur + Arsip`, `1440×900` Terang) | [07-multi-jalur-arsip-1440-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/07-multi-jalur-arsip-1440-light.png) | `Prodi pilihan` opsional kondisional & `Selesai & dihentikan (1)` |

---

## 4. Status Kepatuhan & Pemblokir

- `lib/kebijakan-privasi.json`: **`0` perubahan**; seluruh batas Task 048/049 tetap utuh (`0` HEX langsung, target `>= 44 pt`, `DialogV2`, navigasi keyboard, batas kata `<= 40` / `<= 60`).
- **Issue diketahui:** tercatat jelas di [07-known-issues.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/07-known-issues.md) (termasuk asersi git-dirty sprint lama saat branch kerja masih aktif).
- **Siap Review PO:** seluruh kode, migrasi `034`, tes, bukti visual Chrome, dan laporan selesai untuk **`TASK 050 — Inclusive Pathway Experience`**.
