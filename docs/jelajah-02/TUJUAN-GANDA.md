# Keterbatasan: tujuan ganda dikenali dari judul

Disusun 10 Desember 2026. Keputusan Product Owner: didokumentasikan saja, **tanpa migrasi database** pada tahap ini.

## Intinya

LANJUT tidak mencatat tujuan dibuat dari pilihan Jelajah yang mana. Yang bisa dibandingkan hanya judul dan jalurnya. Siswa yang mengubah judul bisa berakhir dengan dua tujuan untuk pilihan yang sama.

## Dua lapis pemeriksaan yang ada

| Lapis | Yang dibandingkan (hanya tujuan aktif) | Akibatnya |
|---|---|---|
| Aplikasi, saat **Jadikan tujuan** diketuk | Judul. Huruf besar dan spasi di tepi diabaikan | Muncul "Kamu sudah punya tujuan ini", dengan pilihan memakai tujuan itu atau membuat baru |
| Server, saat disimpan | Judul **dan** jalur | Ditolak: "Tujuan aktif dengan judul dan jalur yang sama sudah ada." |

## Diuji lewat API (database sementara)

| Percobaan | Hasil |
|---|---|
| Judul sama, hanya beda huruf besar dan spasi, jalur sama | Ditolak |
| Tiga kiriman serentak dengan judul yang sama | Satu tersimpan, dua ditolak |
| Judul sama, jalur berbeda | **Tersimpan** (dua tujuan) |
| Judul diubah sedikit ("Bekerja di dapur" lalu "Bekerja di dapur hotel") | **Tersimpan** (dua tujuan) |

## Yang dialami siswa

1. Menyimpan "Kerja di dapur" dengan judul bawaan, lalu mengetuk **Jadikan tujuan** lagi: diberi tahu sudah punya. Sesuai harapan.
2. Menyimpan dengan judul yang diubah, lalu mengetuk **Jadikan tujuan** lagi: formulir muncul tanpa peringatan, dan menyimpannya menghasilkan tujuan kedua.
3. Dari peringatan memilih **Buat tujuan baru** tanpa mengubah judul maupun jalur: server menolak dan pesannya tampil di kolom judul.

Tidak ada data yang hilang atau tertimpa. Tujuan berlebih bisa dihentikan siswa lewat tombol **Hentikan** di Jalur Saya.

## Bila nanti mau diperbaiki penuh

Tabel `tujuan` perlu satu kolom baru untuk menyimpan asal pilihan (misalnya `kerja-dapur`), lalu aplikasi dan server membandingkan kolom itu. Ini migrasi database dan perubahan API, jadi perlu persetujuan tersendiri.

Kode terkait: `tujuanSerupa` di `lib/jelajahBidang.ts`, dan `adaAktifSamaDiKoneksi` di `server/src/modul/tujuan/tujuan.repo.js`.
