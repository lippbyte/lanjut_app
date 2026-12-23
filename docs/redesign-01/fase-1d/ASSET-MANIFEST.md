# Manifest aset, Redesign 01D

Disusun 16 Desember 2026. Master di `LANJUT-Assets/LANJUT/` **tidak diubah**. Turunan dibuat ulang dengan:

```powershell
python scripts/aset-ilustrasi.py "<folder>\LANJUT-Assets\LANJUT"
```

Registri tunggal di aplikasi: `components/v2/aset.ts` (`KELINCI`, `LANGIT`, `OBJEK`).

## Hasil audit 25 aset

| Temuan | Rincian | Tindakan |
|---|---|---|
| Format | semua RGBA dengan sudut transparan | dipertahankan |
| Isi padat tidak sepenuhnya pekat | alpha 247 sampai 254 di bidang solid | dinaikkan ke 255 |
| Kabut alpha 1 sampai 8 | Objek-A 19 sampai 35%, Objek-B 9 sampai 22%, langit 3 sampai 4%, kelinci di bawah 1% dari luas | dibuang (dinolkan) |
| Ruang kosong | kelinci 50 sampai 69% dari kanvas kosong | dipotong ke isi, sisa 6 px |
| Tepi | bersih di latar langit pucat dan navy | tidak ada |
| Resolusi | cukup untuk tampilan 2x sampai 3x pada ukuran pakai | diperkecil |

## Aset per berkas

Ukuran dalam KB. "Dipakai" berarti tampil di Arah Saya.

| Master | Piksel master | KB master | Turunan WebP (`assets/ilustrasi/`) | Piksel | KB | Status |
|---|---|---|---|---|---|---|
| Kelinci/menyapa.png | 1254x1254 | 725,0 | kelinci/menyapa | 451x600 | 37,3 | dipakai |
| Kelinci/eksplorasi.png | 1254x1254 | 519,7 | kelinci/eksplorasi | 454x600 | 35,7 | dipakai |
| Kelinci/piala.png | 1254x1254 | 659,0 | kelinci/piala | 465x600 | 39,7 | dipakai |
| Kelinci/membaca.png | 1254x1254 | 571,0 | kelinci/membaca | 376x600 | 34,8 | terdaftar, belum dipakai |
| Kelinci/folder.png | 1254x1254 | 545,8 | kelinci/folder | 370x600 | 34,0 | terdaftar, belum dipakai |
| Ilustrasi/awan.png | 1448x1086 | 803,1 | langit/awan | 1080x529 | 57,5 | dipakai |
| Ilustrasi/kelinci-menuju-sekolah.png | 1448x1086 | 932,2 | langit/kelinci-menuju-sekolah | 1200x611 | 64,0 | terdaftar, belum dipakai (sudah berkelinci) |
| (potongan dari lanskap di atas) | | | langit/sekolah | 844x712 | 36,2 | dipakai |
| Objek-B/D1-laptop-kode.png | 460x451 | 164,1 | objek/laptop-kode | 360x311 | 22,7 | terdaftar, belum dipakai |
| Objek-B/D2-buku.png | 414x451 | 158,7 | objek/buku | 360x336 | 23,6 | terdaftar, belum dipakai |
| Objek-B/D3-toko-digital.png | 464x451 | 165,2 | objek/toko-digital | 360x294 | 20,3 | terdaftar, belum dipakai |
| Objek-B/D4-kuliner.png | 436x451 | 168,2 | objek/kuliner | 360x331 | 20,6 | terdaftar, belum dipakai |
| Objek-B/D5-tablet-pena.png | 451x436 | 173,6 | objek/tablet-pena | 360x315 | 22,6 | terdaftar, belum dipakai |
| Objek-B/D6-sertifikat-medali.png | 423x436 | 143,7 | objek/sertifikat-medali | 360x323 | 20,7 | terdaftar, belum dipakai |
| Objek-B/D7-folder-dokumen.png | 435x436 | 147,7 | objek/folder-dokumen | 360x313 | 15,9 | terdaftar, belum dipakai |
| Objek-B/D8-kalender-checklist.png | 465x436 | 177,1 | objek/kalender-checklist | 360x288 | 21,3 | terdaftar, belum dipakai |
| Maskot-Asli/mascot-blue.webp | 1048x1048 | 72,5 | tidak disalin | | | identik dengan `assets/mascot-blue.png` yang sudah ada |
| Maskot-Asli/mascot-white.webp | 1048x1048 | 70,1 | tidak disalin | | | identik dengan `assets/mascot-white.png` yang sudah ada |
| Objek-A/D1 sampai D8 (8 berkas) | sekitar 430x450 | 149,1 sampai 173,4 | tidak dikonversi | | | gaya alternatif; dua set benda akan membuat duplikasi |

## Ukuran sebelum dan sesudah

| | KB |
|---|---|
| 15 master yang dikonversi | 6.054 |
| 15 WebP turunannya | 471 |
| Potongan sekolah (turunan ke-16) | 36 |
| Total masuk ke bundel Android (16 WebP) | 507 |
| Dari itu, dipakai Arah Saya (5 berkas) | 206 |
| Dari itu, terdaftar tetapi belum dipakai (11 berkas) | 301 |

Sebelas berkas yang belum dipakai tetap ikut terbundel karena registri memakai `require`. Bila 301 KB itu tidak diinginkan sebelum Fase 2, barisnya tinggal dikeluarkan dari registri.

Mutu kompresi: PSNR terendah 35,8 dB (objek/buku) terhadap master yang sudah dibersihkan, di atas latar langit dan navy.

## Catatan untuk pemilik merek

- Pose `membaca`, `folder`, dan `piala` tidak berwajah. Ini konsisten dengan maskot garis resmi yang juga tidak berwajah, tetapi berbeda dari `menyapa` dan `eksplorasi`. `piala` tampil di aplikasi saat langkah selesai.
- Pose `folder` memakai warna garis tepi lebih muda daripada pose lain.

## Aset yang belum ada untuk menyamai mockup 01

| Kebutuhan mockup | Sekarang |
|---|---|
| Wordmark "Lanjut" biru penuh warna tanpa kapsul | hanya varian huruf putih dengan L biru; dipakai di kapsul navy |
| Pita bukit dan semak di belakang tab bar | tidak ada |
| Awan lembut gaya cat air di langit atas | hanya gugus awan bergaris tepi |
| Kelinci memegang tepi kartu | tidak ada pose itu |
| Varian gelap ilustrasi | diredupkan dengan opacity |
