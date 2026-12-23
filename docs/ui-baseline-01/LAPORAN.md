# UI Baseline & Visual Review 01: Arah Saya (LANJUT v2)

Tanggal: 8 Desember 2026. Status: **menunggu persetujuan Product Owner.** Kode dan konfigurasi tidak diubah.

## Ringkasan

- Dasar tampilannya rapi. Pada 54 tangkapan yang diukur tidak ada gulir mendatar dan tidak ada kontrol di bawah 44 px. Mode terang dan gelap konsisten di 360, 390, dan 1280 px.
- Masalah terberat ada pada isi: **"Langkah berikutnya" menampilkan lagi saran yang sudah dicentang selesai**, dan mengetuknya tidak membawa siswa ke langkah itu.
- **Android belum diuji.** Semua gambar berasal dari Chrome di komputer.

## 1. Yang diuji

| Aspek | Kondisi |
|---|---|
| Aplikasi | LANJUT 2.0.0 (versionCode 3), Expo 57.0.23, React Native 0.86.3, react-native-web 0.21.2 |
| Kode | Repo `LANJUT - App`, branch `lanjut-116-118-sidebar-bukti`, commit `b3cd10d`, working tree bersih sebelum uji |
| Cara jalan | Bundel development lewat `npm run web` (`.env` tidak dimuat), Chrome 158 headless, layar HP diemulasi |
| API dan basis data | Server lokal port 4000. MySQL 8.0 sementara di kontainer terpisah (34 migrasi + benih konten). `lanjut_dev` dan produksi tidak disentuh |
| Akun | Sintetis dari `benih-dummy` (`@contoh.test`), ditambah langkah contoh yang dibuat saat uji |

**Saklar**, mengikuti profil `tester-v2` di branch `lanjut-043-tester-v2` (belum di-merge):

- Menyala: `NAVIGASI_V2`, `ALUR_MASUK_V2`, `MODE_GELAP`, `JALUR_TUJUAN`, `KELOLA_DATA_AKUN` (server: `JALUR_TUJUAN_AKTIF=1`).
- Mati: `ALAT_BELAJAR`, `PORTOFOLIO`, `DISCOVER`, `MIKROFON_NGOBROL`, `GALERI_KOMPONEN`. Kunci AI dikosongkan.

Perhatian:

- `.env.development.local` mematikan semua saklar, jadi `npm run web` tanpa variabel tambahan menampilkan **v1**.
- Repo induk `LANJUT - Project` punya perubahan belum di-commit (805 berkas tercatat terhapus, 10 entri belum dilacak; tampaknya penataan ulang folder). Tidak disentuh.

## 2. Bukti visual

Folder: [screenshots/](screenshots/). Mulai dari lembar ringkasan:

| Isi | Lembar |
|---|---|
| Arah Saya 360 px | [terang](screenshots/ringkasan/arah-saya-360-terang.png), [gelap](screenshots/ringkasan/arah-saya-360-gelap.png) |
| Arah Saya 390 px | [terang](screenshots/ringkasan/arah-saya-390-terang.png), [gelap](screenshots/ringkasan/arah-saya-390-gelap.png) |
| Arah Saya 1280 px | [terang dan gelap](screenshots/ringkasan/arah-saya-1280.png) |
| Navigasi bawah dan tujuannya | [390 px](screenshots/ringkasan/navigasi-390.png) |
| Sidebar desktop penuh dan ringkas | [1280 px](screenshots/ringkasan/navigasi-sidebar-1280.png) |

Gambar asli: `screenshots/arah-saya/<keadaan>-<lebar>-<mode>.png` (`-penuh` bila isi harus digulir), `screenshots/navigasi/`, `screenshots/temuan/`.

| Keadaan | Isi | Cara dibuat |
|---|---|---|
| 1a | Memuat, layar penuh | Semua data diperlambat |
| 1b | Memuat, kerangka Arah Saya | Data langkah diperlambat |
| 2 | Kosong: siswa baru memilih "Belum tahu" | Akun baru |
| 3 | Baru memilih jalur | Akun baru |
| 4 | Terisi: ada tujuan, belum ada langkah | `demo_kelas12` |
| 5 | Terisi: ada langkah, dua jalur | `demo_kelas10` |
| 6a, 6b | Galat jaringan | Permintaan data diputus |
| 7 | Kartu kosong bermaskot "Belum ada langkah" | **Simulasi** (data jalur dibuat 404). Dari pembacaan kode, siswa tidak mencapainya bila saklar `tester-v2` dan server sehat |

