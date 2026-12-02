# Perbaikan UX-047-001 — Integritas Kebijakan Privasi & Gerbang Rilis

- **Temuan:** `UX-047-001` (Kritis / P0)
- **Status Akhir:** `DONE` (secara teknis aplikasi tidak lagi memaparkan placeholder mentah dan gerbang rilis tetap aktif memblokir rilis hingga pengesahan hukum/PO selesai)

---

## 1. Masalah yang Ditemukan pada LANJUT_047
1. `lib/kebijakan-privasi.json` masih berstatus `"DRAF — belum berlaku. Wajib direview ahli hukum sebelum dipakai."` serta memuat **19** penanda internal `[ISI: ...]`.
2. `lib/kebijakanPrivasi.ts` sebelumnya langsung mengekspor `data.status` dan `data.isi` mentah ke `/kebijakan-privasi` (`KebijakanPrivasiScreen.tsx` & `KebijakanV2.tsx`) serta `ModalKebijakanV2` (`DaftarV2.tsx`), sehingga pengguna melihat kalimat terputus dengan placeholder internal `[ISI: ...]`.
3. Halaman persetujuan di `DaftarV2.tsx` (langkah `persetujuan`) dan `/terima-kebijakan` (`TerimaKebijakanV2`) belum menampilkan penanda status pra-rilis yang jelas sebelum pengguna membuka naskah lengkap.

---

## 2. Perubahan Teknis yang Diterapkan

### A. `LANJUT - App/lib/kebijakanPrivasi.ts`
- **Model status dokumen eksplisit:**
  - `StatusDokumenKebijakan = 'draf' | 'menunggu_peninjauan' | 'disetujui' | 'berlaku'`
  - `statusDokumenKebijakan()` menilai otomatis keberadaan penanda `[ISI...]` (`adaIsianKosong`) dan teks status sumber; selama masih ada `[ISI...]` atau diawali `DRAF`, status dikunci ke `'draf'`.
- **Penyaringan output pengguna (`saringBarisKebijakan`, `susunRingkasanUntukPengguna`, `susunIsiUntukPengguna`):**
  - Saat `STATUS_DOKUMEN_KEBIJAKAN !== 'berlaku'`:
    - `STATUS_KEBIJAKAN` menampilkan pernyataan transparan pra-rilis (menjelaskan status draf pengembangan, jumlah item hukum yang masih menunggu pengesahan, dan bahwa dokumen belum mengikat secara resmi).
    - `PENANDA_STATUS_SINGKAT_KEBIJAKAN` menyediakan penanda ringkas untuk kartu persetujuan.
    - Penanda internal `[ISI: ...]` dibersihkan dari kalimat/butir; kalimat gantung seperti `"LANJUT dikelola oleh [ISI: ...]."` digugurkan agar tidak menimbulkan tata bahasa rusak, dan bagian terdampak (mis. *Kontak*) menampilkan keterangan netral bahwa rincian resmi sedang menunggu pengesahan ahli hukum.
- **Pelestarian Gerbang Rilis (`server/tools/periksa-gerbang-rilis.js`):**
  - `lib/kebijakan-privasi.json` dibiarkan **100% utuh** identik dengan `HEAD`.
  - Seluruh pemeriksaan `periksa-gerbang-rilis.js` tetap gagal (exit non-zero bila diaktifkan pada build rilis) sampai tim hukum dan PO mengisi seluruh 19 `[ISI: ...]`, memperbarui status JSON, dan mencabut tanda draf.

### B. `LANJUT - App/components/screens/v2/KebijakanV2.tsx` & `DaftarV2.tsx`
- Langkah `persetujuan` di `DaftarV2.tsx` dan tampilan `TerimaKebijakanV2` di `KebijakanV2.tsx` menampilkan `PENANDA_STATUS_SINGKAT_KEBIJAKAN` dalam blok `role="note"` / `Kartu` dengan kontras berbasis token (`warna.aksen`, `0` HEX langsung).
- Baik mode terang (`<IsiKebijakan />` pada `ModalKebijakanV2` / `/kebijakan-privasi` v1) maupun mode gelap (`<IsiKebijakanV2 />` / `/kebijakan-privasi` v2) menerima `STATUS_KEBIJAKAN`, `RINGKASAN_KEBIJAKAN`, dan `ISI_KEBIJAKAN` yang sudah tersaring bersih dari penanda `[ISI: ...]`.

---

## 3. Inventaris Peninjauan Hukum & PO (19 Item Menunggu Pengesahan)

