# ASTRA Visual 03B · Penutupan P1 onboarding

**Empat P1 selesai pada ekspor web lokal dan siap diverifikasi ulang oleh Antigravity.** Keputusan penerimaan tetap pada reviewer. Android dan iOS fisik **UNVERIFIED**. Tidak ada izin rilis produksi.

17 Desember 2026 · `lanjut-ui-01b-arah-saya` · HEAD `3df9966e3f217168c35c2fbd81d62589eabc6371` dengan perubahan lokal.

Acuan utama adalah [review independen](ANTIGRAVITY-VISUAL-03-REVIEW.md), [laporan 03](LAPORAN.md) dan [Arah Saya 01D](../redesign-01/fase-1d/LAPORAN.md). Dokumen mandiri LANJUT Design Standard 02 belum ditemukan. Aset resmi, Poppins dan token tema yang diterima tetap dipakai.

| Temuan | Status implementasi | Sebelum | Sesudah |
|---|---|---|---|
| VIS03-01 · Callback Google | Lulus simulasi web | [Galat Antigravity](bukti-antigravity/08-masuk-google-invalid-clean-390.png) | [Galat terang](bukti-03b/google-invalid.png) · [gelap](bukti-03b/google-invalid-dark.png) · [sukses simulasi](bukti-03b/google-sukses.png) · [cek URL](bukti-03b/callback.csv) |
| VIS03-02 · Wordmark | Lulus visual | [Terang](bukti-antigravity/01-splash-light-390.png) · [gelap](bukti-antigravity/01-splash-dark-390.png) | [Terang](bukti-03b/pembuka-390-terang.png) · [gelap](bukti-03b/pembuka-390-gelap.png) |
| VIS03-03 · Fokus dan status | Lulus keyboard dan pohon aksesibilitas Chromium | [Reproduksi fokus hilang pada ekspor 03](bukti-03b/fokus-sebelum.png) | [Mundur](bukti-03b/mundur.png) · [mundur gelap](bukti-03b/mundur-gelap.png) · [kartu kedua](bukti-03b/kedua.png) · [maju](bukti-03b/maju.png) |
| VIS03-04 · Layar pendek | Lulus ukuran standar dan akses gulir 130% | [812×375](bukti-antigravity/02-pengantar-812x375-short.png) · [360×410](bukti-antigravity/02-pengantar-360x410-short.png) · [masuk](bukti-antigravity/03-masuk-812x375-short.png) | [812×375](bukti-03b/pengantar-812x375-terang.png) · [360×410](bukti-03b/pengantar-360x410-terang.png) · [masuk](bukti-03b/masuk-812x375-terang.png) |

## VIS03-01 · Siklus callback

Pada ekspor 03, parameter masih terdeteksi tiga detik setelah callback tidak valid. Expo Router dapat mempertahankan fragmen ketika menyusun ulang riwayat. Pada 03B, skrip lokal `public/callback-google.js` berjalan dari `public/index.html` sebelum router. Skrip menghapus seluruh query dan fragmen khusus jalur callback melalui [History.replaceState](https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState) sambil mempertahankan state riwayat. Langkah yang sama menangani navigasi ulang dalam satu dokumen. Kebijakan referrer HTML web diperketat menjadi `strict-origin` untuk mencegah query ikut pada pemuatan aset.

Hanya tiga medan yang diteruskan sekali melalui memori ke `app/masuk-google.tsx`. Hasil sementara dibersihkan saat diambil, saat meninggalkan halaman atau setelah 60 detik. URL juga dibersihkan dari komponen sebagai cadangan. Validasi state terhadap nonce lokal tetap wajib. Kode otorisasi saja tidak ditukar karena alur lama memakai ID token. Login tetap memakai fungsi dan payload yang sama. Penerusan parameter native masih mengikuti jalur lama.

Dua putaran Chromium memakai data acak sintetis dan respons API lokal yang dicegat. Putaran pertama mencakup perubahan fragmen di dokumen yang sama. Putaran kedua membuka dokumen baru untuk tiap callback. [Ringkasan 12 pemeriksaan per putaran](bukti-03b/callback.csv) hanya berisi status dan jumlah panggilan.

