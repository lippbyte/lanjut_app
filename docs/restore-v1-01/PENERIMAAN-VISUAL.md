# Restore v1 01: Visual Acceptance Refinement

Status: siap penerimaan visual Product Owner. Belum di-commit, belum di-push. Semua teks tetap DRAF.
Desain belum final: yang diterima PO baru arahnya. Gambar yang berlaku: `gambar/akhir/`.

## 1. Perubahan visual yang benar-benar dilakukan (putaran ini)

1. **Wordmark app bar mobile** kini di atas bidang navy (token `badgeLogo` = `biruMalam` #2F5273, opsi D yang sudah ada), berbentuk
   kapsul radius 16 dengan jarak 12 x 4 pt. Sebelumnya putih langsung di atas biru muda.
2. **Mode gelap:** wordmark tetap langsung di atas bar navy (`badgeLogo` gelap = transparan, tidak ada bidang tambahan).
3. **Warna kepala gelap tidak lagi warna turunan baru.** `kepalaAtas` gelap sekarang bernilai sama dengan `permukaanLembut` (#1E3761)
   dan `kepalaBawah` dengan `permukaan` (#16294A), dua nilai yang sudah ada di set gelap. Uji menjaga kesamaan ini.
4. Tidak ada palet baru, tidak ada aset logo baru, tidak ada halaman lain yang dikembangkan.

Yang tidak diubah: kepala gradien, lembar putih, kartu, tab bar, Poppins, isi Arah Saya.

## 2. Pemeriksaan varian logo resmi

Semua berkas ditarik read-only dari repo acuan (`git archive`) dan dibandingkan di atas biru muda, putih, navy, dan biru 600
(`gambar/akhir/` tidak memuat lembar ini; berkas kerja `logo-varian.png` ada di folder QA lokal).

| Varian | Hasil |
|---|---|
| `LANJUT_App/assets/lanjut-wordmark.png` (1920x660, sama persis dengan aset app v2, MD5 identik) | huruf putih; "L" biru #78A0C8 |
| `MVP-PWA/.../lanjut-wordmark-w660/w780`, `landing wordmark-trimmed` | huruf putih yang sama (ukuran lain) |
| `lanjut-wordmark-standalone` (1048x1048, mockups dan PWA) | huruf putih, kanvas persegi, logo kecil |
| `lanjut-wordmark-badge` (mockups dan PWA) | kapsul biru muda berhuruf putih, kontras lebih buruk |

Kesimpulan: **tidak ada wordmark bertinta gelap** di aset resmi mana pun. Mewarnai ulang huruf akan mengubah identitas logo, jadi tidak
dilakukan. Karena itu dipakai cadangan yang diminta PO: bidang navy untuk wordmark putih. Berkas aset tidak diubah (proporsi
dan kualitas asli, ditampilkan 96 x 32 pt).

## 3. Keterbacaan wordmark (terukur)

Warna dominan wordmark dari piksel: huruf putih (248,248,248) dan "L" biru (120,160,200).

| Latar | Huruf putih | "L" biru |
|---|---|---|
| Biru muda #B4E1EB (putaran 1, v1 asli) | 1,33:1 | 1,95:1 |
| Gradien bawah #95BDD7 | 1,88:1 | 1,38:1 |
| **Navy #2F5273 (sekarang, terang)** | **7,68:1** | **2,97:1** |
| Bar gelap #1E3761 (sekarang, gelap) | 11,14:1 | 4,32:1 |

Catatan jujur: huruf "L" biru di atas navy 2,97:1, tepat di bawah 3:1. Logo dikecualikan dari ambang kontras teks dan "L" adalah
grafis besar, tetapi angka ini saya laporkan apa adanya. Perbaikan lebih lanjut butuh varian logo baru dari tim brand.

Bukti visual: `gambar/akhir/final-4-wordmark.png` (v1 asli, v2 sebelum, putaran 1, akhir terang, akhir gelap).

## 4. Review visual akhir: tiga hasil, data dan viewport setara (390x844)

- `gambar/akhir/final-1-arah-saya.png`: v1 asli | v2 sebelum | Restore v1 akhir.
- `gambar/akhir/final-2-halaman-lain-jalur-saya.png`: halaman lain yang terdampak (Jalur Saya): v1 | v2 sebelum | akhir.
- `gambar/akhir/final-3-mode-gelap.png`: Arah Saya terang, Arah Saya gelap, Jalur Saya gelap.

Data setara: akun sintetis kelas 12, jalur Melanjutkan Pendidikan, tujuan "Kuliah di jurusan Keperawatan", 2 langkah.
Dampak pada halaman lain: hanya app bar dan tab bar (isi Jalur Saya tetap v2, Source Sans), jadi di layar itu v2 sesudah adalah campuran
bingkai v1 dengan isi v2. Ini disengaja, karena PO membatasi pekerjaan pada satu layar acuan.

## 5. Verifikasi mode gelap

Gambar: `gambar/akhir/v2-visual12-390-gelap-arah-saya.png`, `v2-visual12-390-gelap-jalur-saya.png`, `v2-visual12-desktop-1280-gelap.png`.

| Elemen | Hasil |
|---|---|
| Gradien kepala | #1E3761 ke #16294A, halus; sapaan #EEF1F6 lulus kontras (alat kontras: 0 gagal dari 41 pasangan) |
| Lembar konten | #0C1B33; sudut atas bulat terlihat samar terhadap gradien, tidak ada garis pemisah (diterima, bukan cacat) |
| Kartu | garis #324B75 terlihat, isi putih-redup terbaca; kartu langkah lebih terang dari lembar |
| Tab bar | pil aktif #1E3761, ikon terisi dan label tebal berwarna aksen #95BDD7 |
| Ikon | ikon profil aksen di atas lingkaran gelap, terbaca |
| Maskot | versi putih (`mascot-white.png`) dipakai di app bar gelap; kecil dan tipis, dekoratif (disembunyikan dari pembaca layar) |
| Wordmark | putih langsung di atas bar navy, terbaca |

Keputusan brand yang masih milik PO: apakah gradien gelap ini yang diinginkan. Ini hanya pemetaan nilai gelap yang sudah ada, bukan keputusan brand.
Maskot di app bar terang (garis biru di atas biru muda, sekitar 1,95:1) tipis, sama seperti v1. Tidak saya ubah karena dekoratif dan
PO meminta karakter v1 dipertahankan; jika ingin lebih terbaca, itu keputusan desain tersendiri.

## 6. Pengujian

Web, Chromium, API dan MySQL lokal terisolasi, akun sintetis. Server API memakai pembatas laju; saya restart API milik saya bila 429 muncul
agar galat itu tidak dikira cacat layar.

| Pemeriksaan | Hasil |
|---|---|
| 360 px terang | tanpa overflow (scrollWidth sama dengan lebar), wordmark tidak terpotong, 0 galat konsol |
| 390 px terang dan gelap | sama |
| 1280 px terang dan gelap | sama (desktop memakai sidebar lama, tidak diubah) |
| 820 px, kurangi gerakan | sama |
| Memuat, galat | kerangka kartu dan kartu galat tampil |
| Core Journey web | akun tanpa jalur: gerbang "Ke mana setelah lulus?", pilih Melanjutkan Pendidikan, Simpan dan lanjut, Arah Saya tampil dengan sapaan, Tulis tujuan membuka /jalur-tujuan-tulis, 0 galat konsol |
| Klik semua kontrol | tab Jelajah, Langkah Saya, Jejak Waktu, Jalur Saya; profil ke /akun; chip dan kartu tujuan ke /jalur-tujuan; kartu langkah ke /langkah-saya?sorot=...; Semua langkah ke /langkah-saya; 0 galat konsol |
| Keyboard | urutan Tab logis (lewati ke konten, Akun & Privasi, kartu tujuan, chip, kartu langkah, Semua langkah, lima tab), cincin fokus 2 px |
| `npx tsc --noEmit` | bersih |
| Uji restore-v1 | 13 lulus (satu uji baru untuk bidang navy dan kesamaan nilai gelap) |

Catatan jujur: tangkapan 360 hanya mode terang; mode gelap difoto di 390 dan 1280. Gerbang pilih jalur (layar penuh sebelum Arah Saya)
tidak termasuk layar acuan dan tetap bergaya v2 lama (Source Sans); ini bukan cacat tetapi akan terlihat berbeda saat pengguna baru.

## 7. Integritas Git

- Staged: kosong. Tidak ada `git add`, tidak ada commit, push, merge, atau deploy.
- Unstaged milik pekerjaan ini (17 berkas + folder docs): daftar lengkap di bawah.
- Berkas milik pekerjaan lain, TIDAK disertakan: `BidangV2.tsx`, `GridResponsifV2.tsx`, `JelajahV2.tsx`, `JelajahUI.tsx`.
- Ketergantungan: `ArahSayaV2` hanya memakai `GridResponsifV2` dengan prop lama (`maksKolom`, `jarak`); perubahan pihak lain menambah prop
  opsional `rataTinggi`, jadi tidak ada konflik fungsi. Terbukti: folder HEAD ditambah hanya berkas saya lulus tsc, dan seluruh uji tidak
  memunculkan kegagalan baru (di working tree, satu uji "Tanpa warna atau jarak tertulis…" gagal karena `gap: 6` di `BidangV2.tsx` pekerjaan lain;
  uji itu lulus di folder HEAD + berkas saya).
- Konflik yang tersisa: working tree punya satu uji merah akibat pekerjaan lain. Karena itu saya tidak membuat commit.

Berkas untuk di-stage nanti (satu per satu, tanpa `git add .` atau `-A`):

```
components/screens/v2/AppBarV2.tsx
components/screens/v2/ArahSayaUI.tsx
components/screens/v2/ArahSayaV2.tsx
components/screens/v2/AppShellV2.tsx
components/screens/v2/TabBarV2.tsx
components/v2/Teks.tsx
lib/arahSaya.ts
theme/v2/index.ts
theme/v2/konteks.tsx
theme/v2/token.ts
theme/v2/warna.ts
server/tests/restore-v1-arah-saya.test.js
server/tests/arah-saya-01b.test.js
server/tests/jejak-waktu-langkah-saya-v2.test.js
server/tests/mode-gelap-v2.test.js
server/tests/navigasi-v2.test.js
server/tests/perbaikan-mode-gelap-039.test.js
docs/restore-v1-01/
```

## 8. Persiapan uji Expo Go oleh PO (belum dijalankan oleh saya)

Android: **belum ada bukti uji perangkat. Tidak ada klaim lulus.**

Langkah: `npm run android:jelajah:server` lalu `npm run android:jelajah` (panduan: `docs/uji-hp-expo-go.md`), pindai QR di Expo Go.

Daftar cek (tulis lulus atau gagal beserta foto):
1. App bar: kapsul navy berisi wordmark terbaca; maskot kiri; tombol profil bulat (disentuh, buka Akun & Privasi).
2. Kepala gradien dan sapaan "Halo, ...", lembar putih bulat di bawahnya.
3. Poppins tampil (bukan huruf sistem). Bila terlihat huruf sistem, font belum termuat di native.
4. Kartu tujuan, chip jalur, kartu langkah, Semua langkah: tiap sentuhan berpindah ke layar yang benar.
5. Tab bar: lima tab, pil biru di tab aktif, label dua baris ("Langkah Saya") tidak terpotong; coba juga ukuran huruf sistem besar.
6. Pindah tab: halaman memudar halus (tanpa kedip).
7. Tombol kembali Android dari halaman anak dan dari Arah Saya.
8. Mode gelap sistem: wordmark terbaca, kartu dan tab terbaca.
9. Pengaturan Kurangi gerakan (Remove animations): animasi hilang, fungsi tetap.
10. Layar kecil (sekitar 360 dp lebar): tidak ada teks keluar kartu.
11. Core Journey: akun baru, pilih jalur, Simpan dan lanjut, tulis tujuan, kembali ke Arah Saya.

Tidak diverifikasi oleh saya: Poppins di native, bayangan dan elevasi Android, tombol kembali Android, kinerja animasi di perangkat, tampilan notch.

## 9. Keputusan yang tersisa untuk PO

1. Terima kapsul navy untuk wordmark (cadangan dari aset putih), atau minta varian logo bertinta gelap dari tim brand.
2. Terima pemetaan gradien gelap dari nilai yang sudah ada, atau tetapkan warna kepala gelap sendiri.
3. Maskot app bar: pertahankan tipis (v1), atau minta versi lebih terbaca.
4. Sidebar desktop dan gerbang pilih jalur masih gaya lama; kerjakan setelah layar acuan diterima.

## 10. Pemeriksaan terarah pada snapshot kode Restore saja (putaran Acceptance & Design Baseline)

Snapshot dibuat dari pohon Git yang di-stage (`git write-tree`, lalu `git archive`), jadi isinya persis calon commit: tanpa
`BidangV2.tsx`, `GridResponsifV2.tsx`, `JelajahV2.tsx`, `JelajahUI.tsx`. Pembanding: snapshot HEAD murni. Kedua folder bukan repo Git,
jadi uji yang membaca riwayat Git (gerbang rilis dan keutuhan kebijakan) gagal di KEDUANYA dengan nama yang sama; itu bukan regresi.

| Pemeriksaan | Hasil |
|---|---|
| `tsc --noEmit` pada snapshot | bersih |
| Seluruh `npm test` (HEAD murni) | 1649 uji, 61 gagal (13 karena bukan repo Git, sisanya kegagalan lama) |
| Seluruh `npm test` (snapshot Restore) | 1663 uji, tidak ada kegagalan baru kecuali dua jenis di bawah, keduanya sudah ditangani |
| Kontras token | terang 41 pasangan, gelap 41 pasangan, 0 gagal |
| Uji terarah (18 berkas: Restore, Arah Saya, navigasi, mode gelap, Core Journey, akun-privasi, alur-masuk, responsif, sidebar, refinement, jelajah, jalur-saya, alat-belajar) | 249 lulus dari 254; 5 gagal sama dengan HEAD murni (git/riwayat dan `app/+not-found.tsx`) |
| Uji "Tanpa warna atau jarak tertulis" (yang merah di working tree karena `BidangV2.tsx`) | lulus di snapshot Restore |
| Bundel Android (`expo export --platform android`, saklar sama dengan peluncur Expo Go) | tersusun penuh, 4746 modul, 0 galat, keluaran Hermes 10 MB. Ini bukti kompilasi, bukan uji perangkat |

Dua temuan dari snapshot dan penanganannya:
1. Uji `metaTujuan` milik saya mengandalkan akhir baris `\n`, padahal berkas hasil checkout git memakai CRLF. Diperbaiki di ujinya
   (normalisasi baris), bukan dengan melonggarkan uji lain. Lulus di snapshot sesudahnya.
2. Sekitar selusin uji `benih-*` dan dummy gagal pada proses pertama di basis data baru lalu lulus pada proses kedua dan saat dijalankan ulang
   (keadaan basis data awal, bukan kode). Dijalankan ulang di snapshot Restore: lulus.

`BidangV2.tsx` dan uji milik pekerjaan lain tidak diubah.
