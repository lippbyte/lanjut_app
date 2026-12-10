# Mencoba Jelajah di HP Android lewat Expo Go

Disusun 10 Desember 2026. Khusus development internal dengan data uji. Jangan memakai akun atau data siswa asli.

**Status: belum pernah dijalankan di HP.** Komputer tempat ini disiapkan tidak punya HP atau emulator tersambung. Yang sudah dibuktikan dari komputer:

- Server menyala dengan semua saklar, dan menjawab di alamat Wi-Fi komputer.
- Expo mengirim konfigurasi SDK 57 dengan alamat API yang benar dan kelima saklar menyala.
- Bundel Android tersusun penuh tanpa galat (4908 modul) dan memuat layar Kuliner.
- Lewat alamat Wi-Fi: daftar akun, buat tujuan, dua langkah. Setelah server dinyalakan ulang, semuanya masih ada.

Yang belum terbukti: tampilan, ketukan, tombol Kembali, dan papan ketik di HP.

## 1. Sekali saja: pasang Expo Go SDK 57

Expo Go di Play Store sudah SDK yang lebih baru dan akan menolak proyek ini.

1. Copot Expo Go yang ada di HP.
2. Di peramban HP, unduh dan pasang: `https://github.com/expo/expo-go-releases/releases/download/Expo-Go-57.0.9/Expo-Go-57.0.9.apk` (sekitar 200 MB; izinkan pemasangan dari peramban bila diminta).
3. Di Play Store, matikan pembaruan otomatis untuk Expo Go.

Bila gagal, lihat [prosedur lengkapnya](../core-journey-01/ANDROID-EXPO-GO-SDK57.md).

## 2. Jalankan

HP dan komputer harus di Wi-Fi yang sama. Docker Desktop menyala.

**Jendela PowerShell 1: database dan server**

```powershell
cd "D:\DATA ALIF\Project - Profesional\EDILAKSO Group\LANJUT - Project\LANJUT - App"
docker compose -f docker-compose.dev.yml --env-file .env.dev.local up -d
npm run android:jelajah:server
```

Tunggu tulisan `TERBUKA DI JARINGAN LOKAL`.

**Jendela PowerShell 2: aplikasi**

```powershell
cd "D:\DATA ALIF\Project - Profesional\EDILAKSO Group\LANJUT - Project\LANJUT - App"
npm run android:jelajah
```

Perintah ini memeriksa server dulu. Bila ada yang kurang, ia berhenti dan menyebutkan apa.

**Di HP**

1. Buka di peramban: `http://<IP-komputer>:4000/health`. IP-nya dicetak di jendela 2. Harus muncul `{"ok":true}`. Bila tidak, lihat bagian 4.
2. Buka Expo Go, pilih **Scan QR code**, pindai QR di jendela 2. Pembukaan pertama bisa satu menit lebih.

## 3. Pengaturan koneksi

Semua diisi otomatis oleh dua perintah di atas. Tidak ada berkas yang perlu disunting, dan nilainya hilang saat jendela ditutup.

| Bagian | Nilai |
|---|---|
| Alamat API di aplikasi | `http://<IP-komputer>:4000/api/v1` |
| Saklar aplikasi, menyala | `EXPO_PUBLIC_NAVIGASI_V2`, `EXPO_PUBLIC_ALUR_MASUK_V2`, `EXPO_PUBLIC_MODE_GELAP`, `EXPO_PUBLIC_JALUR_TUJUAN`, `EXPO_PUBLIC_DISCOVER` |
| Saklar aplikasi, mati | `EXPO_PUBLIC_PORTOFOLIO`, `EXPO_PUBLIC_KELOLA_DATA_AKUN`, `EXPO_PUBLIC_ALAT_BELAJAR`, `EXPO_PUBLIC_MIKROFON_NGOBROL`, `EXPO_PUBLIC_GALERI_KOMPONEN` |
| Saklar server | `JALUR_TUJUAN_AKTIF=1`, `DISCOVER_AKTIF=1`, `DEV_DENGAN_JARINGAN_LOKAL=1` |
| Database | `lanjut_dev` di komputer ini, sesuai `server/.env` |

Berkas `.env` aplikasi **tidak dibaca**, jadi alamat server produksi di sana tidak bisa ikut terpakai. `eas.json` dan profil rilis tidak disentuh.

Bila IP yang dicetak bukan IP Wi-Fi Anda, paksa sebelum menjalankan jendela 2: `$env:REACT_NATIVE_PACKAGER_HOSTNAME = "192.168.1.10"` (ganti dengan IP dari `ipconfig`).

## 4. Bila HP tidak bisa membuka `/health`

Saat disiapkan, Wi-Fi komputer ini berstatus **Public** di Windows, dan status itu biasanya membuat Firewall menolak sambungan dari HP. Pilih satu:

**A. Wi-Fi milik sendiri (rumah atau kantor).** Ubah di Settings > Network & internet > Wi-Fi > nama jaringan > **Private network**. Lalu di PowerShell **sebagai Administrator**:

```powershell
New-NetFirewallRule -DisplayName "LANJUT dev 4000 (uji HP)" -Direction Inbound -Protocol TCP -LocalPort 4000 -Profile Private -Action Allow
New-NetFirewallRule -DisplayName "LANJUT dev 8081 (uji HP)" -Direction Inbound -Protocol TCP -LocalPort 8081 -Profile Private -Action Allow
```

**B. Wi-Fi umum atau kampus.** Jangan dibuka. Pakai hotspot HP (sambungkan komputer ke hotspot, lalu ulangi bagian 2), atau pakai kabel USB:

1. Di HP, nyalakan **Opsi pengembang** > **Proses debug USB**, sambungkan kabel, izinkan.
2. Jendela 1 tetap seperti di atas. Di jendela 2:

```powershell
$adb = "C:\Users\Public\lj\asdk\platform-tools\adb.exe"
& $adb reverse tcp:4000 tcp:4000
& $adb reverse tcp:8081 tcp:8081
$env:REACT_NATIVE_PACKAGER_HOSTNAME = "127.0.0.1"
npm run android:jelajah
```

3. Di Expo Go, pilih **Enter URL manually**, isi `exp://127.0.0.1:8081`.

Cara USB belum dicoba.

## 5. Checklist pengujian

HP: ______________ Android: ______ Tanggal: ______________

### Perjalanan utama

| No | Lakukan | Harus terjadi | Lulus? |
|---|---|---|---|
| 1 | Daftar akun uji baru, "Tetap masuk di perangkat ini" menyala | Masuk ke Arah Saya. Jendela 1 mencatat `POST /api/v1/auth/daftar 201` | |
| 2 | Ketuk tab **Jelajah** | Ada kartu **Kuliner** | |
| 3 | Ketuk Kuliner | Gambaran bidang dan tiga jalur: Melanjutkan, Bekerja, Wirausaha | |
| 4 | Buka **Melanjutkan** | Kartu D3 Seni Kuliner diawali kalimat bahwa ini salah satu contoh, bukan rekomendasi khusus LANJUT | |
| 5 | Kembali, buka **Bekerja**, ketuk **Jadikan tujuan** pada "Kerja di dapur" | Formulir terisi "Bekerja di dapur". Jalur dan fokus utama belum dipilih | |
| 6 | Ketuk **Simpan** dua kali dengan cepat | "Tujuan tersimpan." lalu daftar saran langkah. Tidak ada pesan galat | |
| 7 | Centang dua saran, ubah teks salah satunya | Papan ketik tidak menutupi kolom yang diketik, dan tombol tambah bisa dijangkau dengan menggulir | |
| 8 | Ketuk **Tambahkan langkah terpilih** | "2 langkah ditambahkan." | |
| 9 | Ketuk **Lihat di Arah Saya** | Tujuan tampil dengan 0/2 langkah | |
| 10 | Tandai satu langkah selesai | Progres menjadi 1/2 | |

### Tersimpan setelah dimuat ulang

| No | Lakukan | Harus terjadi | Lulus? |
|---|---|---|---|
| 11 | Tutup Expo Go sepenuhnya (geser dari daftar aplikasi terbaru), buka lagi proyeknya | Masih masuk. Tujuan, dua langkah, dan progres 1/2 masih ada | |
| 12 | Di jendela 1 tekan Ctrl+C, jalankan lagi `npm run android:jelajah:server`, lalu tutup dan buka lagi Expo Go | Data yang sama masih ada | |

### Khusus Android

| No | Lakukan | Harus terjadi | Lulus? |
|---|---|---|---|
| 13 | Buka Jelajah > Kuliner > Bekerja > Jadikan tujuan pada "Kerja di usaha katering atau jasa boga", lalu tekan tombol Kembali HP berulang | Formulir, lalu Bekerja, lalu Kuliner, lalu Jelajah, lalu Arah Saya, lalu keluar. Tidak ada yang tersimpan | |
| 14 | Di halaman Kuliner, ketuk salah satu sumber | Peramban terbuka. Kembali membawa ke LANJUT | |
| 15 | Jadikan tujuan lagi pada "Kerja di dapur" | "Kamu sudah punya tujuan ini" | |
| 16 | Profil Saya > Akun & Privasi > **Gelap**, lalu telusuri Jelajah sampai saran langkah | Semua teks terbaca | |
| 17 | Perbesar ukuran huruf di Setelan HP, buka Kuliner | Tidak ada teks terpotong atau meluber | |
| 18 | Buka formulir tujuan "Kerja di usaha katering atau jasa boga", matikan server (Ctrl+C di jendela 1), ketuk **Simpan**. Lalu nyalakan server lagi dan ketuk **Simpan** | Pertama muncul pesan gagal dan isian tetap ada. Kedua kalinya tersimpan | |

Untuk yang gagal, catat nomornya, tangkapan layar, dan tulisan merah di jendela 2 bila ada. Tangkapan atau rekaman layar nomor 2 sampai 10 berguna sebagai bukti penerimaan.

## 6. Bila gagal

| Tanda | Tindakan |
|---|---|
| Jendela 2: "Server tidak menjawab" | Jendela 1 belum jalan, atau IP salah (bagian 3) |
| Jendela 2: "basis data dev tidak terjangkau" | Docker belum siap. Tunggu setengah menit, ulangi |
| Jendela 2: "tanpa saklar Jelajah" | Server lama masih jalan lewat `npm start`. Matikan, pakai `npm run android:jelajah:server` |
| Jendela 1: galat tabel tidak ada | Database dev tertinggal: `cd server`, lalu `npm run migrasi` dan `npm run benih` |
| Expo Go menyebut versi SDK tidak cocok | Expo Go bukan 57, ulangi bagian 1 |
| Daftar ditolak berkali-kali | Batas server dev 5 pendaftaran per jam. Nyalakan ulang server |

## 7. Selesai mencoba

Ctrl+C di kedua jendela. Server dev kembali tertutup. Bila tadi membuat aturan Firewall, hapus (PowerShell sebagai Administrator):

```powershell
Remove-NetFirewallRule -DisplayName "LANJUT dev 4000 (uji HP)"
Remove-NetFirewallRule -DisplayName "LANJUT dev 8081 (uji HP)"
```