- State salah, penolakan penyedia dan kode saja menghasilkan nol permintaan login. Query sah yang ditolak API dan fragmen sah yang diterima masing-masing menghasilkan tepat satu POST. Hasil sukses membuka gerbang arah di `/arah-saya`.
- Query serta fragmen sudah kosong saat dokumen callback masuk kondisi interaktif dan tetap kosong pada pemeriksaan sesudahnya. Reload, Back, Forward dan Kembali ke Masuk tidak mengulang login. Tidak ada sisa nonce setelah verifikasi.
- Tidak terdeteksi nilai uji pada konsol, URL atau referrer subresource, teks halaman maupun state riwayat yang diperiksa. Token identitas dan kode uji tidak ditemukan di penyimpanan web. Screenshot hanya memuat konten aplikasi. Hasil URL berasal dari pemeriksaan browser terpisah.

### Risiko paparan di luar bilah alamat

1. Query pada permintaan dokumen pertama sudah mencapai layanan penyaji sebelum skrip berjalan. Log proxy, histori di luar kendali halaman dan alat diagnostik perlu diperiksa terpisah. Tidak ada perubahan pada infrastruktur. Lihat [RFC 9700 bagian 4.2 dan 4.3](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.2).
2. Selama menunggu aplikasi, skrip lain yang berjalan di halaman yang sama secara teknis dapat mengakses fungsi pengambilan sekali. Pertahankan pembatasan sumber skrip. Kegagalan memuat skrip awal atau penundaan aplikasi lebih dari 60 detik dapat memerlukan login ulang.
3. Penerus eksternal pada domain landing dan deep link native dapat membawa parameter ke browser atau sistem operasi. Penerus itu tidak ditemukan di checkout ini. Penyimpanan sesi aplikasi yang sudah ada juga berada di luar perbaikan URL. OAuth Google sungguhan, log infrastruktur dan perangkat fisik belum diverifikasi.

## VIS03-02 · Pembuka

**Pembaruan arahan PO pada 17 Desember 2026.** Splash kini memakai `assets/logo/lanjut-wordmark-trimmed.png` yang disalin utuh dari aset induk, tanpa kapsul. Bukti terbaru [terang](bukti-03b/pembuka-trimmed-terang.png) dan [gelap](bukti-03b/pembuka-trimmed-gelap.png). Latar terang dan gelap dipertahankan. Huruf putih pada latar terang kembali memiliki kontras rendah. Hasil lulus VIS03-02 dan gambar berkapsul di bawah merekam versi sebelum arahan ini, sehingga penerimaan visual perlu mempertimbangkan perubahan tersebut.


`PembukaKelinci.tsx` memakai kapsul `warna.badgeLogo` saat terang. Kontras nominal putih terhadap biru malam #2F5273 sekitar 8,15∶1 saat opasitas penuh. Aset maskot dan wordmark lama, durasi dan pengurangan gerak tetap. Pada tema gelap latar logo transparan. Komponen pembuka dipakai bersama v1 dan pilot.

| Ukuran | Terang | Gelap |
|---|---|---|
| 360×640 | [Lihat](bukti-03b/pembuka-360-terang.png) | [Lihat](bukti-03b/pembuka-360-gelap.png) |
| 390×844 | [Lihat](bukti-03b/pembuka-390-terang.png) | [Lihat](bukti-03b/pembuka-390-gelap.png) |
| 812×375 | [Lihat](bukti-03b/pembuka-812-terang.png) | [Lihat](bukti-03b/pembuka-812-gelap.png) |
| 1280×800 | [Lihat](bukti-03b/pembuka-1280-terang.png) | [Lihat](bukti-03b/pembuka-1280-gelap.png) |

## VIS03-03 · Keyboard dan pembaca layar

Pada 390×844, reproduksi awal mendapati BODY setelah Enter pada Sebelumnya. Setelah perbaikan di `PengantarV2`, fokus menuju Berikutnya saat kembali ke kartu pertama dan Mulai saat maju ke kartu terakhir. Enter, Spasi, panah kiri dan kanan diuji, termasuk pada preferensi gerak normal dan dikurangi.

Indikator berisi teks posisi dan judul, misalnya “Kartu 2 dari 3. Tiga jalur”. Chromium mendeteksi satu status pengantar, teks dalam pohon aksesibilitas dan live region polite. `LewatiKontenAuthV2` memberi peran status hanya ketika ada pengumuman rute. iOS memakai pengumuman perubahan kartu dan Android memakai live region. Pembacaan suara VoiceOver atau TalkBack belum diuji.

