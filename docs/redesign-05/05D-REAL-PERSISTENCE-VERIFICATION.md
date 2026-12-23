# 05D — Verifikasi Persistensi Nyata

**Tanggal:** 18 Desember 2026
**Pelaksana:** Claude Code (Sonnet)
**Cakupan:** Phase D (API nyata) dan Phase E (perjalanan inti nyata).
**Lingkungan:** backend Express + MySQL `lanjut_dev` terisolasi (lihat [05D-ENVIRONMENT-READINESS.md](05D-ENVIRONMENT-READINESS.md)); web dev di `http://localhost:8081`, Chromium headless 390×844.

**Tidak ada mock.** Skrip browser tidak memakai `page.route` atau intersepsi. Semua permintaan masuk ke backend dev nyata. Akun yang dipakai semuanya sintetis (`uji_05d_*`). Token dan sandi tidak dicetak.

## 1. Phase D — API nyata

Skrip: [05D-harness/api-nyata.js](05D-harness/api-nyata.js). Keluaran: [05D-harness/hasil-api-nyata.txt](05D-harness/hasil-api-nyata.txt).

| Endpoint | HTTP | Hasil |
|---|---|---|
| `GET /health` | 200 | `ok`, di luar `/api/v1` |
| `POST /auth/daftar` | 201 (pertama), 409 `NAMA_PENGGUNA_DIPAKAI` (ulang) | Sesuai |
| `POST /auth/masuk` | 200 | `{token, kedaluwarsa_pada, pengguna}` |
| `POST /auth/masuk` (sandi salah) | 401 `KREDENSIAL_SALAH` | Sesuai |
| `GET /auth/saya` tanpa token / dengan token | 401 / 200 | Sesi bekerja |
| `GET /jalur-minat`, `/jalur-minat/saya`, `/tujuan`, `/tujuan/perjalanan`, `/discover/kartu`, `/discover/profil` **sebelum** kebijakan diterima | 403 `AI_BELUM_DIIZINKAN` | Gerbang persetujuan |
| `POST /persetujuan` (`kebijakan_privasi`, versi 1) | 201 | Sesuai |
| `GET /jalur-minat` | 200 | 3 jalur, semuanya `disetujui` (`melanjutkan`, `bekerja`, `wirausaha`) |
| `GET /jalur-minat/saya` | 200 | `[]` pada akun baru |
| `GET /tujuan` | 200 | `{tujuan, prodi_impian}` |
| `GET /tujuan/perjalanan` | 200 | `[]` pada akun baru |
| `GET /konten/checklist?kelas=12&jalur_seleksi=SNBP` | 200 | 3 kategori, 9 butir, `total_butir` 9 |
| `GET /kemajuan` | 200 | `[]` pada akun baru |
| `GET /butir-pribadi` | 200 | `[]` pada akun baru |
| `GET /konten/prodi` | 200 | 19 prodi |
| `GET /discover/kartu` | 200 | `[]` (kartu `draf` tidak terkirim; benar) |
| `GET /discover/profil`, `GET /persetujuan/saya` | 200 | Sesuai |
| `GET /auth/google/nonce` | 200 | Nonce terbit |
| `POST /auth/google` | 503 `GOOGLE_TIDAK_TERSEDIA` | Client ID kosong; sesuai harapan |

### 1.1 Validator asli terhadap payload nyata

Skrip: [05D-harness/validasi-nyata.js](05D-harness/validasi-nyata.js) dan [kemajuan-nyata.js](05D-harness/kemajuan-nyata.js). Validator yang dipakai adalah `lib/responsSah.ts` asli (dimuat lewat `server/tests/muat-ts-app.js`). **Validator tidak diubah atau dilonggarkan.**

Badan respons GET direkam dari browser pada perjalanan nyata, lalu dilewatkan ke validator yang dipakai hook-nya:

| Rute | Bentuk nyata | Validator | Hasil |
|---|---|---|---|
| `/konten/checklist` | `{kategori, total_butir}` | `daftarPeriksaSah` | **true** |
| `/kemajuan` | `[]` | `kemajuanSah` | **true** |
| `/kemajuan` (non-kosong, lihat 1.2) | `[{butir_id, selesai_pada}]` | `kemajuanSah` | **true** |
| `/konten/prodi` | larik 19 | `daftarProdiSah` | **true** |
| `/jalur-minat` | larik 3 | `daftarJalurSah` | **true** |
| `/jalur-minat/saya` | `[]` | `daftarPilihanJalurSah` | **true** |
| `/tujuan` | `{tujuan, prodi_impian}` | `daftarTujuanSah` | **true** |
| `/tujuan/perjalanan` | larik 1 | `perjalananSah` | **true** |

`/butir-pribadi` tidak punya validator di `lib/responsSah.ts`, jadi tidak divalidasi di sini. (`/jalur-minat` terhadap `daftarPilihanJalurSah` memberi `false`. Itu bukan pasangan yang dipakai hook; `useDaftarJalurV2` memakai `daftarJalurSah`.)

