# Tahap 10 — Penilaian Kesiapan Produk & Klasifikasi Rilis (`docs/acceptance-052/09-release-readiness.md`)

> **Keputusan Akhir Klasifikasi Kesiapan Produk:**  
> **Level 2 — Internal Testing Ready (Siap untuk Pengujian Internal Tim / QA / Product Owner / Stakeholder Terbatas).**  
> **Belum mencapai Level 3 (*Controlled User Testing Ready*)** dan **Belum mencapai Level 4 (*Public Release Candidate*)**.

---

## 1. Evaluasi terhadap Empat Tingkatan Rilis (§12)

| Tingkatan | Kriteria Utama | Status LANJUT Saat Ini | Alasan Objektif & Bukti |
|---|---|---|---|
| **Level 1 — Prototype** | Alur belum stabil / masih terdapat cacat fungsional inti | *Terlampaui* | Seluruh alur MVP (`AUTH-01..15`, `CF-01..12`, 4 Persona, `65` ukuran responsif/zoom, integritas DB + migrasi `034`) sudah berjalan utuh & persisten |
| **Level 2 — Internal Testing Ready** | Fitur MVP inti bekerja konsisten, 0 error fatal/konsole/5xx, bug integritas diperbaiki, saklar fitur non-MVP terkunci aman | **TERCAPAI** | Chrome E2E (`0` JS error, `0` HTTP `5xx`, `0` galat konsol tak terduga), bug konkurensi duplikasi `POST /tujuan` sudah diperbaiki & teruji (`[201, 409]`), `1.531/1.531` tes relevan lulus (`0` regresi), data uji terisolasi bersih (`REMAINING: []`) |
| **Level 3 — Controlled User Testing Ready** | Protokol riset siap **DAN** tata kelola hukum/persetujuan peserta di bawah 18 tahun sudah diputuskan & ditandatangani | **BELUM TERPENUHI** (Hanya blokir tata kelola/hukum & kesiapan teks) | Protokol [`08-usability-test-plan.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/08-usability-test-plan.md) sudah tersedia sebagai draf, tetapi **persetujuan PO + tinjauan ahli hukum terhadap keabsahan konfirmasi wali (<18 tahun, `INV-02` & `INV-13`) serta teks hak data akun/kebijakan masih berstatus DRAF (`INV-01..19`, `BLK-20`, `BLK-22`)**. Sesuai §13, uji siswa nyata dilarang sebelum itu selesai. |
| **Level 4 — Public Release Candidate** | Seluruh `22` gerbang rilis lulus (`exit 0`), verifikasi runtime server produksi HTTPS, audit aksesibilitas perangkat fisik iOS/Android, review keamanan penyimpanan token Web (`HttpOnly` atau penandatanganan risiko XSS) | **BELUM TERPENUHI** | `periksa-gerbang-rilis.js` keluar dengan kode `1` (`22` pemblokir), `148` tanda DRAF UI V2 (`REL-01`), risiko `localStorage` token Web (`REL-02`), pengujian screen reader perangkat fisik iOS/Android (`REL-03`), dan verifikasi runtime server produksi (`REL-04`) masih terbuka. |

---

## 2. Daftar Syarat Minimal Naik ke Level 3 (*Controlled User Testing Ready*)

> Diperkirakan tidak memerlukan perubahan arsitektur teknis baru apabila lingkup uji terkendali memakai mode MVP Web / lokal dengan fitur AI/Discover/Portofolio mati (`ai_aktif=0`):

1. **Keputusan Hukum & PO untuk Peserta < 18 Tahun (`INV-02` & `INV-13`):** Pengesahan tertulis dari Ahli Hukum & Product Owner atas naskah lembar persetujuan orang tua/wali dan *assent* siswa sebelum rekrutmen peserta dimulai.
2. **Sign-off Protokol [`08-usability-test-plan.md`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/acceptance-052/08-usability-test-plan.md):** Penetapan moderator, jadwal sekolah mitra (bila melibatkan sekolah), dan SOP penghapusan akun sintetis uji dalam `1×24 jam`.
3. **Verifikasi Ulang Kesegaran Jadwal Seleksi 2027 & Tahapan SNBP (`linimasa.json`):** Tiga tahapan (`sosialisasi`, `pdss`, `daftar-snbp`) masih berstatus `belum_diverifikasi` (`mockup`), sementara periode jadwal Desember 2026 (`Pengisian PDSS` di data dummy) sudah masuk bulan berjalan. Tim konten perlu memutakhirkan/memverifikasi jadwal resmi 2027 atau memberi label yang disetujui sebelum siswa nyata membacanya di *Jejak Waktu*.

---

## 3. Daftar Syarat Minimal Naik ke Level 4 (*Public Release Candidate*)

1. **Menyelesaikan seluruh `22` pemblokir resmi di [`periksa-gerbang-rilis.js`](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tools/periksa-gerbang-rilis.js) (`INV-01..19`, `BLK-20..22`)** hingga `periksa-gerbang-rilis.js` keluar dengan `exit 0`.
2. **Sign-off copy V2 (`REL-01`)** dan pembekuan/commit rapi seluruh perubahan Task 048–052 pada branch rilis, sekaligus memperbarui 8 skrip tes historis yang membandingkan kondisi tree lama/nama folder `LANJUT_App`.
3. **Keputusan & mitigasi keamanan sesi Web (`REL-02`):** Implementasi `HttpOnly; Secure; SameSite` cookie oleh backend + web (atau tinjauan keamanan formal bila ada batasan teknis).
4. **QA Perangkat Nyata & Build Produksi (`REL-03`, `REL-04`):** Uji fisik Android & iOS (*TalkBack*/*VoiceOver*, *safe area*, APK/AAB ber-keystore produksi rilis), plus audit header keamanan & pencadangan server produksi HTTPS aktif.
