# Core Journey 01: UX Integration Fix

Ditulis untuk: Product Owner. Disusun 9 Desember 2026, diperbarui 10 Desember 2026 (penerimaan akhir). Status: **di-commit lokal, siap diperiksa.** Tidak ada push, merge, deploy, atau perubahan konfigurasi atau database produksi. Repo induk tidak disentuh. Semua teks baru berstatus **DRAF**; `docs/persetujuan-teks-rilis.json` tidak diubah.

Bukti gambar ada di [gambar-fix/](gambar-fix/). Perjalanan sebelumnya (kondisi "sebelum") ada di [PERJALANAN-SISWA.md](PERJALANAN-SISWA.md) dan [gambar/](gambar/).

## 1. Ringkasan

| Pekerjaan | Hasil |
|---|---|
| P0 Konsistensi jalur dan tujuan | Selesai. Perbaikan server disetujui PO; satu celah kasus seri ditemukan dan ditutup (3.1) |
| P1 Onboarding: penghitung langkah | "dari 7" urut di semua variasi. Yang dihitung 7 **langkah utama**; jumlah layar 7 sampai 9 (3.3) |
| P1 Eksplorasi: dua pintu | Dibedakan dengan label, tidak disatukan |
| P1 Pemilih tanggal | Selesai. Dapat dikosongkan, format `YYYY-MM-DD`, tanpa pergeseran zona waktu |
| Error 403 | Bukan regresi. Perilaku lama saat saklar fitur mati (6.4) |
| Regresi penuh | 1633 tes: 1583 lolos, 50 gagal, **0 kegagalan baru** (6.2) |
| Android | **Belum diuji.** Tidak ada perangkat atau emulator (bagian 7) |

Commit lokal di branch `lanjut-ui-01b-arah-saya`: `1ec0184` (perbaikan server dan tesnya), `bb6bd89` (perubahan aplikasi, tes, teks draf), dan commit dokumen yang memuat laporan ini.

## 2. Perjalanan siswa: sebelum dan sesudah

Akun sintetis, database dev terisolasi. 390 px terang kecuali disebut lain.

| Langkah | Sebelum | Sesudah | Gambar |
|---|---|---|---|
| Daftar, "Belum tahu" | Total langkah berubah menurut umur dan kelas (7, 8, atau 9 layar) | "dari 7" di semua cabang. `orang_tua` memakai nomor `usia`; `jenis` dan `prodi` memakai nomor `kelas` | `cj-daftar-*` |
| Arah Saya tanpa tujuan | Tanpa perubahan fungsi | Sama. Label pintu eksplorasi dibedakan | `cj-01`, `cj-akhir-arah-*` |
| Jalur Saya, tulis tujuan | Target adalah kotak teks bebas | Tombol pemilih tanggal. Panel Tahun, Bulan, Tanggal, "Kosongkan", "Tutup" | `cj-02` sampai `cj-05` |
| Tujuan dengan jalur Bekerja | Chip jalur tampak sama dengan jalur yang sudah dipilih. Arah Saya tetap berkata "Masih eksplorasi" | Kartu: "Bekerja (belum dipilih)". Arah Saya: "Jalur Bekerja belum kamu pilih." dengan tombol "Pilih jalur ini" | `cj-06`, `cj-07` |
| Sesudah mengetuk "Pilih jalur ini" | Tidak ada jalan pintas | Chip menjadi "Bekerja". Baris "Masih eksplorasi" dan kartu Jelajah hilang | `cj-08` |
| Dua tujuan | Arah Saya tidak menyebut tujuan lain | "1 tujuan lain" di kartu tujuan fokus | `cj-09`, `cj-10` |
| Target dikosongkan | Hapus teks manual | "Kosongkan" di panel. Reload mempertahankan data | `cj-11` sampai `cj-13` |
| Edit tujuan | Tujuan yang diedit berpindah ke urutan terakhir, sehingga **fokus berpindah sendiri** | Urutan tetap menurut waktu pembuatan tujuan pertama | tes, bagian 3.1 |
| Ganti akun a01 ke b01 | Tanpa kebocoran (sudah benar) | Tetap benar | `cj-17` |
| Tanpa tujuan, 1280 gelap | Tanpa perubahan fungsi | "Belum ada tujuan. Tulis tujuan" | `cj-14` |

## 3. Keputusan dan temuan

