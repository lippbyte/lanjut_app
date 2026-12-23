# 05D.2 — Penutupan Perilaku Produk Nyata

**Tanggal:** 18 Desember 2026
**Pelaksana:** Claude Code (Sonnet)
**Sumber temuan:** [05D1-INDEPENDENT-REAL-REVIEW.md](05D1-INDEPENDENT-REAL-REVIEW.md) (REAL05-01, REAL05-02, REAL05-03)
**Lingkungan:** [DEVELOPMENT-RUNBOOK.md](DEVELOPMENT-RUNBOOK.md). Backend dev nyata + MySQL `lanjut_dev` terisolasi untuk perjalanan browser; MySQL `lanjut_test` (kontainer yang sama) untuk tes integrasi.

Tidak ada commit, push, merge, stash, reset, atau deploy. Tidak ada schema atau migrasi baru (tetap 34, terakhir `034_langkah_tujuan_inklusif.sql`). Tidak ada perubahan SDK, `eas.json`, flag permanen, atau konfigurasi produksi. Tidak ada API produksi, OpenRouter, OAuth, atau SMTP yang dipakai. Dua akun lama yang belum terklasifikasi tidak disentuh.

## 1. Ringkasan

| ID | Status | Inti perbaikan |
|---|---|---|
| REAL05-01 | **Siap diverifikasi** | `BidangV2` meneruskan `jalurAwal` (hanya dari jalur resmi yang tersedia) ke `FormTujuanV2`; form menolak id di luar daftar jalur. |
| REAL05-02 | **Siap diverifikasi** | `GET /tujuan/perjalanan` mendapat peristiwa baru `langkah_selesai` (aditif), dihitung dari `butir_pribadi.selesai_pada` saat ini. Cache Jejak Waktu disegarkan setelah setiap perubahan status langkah. |
| REAL05-03 | **Siap diverifikasi** | `formatTanggalInstan` / `kunciTanggalInstan` untuk timestamp instan menurut zona waktu perangkat; tanggal kalender murni tidak berubah. |

Status yang **tetap NOT VERIFIED**: perangkat fisik native / Expo Go, `fontScale` OS nyata, Google OAuth, OTP/SMTP, fitur AI, dan jalur v1 di browser terhadap backend nyata.

## 2. Gerbang isolasi (diulang sebelum operasi tulis)

Skrip: [05D-harness/gerbang.js](05D-harness/gerbang.js) (hanya `SELECT`/`SHOW`).

| Cek | `lanjut_dev` | `lanjut_test` |
|---|---|---|
| Server | MySQL 8.0.46, kontainer `lanjut-dev-mysql-dev-1` (`mysql:8.0`), `127.0.0.1:3309->3306` | sama |
| `@@read_only` | 0 | 0 |
| Database terlihat user dev | `lanjut_dev`, `lanjut_test` | sama |
| Hak user dev | `USAGE *.*`; `ALL` pada `lanjut_dev.*` dan `lanjut_test%.*` | sama |
| Tabel / migrasi | 35 / 34 | 35 / 34 |
| Email pengguna | 15 `@contoh.test`, 0 non-sintetis | hanya domain `contoh-uji.id` (3750) dan `contoh.test` (1866) |

Tes integrasi hanya boleh `lanjut_test*` (`server/tests/bantuan.js` menolak yang lain). Perjalanan browser memakai `lanjut_dev` dengan akun sintetis baru `uji_05d2_*`. **Gerbang LULUS.**

## 3. Akar masalah

### REAL05-01 — Konteks jalur hilang

`TujuanDariPilihan` di `components/screens/v2/BidangV2.tsx` sudah mencari `namaJalur` dari daftar jalur disetujui, tetapi saat merender `<FormTujuanV2>` tidak meneruskan `jalurAwal`. Prop itu didukung `FormTujuanV2` (`JalurSayaV2.tsx`) namun jatuh ke `null`, sehingga radio "Belum terkait jalur" terpilih dan `POST /tujuan` mengirim `jalur_minat_id: null`.

Perbaikan: `jalurAwal={namaJalur?.id ?? null}`. Selain itu `FormTujuanV2` kini memakai `jalurAwalSah(jalurAwal, daftarJalur)` (helper baru, `lib/jalurSayaV2.ts`): nilai awal hanya dipakai bila id ada di daftar jalur yang sudah disaring ke `disetujui`; selain itu `null`. Jadi jalur draf atau tak dikenal tidak dapat dipaksakan lewat prop.

