# UAT Expo Go · Kelompok 3

Android fisik dan iOS fisik **UNVERIFIED**. Isi hasil hanya dari perangkat nyata. Gunakan akun sintetis dan layanan development internal. Jangan catat OTP, sandi, token, alamat asli atau data siswa pada bukti.

## Menyiapkan pengujian

1. Gunakan folder kerja `LANJUT - App` dengan perubahan lokal 03. HEAD saja belum memuat perubahan ini. Catat perangkat, OS, versi Expo Go, ukuran layar, skala teks dan tanggal.
2. Siapkan Expo Go yang kompatibel dengan SDK 57. Gunakan Wi-Fi privat yang sama. Pastikan layanan uji lokal sudah tersedia sesuai [panduan pilot 01D](../redesign-01/fase-1d/EXPO-GO-FASE-1D.md). Pastikan alamat API adalah milik lingkungan uji.
3. Jalankan `npm run android:jelajah` di folder aplikasi. Peluncur pilot yang sudah ada memulai Expo Go lewat LAN. Pindai QR dari Expo Go di Android atau Kamera di iOS. Jika SDK tidak didukung atau koneksi LAN terhalang, catat sebagai terblokir. Jangan mengubah SDK, saklar atau alamat ke produksi.
4. Gunakan perangkat uji tanpa sesi atau keluar lebih dulu. Untuk uji pembukaan pertama, mulai ulang aplikasi tanpa sesi tersimpan. Ulangi dalam mode terang dan gelap. Aktifkan pengurangan gerak sebelum membuka aplikasi untuk satu putaran.
5. Peluncur lokal meniadakan konfigurasi Google. Untuk verifikasi OAuth yang berhasil, gunakan lingkungan uji yang sudah dikonfigurasi untuk callback resmi. Jika tidak tersedia, catat belum diuji. Hal yang sama berlaku untuk OTP tanpa kotak masuk uji yang diizinkan.

## Daftar cek

| ID | Tindakan dan kriteria lulus | Android | iOS |
|---|---|---|---|
| 01 | Mulai dingin, buka ulang dengan sesi. Pembuka tidak berulang saat koneksi lambat. Tidak ada kilatan form saat sesi pulih. | — | — |
| 02 | Periksa notch, status bar dan area gestur bawah. Geser tiga kartu dan putar layar. Isi aktif, pose dan titik konsisten. Mulai, Lewati dan Masuk menuju tujuan yang benar. | — | — |
| 03 | Pada Android gunakan Back dari kartu kedua, langkah daftar, kode, email dan modal. Kembali satu tahap, modal menutup lebih dulu, tidak ada pengiriman ulang. Pada iOS cek kontrol kembali di layar. | — | — |
| 04 | Masuk, cek urutan Berikutnya, tampil/sembunyi sandi, papan ketik email dan angka, autofill dan gulir saat keyboard terbuka. Tidak ada input atau pesan yang tertutup permanen. | — | — |
| 05 | Gunakan akun uji salah, jaringan lambat, lalu putus dan sambung. Nilai form tetap ada saat ada galat, ketukan ganda tidak menggandakan operasi, coba lagi berhasil. | — | — |
| 06 | Coba daftar di bawah 18 dan 18+, SMP dan SMK. Periksa wali, centang privasi, Draf, versi dan isi lengkap. Kembali satu langkah, ringkasan benar, email boleh kosong. | — | — |
| 07 | Dengan email uji coba OTP daftar dan masuk, kirim ulang, salah, kedaluwarsa, ubah data lalu berhasil. Pastikan respons sesuai kejadian. | — | — |
| 08 | Coba akun lama yang wajib mengganti sandi atau melengkapi kelas dan jenis. Coba Keluar. Tidak ada cara melompati gerbang wajib. | — | — |
| 09 | Pilih dua jalur, lalu uji Belum tahu pada akun lain. Eksplorasi menghapus pilihan lain dan Arah Saya dapat dibuka tanpa tujuan final. | — | — |
| 10 | Coba Tetap masuk aktif dan nonaktif, tutup proses, buka ulang. Periksa sesi kedaluwarsa, logout, dan ganti akun tanpa melihat data akun sebelumnya. | — | — |
| 11 | Gunakan TalkBack atau VoiceOver, skala teks 130% dan ukuran lebih besar. Fokus mengikuti urutan baca, dekorasi tidak dibaca, label, status, galat dan tindakan tetap jelas. | — | — |
| 12 | Dengan pengurangan gerak aktif tidak ada animasi berulang atau pergeseran otomatis yang mengganggu. Periksa Poppins dan area sentuh minimal 48 dp pada layar kecil. | — | — |
| 13 | Jika tersedia, uji Google berhasil, batal, kembali dari browser dan callback gagal. Tidak ada fragmen sensitif yang tersisa di bukti. | — | — |

Untuk temuan, catat ID, perangkat, langkah, harapan, hasil aktual dan tangkapan yang aman. Pemblokir login, persetujuan atau paparan akun lain harus diteruskan untuk evaluasi. Tidak ada izin rilis dari UAT ini.
