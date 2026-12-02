# Indeks Audit & Penguatan Navigasi Inti (`LANJUT_049`)

Folder ini menyimpan bukti audit baseline sebelum suntingan, keputusan arsitektur informasi, verifikasi aksesibilitas/responsif, dan hasil pengujian sesudah perbaikan untuk **Task `LANJUT_049 — Core User Journey & Navigation`** pada `LANJUT - App` (cabang `lanjut-v2-dev`).

## Daftar Dokumen
1. [00-baseline-audit.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/00-baseline-audit.md) — Inventaris penuh 44 berkas rute `app/`, DOM & API baseline Chrome (`baseline-049-metrics.json`), serta 7 screenshot sebelum perbaikan.
2. [01-information-architecture.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/01-information-architecture.md) — Taksonomi 4 pilar perjalanan utama (`Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`) + area pendukung `Akun & Privasi` beserta diagram Mermaid.
3. [02-navigation-consistency.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/02-navigation-consistency.md) — Analisis 5 ketidakkonsistenan §6.1, normalisasi rute terpusat (`normalisasiPathnameV2`), active state, dan hasil verifikasi sesudah implementasi.
4. [03-core-user-journey.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/03-core-user-journey.md) — Simulasi 4 persona sintetis (SMA/SMK/SMP), peta skenario `J01–J12`, dan hasil uji end-to-end Chrome + MySQL nyata.
5. [04-label-microcopy.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/04-label-microcopy.md) — Audit label navigasi, microcopy perangkat vs HP, petunjuk tanggal, empty state anti-dead-end, dan pengawalan batas `<= 40` kata.
6. [05-accessibility-navigation.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/05-accessibility-navigation.md) — Audit & verifikasi WCAG 2.2 AA (Web Skip Link `#konten-utama`, landmark `<Nav>`/`<Main>`, `H1`/`H2`/`H3`, `DialogV2` focus trap/return, `Ikon` `aria-hidden`, dan regresi keyboard 048).
7. [06-responsive-navigation.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/06-responsive-navigation.md) — Evaluasi lintas 5 viewport Terang/Gelap (`360×800`, `390×844`, `768×1024` Tablet Rail, `1280×800`, `1440×900`) serta ketahanan virtual keyboard `360×480` (`overlapPx: 0`).
8. [07-implementation-decisions.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/07-implementation-decisions.md) — Perbandingan 4 opsi pola navigasi mobile, daftar perubahan terencana, dan hal yang tetap menunggu keputusan PO.
9. [08-regression-results.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/08-regression-results.md) — Rekapitulasi keluaran `tsc`, tes terfokus & baru (`246/246`), `audit-siap-tester`, `periksa-gerbang-rilis`, dan hasil Chrome E2E sesudah perbaikan.
10. **[LANJUT_049_REPORT.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/LANJUT_049_REPORT.md)** — Laporan komprehensif akhir (16 bagian wajib).

## Bukti Visual (`evidence/screenshots/`)
- **Baseline Sebelum 049 (7 PNG):** `before-01-masuk-vk-360x480.png` s.d. `before-07-linimasa-v1-leak-1280-light.png`
- **Sesudah 049 (8 PNG):** `after-01-masuk-vk-360x480.png` s.d. `after-08-hapus-akun-360-light.png`
