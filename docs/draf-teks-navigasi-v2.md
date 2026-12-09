# Draf teks: navigasi v2 dan Arah Saya (LANJUT_031)

> **Status: DRAF, belum disetujui Khalifa.** Teks ini hanya tampil bila build dibuat dengan `EXPO_PUBLIC_NAVIGASI_V2=1` (mati bawaan). `npm run periksa-gerbang-rilis` menahan build yang menyalakan saklar itu sampai teks ini disetujui lewat `docs/persetujuan-teks-rilis.json`. Belum ada yang ditandai disetujui.
> **Sumber di kode:** `lib/arahSaya.ts` dan `lib/navigasiV2.ts`. Tes `server/tests/navigasi-v2.test.js` memastikan batas maksimal 40 kata teks tetap per layar Arah Saya dan kecocokan dengan dokumen ini.
> **Nada:** `docs/draf-teks-alur-masuk-v2.md` — pendek, menenangkan, tanpa janji hasil, tanpa tekanan, tanpa klaim privasi baru.

## 1. Label navigasi v2 (K47, label tampilan saja)

Nama rute, kunci API, tabel, dan saklar tidak berubah.

| Teks | Letak | Sumber |
|---|---|---|
| Arah Saya | Tab 1 (wajib, `/arah-saya`) | DRAF |
| Jelajah | Tab 2 (`EXPO_PUBLIC_DISCOVER=1`, `/discover`) dan pintu besar Arah Saya | DRAF |
| Langkah Saya | Tab wajib (`/langkah-saya`), pintu besar Arah Saya, dan judul bilah atas | DRAF |
| Jejak Waktu | Tab wajib (`/jejak-waktu`) dan judul bilah atas | DRAF |
| Jalur Saya | Tab utama saat `EXPO_PUBLIC_JALUR_TUJUAN=1` (`/jalur-tujuan`), pintu besar Arah Saya, dan judul bilah atas | DRAF |
| Rekam Jejak | Pintu besar utama Arah Saya dan judul bilah atas `/portofolio` | DRAF |
| Akun | Tombol pendukung di kanan AppBar Mobile (`aria-label`: `Akun & Privasi`) membuka `/akun` | DRAF |
| Akun & Privasi | Item pendukung di Sidebar Desktop (`SidebarV2`), label tombol Akun Mobile, dan judul bilah atas `/akun` | DRAF |
| Profil Saya | Rute eksplorasi `/discover-profil` (saat `EXPO_PUBLIC_DISCOVER=1`) | DRAF |
| Navigasi utama | Label aksesibilitas `<nav>` pada `TabBarV2` dan `SidebarV2` | DRAF |
| Lewati ke konten utama | Skip link Web untuk lompat langsung ke `<main id="konten-utama">` | DRAF |
| Kembali | Label aksesibilitas tombol kembali bilah atas | DRAF |
| Tutup | Tombol tutup jendela pilih arah | DRAF |

## 2. Teks layar Arah Saya

Hitungan kata tetap per layar (kombinasi terpadat sesudah Sprint 01B: semua saklar menyala + jalur draf + belum ada tujuan + semua langkah selesai + Alat belajar terlipat): **32 kata** dari batas **40 kata** (di luar data milik siswa seperti nama, nama jalur, judul langkah, dan daftar Alat belajar saat dibuka).

