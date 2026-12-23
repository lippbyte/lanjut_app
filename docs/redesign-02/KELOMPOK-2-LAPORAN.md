# Kelompok 2 · Akun, profil, tampilan dan kebijakan

16 Desember 2026 · **Siap untuk tinjauan independen** · [Penutupan Kelompok 1](KELOMPOK-1-CLOSURE.md) · [Semua tangkapan layar](bukti-02b/) · [Hasil 220 pemeriksaan web](bukti-02b/hasil-web.csv)

| Sebelumnya | Akun sekarang | Midnight Navy |
| --- | --- | --- |
| ![Pilihan tampilan mendahului data akun](bukti-02b/sebelum/akun-390.png) | ![Identitas, tautan profil, lalu preferensi](bukti-02b/kelompok-2/akun-390.png) | ![Akun pada tema gelap sistem](bukti-02b/kelompok-2/akun-390-gelap.png) |

Nama dan aksi ubah muncul lebih dulu. Kontak baru terbaca ketika dibuka. Ilustrasi sekolah menghilang saat nama panjang atau skala teks besar. Di desktop, kolom kiri memuat identitas dan kemajuan. Kolom kanan memuat tampilan, privasi dan keluar.

![Akun pada lebar 1280 px](bukti-02b/kelompok-2/akun-1280.png)

[Desktop sebelumnya](bukti-02b/sebelum/akun-1280.png) · [360 px](bukti-02b/kelompok-2/akun-360.png) · [768 px](bukti-02b/kelompok-2/akun-768.png) · [1024 px gelap](bukti-02b/kelompok-2/akun-1024-gelap.png) · [Nama panjang, 130%](bukti-02b/kelompok-2/nama-panjang.png) · [Editor](bukti-02b/kelompok-2/akun-edit.png) · [Koneksi gagal](bukti-02b/kelompok-2/gagal-akun.png) · [Validasi kode](bukti-02b/kelompok-2/kode.png) · [Keluar](bukti-02b/kelompok-2/keluar.png)

## Profil Saya

| Sebelumnya | Profil kosong | Profil terisi |
| --- | --- | --- |
| ![Judul berulang dan pintu akun mendahului profil](bukti-02b/sebelum/discover-profil-390.png) | ![Satu judul, ilustrasi tablet dan Susun profil](bukti-02b/kelompok-2/discover-profil-390.png) | ![Versi, waktu, refleksi dan catatan pada tema gelap](bukti-02b/kelompok-2/profil-isi-390-gelap.png) |

Versi dan waktu mendampingi tombol Ubah. Kutipan siswa tetap utuh. Riwayat bisa dibuka. Konfirmasi hapus menjelaskan dampaknya pada semua versi. Batal atau Escape mempertahankan draf dan mengembalikan fokus.

[Profil desktop](bukti-02b/kelompok-2/profil-isi-1280.png) · [Riwayat](bukti-02b/kelompok-2/riwayat.png) · [Editor catatan](bukti-02b/kelompok-2/editprofil.png) · [Konfirmasi hapus](bukti-02b/kelompok-2/hapus.png)

## Privasi dan persetujuan

| Dialog sebelumnya | Dialog sekarang | Akhir ringkasan di halaman |
| --- | --- | --- |
| ![Dua tombol bertumpuk](bukti-02b/sebelum/prompt-360.png) | ![Versi dan dua keputusan berdampingan](bukti-02b/kelompok-2/prompt-360.png) | ![Buka teks lengkap, Terima atau Kembali](bukti-02b/kelompok-2/aksi.png) |

Teks utama memakai Poppins 16/26 px pada skala standar. Versi dan status draf mendahului isi. Tombol keputusan menetap di kaki dialog. Di halaman tersendiri, tombol mengikuti ringkasan dan tetap terlihat saat koneksi gagal.