**Ketidaksesuaian kontrak nyata vs fixture 05B: tidak ditemukan** untuk delapan rute di atas. Setiap payload nyata diterima validator tanpa perubahan.

### 1.2 Payload `/kemajuan` non-kosong

Akun sintetis `akun-ui`: `PUT /kemajuan/:butirId` 200, `GET /kemajuan` 200 dengan satu entri `{butir_id, selesai_pada}` (`selesai_pada` bertipe string), valid. `DELETE /kemajuan/:butirId` 200 mengembalikan `{butir_id, selesai_pada: null}`. `GET` sesudah pembatalan tetap valid. Entri dibatalkan kembali setelah uji.

## 2. Phase E — Perjalanan inti nyata

Skrip: [05D-harness/jF.js](05D-harness/jF.js), akun `uji_05d_j_*` (baru, bersih, didaftarkan dengan `versi_kebijakan: 1` seperti form pendaftaran asli). Matriks mentah: [05D-harness/matriks-formal.json](05D-harness/matriks-formal.json). Screenshot: [05D-screenshots/](05D-screenshots/).

| # | Langkah | Hasil | Permintaan mutasi tercatat |
|---|---|---|---|
| 1 | Masuk lewat UI | LULUS | `POST /auth/masuk` 200 |
| 2 | Onboarding ("Belum tahu — ingin eksplorasi dulu", Simpan dan lanjut) | LULUS | tidak ada |
| 3 | Buka Arah Saya | LULUS | tidak ada |
| 4 | Buka Jelajah | LULUS | tidak ada |
| 5 | Pilih bidang Kuliner | LULUS. Tiga jalur tampil; label "Konten draf untuk uji internal" tampil | tidak ada |
| 6 | Pilih jalur Bekerja | LULUS | tidak ada |
| 7 | Jadikan tujuan (form; jalur "Bekerja" dipilih di form) | LULUS | tidak ada |
| 8 | Simpan tujuan | LULUS | `POST /tujuan` 201 |
| 9 | Tambahkan dua langkah | LULUS ("2 langkah ditambahkan") | 2× `POST /butir-pribadi` 201 |
| 10 | Buka Arah Saya | LULUS: "Tujuan Bekerja di dapur", "0/2 langkah" | tidak ada |
| 11 | Selesaikan satu langkah (Langkah Saya) | LULUS: `aria-checked` false → true | `PUT /butir-pribadi/:id/selesai` 200 |
| 12 | Verifikasi kemajuan dan Jejak Waktu | LULUS: Langkah Saya "1 dari 2 selesai"; Arah Saya "1/2 langkah"; Jejak Waktu menampilkan entri (lihat 4.3) | tidak ada |
| 13 | Reload aplikasi | LULUS: tetap di `/langkah-saya`, "1 dari 2 selesai", langkah pertama tercentang | tidak ada |
| 14 | Logout lalu login ulang lewat UI | LULUS: ke `/masuk`, token lokal terhapus, login ulang → `/arah-saya` | `POST /auth/keluar` 200, `POST /auth/masuk` 200 |
| 15 | Tujuan, langkah, status selesai tetap ada | LULUS: tujuan ada, "1/2 langkah", langkah pertama tercentang | tidak ada |

`pageerror` = 0 selama perjalanan. Bidang **Kuliner** tersedia, tetapi kontennya statis di app (`lib/konten/kuliner.ts`, berlabel draf), bukan dari DB. Tidak ada konten draf yang diaktifkan untuk memaksakan uji. Kartu Discover di DB tetap `draf`.

Catatan: perjalanan pertama pada akun `akun-ui` (`jA.js`) juga lulus langkah 1–10, dan di sana tujuan tersimpan dengan `jalur_minat_id` kosong karena radio jalur di form tidak dipilih (lihat 4.2).

## 3. Bukti persistensi

### 3.1 Pembacaan DB read-only

Skrip [05D-harness/verifikasi-db.js](05D-harness/verifikasi-db.js) hanya menjalankan `SELECT`. Setelah langkah 15 (akun `uji_05d_j_*`, database `lanjut_dev`):

| Tabel | Isi |
|---|---|
| `persetujuan` | `kebijakan_privasi`, versi 1, `setuju`, sumber `mandiri` |
| `tujuan` | 1 baris: "Bekerja di dapur", status `aktif`, `jalur_minat_id = bekerja` |
| `butir_pribadi` | 2 baris `langkah_kustom`, terkait tujuan, tidak dihapus. Satu `selesai = 1` ("Latih satu resep sampai hasilnya konsisten, lalu catat takarannya"), satu `selesai = 0` |
| `kemajuan` | kosong (lihat 4.4) |
| sesi aktif | 3 |

### 3.2 Reload dan logout/login