### REAL05-02 — Penyelesaian langkah tidak ada di perjalanan

`GET /tujuan/perjalanan` (`tujuan.layanan.js`) hanya menyusun babak `pengguna_jalur_minat` dan versi `tujuan`; `butir_pribadi.selesai_pada` tidak dibaca. Parser app (`teksPeristiwa`) juga hanya mengenal empat peristiwa jalur dan empat peristiwa tujuan.

Perbaikan: sumber baru `butirPribadiRepo.selesaiMilikSendiri(penggunaId)` menghasilkan peristiwa `langkah_selesai`. Karena peristiwa dihitung dari status **saat ini** (bukan log), semantik yang diminta terpenuhi tanpa tabel baru: langkah belum selesai tidak menghasilkan peristiwa; batal centang, tunda, atau hapus menghilangkannya; selesai ulang memberi satu entri dengan `selesai_pada` yang baru; satu langkah paling banyak satu peristiwa. Ini **bukan audit log permanen**.

### REAL05-03 — Tanggal bergeser

`formatTanggal` dirancang untuk tanggal kalender murni (`YYYY-MM-DD`): ia mengambil 10 karakter pertama lalu memformat di UTC. Timestamp instan seperti `2026-12-17T17:21:28.000Z` (= 18 Desember 00:21 WIB) ikut dipotong menjadi 17 Desember. Konsumen yang terdampak: `useJejakWaktuV2` (`p.pada.slice(0, 10)`), riwayat perjalanan di `JalurSayaV2` dan `JalurTujuanScreens` (v1), dan Rekam Jejak v2 (`b.tanggal_karya ?? b.dibuat_pada`).

Perbaikan di `lib/linimasa.ts`: `kunciTanggalInstan(iso, zona?)` dan `formatTanggalInstan(iso, zona?)`. Tanpa `zona` memakai getter lokal `Date` (zona perangkat, tidak bergantung Intl, aman untuk Hermes). `zona` (nama IANA) dipakai untuk uji. Teks berbentuk `YYYY-MM-DD` diperlakukan sebagai tanggal kalender dan tidak digeser. `formatTanggal` tidak diubah. Timestamp tersimpan dan serialisasi server tetap UTC ISO.

## 4. Perubahan kontrak API (aditif)

`GET /tujuan/perjalanan` tetap larik, terurut menurut `pada` (naik), hanya milik pemanggil. Jenis baru:

```json
{
  "jenis": "langkah_selesai",
  "pada": "2026-12-18T00:33:02.000Z",
  "jalur_minat_id": null,
  "jalur_belum_tersedia": false,
  "butir_id": "…",
  "tujuan_id": "…",
  "tujuan_judul": "Bekerja di dapur",
  "judul": "Latih satu resep sampai hasilnya konsisten, lalu catat takarannya"
}
```

- `judul` = nama langkah (pada peristiwa tujuan, `judul` tetap judul tujuan). `pada` = `selesai_pada` aktual.
- `tujuan_id` dan `tujuan_judul` hanya ada bila langkah tertaut ke tujuan **milik pemanggil**; langkah lepas tidak memuatnya.
- `jalur_minat_id` / `jalur_belum_tersedia` disamarkan lewat `samarkanJalur` seperti peristiwa lain (K37).
- Butir `mapel_tka` dikecualikan: ia langsung selesai saat dibuat, jadi bukan pencapaian siswa.
- Semua peristiwa lama dan bentuknya tidak berubah. Rute, auth, dan gerbang persetujuan tidak berubah. Tanpa migrasi.
- Keamanan: query selalu `WHERE pengguna_id = ?` (statis, `?` placeholder); `tujuan_judul` hanya dari tujuan yang dimiliki pemanggil. Terbukti oleh tes isolasi (bagian 8).

Validator app `perjalananSah` kini juga memeriksa `tujuan_judul` (teks atau kosong). Bentuk lama tetap sah.

## 5. Kompatibilitas v1 / v2

