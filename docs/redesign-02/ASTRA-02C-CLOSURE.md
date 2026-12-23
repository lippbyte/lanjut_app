# LANJUT · ASTRA Visual 02C

**16 Desember 2026 · Kelompok 1 dan 2 · Siap untuk verifikasi Antigravity**

Keenam P1 selesai di implementasi dan lulus pemeriksaan web terarah. Keputusan GO tetap menunggu verifikasi independen. Pengujian pada perangkat native masih **UNVERIFIED**.

Branch `lanjut-ui-01b-arah-saya` · HEAD `3df9966` · perubahan lokal belum di-commit. Pemeriksaan awal memakai [ulasan Antigravity](ANTIGRAVITY-ASTRA-REVIEW.md), [bukti asli](bukti-antigravity/), [penutupan Kelompok 1](KELOMPOK-1-CLOSURE.md) dan [laporan Kelompok 2](KELOMPOK-2-LAPORAN.md). Acuan visual mengikuti EDILAKSO Design Standard, [Living Companion](../redesign-01/MANIFEST-REFERENSI-VISUAL.md) dan [Arah Saya 01D](../redesign-01/fase-1d/LAPORAN.md). Dokumen mandiri LANJUT Design Standard 02 tidak ditemukan.

## Hasil per P1

| ID | Status web | Perubahan dan hasil verifikasi |
|---|---|---|
| ASTRA-01 | Lulus | Pada `/jalur-tujuan-tulis`, AppShell menampilkan Kembali dan menyerahkan judul ke HalamanLangit. Satu H1 dan satu kontrol kembali pada lebar 360, 768, 1024 dan 1280. Tombol kembali mobile dan desktop membuka Jalur Saya. |
| ASTRA-02 | Lulus | Label Poppins Medium menjadi 16/22 dari 20/27. Judul kecil 18/24, seksi 20/28 dan H1 24/30. Diperiksa pada Tulis Tujuan, Tambah Langkah dan kedua editor profil. Fokus input, mengetik, Tab, pemilihan Tulis sendiri dan Escape berfungsi. |
| ASTRA-03 | Lulus | Centang masuk baris Dipilih di bawah judul. Tinggi status sejajar walaupun Melanjutkan Pendidikan dua baris. Area checkbox 100×156 dan 105×156 pada 360 dan 375. Panduan tetap terpisah dengan tinggi 48. Fokus punya ruang 4 px dan sudut membulat. Klik, Space untuk lepas/pilih ulang, Enter untuk Panduan dan Escape lulus. |
| ASTRA-04 | Lulus | Sidebar penuh dan ringkas memakai GayaHurufV1. Ketujuh label memakai Poppins Regular 400 saat nonaktif dan Medium 500 saat aktif. Font termuat menurut DOM dan `document.fonts.check`. Perluas, ciutkan dan Enter menuju Akun & Privasi lulus. Langkah aktif berukuran 78,81 px muat dalam ruang 81 px pada simulasi 130%. |
| ASTRA-05 | Lulus | Satu maskot di kepala halaman. Ilustrasi kartu memakai tablet, kalender atau folder noninteraktif dengan opasitas 0,72 di mode gelap. Tombol riset prodi membuka dialog. CTA Jejak Waktu berpusat di x = 195 pada lebar 390 dan menuju Langkah Saya. |
| ASTRA-06 | Lulus | Area baca prompt menerima fokus pertama di web. Dialog mendukung `preventScroll` khusus saat diminta. Versi dan Draf tampil langsung setelah judul, sebelum pengantar. Lima pembukaan terukur dimulai pada `scrollTop = 0`, termasuk pengulangan 360×640. Tab dan Shift+Tab tetap di dialog. |

**Audit token.** Pemanggil yang diperiksa mencakup Isian, PemilihTanggal, Pilihan, LangkahSayaV2, AppBarV2, AppShellV2 dan KeadaanGalat. Judul bilah dan judul galat Poppins mempertahankan ukuran 20. Label kelompok formulir Jalur, Langkah dan Akun mengikuti peran label. Skala di luar konteks Poppins tetap.

## Bukti sebelum dan sesudah

