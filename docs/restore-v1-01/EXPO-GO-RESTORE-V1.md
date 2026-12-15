# Uji Expo Go untuk Restore v1 (oleh Product Owner)

Disusun 15 Desember 2026. Khusus development internal dengan akun uji; jangan pakai data siswa asli.

**Status: belum pernah dijalankan di HP.** Tidak ada perangkat atau emulator di komputer tempat ini disiapkan. Tidak ada klaim Android lulus.

## Yang sudah disiapkan dan dibuktikan dari komputer

- Peluncur `scripts/android-jelajah.js` sudah ada dan berdiri sendiri: tidak membaca `.env` aplikasi, tidak menyentuh `eas.json`
  atau profil rilis/produksi, alamat API selalu lokal. Tidak ada yang diubah pada peluncur atau konfigurasi untuk Restore v1.
- `npm run android:jelajah -- --cek` mengeluarkan alamat API Wi-Fi komputer dan lima saklar aplikasi yang menyala
  (navigasi, alur masuk, mode gelap, jalur tujuan, discover); ia berhenti dan menyebutkan bila server belum menyala.
- Bundel Android dari snapshot kode Restore saja (tanpa perubahan Jelajah milik pekerjaan lain) disusun penuh dengan saklar yang sama:
  hasilnya ada di `PENERIMAAN-VISUAL.md` bagian 10. Ini bukti kompilasi, bukan bukti tampilan di HP.
- Tampilan web yang setara sudah difoto (`gambar/akhir/`).

## Cara menjalankan

Pasang Expo Go SDK 57 dan atur jaringan/firewall sesuai [panduan Android](../jelajah-02/ANDROID-EXPO-GO.md) bagian 1, 2, dan 4.
Ringkasnya, dua jendela PowerShell di folder app:

```powershell
# Jendela 1: database dan server (tunggu tulisan TERBUKA DI JARINGAN LOKAL)
docker compose -f docker-compose.dev.yml --env-file .env.dev.local up -d
npm run android:jelajah:server

# Jendela 2: aplikasi (memeriksa server dulu, lalu menampilkan QR)
npm run android:jelajah
```

Di HP: buka `http://<IP-komputer>:4000/health` (harus `{"ok":true}`), lalu Expo Go > Scan QR code.

Catatan: working tree komputer ini juga memuat perubahan Jelajah milik pekerjaan lain yang belum di-commit; Expo Go akan menjalankan
keduanya. Bagian Jelajah bukan objek penilaian di sini.

## Daftar cek Restore v1

HP: ______________ Android: ______ Tanggal: ______________ Mode: terang / gelap

| No | Lakukan | Harus terjadi | Lulus? |
|---|---|---|---|
| 1 | Masuk dengan akun uji yang punya jalur dan tujuan (atau buat tujuan dulu) | Arah Saya tampil | |
| 2 | Lihat app bar | Kapsul navy berisi wordmark LANJUT terbaca; maskot kecil di kiri; tombol profil bulat di kanan | |
| 3 | Lihat kepala dan lembar | Gradien biru dengan sapaan "Halo, ..."; lembar putih bersudut bulat menimpa kepala | |
| 4 | Lihat huruf | Poppins (bulat, geometris), bukan huruf sistem. Bila huruf sistem, font belum termuat di native: foto dan laporkan | |
| 5 | Ketuk kartu tujuan | Pindah ke layar jalur dan tujuan | |
| 6 | Kembali, ketuk chip jalur | Pindah ke layar jalur dan tujuan | |
| 7 | Kembali, ketuk kartu Langkah berikutnya | Pindah ke Langkah Saya dengan langkah itu disorot | |
| 8 | Kembali, ketuk Semua langkah | Pindah ke Langkah Saya | |
| 9 | Ketuk tombol profil | Pindah ke Akun & Privasi; app bar menunjukkan tombol aktif | |
| 10 | Tekan dan tahan sebuah kartu | Kartu menyusut sebentar lalu kembali | |
| 11 | Pindah antar lima tab | Pil biru berpindah ke tab aktif; halaman memudar halus tanpa kedip | |
| 12 | Lihat label tab "Langkah Saya" dan "Jejak Waktu" | Dua baris, tidak terpotong | |
| 13 | Besarkan ukuran huruf sistem (Pengaturan > Tampilan) | Label tab dan kartu tetap utuh, tidak ada teks keluar kartu | |
| 14 | Tombol kembali Android dari halaman anak, lalu dari Arah Saya | Kembali satu langkah; dari Arah Saya sesuai perilaku v2 yang ada | |
| 15 | Nyalakan mode gelap sistem | Kepala gradien navy, wordmark putih langsung di bar, kartu dan tab terbaca | |
| 16 | Nyalakan Hapus animasi / Kurangi gerakan | Tidak ada gerak masuk dan pil tab langsung pindah; semua fungsi tetap | |
| 17 | Matikan jaringan lalu buka ulang Arah Saya | Kartu galat dengan tombol Coba lagi; setelah jaringan kembali, Coba lagi berhasil | |
| 18 | Akun baru tanpa jalur: buka Arah Saya | Layar "Ke mana setelah lulus?"; pilih jalur lalu Simpan dan lanjut; masuk Arah Saya | |

Untuk tiap baris yang gagal: foto layar, catat HP dan versi Android, dan tulis apa yang terlihat.

## Penerimaan

| Hal | Status |
|---|---|
| Visual web (terang, gelap, 360/390/1280 px) | Siap diperiksa PO |
| Android / Expo Go | **Belum diuji. Menunggu PO.** |
| Poppins, bayangan, tombol kembali Android, kinerja animasi | Belum terbukti |