| Konsumen | Perilaku |
|---|---|
| `useJejakWaktuV2` (v2) | Menampilkan kalimat baru; urut bersama peristiwa jalur dan tujuan; 5 terbaru. |
| `JalurSayaV2` riwayat (v2) dan `JalurTujuanScreens` (v1, build baru) | Memakai `teksPeristiwa` bersama, jadi kalimat baru juga tampil. Terverifikasi di browser untuk v2 (`/jalur-tujuan`). |
| Build lama (APK yang sudah terpasang) | **Risiko:** `teksPeristiwa` lama mengembalikan `''` untuk jenis tak dikenal. `useJejakWaktuV2` menyaringnya, tetapi daftar riwayat di Jalur Saya lama merender baris dengan tanggal dan teks kosong. Lihat bagian 11. |
| Tanggal | Semua konsumen timestamp perjalanan memakai `formatTanggalInstan`. `target_pada` tetap `formatTanggal`. |

Kalimat peristiwa baru (DRAF, belum disetujui, seperti kalimat perjalanan lain): `Menyelesaikan langkah "<nama langkah>" untuk tujuan "<judul tujuan>"`; tanpa tujuan hanya `Menyelesaikan langkah "<nama>"`; tanpa nama `Menyelesaikan langkah`.

## 6. File yang diubah (khusus Task 05D.2)

Kode produk:
- `components/screens/v2/BidangV2.tsx` — `jalurAwal`.
- `components/screens/v2/JalurSayaV2.tsx` — `jalurAwalSah`, `formatTanggalInstan` pada riwayat.
- `components/screens/JalurTujuanScreens.tsx` (v1) — `formatTanggalInstan` pada riwayat. **Hanya dua baris** (import dan satu pemanggilan).
- `components/screens/v2/RekamJejakV2.tsx` — `formatTanggalInstan` pada `tanggalButir`.
- `hooks/useButirPribadi.ts` — `KUNCI_PERJALANAN`, `segarkanButirDanPerjalanan` pada centang, tunda, ubah, hapus.
- `hooks/useJejakWaktuV2.ts` — `formatTanggalInstan(p.pada)`.
- `lib/jalurSayaV2.ts` — `jalurAwalSah`.
- `lib/jalurTujuan.ts` — kalimat `langkah_selesai`.
- `lib/linimasa.ts` — `kunciTanggalInstan`, `formatTanggalInstan`.
- `lib/responsSah.ts` — `perjalananSah` memeriksa `tujuan_judul`.
- `api/types.ts` — `PeristiwaPerjalanan.butir_id`, `.tujuan_judul`.
- `server/src/modul/butir-pribadi/butir-pribadi.repo.js` — `selesaiMilikSendiri`.
- `server/src/modul/tujuan/tujuan.layanan.js` — peristiwa `langkah_selesai`.

Tes baru:
- `server/tests/stabilisasi-05d2.test.js` (24 tes, tanpa DB).
- `server/tests/perjalanan-langkah-05d2.test.js` (8 tes, DB `lanjut_test`).

Tes lama yang diubah (lihat bagian 9, mohon ditinjau di 05E):
- `server/tests/jelajah-bidang.test.js`
- `server/tests/rekam-jejak-v2.test.js`
- `server/tests/perbaikan-mode-gelap-039.test.js`
- `server/tests/server-hapus-samarkan-035.test.js`

Dokumen: `docs/redesign-05/DEVELOPMENT-RUNBOOK.md` (bagian 10, cara menjalankan tes DB), folder `05D2-harness/` dan `05D2-screenshots/`.

Tidak diubah: `components/screens/PortofolioScreens.tsx` (v1, sempat saya edit lalu saya kembalikan karena dijaga `rekam-jejak-v2.test.js`; lihat risiko).

## 7. Matriks acceptance criteria

### REAL05-01

| # | Kriteria | Bukti | Status |
|---|---|---|---|
| 1 | Jalur terisi otomatis dari Jelajah | Browser nyata: Jelajah → Kuliner → Bekerja → Jadikan tujuan; sebelum disentuh `Bekerja aria-checked=true`, `Belum terkait jalur=false`, `Melanjutkan=false`, `Wirausaha=false`. Screenshot `jG-3-form-otomatis.png`. Tes statis dan unit. | **PASS** |
| 2 | Bisa diubah atau dikosongkan | Browser: klik "Belum terkait jalur" → terpilih, Bekerja tidak; klik Wirausaha → terpilih; kembali ke Bekerja. | **PASS** |
| 3 | Tujuan mandiri boleh tanpa jalur | Tes unit (`periksaIsianTujuan` sah tanpa jalur); integrasi DB: `POST /tujuan` tanpa jalur 201 pada banyak skenario (semua tes membuat tujuan tanpa jalur); radio "Belum terkait jalur" tetap ada. | **PASS** |
| 4 | Jalur tidak tersedia/tidak sah tidak bisa dipaksakan | `jalurAwalSah`: id tak dikenal, draf, daftar kosong → `null`. Sumber `daftarJalur` sudah `jalurDisetujuiSaja`. | **PASS** (unit; tidak diuji di browser dengan jalur draf nyata) |
| 5 | Payload dan DB sesuai pilihan akhir | Payload `POST /tujuan`: `jalur_minat_id: "bekerja"`. DB read-only: `tujuan.jalur_minat_id = bekerja`. | **PASS** |
| 6 | Tetap benar setelah reload | Reload di form: Bekerja tetap terpilih. Sesudah simpan: Arah Saya "Bekerja", DB `bekerja`. | **PASS** |