## 3. Lima masalah paling berpengaruh

### 1. "Langkah berikutnya" tidak bisa dipercaya (Tinggi)

![Saran selesai muncul lagi](screenshots/ringkasan/temuan-1b-saran-selesai-muncul-lagi.png)

- Saran yang sudah ditambahkan lalu dicentang selesai **muncul lagi** sebagai langkah berikutnya.
- Mengetuk kartu saran membuka "Belum ada langkah tersimpan". Saran itu baru terlihat sesudah menekan "Tambah langkah" lagi.
- Pada kartu tujuan, judul tujuan tampil sebagai "langkah", sedangkan aksinya ("Tambah langkah") hanya teks kecil abu-abu. Dialog tambah lalu memilih "Belum terkait tujuan".
- Bagi siswa: "Sudah kukerjakan, kok disuruh lagi?" dan "Kuketuk, malah dibilang belum ada."
- Sumber: `lib/arahSaya.ts:251-259` selalu mengambil saran pertama. Kartu membuka `/langkah-saya` tanpa parameter, padahal `LangkahSayaV2.tsx:88-97` sudah menerima `tujuanId` dan `jalurId`.
- Bukti ketukan: [lembar](screenshots/ringkasan/temuan-1-langkah-berikutnya.png).

### 2. Tidak ada satu aksi utama (Tinggi)

![Terisi 360 px](screenshots/arah-saya/4-terisi-tujuan-tanpa-langkah-360-terang.png)

- Dua dari tiga kartu ("Jalur Saya", "Langkah Saya") mengulang tab bawah atau sidebar.
- Gayanya sama persis dengan kartu "Langkah berikutnya".
- Pada keadaan kosong, tiga pintu menuju Jalur Saya: "Kenali 3 jalur", kartu "Jalur Saya", dan tab.
- Bagi siswa: tidak jelas mana yang diketuk dulu. Beranda terasa seperti daftar menu.
- Sumber: `lib/arahSaya.ts:290-327`.

### 3. "Arahku" tidak menjawab "aku menuju ke mana" (Sedang)

- Isinya hanya nama jalur dalam pil yang mirip tombol filter.
- Tujuan siswa tidak ada di bagian itu. Pada `demo_kelas12` ia muncul di bawah "Langkah berikutnya". Pada `demo_kelas10` tidak muncul sama sekali.
- Kartu langkah juga tanpa konteks, padahal Langkah Saya menampilkan "Bekerja · Menyelesaikan satu proyek kecil" dan hitungan selesai.
- Bagi siswa: tidak terlihat hubungan antara langkah hari ini dan tujuannya.
- Bukti: [keadaan 5](screenshots/arah-saya/5-terisi-ada-langkah-390-terang.png) dibanding [Langkah Saya](screenshots/temuan/setelah-ketuk-kartu-langkah-390.png).

### 4. Jaringan lambat atau putus menghadang siswa yang sudah punya jalur (Sedang)

![Galat semua data](screenshots/arah-saya/6a-galat-semua-data-360-terang.png)

- Berlaku bila siswa sudah punya jalur tetapi belum pernah menjawab pertanyaan arah di perangkat itu, misalnya di HP baru.
- Saat lambat: hanya lingkaran berputar, tanpa header, teks, atau tab ([1a](screenshots/arah-saya/1a-memuat-layar-penuh-360-terang.png)).
- Saat gagal: muncul "Pilihan jalur belum bisa dimuat… Pertanyaan ini muncul lagi nanti", padahal siswa tidak pernah melihat pertanyaan itu.
- Sumber: `lib/tandaArah.ts:42-55`, `app/(app)/_layout.tsx:94-102`.

### 5. Jawaban "Belum tahu" tidak langsung tercermin (Sedang, perbaikan kecil)

![Belum tahu](screenshots/ringkasan/temuan-5-belum-tahu.png)

