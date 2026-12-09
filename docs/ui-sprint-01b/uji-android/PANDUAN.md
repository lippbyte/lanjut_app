# Mencoba Arah Saya (Sprint 01B) di Android dengan data sintetis

Untuk: Product Owner. Status: **prosedur siap, belum pernah dijalankan di perangkat Android.** Tidak ada HP atau emulator Android yang bisa dipakai saat sprint ini dikerjakan, dan tidak ada yang mengubah versi Expo (proyek tetap SDK 57).

## 1. Kenapa Expo Go di HP Anda ditolak, dan pilihannya

Proyek memakai Expo SDK 57. Expo Go di Play Store hanya mendukung SDK terbaru (saat ini 58), dan menurut dokumentasi Expo setiap build Expo Go hanya mendukung satu SDK. Tiga pilihan, dari yang paling ringan:

| Pilihan | Cara singkat | Yang perlu diketahui |
|---|---|---|
| **A. Expo Go untuk SDK 57** | Langkah lengkap di [../../core-journey-01/ANDROID-EXPO-GO-SDK57.md](../../core-journey-01/ANDROID-EXPO-GO-SDK57.md): pasang APK Expo Go 57.0.9 (alamat resmi tercantum di daftar versi Expo, diperiksa 9 Des 2026), lalu ikuti bagian 3 di bawah | Tanpa akun dan tanpa build. Dokumentasi Expo tidak menjanjikan SDK lama akan terus tersedia, dan APK-nya belum pernah dipasang di perangkat. Bila gagal, pakai B |
| **B. Development build (APK)** | Profil `development` sudah ada di `eas.json` (APK, distribusi internal, `expo-dev-client` terpasang). Bangun sekali, pasang, lalu jalankan bagian 3 dengan `--dev-client` | Perlu akun Expo (`eas login`) dan beberapa menit build awal. Setelah terpasang, saklar dan kode berubah tanpa build ulang |
| **C. APK internal mandiri** | Belum ada profil yang menyalakan Arah Saya v2 | Semua profil di `eas.json` mematikan saklar v2, dan profil `tester-v2` baru berupa rencana (`docs/profil-build-tester-v2.md`). Membuatnya berarti mengubah konfigurasi build, **keputusan Product Owner, tidak dikerjakan di sprint ini** |

## 2. Cara membangun development build (pilihan B)

Dari dokumentasi Expo (halaman "Set up your environment" dan "Internal distribution"):

```powershell
cd "<folder LANJUT - App>"
npm install --global eas-cli
eas login
eas build --platform android --profile development
```

Saat build selesai, pindai kode QR di terminal atau buka tautannya di HP, ketuk **Install**, lalu **Open**. APK distribusi internal Android bisa dipasang langsung; tidak ada pendaftaran perangkat seperti di iPhone. Izinkan pemasangan dari sumber tidak dikenal bila HP meminta.

Build lokal (`npx expo run:android`) butuh JDK 17 dan Android SDK. Komputer ini memiliki Android SDK tetapi JDK-nya versi 20, jadi build lokal belum disarankan sebelum JDK dicek.

**Belum terverifikasi:** dokumen Expo tidak menyebut lalu lintas `http://` ke server di Wi-Fi pada development build. Bila aplikasi menampilkan kegagalan jaringan padahal server terlihat hidup (lihat bagian 5), kemungkinan penyebabnya aturan cleartext Android. Jalan keluarnya: bangun lokal dengan `EXPO_PUBLIC_API_URL=http://<IP-komputer>:4000/api/v1` di shell (`app.config.ts` lalu mengizinkan `http://`).

## 3. Server dan aplikasi (data sintetis, komputer dan HP satu Wi-Fi)

Ini ringkasan yang sudah dibakukan di `docs/uji-hp-expo-go.md` (langkah 1 sampai 5), dengan daftar saklar yang lengkap untuk v2. Pakai database dev (`lanjut_dev`), bukan produksi.

**Server** (PowerShell pertama, folder `server`): pastikan `server/.env` mengarah ke `lanjut_dev` dan berisi `JALUR_TUJUAN_AKTIF=1`, `DISCOVER_AKTIF=1`, `PORTOFOLIO_AKTIF=1` (dengan `DIREKTORI_BERKAS` yang bisa ditulis), dan `DEV_DENGAN_JARINGAN_LOKAL=1`. Lalu `npm run benih-persetujuan-dummy` dan `npm start`. Log harus menulis "TERBUKA DI JARINGAN LOKAL" dan IP komputer. Bila HP tidak bisa tersambung, lihat bagian Windows Firewall di `docs/uji-hp-expo-go.md`.

**Akun sintetis** (PowerShell kedua, folder ini):

```powershell
node buat-akun-uji.js http://<IP-komputer>:4000/api/v1
```

Skrip membuat lima akun `uji01b_...` lewat API, menolak alamat yang bukan komputer sendiri atau jaringan lokal, dan mencetak sandi acak sekali di akhir. Jangan menyimpan sandi itu ke dokumen.

Server membatasi pendaftaran **5 akun per jam per alamat**, dan skrip persis memakai lima. Jalankan skrip sekali, tepat sesudah `npm start`. Bila muncul pesan "Batas pendaftaran server dev tercapai", matikan server dev dan nyalakan lagi (batasnya disimpan di memori server dan ikut ter-reset), lalu ulangi. Akun yang sempat terbentuk tetap ada; nama baru diberi akhiran acak, jadi tidak bentrok.

