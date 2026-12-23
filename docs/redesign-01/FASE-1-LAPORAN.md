# LANJUT-UI-REDESIGN-01, Fase 1: Shell dan Arah Saya

Disusun 15 Desember 2026. Status: **DRAF, menunggu penerimaan Product Owner**. Semua teks baru tetap DRAF.
Prinsip kerja: mockup adalah acuan estetika; kode sumber dan kontrak produk adalah acuan kebenaran fungsi.

**Cakupan bukti: web (Chromium, 360 dan 390 lebar, terang dan gelap).** Android/Expo Go **belum diuji**; rencananya ada di
[EXPO-GO-FASE-1.md](EXPO-GO-FASE-1.md). Tidak ada klaim Android lulus.

Design Read: layar beranda aplikasi pendamping siswa SMA/SMK, gaya Living Companion (pastel biru resmi, Poppins, maskot resmi),
dial ENERGY 2 / RHYTHM 2 / MOTION 1. Arahan desain: persetujuan PO atas "Living Companion" dan token v2 yang ada.

## 1. Yang berubah

| Berkas | Perubahan | Alasan (satu baris) |
|---|---|---|
| `theme/v2/token.ts` | `radius.hero` 28, `elevasi.melayang`, varian teks `hero` 30/38 Poppins, `ukuran.maskotHero` 72 dan `maskotRingkas` 56, **`ukuran.sentuhMin` 44 menjadi 48** | Kepala bergradasi, kapsul tab, sapaan besar; syarat sentuh PO 48 |
| `components/v2/Teks.tsx`, `IkonV2.tsx` | Varian `hero` dirender sebagai `<h1>`; ikon `tujuan` (Target) | Satu judul semantik per layar; kartu tujuan butuh ikon sendiri |
| `components/screens/v2/ArahSayaUI.tsx` | Kepala gradien + awan, lembar putih bersudut 28, kartu utama berwarna penuh, ubin pintu, maskot pendamping | Hierarki: satu aksi utama, satu pendamping |
| `components/screens/v2/ArahSayaV2.tsx` | Sapaan hero, maskot dengan gelembung, progres sebaris, pemadatan layar pendek | Kartu "Langkah berikutnya" utuh di atas tab bar pada 360x640 |
| `components/screens/v2/TabBarV2.tsx` | Kapsul melayang, bayangan lembut, tanpa tombol Ngobrol | Gaya acuan; Ngobrol hanya konsep mockup |
| `lib/maskotArah.ts`, `hooks/usePetunjukMaskot.ts` (baru) | Pemilih petunjuk maskot (murni) dan penyimpanan matikan/tutup per akun | Petunjuk jujur, dapat ditutup dan dimatikan |
| `server/tests/redesign-01-fase1.test.js` (baru, 9 tes), `restore-v1-arah-saya.test.js` (1 asersi diubah) | Tes Fase 1; asersi `aksi="bulat"` menjadi `varian="utama"` | Kartu utama memang dirancang ulang |

Tidak disentuh: `AppBarV2`, sidebar tablet/desktop, `BidangV2`, `GridResponsifV2`, `JelajahV2`, `JelajahUI` (pekerjaan lain), `eas.json`,
basis data, versi Expo, `docs/persetujuan-teks-rilis.json`. Tidak ada dependensi baru. Tidak ada rute atau fungsi baru.

## 2. Hasil dari kode dan alat

| Pemeriksaan | Hasil |
|---|---|
| `tsc --noEmit` | Tanpa galat |
| Tes terarah (13 berkas: restore-v1, redesign-01-fase1, arah-saya-01a/01b, core-journey-01, navigasi-v2, navigasi-049, mode-gelap-v2, fondasi-desain-v2, responsif-web-045, perbaikan-mode-gelap-039, alat-belajar-saklar-040, jejak-waktu-langkah-saya-v2) | 172 tes, 171 lulus, 1 gagal |
| Yang gagal | `fondasi-desain-v2`: "Tidak ada layar... v1 yang memakai tema atau komponen v2" karena `app/+not-found.tsx`. **Sudah gagal sebelum Fase 1** (garis dasar 151 tes, 150 lulus, 1 gagal); bukan dari perubahan ini |
| `node server/tools/kontras-token.js` | 41 pasangan per mode, 0 gagal (terang dan gelap) |
| Kontras baru | Putih di `aksen` 6,70:1 (terang); teks pada ujung gradasi kartu utama 6,70 dan 8,15 (terang), 8,64 dan 12,22 (gelap); garis maskot putih di `permukaan` gelap 14,48:1 |