- Tepat sesudah menjawab, Arah Saya menampilkan "Pilih arahmu".
- Sesudah pindah tab atau muat ulang baru tampil "Belum memilih jalur. Eksplorasi dulu."
- Bagi siswa: "Barusan kujawab, kok ditanya lagi?"
- Sumber: `hooks/useArahSaya.ts:51-63` membaca jawaban sekali saja, saat layar sudah terpasang di belakang pertanyaan.

**Catatan kecil, di luar lima:** maskot di kartu kosong terlalu kecil dan pucat (juga di Langkah Saya dan Jejak Waktu); garis fokus tombol "Tutup" di dialog pilih arah terpotong di web; sapaan 28 px bisa memakan dua baris di 360 px.

## 4. Rekomendasi prioritas untuk Arah Saya

| Urutan | Perbaikan | Masalah | Perkiraan usaha |
|---|---|---|---|
| 1 | Lewati saran yang sudah ditambahkan atau selesai (cocokkan `kode_templat`) | 1 | Kecil |
| 2 | Baca ulang jawaban arah begitu layar pertanyaan ditutup | 5 | Kecil |
| 3 | Ketukan membawa konteks: saran membuka dialog tambah dengan saran itu di atas; tujuan membuka dialog dengan tujuan terpilih | 1 | Sedang |
| 4 | Jadikan "Langkah berikutnya" satu-satunya kartu menonjol dengan tombol; hapus kartu pintu yang sudah ada di tab | 2 | Sedang |
| 5 | Tampilkan tujuan prioritas di "Arahku", dan "untuk tujuan apa" di kartu langkah | 3 | Kecil sampai sedang |
| 6 | Tampilkan kerangka Arah Saya saat data jalur belum ada; tanyakan arah hanya bila sudah pasti belum punya jalur | 4 | Sedang |

Dari pembacaan kode, keenamnya tidak memerlukan perubahan API atau skema.

Susunan yang diusulkan untuk 360 px (teks masih contoh):

```
Halo, Demo Kelas 10

Tujuanku
Menyelesaikan satu proyek kecil
Bekerja · Wirausaha                      ›

┌────────────────────────────────────────┐
│ Langkah berikutnya                     │
│ Tanya kakak kelas tentang magang       │
│ 0 dari 1 selesai                       │
│ [        Buka langkah ini        ]     │
└────────────────────────────────────────┘
```

Variasi isi kartu: **saran** diberi label "Saran" dengan tombol "Simpan langkah ini"; **tujuan tanpa langkah** memakai judul "Tambah langkah pertama".

Yang perlu diputuskan atau diperhitungkan sebelum implementasi:

- Teks baru perlu persetujuan (teks v2 masih draf) dan tunduk pada batas 40 kata per layar (LANJUT_031).
- Menghapus kartu pintu menyentuh tes yang mengunci Arah Saya, antara lain `server/tests/navigasi-v2.test.js`.
- PD-02 mensyaratkan perbandingan dengan v1 Expo dan MVP-PWA untuk usulan redesign. Perbandingan itu **belum** dilakukan di review ini.

## 5. Perbedaan web dan Android

Belum bisa dibandingkan: **Android belum diuji.** `adb` tidak mendeteksi perangkat dan emulator tidak terpasang. Panduan uji di HP ada di `docs/uji-hp-expo-go.md`; arahkan ke server dev lokal, karena `.env` di akar repo berisi alamat produksi.

## 6. Belum diverifikasi

- Semua hal khusus Android: status bar dan area aman, tombol Kembali, ukuran huruf sistem besar, TalkBack, keyboard, performa, dan sesi tersimpan.
- Huruf besar atau zoom, dan pembaca layar, di web.
- Build produksi. Yang diuji bundel development, jadi waktu muat tidak mewakili.
- Tombol "Coba lagi" dan "Lanjut dulu" pada keadaan galat, serta menyimpan pilihan dari dialog "Ubah".
- Sumber "Langkah berikutnya" dari daftar periksa kelas 12, jadwal seleksi, dan event SMP.
- Tampilan dengan `PORTOFOLIO` atau `DISCOVER` menyala (kartu dan tab bertambah).
- Tes otomatis proyek tidak dijalankan.
- Tablet (768 sampai 1023 px).