| Bagian | Teks | Sumber |
|---|---|---|
| Sapaan (tanpa nama) | Halo | DRAF |
| Sapaan (dengan nama) | Halo, | DRAF |
| Arahku — judul | Arahku | DRAF |
| Arahku — belum memilih | Pilih arahmu | DRAF |
| Arahku — belum tahu | Masih eksplorasi, itu wajar. | DRAF |
| Arahku — aksi eksplorasi (saat Jalur Saya menyala; Core Journey 01, dibedakan dari Jelajah) | Kenali jalur | DRAF |
| Arahku — jalur pada tujuan belum dipilih (Core Journey 01) | Jalur X belum kamu pilih. | DRAF |
| Arahku — tombol pilih jalur (Core Journey 01, hanya atas ketukan siswa) | Pilih jalur ini | DRAF |
| Arahku — tujuan aktif lain (Core Journey 01) | N tujuan lain | DRAF |
| Arahku — tautan ubah | Ubah | DRAF |
| Arahku — label kartu tujuan (Sprint 01B, revisi PO) | Tujuan | DRAF |
| Arahku — belum ada tujuan (Sprint 01B, saat Jalur Saya menyala) | Belum ada tujuan. | DRAF |
| Arahku — aksi tulis tujuan (Sprint 01B) | Tulis tujuan | DRAF |
| Langkah berikutnya — tautan ke daftar lengkap (Sprint 01B) | Semua langkah | DRAF |
| Arahku — jalur draf/nonaktif | Belum bisa dipilih | DRAF |
| Langkah berikutnya — judul | Langkah berikutnya | DRAF |
| Langkah berikutnya — tambah langkah | Tambah langkah | DRAF |
| Langkah berikutnya — eksplorasi awal | Kenali 3 jalur setelah lulus | DRAF |
| Langkah berikutnya — kosong judul | Belum ada langkah | DRAF |
| Langkah berikutnya — kosong teks | Mulai pelan saja. | DRAF |
| Langkah berikutnya — tombol kosong (Discover menyala) | Jelajah | DRAF |
| Langkah berikutnya — tombol kosong (Discover mati) | Tambah langkah | DRAF |
| Langkah berikutnya — semua selesai, judul | Semua langkah selesai | DRAF |
| Langkah berikutnya — semua selesai, teks | Tambah lagi bila siap. | DRAF |
| Langkah berikutnya — ditunda, judul | Langkahmu sedang ditunda | DRAF |
| Langkah berikutnya — ditunda, teks | Aktifkan kapan pun siap. | DRAF |
| Langkah berikutnya — ditunda, tombol | Langkah Saya | DRAF |
| Langkah berikutnya — jalur seleksi belum dipilih | Pilih jalur seleksimu dulu | DRAF |
| Pintu Rekam Jejak — judul | Rekam Jejak | DRAF |
| Pintu Rekam Jejak — keterangan | Catat karya dan prosesmu. | DRAF |
| Pintu Jelajah — judul | Jelajah | DRAF |
| Pintu Jelajah — keterangan (Core Journey 01: dibedakan dari "Kenali jalur") | Lihat bidang dan profesi. | DRAF |
| Pintu Jalur Saya — judul | Jalur Saya | DRAF |
| Pintu Jalur Saya — keterangan | Atur tujuanmu. | DRAF |
| Pintu Langkah Saya — judul | Langkah Saya | DRAF |
| Pintu Langkah Saya — keterangan | Daftar langkahmu. | DRAF |
| Bagian sekunder (lipat) | Alat belajar | DRAF |
| Memuat (label pembaca layar) | Memuat Arah Saya | DRAF |
| Galat jaringan — judul | Belum bisa memuat | DRAF |
| Galat jaringan — pesan | Periksa sambunganmu, lalu coba lagi. | DRAF |
| Galat jaringan — tombol | Coba lagi | DRAF |

## 3. Nama fitur di dalam "Alat belajar" (memakai nama v1 yang sudah ada)

`Arsip Belajar`, `Latihan`, `Level-In`, `Ngobrol Bareng LANJUT`, `Jenjang Saya`, `Pilih Mapel`, `Eksplorasi Kampus`, `Cek Posisi`, `Gaya Belajar`, `Cerita Alumni`.

## 4. Yang perlu kamu periksa

1. **Label "Cek Posisi" di Alat belajar:** di v1 layar `/cek-posisi` sempat dinamai "Profil Saya", tetapi di v2 "Profil Saya" sudah menjadi tab ke-4. Untuk menghindari dua tempat bernama sama, butir di Alat belajar dan bilah atasnya memakai "Cek Posisi".
2. **Keterangan singkat di pintu besar:** dibuat 2–4 kata (`Catat karya dan prosesmu.`, `Lihat bidang dan profesi.`, `Atur tujuanmu.`, `Daftar langkahmu.`) agar seluruh layar Arah Saya tetap di bawah batas 40 kata saat keempat saklar menyala sekaligus.
3. **Label netral jalur draf:** memakai `Jalur belum tersedia` (lebih singkat dari v1 `Jalur yang kamu pilih (belum tersedia)` agar muat di chip).
