# Menjalankan LANJUT v2 di HP Android lewat Expo Go SDK 57

Ditulis untuk: Product Owner (bukan pengembang). Disusun 9 Desember 2026.

**Status: prosedur siap, belum dijalankan di HP Android.** Tidak ada HP atau emulator di komputer tempat dokumen ini ditulis. Bagian yang saya buktikan dan yang belum ditandai jelas di setiap langkah. Tidak ada yang mengubah versi Expo, `eas.json`, atau profil rilis. Proyek tetap Expo SDK 57 (`expo ~57.0.23`, React Native 0.86.3).

## Kenapa perlu langkah khusus

Expo Go di Play Store hanya mendukung SDK terbaru (sekarang SDK 58). Proyek ini SDK 57, jadi Expo Go dari Play Store menolak membukanya. Solusinya memasang Expo Go versi SDK 57 secara manual (APK), tanpa menaikkan Expo di proyek.

**Yang sudah saya periksa pada 9 Desember 2026:**
- Daftar versi resmi Expo (`https://api.expo.dev/v2/versions/latest`) memuat Expo Go untuk SDK 57: versi **57.0.9**, berkas APK di `https://github.com/expo/expo-go-releases/releases/download/Expo-Go-57.0.9/Expo-Go-57.0.9.apk`. Alamat itu dijawab 200 dengan ukuran 208.916.626 byte.
- Halaman `https://expo.dev/go` menampilkan pilihan "SDK version" (bawaannya SDK 58). Saya tidak bisa membaca isi daftar pilihannya dari teks halaman, jadi **belum terbukti bahwa SDK 57 muncul di sana**. Bila tidak muncul, pakai alamat APK langsung di atas.
- APK-nya sendiri **belum saya unduh dan belum saya pasang**. Isinya belum diperiksa.

## Langkah 1. Pasang Expo Go SDK 57 di HP

1. **Copot Expo Go yang ada** (dari Play Store). Android menolak memasang versi lebih lama di atas versi yang lebih baru, jadi Expo Go harus dicopot dulu. Tidak ada data LANJUT di dalamnya.
2. **Unduh APK** di HP lewat peramban:
   - Buka `https://expo.dev/go`, pilih **SDK 57**, platform **Android**, ketuk **Install**; atau
   - buka langsung alamat APK 57.0.9 di atas.
3. Ketuk berkas yang terunduh. Bila HP meminta, izinkan pemasangan dari sumber tidak dikenal untuk peramban tersebut. Pasang, lalu buka.
4. **Cegah Expo Go naik ke SDK 58.** Di Play Store, cari Expo Go, ketuk titik tiga di kanan atas, matikan **Aktifkan pembaruan otomatis**. (Ini kebiasaan umum Play Store, bukan keterangan dari dokumen Expo.)
5. Pastikan versinya: di Expo Go, lihat halaman pengaturan atau tentang. Angka depan harus **57**.

Bila langkah ini macet (APK tidak mau terpasang, atau tidak ada SDK 57), jalan keluarnya development build: lihat "Pilihan B" di [PANDUAN.md](../ui-sprint-01b/uji-android/PANDUAN.md). Itu perlu akun Expo dan build beberapa menit.

## Langkah 2. Komputer: database dev, server, akun sintetis

Semua memakai database dev (`lanjut_dev`) dan data sintetis. **Jangan memakai akun siswa asli atau server produksi.** Detail dan perintah lengkapnya ada di dua dokumen yang sudah ada, jangan diulang dari ingatan:

1. [docs/uji-hp-expo-go.md](../uji-hp-expo-go.md): menyalakan database dev, mengisi data dummy, membuka server ke Wi-Fi yang sama (`DEV_DENGAN_JARINGAN_LOKAL=1`), mencari IP komputer, dan aturan Windows Firewall.
2. [PANDUAN.md bagian 3](../ui-sprint-01b/uji-android/PANDUAN.md): saklar server (`JALUR_TUJUAN_AKTIF`, `DISCOVER_AKTIF`, `PORTOFOLIO_AKTIF`) dan skrip lima akun sintetis. Untuk skenario perjalanan siswa Anda tidak perlu skrip itu: Anda mendaftar akun baru sendiri lewat layar pendaftaran.

**Cek server dari HP sebelum membuka aplikasi.** Di peramban HP buka `http://<IP-komputer>:4000/health`. Jawaban yang benar: `{"ok":true}`. (Alamat `/api/v1/` memang menjawab 404 "Jalur tidak ditemukan": itu tanda server terjangkau, bukan galat.) Bila halaman tidak terbuka sama sekali, periksa Wi-Fi yang sama, `DEV_DENGAN_JARINGAN_LOKAL=1`, dan Firewall.

