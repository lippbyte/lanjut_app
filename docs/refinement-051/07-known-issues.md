# Tahap 7 — Masalah Diketahui & Catatan Rilis Jujur (`docs/refinement-051/07-known-issues.md`)

---

## 1. Catatan Pengujian yang Tidak Tercakup di Lingkungan CLI Windows

1. **Screen Reader Seluler Fisik (VoiceOver iOS & TalkBack Android) serta Safe Area/Notch Fisik:**
   - Lingkungan kerja Windows headless CLI tidak menyediakan simulator iOS atau perangkat Android fisik dengan VoiceOver/TalkBack.
   - Verifikasi dilakukan melalui Chrome DevTools CDP (`Accessibility.getFullAXTree`), pengecekan batas sentuh `>= 44 px` terhitung di Chromium, inspeksi AST/statis JSX (`accessibilityRole`, `accessibilityLabel`, `accessibilityHint`, `accessibilityState`, `accessibilityLiveRegion`, `useSafeAreaInsets`), dan simulasi viewport pendek `360×480` + `640×400` (Zoom 200%).

2. **Perilaku Test Suite E2E Otomatis `verify_051_chrome.py`:**
   - **Rate Limit `429` saat sapuan 60 viewport beruntun:** Melewati 60 kombinasi viewport × mode × rute tanpa jendela baru menembakkan >300 request API dalam satu jendela 15 menit server (`batasGlobal`), menghasilkan 19 respons `429` pada akhir sapuan `1440×900` Gelap sebelum server API di-restart untuk skenario `/hapus-akun`. Ini bukan cacat aplikasi pada penggunaan normal siswa.
   - **Urutan Fokus Pasca-Transisi Layar Auth (`AuthGroupLayoutV2`):** Ketika berpindah dari `PengantarV2` ke `/daftar`, `AuthGroupLayoutV2` memfokuskan `<main id="konten-utama">` agar pembaca layar langsung membaca konten utama langkah pendaftaran. Akibatnya penekan `Tab` pertama bergerak maju ke kontrol pertama di dalam `<main>`, sedangkan `Shift+Tab` membuka tautan `"Lewati ke konten utama"` di sudut kiri atas (`16, 16`, `187.4 × 55 px`).

---

## 2. Kondisi Pra-Eksis di Repositori (Bukan Regresi Task 051)

1. **`22` Pemblokir Gerbang Rilis (`periksa-gerbang-rilis.js`):**
   - `19` isian `[ISI]` pada [lib/kebijakan-privasi.json](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/kebijakan-privasi.json) (dokumen privasi sengaja tidak diubah sesuai kontrak tugas) + `3` bundel teks berstatus `DRAF` (*Kebijakan privasi*, *Teks Portofolio*, *Teks unduh data dan hapus akun*).
2. **Pemeriksaan SQL Statis (`periksa-sql.js`):**
   - Melaporkan `3` baris komentar JSDoc pra-eksis pada [server/src/app.js#L63](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/app.js#L63) dan [server/src/modul/butir-bukti/butir-bukti.rute.js#L9-L12](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/butir-bukti/butir-bukti.rute.js#L9-L12).
3. **Asersi Historis di 3 Suite Sprint Lama:**
   - [fondasi-desain-v2.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/fondasi-desain-v2.test.js) (`29/30`) menolak [app/+not-found.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app/+not-found.tsx) yang sejak LANJUT_046 memakai komponen V2 agar layar 404 mendukung Mode Gelap & token v2.
   - [perbaikan-mode-gelap-039.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/perbaikan-mode-gelap-039.test.js) & [rekam-jejak-v2.test.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/tests/rekam-jejak-v2.test.js) memeriksa `git diff server/src === ""`, yang saat ini memang berubah akibat implementasi backend Task 050 (`migrasi 034`, `tujuan`, `butir-pribadi`, `data-pengguna`, `respons.js`) sebelum *commit* kerja dibuat.
4. **Status Saklar Non-MVP Tetap Terkunci:**
   - `ai_aktif = '0'`, `event_sekolah_aktif = '0'`, `DISCOVER = 0`, `PORTOFOLIO = 0`, `ALAT_BELAJAR = 0`, `SMTP = false`, `GOOGLE = false`. Aplikasi **bukan** rilis produksi publik sebelum 22 item gerbang rilis diselesaikan PO & hukum.