## 3. Bukti web (akun uji sintetis, API uji lokal)

Berkas ada di `gambar/fase1/`. Ukuran diukur dari DOM (piksel CSS):

| Viewport | Kartu Langkah berikutnya | Puncak tab bar | Jarak | Lebar dokumen / jendela |
|---|---|---|---|---|
| 360x640 | 404 sampai 504 | 542 | 38 | 360 / 360 |
| 360x612 (uji tekan: 640 dikurangi bilah status) | 404 sampai 504 | 514 | 10 | 360 / 360 |
| 360x740 | 404 sampai 504 | 642 | 138 | 360 / 360 |
| 390x844 | 514 sampai 630 | 746 | 116 | 390 / 390 |
| 1280x800 (sidebar, jalur lama) | tidak terpotong | n/a | n/a | 1280 / 1280 |

Sebelum pemadatan, kartu itu terpotong tab bar pada 360x640 dan 360x740. Konsol: **0 galat** pada semua pemuatan.
Satu `<h1>` per layar. Catatan: tinggi 612 meniru HP 640 dp yang kehilangan bilah status; sisa jarak 10 pt masih menyempit bila
HP memakai navigasi tiga tombol (inset bawah lebih tinggi). Kartu tetap bisa digulir ke atas tab bar.

### Perbandingan dengan `01_arah_saya.png` (`banding-1-acuan-vs-hasil.png`)

Ukuran acuan diperkirakan dari gambar 863x1822 yang diskalakan ke lebar 390 (galat sekitar 4 pt). Selisih berikut **disengaja**
dan masing-masing punya sebab:

| No | Acuan | Hasil | Sebab |
|---|---|---|---|
| 1 | Kelinci berwarna dan berpose, sekitar 86 pt | Maskot garis putih resmi di lingkaran navy 72 pt | Aset berwarna belum ada; "jangan membuat maskot baru". Garis biru resmi di `latarMaskot` terlalu pucat pada ukuran ini |
| 2 | Ilustrasi sekolah, bukit, jalan (sekitar 135x150 pt) | Dua awan vektor transparan setengah | Aset ilustrasi belum ada; awan ditandai dekorasi sementara |
| 3 | Kepala sekitar 356 pt | Kepala sekitar 198 pt (lembar mulai di 198) | Akibat nomor 2 |
| 4 | Lencana "Arah Saya" dan subjudul "Kamu semakin dekat..." | Tidak ada | Teks hasil generasi, bukan teks produk; judul layar ada di tab bar |
| 5 | Emoji tangan, tanda seru, lonceng notifikasi | Tidak ada | Fitur notifikasi tidak ada; "jangan menyalin teks atau fitur karangan" |
| 6 | Wordmark biru hasil generasi | Wordmark resmi dalam kapsul navy (Restore v1) | Aturan: jangan mengganti wordmark resmi |
| 7 | Gelembung 5 baris, teks motivasi | Gelembung 1 baris, maksimal 6 kata, tergantung keadaan nyata, dapat ditutup dan dimatikan | Tidak ada obrolan atau penilaian palsu |
| 8 | Kartu tujuan: label huruf biasa, batang penuh lebar, "70%" | Label kapital berjarak (dari baseline v1), batang dan "0/2 langkah" sebaris, tanggal target | Tidak ada persen karangan; hanya data nyata |
| 9 | Kartu tujuan sekitar 109 pt | Sekitar 195 pt (judul dua baris + tanggal + label) | Data nyata lebih panjang dari teks mockup |
| 10 | Kartu aksi biru terang, ikon petir, kilau | Gradasi `aksen` ke `aksenTekan` (6,70 sampai 8,15:1 dengan teks putih), ikon daftar | Biru terang pada mockup memberi teks putih 2,0 sampai 3,3:1 (empat titik piksel diukur pada gambar acuan), gagal R-25 untuk teks biasa |
| 11 | Tiga ubin: Jelajah, Jalur Saya, Langkah Saya | Tidak ada pada keadaan biasa; ubin Jelajah hanya saat belum ada tujuan | Ketiganya sudah menjadi tab (keputusan 01B); mengulang berarti dua jalan ke tempat yang sama |
| 12 | Tab bar rata penuh dengan tombol Ngobrol bulat di tengah | Kapsul melayang, lima tab, tanpa Ngobrol | Ngobrol hanya konsep visual (README acuan); rute Ngobrol di balik saklar `alatBelajar` dan persetujuan AI |
| 13 | Label tab pendek ("Jalur", "Langkah") | "Jalur Saya", "Langkah Saya", "Jejak Waktu" dua baris | Nama tab yang sudah diterima di Restore v1 |
| 14 | Langit biru pucat di seluruh latar | Gradasi hanya di kepala, lembar putih (`halaman`) | Latar harus mengikuti token dua mode; baseline Restore v1 |

