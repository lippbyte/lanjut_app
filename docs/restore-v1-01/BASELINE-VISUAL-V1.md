# Baseline visual LANJUT v2: identitas v1 (kandidat)

Status: **kandidat baseline visual**. Diterima PO pada 15 Des 2026 sebagai arah visual, tetapi belum final:
hasil Android (Expo Go) dan kualitas visual di HP masih menunggu penerimaan PO. Jangan memperluas ke layar lain
sebelum keduanya diterima. Semua teks tetap DRAF.

Dokumen ini mencatat apa yang SUDAH ada di kode (layar acuan Arah Saya, app bar, tab bar), bukan rencana.

## 1. Keputusan PO yang menjadi dasar

1. UI/UX v1 adalah referensi visual utama LANJUT v2.
2. EDILAKSO Design Standard adalah acuan struktur dan konsistensi komponen, bukan pengganti identitas v1.
3. Wordmark resmi (putih) ditempatkan di kapsul navy.
4. Mode gelap memakai token yang sudah ada, tanpa palet baru.
5. Maskot dekoratif biru muda dipertahankan.
6. Fungsionalitas, data, dan API v2 tidak berubah.

## 2. Wilayah baseline (apa yang sudah memakai gaya ini)

| Wilayah | Berkas | Catatan |
|---|---|---|
| Layar acuan Arah Saya | `components/screens/v2/ArahSayaV2.tsx`, `ArahSayaUI.tsx` | bagian tampilan di `ArahSayaUI`, data dan aksi di `ArahSayaV2` |
| App bar mobile (< 768 pt) | `AppBarV2.tsx` | dipakai semua layar v2 di mobile lewat `AppShellV2` |
| Tab bar bawah | `TabBarV2.tsx` | lima tab v2 |
| Transisi halaman | `useTransisiHalaman` di `AppBarV2.tsx`, dipakai `AppShellV2` | semua layar v2 |
| Huruf Poppins | `GayaHurufV1` di `theme/v2/konteks.tsx` | hanya di dalam tiga berkas di atas |

Belum memakai gaya ini (sengaja): isi layar lain (Jelajah, Langkah Saya, Jejak Waktu, Jalur Saya, Akun, dll), sidebar desktop dan tablet
(768 pt ke atas), gerbang pilih jalur, dialog.

## 3. Token

Semua warna lewat `useTemaV2()`; HEX hanya di `theme/v2/warna.ts`. Peran baru dari Restore v1 hanya dua.

| Peran | Terang | Gelap | Dipakai untuk |
|---|---|---|---|
| `kepalaAtas` | #B4E1EB (`biruMuda`) | #1E3761 (= `permukaanLembut`) | app bar dan ujung atas kepala gradien |
| `kepalaBawah` | #95BDD7 (`biruSedang`) | #16294A (= `permukaan`) | ujung bawah kepala gradien |
| `badgeLogo` (sudah ada) | #2F5273 (`biruMalam`, opsi D) | transparan | kapsul navy wordmark putih |
| `latarMaskot` (sudah ada) | #B4E1EB | #B4E1EB | lingkaran di belakang maskot keadaan kosong |
| `permukaanLembut` (sudah ada) | #E4F3F7 (`biru100`) | #1E3761 | kartu langkah, chip, pil tab aktif |
| `halaman`, `permukaan`, `garisHalus`, `aksen`, `teksPadaAksen` | dari token yang ada | dari token yang ada | lembar, kartu, garis, tombol panah |

Kontras: `server/tools/kontras-token.js` melaporkan 41 pasangan terang dan 41 gelap, 0 gagal. Tiga pasangan ditambahkan untuk peran kepala.
Pengecualian yang dicatat: wordmark (logo) di kapsul navy, huruf putih 7,68:1 dan "L" biru 2,97:1.

### Tipografi (`tipografiPoppins`, hanya di `GayaHurufV1`)

| Varian | Keluarga | Ukuran / baris |
|---|---|---|
| `h1` | Poppins 600 | 24 / 30 |
| `h2` | Poppins 600 | 20 / 28 |
| `judulKecil` | Poppins 600 | 18 / 24 |
| `label` | Poppins 500 | 20 / 27 |
| `badan` | Poppins 400 | 16 / 26 |
| `badanTebal` | Poppins 500 | 16 / 26 |
| `badanKecil` | Poppins 400 | 14 / 22 |
| `keterangan` | Poppins 400 | 14 / 20 |
| `tombol` | Poppins 600 | 16 / 22 |

Di luar `GayaHurufV1`, skala lama (Source Sans 3 untuk isi) tetap berlaku. Teks bantu tidak lebih kecil dari 14.
Dua ukuran 12/16 (`ukuran.teksKecil`, `ukuran.barisKecil`) khusus label tab dan eyebrow huruf kapital pendek, bukan teks bacaan.

### Bentuk, jarak, gerak

- Gutter 20 pt (`ruang.r2 + ruang.r1 / 2`); jarak lain kelipatan 8.
- Radius kartu dan lembar 24 (`radius.besar`); chip dan tombol bulat (`radius.pil`); kapsul wordmark `radius.sedang` (16).
- Elevasi: datar atau `elevasi.angkat`; app bar halaman anak memakai `elevasi.angkat` plus garis tipis.
- Gerak hanya `opacity` dan `transform`, kurva `gerak.kurva.standar` [0,2; 0; 0; 1]; durasi 200 ms (`standar`), bilah progres 300 ms (`lambat`).
  - Muncul bertahap: naik 8 pt dengan fade, jeda 50 ms, paling banyak 10 bagian.
  - Umpan tekan: skala 0,97 dan opasitas 0,9.
  - Pil tab aktif: fade dan lebar 0,6 ke 1. Transisi halaman: fade dan naik 8 pt.
  - Seluruhnya mati lewat `gerakBoleh(kurangiGerak)` bila Kurangi gerakan menyala; skala tekan juga dimatikan.
  - Satu-satunya `useNativeDriver: false`: lebar bilah progres (properti tata letak).