Langkah 13–15 di atas: data kembali dari server (bukan cache lokal), karena `GET /tujuan`, `/butir-pribadi`, `/kemajuan` dipanggil ulang setelah reload dan setelah login ulang.

### 3.3 Restart backend

1. Proses API (PID 34376, saya yang menyalakan) dihentikan. `127.0.0.1:4000` tidak lagi mendengarkan.
2. API dinyalakan ulang dengan override yang sama. `GET /health` 200.
3. Browser dibuka dengan **sesi lama** (`storageState` dari akun J, tanpa login ulang). Skrip: [05D-harness/restart.js](05D-harness/restart.js).

| Cek | Hasil |
|---|---|
| `GET /auth/saya` | 200 (sesi tetap sah setelah restart) |
| Arah Saya | Tujuan "Bekerja di dapur", "1/2 langkah" |
| Langkah Saya | "1 dari 2 selesai"; langkah pertama `aria-checked = true` |
| DB sesudah restart | tujuan 1; butir `[selesai=1, selesai=0]`; sesi aktif 3 |
| `pageerror` | 0 |

Screenshot: [restart-arah.png](05D-screenshots/restart-arah.png), [restart-langkah.png](05D-screenshots/restart-langkah.png).

**Kesimpulan:** persistensi tujuan, langkah pribadi, status selesai, dan sesi terbukti melewati reload, logout/login, dan restart backend. Restart kontainer MySQL tidak diuji.

## 4. Temuan dan pertanyaan untuk PO

Tidak ada yang saya ubah. Semuanya butuh keputusan produk.

### 4.1 Pesan menyesatkan saat kebijakan belum diterima (P2)

Akun yang belum menerima kebijakan privasi (mis. didaftarkan lewat API tanpa `versi_kebijakan`) mendapat 403 `AI_BELUM_DIIZINKAN` dari `/jalur-minat`. Onboarding lalu menampilkan "Pilihan jalur belum tersedia… Lanjut", bukan ajakan menerima kebijakan, dan rute lain tertutup oleh gerbang onboarding. Pengguna dari form pendaftaran asli tidak terkena karena form mengirim `versi_kebijakan: 1`. Jalur pemulihan ada di `/terima-kebijakan` (tombol "Terima" → `POST /persetujuan` 201; terbukti).

### 4.2 Pilihan jalur di Jelajah tidak terbawa ke form tujuan (butuh keputusan)

Di langkah 6 jalur Bekerja dipilih, tetapi di form "Jadikan tujuan" radio jalur tidak terisi otomatis dan bersifat opsional. Pada `jA.js` tujuan tersimpan dengan `jalur_minat_id` kosong. Pada `jF.js` saya memilih radio "Bekerja" secara manual, sehingga tersimpan sebagai `bekerja`. Apakah jalur sebaiknya terisi otomatis atau wajib adalah keputusan produk.

### 4.3 Jejak Waktu tidak mencatat penyelesaian langkah (butuh konfirmasi)

Setelah satu langkah diselesaikan, "Perkembangan terbaru" di Jejak Waktu hanya menampilkan satu entri: `Menulis tujuan "Bekerja di dapur"`. Penyelesaian langkah tidak muncul. Mohon PO memastikan apakah itu sesuai desain. Selain itu entri tertanggal **17 Desember 2026**, padahal tujuan dibuat dini hari 18 Desember waktu lokal. Dugaan saya: tanggal ditampilkan dalam UTC. **Belum diverifikasi**; perlu dicek zona waktu tampilan.

### 4.4 `kemajuan` tidak berisi langkah pribadi

Menyelesaikan langkah pribadi hanya mengubah `butir_pribadi.selesai`; tabel `kemajuan` (untuk butir daftar periksa baku) tetap kosong. Konsisten dengan skema, tetapi perlu diketahui penguji yang membaca `kemajuan` untuk memeriksa langkah pribadi.

### 4.5 Centang Langkah Saya tidak optimistis

Perubahan `aria-checked` baru tampak setelah server menjawab (sekitar 1–2 detik). Bagi Playwright `.check()` tampak "tidak berubah" sehingga klik berikutnya membatalkan. Untuk pengguna biasa ini hanya jeda; untuk otomasi, pakai `.click()` lalu tunggu.

## 5. Yang NOT VERIFIED

- Persistensi setelah restart kontainer MySQL.
- Perangkat fisik / Expo Go / native UAT.
- Google OAuth dan OTP email.
- Fitur AI (dinonaktifkan dengan menimpa `OPENROUTER_API_KEY`).
- Jalur v1 (`NAVIGASI_V2=0`) pada backend nyata.
- Dua akun non-berpola di DB dev (tidak disentuh).

## 6. Rekomendasi

**CONDITIONAL GO menuju 05E.** Persistensi web terhadap backend dan database nyata terisolasi terbukti. Syarat: keputusan PO atas jaringan Expo Go dan kredensial OAuth dev (lihat dokumen kesiapan), dan arahan PO untuk temuan 4.2 dan 4.3.