### REAL05-02

| Kriteria | Bukti | Status |
|---|---|---|
| Jenis peristiwa baru konsisten dengan kontrak | Bagian 4; `perjalananSah` lolos pada payload nyata dan lama | **PASS** |
| Timestamp penyelesaian aktual | DB nyata: `pada` = `selesai_pada` dari `PUT`, dalam jendela waktu uji, berakhiran `Z` | **PASS** |
| Nama langkah dan konteks tujuan | Browser: `Menyelesaikan langkah "Latih satu resep…" untuk tujuan "Bekerja di dapur"` | **PASS** |
| Urut bersama peristiwa jalur dan tujuan | DB nyata: dua langkah selesai berurutan terurut menurut waktu penyelesaian, bukan urutan pembuatan | **PASS** |
| Cache Jejak Waktu diperbarui | Browser: selesaikan di Langkah Saya, pindah ke Jejak Waktu lewat navigasi **tanpa reload**, entri muncul. Mutasi uji: bila invalidasi dihapus, tes gagal | **PASS** |
| Event lama dipertahankan | Tes: peristiwa `tujuan_dibuat` dan lainnya tetap; kontrak lama utuh pada akun tanpa langkah selesai | **PASS** |
| Belum selesai → tanpa peristiwa | Integrasi DB | **PASS** |
| Batal → peristiwa hilang | Browser dan integrasi DB; peristiwa tujuan tetap | **PASS** |
| Selesai ulang → satu entri, timestamp baru | Browser (tepat 1) dan DB (`pada` baru > `pada` lama; `PUT` ganda tetap 1) | **PASS** |
| Tanpa duplikasi | Sama | **PASS** |
| Bukan audit log permanen | Bagian 3; tidak ada klaim itu di UI | **PASS** |
| Isolasi akun | Integrasi DB: B tidak melihat id, judul, tujuan A; B `PUT`/`DELETE` langkah A → 404; B tidak bisa menautkan langkah ke tujuan A (404). Nyata di `lanjut_dev`: dua akun sintetis, irisan id = 0 | **PASS** |
| Tanpa tabel/migrasi/event sourcing | Tes: 34 migrasi, terakhir `034`; tidak ada berkas baru | **PASS** |

### REAL05-03

| Kriteria | Bukti | Status |
|---|---|---|
| Asia/Jakarta, Makassar, Jayapura, UTC | 24 tes; proses anak dengan `TZ` nyata untuk keempatnya (offset terverifikasi) | **PASS** |
| Batas tengah malam lokal | Selisih satu milidetik untuk keempat zona | **PASS** |
| Pergantian bulan dan tahun | 31 Jan→1 Feb; 31 Des→1 Jan 2027; 29 Feb 2028 | **PASS** |
| Tanggal kalender murni tidak bergeser | `2026-12-31`, `2027-01-01`, `2026-03-01` di keempat zona; `formatTanggal` tak berubah | **PASS** |
| Timestamp tersimpan tak diubah | Server tetap `toISOString()`; tes DB mencocokkan kolom | **PASS** |
| Tanpa `.slice(0, 10)` pada instan | Tes statis pada hook dan layar | **PASS** |
| Data nyata sama, tiga zona | Akun sintetis 05D (`2026-12-17T17:21:28Z`): Jakarta dan Jayapura **18 Desember 2026**; UTC **17 Desember 2026**. Screenshot `zona-*.png` | **PASS** |
| Kompatibel React Native / Expo SDK | Jalur tanpa zona memakai getter `Date` (tanpa Intl); `formatToParts` hanya pada argumen `zona` (uji). Perangkat fisik **NOT VERIFIED** | **PASS** (web); native NOT VERIFIED |