Seluruh item diekstrak secara terprogram oleh `INVENTARIS_PENINJAUAN_KEBIJAKAN` (`lib/kebijakanPrivasi.ts`) dari `lib/kebijakan-privasi.json`:

| ID | Bagian Kebijakan | Keputusan / Data yang Dibutuhkan | Pemilik Keputusan | Status |
|---|---|---|---|---|
| `INV-01` | Tentang kebijakan ini | Nama badan pengelola resmi dan alamatnya | PO / Manajemen | `belum_diisi` |
| `INV-02` | Data yang kami simpan di server | Apakah konfirmasi orang tua/wali di aplikasi diterima sebagai persetujuan sah | Ahli Hukum | `belum_diisi` |
| `INV-03` | Data yang kami simpan di server | Penyedia layanan email pengirim OTP dan negara pemrosesannya | DevOps / Hukum | `belum_diisi` |
| `INV-04` | Data yang kami simpan di server | Masa retensi catatan teknis pada server & penyedia hosting | DevOps / Hukum | `belum_diisi` |
| `INV-05` | Siapa yang bisa melihat datamu | Daftar peran/pihak yang memegang akses ke server & basis data | PO / Teknis | `belum_diisi` |
| `INV-06` | Siapa yang bisa melihat datamu | Nama penyedia infrastruktur hosting/DB dan lokasi server | DevOps / PO | `belum_diisi` |
| `INV-07` | Siapa yang bisa melihat datamu | Konfirmasi apakah kebijakan akses sekolah/guru akan berubah | PO | `belum_diisi` |
| `INV-08` | Fitur AI: siapa penyedianya | Penyedia model AI aktual pada konfigurasi produksi beserta lokasinya | Teknis / PO | `belum_diisi` |
| `INV-09` | Fitur AI: siapa penyedianya | Negara/wilayah pemrosesan & dasar hukum transfer data lintas negara | Ahli Hukum | `belum_diisi` |
| `INV-10` | Pertanyaan pelajaran: modul dan pencarian web | Aturan hak cipta untuk potongan modul guru/penerbit | Ahli Hukum | `belum_diisi` |
| `INV-11` | Pertanyaan pelajaran: modul dan pencarian web | Mesin pencari aktual pada konfigurasi server produksi | Teknis / PO | `belum_diisi` |
| `INV-12` | Apa yang disimpan dari obrolanmu | Konfirmasi status pencatatan di akun OpenRouter produksi & retensi penyedia model | Teknis / PO | `belum_diisi` |
| `INV-13` | Persetujuan orang tua atau wali | Apakah akun dasar (tanpa AI) turut memerlukan persetujuan orang tua/wali | Ahli Hukum | `belum_diisi` |
| `INV-14` | Hak kamu dan orang tua atau walimu | Prosedur penerusan permintaan penghapusan data ke OpenRouter/penyedia model | Ahli Hukum / Teknis | `belum_diisi` |
| `INV-15` | Hak kamu dan orang tua atau walimu | SLA waktu tanggapan permintaan & verifikasi identitas orang tua/wali | Ahli Hukum / PO | `belum_diisi` |
| `INV-16` | Keamanan | Kontrol perlindungan infrastruktur server & mekanisme pencadangan aktual | DevOps / Keamanan | `belum_diisi` |
| `INV-17` | Perubahan kebijakan | Kriteria kapan persetujuan orang tua/wali wajib diminta ulang | Ahli Hukum | `belum_diisi` |
| `INV-18` | Perubahan kebijakan | Mekanisme pemberitahuan perubahan kebijakan kepada pengguna & orang tua/wali | PO / Ahli Hukum | `belum_diisi` |
| `INV-19` | Kontak | Kontak resmi pengelola: nama badan, alamat, email, nomor kontak, dan DPO bila ada | PO / Ahli Hukum | `belum_diisi` |

---

## 4. Verifikasi Awal Langkah Ini
- Pemuatan modul `lib/kebijakanPrivasi.ts` memverifikasi `STATUS_DOKUMEN_KEBIJAKAN === 'draf'`, `INVENTARIS_PENINJAUAN_KEBIJAKAN.length === 19`, serta **0** kemunculan `[ISI` maupun string mentah `"Wajib direview ahli hukum sebelum dipakai."` pada `STATUS_KEBIJAKAN`, `RINGKASAN_KEBIJAKAN`, dan seluruh `ISI_KEBIJAKAN`.
- Pengujian regresi penuh (`039`, `041`, `alur-masuk-v2`, `kebijakan-privasi`, `periksa-gerbang-rilis`, `perbaikan-kritis-048`, dan E2E Chrome) dijadwalkan & dilaporkan bersama pada `05-regression-results.md`.
