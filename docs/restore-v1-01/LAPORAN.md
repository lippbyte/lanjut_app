# Restore Visual Identity v1: layar acuan Arah Saya

> Pembaruan 15 Des 2026: putaran penyempurnaan visual (wordmark, mode gelap, Git) ada di `PENERIMAAN-VISUAL.md`. Gambar putaran pertama
> dipindah ke `gambar/putaran-1-diganti/`; gambar yang berlaku ada di `gambar/akhir/`. Bagian 10 butir 1 dan 2 di bawah sudah digantikan.

Status: siap review Product Owner. Semua teks baru atau berubah berstatus **DRAF** untuk rilis.
Belum di-commit, belum di-push. Repo acuan (`lanjut-app`) tidak diubah.

## 1. Hasil singkat

Arah Saya dan navigasi utama (app bar, bilah tab, transisi halaman) kini memakai identitas visual v1:
app bar biru muda dengan maskot dan wordmark, kepala gradien biru dengan sapaan, lembar putih bersudut 24,
kartu lembut, huruf Poppins, bilah tab putih dengan pil biru muda di bawah ikon aktif. Seluruh data,
API, dan interaksi v2 tetap (kartu tujuan, chip jalur, langkah berikutnya, Semua langkah, pintu Jelajah,
dialog Pilih arahmu, gerbang jalur pertama).

Gambar utama: `gambar/banding-arah-saya-visual12.png` (v1 asli | v2 sebelum | v2 sesudah).

## 2. Karakter visual v1 yang dipertahankan (dari hasil render, bukan dari kode)

| Karakter | Di v1 hasil render | Di v2 sesudah |
|---|---|---|
| App bar | biru muda #B4E1EB, maskot kiri, wordmark putih tengah, tombol profil bulat putih kanan | sama, tetapi wordmark di atas bidang navy (lihat PENERIMAAN-VISUAL.md); tombol profil berlabel "Akun & Privasi" |
| Kepala | gradien biru, sapaan besar, lembar putih bersudut 24 menimpa kepala | sama (gradien kepalaAtas ke kepalaBawah) |
| Huruf | Poppins 400/500/600, badan 16/26, label kapital berjarak | Poppins di layar acuan dan navigasi saja |
| Kartu | radius 24, putih bergaris tipis atau biru lembut #E4F3F7 | sama; kartu tujuan putih, kartu langkah biru lembut |
| Tombol | bulat, utama biru #456A8C | tombol panah bulat pada kartu langkah |
| Tab bar | putih, garis tipis, ikon aktif di atas pil biru lembut, label tebal | sama; 5 tab v2 |
| Maskot | garis biru di keadaan kosong | tetap di atas lingkaran latarMaskot (keputusan PO 24 Nov) |

Sengaja tidak ditiru: tombol Ngobrol bulat di tengah tab (v2 belum punya fiturnya, R-23/R-24), angka
"0 dari 3 langkah" dan grid ikon v1 (isi v1 yang sudah diganti Arah Saya), teks pendukung 13 px (v2 memakai 14).

## 3. Tiga hasil dibandingkan

Tiga kolom pada `gambar/banding-arah-saya-visual12.png`:
1. v1 asli: `gambar/v1-asli-beranda-390.png`
2. v2 sebelum: `gambar/v2-sebelum-arah-saya-390.png`
3. v2 sesudah: `gambar/v2-sesudah-visual12-390-arah-saya.png`

Tambahan: akun tanpa tujuan dan mode gelap (`banding-arah-saya-jalur12.png`), halaman anak dengan app bar baru
(`banding-halaman-anak.png`).

Data setara: akun uji sintetis kelas 12, jalur Melanjutkan Pendidikan, tujuan "Kuliah di jurusan Keperawatan",
2 langkah. Viewport 390x844, Chromium, API dan MySQL lokal terisolasi (bukan data siswa).

## 4. Alasan keputusan desain (satu baris tiap keputusan, R-31)

- Gradien biru kepala: itu identitas v1 yang disukai PO dan memisahkan sapaan dari isi (hierarki), bukan hiasan.
- Poppins: huruf merek v1; hanya di dalam layar acuan dan navigasi agar layar lain tidak berubah sebelum disetujui.
- Kartu 24 pt lembut: bentuk v1; satu kartu "hero" per layar (kartu langkah) mengikuti standar EDILAKSO.
- Eyebrow "TUJUAN" kapital berjarak: dipakai satu kali sebagai label kartu, sesuai v1 ("MULAI DARI SINI").
- Pil biru di tab aktif: penanda aktif v1; tidak hanya warna (ikon terisi dan label tebal juga berubah).
- Tombol panah bulat: pengganti tepi tebal kartu "sorot" lama; satu aksi utama jelas.
- Tombol profil tanpa teks "Akun": v1 hanya ikon; nama aksesibel "Akun & Privasi" tetap.
- Gerak: hanya opacity dan transform (muncul naik 8 pt, jeda 50 ms untuk 10 item pertama, tekan skala 0,97);
  mati bila Kurangi gerakan menyala.