## VIS03-04 · Komposisi layar pendek

`useRuangMasuk` memperhitungkan dimensi, area aman dan tinggi visual viewport web pada skala normal. `PengantarV2` dan `KerangkaV2` baru mengaktifkan dua panel bila mode tablet atau desktop punya ruang bersih minimal 720×580. Pada tinggi kurang dari 580, pose kecil dan Lewati menempati baris tersendiri di pengantar. Form mengutamakan input. `MasukV2` menyandingkan kedua isian sandi dan nama di lanskap pendek bila lebar bersih minimal 640. Urutan fokus dan nilai bertahan ketika ukuran berubah.

[Pengukuran 42 tampilan](bukti-03b/matrix.csv) mencakup satu H1 aksesibel, tinggi tombol utama 48 px, tombol utama utuh dalam viewport awal dan tanpa luapan horizontal di ukuran teks standar. Pada 812×375 batas bawah Mulai, Masuk dan Lanjut masing-masing 299, 262 dan 336 px. Pada 360×410 hasilnya 321, 372 dan 366 px.

| Ukuran | Pengantar | Masuk | Usia |
|---|---|---|---|
| 812×375 | [terang](bukti-03b/pengantar-812x375-terang.png) · [gelap](bukti-03b/pengantar-812x375-gelap.png) | [terang](bukti-03b/masuk-812x375-terang.png) · [gelap](bukti-03b/masuk-812x375-gelap.png) | [terang](bukti-03b/usia-812x375-terang.png) · [gelap](bukti-03b/usia-812x375-gelap.png) |
| 360×410 | [terang](bukti-03b/pengantar-360x410-terang.png) · [gelap](bukti-03b/pengantar-360x410-gelap.png) | [terang](bukti-03b/masuk-360x410-terang.png) · [gelap](bukti-03b/masuk-360x410-gelap.png) | [terang](bukti-03b/usia-360x410-terang.png) · [gelap](bukti-03b/usia-360x410-gelap.png) |
| 360×640 | [terang](bukti-03b/pengantar-360x640-terang.png) · [gelap](bukti-03b/pengantar-360x640-gelap.png) | [terang](bukti-03b/masuk-360x640-terang.png) · [gelap](bukti-03b/masuk-360x640-gelap.png) | [terang](bukti-03b/usia-360x640-terang.png) · [gelap](bukti-03b/usia-360x640-gelap.png) |
| 390×844 | [terang](bukti-03b/pengantar-390x844-terang.png) · [gelap](bukti-03b/pengantar-390x844-gelap.png) | [terang](bukti-03b/masuk-390x844-terang.png) · [gelap](bukti-03b/masuk-390x844-gelap.png) | [terang](bukti-03b/usia-390x844-terang.png) · [gelap](bukti-03b/usia-390x844-gelap.png) |
| 768×1024 | [terang](bukti-03b/pengantar-768x1024-terang.png) · [gelap](bukti-03b/pengantar-768x1024-gelap.png) | [terang](bukti-03b/masuk-768x1024-terang.png) · [gelap](bukti-03b/masuk-768x1024-gelap.png) | [terang](bukti-03b/usia-768x1024-terang.png) · [gelap](bukti-03b/usia-768x1024-gelap.png) |
| 1024×768 | [terang](bukti-03b/pengantar-1024x768-terang.png) · [gelap](bukti-03b/pengantar-1024x768-gelap.png) | [terang](bukti-03b/masuk-1024x768-terang.png) · [gelap](bukti-03b/masuk-1024x768-gelap.png) | [terang](bukti-03b/usia-1024x768-terang.png) · [gelap](bukti-03b/usia-1024x768-gelap.png) |
| 1280×800 | [terang](bukti-03b/pengantar-1280x800-terang.png) · [gelap](bukti-03b/pengantar-1280x800-gelap.png) | [terang](bukti-03b/masuk-1280x800-terang.png) · [gelap](bukti-03b/masuk-1280x800-gelap.png) | [terang](bukti-03b/usia-1280x800-terang.png) · [gelap](bukti-03b/usia-1280x800-gelap.png) |