## 8. Hasil pengujian

Semua dijalankan dari `LANJUT - App`, Node v24.13.0.

| Perintah | Hasil |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `node --test server/tests/stabilisasi-05d2.test.js` | **24 / 24** |
| `NODE_ENV=test DB_NAME=lanjut_test OPENROUTER_API_KEY= node --test server/tests/perjalanan-langkah-05d2.test.js` | **8 / 8** (MySQL nyata) |
| Kompatibilitas kontrak lama, DB: `jalur-tujuan.test.js`, `jalur-draf-versi.test.js`, `butir-pribadi.test.js`, `kemajuan.test.js` (env sama) | **48 / 48** |
| `node --test server/tests/stabilisasi-05b.test.js` | **39 / 39** |
| `node --test server/tests/stabilisasi-05c1.test.js` | **37 / 37** |
| Suite 12 berkas 05C (`redesign-01d`, `redesign-02-kelompok1`, `redesign-02-kelompok2`, `redesign-03`, `redesign-03b`, `pembuka-kelinci`, `akun-privasi-v2`, `jejak-waktu-langkah-saya-v2`, `mode-gelap-v2`, `core-journey-01`, `arah-saya-01a`, `arah-saya-01b`) | **132 / 132** |
| Terkait langsung: `jalur-saya-v2`, `jalur-tujuan-app`, `jelajah-v2`, `jelajah-bidang`, `rekam-jejak-v2`, `portofolio-app` | lulus (`jelajah-bidang` 11/11 setelah pembaruan; `rekam-jejak-v2` + `portofolio-app` 61/61) |
| Seluruh suite server: `NODE_ENV=test DB_NAME=lanjut_test OPENROUTER_API_KEY= node --test server/tests/*.test.js` | 1820 tes, **1766 lulus, 53 gagal** (lihat bagian 10) |

**Uji mutasi** (perbaikan dibatalkan sementara, berkas dipulihkan dan diverifikasi dengan hash):

| Mutasi | Hasil |
|---|---|
| Hapus `jalurAwal` di `BidangV2` | 1 tes gagal |
| `useJejakWaktuV2` kembali ke `slice(0, 10)` | 2 gagal |
| Formatter instan memotong UTC | 3 gagal |
| Server tidak mengirim `langkah_selesai` | 3 gagal (unit) dan 1 gagal (DB nyata) |
| Query tanpa filter `pengguna_id` | 1 gagal (isolasi, DB nyata) |
| Hapus invalidasi cache perjalanan | 1 gagal (setelah tes diperkuat; mutasi pertama sempat lolos dan sudah ditutup) |

## 9. Tes lama yang saya ubah (transparansi)

Tidak ada yang dihapus, dilewati, atau dilonggarkan tanpa alasan. Keempatnya mengubah **asersi yang bertentangan dengan keputusan PO** atau **penjaga working tree dari tugas lama**:

1. `jelajah-bidang.test.js` — menyatakan `!layar.includes('jalurAwal')` ("jalur tidak boleh terpilih otomatis"). Itu kontrak lama yang justru dibalik oleh REAL05-01. Asersi diganti: `jalurAwal` harus ada dan berasal dari daftar jalur disetujui; layar tetap tidak boleh memanggil `jalur-minat/saya` / `usePilihJalurV2` dan tidak mengatur `prioritas`; kunci anti ketukan ganda tetap diperiksa.
2. `rekam-jejak-v2.test.js` (LANJUT_036), 3. `perbaikan-mode-gelap-039.test.js` (LANJUT_039) — memeriksa `git status` bahwa `server/src` tidak berubah. Pengecualian dipersempit ke tepat dua berkas yang diizinkan PO (`tujuan.layanan.js`, `butir-pribadi.repo.js`); selebihnya `server/src` tetap dijaga.
4. `server-hapus-samarkan-035.test.js` — memeriksa bahwa layar v1 tidak berubah. Pengecualian hanya untuk `JalurTujuanScreens.tsx`, dan hanya baris yang memuat `formatTanggal`/`formatTanggalInstan` (dicek dari `git diff`).

Mohon 05E menilai apakah ketiga penjaga working tree itu sebaiknya dipindah menjadi pemeriksaan terhadap commit rilis.

## 10. Kegagalan yang sudah ada (bukan dari perubahan ini)