## 4. Rekaman uji klik (R-35), web, akun uji sintetis

Hasil dari `D:\lanjut-visual-qa\f1-state.js` dan `f1-extra.js` (di luar repositori). Setiap baris dijalankan di Chromium dan diperiksa
dari URL atau teks yang muncul.

| Aksi | Hasil |
|---|---|
| Kartu Tujuan | Pindah ke `/jalur-tujuan` |
| Chip jalur | Pindah ke `/jalur-tujuan` |
| Kartu Langkah berikutnya | Pindah ke `/langkah-saya?sorot=<id langkah>` |
| Semua langkah | Pindah ke `/langkah-saya` |
| Tombol profil | Pindah ke `/akun` |
| Tab Jelajah, Langkah Saya, Jejak Waktu, Jalur Saya | `/discover`, `/langkah-saya`, `/jejak-waktu`, `/jalur-tujuan` |
| Ubin Jelajah | `/discover` |
| Ketuk maskot | Panel "Aku hanya memberi petunjuk, belum bisa menjawab." dengan Matikan petunjuk dan Kembali |
| Kembali | Panel tertutup, gelembung muncul lagi |
| Tutup petunjuk (X) | Gelembung hilang; muat ulang: muncul lagi (hanya sesi ini); posisi kartu di bawah tetap (514 dan 514) |
| Matikan petunjuk, muat ulang | Tetap mati (tersimpan per akun); panel menawarkan Nyalakan petunjuk, ketuk: gelembung kembali |
| Selesaikan satu langkah di Langkah Saya, kembali lewat tab | Gelembung "Satu langkah selesai." dan "1/2 langkah"; data uji dipulihkan |
| Tab berurutan dengan keyboard | Fokus: tautan lewati, profil, maskot, tutup petunjuk, dan seterusnya; garis fokus 2 px pada tiap elemen |
| Enter pada maskot | Panel terbuka |
| Tidak ada kolom ketik | 0 elemen `input`/`textarea` di layar |
| Keadaan: tanpa tujuan, tujuan tanpa langkah, semua langkah selesai (2/2), belum pilih jalur, memuat, galat jaringan | Semua tampil sesuai desain (`banding-3-keadaan.png`, `keadaan-memuat-layar-390.png`); galat punya tombol Coba lagi dan Coba lagi memulihkan layar |
| Mode gelap (normal, tujuan tanpa langkah, selesai) dan gerak dikurangi | Tampil dan berfungsi |

Koreksi jujur: satu cek pertama gagal ("tanpa tujuan") karena harapan saya salah. Akun itu punya langkah dari daftar periksa, jadi
maskot memang berkata "Satu langkah kecil dulu."; harapan diperbaiki, bukan perilaku. Beberapa putaran uji terganggu batas laju API
(300 permintaan per 15 menit); API uji dimulai ulang antarkelompok, bukan cacat produk.

## 5. Delivery Gate

| Butir | Status | Bukti |
|---|---|---|
| R-02 tanpa em dash | PASS | Tes membaca berkas Fase 1; dokumen ini ditulis tanpa em dash |
| R-03 mobile | PASS (web) | Lebar dokumen sama dengan lebar jendela di 360 dan 390; target sentuh 48; kartu utama utuh di 360x640 |
| R-17/18/36/38 tanpa angka atau klaim karangan | PASS | Tes: tanpa `\d+%`; progres hanya "x/y langkah" dari data; teks maskot tanpa angka dan tanpa klaim AI |
| R-23 aset | PASS dengan catatan | Hanya aset resmi (`mascot-white.png`); awan vektor diberi label dekorasi sementara; tidak ada logo, avatar, atau foto baru |
| R-24 navigasi | PASS | Lima tab nyata; tanpa tombol Ngobrol |
| R-25 kontras | PASS | `kontras-token.js` 0 gagal; angka di bagian 2 |
| R-26 kontrol hidup | PASS | Bagian 4 |
| R-27 keadaan kosong, memuat, galat | PASS | Bagian 4 dan `banding-3-keadaan.png` |
| R-32 keyboard dan fokus | PASS dengan catatan | Tab dan Enter terbukti; panel maskot bukan modal dan ditutup dengan tombol Kembali, belum dengan Escape |
| R-34 dua mode | PASS (web) | Terang dan gelap difoto dan diklik |
| R-35 dijalankan dan diklik | PASS (web) | Bagian 4; konsol 0 galat |
| R-39 semantik | PASS (web) | Maskot dan tutup punya nama; gambar `accessible={false}`; gerak dikurangi mematikan denyut (tes kode) |
| R-40 performa | Tidak diukur | Tidak ada angka performa yang dilaporkan |
| R-01/04/09/10/12/13/14/19/22 | PASS | Gradasi hanya untuk kepala (identitas) dan satu kartu aksi (hierarki); ikon Phosphor yang sudah ada; tanpa lencana, kaca, atau cahaya; bayangan hanya kapsul tab dan gelembung; kartu berbeda ukuran menurut peran; gerak: satu denyut per sesi, umpan tekan, isi batang, semua mati saat gerak dikurangi |
| Android / Expo Go | **TIDAK DIUJI** | Hanya web; lihat bagian 7 |

