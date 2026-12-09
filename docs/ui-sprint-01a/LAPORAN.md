# UI Sprint 01A: perbaikan perilaku Arah Saya

Tanggal: 8 Desember 2026. Status: **menunggu review Product Owner.** Belum di-commit.

## Ringkasan

- Tiga perbaikan P0 (A langkah berikutnya, B "Belum tahu", C gagal jaringan) sudah jalan dan diuji di web mobile (390 px) dan desktop (1280 px) dengan API serta database lokal.
- **Android belum diuji.** Tidak ada perangkat terhubung (`adb devices` kosong). Uji Android masih tertunda.
- Ada teks baru berstatus DRAF yang perlu persetujuan (lihat bagian 5).
- Tidak ada redesign P1, fitur baru, perubahan skema, konfigurasi produksi, kebijakan privasi, atau berkas persetujuan rilis.

Branch `lanjut-ui-01a-arah-saya`, dibuat dari `origin/lanjut-v2-dev` (`284495e`). Dasar ini lebih baru daripada yang dipakai [laporan baseline](../ui-baseline-01/LAPORAN.md) (`b3cd10d`): ada tambahan LANJUT_119, 100, dan 120. Saklar mengikuti profil `tester-v2`.

## 1. Sebelum dan sesudah

Semua bug "sebelum" direproduksi pada kode asli sebelum ada perubahan.

### A. Langkah berikutnya

![Isi rekomendasi saat tidak ada langkah aktif](screenshots/ringkasan/A-isi-rekomendasi.png)

![Sesudah rekomendasi diketuk](screenshots/ringkasan/A-setelah-ketuk.png)

| Uji | Sebelum | Sesudah |
|---|---|---|
| A1 Satu saran jalur sudah selesai | Saran yang selesai muncul lagi | Saran berikutnya yang belum pernah disimpan |
| A2 Ada langkah aktif, diketuk | Mendarat di Langkah Saya, langkahnya tidak terlihat | Langkah di urutan pertama, berbingkai, berlabel "Langkah berikutnya". Sesudah dicentang, rekomendasi berganti |
| A3 Tujuan belum punya langkah | Halaman umum, tidak ada jendela | Jendela tambah terbuka, tujuan itu sudah terpilih. Muat ulang tidak membukanya lagi |
| A4 Semua langkah selesai | Saran pertama (sudah selesai) disarankan lagi | "Semua langkah selesai" dan tombol "Tambah langkah" |
| A5 Sisa langkah hanya yang ditunda | Langkah yang ditunda disarankan | "Langkahmu sedang ditunda"; tombolnya membuka bagian Ditunda di atas |
| A6 Butir daftar periksa kelas 12 | Butir tidak terlihat setelah diketuk | Kartu menulis "Pilih jalur seleksimu dulu"; setelah dipilih, butirnya di urutan pertama dan terlihat |
| A7 Jadwal sekolah SMP | Jadwal jauh di bawah daftar | Jadwal naik ke atas dan ditandai |
| A8 Tahapan linimasa | Tidak diuji | Jejak Waktu terbuka dengan rincian tahapan itu |

### B. "Belum tahu"

![Sesudah menyimpan Belum tahu](screenshots/ringkasan/B-belum-tahu.png)

| Uji | Sebelum | Sesudah |
|---|---|---|
| B1 Simpan "Belum tahu" | Tetap "Pilih arahmu" sampai halaman dimuat ulang | Langsung "Masih eksplorasi, itu wajar.", sama setelah muat ulang |
| Eksplorasi | Tidak ada | "Eksplorasi jalur" membuka Jalur Saya |
| Mengubah arah | | "Ubah" lalu pilih "Bekerja": tersimpan di server |

### C. Kegagalan jaringan

![Gagal memuat](screenshots/ringkasan/C-gagal-jaringan.png)