- [Keyboard web tersimulasi](bukti-03b/keyboard-open.png) menyisakan 410 px pada jendela setinggi 640 px. Enter berpindah ke sandi. Setelah [rotasi ke lanskap](bukti-03b/rotasi.png), kedua nilai tetap ada dan Enter berhasil masuk ke gerbang arah.
- Teks dan tinggi baris DOM diperbesar 130%. Pada 360×410, [pengantar](bukti-03b/awal-360-130.png) tetap menampilkan Mulai. [Masuk](bukti-03b/form-360-130.png) dan [usia](bukti-03b/daftar-360-130.png) memerlukan gulir untuk melihat seluruh CTA. Lihat [Masuk setelah gulir](bukti-03b/form-360-130-scroll.png) dan [usia setelah gulir](bukti-03b/daftar-360-130-scroll.png).
- Pada 812×375 dengan teks 130%, [pengantar](bukti-03b/awal-812-130.png) dan [Masuk](bukti-03b/form-812-130.png) menampilkan CTA. Pada [usia](bukti-03b/daftar-812-130.png) tepi bawah melewati viewport sekitar 1 px dan [bisa digulir sepenuhnya](bukti-03b/daftar-812-130-scroll.png). Ukuran font OS tetap perlu diuji.

## Tes dan batas verifikasi

| Pemeriksaan lokal | Hasil |
|---|---|
| TypeScript dan ekspor web Expo SDK 57 | Lulus. `tsc --noEmit --pretty false` keluar dengan 0 dan ekspor web selesai |
| Suite terarah | 150/150 lulus tanpa skip. [Suite pertama 03](HASIL-TES.md) ditambah tujuh pemeriksaan di `server/tests/redesign-03b.test.js` |
| `server/tests/alur-masuk-v2.test.js` | 31/34. Tiga kegagalan sama dengan baseline Antigravity, yaitu pemindaian rute di TampilanAkunV2, teks langsung di ProfilEksplorasiV2 dan jarak di BidangV2. Ketiga berkas itu tidak diubah dalam 03B |
| `node server/tools/kontras-token.js` | 45/45 terang dan 45/45 gelap |
| Git | `git diff --check` lulus, indeks kosong. SHA-256 BidangV2, GridResponsifV2, JelajahV2 dan JelajahUI cocok dengan [baseline](BASELINE-01D-02C.csv) |
| Native | ADB tidak mencantumkan perangkat. Android Back, safe area, keyboard dan rotasi nyata, pengucapan pembaca layar, serta jalur OAuth perangkat belum diuji. Gunakan [panduan UAT](UAT-EXPO-GO.md) |

Acuan teknis [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/). QA browser memakai Chromium lokal melalui Playwright, dengan preferensi tema dan pengurangan gerak serta simulasi API. Tidak ada perubahan backend, database, kontrak API, SDK, konfigurasi EAS, saklar tersimpan atau teks kebijakan.

## Lima P2 masih terbuka

| ID | Tindak lanjut dan alasan penundaan |
|---|---|
| VIS03-05 | Fokus awal dan fokus galat sandi baru perlu diuji terpisah. Kode saat ini sudah memasang `nonaktif={proses}` pada Keluar. Periksa keadaan aktual saat penyimpanan lambat sebelum mengubahnya. |
| VIS03-06 | Selaraskan tampilan nonaktif atau validasi persetujuan wali. Perubahan interaksi gerbang usia memerlukan uji alur tersendiri. |
| VIS03-07 | Selaraskan Data Akun dengan Akun & Privasi dan tinjau CTA kelas serta ringkasan daftar pada 360×640. Perbaikan 03B hanya mengubah komposisi pendek dan tidak menyelesaikan kedua layar itu. |
| VIS03-08 | Perbedaan tautan langsung Masuk dan Daftar tetap mengikuti keputusan navigasi sebelumnya. Perlu konfirmasi perilaku awal karena akar juga mengarah ke Masuk. |
| VIS03-09 | Dua kalimat onboarding masih DRAF dan kebijakan masih pra-rilis. Menunggu keputusan PO dan legal. |

**Berhenti di sini untuk verification pass Antigravity.** Tidak ada commit, push, merge, deploy atau pekerjaan Kelompok 4.
