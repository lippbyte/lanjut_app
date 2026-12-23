# Uji Expo Go, Redesign 01D (oleh Product Owner)

Disusun 16 Desember 2026. Khusus development internal dengan akun uji; jangan pakai data siswa asli.

**Status native: BELUM DIUJI. Native belum PASS.** Tidak ada HP yang tersambung saat pekerjaan ini. Kompilasi bundel Android berhasil, tetapi itu bukan hasil uji perangkat.

## Menjalankan

Perubahan 01D **belum di-commit**, jadi jalankan dari folder kerja yang ada (pekerjaan Jelajah yang belum di-commit ikut terbawa; layar Jelajah bukan objek penilaian).

```powershell
cd "d:\DATA ALIF\Project - Profesional\EDILAKSO Group\LANJUT - Project\LANJUT - App"

# jendela 1: database dan server API
docker compose -f docker-compose.dev.yml --env-file .env.dev.local up -d
npm run android:jelajah:server

# jendela 2: aplikasi (HP dan komputer di Wi-Fi yang sama)
npm run android:jelajah
```

Akun uji sama dengan `../EXPO-GO-FASE-1B.md`. Sandi diberikan di pesan serah terima, tidak di dokumen.

## Daftar cek D

HP: ______________ Android: ______ Layar (dp): ____ x ____ Tanggal: ______________

Isi `Lulus` hanya bila terlihat di HP.

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| D1 | Buka Arah Saya (`uji.redesign12`), mode terang | Sekolah di kanan atas, awan di kaki kepala, kelinci berwarna mengintip dari lembar putih; tidak ada gambar pecah, kotak abu, atau pinggiran kotor | |
| D2 | Perhatikan saat layar pertama kali dibuka | Kelinci naik sekali dan melambai sekali; tidak berulang | |
| D3 | Ketuk kelinci | Melompat kecil, panel pengaturan terbuka, kartu tidak bergeser | |
| D4 | Tekan tombol kembali Android saat panel terbuka | Panel menutup, aplikasi tidak keluar | |
| D5 | Ketuk "Matikan petunjuk", tutup aplikasi, buka lagi | Gelembung tidak muncul; kelinci tetap ada | |
| D6 | Gulir ke bawah lalu ke atas | App bar berlatar langit saat digulir, transparan di puncak; status bar terbaca; tidak ada isi menembus logo | |
| D7 | Perhatikan jarak atas pada HP berponi | Logo dan tombol profil tidak tertutup status bar | |
| D8 | Buka Langkah Saya, tandai satu langkah selesai, kembali ke Arah Saya | Kelinci memegang piala, melompat, gelembung "Satu langkah selesai." | |
| D9 | Nyalakan "Hapus animasi" di Android, buka lagi, ketuk kelinci | Tidak ada gerak; panel tetap terbuka | |
| D10 | Mode gelap | Langit navy, sekolah redup, teks terbaca, tidak ada kotak terang di sekitar gambar | |
| D11 | Huruf sistem terbesar | Sapaan dan gelembung tidak bertumpuk; kartu aksi bisa digulir sampai terlihat penuh. Catat bila label tab terpotong di tengah kata | |
| D12 | Buka halaman lain lalu kembali beberapa kali | Gambar tidak berkedip atau terlambat muncul | |
| D13 | Bandingkan dengan `01_arah_saya.png` | Catat: apa yang masih terasa jauh? | |

Untuk D8: langkah benar-benar ditandai selesai di basis data dev. Buka tandanya lagi sesudah menguji.

Kirim: daftar cek ini dan satu tangkapan layar per `Gagal`.