### 3.1 Temuan baru: tujuan fokus berpindah setelah diedit

Menyunting tujuan membuat baris versi baru (`diubah_dari_id`), baris lama berstatus `diubah`. `daftar()` mengurutkan menurut waktu baris, jadi tujuan yang baru diedit jatuh ke urutan terakhir dan **tujuan fokus berganti tanpa tindakan siswa**. Itu melanggar "jangan mengubah pilihan secara otomatis".

Perbaikan: `server/src/modul/tujuan/tujuan.layanan.js`. `daftar()` kini mengurutkan menurut `dibuat_pada` versi pertama dalam rantai. Bentuk respons tidak berubah. Ada tes yang gagal pada kode lama dan lolos pada kode baru (`jalur-tujuan.test.js`).

Ini perubahan **kode** server, tanpa migrasi atau perubahan database. PO menyetujuinya dengan syarat verifikasi.

**Celah yang ditemukan saat verifikasi (10 Desember).** Waktu disimpan per detik. Dua tujuan yang dibuat pada detik yang sama masih bisa bertukar urutan setelah salah satunya diedit. Seri kini diputus dengan id versi pertama. Tesnya gagal sebelum perbaikan dan lolos sesudahnya.

| Syarat | Bukti |
|---|---|
| Fokus bertahan setelah edit dan muat ulang | Browser: sesudah edit dan reload, kartu tetap menampilkan tujuan pertama dengan judul dan target baru, "1 tujuan lain" |
| Fokus sama di perangkat atau sesi lain | Browser: sesi login kedua menampilkan hal yang sama. Tes: dua token menerima daftar identik |
| Tujuan lain tidak terpengaruh | Tes: semua medan tujuan lain sama persis sebelum dan sesudah edit |
| Beberapa jalur | Tes: pilihan jalur tidak berubah oleh edit tujuan |
| Riwayat tujuan | Tes: versi 1 `diubah`, versi 2 `aktif` |
| Pengarsipan | Tes: dihentikan, diaktifkan lagi, dan diselesaikan tidak memindahkan posisi |

Tidak ada rute hapus tujuan di API, jadi rantai versi tidak bisa terputus lewat aplikasi.

### 3.2 Jalur: tawaran, bukan pilihan otomatis

Tag jalur pada tujuan **tidak** memilih jalur. Jalur hanya dipilih lewat `POST /jalur-minat/saya`. Karena itu Arah Saya dulu bisa berkata "Masih eksplorasi" untuk siswa yang menulis tujuan berjalur Bekerja. Saya tidak memilihkan jalur otomatis. Saya menampilkan fakta ("belum kamu pilih") dan satu tombol yang hanya bekerja bila siswa mengetuknya. Satu pemanggil di `ArahSayaV2.tsx`, dikunci tes. Jalur draf atau tidak tersedia ditampilkan netral, tanpa tawaran.

### 3.3 Penghitung langkah: yang dihitung langkah utama, bukan layar

Ditelusuri di browser untuk keempat variasi, dan dienumerasi dari kode untuk 12 kombinasi umur dan kelas:

| Variasi | Layar sebenarnya | Nomor yang tampil |
|---|---|---|
| 18+, SMP | 7 | 1 2 3 4 5 6 7 |
| Belum 18, SMP | 8 | 1 **1** 2 3 4 5 6 7 |
| 18+, SMA/SMK/MA | 8 | 1 2 3 4 5 6 **6** 7 |
| Belum 18, SMA/SMK/MA | 9 | 1 **1** 2 3 4 5 6 **6** 7 |

Totalnya selalu 7, tidak pernah mundur atau meloncat, dan layar terakhir selalu 7/7. Tetapi hanya variasi pertama yang jumlah layarnya sama dengan 7. Layar persetujuan wali memakai nomor gerbang usia, dan layar jenis sekolah memakai nomor kelas.

Alternatifnya menghitung layar apa adanya, tetapi totalnya akan berubah di tengah jalan (7 → 8 → 9), yaitu keluhan awal. Gerbang usia, persetujuan wali, dan persetujuan privasi tidak diubah.

### 3.4 Eksplorasi: dibedakan, bukan disatukan

