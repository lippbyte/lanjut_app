# Hasil tes Kelompok 3

16 Desember 2026 · [Laporan](LAPORAN.md) · [Galeri](BUKTI-VISUAL.md) · [Matriks mentah](bukti/audit.csv)

## Pemeriksaan lokal

| Pemeriksaan | Hasil |
|---|---|
| TypeScript | `node node_modules/typescript/bin/tsc --noEmit --pretty false` selesai dengan kode 0 |
| Suite terarah | 143/143 lulus, 0 dilewati, termasuk lima tes baru di `redesign-03.test.js` |
| Pembanding 14 berkas | Sebelum dan sesudah sama, 168/174 lulus, 6 gagal, 0 dilewati. Nama keenam tes gagal dibandingkan langsung. Dua suite saling tumpang tindih. |
| Kontras | `node server/tools/kontras-token.js` lulus 45/45 pasangan terang dan 45/45 gelap. Ini audit token. Tampilan langit dan teks juga ditinjau secara visual. |
| Expo export lokal | Web berhasil. Android dan iOS menghasilkan bundel Hermes masing-masing sekitar 11 MB dan 10 MB. Tidak ada instalasi atau proses rilis. |
| Isolasi | `git diff --check` lulus, indeks kosong, keempat hash Jelajah cocok. JSON kebijakan tetap identik dengan HEAD. |

Dari folder aplikasi, gunakan konfigurasi uji lokal yang tersedia. Tidak perlu menyalin isi berkas lingkungan ke laporan.

```powershell
function Invoke-UjiLayarLanjut([string]$daftar) {
  $berkas = $daftar.Split(' ') | ForEach-Object { "server/tests/$_.test.js" }
  node --env-file=server/.env --test --test-concurrency=1 --test-reporter=tap @berkas
}
Invoke-UjiLayarLanjut 'persetujuan-orang-tua-041 google-masuk-app sandi-baru-app responsif-web-045 web-fungsional-046 navigasi-v2 navigasi-049 refinement-051 perbaikan-mode-gelap-039 perbaikan-kritis-048 restore-v1-arah-saya redesign-02-kelompok2 pembuka-kelinci redesign-03'
Invoke-UjiLayarLanjut 'alur-masuk-v2 onboarding persetujuan-orang-tua-041 google-masuk-app sandi-baru-app responsif-web-045 web-fungsional-046 navigasi-v2 navigasi-049 refinement-051 perbaikan-mode-gelap-039 perbaikan-kritis-048 restore-v1-arah-saya redesign-02-kelompok2'
```

### Enam kegagalan yang sudah ada

- Tiga pemeriksaan dalam `alur-masuk-v2.test.js` memindai seluruh layar v2. Pola rute persetujuan mengenai `TampilanAkunV2.tsx`, pemeriksaan teks langsung mengenai konfirmasi hapus di `ProfilEksplorasiV2.tsx`, pemeriksaan jarak mengenai `gap: 6` di `BidangV2.tsx` yang dilindungi. Ketiga pemeriksaan dan ketiga layar itu dibiarkan apa adanya.
- Tiga tes kesetaraan cerita v1 di `onboarding.test.js` membutuhkan `MVP-PWA/onboarding.html` dan `docs/salinan-teks-lanjut.md` di direktori induk. Keduanya tidak tersedia. Kesetaraan dengan PWA lama belum terbukti.

Tes yang awalnya mewajibkan pemanggil v1 untuk teks lengkap disesuaikan dengan satu komponen dua tema. Tes memeriksa impor sumber, paragraf, butir, ringkasan, centang dan versi. Deteksi kontras di `server/tools/audit-siap-tester.js` sekarang mengenali komponen yang langsung dirender di modal dan menolak pemanggil v1. Nilai kontras dan ambang lulus tetap. Tes sumber membantu mengunci struktur, sementara interaksi berikut dijalankan di browser.

## Browser