**Aplikasi** (PowerShell ketiga, folder aplikasi). Isi semua saklar di jendela ini, karena berkas `.env` komputer bisa mematikannya atau berisi alamat lain:

```powershell
$env:EXPO_PUBLIC_API_URL = "http://<IP-komputer>:4000/api/v1"
$env:EXPO_PUBLIC_NAVIGASI_V2 = "1"; $env:EXPO_PUBLIC_ALUR_MASUK_V2 = "1"; $env:EXPO_PUBLIC_MODE_GELAP = "1"
$env:EXPO_PUBLIC_JALUR_TUJUAN = "1"; $env:EXPO_PUBLIC_KELOLA_DATA_AKUN = "1"
$env:EXPO_PUBLIC_PORTOFOLIO = "1"; $env:EXPO_PUBLIC_DISCOVER = "1"
$env:EXPO_PUBLIC_ALAT_BELAJAR = "0"; $env:EXPO_PUBLIC_GALERI_KOMPONEN = "0"; $env:EXPO_PUBLIC_MIKROFON_NGOBROL = "0"
npx expo start --go --lan --clear      # pilihan A (Expo Go SDK 57)
npx expo start --dev-client --lan --clear   # pilihan B (development build)
```

`--clear` wajib setiap saklar berubah: cache Metro yang lama membuat rute v2 hilang dan muncul galat "Couldn't find a screen named 'arah-saya'". Pindai kode QR dengan Expo Go atau development build. Sesudah Masuk, jendela server harus mencatat `POST /api/v1/auth/masuk 200`; bila tidak, berhenti, jangan pakai akun asli.

## 4. Yang dicoba di Android

Masuk dengan tiap akun, buka tab **Arah Saya**. Isi kolom Hasil dengan OK atau catatan.

| No | Akun | Yang diharapkan | Hasil |
|---|---|---|---|
| 1 | `uji01b_belum_memilih_...` | "Pilih arahmu". Ketuk, pilih "Belum tahu": langsung "Masih eksplorasi, itu wajar." dan "Eksplorasi jalur". Muncul kartu Jelajah dan Rekam Jejak | |
| 2 | `uji01b_jalur_saja_...` | Jalur "Bekerja", "Belum ada tujuan." dan "Tulis tujuan"; tombol itu membuka layar tulis tujuan | |
| 3 | `uji01b_tujuan_langkah_...` | Label "Tujuan", "Magang di bengkel motor", "Target 5 Mei 2027", bilah dan "1/3 langkah". Kartu langkah berikutnya berbingkai tebal dengan tombol "Semua langkah". Tanpa kartu Jelajah | |
| 4 | `uji01b_semua_selesai_...` | "2/2 langkah", "Semua langkah selesai", "Tambah langkah" | |
| 5 | `uji01b_tanpa_langkah_...` | Judul tujuan **hanya sekali** (di kartu Tujuan); kartu langkah menulis "Tambah langkah" saja | |
| 6 | akun mana saja | Matikan Wi-Fi HP, buka ulang Arah Saya: "Belum bisa memuat" dan "Coba lagi", tanpa tujuan palsu. Nyalakan Wi-Fi, ketuk "Coba lagi": data tampil | |
| 7 | akun 3 | Ketuk kartu langkah berikutnya: Langkah Saya terbuka dengan langkah itu di urutan pertama dan berbingkai | |
| 8 | akun mana saja | Setelan HP mode gelap: kartu langkah berikutnya tetap terlihat menonjol (bingkai aksen). Ukuran huruf sistem diperbesar: tidak ada teks terpotong. Tombol kembali Android dari layar yang dibuka tidak keluar dari aplikasi | |

Catat juga: model HP, versi Android, versi Expo Go atau development build, dan bila ada galat, tangkapan layarnya. Hasil yang sudah terbukti di web (390 dan 1280 px, terang dan gelap) ada di `docs/ui-sprint-01b/LAPORAN.md`; yang tidak bisa dibuktikan di web: sentuhan sungguhan, keyboard layar, tombol kembali Android, font sistem, dan jaringan HP.

## 5. Bila gagal

- **Kode QR terbaca tetapi "incompatible" / SDK tidak cocok:** versi Expo Go tidak 57. Pakai pilihan B.
- **Masuk gagal atau jaringan gagal:** buka `http://<IP-komputer>:4000/health` dari peramban HP; jawaban yang benar `{"ok":true}` (alamat `/api/v1/` menjawab 404, itu tanda server terjangkau). Bila tidak terbuka, periksa Wi-Fi yang sama, `DEV_DENGAN_JARINGAN_LOKAL=1`, dan Windows Firewall (profil Private saja).
- **Layar Arah Saya versi lama atau rute hilang:** ulangi bagian 3 dengan `--clear` dan semua saklar di jendela yang sama.

## 6. Merapikan

Tekan `Ctrl+C` di ketiga jendela. Hapus aturan firewall yang tadi dibuat (cara di `docs/uji-hp-expo-go.md` langkah 8). Akun `uji01b_...` hanya ada di `lanjut_dev`.