Dua pintu menuju dua tempat berbeda: "Kenali jalur" menuju Jalur Saya, kartu Jelajah ("Lihat bidang dan profesi.") menuju `/discover`. Fungsinya berbeda, jadi tidak disatukan. Saklar Discover tetap mengendalikan kartu Jelajah. Tidak ada fitur nonaktif yang dibuka. Konten dummy tetap berlabel "[DUMMY]" di dev.

### 3.5 Pemilih tanggal: komponen JS, tanpa dependensi baru

`components/v2/PemilihTanggal.tsx` dan `lib/pemilihTanggal.ts`. Tanggal dirakit dari bilangan bulat menjadi `YYYY-MM-DD`; tidak ada objek `Date` lokal, jadi zona waktu tidak ikut campur. Dites pada zona UTC+14 (Kiritimati), UTC-11 (Pago Pago), dan Jakarta, termasuk tahun kabisat. Rentang tahun: tahun ini sampai sepuluh tahun lagi, selalu memuat tahun yang sudah tersimpan. Saya tidak memakai pemilih native karena tidak ada dependensi yang terpasang untuk itu dan saya tidak bisa menguji native.

## 4. Berkas yang berubah

Kode: `ArahSayaV2.tsx`, `DaftarV2.tsx`, `JalurSayaV2.tsx`, `components/v2/index.ts`, `useArahSaya.ts`, `alurMasukV2.ts`, `arahSaya.ts`, `jalurSayaV2.ts`, `tujuan.layanan.js`. Baru: `PemilihTanggal.tsx`, `pemilihTanggal.ts`. Tes: `core-journey-01.test.js` (baru, 17 tes), `jalur-tujuan.test.js`, `navigasi-049.test.js`, `jalur-saya-v2.test.js`, `web-fungsional-046.test.js`. Dokumen: dua berkas `draf-teks-*`, laporan ini, dan `gambar-fix/`.

## 5. Teks DRAF baru atau berubah

| Teks | Tempat |
|---|---|
| "Belum dipilih", "Tahun", "Bulan", "Tanggal", "Tahun sebelumnya", "Tahun berikutnya", "Tutup" | pemilih tanggal |
| "Ketuk untuk memilih tanggal." (sebelumnya petunjuk kotak teks) | Target waktu |
| "belum dipilih" (di samping label jalur), "Pilih jalur ini" | Jalur Saya |
| "Jalur {nama} belum kamu pilih.", "Pilih jalur ini", "{n} tujuan lain" | Arah Saya |
| "Kenali jalur" (sebelumnya "Eksplorasi jalur"), "Lihat bidang dan profesi." (sebelumnya "Kenali bidang.") | pintu eksplorasi |

Semua tercatat di `docs/draf-teks-navigasi-v2.md` dan `docs/draf-teks-jalur-saya-v2.md`. Batas 40 kata pada teks tetap Arah Saya dikunci tes pada kasus terburuk yang bisa dicapai.

## 6. Hasil pengujian

### 6.1 Terverifikasi

| Pemeriksaan | Hasil | Tanggal |
|---|---|---|
| `tsc --noEmit` | lolos | 10 Des |
| 10 berkas tes terarah | 158 dari 158 lolos | 10 Des |
| Seluruh 141 berkas tes, satu per satu, pada kode yang di-commit | 1633 tes, 1583 lolos, 50 gagal | 10 Des |
| Penghitung pendaftaran, empat variasi, di browser | sesuai tabel 3.3 | 10 Des |
| Fokus tujuan: edit, reload, perangkat kedua | bertahan | 10 Des |
| Web 390 dan 1280 px, terang dan gelap | sesuai; gambar di `gambar-fix/` | 9 Des |
| Pemilih di 360 px | 45 kontrol, 0 di bawah 44 pt, tanpa gulir horizontal | 9 Des |
| Papan ketik pemilih | Enter dan Space bekerja; fokus kembali ke tombol pemicu | 9 Des |
| Regresi 01A dan v1 di browser | sesuai harapan | 9 Des |

### 6.2 Kegagalan lama: 50

Ke-28 berkas yang memuat kegagalan dijalankan juga pada commit sebelum Core Journey 01 (`47dd568`). Nama tes yang gagal sama persis: tidak ada yang hanya muncul sesudah perubahan, dan tidak ada yang hanya muncul sebelumnya.