| Uji | Sebelum | Sesudah |
|---|---|---|
| C1 Pilihan jalur gagal dimuat | Siswa yang sudah punya jalur ditanya ulang "Ke mana setelah lulus?" | "Belum bisa memuat" dan "Coba lagi". Sesudah dicoba lagi, jalur tampil |
| C2 Semua data gagal | Layar tanya jalur dulu, galat baru sesudahnya | Langsung layar galat |
| C3 Gagal saat memuat ulang | Layar tanya jalur menutupi aplikasi | Layar galat di Arah Saya, navigasi tetap bisa dipakai |
| C4 Offline | Kerangka memuat tanpa akhir | Layar galat; pulih sendiri saat tersambung |
| C5, C6 Rute jalur ditolak (403) | "Ubah" lalu "Lanjut" menimpa jawaban tersimpan, kembali "Pilih arahmu" | Jawaban tersimpan tetap. Bila pilihan tidak terbaca, bagian Arahku disembunyikan, bukan dianggap kosong |

Hasil mentah: [390 px](hasil-sesudah-390.json), [1280 px](hasil-sesudah-1280.json), [linimasa](hasil-sesudah-A8-linimasa-390.json). Gambar asli di `screenshots/sebelum/`, `screenshots/sesudah/`, `screenshots/sesudah-gelap/`. Hasil mentah "sebelum" hanya tersimpan untuk sebagian skenario; sisanya dibuktikan tangkapan layar.

## 2. Pengujian

| Pemeriksaan | Hasil |
|---|---|
| `tsc --noEmit` | Lolos |
| Seluruh tes server | Sesudah: 1604 tes, 1555 lolos, 48 gagal, 1 dilewati. Sebelum: 1599, 1550 lolos, 48 gagal, 1 dilewati |
| Tes baru `server/tests/arah-saya-01a.test.js` | 5 lolos |
| Integrasi API dan penyimpanan | Jalur dan centang terbaca kembali dari server; tanda "Belum tahu" di perangkat tidak ditulis atau diturunkan oleh respons gagal |
| Regresi v2 | Tambah manual, centang, tunda, saringan tujuan, Jejak Waktu tanpa parameter: sesuai, tanpa galat konsol |
| Regresi v1 (saklar v2 mati) | Beranda dan Daftar Periksa: centang dan pilihan kelas/jalur bertahan sesudah muat ulang, tanpa galat konsol |
| Mode gelap | Diperiksa untuk A2, A6, A7, B1, C1 |
| Lebar 360 px | "Belum tahu", sorotan berjudul panjang, semua selesai: tanpa gulir mendatar; dua tautan baru setinggi 44 px |
| Keyboard | "Ubah", "Eksplorasi jalur", dan kotak centang sorotan tercapai dengan Tab (fokus terlihat) dan jalan dengan Enter atau Spasi; Escape menutup jendela arah |

48 tes yang gagal sudah gagal sebelum perubahan, dengan daftar yang sama persis. Sebagian besar (41) mencari folder di luar repo aplikasi.

**Run tes penuh tidak selalu selesai.** Dari empat run sesudah perubahan, dua selesai dan dua berhenti di titik yang sama. Pada satu yang sempat diperiksa, yang diam adalah `samarkan-patch-040` dan `server-hapus-samarkan-035`; dijalankan sendirian keduanya selesai dalam 29 detik. Angka di atas dari run terakhir yang selesai, pada kode akhir. Penyebab macetnya belum diketahui; sprint ini tidak mengubah kode server.

## 3. Berkas yang diubah

| Berkas | Perubahan |
|---|---|
| `lib/arahSaya.ts` | Saran tidak mengulang; konteks untuk tiap rekomendasi; keadaan kosong menurut sebabnya; keadaan "tidak diketahui" |
| `lib/tandaArah.ts`, `hooks/useArahV2.ts` | Gagal memuat tidak memunculkan layar tanya; tanda tersimpan dibagi antar layar dan tidak diturunkan |
| `hooks/useArahSaya.ts` | Saringan daftar periksa disamakan dengan Langkah Saya; offline jadi galat, bukan memuat terus |
| `hooks/useProfilLokal.ts` | Tetap terbaca saat offline (dipakai juga oleh v1) |
| `lib/langkahSayaV2.ts` | Butir sorotan naik ke urutan pertama |
| `components/screens/v2/ArahSayaV2.tsx` | Aksi "Belum tahu"; kartu membawa konteks |
| `components/screens/v2/LangkahSayaV2.tsx` | Menerima konteks: sorotan, jendela tambah, bagian Ditunda |
| `components/screens/v2/JejakWaktuV2.tsx` | Membuka rincian yang dituju |
| `docs/draf-teks-navigasi-v2.md` | Teks baru dicatat sebagai DRAF |
| `server/tests/` | Satu berkas baru, dua disesuaikan |

