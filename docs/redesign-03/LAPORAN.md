# ASTRA Visual 03 · Onboarding dan autentikasi

**Siap untuk review independen Antigravity di web. Android dan iOS fisik UNVERIFIED.** 16 Desember 2026. Tidak ada persetujuan produksi. Kelompok 4 belum dimulai.

[Inventaris rute](INVENTARIS-RUTE.md) · [Sebelum dan sesudah](BUKTI-VISUAL.md) · [Hasil tes](HASIL-TES.md) · [UAT Expo Go](UAT-EXPO-GO.md) · [Checkpoint lokal](RENCANA-CHECKPOINT.md)

| Pengantar 360×640 | Masuk 360×640 |
|---|---|
| ![Pengantar dengan kelinci menyapa](bukti/sesudah/welcome-360-terang.png) | ![Masuk dalam mode gelap](bukti/sesudah/masuk-360-gelap.png) |

![Masuk pada web lebar dengan ilustrasi terpisah dari form](bukti/sesudah/masuk-1280-terang.png)

## Keputusan visual dan interaksi

- **Pengantar.** Satu manfaat, tombol utama Mulai, akses akun yang sudah ada dan Lewati. Tiga kartu lama tetap bisa digeser atau dibaca dengan kontrol layar. Kelinci menyapa, mencari arah dan membaca mengikuti kartu. Posisi aktif diumumkan, ilustrasi tidak menerima fokus.
- **Form.** Poppins, label tetap di luar input, sandi dapat dilihat atau disembunyikan, jenis keyboard mengikuti input. Pesan validasi dekat konteksnya. Pada ponsel kecil, area langit mengecil untuk memberi ruang pada isian. Pada lebar tablet dan desktop, ilustrasi menempati panel tersendiri. Saat ruang vertikal sangat sempit, form tetap dapat digulir tanpa ilustrasi.
- **Daftar.** Tahap usia, wali, akun, email, persetujuan, jenjang, kelas, jenis dan ringkasan mengikuti kondisi lama. Pada tahap panjang aksi berada sesudah isi. Modal membaca isi kebijakan dari komponen dua tema yang sama. Status, versi, teks kebijakan dan centang eksplisit dipertahankan.
- **Sesi dan arah.** Presentasi pilot mencakup callback Google, sandi baru, kelas dan jenis sekolah. Belum tahu tetap berarti eksplorasi. Aplikasi menyimpan tanda lokal dan tidak mengirim jalur untuk pilihan ini. Gerbang arah memakai kembali bingkai yang sama tanpa panel kedua di dalam dialog.
- **Gerak.** Pembuka bersama hanya bergerak sekali, termasuk bila pemulihan sesi lambat. Preferensi pengurangan gerak dipakai pada pembuka, pengantar dan transisi langkah. Tidak ada animasi maskot berulang atau klaim kemampuan AI baru.

Pada iterasi pertama di 360×640, panah berikutnya kurang jelas, tautan daftar terpotong pada tampilan awal, dan tombol Lanjut dapat terlihat sebelum centang kebijakan. Koreksi memakai label bila muat, pengantar masuk yang lebih pendek, jarak adaptif dan tombol yang ikut bergulir pada tahap panjang. [Lihat ketiga perbandingan](BUKTI-VISUAL.md).

## Daftar perubahan 03

| Area | Berkas relatif terhadap aplikasi |
|---|---|
| Pembuka dan ilustrasi | `components/layout/PembukaKelinci.tsx`, `components/screens/v2/LangitMasukV2.tsx` baru |
| Pengantar dan bingkai | Di `components/screens/v2/` terdapat `PengantarV2.tsx`, `KerangkaV2.tsx`, `LewatiKontenAuthV2.tsx` |
| Form dan arah | Di folder yang sama terdapat `MasukV2.tsx`, `DaftarV2.tsx`, `KecenderunganV2.tsx` |
| Gerbang akun dan Google | `app/masuk-google.tsx`, `components/screens/auth/TombolGoogle.tsx`, `components/screens/BuatSandiBaruScreen.tsx`, `components/screens/IsiKelasScreen.tsx` |
| Salinan | `lib/alurMasukV2.ts`, `docs/draf-teks-alur-masuk-v2.md` |
| Tes tampilan | Di `server/tests/` terdapat `redesign-03.test.js` baru, `alur-masuk-v2.test.js`, `pembuka-kelinci.test.js`, `perbaikan-mode-gelap-039.test.js`, `restore-v1-arah-saya.test.js` |
| Audit antarmuka | `server/tools/audit-siap-tester.js` hanya memperbarui deteksi komponen isi modal untuk pengukuran kontras |
| Dokumentasi | Folder `docs/redesign-03/`, termasuk 14 gambar awal, 3 iterasi, 102 hasil akhir dan CSV pengukuran |

Tidak ada rute baru, dependensi tambahan, perubahan backend aplikasi, skema, API, aturan sesi, SDK, konfigurasi EAS, saklar tersimpan, teks kebijakan atau empat berkas Jelajah. Tidak ada staging, commit, push, merge atau deploy.

## Validasi dan risiko tersisa

- TypeScript, 143 tes terarah, 90 pasangan warna dan ekspor lokal tiga platform lulus. Pembanding 168/174 dengan enam kegagalan yang sama sebelum dan sesudah. Rincian serta batasnya ada di [hasil tes](HASIL-TES.md).
- Empat layar inti di tujuh ukuran dan dua tema menghasilkan 56 pengukuran dengan CTA 48 px dan tanpa luapan horizontal. Inspeksi visual juga meliputi galat, jaringan lambat, pendaftaran, pemulihan, callback gagal, gerbang akun dan transisi ke Arah Saya.
- Browser memakai API simulasi dan identitas sintetis. Pengiriman email, server autentikasi sebenarnya, OAuth Google berhasil dan sesi aman sistem operasi perlu uji integrasi terpisah. ADB tidak mencantumkan perangkat. Safe area, keyboard, Back Android, TalkBack, VoiceOver, skala sistem, pemulihan setelah proses ditutup dan performa belum diuji secara fisik.
- Perubahan pembuka juga terlihat pada v1. Minimum tampil lama dipertahankan. Kesetaraan salinan dengan PWA v1 tidak dapat diverifikasi di checkout ini. Pada perangkat kecil, langkah panjang dan galat dapat memerlukan gulir.
- Dua kalimat di luar kebijakan masih **DRAF** untuk keputusan Product Owner, yaitu “Kenali pilihan setelah lulus dan temukan langkah pertamamu.” dan “Gunakan akun LANJUT-mu.” Tidak ada status persetujuan yang dinaikkan.

## Acuan

[Verifikasi 02C](../redesign-02/ANTIGRAVITY-02C-VERIFICATION.md), [Kelompok 1](../redesign-02/KELOMPOK-1-CLOSURE.md), [Kelompok 2](../redesign-02/KELOMPOK-2-LAPORAN.md), [Arah Saya 01D](../redesign-01/fase-1d/LAPORAN.md), [manifest visual](../redesign-01/MANIFEST-REFERENSI-VISUAL.md), mockup dan EDILAKSO Design Standard. Dokumen mandiri LANJUT Design Standard 02 tidak ditemukan. Arah Living Companion mengacu pada [eksplorasi visual 02](../visual-exploration-02/penyempurnaan-r1.html), ilustrasi resmi dan layar yang telah diterima. Rujukan teknis dan interaksi meliputi [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/), [Apple HIG Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding) dan [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility).