| Keadaan | Bukti visual |
| --- | --- |
| Dokumen publik | [Sebelum](bukti-02b/sebelum/kebijakan-privasi-390.png) · [Sesudah](bukti-02b/kelompok-2/kebijakan-privasi-390.png) · [Bagian terakhir](bukti-02b/kelompok-2/akhir.png) · [Desktop gelap](bukti-02b/kelompok-2/kebijakan-privasi-1280-gelap.png) |
| Sudah diterima | [Sebelum](bukti-02b/sebelum/terima-kebijakan-390.png) · [Sesudah](bukti-02b/kelompok-2/terima-kebijakan-390.png) |
| Belum diterima | [Halaman](bukti-02b/kelompok-2/terima-390-gelap.png) · [Dialog desktop](bukti-02b/kelompok-2/prompt-1280-gelap.png) · [Versi server lebih baru](bukti-02b/kelompok-2/beda-dialog.png) · [Gagal simpan](bukti-02b/kelompok-2/galat.png) |

## Rute dan keputusan implementasi

Manifest Android Metro lokal menunjukkan `navigasiV2`, `alurMasukV2`, `modeGelap`, `jalurTujuan` dan `discover` aktif. `kelolaDataAkun`, `portofolio` dan `alatBelajar` tetap mati atau memakai nilai bawaan mati. Ekspor uji mengikuti kombinasi ini tanpa mengubah konfigurasi proyek.

| Lingkup | Implementasi dan batas |
| --- | --- |
| `app/(app)/akun.tsx`, `AkunScreen.tsx`, `TampilanAkunV2.tsx`, `VerifikasiEmail.tsx` | Saat navigasi v2 aktif, presentasi baru memakai sesi, validasi dan penyimpanan v1. Cabang `AkunPrivasiV2` tetap memerlukan dua saklar. Ekspor dan hapus akun tetap tersembunyi. Verifikasi email opsional mengikuti ketentuan lama. |
| `PilihModeTampilanV2.tsx` | Tiga pratinjau dengan label, centang, status radio dan pengumuman perubahan. Provider lama menyimpan pilihan. Mode sistem mengikuti perangkat. |
| `ProfilEksplorasiV2.tsx` | Pada pilot, Profil Saya menuju `/discover-profil` karena `/cek-posisi` dialihkan ke Arah Saya saat Alat Belajar mati. Cabang lama tetap mengikuti ketentuan kelas dan saklar. Daftar Periksa tetap menuju `/langkah-saya` lewat alias. |
| `KebijakanV2.tsx` | `/kebijakan-privasi` tetap dapat dibaca tanpa sesi. Untuk pengguna yang sudah masuk, tombol Kembali membuka `/akun`. `/terima-kebijakan` dan `PromptKebijakanV2` berbagi isi dan aksi. Status izin wali hanya ditampilkan. |
| `AppBarV2.tsx`, `AppShellV2.tsx`, `lib/navigasiV2.ts`, `Isian.tsx`, `DialogV2.tsx` | Bilah ringkas, pintu akun setelah profil di ponsel, tema pada wadah akun, Poppins dalam konteks terpilih. Di web, Escape ditangani sekali agar satu tekanan hanya menutup satu tahap. Tombol kembali native tetap memakai `onRequestClose`. |

## Hasil pengujian