## 4. Perubahan tata letak yang perlu diketahui

Hanya berlaku saat siswa datang dari kartu rekomendasi: kartu progres di Langkah Saya turun ke bawah daftar, dan bagian Jadwal atau Ditunda naik ke atas. Tanpa itu, sasarannya tertutup bilah tab di layar 390 x 844. Dibuka dari bilah tab, tata letak Langkah Saya tidak berubah.

## 5. Teks baru, perlu persetujuan

| Teks | Tampil saat |
|---|---|
| Masih eksplorasi, itu wajar. | "Belum tahu" (menggantikan "Belum memilih jalur. Eksplorasi dulu.") |
| Eksplorasi jalur | "Belum tahu" |
| Semua langkah selesai / Tambah lagi bila siap. | Semua langkah selesai |
| Langkahmu sedang ditunda / Aktifkan kapan pun siap. | Sisa langkah ditunda |
| Pilih jalur seleksimu dulu | Butir daftar periksa, jalur seleksi belum dipilih |

Tombol saat belum ada langkah (Jelajah mati) berubah dari "Langkah Saya" menjadi "Tambah langkah". Kombinasi terpadat kini 39 dari batas 40 kata. `docs/persetujuan-teks-rilis.json` tidak disentuh.

## 6. Masalah yang masih terbuka

1. **Android (Expo Go) belum diuji.**
2. "Belum tahu" disimpan di perangkat saja. Di HP lain atau sesudah data app dihapus, siswa ditanya sekali lagi (sudah diterima di LANJUT_030).
3. Di web, menyimpan atau mencentang saat offline tertahan tanpa pesan sampai tersambung. Di luar P0, tidak diubah.
4. Aplikasi native belum memuat ulang data saat kembali ke depan.
5. A7 diuji dengan saklar jadwal sekolah dinyalakan di database uji, dan A8 dengan satu tahapan ditandai terverifikasi sementara (semua tahapan dev berstatus belum diverifikasi).
6. Pada jendela pilih arah, tepi bawah tombol "Tutup" tampak terpotong. Kode jendela itu tidak saya ubah.
7. Penyebab run tes penuh yang kadang macet (bagian 2).

## 7. 805 berkas terhapus di repo induk (hanya diperiksa)

Tidak ada yang dipulihkan, dihapus, atau di-commit.

| Keberadaan isi | Jumlah |
|---|---|
| Berkas identik ada di tempat lain di disk | 314 |
| Ada di riwayat git repo `LANJUT - App` | 148 |
| Identik di dalam `taskv1 - old.zip` (semuanya `docs/`) | 156 |
| **Hanya ada di git repo induk** (`4ae0722`, sama dengan `origin/main`) | 187 |

187 berkas itu: `landing` 90, `MVP-PWA` 35, `LANJUT UI mockups` 29, `LandingPage` 23, `Wireframe-low fidelity` 9, `design` 1.

Penyebab yang paling cocok dengan bukti: folder ditata ulang (repo `lanjut_app` dan `lanjut_landpage` dipisah mulai 29 Oktober 2026), lalu folder lama hilang dari disk sekitar 30 November sampai 2 Desember tanpa commit di induk. Reflog tidak menunjukkan reset atau checkout. Siapa yang menghapus tidak bisa diketahui, dan berkas yang dulu tidak dilacak di folder itu tidak bisa diverifikasi.

**Perlu keputusan Product Owner:** apakah 187 berkas itu memang boleh hilang dari disk.
