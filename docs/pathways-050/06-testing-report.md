# Laporan Pengujian — Task 050 (Inclusive Pathway Experience)

> Seluruh hasil berikut dicatat langsung dari eksekusi aktual sesudah suntingan kode terakhir pada `LANJUT - App`.

---

## 1. Pemeriksaan TypeScript, Audit Desain/Kontras, & Gerbang Rilis

| Pemeriksaan | Perintah | Hasil | Keterangan |
|---|---|---|---|
| TypeScript strict | `npx tsc --noEmit` | **Lulus (`exit 0`)** | `0` galat tipe |
| Audit kontras & salinan | `node server/tools/audit-siap-tester.js` (`DB_NAME=lanjut_dev`) | **Lulus** | `ringkas031bGagal: 0` (`28` pasangan), `ruteV1DalamShellGelap: 18/18`, `batasKataGagal: []` (`32` keadaan), `kataTerlarang: []`, `unguDitemukan: []`, `semuaAlatDialihkanSaatMati: true` (`0/17`), `jalurMinat: { total: 3, disetujui: 3, draf: 0 }` |
| Gerbang rilis | `node server/tools/periksa-gerbang-rilis.js` | **Menahan build (`exit 1`)** | Tetap menahan dengan **22 pemblokir pra-rilis** (`19` isian `[ISI]` kebijakan privasi + `3` bundel teks DRAF); tidak ada persetujuan sepihak |
| Guard SQL repository | `node server/tools/periksa-sql.js` | **0 pelanggaran di modul 050** | `tujuan.repo.js`, `butir-pribadi.repo.js`, `data-pengguna.repo.js` bersih; tersisa `3` positif-palsu komentar bawaan pra-ada di `src/app.js:63` dan `butir-bukti.rute.js:9,12` |

---

## 2. Rangkaian Tes Unit Aplikasi & Regresi V2 (27 Suite)

Dijalankan dengan `NODE_ENV=test DB_NAME=lanjut_test`:
`pathways-050`, `jalur-saya-v2`, `navigasi-049`, `navigasi-v2`, `apk-v2-app`, `alur-masuk-v2`, `jalur-tujuan-app`, `jejak-waktu-langkah-saya-042`, `jejak-waktu-langkah-saya-v2`, `perbaikan-kritis-048`, `alat-belajar-saklar-040`, `persetujuan-orang-tua-041`, `responsif-web-045`, `jalur-tujuan-saklar`, `saklar-bawaan-dan-smp`, `akun-privasi-v2`, `data-akun-app`, `layani-web`, `web-fungsional-046`, `periksa-gerbang-rilis`, `mode-gelap-v2`, `konten-linimasa`, `konten-khusus-smk`, `pengguna`, `pengguna-jenis-sekolah`, `pengguna-kelas`, `kompatibel-apk-lama`.

- **Hasil aktual:** **`319 / 319` tes lulus** (`77` sub-suite, **`0` gagal, `0` dilewati, `0` dibatalkan**).

---

## 3. Rangkaian Tes Integrasi Backend Express + MySQL `lanjut_test` (11 Suite)

Dijalankan dengan `NODE_ENV=test DB_NAME=lanjut_test` (migrasi `034` & benih 3 baris `jalur_minat` terpasang pada `lanjut_dev` dan `lanjut_test`):
`migrasi-langkah-tujuan-050`, `benih-jalur-minat`, `jalur-tujuan`, `jalur-draf-versi`, `butir-pribadi`, `model-data-v2`, `hapus-akun-ekspor`, `portofolio`, `persetujuan-dummy`, `progres-butir-pribadi`, `migrasi-model-data-v2`.

- **Hasil aktual:** **`127 / 127` tes lulus** (**`0` gagal, `0` dilewati, `0` dibatalkan**).

---

## 4. Uji E2E Headless Google Chrome Nyata (`dist/` + Express lokal + MySQL `lanjut_dev`)

Konfigurasi build web: `EXPO_NO_DOTENV=1`, `EXPO_PUBLIC_ALUR_MASUK_V2=1`, `EXPO_PUBLIC_NAVIGASI_V2=1`, `EXPO_PUBLIC_MODE_GELAP=1`, `EXPO_PUBLIC_JALUR_TUJUAN=1`, `EXPO_PUBLIC_KELOLA_DATA_AKUN=1`, `EXPO_PUBLIC_DISCOVER=0`, `EXPO_PUBLIC_PORTOFOLIO=0`, `EXPO_PUBLIC_ALAT_BELAJAR=0`; backend `JALUR_TUJUAN_AKTIF=1 DB_NAME=lanjut_dev`.

