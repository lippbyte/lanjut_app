# Riset sumber PTN/PTS dan prodi (LANJUT_098, PD-09)

**Tanggal:** 2 Des 2026
**Status:** **riset awal. Tidak ada sumber yang diverifikasi.** Keputusan sumber menunggu PO (PD-09). Tidak ada data yang boleh ditampilkan dari sumber ini sebelum diverifikasi.

## 1. Kandidat sumber (dari `LANJUT_DATA_SOURCE_STRATEGY.md`)

| Kandidat | Cakupan | Status verifikasi |
|---|---|---|
| `snpmb.id` (penyelenggara seleksi) | jadwal SNBP, SNBT, dan seleksi mandiri | **belum diverifikasi**: upaya membuka laman lewat peramban ditolak karena belum disetujui pengguna |
| `pddikti.kemdikbud.go.id` (data perguruan tinggi dan prodi) | institusi dan prodi | **belum diverifikasi**: robots.txt tidak dapat dibaca, sehingga laman tidak diambil |
| Laman resmi PTN dan PTS | program studi per kampus | belum dipilih |

## 2. Yang sudah dicoba

- Pengambilan `snpmb.id`: tidak berhasil. Permintaan persetujuan untuk membuka laman belum dijawab pengguna.
- Pengambilan `pddikti.kemdikbud.go.id`: tidak berhasil, karena robots.txt tidak terbaca.

Kegagalan ini bukan bukti bahwa sumber tidak valid. Ini hanya berarti tidak ada yang bisa diperiksa dari sini.

## 3. Yang belum diketahui

- Apakah jadwal 2027 sudah terbit di `snpmb.id`. Strategi data mencatat "27 Nov 2026, jadwal 2027 belum terlihat"; belum dicek ulang.
- Lisensi data PDDikti untuk penggunaan di aplikasi.
- Format data yang bisa diambil (unduhan, API, atau halaman).

## 4. Yang dibutuhkan dari PO

1. Persetujuan untuk membuka `snpmb.id` dan `pddikti.kemdikbud.go.id` dari sesi ini, atau pemeriksaan oleh manusia.
2. Pilihan sumber utama (PD-09).
3. Keputusan apakah data prodi boleh disimpan di repo, dan dengan lisensi apa.

## 5. Kolom yang harus diisi per sumber (sesuai skema 092)

URL, tanggal akses, cakupan, lisensi, pemilik, dan periode berlaku. Kolom yang belum diketahui ditandai `belum diketahui`, bukan diisi tebakan.