## 4. Komponen (`ArahSayaUI.tsx` dan berkas terkait)

| Komponen | Fungsi |
|---|---|
| `KepalaBeranda` | gradien `kepalaAtas` ke `kepalaBawah`; di desktop berupa kartu bergradien |
| `LembarBeranda` | lembar putih, sudut atas 24, menimpa kepala 24 pt di mobile |
| `Eyebrow` | label kapital berjarak 12/16, dipakai satu kali per kartu |
| `KartuBeranda` | kartu 24 pt, varian `putih` (garis tipis) atau `lembut` (`permukaanLembut`); ikon awal opsional; aksi `panah` atau `bulat` |
| `ChipArah` | chip bulat untuk jalur terpilih |
| `BilahProgres` | bilah berlabel teks, peran `progressbar`, lebar beranimasi |
| `KosongBeranda` | keadaan kosong: maskot di lingkaran `latarMaskot`, judul, satu kalimat, satu tombol |
| `KerangkaArahSaya` | kerangka memuat berbentuk kartu (memakai `PlaceholderMemuat`) |
| `Muncul`, `useUmpanTekan` | gerak masuk bertahap dan umpan tekan |
| `AppBarV2` | app bar mobile dan bilah halaman anak |
| `TabBarV2` (`PilIkon`, `IkonTab`) | tab bawah, pil aktif beranimasi |
| `GayaHurufV1` / `useHurufV1` | penyedia konteks Poppins |

Aturan komposisi layar: satu kartu "hero" per layar (kartu langkah berikutnya, biru lembut dengan tombol panah bulat); kartu lain putih bergaris.

## 5. Navigasi

- **Mobile (< 768 pt):** app bar biru muda (maskot kiri dekoratif, kapsul wordmark di tengah, tombol profil bulat 44 pt di kanan;
  nama aksesibel "Akun & Privasi", `role="banner"` di web). Di halaman anak ditambah bilah putih berisi tombol kembali dan judul.
  Di Arah Saya app bar menyatu dengan kepala (tanpa garis).
- **Tab bar:** putih dengan garis tipis, lima tab dari `daftarTabV2`, ikon 24 pt (regular, fill saat aktif), label 12/16 hingga dua baris,
  pil `permukaanLembut` di belakang ikon aktif, `aria-current` lewat `saatIni`, landmark `nav`.
- **Tablet dan desktop (768 pt ke atas):** tetap `SidebarV2` lama. Belum dibawa ke gaya v1.
- Tidak ada tombol Ngobrol di tengah tab (v1 punya; v2 belum punya fiturnya).

## 6. Aturan adaptasi EDILAKSO terhadap v1

| Hal | v1 | Baseline v2 | Alasan |
|---|---|---|---|
| Warna | HEX di komponen | peran semantik lewat `useTemaV2()`, HEX hanya di token | standar token |
| Mode gelap | tidak ada | nilai yang sudah ada di set gelap | dua mode harus berfungsi, tanpa palet baru |
| Teks pendukung | 13 pt | 14 pt | keterbacaan |
| H1 | 28 | 24/30 | standar EDILAKSO |
| Press feedback | opasitas 0,85 dan skala 0,97 | opasitas 0,9 dan skala 0,97, skala mati saat Kurangi gerakan | reduced motion |
| Target sentuh | beragam | minimal 44 pt, lewat `Sentuh` | aksesibilitas |
| Status | warna | warna, ikon, dan teks | tidak bergantung pada warna |
| Keadaan | beragam | memuat (kerangka berbentuk layar), kosong, galat dengan Coba lagi | R-27 |
| Ikon | set v1 | Phosphor lewat `Ikon` (registry) | satu keluarga ikon |
| Gerak | bebas | hanya opacity dan transform, 200 ms, bertahap maksimal 10 | standar gerak |
| Maskot di keadaan kosong | polos | di lingkaran `latarMaskot` | keputusan PO 24 Nov |
| Wordmark | putih di biru muda | putih di kapsul navy | kontras 1,33:1 tidak layak |

## 7. Cara memakai baseline untuk layar berikutnya (setelah diterima PO)

1. Bungkus layar dengan `GayaHurufV1`; app bar dan tab bar sudah otomatis.
2. Susun dari `KepalaBeranda`, `LembarBeranda`, `KartuBeranda`; jangan membuat kartu baru dengan HEX atau radius lain.
3. Tambahkan peran token baru hanya bila tidak ada padanan, dan masukkan ke `PASANGAN` kontras.
4. Setiap layar wajib punya keadaan memuat, kosong, galat; uji reduced motion dan mode gelap.
5. Jalankan `server/tests/restore-v1-arah-saya.test.js` dan `server/tools/kontras-token.js`.
6. Pindahkan `ArahSayaUI` ke komponen bersama (mis. `components/v2/`) saat dipakai layar kedua, bukan sebelumnya.

## 8. Yang belum terbukti

- Android/Expo Go: belum diuji di perangkat. Font Poppins native, bayangan, tombol kembali Android, kinerja animasi, notch.
- Sidebar tablet dan desktop belum bergaya v1.
- Keadaan kosong langkah belum difoto (hanya kode dan uji).
- Layar lain masih Source Sans di dalam bingkai v1, jadi tampil campuran sampai diperluas.

Bukti: `LAPORAN.md`, `PENERIMAAN-VISUAL.md`, `gambar/akhir/`.