| Konfigurasi / Persona | Viewport & Mode | Temuan & Verifikasi | Bukti Tangkapan Layar |
|---|---|---|---|
| `/masuk` Virtual Keyboard | `360×480` Terang | `overflow: 0`, `overlapPx: 0`, `h1Count: 1`, `svgsNoAria: 0` | — |
| **Persona A** (`Kelas 10 SMA`, `Belum tahu`) | `360×800` Terang | Onboarding lolos tanpa paksaan `prodi_impian`, Arah Saya bebas istilah PTN (`SNBP`/`SNBT`/`TKA`) & mengarah ke `Kenali 3 jalur setelah lulus` | [01-arah-belum-tahu-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/01-arah-belum-tahu-360-light.png) |
| **Persona B** (`Kelas 12 SMK`, `Bekerja`) | `1280×800` Terang & Gelap, `390×844` Terang | Skip Link `#konten-utama` + `Tab`/`Enter` aktif; 3 jalur tampil setara; `Prodi opsional` tersembunyi; modal `Panduan jalur: Bekerja` tunggal (`role="dialog" = 1`), tambah langkah awal, tutup via `Escape`; buat tujuan `Fokus`; `Langkah Saya` menciutkan `Persiapan seleksi PTN (opsional)`; tambah langkah kustom + `Tunda` (`Ditunda (1)`) + `Aktifkan lagi`; `0/1 langkah` tampil; Mode Gelap terbaca jelas | [02-panduan-bekerja-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/02-panduan-bekerja-1280-light.png), [03-jalur-bekerja-fokus-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/03-jalur-bekerja-fokus-1280-light.png), [04-langkah-bekerja-390-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/04-langkah-bekerja-390-light.png), [05-jalur-saya-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/05-jalur-saya-1280-dark.png) |
| **Persona C** (`Kelas 12 SMA`, `Wirausaha`) | `768×1024` Tablet Terang | `overflow: 0`; tujuan `"Uji coba jualan kue"` (`target_pada: 2027-06-30`) muncul di `Jejak Waktu` sebagai `Target tujuan` (`211 hari lagi`, `30 Juni 2027`) beserta `Perkembangan terbaru (2)` tanpa paksaan jadwal SNBP/SNBT | [06-jejak-waktu-wirausaha-768-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/06-jejak-waktu-wirausaha-768-light.png) |
| **Persona D** (`Kelas 11 SMA`, multi-jalur `Bekerja` + `Melanjutkan Pendidikan` + tujuan `Wirausaha`) | `1440×900` Desktop Terang | Kartu `Prodi pilihan` (`Prodi opsional · Ubah di Akun & Privasi`) muncul kondisional saat `Melanjutkan Pendidikan` dipilih; pembaruan versi tujuan (`"Rencana usaha kecil"` → `"Rencana usaha digital"`); arsip (`Hentikan` → `Selesai & dihentikan (1)`) dan pengaktifan kembali (`Lanjutkan lagi`) berjalan utuh | [07-multi-jalur-arsip-1440-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/evidence/screenshots/07-multi-jalur-arsip-1440-light.png) |
| Kesehatan Web & Kebersihan DB | Semua sesi Chrome E2E | `consoleErrors: []`, `pageErrors: []`, `http5xx: []`, `DELETE /pengguna/saya` `200` pada seluruh `4` akun E2E, verifikasi SQL pasca-uji `FOUND: []`, `REMAINING: []` | — |

---

## 5. Bug Nyata yang Ditemukan & Diperbaiki Selama Pengujian

1. **`STATUS_PER_KODE` belum memetakan `TUJUAN_SUDAH_ADA` & `LANGKAH_SUDAH_ADA` (`server/src/util/respons.js`):** awalnya memulangkan `500` saat duplikasi tujuan/langkah aktif; diperbaiki ke `409 Conflict` sehingga tes integrasi `jalur-tujuan.test.js` dan `butir-pribadi.test.js` lulus.
2. **Validasi akhir `DaftarV2` (`lib/alurMasukV2.ts:254`):** `periksaLangkah('siap', isian)` sempat tetap mewajibkan `!i.prodi` walau `'prodi'` telah dilepas dari `langkahDaftar`, sehingga Chrome E2E gagal pada langkah `"Siap membuat akun"` (`Ada langkah yang belum diisi.`). Diperbaiki dengan membatasi pemeriksaan wajib hanya pada `langkah === 'prodi'`, lalu ditambah tes regresi di `server/tests/pathways-050.test.js`.
3. **Kartu kondisional `Prodi opsional` (`JalurSayaV2.tsx:535`):** syarat `{tampilProdi && data.prodi_impian ? (` membuat siswa multi-jalur yang baru memilih `Melanjutkan Pendidikan` tanpa mengisi `prodi_impian` tidak melihat kartu sukarela `Prodi pilihan`. Diselaraskan ke `{tampilProdi ? (` sesuai `tampilProdiImpianV2`.
4. **Sinkronisasi aturan `teks` & `prodiKeterangan`:** memisahkan helper dinamis `teksRingkasLangkah` dari objek statis `TEKS_JALUR_SAYA_V2` (`lib/jalurSayaV2.ts`), menjaga `Prodi opsional · Ubah di Akun & Privasi` (`perbaikan-mode-gelap-039.test.js` + `navigasi-049.test.js`), serta mengekstrak `bukaJalurTujuan` (`LangkahSayaV2.tsx`).
