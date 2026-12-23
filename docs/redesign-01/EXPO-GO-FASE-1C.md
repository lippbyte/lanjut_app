# Panduan uji Expo Go dari snapshot terkunci, Redesign 01 Fase 1C (oleh Product Owner)

Disusun 15 Desember 2026. Khusus development internal dengan akun uji; jangan pakai data siswa asli.
Melengkapi `EXPO-GO-FASE-1B.md`: daftar cek **A sampai J di sana tetap dipakai**. Dokumen ini hanya menambah (1) cara memastikan yang diuji adalah snapshot yang benar, dan (2) daftar cek K untuk hero baru.

## Status native

| Hal | Status |
|---|---|
| Hasil uji di HP Android / Expo Go | **BELUM ADA. Native belum PASS.** |
| Yang dibuktikan dari komputer | kompilasi bundel Android dari snapshot, `tsc`, tes terarah, perilaku web |
| Yang hanya bisa dibuktikan di HP | Poppins native, safe area, bayangan kapsul tab bar, TalkBack, tombol kembali Android, huruf sistem besar, kelancaran gulir, dan warna langit pucat di bawah cahaya nyata |

Bukti bundling bukan hasil uji perangkat. Kolom Hasil di daftar cek diisi **hanya** dari yang terlihat di HP.

## 1. Snapshot yang diuji

| Penanda | Nilai |
|---|---|
| Tag lokal | `uat-redesign-01c` (hanya di komputer ini; tidak di-push) |
| Commit kode Fase 1 dan 1B | `d9e3127` |
| Commit Fase 1C (hero berujung langit pucat, manifest, pustaka ilustrasi, panduan ini) | ujung tag `uat-redesign-01c`; hash lengkapnya ada di pesan serah terima dan di `git log` (dokumen tidak bisa memuat hash commitnya sendiri) |
| Cabang | `lanjut-ui-01b-arah-saya` |
| Tidak berubah sejak Restore v1 (`fab11b1`) | API (`server/src`, `api`), `package.json`, `package-lock.json`, `app.config.ts`, `eas.json` |

Cocokkan hash sebelum menguji:

```powershell
cd "d:\DATA ALIF\Project - Profesional\EDILAKSO Group\LANJUT - Project\LANJUT - App"
git log -1 --format="%H %s" uat-redesign-01c
```

### Dua cara menjalankan

**Cara A, dari folder kerja yang ada (paling mudah).** Metro membaca folder ini, yaitu snapshot **ditambah** pekerjaan Jelajah yang belum di-commit (`BidangV2`, `GridResponsifV2`, `JelajahV2`, `JelajahUI`). Layar Jelajah dan Detail Bidang bukan objek penilaian. Pastikan hanya itu bedanya:

```powershell
git diff --stat uat-redesign-01c -- components theme lib hooks app
# harus hanya: BidangV2.tsx, GridResponsifV2.tsx, JelajahV2.tsx (JelajahUI.tsx tidak dihitung karena belum dilacak)
```

**Cara B, snapshot murni (tanpa pekerjaan Jelajah).** Salinan kerja bersih dari tag, di folder lain. Server API tetap dijalankan dari folder kerja yang ada (API tidak berubah):

```powershell
# sekali saja
git worktree add D:\lanjut-uat\snapshot-01c uat-redesign-01c
cmd /c mklink /J D:\lanjut-uat\snapshot-01c\node_modules "d:\DATA ALIF\Project - Profesional\EDILAKSO Group\LANJUT - Project\LANJUT - App\node_modules"

# jendela 1 (folder kerja yang ada): database dan server API
docker compose -f docker-compose.dev.yml --env-file .env.dev.local up -d
npm run android:jelajah:server

# jendela 2 (salinan bersih): aplikasi
cd D:\lanjut-uat\snapshot-01c
npm run android:jelajah
```

Peluncur tidak membaca berkas `.env` aplikasi, jadi salinan bersih tidak butuh berkas lingkungan.

Selesai menguji, **lepas tautan dulu**, baru hapus salinan (supaya penghapusan tidak menyentuh `node_modules` asli):

