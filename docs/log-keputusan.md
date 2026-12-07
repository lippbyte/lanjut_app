# Log Keputusan LANJUT v2

Keputusan yang dikunci di `task/rencana-implementasi-lanjut-v2.md` (repo induk), disepakati 9 November 2026. Keputusan baru ditambahkan di bawah; keputusan yang berubah dicatat sebagai baris baru, bukan dengan menyunting baris lama.

| # | Keputusan | Alasan |
|---|---|---|
| K1 | Arah v2 adalah jangka panjang, bukan mengejar tenggat tertentu | Urutan pengerjaan lebih penting daripada kecepatan. |
| K2 | Positioning v2.1 dipakai sebagai arah: Digital Future Development Ecosystem dengan tiga jalur (Melanjutkan, Bekerja, Wirausaha) | Arah ini diperlakukan sebagai taruhan yang harus bisa dibuktikan salah. |
| K3 | Level-In adalah produk terpisah; LANJUT bersinergi dan berintegrasi dengannya | Pemisahan fisik belum dibutuhkan, jadi garis batasnya ditarik dulu di dalam monorepo. |
| K4 | Satu PR atau satu klaster task per bagian, bagian kecil tetapi pasti | Setiap bagian harus memberi sesuatu yang bisa dilihat atau diuji. |
| K5 | Wedge pertama adalah Portofolio & Bukti (Demonstrate), bukan tiga engine tipis sekaligus | Ini pembeda paling unik, paling kosong, dan paling sedikit bergantung pada konten pihak luar. |
| K6 | Jalur masuk PTN (SNBP/SNBT/Mandiri) bernama `jalur_seleksi`; jalur pengembangan (Melanjutkan/Bekerja/Wirausaha) bernama `jalur_minat` | Kata "jalur" tidak boleh punya dua arti saat entitas v2 ditambahkan. |
| K7 | LANJUT dan Level-In memakai dua akun terpisah | Level-In belum dibangun, jadi rancangan akun bersama belum perlu; ditinjau ulang saat Level-In mulai dibangun. |
| K8 | Claude Code mengerjakan seluruh bagian; Khalifa membaca laporan berbahasa sederhana untuk tiap task | Laporan yang menyebut apa yang belum terbukti menjadi cara memeriksa pekerjaan satu pelaksana. |
| K9 | Task v2 bernomor mulai `LANJUT_001`, format `LANJUT_<nomor>_<Nama-Task>.md`, berurutan | Seri v2 dimulai bersih; nomor 001–064 era v1 tetap milik seri lama, jadi sebut "seri v2" bila bisa tertukar. |

---

## Catatan Bukti Pertanyaan Terbuka (LANJUT_118 — 4 Des 2026)

Pemeriksaan baca-saja terhadap kode dan catatan repositori pada commit basis `c981a29` (tanpa mengubah kode aplikasi, membaca `.env`, maupun menjalankan migrasi):

### Q2 — Apakah migrasi `034` (`034_langkah_tujuan_inklusif.sql`) ada dan terpasang di basis data pengembangan?

- **Status berkas di repositori (`c981a29`):** **Ada lengkap.**
  - Migrasi naik: `server/src/db/migrasi/034_langkah_tujuan_inklusif.sql:1-31` (menambahkan kolom `tujuan.prioritas` di baris `8-9`; memperluas tabel `butir_pribadi` dengan enum jenis `langkah_jalur`/`langkah_kustom`, `prodi_id NULL`, kolom `jalur_minat_id`, `tujuan_id`, `kode_templat`, `catatan`, `ditunda_pada`, indeks, dan foreign key di baris `11-25`; serta backfill `jalur_minat_id = 'melanjutkan'` pada `mapel_tka`/`riset_kampus` lama di baris `27-31`).
  - Migrasi turun: `server/src/db/migrasi-turun/034_langkah_tujuan_inklusif.sql:1-27`.
  - Pelari migrasi mencatat setiap berkas `.sql` yang telah dieksekusi ke tabel `_migrasi` (`server/src/db/jalankan-migrasi.js:15-34, 46-64`).
  - Pengujian otomatis terkait: `server/tests/alur-masuk-v2.test.js:433` mensyaratkan minimal `34` berkas migrasi di `server/src/db/migrasi/`; `server/tests/migrasi-langkah-tujuan-050.test.js:12-32` menguji naik dan turun `034` pada basis data uji terisolasi.