- 41 karena tes membaca folder di luar repo aplikasi (repo induk tidak berdampingan di salinan ini).
- 9 sebab lain: `butir-pribadi`, `dependensi-server`, `discover`, `fondasi-desain-v2`, `info-penting-tanggal`, `kebijakan-privasi`, `konten-banner`, `proxy`, `server-hapus-samarkan-035` (masing-masing satu). Penyebabnya tidak saya selidiki; di luar tugas ini.

### 6.3 Kegagalan baru: 0

Dua jenis kegagalan sempat muncul selama pengerjaan dan sudah selesai:
- `web-fungsional-046` mengunci isian teks Target yang memang diganti. Tesnya diperbarui menjadi pemeriksaan pemilih dan tombol Simpan.
- Penjaga "server tidak berubah" (`perbaikan-mode-gelap-039`, `rekam-jejak-v2`) gagal selama perubahan server belum di-commit karena memeriksa `git status`. Sesudah commit keduanya lolos **tanpa tesnya diubah**.

### 6.4 Investigasi 403

| Hal | Temuan |
|---|---|
| Endpoint | `GET /api/v1/pengguna/event` (satu-satunya respons ≥ 400 pada penelusuran pendaftaran dan 8 halaman) |
| Kondisi | Akun SMP (kelas 7–9), saklar `event_sekolah_aktif` = 0 (bawaan). Muncul saat membuka Arah Saya, Langkah Saya, Jejak Waktu. Akun SMK tidak memanggilnya |
| Penyebab | Aplikasi tidak tahu keadaan saklar, jadi tetap memanggil; server menjawab `403 FITUR_BELUM_AKTIF`. Disengaja (LANJUT_076) dan tertulis di komentar kode |
| Bukti | Saklar 0 → 403; saklar 1 → 200; dikembalikan 0 → 403 (database uji sementara) |
| Dampak | Hanya baris galat di konsol peramban. Siswa tidak melihat pesan apa pun. Tidak diulang otomatis |
| Regresi? | Tidak. Pemanggil yang sama ada di commit dasar `284495e`; Core Journey 01 tidak menyentuhnya. **Tidak diubah** |

### 6.5 Belum diverifikasi
- **Android native.**
- Pembaca layar (TalkBack, VoiceOver). ARIA dan label hanya diperiksa di web.
- Perangkat kedua diuji sebagai sesi peramban terpisah, bukan perangkat fisik.

## 7. Android: prosedur dan daftar periksa

Prosedur lengkap: [ANDROID-EXPO-GO-SDK57.md](ANDROID-EXPO-GO-SDK57.md). Tidak ada bukti Android pada laporan ini.

Hal yang perlu dicoba di perangkat untuk perubahan ini:
1. Daftar sebagai "Belum tahu" kelas 11 SMK: penanda tetap "dari 7" di tiap layar.
2. Jalur Saya, Tulis tujuan: ketuk "Target waktu". Panel terbuka tanpa menutup papan ketik secara aneh; semua tombol mudah diketuk; Desember lalu 25 menyimpan "25 Desember" (bukan 24 atau 26).
3. Ubah zona waktu perangkat ke yang jauh (mis. UTC+14), ulangi nomor 2: tanggal sama.
4. "Kosongkan" menghapus target; simpan; buka ulang: kosong.
5. Tujuan berjalur Bekerja: Arah Saya menampilkan tawaran; ketuk "Pilih jalur ini" mengubahnya.
6. Dengan TalkBack: pemicu diumumkan beserta nilainya; tahun diumumkan saat berubah; sesudah memilih tanggal fokus kembali ke pemicu.
7. Layar kecil (360 px) dan font besar: tanpa teks terpotong di panel.

## 8. Risiko dan hal terbuka

- Android native belum diuji (bagian 7).
- Penghitung "dari 7" menghitung langkah utama; siswa melihat nomor berulang pada satu atau dua layar (3.3).
- "Belum tahu" tersimpan di perangkat, bukan di akun: di perangkat baru, siswa ditanya jalur lagi (perilaku lama).
- Seluruh teks baru masih DRAF.
- Pemilih tanggal mencakup tahun ini sampai sepuluh tahun lagi. Target di masa lalu tidak diberi peringatan.
- 50 kegagalan tes lama tetap ada; sebagian bisa menutupi kegagalan baru di berkas yang sama bila hanya jumlahnya yang dilihat. Bandingkan per nama tes.
- Branch belum di-push; semua commit hanya ada di komputer ini.
- Mode antislop tidak ditetapkan; aturannya diterapkan sebagai pedoman.