Kolom sebelum merujuk ke PNG asli Antigravity. Tautan bertanda 02B lokal berasal dari ekspor sebelum perbaikan untuk viewport yang tidak tersedia di arsip. Ukuran dalam piksel CSS. Data uji dapat berbeda pada jumlah jalur aktif, opsi prodi dan isi profil.

| Layar dan viewport | Sebelum | Sesudah |
|---|---|---|
| 01 · Tulis Tujuan 768×1024 | [terang](bukti-antigravity/tulis-tujuan-768-double-header.png) | [terang](bukti-02c/tulis-768-terang.png) · [gelap](bukti-02c/tulis-768-gelap.png) |
| 01 · Tulis Tujuan 1024×768 | [02B lokal](bukti-02c/sebelum-tulis-1024.png) | [terang](bukti-02c/tulis-1024-terang.png) · [gelap](bukti-02c/tulis-1024-gelap.png) |
| 01 · Tulis Tujuan 1280×800 | [terang](bukti-antigravity/tulis-tujuan-1280-double-header.png) · [gelap](bukti-antigravity/tulis-tujuan-1280-gelap-double-header.png) | [terang](bukti-02c/tulis-1280-terang.png) · [gelap](bukti-02c/tulis-1280-gelap.png) |
| 01 · Kembali 360×640 | [02B lokal](bukti-02c/sebelum-tulis-360.png) | [terang](bukti-02c/tulis-360-terang.png) · [gelap](bukti-02c/tulis-360-gelap.png) |
| 02 · Akun 390×844 | [terang](bukti-antigravity/akun-modal-ubah-profil-390.png) | [terang](bukti-02c/akun-modal-390-terang.png) · [gelap](bukti-02c/akun-modal-390-gelap.png) |
| 02 · Profil Saya 390×844 | [terang](bukti-antigravity/profil-saya-modal-ubah-390.png) | [terang](bukti-02c/profil-modal-390-terang.png) · [gelap](bukti-02c/profil-modal-390-gelap.png) |
| 02 · Tulis sendiri 390×844 | [terang](bukti-antigravity/langkah-saya-modal-tulis-sendiri-390.png) | [terang](bukti-02c/langkah-modal-390-terang.png) · [gelap](bukti-02c/langkah-modal-390-gelap.png) |
| 03 · Tiga jalur 360×640 | [terang](bukti-antigravity/jalur-saya-360-3terpilih-overlap.png) · [gelap](bukti-antigravity/jalur-saya-360-gelap.png) | [terang](bukti-02c/jalur-360-terang.png) · [gelap](bukti-02c/jalur-360-gelap.png) |
| 03 · Dua jalur 375×812 | [02B lokal](bukti-02c/sebelum-jalur-375.png) | [terang](bukti-02c/jalur-dua-375-terang.png) · [gelap](bukti-02c/jalur-dua-375-gelap.png) |
| 03 · Tiga jalur 375×812 | [02B lokal](bukti-02c/sebelum-jalur-tiga-375.png) | [terang](bukti-02c/jalur-375-terang.png) · [gelap](bukti-02c/jalur-375-gelap.png) |
| 04 · Sidebar 812×375 | [terang](bukti-antigravity/jalur-saya-landscape-812x375.png) | [terang](bukti-02c/jalur-812-terang.png) · [gelap](bukti-02c/jalur-812-gelap.png) |
| 04 · Sidebar 1280×800 | [terang](bukti-antigravity/akun-1280-terang.png) · [gelap](bukti-antigravity/jalur-saya-1280-gelap.png) | [terang](bukti-02c/akun-1280-terang.png) · [gelap](bukti-02c/jalur-1280-gelap.png) |
| 05 · Langkah Saya 390×844 | [gelap](bukti-antigravity/langkah-saya-390-gelap-dual-maskot.png) | [terang](bukti-02c/langkah-390-terang.png) · [gelap](bukti-02c/langkah-390-gelap.png) |
| 05 · Jejak Waktu 390×844 | [gelap](bukti-antigravity/jejak-waktu-kosong-390-gelap.png) | [terang](bukti-02c/jejak-390-terang.png) · [gelap](bukti-02c/jejak-390-gelap.png) |
| 05 · Jalur kosong 390×844 | [02B lokal](bukti-02c/sebelum-jalur-kosong-390.png) | [terang](bukti-02c/jalur-kosong-390-terang.png) · [gelap](bukti-02c/jalur-kosong-390-gelap.png) |
| 06 · Prompt 360×640 | [terang](bukti-antigravity/prompt-kebijakan-360-autoscroll.png) | [terang](bukti-02c/prompt-360-terang.png) · [gelap](bukti-02c/prompt-360-gelap.png) |
| 06 · Prompt 1280×800 | [gelap](bukti-antigravity/prompt-kebijakan-1280-gelap.png) | [gelap](bukti-02c/prompt-1280-gelap.png) |