## 5. Teks yang disederhanakan (DRAF)

Teks Arah Saya sudah pendek (di bawah 40 kata per keadaan), jadi hanya dua perubahan:
1. Meta kartu tujuan tidak lagi mengulang jalur yang sudah tampil sebagai chip. Dulu: "Melanjutkan Pendidikan · Target 30 Juni 2027"
   plus chip "Melanjutkan Pendidikan". Sekarang: "Target 30 Juni 2027". Makna dan ketentuan privasi tidak berubah.
2. Kata "Akun" di app bar mobile dihapus dari tampilan (ikon profil bulat saja). Nama untuk pembaca layar tetap "Akun & Privasi".

Tidak diubah, dengan alasan: kalimat "Belum ada tujuan." dan "Tulis tujuan" (keputusan Sprint 01B, dikutip banyak dokumen dan uji),
semua teks status, galat, dan keterangan privasi.

## 6. Interaksi yang ditambah

| Hal | Implementasi | Catatan |
|---|---|---|
| Umpan tekan | skala 0,97 dan opasitas 0,9 pada kartu, tab, tombol profil | skala dimatikan saat Kurangi gerakan |
| Transisi navigasi | halaman memudar dan naik 8 pt, 200 ms | satu animasi, bukan per elemen |
| Status aktif | pil tab memudar dan melebar sebentar | tetap terbaca tanpa animasi |
| Memuat | kerangka berbentuk kartu (tidak ada lompatan tata letak) | `gambar/v2-sesudah-visual12-skeleton-390.png` |
| Kosong | maskot di lingkaran latarMaskot, judul, satu kalimat, satu tombol | kode dan uji; lihat batasan |
| Galat | kartu galat dengan Coba lagi | `gambar/v2-sesudah-visual12-galat-390.png` |
| Bilah progres | lebar beranimasi, peran progressbar dengan label teks | |
| Reduced motion | semua gerak lewat `gerakBoleh(kurangiGerak)` | `gambar/v2-sesudah-visual12-kurangi-gerak-390.png` |

Tidak dikerjakan dengan alasan: bottom sheet (dialog "Pilih arahmu" memuat daftar panjang dan perlu fokus terkunci;
mengubahnya menyentuh komponen bersama), umpan formulir (Arah Saya tidak punya isian; umpan sibuk dan galat tombol
"Pilih jalur ini" sudah ada dan tidak diubah).

## 7. Delivery Gate (antislop)

Direction: identitas v1 dan EDILAKSO-DESIGN-STANDARD.md. Dial: ENERGY 2 / RHYTHM 2 / MOTION 1. Dibaca sebagai: layar rumah
aplikasi persiapan lanjut sekolah untuk siswa SMP dan SMA, gaya v1 hangat biru lembut.

| Item | Status | Bukti |
|---|---|---|
| R-02 tanpa em dash | PASS | uji `restore-v1-arah-saya.test.js` memeriksa berkas baru; laporan ini juga |
| R-03 mobile | PASS | scrollWidth sama dengan lebar jendela di 360, 390, 820, 1280; teks tidak keluar kartu |
| R-25 kontras | PASS dengan satu catatan | `kontras-token.js`: 41 pasangan mode gelap 0 gagal dan terang 0 gagal; catatan wordmark di bawah |
| R-27 keadaan | PASS dengan batasan | memuat dan galat difoto; kosong ada di kode dan uji, belum difoto |
| R-32 keyboard | PASS | urutan Tab: lewati ke konten, Akun & Privasi, kartu tujuan, chip jalur, kartu langkah, Semua langkah, tab; cincin fokus 2 px terlihat (`fokus-keyboard`) |
| R-34 dua mode | PASS | terang dan gelap difoto di 390 dan 1280; warna kepala gelap adalah turunan baru (v1 tidak punya mode gelap) |
| R-35 klik | PASS di web | tab Jelajah ke /discover, Langkah Saya ke /langkah-saya, Jejak Waktu ke /jejak-waktu, Jalur Saya ke /jalur-tujuan; profil ke /akun; chip dan kartu tujuan ke /jalur-tujuan; kartu langkah ke /langkah-saya?sorot=...; Semua langkah ke /langkah-saya; 0 galat konsol |
| R-39 | PASS | semua kontrol memakai `Sentuh` dengan peran dan label; target 44 pt; reduced motion |
| R-23 aset | PASS | maskot dan wordmark aset repo yang sudah ada; tidak ada aset baru |
| R-17/18/36/38 | PASS | tidak ada angka, testimoni, atau klaim baru |

