# Redesign 02, kelompok 1: Langkah Saya, Jalur Saya, Tulis Tujuan, Jejak Waktu

Tanggal: 16 Des 2026. Status: **menunggu review PO**. Belum di-commit, belum di-push.

## Yang berubah

| Area | Perubahan |
|---|---|
| Kerangka baru `components/screens/v2/HalamanLangit.tsx` | Pola Arah Saya 01D untuk halaman lain: langit bergradasi dengan sekolah, judul h1 dan satu kalimat di kiri, kelinci berwarna mengintip dari balik lembar putih bersudut 28, huruf Poppins. Kelinci hanya hiasan (bukan tombol, tanpa gelembung); pendamping interaktif tetap satu, di Arah Saya. |
| Pose kelinci | Langkah Saya `membaca`, Jalur Saya `eksplorasi`, Jejak Waktu `folder`, Tulis Tujuan tanpa kelinci (seperti acuan). |
| App bar mobile | Melayang transparan di atas langit pada kelima rute berlangit, berlatar langit setelah digulir (sama dengan Arah Saya). Tulis Tujuan: tombol kembali bundar di kiri; baris judul putih tidak dipasang karena judulnya sudah h1 di langit. Jelajah tidak ikut. |
| Langkah Saya | "Tambah langkah" pindah ke kepala langit sebagai aksi utama. Isi, filter, daftar, lipatan, dan dialog tetap. |
| Kartu | Sudut kartu halaman 16 menjadi 24 (standar kartu isi 01D). Baris pilihan formulir tujuan tidak diubah karena dipakai juga di Detail Bidang. |
| Huruf | Seluruh halaman Poppins. `Teks` kini mengganti Source Sans yang ditulis langsung di gaya (mis. teks tebal chip terpilih) dengan padanan Poppins, hanya di dalam GayaHurufV1. Arah Saya, app bar, dan tab tidak memakai gaya seperti itu, jadi tidak berubah. |
| Awan | Pada kepala yang lebih pendek, awan dan bintangnya menimpa ringkasan. Untuk halaman berlangit selain Arah Saya awan dipindah ke kanan, di belakang kelinci (`awanKanan`). Arah Saya tetap memakai gaya awan 01D. |
| Kartu jalur (desktop 3 kolom) | Judul "Melanjutkan Pendidikan" sempat terpotong di tengah kata karena Poppins lebih lebar. Lencana "Dipilih" kini turun ke baris berikutnya bila tidak muat. |

Teks tidak ditambah dan tidak diubah. Judul dan ringkasan memakai teks yang sudah ada. `docs/persetujuan-teks-rilis.json` tidak disentuh.

## Berkas

Diubah: `AppBarV2.tsx`, `AppShellV2.tsx`, `ArahSayaUI.tsx` (prop `awanKanan` saja), `LatarLangit.tsx`, `LangkahSayaV2.tsx`, `JalurSayaV2.tsx`, `JejakWaktuV2.tsx`, `components/v2/Teks.tsx`.
Baru: `HalamanLangit.tsx`, `server/tests/redesign-02-kelompok1.test.js`.
Tes lama disesuaikan karena mengunci struktur lama: `navigasi-049`, `redesign-01d`, `restore-v1-arah-saya` (kini mengunci struktur baru).
Tidak disentuh: backend, basis data, kontrak API, versi Expo, eas.json, konfigurasi build, berkas Jelajah (`JelajahV2`, `BidangV2`, `GridResponsifV2`, `JelajahUI`), paket acuan PO, master aset.

`KeadaanNonSiapV2` dan `FormTujuanV2` juga dipakai Detail Bidang. `KeadaanNonSiapV2` mendapat prop opsional `dalamLembar` (bawaan mati), jadi Detail Bidang tampil seperti semula.

## Gambar

- `gambar/banding-*.png`: sebelum, sesudah terang, sesudah gelap, dan mockup acuan (bukan target piksel) di 390 px.
- `gambar/sesudah_*`: 360x640, 412x915, 768x1024, 1280x800, dan 1280x800 gelap untuk keempat halaman.

## Pemeriksaan

