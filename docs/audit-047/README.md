# Audit Kualitas Produk & UX — LANJUT_047

> **Target:** `LANJUT - App` (Expo SDK 57 / React Native 0.86 / Expo Router / React Native Web + Express 4 + MySQL 8)  
> **Lingkungan Pengamatan:** Development lokal (`http://localhost:8081` → `http://localhost:4000/api/v1` → MySQL `lanjut_dev`), dengan saklar Web v2 aktif (`EXPO_PUBLIC_ALUR_MASUK_V2=1`, `EXPO_PUBLIC_NAVIGASI_V2=1`, `EXPO_PUBLIC_MODE_GELAP=1`, `EXPO_PUBLIC_JALUR_TUJUAN=1`, `EXPO_PUBLIC_KELOLA_DATA_AKUN=1`) dan fitur terlarang tetap mati (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `MIKROFON_NGOBROL=0`, `SMTP=false`, `GOOGLE=false`).  
> **Mode Pengerjaan:** Audit penuh berbasis bukti (tanpa mengubah source code aplikasi, konfigurasi, skema basis data, maupun saklar fitur).

---

## Metode & Standar Bukti

Audit ini merupakan **expert product/UX/accessibility review berbasis bukti kode sumber, inspeksi Chrome langsung, pengukuran DOM/keyboard/API, serta simulasi 4 persona sintetis** (bukan usability testing dengan partisipan siswa sungguhan).

Label tingkat kepastian di seluruh dokumen mengikuti standar Task 047:
- **Verified:** Sudah diamati langsung, direproduksi di aplikasi/DOM/API/screenshot, atau terbukti eksplisit di kode.
- **Likely:** Didukung bukti kode/arsitektur kuat tetapi belum diamati penuh di lingkungan produksi/native.
- **Hypothesis:** Dugaan UX yang perlu diuji langsung bersama siswa nyata pada tahap uji pengguna nanti.
- **Not Applicable:** Tidak relevan atau sedang dinonaktifkan oleh saklar kebijakan pada konfigurasi saat ini.

Referensi evaluasi: *Apple Human Interface Guidelines*, *Google Chrome Modern Web Guidance*, *WCAG 2.2 AA*, *Vercel Web Interface Guidelines*, serta dokumen keputusan internal `LANJUT - App/docs/`.

---

## Daftar Dokumen Audit (`docs/audit-047/`)

| Berkas | Fase | Ringkasan Cakupan |
|---|---|---|
| [01-product-inventory.md](01-product-inventory.md) | Fase 0 | Inventaris aktual 44 berkas `app/`, rute aktif vs nonaktif vs bocor, status API/saklar, & kesenjangan dokumentasi |
| [02-user-journey-audit.md](02-user-journey-audit.md) | Fase 1 | Simulasi 4 persona siswa (A–D), diagram alur perjalanan, & analisis bias jalur Kuliah vs Bekerja/Wirausaha |
| [03-information-architecture.md](03-information-architecture.md) | Fase 2 | Evaluasi hubungan konsep, konsistensi Sidebar Desktop (5 menu) vs TabBar Mobile (3 tab), & perbandingan IA |
| [04-feature-ux-audit.md](04-feature-ux-audit.md) | Fase 3 | Evaluasi mendalam 10 aspek untuk `Arah Saya`, `Jejak Waktu`, `Langkah Saya`, `Jalur Tujuan`, `Daftar/Masuk`, `Akun & Privasi`, & fitur nonaktif |
| [05-visual-design-audit.md](05-visual-design-audit.md) | Fase 4 | Evaluasi tipografi, warna & kontras, spasi/elevasi, komponen UI, kepribadian visual, & cacat render visual |
| [06-responsive-mobile-audit.md](06-responsive-mobile-audit.md) | Fase 5 | Evaluasi 5 viewport (`360×800`, `390×844`, `768×1024`, `1280×800`, `1440×900`) + simulasi keyboard `360×480` di Light & Dark Mode |
| [07-accessibility-audit.md](07-accessibility-audit.md) | Fase 6 | Pemeriksaan WCAG 2.2 AA & Web Guidelines: hasil uji DOM/keyboard otomatis + telaah manual RN vs RNW |
| [08-content-microcopy-audit.md](08-content-microcopy-audit.md) | Fase 7 | Evaluasi bahasa pelajar SMA/SMK + tabel `Teks sekarang \| Masalah \| Usulan \| Alasan` |
| [09-trust-privacy-audit.md](09-trust-privacy-audit.md) | Fase 8 | Audit pengumpulan data, 19 isian draf kebijakan, kontrol ekspor & hapus akun, `localStorage`/CORS/CSP, IDOR, & arsitektur Parent/Counselor |
| [10-prioritized-findings.md](10-prioritized-findings.md) | Fase 9 | Konsolidasi 26 temuan (`UX-047-001` s.d. `UX-047-026`) terklasifikasi **P0–P3** dengan bukti, dampak, kompleksitas, & dependensi |
| [11-recommended-roadmap.md](11-recommended-roadmap.md) | Fase 10 | Roadmap perbaikan bertahap (**Batch A–D**) & daftar keputusan Product Owner sebelum implementasi |
| `evidence/screenshots/` | Bukti | 25 tangkapan layar Chrome aktual (`01`–`25`) lintas persona, viewport, Light & Dark Mode |
| [../../LANJUT_047_REPORT.md](../../LANJUT_047_REPORT.md) | Ringkasan | Laporan eksekutif lengkap 14 bagian untuk tinjauan Product Owner |
