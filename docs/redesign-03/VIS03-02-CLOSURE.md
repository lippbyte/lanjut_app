# VIS03-02 · Kontras splash

17 Desember 2026. **SELF-VERIFIED pada web**, siap untuk pemeriksaan independen. Android dan iOS fisik belum diuji.

Wordmark resmi `lanjut-wordmark-trimmed.png` tetap digunakan. Pada mode terang, kapsul navy kembali dipasang memakai `warnaTerang.badgeLogo`, token yang juga digunakan pada identitas visual LANJUT. Mode gelap tetap menampilkan wordmark langsung pada latar gelap. Tidak ada perubahan aset, durasi, urutan animasi atau layar onboarding. Kapsul diterapkan pada splash v1 dan v2 karena keduanya menggunakan komponen yang sama.

Keputusan ini menggunakan alternatif kapsul yang secara eksplisit diperbolehkan pada Task 04A.1. Kapsul sebelumnya dihapus atas arahan PO dan pengujian sesudahnya memperlihatkan kontras rendah pada mode terang. Perubahan sekarang memperbaiki kondisi tersebut.

## Bukti visual

Sebelum adalah hasil 03B setelah kapsul dihapus. Pada 360 dan 1280, tangkapan sebelum berasal dari ekspor tersebut. Sesudah berasal dari ekspor 04A.1. Semuanya menggunakan preferensi reduced motion, dengan Chrome dan piksel CSS.

| Viewport | Sebelum terang | Sesudah terang | Sebelum gelap | Sesudah gelap |
|---|---|---|---|---|
| 360×640 | [Lihat](bukti-04a1/sebelum-360-terang.png) | [Lihat](bukti-04a1/sesudah-360-terang.png) | [Lihat](bukti-04a1/sebelum-360-gelap.png) | [Lihat](bukti-04a1/sesudah-360-gelap.png) |
| 390×844 | [Lihat](bukti-03b/pembuka-trimmed-terang.png) | [Lihat](bukti-04a1/sesudah-390-terang.png) | [Lihat](bukti-03b/pembuka-trimmed-gelap.png) | [Lihat](bukti-04a1/sesudah-390-gelap.png) |
| 1280×800 | [Lihat](bukti-04a1/sebelum-1280-terang.png) | [Lihat](bukti-04a1/sesudah-1280-terang.png) | [Lihat](bukti-04a1/sebelum-1280-gelap.png) | [Lihat](bukti-04a1/sesudah-1280-gelap.png) |

Peninjauan visual menunjukkan huruf putih lebih mudah dibaca pada navy. Rasio nominal putih terhadap #2F5273 adalah sekitar 8,15:1 pada opasitas penuh. Ini menghitung dua warna dasar, bukan setiap piksel aset yang memiliki antialias dan bayangan.

## Pemeriksaan

- TypeScript `tsc --noEmit --pretty false` lulus.
- `node --test server/tests/redesign-03b.test.js server/tests/pembuka-kelinci.test.js` lulus 26/26.
- Ekspor Expo web berhasil. Browser memuat splash pada 360×640, 390×844 dan 1280×800 dalam kedua tema dengan reduced motion dan gerak normal. Tidak ada page error. Animasi dan reduced motion juga dicakup tes terarah, namun kualitas gerak fisik belum diverifikasi.
- `git diff --check` lulus dan hash empat berkas Jelajah sama dengan baseline.

Belum ada independent verification Antigravity. Tidak ada commit, push, merge, stash, reset atau pekerjaan Task 04B.