## 8. Pengujian

- `npx tsc --noEmit`: bersih.
- Uji baru `server/tests/restore-v1-arah-saya.test.js`: 12 lulus.
- Seluruh `npm test` (server, basis data uji sementara): 1661 uji, 49 gagal. Sebelum perubahan: 1649 uji dan kegagalan lama
  yang sama (nama sama; lingkungan ini punya 48). Satu nama baru gagal: "Tanpa warna atau jarak tertulis langsung di layar v2",
  karena `gap: 6` di `components/screens/v2/BidangV2.tsx`, berkas yang diubah orang lain di working tree dan tidak saya sentuh.
- Delapan uji lama saya selaraskan ke struktur baru tanpa melonggarkan maksudnya: `arah-saya-01b`, `jejak-waktu-langkah-saya-v2`,
  `mode-gelap-v2`, `navigasi-v2`, `perbaikan-mode-gelap-039` (pola mencari di `ArahSayaUI`, `AppBarV2`, `PilIkon`).

## 9. Cara mencoba

Web: dari folder app, `npm run web:jelajah` (server `npm run android:jelajah:server` bila perlu), lalu masuk dengan akun dev
dan buka Arah Saya. Perbandingan v1 memakai salinan repo acuan terpisah; repo acuan tidak diubah.

Expo Go (Android): `npm run android:jelajah:server` lalu `npm run android:jelajah`, pindai QR. Daftar cek di HP:
1. Arah Saya: app bar biru, sapaan, lembar putih bulat di bawah kepala.
2. Tekan kartu dan tab: terasa menyusut sebentar. 3. Pindah tab: halaman memudar halus.
4. Tombol kembali Android dari halaman anak. 5. Mode gelap sistem. 6. Pengaturan Kurangi gerakan: animasi hilang.
7. Ukuran huruf sistem besar: label tab turun ke dua baris, tidak terpotong.

## 10. Batasan jujur dan keputusan untuk PO

Belum diverifikasi:
- **Expo Go / Android nyata: belum dijalankan** (tidak ada perangkat di sesi ini). Hanya web yang diuji. Bayangan, font Poppins di native, dan tombol kembali Android perlu dicoba PO.
- Dokumentasi Expo v57 dari AGENTS.md tidak bisa saya buka di sesi ini. Saya hanya memakai `Animated` standar React Native dan
  `expo-linear-gradient` yang sudah ada di dependensi dan sudah dipakai layar v1; tidak ada paket baru.
- Keadaan kosong langkah (maskot) tidak berhasil difoto: akun uji selalu mendapat saran langkah.
- Sidebar desktop dan tablet belum di-restyle (masih badge navy); hanya mobile (di bawah 768) memakai app bar baru.

Keputusan untuk PO:
1. Wordmark putih di atas biru muda berkontras sekitar 1,4:1 (logo dikecualikan dari aturan kontras teks, tetapi terbaca lemah, sama seperti v1).
   Ini membalik opsi D (badge navy). Beri tanda [PERLU DIKONFIRMASI] sudah ada di kode.
2. Warna kepala mode gelap (#1E3761 ke #16294A) adalah turunan saya.
3. Tombol profil hanya ikon (tanpa kata "Akun").
4. Poppins baru berlaku di Arah Saya dan navigasi; layar lain masih Source Sans sampai disetujui.
5. Maskot keadaan kosong tetap di lingkaran #B4E1EB (keputusan 24 Nov), tidak polos seperti v1.
6. Tombol Ngobrol di tengah tab v1 tidak dibuat karena belum ada fiturnya.
7. Perubahan lain di working tree (JelajahV2, BidangV2, GridResponsifV2, JelajahUI) bukan milik pekerjaan ini.

## 11. Berkas

Baru: `components/screens/v2/ArahSayaUI.tsx`, `components/screens/v2/AppBarV2.tsx`, `server/tests/restore-v1-arah-saya.test.js`.
Diubah: `ArahSayaV2.tsx`, `AppShellV2.tsx`, `TabBarV2.tsx`, `components/v2/Teks.tsx`, `lib/arahSaya.ts` (fungsi `metaTujuan`),
`theme/v2/{warna,token,konteks,index}`, lima uji lama.