Chrome melalui Playwright, ekspor Expo web lokal, konteks bersih dengan preferensi tema dan gerak. Permintaan API dicegat dengan respons sintetis. Tidak ada akun nyata, pesan email terkirim atau transaksi dengan layanan produksi. Skenario 401, 503 dan jaringan putus memang menghasilkan kesalahan permintaan di konsol.

| Jalur | Hasil teramati |
|---|---|
| Pengantar | Dari akar, geser sentuh sintetis ke kartu kedua. Panah layar dan keyboard, fokus Mulai pada kartu terakhir, kembali, Lewati dan dua tujuan bekerja. Kartu kedua bertahan saat lebar berubah dari 360 ke 1024 lalu 375 dengan gerak normal. |
| Masuk sandi | Kosong memfokuskan nama, Enter menuju sandi, tombol mata mengubah dan memulihkan penyamaran. Respons salah ditunda 1,15 detik. Saat jaringan putus kedua nilai tetap sama. |
| Masuk email | Kode pendek ditolak, kirim ulang, ganti email menjaga alamat, verifikasi enam angka berhasil. Dua jalur terpilih menghasilkan dua permintaan penyimpanan. |
| Daftar tanpa email | Belum 18, centang wali, galat akun, kembali dari email masih ada nama. Wajib centang kebijakan. Baca lengkap membuka judul, Draf dan versi. Tab dan Shift+Tab tetap di dialog, Esc menutup. Kelas 11 menampilkan jenis SMK. Permintaan yang diputus dapat diulang dari ringkasan. |
| Daftar dengan email | Tautan langsung daftar, usia 18+, SMP kelas 8, tanpa langkah jenis. Ubah data, kirim ulang, kode pendek, lalu satu verifikasi ke gerbang arah. |
| Pengelolaan sesi | Muat ulang saat tersimpan kembali ke Arah Saya. Simulasi 401 pada pemeriksaan profil menghapus token dan menampilkan pesan sesi berakhir. Saat Tetap masuk dimatikan, token dan profil tidak ada di penyimpanan lokal setelah masuk dan muat ulang kembali ke Masuk. Keluar dari gerbang sandi memanggil logout dan tetap keluar sesudah muat ulang. |
| Akun lama dan Google | Sandi wajib diuji kosong dan valid, kemudian kelas serta jenis masing-masing tersimpan lewat satu PATCH. Callback tanpa hasil sah kembali ke Masuk. Login Google sungguhan belum diuji. |
| Arah | Belum tahu melanjutkan ke Arah Saya tanpa POST jalur. Simulasi daftar jalur gagal 503, Coba lagi, daftar kosong lalu Lanjut berhasil. |
| Responsif | 4 layar × 7 ukuran × 2 tema, 56/56 memiliki satu H1 aksesibel, Poppins dan CTA utama setinggi 48 px dalam viewport. Tidak terdeteksi target interaktif terukur di bawah 48×48 atau luapan horizontal halaman. Di belakang gerbang, navigator dapat tetap memasang judul kedua yang tersembunyi. Penghitungan akhir menggunakan peran yang bisa diakses. |
| Aksesibilitas | Mayoritas skenario dengan reduced motion, pengantar juga dicoba pada gerak normal. Pembesaran 130% lewat ukuran dan tinggi baris DOM di 360×640 masih memungkinkan masuk, pilih eksplorasi dan simpan. Pada tinggi 410 px ilustrasi form disembunyikan dan tombol bisa dicapai dengan gulir. |

Empat layar yang diukur adalah pengantar, masuk, usia dan arah. Form panjang, galat dan ukuran huruf besar dapat memerlukan gulir. Hasil ini tidak memverifikasi Safari, Firefox, server autentikasi, pengiriman OTP, OAuth eksternal, biometrik, penyimpanan aman OS atau interaksi perangkat fisik. [Prosedur UAT](UAT-EXPO-GO.md).