## Langkah 3. Jalankan aplikasi dengan saklar v2

PowerShell baru di folder aplikasi (`LANJUT - App`). Isi semua saklar di jendela ini, karena berkas `.env` di komputer bisa mematikannya:

```powershell
$env:EXPO_PUBLIC_API_URL = "http://<IP-komputer>:4000/api/v1"
$env:EXPO_PUBLIC_NAVIGASI_V2 = "1"; $env:EXPO_PUBLIC_ALUR_MASUK_V2 = "1"; $env:EXPO_PUBLIC_MODE_GELAP = "1"
$env:EXPO_PUBLIC_JALUR_TUJUAN = "1"; $env:EXPO_PUBLIC_KELOLA_DATA_AKUN = "1"
$env:EXPO_PUBLIC_PORTOFOLIO = "1"; $env:EXPO_PUBLIC_DISCOVER = "1"
$env:EXPO_PUBLIC_ALAT_BELAJAR = "0"; $env:EXPO_PUBLIC_GALERI_KOMPONEN = "0"; $env:EXPO_PUBLIC_MIKROFON_NGOBROL = "0"
npx expo start --go --lan --clear
```

- `--clear` wajib setiap saklar berubah. Tanpa itu, cache lama membuat rute v2 hilang dan muncul galat "Couldn't find a screen named 'arah-saya'".
- Jangan memakai `--tunnel` atau terowongan publik.
- Biarkan jendela ini terbuka selama mencoba.

## Langkah 4. Buka di HP

1. Di HP, buka **Expo Go**, pilih pemindai kode QR di dalam aplikasi itu, dan pindai kode QR dari jendela PowerShell. (Di Android, kamera bawaan tidak selalu membuka Expo Go; pemindai di dalam Expo Go lebih pasti. Ini juga belum saya coba di perangkat.)
2. Tunggu paket aplikasi selesai dimuat (pertama kali bisa beberapa puluh detik).
3. Yang harus terlihat: layar pembuka LANJUT dengan kartu "Selamat datang di LANJUT". Dari sini lanjut ke [PERJALANAN-SISWA.md](PERJALANAN-SISWA.md).
4. Jendela server harus mencatat `POST /api/v1/auth/daftar 201` saat Anda membuat akun. Bila tidak ada catatan apa pun dari HP, berhenti: berarti HP tidak sampai ke server.

## Bila gagal

| Tanda | Kemungkinan penyebab | Tindakan |
|---|---|---|
| Expo Go menolak membuka, menyebut versi SDK tidak cocok | Expo Go bukan versi 57 (mungkin terbarui otomatis ke 58) | Copot, pasang lagi APK 57, matikan pembaruan otomatis |
| Kode QR terbaca tetapi lama sekali lalu gagal | HP dan komputer tidak satu Wi-Fi, atau Firewall menutup port | `docs/uji-hp-expo-go.md`, bagian Firewall |
| Aplikasi terbuka tetapi masuk atau daftar gagal "tidak bisa terhubung" | Server tidak terjangkau dari HP, atau `EXPO_PUBLIC_API_URL` memakai `localhost` | Cek `http://<IP>:4000/health` dari peramban HP; ulangi langkah 3 dengan IP komputer |
| Layar Arah Saya versi lama atau rute hilang | Saklar tidak lengkap atau cache lama | Ulangi langkah 3 di jendela yang sama dengan `--clear` |
| Komputer kehabisan memori, Metro berhenti | Aplikasi lain terlalu banyak | Tutup aplikasi besar, ulangi langkah 3 |
| Pendaftaran ditolak berkali-kali | Server dev membatasi pendaftaran 5 per jam per alamat | Matikan server dev dan nyalakan lagi (batas ada di memori) |

## Merapikan

`Ctrl+C` di jendela server dan aplikasi. Hapus aturan Firewall yang dibuat untuk uji ini (cara di `docs/uji-hp-expo-go.md`). Bila ingin kembali ke Expo Go terbaru, copot APK 57 lalu pasang dari Play Store.

## Yang belum diketahui

- Apakah SDK 57 tampil di daftar `https://expo.dev/go` (alamat APK langsung tetap ada).
- Apakah APK 57.0.9 terpasang dan berjalan baik di HP Anda (belum dicoba di perangkat mana pun).
- Apakah pemindai kode QR di dalam Expo Go versi 57 bekerja sama seperti yang saya tulis.