| Gerbang | Hasil |
| --- | --- |
| Web | **PASS** untuk ekspor Expo, tampilan dan alur yang diuji di Chromium. Semua gambar ponsel adalah viewport web. |
| Android build | **PASS**. Ekspor Hermes 11 MB dan `:app:assembleDebug -PreactNativeArchitectures=arm64-v8a` berhasil. `apksigner verify` lulus untuk `android/app/build/outputs/apk/debug/app-debug.apk` (92.114.652 byte). APK debug memerlukan Metro. Gradle melaporkan peringatan deprekasi. |
| Expo Go DEVICE | **UNVERIFIED**. ADB tidak menemukan perangkat dan tidak ada emulator yang tersedia. Area aman, status bar, keyboard layar, gestur, tombol kembali fisik, TalkBack dan VoiceOver masih perlu pemeriksaan perangkat. |
| TypeScript dan Git | `node node_modules/typescript/bin/tsc --noEmit` dan `git diff --check` lulus. |
| Tes terarah | Kelompok 1 **77/77**. Kelompok 2 **88/88** dalam `akun-privasi-v2`, `data-akun-app`, `mode-gelap-v2`, `perbaikan-mode-gelap-039`, `perbaikan-kritis-048`, `alat-belajar-saklar-040` dan `redesign-02-kelompok2`. |
| Regresi gabungan | **295/296** lulus di 23 berkas, termasuk tes terarah. Pengujian memakai `node --env-file=server/.env --test` dengan daftar berkas terpilih. Satu kegagalan lama di `fondasi-desain-v2.test.js` menganggap `app/+not-found.tsx` tidak boleh memakai v2. Sudah muncul pada pemeriksaan awal. Keduanya tidak diubah. |
| Tes dokumen terpisah | `kebijakan-privasi.test.js` mencari direktori lama `LANJUT_App`. Pada salinan sementara dengan nama yang diharapkan, 3 tes lokal lulus dan 6 tes dokumen eksternal dilewati melalui `LEWATI_TES_LUAR_REPO=1`. Dokumen induk dan MVP-PWA tidak tersedia. |

- **Layar.** Sebelas kondisi × dua tema × sepuluh ukuran dari 360 × 640 hingga 1440 × 900, termasuk 812 × 375. Ukuran lengkap ada di CSV. Tidak ada luapan horizontal, teks terpotong yang terukur atau kontrol di bawah 48 × 48 piksel CSS. Satu H1 per kondisi. Pengujian interaksi lanjutan mencakup perubahan Escape dan penanganan galat setelah pengukuran ini. Teks 130% disimulasikan terpisah. Pasangan token teks yang diuji mencapai 4,5:1 atau lebih.
- **Interaksi.** Tab dan Shift+Tab di editor, Escape, fokus kembali, tombol panah radio, penyimpanan pilihan setelah muat ulang, preferensi gerak berkurang, tampil/sembunyi kontak, validasi nama dan kode, buka/batal keluar, simpan, riwayat, batas 500/501 karakter, batal dan coba lagi setelah gagal hapus. Aksesibilitas diperiksa lewat peran, nama dan status di browser. Pembaca layar belum diuji langsung.
- **Kebijakan.** Empat butir ringkasan dan 123 elemen teks termasuk status dan 20 judul cocok berurutan dengan sumber aplikasi setelah normalisasi spasi. Diuji sebelum dan sesudah masuk, di halaman serta dialog. Terima hanya tersedia untuk versi yang sesuai dan belum diterima. Penundaan bertahan setelah muat ulang.
- **Data uji.** Akun sintetis dan pembacaan API lokal. Browser menyimulasikan respons tulis dan putus koneksi. Pemeriksaan mencakup PATCH nama saja, catatan, jenis serta versi persetujuan, dan pencegahan aksi ganda. Persistensi server serta pengiriman email nyata belum diuji.

## Catatan untuk peninjau

Acuan lokal mencakup standar EDILAKSO, [inventaris rute](INVENTARIS-RUTE.md), [Arah Saya 01D](../redesign-01/fase-1d/LAPORAN.md), [manifest aset 01D](../redesign-01/fase-1d/ASSET-MANIFEST.md), paket gambar Living Companion dan implementasi yang sudah ada. Rujukan interaksi dan platform mencakup [Apple HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) dan [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/).

Saya belum menemukan `Serah terima LANJUT Redesign 02B ke Codex.md`, draf lengkap `LANJUT DESIGN STANDARD 02 — Living Companion`, manifest koreksi mockup terpisah atau hasil QA Antigravity. Cakupan mengikuti brief 02B yang dilampirkan. Tinjauan independen Antigravity dan keputusan PO masih terbuka.

Cabang `lanjut-ui-01b-arah-saya` pada `3df9966`. Empat berkas Jelajah yang dilindungi cocok dengan SHA-256 awal. Backend, database, kontrak API, SDK, `eas.json`, teks kebijakan dan persetujuan teks rilis tetap utuh. Tidak ada commit, push, merge atau deploy. Kelompok 3 belum dimulai.