Dari 53 kegagalan pada suite penuh, tidak ada yang berada di berkas yang saya ubah. Saya tidak membandingkannya dengan pohon kerja bersih; klasifikasi berdasar pesan galat:

| Berkas | Jumlah | Sebab |
|---|---|---|
| `luar-repo.js` (dipakai banyak tes) | 41 | Berkas di luar repo (`docs/salinan-teks-lanjut.md`, dll.) tidak ada pada salinan ini |
| `kebijakan-privasi.test.js`, `info-penting-tanggal.test.js`, `konten-banner.test.js` | 3 | Path di luar repo tidak ada |
| `alur-masuk-v2.test.js` | 3 | Baseline 05B (teks tertulis langsung, 26 teks, usulan di 05B §5) |
| `jejak-waktu-langkah-saya-042.test.js` | 1 | Baseline: teks Jejak Waktu kosong kelas 12 berisi 41 kata (batas 40); tidak saya sentuh |
| `beranda-hero-navigasi.test.js` | 1 | Baseline 05C1 (Data Akun) |
| `event-sekolah.test.js` | 1 | Penjaga `DaftarPeriksaScreen.tsx` kelas 12 (diubah di 05C1) |
| `fondasi-desain-v2.test.js` | 1 | `app/+not-found.tsx` memakai tema v2 (perubahan lokal sebelumnya) |
| `server-hapus-samarkan-035.test.js` | 1 | `labelJalur` mengembalikan "Belum bisa dipilih"; tes masih mengharapkan "Jalur belum tersedia". Nilai ini sudah ada di `HEAD` (`LABEL_JALUR_NETRAL`), jadi tes usang |
| `discover.test.js` | 1 | "jalur draf tidak disebut namanya": bergantung data jalur di `lanjut_test`; modul discover tidak saya sentuh |

## 11. Risiko tersisa

1. **Build lama.** APK yang sudah terpasang akan menampilkan baris riwayat dengan teks kosong untuk `langkah_selesai` di Jalur Saya (Jejak Waktu menyaringnya). Mitigasi yang bisa dipilih PO: (a) terima, karena perubahan aditif yang diizinkan; (b) tambahkan opt-in sisi klien (mis. parameter kueri) sebelum build lama beredar. Saya tidak menambahkan (b) karena itu perubahan kontrak di luar izin.
2. **Teks DRAF.** Kalimat peristiwa baru belum disetujui PO, sama seperti kalimat perjalanan lain. Di form tujuan, catatan konteks tetap berbunyi "Kalau mau, pilih jalur itu di bawah" padahal jalur kini sudah terpilih; saya tidak mengubah teks tanpa persetujuan.
3. **Konsumen timestamp lain.** `PortofolioScreens.tsx` (v1) dan `ModulScreens.tsx` (`diunggah_pada`, bila berupa timestamp instan) masih memakai `formatTanggal`, jadi masih bisa bergeser sehari pada 00:00–06:59 WIB. Portofolio v1 dijaga tes lama; Modul di luar cakupan.
4. **Bukan audit log.** Peristiwa mengikuti status saat ini; riwayat batal centang tidak tersimpan. Jejak Waktu hanya menampilkan lima peristiwa terbaru.
5. **Langkah `mapel_tka`** sengaja tidak muncul. Bila PO menginginkannya, itu keputusan produk.
6. **Judul tujuan pada peristiwa** adalah judul terkini versi tujuan yang tertaut, bukan judul saat langkah selesai.
7. **Native.** Tidak ada uji di perangkat fisik atau Expo Go. Jalur tanpa zona memakai getter `Date` standar Hermes, tetapi belum diverifikasi di perangkat.
8. **v1 browser.** Jalur v1 hanya diverifikasi lewat tes statis dan TypeScript, bukan di browser.
9. Tes integrasi menulis ke `lanjut_test`; data sintetis tetap di sana (sesuai rancangan). Satu akun `uji_05d2_*` (UI) tetap di `lanjut_dev`.

## 12. Rekomendasi 05E (independent closure)