### Bukti interaksi dan ukuran

- **Ubin.** Pada tiga pilihan aktif di 360×640 dan 375×812, ketiga ilustrasi berakhir di y = 327 dan ketiga centang mulai di y = 385. Irisan setiap pasangan 0 px². Lihat [fokus Panduan](bukti-02c/panduan-fokus.png), [pilih ulang lewat Space](bukti-02c/jalur-360-keyboard.png) dan [CTA Langkah setelah digulir](bukti-02c/langkah-gulir.png).
- **Huruf 130%.** Simulasi web memperbesar ukuran dan tinggi baris teks DOM. [Jalur 360](bukti-02c/jalur-360-font130.png) beralih ke baris penuh. [Tambah Langkah](bukti-02c/langkah-modal-font130.png), [sidebar ringkas](bukti-02c/rail-130.png), [Tulis Tujuan](bukti-02c/tulis-1024-font130.png) dan [prompt](bukti-02c/prompt-360-font130.png) tetap terbaca. Simulasi ini tidak menguji skala font OS.
- **Fokus kebijakan.** Dua PNG Antigravity berlabel [autoscroll](bukti-antigravity/prompt-kebijakan-360-autoscroll.png) dan [atas](bukti-antigravity/prompt-kebijakan-360-atas.png) memiliki SHA-256 identik dan sama-sama memperlihatkan posisi atas. Gejala awal tidak terproduksi secara konsisten. Perbaikan menangani risiko fokus ke tombol di bawah bacaan. Bukti sesudah menggunakan pengukuran posisi gulir dan pemeriksaan visual.
- **Keyboard.** Pada 360×640, Versi 1 mulai di y = 97 dan catatan Draf di y = 131. Di [812×375 mendatar](bukti-02c/prompt-812-gelap.png), keduanya mulai di y = 123 dan 157. PageDown menggulir bacaan, Home kembali ke atas. Shift+Tab dari bacaan menuju Nanti saja, Tab kembali ke bacaan lalu ke Baca kebijakan privasi lengkap. Enter membuka isi lengkap. Escape dan Nanti saja tidak mengirim persetujuan. Terima menghasilkan satu permintaan simulasi untuk `kebijakan_privasi` versi 1 dan menutup dialog.

## Pengujian

| Pemeriksaan | Hasil |
|---|---|
| TypeScript | `node node_modules/typescript/bin/tsc --noEmit --pretty false` lulus. |
| Node Test | 190 lulus, 0 gagal, 0 dilewati dalam 15 berkas. Termasuk tiga tes baru untuk hierarki label, ubin dan fokus kebijakan serta penyesuaian pengujian elemen dekoratif. |
| Kontras token | `node server/tools/kontras-token.js` meluluskan 45/45 pasangan terang dan 45/45 gelap. Audit warna token tidak menilai seluruh piksel ilustrasi. |
| Expo dan browser | Ekspor web berhasil. Chrome dengan Playwright pada 360×640, 375×812, 390×844, 768×1024, 812×375, 1024×768 dan 1280×800. Pemeriksaan terarah per rute, termasuk gerak dikurangi dan transisi sidebar biasa. Tidak ditemukan luapan horizontal halaman, kontrol terukur di bawah 48×48 atau galat browser pada skenario akhir. |
| Semantik | Satu H1 di Tulis Tujuan. Dua editor profil memiliki judul modal di bawah tingkat H1. Pemeriksaan generik yang mencari H1 di setiap dialog mengecualikan kedua editor setelah inspeksi. |
| Integritas | `git diff --check` lulus. Blok TEKS kebijakan identik dengan HEAD dan sumber kebijakan tetap. SHA-256 BidangV2, GridResponsifV2, JelajahV2 dan JelajahUI sama sebelum dan sesudah 02C. |

