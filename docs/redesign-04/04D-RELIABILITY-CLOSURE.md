# 04D Reliability Closure

17 Desember 2026. **Rekomendasi CONDITIONAL GO untuk penerimaan teknis Kelompok 4.** Skenario browser yang diuji lulus dengan API sintetis. Persistensi server nyata dan perangkat fisik masih menunggu lingkungan yang terverifikasi. Pengujian dilakukan dalam workflow implementasi yang sama dan bukan review independen.

## Matriks skenario

| ID | Status | Bukti dan batas |
|---|---|---|
| R1 Gagal simpan langkah | PASS | Respons 503 tidak menghasilkan pesan satu langkah ditambahkan. Pilihan tetap tercentang dan coba ulang berhasil. Pada dua langkah dengan kegagalan parsial, satu tersimpan, pilihan yang gagal tetap tercentang, dan percobaan ulang hanya mengirim yang belum berhasil. |
| R2 Sesi kedaluwarsa | PASS | Respons 401 `SESI_KEDALUWARSA` pada pembacaan kartu dan penyimpanan langkah mengarahkan ke Masuk dengan pesan sesi berakhir. Nilai penyimpanan sintetis yang tidak terkait sesi tetap ada. State formulir setelah keluar dan masuk ulang belum diuji. |
| R3 Offline | PASS | Kegagalan jaringan saat mengambil kartu menghasilkan galat dan Coba lagi. Jaringan dipulihkan lalu Kuliner muncul. Gagal mengirim langkah mempertahankan centang dan percobaan ulang berhasil. Browser menggunakan abort koneksi yang disimulasikan. |
| R4 Respons tidak lengkap | PASS untuk kasus yang diuji | Sebelum perbaikan, objek sebagai daftar kartu, tujuan tanpa array, tujuan dengan elemen null dan objek sebagai daftar langkah menyebabkan crash. Sesudah perbaikan, masing-masing menghasilkan galat yang dapat dicoba ulang. Array kartu berisi null atau string ditolak, kartu tanpa ringkasan disaring, dan data valid muncul saat dicoba ulang. Ini bukan pembuktian semua kemungkinan payload rusak. |
| R5 Loading lambat | PASS | Respons kartu ditunda enam detik, placeholder memiliki label aksesibel Memuat Jelajah dan data muncul setelah respons. Simulasi dua klik saat POST langkah tertunda tiga detik menghasilkan satu permintaan. |
| R6 Langkah selesai | PASS | Langkah sintetis ditandai selesai melalui PUT simulasi. Setelah membuka Arah Saya, langkah selesai tidak muncul sebagai langkah berikutnya. |
| R7 Persistensi server nyata | NOT VERIFIED | Tidak ada API development yang terdeteksi mendengarkan port 4000. Ada PostgreSQL lokal mendengarkan 5432, tetapi identitas, isi dan isolasinya belum dipastikan. Tidak ada koneksi atau penulisan ke database tersebut. Perjalanan dan reload yang lulus pada 04C memakai respons sintetis di memori, sehingga tidak membuktikan persistensi database atau logout/login nyata. |

## Temuan dan perbaikan

P1 berupa crash saat respons daftar atau tujuan tidak memenuhi bentuk yang dibutuhkan diperbaiki pada `hooks/useJelajahV2.ts`, `hooks/useJalurSayaV2.ts` dan `hooks/useButirPribadi.ts`. Data rusak ditolak sebagai galat yang bisa dipulihkan melalui Coba lagi. Pemeriksaan mencakup bentuk daftar dan field dasar yang digunakan pada tujuan dan langkah. Perubahan ini tidak mengubah endpoint, payload yang dikirim, status persetujuan atau aturan bisnis. Ketiga hook digunakan oleh layar lain juga, sehingga regresi lintas layar tetap perlu diperhatikan.

Tidak ada P0 yang ditemukan pada skenario yang diuji. Kategori tiga kegagalan tes lama tetap terbuka sebagai P2 dalam [04C](04C-TECHNICAL-QA.md). Data server yang benar-benar rusak dalam bentuk lain masih memerlukan pengujian lebih lanjut.

## Regresi dan keamanan Git

- TypeScript `tsc --noEmit` lulus. Ekspor web lokal lulus. Alur sintetis Jelajah → Bekerja → tujuan → langkah → Arah Saya dan deteksi duplikat lulus setelah perbaikan.
- Tes terarah 132 kasus menghasilkan 129 lulus dan tiga gagal. Tiga kegagalan tetap pada pemeriksaan lintas layar `alur-masuk-v2.test.js` yang dicatat 04C, tanpa tambahan kegagalan.
- `git diff --check` untuk tiga hook lulus. Branch `lanjut-ui-01b-arah-saya`, HEAD `3df9966e3f217168c35c2fbd81d62589eabc6371`. Working tree sudah berisi perubahan 01D–04C dan pekerjaan Jelajah sebelumnya. Edit 04D dilakukan terarah pada tiga hook tersebut. Tidak dilakukan commit, push, merge, stash, reset atau deploy.
- R1–R6 menggunakan respons sintetis, tanpa menyimpan data siswa atau menghubungi server produksi. Tidak dilakukan perubahan backend, schema database, SDK atau feature flag.

## Risiko tersisa

Android/iOS fisik, TalkBack, VoiceOver, kondisi jaringan perangkat nyata dan persistensi server nyata **UNVERIFIED**. Validasi belum mencakup setiap field dan setiap bentuk payload yang mungkin rusak. Sebelum penerimaan penuh, jalankan R7 pada API dan database development yang isolasinya dapat dibuktikan menggunakan akun sintetis, termasuk reload dan logout/login. Tiga pemeriksaan baseline juga memerlukan peninjauan pemilik tes.
