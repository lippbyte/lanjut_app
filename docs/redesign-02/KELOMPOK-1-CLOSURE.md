# Kelompok 1 · Penutupan visual 02B

16 Desember 2026 · **Web PASS** · Siap ditinjau Antigravity dan PO. Pekerjaan ini melanjutkan [implementasi sebelumnya](kelompok-1/LAPORAN.md).

| Sebelum, 360 × 640 | Sesudah, 360 × 640 | Saat tujuan kosong |
| --- | --- | --- |
| ![Pilihan menumpuk dan Wirausaha berada di balik tab](bukti-02b/sebelum/jalur-tujuan-360.png) | ![Tiga pilihan, dua terpilih, dan Tambah tujuan terlihat](bukti-02b/kelompok-1/jalur-tujuan-360.png) | ![Tulis tujuan terlihat di samping judul](bukti-02b/kelompok-1/kosong-360.png) |

**Temuan utama.** Pada lebar 360 px ambang lama 372 px memaksa susunan vertikal. Sekarang tiga pilihan dan aksi tujuan masuk pada layar pertama. Batas bawah “Tambah tujuan” ada di y = 455 px, dengan batas gulir sebelum tab di y = 542 px. “Tulis tujuan” juga terlihat tanpa menggulir.

## Perbandingan visual

- Di paket referensi, `04_jalur_saya.png` berisi Detail Bidang. Komposisi tiga pilihan ada di `07_level_in.png`. Saya mengikuti isi gambar dan Arah Saya 01D. Buku menandai Melanjutkan Pendidikan, laptop untuk Bekerja, dan toko untuk Wirausaha. Pilihan jamak dan aksi Panduan tetap tersedia.
- `JalurSayaV2.tsx` menampilkan satu centang dan tulisan “Dipilih”. Setiap Panduan mempunyai nama aksesibel per jalur. Label panjang atau skala besar dapat memindahkan pilihan ke baris mendatar yang ditumpuk. Lencana tujuan turun ke bawah judul saat ruang menipis. Dalam keadaan ini pengguna perlu menggulir untuk mencapai aksi tujuan.
- `TabBarV2.tsx` memberi Langkah Saya ruang tambahan pada lebar efektif kecil. Saya mempertahankan kontras teks utama di `HalamanLangit`, pose maskot dan Poppins dari pekerjaan sebelumnya.

[390 px](bukti-02b/kelompok-1/jalur-390.png) · [Gelap](bukti-02b/kelompok-1/jalur-tujuan-390-gelap.png) · [Teks 130%](bukti-02b/kelompok-1/besar-360.png) · [Judul panjang](bukti-02b/kelompok-1/judul-360.png) · [Langkah Saya](bukti-02b/kelompok-1/langkah-saya-390-gelap.png) · [Tulis Tujuan](bukti-02b/kelompok-1/jalur-tujuan-tulis-390.png) · [Jejak Waktu](bukti-02b/kelompok-1/jejak-waktu-390.png)

![Jalur Saya pada 1280 × 800](bukti-02b/kelompok-1/jalur-1280.png)

## Verifikasi

- Chromium pada 360 × 640, 390 × 844 dan 1280 × 800 lulus untuk Panduan, buka dan tutup editor, pilih dan jeda Bekerja tanpa mengubah Melanjutkan Pendidikan, Perjalananmu, tautan dan filter Langkah, Tambah langkah, validasi tujuan kosong, Kembali, serta lipatan Sudah lewat dan tenggat pada Jejak Waktu.
- Tampilan terang dan gelap lulus pemeriksaan lebar halaman dan sasaran sentuh 48 px pada 10 ukuran. Pembesaran 130% disimulasikan di DOM. Perubahan pilihan memakai respons simulasi di browser.
- **77/77 tes terarah lulus.** Enam berkas di `server/tests` mencakup `jalur-saya-v2`, `jalur-tujuan-app`, `jejak-waktu-langkah-saya-v2`, `redesign-01d`, `redesign-02-kelompok1` dan `refinement-051`. Selector lama kini mewajibkan kelima gaya ubin ditemukan dan memeriksa potensi pemotongan fokus. Tes juga memeriksa tingkat H1/H2, aset dan pemisahan dua kontrol.
- [Hasil lintas kelompok, status Android dan batas pengujian](KELOMPOK-2-LAPORAN.md#hasil-pengujian). Penerimaan akhir masih menunggu PO.