## 6. Risiko dan batas

1. **`ukuran.sentuhMin` 44 menjadi 48 berlaku di semua layar v2.** Saya hanya meninjau Arah Saya secara visual; layar lain belum dilihat ulang
   dan bisa bergeser. Periksa saat Fase 2.
2. Membuka panel maskot membesarkan kepala dan menggeser kartu ke bawah sekitar 75 pt (aksi pengguna, sementara); kartu mungkin turun di bawah tab bar sampai panel ditutup.
3. `AppBar` (tidak diubah) masih memuat maskot kecil pucat di kiri, jadi ada dua maskot di layar. Keputusan PO: tetap atau hapus.
4. Kerangka memuat memakai batang abu sangat muda di kartu putih; terbaca lemah (dekoratif, dari baseline).
5. Label "Arahku" dan "Tujuan" tetap kapital berjarak (baseline v1); acuan memakai huruf biasa.
6. Bayangan kapsul tab memakai `boxShadow` RN 0.86; perilakunya di Android belum dilihat.
7. Gelembung hanya satu pesan per keadaan; teksnya DRAF dan di luar anggaran 40 kata layar (opsional, dapat ditutup).
8. Akun uji sintetis ada di basis data dev lokal (`lanjut_dev`): `uji.redesign12`, `uji.rdtanpa12`, `uji.rdbaru12`, `uji.rdtujuan12`, `uji.rdselesai12` (sandi uji dalam skrip QA, bukan di repositori).

Di luar cakupan Fase 1: Jalur Saya, Langkah Saya, detail tujuan, tulis tujuan (Fase 2); Jelajah (3); Level-In, Arsip, Rekam Jejak (4); onboarding, akun, BK, Ngobrol (5); sidebar tablet/desktop; aset ilustrasi baru; tombol Ngobrol; notifikasi.

## 7. Rencana UAT Expo Go

Lengkap di [EXPO-GO-FASE-1.md](EXPO-GO-FASE-1.md) (21 baris cek). Intinya: HP Android dengan Expo Go SDK 57, akun uji, server lewat
`npm run android:jelajah:server` dan aplikasi lewat `npm run android:jelajah`. Perhatikan terutama: Poppins termuat di native, kartu utama
utuh di atas tab bar pada layar kecil, bayangan kapsul tab, target sentuh, ukuran huruf sistem besar, mode gelap, hapus animasi.

## 8. Keputusan yang diminta dari PO

1. Terima atau minta ubah arah Fase 1 (kepala + maskot + kartu utama + kapsul tab).
2. Biarkan atau hapus maskot kecil di app bar sekarang ada dua maskot.
3. Beri izin pengujian Expo Go di HP, atau tahan sampai Fase 2.
4. Kebutuhan aset: kelinci berwarna dan berpose, ilustrasi langit dan sekolah, gambar kartu bidang. Tanpa itu, kepala tetap memakai gradasi dan awan sementara.
5. Izin memulai Fase 2 (Jalur Saya, Langkah Saya, detail tujuan, tulis tujuan). Saya **tidak** memulainya.

## 9. Berkas yang siap di-commit (bila PO mengizinkan; tanpa `git add .`)

`components/screens/v2/ArahSayaUI.tsx`, `ArahSayaV2.tsx`, `TabBarV2.tsx`, `components/v2/IkonV2.tsx`, `components/v2/Teks.tsx`,
`theme/v2/token.ts`, `lib/maskotArah.ts`, `hooks/usePetunjukMaskot.ts`, `server/tests/redesign-01-fase1.test.js`,
`server/tests/restore-v1-arah-saya.test.js`, `docs/redesign-01/`. Dikecualikan: `BidangV2`, `GridResponsifV2`, `JelajahV2`, `JelajahUI` (milik pekerjaan lain).
