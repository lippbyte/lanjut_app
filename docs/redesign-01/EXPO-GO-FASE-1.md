# Uji Expo Go untuk Redesign 01, Fase 1 (oleh Product Owner)

Disusun 15 Desember 2026. Khusus development internal dengan akun uji; jangan pakai data siswa asli.

**Status: belum pernah dijalankan di HP.** Tidak ada perangkat atau emulator di komputer tempat ini disiapkan. Hasil di
`FASE-1-LAPORAN.md` adalah hasil **web** (Chromium, 360 dan 390 lebar). Tidak ada klaim Android lulus.

## Yang sudah dibuktikan dari komputer

- Kode Fase 1 lolos pemeriksaan tipe (`tsc --noEmit`) dan tes terarah (lihat laporan).
- Tampilan web setara sudah difoto dan dibandingkan dengan `01_arah_saya.png` (`gambar/fase1/`).
- Bundel Android Fase 1 **belum** disusun dalam sesi ini; itu bukti kompilasi, bukan bukti tampilan, dan tidak menggantikan uji di HP.

## Cara menjalankan

Pasang Expo Go SDK 57 dan atur jaringan/firewall sesuai [panduan Android](../jelajah-02/ANDROID-EXPO-GO.md). Dua jendela PowerShell di folder app:

```powershell
# Jendela 1: database dan server (tunggu tulisan TERBUKA DI JARINGAN LOKAL)
docker compose -f docker-compose.dev.yml --env-file .env.dev.local up -d
npm run android:jelajah:server

# Jendela 2: aplikasi (memeriksa server dulu, lalu menampilkan QR)
npm run android:jelajah
```

Di HP: buka `http://<IP-komputer>:4000/health` (harus `{"ok":true}`), lalu Expo Go > Scan QR code.

Catatan: working tree komputer ini juga memuat perubahan Jelajah milik pekerjaan lain yang belum di-commit; Expo Go akan
menjalankan keduanya. Bagian Jelajah bukan objek penilaian di sini.

## Daftar cek Fase 1

HP: ______________ Android: ______ Tanggal: ______________ Mode: terang / gelap

| No | Lakukan | Harus terjadi | Lulus? |
|---|---|---|---|
| 1 | Masuk dengan akun uji yang punya jalur, tujuan, dan dua langkah | Arah Saya tampil | |
| 2 | Lihat kepala | Gradien biru, sapaan "Halo, ..." besar, awan di kanan, maskot putih di lingkaran navy dengan gelembung "Satu langkah kecil dulu." | |
| 3 | Lihat huruf | Poppins (bulat, geometris). Bila huruf sistem, font belum termuat di native: foto dan laporkan | |
| 4 | Lihat lembar putih | Sudut atas bulat besar menimpa kepala; kartu Tujuan memuat batang progres dan "0/2 langkah" sebaris | |
| 5 | Lihat kartu **Langkah berikutnya** | Satu-satunya kartu berwarna penuh; utuh di atas tab bar **tanpa menggulir** pada HP layar kecil (catat tinggi layar HP) | |
| 6 | Lihat tab bar | Kapsul putih melayang dengan bayangan lembut; lima tab; tidak ada tombol Ngobrol | |
| 7 | Ketuk maskot | Muncul panel: "Aku hanya memberi petunjuk, belum bisa menjawab." dengan tombol Matikan petunjuk dan Kembali | |
| 8 | Ketuk Kembali, lalu ketuk X pada gelembung | Gelembung hilang; kartu di bawahnya **tidak bergeser** | |
| 9 | Ketuk maskot, lalu Matikan petunjuk; tutup aplikasi dan buka lagi | Gelembung tetap tidak muncul; maskot masih ada dan bisa diketuk untuk Nyalakan petunjuk | |
| 10 | Ketuk kartu Tujuan, kembali, ketuk kartu Langkah berikutnya, kembali, ketuk Semua langkah | Masing-masing pindah ke layar yang benar (Jalur Saya, Langkah Saya) | |
| 11 | Tekan dan tahan sebuah kartu | Kartu menyusut sebentar lalu kembali | |
| 12 | Ukuran target sentuh: tombol X, maskot, tab, tombol profil | Semua mudah diketuk dengan ibu jari, tidak meleset | |
| 13 | Besarkan ukuran huruf sistem (Pengaturan > Tampilan) | Label tab, kartu, dan gelembung tetap utuh, tidak ada teks keluar kartu | |
| 14 | Nyalakan mode gelap sistem | Kepala navy, lembar gelap, kartu Langkah berikutnya biru muda dengan teks gelap, maskot putih di lingkaran gelap terbaca | |
| 15 | Nyalakan Hapus animasi / Kurangi gerakan, buka ulang Arah Saya | Tidak ada denyut cincin di maskot dan tidak ada gerak masuk; semua fungsi tetap | |
| 16 | Akun tanpa tujuan (sudah punya jalur) | Tertulis "Belum ada tujuan." dengan tautan Tulis tujuan; bila ada langkah dari daftar periksa, kartu Langkah berikutnya tampil dan maskot berkata "Satu langkah kecil dulu." ("Belum ada tujuan? Jelajah dulu." hanya muncul bila tidak ada langkah sama sekali) | |
| 17 | Akun dengan tujuan tanpa langkah | Petunjuk "Tambah satu langkah kecil dulu." dan kartu kosong yang mengarah ke penambahan langkah | |
| 18 | Akun yang semua langkahnya selesai | Batang progres penuh dengan "2/2 langkah"; tidak ada angka karangan | |
| 19 | Matikan jaringan lalu buka ulang Arah Saya | Kartu galat dengan tombol Coba lagi, tanpa gelembung maskot; setelah jaringan kembali, Coba lagi berhasil | |
| 20 | Tombol kembali Android dari halaman anak, lalu dari Arah Saya | Kembali satu langkah; dari Arah Saya sesuai perilaku v2 yang ada | |
| 21 | Cek keterbacaan di bawah sinar terang | Teks putih di kartu Langkah berikutnya dan sapaan di atas gradasi terbaca | |

Catat juga: kelancaran gulir, apakah gradasi kepala dan lembar bersudut tampil tanpa garis tipis di sambungan, dan apakah
bayangan tab bar terlihat wajar (bayangan Android memakai `boxShadow` RN 0.86; perilakunya belum dilihat di perangkat).