Browser memakai akun uji lokal. Respons untuk kondisi kosong, profil dan versi kebijakan disimulasikan bila diperlukan. Playwright mencegat semua permintaan tulis. Data bisnis dan status persetujuan nyata tetap. Pengujian ini tidak mencakup persistensi server atau pengulangan seluruh matriks 220 kombinasi.

<details>
<summary>Perintah tes terarah dari akar aplikasi</summary>

```powershell
node --env-file=server/.env --test --test-concurrency=1 --test-reporter=tap server/tests/jalur-saya-v2.test.js server/tests/jalur-tujuan-app.test.js server/tests/jejak-waktu-langkah-saya-v2.test.js server/tests/redesign-01d.test.js server/tests/redesign-02-kelompok1.test.js server/tests/refinement-051.test.js server/tests/akun-privasi-v2.test.js server/tests/data-akun-app.test.js server/tests/mode-gelap-v2.test.js server/tests/perbaikan-mode-gelap-039.test.js server/tests/perbaikan-kritis-048.test.js server/tests/alat-belajar-saklar-040.test.js server/tests/redesign-02-kelompok2.test.js server/tests/restore-v1-arah-saya.test.js server/tests/navigasi-049.test.js
```

</details>

## Keputusan P2

| ID | Status | Perubahan atau alasan penundaan |
|---|---|---|
| ASTRA-07 | Ditunda | Batas pratinjau tema gelap berada di PilihModeTampilanV2. Komponen tersebut di luar enam P1. Perlu memeriksa semua kombinasi pilihan dan tema. |
| ASTRA-08 | Selesai | [Prodi pilihan kosong](bukti-02c/urutan-360.png) mengikuti tujuan aktif. Urutan prodi berisi nama dan keadaan tanpa tujuan aktif dipertahankan. |
| ASTRA-09 | Ditunda | Penyamaan istilah Daftar Periksa dan Langkah Saya memerlukan keputusan salinan PO sesuai K47. Teks dan pengalihan rute dibiarkan. |
| ASTRA-10 | Sebagian | Label grup Jalur dan Langkah tidak lagi menjadi H3. Judul kartu kosong memakai H2. Disclosure kontak menunjuk ke bagian yang terbuka melalui `aria-controls`. Satu pesan sukses jalur tersisa di DOM. Urutan heading ProfilEksplorasiV2 ditunda karena komponennya di luar perubahan langsung. Pengumuman pembaca layar fisik masih perlu diuji. |
| ASTRA-11 | Sebagian | [Sekolah di Akun](bukti-02c/akun-gelap.png) diredupkan ke 0,55, [dua Kembali](bukti-antigravity/terima-kebijakan-1280-terang.png) menjadi [satu saat sudah diterima](bukti-02c/diterima-1280.png), dan gaya mati `barisIkonJudul` dihapus. Penggantian aset merek sidebar menunggu pilihan visual. Pembaruan inventaris rute lintas kelompok ditunda karena berada di luar komponen yang disentuh. |

## Risiko dan batas verifikasi

Ekspor Android Hermes berhasil menghasilkan berkas HBC. ADB tidak mendeteksi perangkat. Build Gradle tidak diulang dalam 02C. Expo Go, Android dan iOS pada perangkat **belum terverifikasi**, termasuk safe area, keyboard lunak, fontScale OS, tombol kembali perangkat, TalkBack dan VoiceOver. Pengujian web menggunakan Chrome. Perilaku fokus browser lain masih perlu dikonfirmasi.

Tidak ada perubahan backend, database, API, Expo SDK, `eas.json`, feature flag atau teks kebijakan. Tidak ada commit, push, merge atau deploy. Pekerjaan berhenti di verifikasi Kelompok 1 dan 2.