| Pemeriksaan | Hasil |
|---|---|
| Web, rekaman klik 390 px | 29/29 lulus: tambah langkah membuka dan menutup (Escape), centang langkah dan kembalikan, filter, app bar berlatar saat digulir, Panduan, Tambah tujuan, pilih dan lepas jalur Bekerja, Perjalananmu, Langkah ke `/langkah-saya`, satu h1 per halaman, simpan kosong menampilkan validasi, tombol kembali ke `/jalur-tujuan`, Sudah lewat, rincian jadwal, tab, tanpa geser horizontal, konsol 0 galat |
| Web, rekaman klik 1280 px | 25/25 lulus (cek app bar dan tab mobile tidak berlaku di desktop) |
| Web, potret | 4 halaman x 7 ukuran dan mode, konsol 0 galat, lebar dokumen sama dengan layar |
| Kontras teks di langit | judul 14,31:1 (terang) dan 10,45:1 (gelap); ringkasan abu 4,51 sampai 4,77:1 (terang) dan 4,98 sampai 6,09:1 (gelap). Paling tipis 4,51:1, lulus AA tetapi tanpa sisa ruang |
| TypeScript | `tsc --noEmit` bersih |
| Tes terarah (18 berkas, 236 tes) | 230 lulus. 6 gagal yang sudah ada sebelum pekerjaan ini: path di luar repo (folder `LANJUT_App` berganti nama), `+not-found` memakai v2, regex lama `varian === 'h1'` di refinement-051, dan teks data Jejak Waktu kelas 12 yang kini 41 kata (`lib/jejakWaktuV2.ts`, tidak diubah) |
| Ekspor Android (`expo export`) | Berhasil, bundle hbc 11 MB. **Hanya kompilasi, bukan uji perangkat** |
| Perangkat Android | **Belum dicoba.** Tidak ada klaim lulus Android |

## Belum dikerjakan di kelompok ini (usulan, perlu keputusan PO)

- Acuan Jalur Saya memakai tiga ubin jalur ringkas, bukan kartu panjang berdeskripsi. Deskripsi jalur datang dari data. Mengubahnya ke ubin mengubah tata letak pilihan; tidak saya lakukan sebelum review.
- Keadaan kosong masih memakai maskot garis biru dalam lingkaran (keputusan PO 24 Nov, sama dengan Arah Saya).
- Label formulir Tulis Tujuan memakai skala `label` Poppins 20 pt dan terasa besar. Bisa diperkecil bila PO setuju.

## Risiko

- Dialog di halaman ini (tambah langkah, formulir tujuan, panduan) ikut berhuruf Poppins karena berada di dalam kerangka. Formulir yang sama di Detail Bidang tetap Source Sans sampai Jelajah dikerjakan.
- Kontras ringkasan abu di ujung atas langit terang tepat di ambang 4,5:1.
- Semua hasil adalah web dan kompilasi. Tata letak app bar melayang, safe area, dan gambar kelinci di Android belum dilihat di perangkat.

## Delivery Gate (antislop, ringkas)

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1 (mengikuti 01D). Design Read: halaman kerja siswa SMP/SMA, gaya Living Companion 01D.

| Aturan | Hasil | Bukti |
|---|---|---|
| R-02 em dash | LULUS | Tes baru memeriksa `HalamanLangit.tsx`; tidak ada teks baru |
| R-03 mobile | LULUS | 360 sampai 412 px tanpa geser horizontal; judul kartu tidak terpotong |
| R-17, R-18, R-36, R-38 klaim dan isi palsu | LULUS | Tidak ada angka, persen, lonceng, Ngobrol, atau teks baru |
| R-23 aset | LULUS | Hanya aset Objek-B dan kelinci yang sudah ada di registri 01D |
| R-24, R-26 kontrol mati | LULUS | Semua kontrol lama tetap berfungsi (rekaman klik); kelinci bukan tombol |
| R-25 kontras | LULUS | Paling tipis 4,51:1 |
| R-27 keadaan | LULUS | Memuat, galat, kosong tetap ada; Jalur Saya dan Tulis Tujuan kini menampilkannya di dalam lembar |
| R-32 papan ketik | LULUS | Escape menutup dialog; tombol kembali bundar bernama "Kembali" |
| R-33 skrip tambal | LULUS | Tidak ada skrip tambal di repo; perubahan ditulis di sumber |
| R-34 dua mode | LULUS | Terang dan gelap dipotret di 390 dan 1280 |
| R-35 dijalankan | LULUS | Rekaman klik 29/29 dan 25/25, konsol 0 galat |
| R-39 semantik | LULUS | Satu h1 per halaman; kelinci disembunyikan dari pembaca layar |
| R-11, R-12, R-14 | LULUS | Sudut 28 lembar dan 24 kartu, sama dengan 01D; bayangan tidak ditambah |