- **Status basis data pengembangan (`lanjut_dev`):**
  - Tercatat dalam laporan audit `docs/acceptance-052/00-environment-audit.md:45` (tanggal audit `2026-12-02`) bahwa `lanjut_dev` dan `lanjut_test` masing-masing telah memasang `34` migrasi (`001` s.d. `034_langkah_tujuan_inklusif.sql`).
  - Pada verifikasi 4 Desember 2026, port MySQL lokal `127.0.0.1:3309` dalam keadaan tertutup (`MYSQL_3309=CLOSED` karena layanan Docker lokal sedang nonaktif), sehingga kueri langsung terbaru ke `_migrasi` belum dapat dijalankan ulang pada sesi ini (dan cakupan `LANJUT_118` melarang membaca `.env` maupun menjalankan migrasi). Saat container MySQL aktif, status dapat diverifikasi ulang secara read-only dengan: `SELECT nama, dijalankan_pada FROM _migrasi WHERE nama LIKE '034%';`.

### Q6 — Apakah Web memakai `AsyncStorage` untuk token sesi?

- **Jawaban terbukti dari kode:** **Ya saat opsi `tetapMasuk` aktif (`true`, perilaku bawaan); tidak saat `tetapMasuk = false` (token hanya disimpan di memori sesi tersebut).**
- **Bukti berkas & baris:**
  - `api/penyimpananAman.web.ts:9` mengekspor `export const penyimpananAman: TempatSimpan | null = null;` (komentar baris `4-7` menjelaskan di web tidak tersedia Keychain/Keystore perangkat sehingga jatuh kembali ke `AsyncStorage` = `localStorage`). Bandingkan dengan native `api/penyimpananAman.ts:9-13` yang memakai `expo-secure-store` (`SecureStore.getItemAsync`, `setItemAsync`, `deleteItemAsync`).
  - `api/auth.ts:1, 9, 16-20` membungkus `@react-native-async-storage/async-storage` sebagai `penyimpananLama` (`ambil`, `simpan`, `hapus`), lalu meneruskannya bersama `penyimpananAman` ke `simpanToken` (`api/auth.ts:204`), `bacaToken` (`api/auth.ts:211`), dan `hapusToken` (`api/auth.ts:224`).
  - `lib/sesiAman.ts:81-103`: bila `tetapMasuk` bernilai `false` (`lib/sesiAman.ts:88-91`), `simpanToken` memanggil `hapusToken` dan mengembalikan `'memori'` tanpa menulis token ke penyimpanan mana pun. Bila `tetapMasuk` bernilai `true` dan `aman === null` (jalur web), cabang `if (aman)` (`lib/sesiAman.ts:92`) dilewati dan eksekusi berlanjut ke `await lama.simpan(KUNCI_TOKEN, token)` (`lib/sesiAman.ts:101`, kunci `'auth_token'` di `lib/sesiAman.ts:20`), mengembalikan `'lama'`.
  - `lib/sesiAman.ts:54-67`: `bacaToken` saat `aman === null` melewati pemeriksaan `aman` (`lib/sesiAman.ts:56`), lalu membaca `lama.ambil(KUNCI_TOKEN)` (`lib/sesiAman.ts:65`) dan mengembalikan `{ token: tLama, sumber: 'lama', dipindah: false }` (`lib/sesiAman.ts:67`).
  - Data profil non-rahasia (`KUNCI_PENGGUNA = 'auth_pengguna'`) ikut ditulis ke `AsyncStorage` saat `tetapMasuk = true` dan dihapus saat `tetapMasuk = false` (`api/auth.ts:12, 206-207`).

## Arsip modul `sinkron` (LANJUT_120 — 7 Des 2026)

- **Keputusan PO (4 Des 2026):** modul `sinkron` diarsipkan sebagai kode historis, bukan diadopsi. Dasarnya audit baca-saja `LANJUT_AUDIT-SINKRON` (2 Des 2026): keputusan K14 (hapus) sudah dijalankan di `lanjut_app` (LANJUT_004), dan tidak ada pemanggil klien.
- **Yang dilakukan:** hanya penanda di `docs/peta-modul-v2.md` (baris D7). Tidak ada kode yang dihapus atau dipindahkan.
- **Belum diputuskan (tetap terbuka untuk PO):** apakah server monorepo masih dideploy di produksi. Bila ya, rute `/api/v1/sinkron/klaim` masih bisa dipanggil dan perlu keputusan terpisah di sisi produksi.