```powershell
cmd /c rmdir D:\lanjut-uat\snapshot-01c\node_modules
git worktree remove --force D:\lanjut-uat\snapshot-01c
```

Bila Cara B gagal di komputer Anda, pakai Cara A dan catat di lembar hasil bahwa layar Jelajah ikut tampil.

Sudah dicoba di komputer ini (dari commit 1C, tanpa Expo Go): `git worktree add`, `mklink /J`, `tsc` bersih, dan bundel Android dengan lima saklar peluncur berhasil (satu berkas Hermes 2,6 MB). Itu bukti kompilasi dari snapshot yang bersih, **bukan** bukti tampil di HP.

### Akun uji

Sama dengan `EXPO-GO-FASE-1B.md` (lima akun sintetis di basis data dev lokal). Sandi diberikan di pesan serah terima, tidak di dokumen.

## 2. Daftar cek 1B tetap dipakai

Kerjakan bagian A sampai J di `EXPO-GO-FASE-1B.md` (Poppins, safe area, app bar dan tab bar, kartu aksi di HP pendek, panel maskot, gerak dikurangi, mode gelap, tombol kembali Android, huruf sistem besar, performa).
Catatan: bagian G (mode gelap) kini juga menjadi bukti bahwa hero gelap **tidak berubah** dari 1B.

## 3. Daftar cek K, hero berujung langit pucat (baru di 1C)

Isi `Lulus`, `Gagal`, atau `Tidak bisa dicoba`. `Lulus` hanya bila terlihat di HP.

HP: ______________ Android: ______ Layar (dp): ____ x ____ Kecerahan layar: ______ Tanggal: ______________

| No | Lakukan | Harus terjadi | Hasil |
|---|---|---|---|
| K1 | Buka Arah Saya (`uji.redesign12`), mode terang, kecerahan sedang | Bagian bawah kepala berwarna biru sangat pucat; sapaan "Halo, ..." terbaca jelas | |
| K2 | Sama, kecerahan rendah lalu tinggi (di dekat jendela) | Sapaan dan gelembung tetap terbaca; catat bila warna pucat menyatu dengan lembar putih | |
| K3 | Lihat batas antara kepala dan lembar putih di bawahnya | Lengkung lembar putih masih terlihat sebagai tepi (boleh halus); catat bila hilang sama sekali | |
| K4 | Lihat gelembung "Satu langkah kecil dulu." | Gelembung putih terbaca di atas langit pucat; tombol X terlihat | |
| K5 | Ketuk maskot untuk membuka panel | Panel melayang terbaca; tepinya terlihat; kartu di bawahnya tidak bergeser | |
| K6 | Lihat awan dekoratif di kanan atas | Terlihat samar, tidak mengganggu teks | |
| K7 | Ganti ke mode gelap | Kepala sama seperti pada 1B (navy), tidak berubah | |
| K8 | Bandingkan dengan `01_arah_saya.png` (hanya gradasinya) | Catat: lebih dekat ke langit pucat acuan? Ujung atas masih lebih biru-kehijauan dari acuan? | |
| K9 | Pakai `uji.rdtanpa12`, `uji.rdtujuan12`, `uji.rdselesai12` | Kepala sama pada ketiganya; kartu tidak tumpang tindih | |

Yang diketahui sebelum Anda menguji (dari web, bukan dari HP):

- Kontras sapaan di langit pucat 15,13:1 (sebelumnya 8,64:1 di ujung lama); `kontras-token` 43 pasangan per mode, 0 gagal.
- Putih terhadap ujung baru hanya 1,14:1. Itu **tepi dekoratif**, bukan pembawa informasi: teks tetap di atas putih atau di atas kepala dengan kontras tinggi. Namun pada layar redup di bawah sinar matahari tepi itu bisa tampak menyatu; K2 dan K3 ada untuk memeriksanya.
- Ujung **atas** kepala tidak diubah (`#B4E1EB`, sama dengan app bar halaman anak), sehingga masih lebih hijau-biru daripada langit acuan (`#D4EEFE` hasil ukur gambar acuan).

## 4. Setelah menguji

Kirim: lembar K, lembar A sampai J dari 1B, dan satu tangkapan layar per `Gagal`. Saya tidak mengisi hasil atas nama perangkat.