1. Ulangi gerbang isolasi, lalu jalankan `perjalanan-langkah-05d2.test.js` dan `stabilisasi-05d2.test.js` dengan perintah di bagian 8.
2. Jalankan ulang perjalanan browser (`05D2-harness/jG.js`) pada akun sintetis baru; tambahkan zona UTC dan Asia/Jayapura untuk menekankan batas tengah malam. Bandingkan dengan screenshot di `05D2-screenshots/`.
3. Periksa kompatibilitas klien lama dengan membuka `/jalur-tujuan` pada build tanpa perubahan ini terhadap backend baru.
4. Tinjau empat perubahan tes lama di bagian 9.
5. Putuskan teks kalimat peristiwa, catatan konteks form tujuan, dan nasib Portofolio v1 / Modul (risiko 2–3).
6. Native (Expo Go APK 57.0.9, `fontScale`) tetap perlu UAT terpisah setelah keputusan jaringan dari 05D.

## 13. Bukti browser dan database nyata

Skrip: [05D2-harness/jG.js](05D2-harness/jG.js) (11 langkah, zona `Asia/Jakarta`, tanpa `page.route`), [zona.js](05D2-harness/zona.js), [jalursaya.js](05D2-harness/jalursaya.js), [iso.js](05D2-harness/iso.js). Hasil mentah: [matriks-G-Asia_Jakarta.json](05D2-harness/matriks-G-Asia_Jakarta.json). Akun: `uji_05d2_*` (sintetis, didaftarkan lewat `POST /auth/daftar` dengan `versi_kebijakan: 1`); kredensial tidak disimpan di repo. `pageerror` = 0 pada semua jalan.

| # | Langkah | Hasil |
|---|---|---|
| 0 | Masuk lewat UI dan onboarding | LULUS (`POST /auth/masuk` 200) |
| 1 | Jelajah → Kuliner → Bekerja | LULUS |
| 2 | Jadikan tujuan; Bekerja terisi otomatis; reload; bisa dikosongkan, diganti | LULUS |
| 3 | Simpan tujuan | `POST /tujuan` 201, payload `jalur_minat_id: bekerja` |
| 4 | Tambah dua langkah | 2× `POST /butir-pribadi` 201 |
| 5 | Selesaikan satu langkah | `PUT /butir-pribadi/:id/selesai` 200 |
| 6 | Buka Jejak Waktu lewat navigasi (tanpa reload) | Kalimat penyelesaian tampil (1 entri) |
| 7 | Tanggal lokal | "18 Desember 2026" (label diharapkan dihitung dari zona yang sama) |
| 8 | Reload | Entri tetap |
| 9 | Batalkan penyelesaian | `DELETE …/selesai` 200; entri hilang; "Menulis tujuan" tetap |
| 10 | Selesaikan ulang | `PUT …/selesai` 200; tepat 1 entri |

DB read-only (`05D-harness/verifikasi-db.js`, hanya `SELECT`) untuk akun itu: `tujuan` 1 baris `Bekerja di dapur`, `jalur_minat_id = bekerja`, `aktif`; `butir_pribadi` 2 baris terkait tujuan, satu `selesai = 1`; `kemajuan` kosong.

Data nyata lama (akun sintetis 05D, hanya dibaca) pada tiga zona:

| Zona | Tanggal di Jejak Waktu | Benar? |
|---|---|---|
| Asia/Jakarta (UTC+7) | 18 Desember 2026 (kedua peristiwa) | Ya |
| Asia/Jayapura (UTC+9) | 18 Desember 2026 | Ya |
| UTC | 17 Desember 2026 | Ya (di UTC memang 17 Des) |

Peristiwa penyelesaian langkah 05D yang sebelumnya tidak tampil kini ikut muncul dari data yang sama, tanpa mengubah data.

Screenshot ([05D2-screenshots/](05D2-screenshots/)): `jG-3-form-otomatis.png`, `jG-6-arah-saya.png`, `jG-7-jejak-waktu.png`, `jG-9-reload.png`, `jG-10-batal.png`, `jG-11-selesai-ulang.png`, `jG-jalur-saya.png`, `zona-Asia_Jakarta.png`, `zona-Asia_Jayapura.png`, `zona-UTC.png`.

Sebelum/sesudah untuk REAL05-01 dan REAL05-03: kondisi **sebelum** terdokumentasi di 05D1 (radio "Belum terkait jalur" terpilih; tanggal 17 Desember untuk data 00:21 WIB). Saya tidak menyalin ulang kondisi sebelum karena kodenya sudah berubah; uji mutasi di bagian 8 membuktikan tes gagal bila perbaikan dibatalkan.

## 14. Penutupan lingkungan

Metro, API dev, dan kontainer MySQL yang saya nyalakan dihentikan setelah pengujian (`docker stop`; volume `lanjut-dev_lanjut_dev_data` dipertahankan).
