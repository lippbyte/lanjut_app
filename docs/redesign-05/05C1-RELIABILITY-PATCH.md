# 05C.1 — Final Reliability Patch (REV05C-01 dan REV05C-02)

Status: **siap verifikasi independen** untuk dua temuan P1 dari 05C. Tidak ada commit, push, merge, stash, reset, atau deploy. Tidak ada perubahan backend, database, SDK, feature flag, desain, atau aturan bisnis. Tidak ada tes yang dihapus, dilewati, atau dilonggarkan. Tidak ada server development yang disiapkan untuk 05D.

## 1. Ringkasan

| ID | Endpoint | Payload cacat | Galat sebelum | Status sesudah |
|---|---|---|---|---|
| REV05C-01 | `GET /konten/checklist` | `[]`, `{}` | `Cannot read properties of undefined (reading 'flatMap')` | Ditolak sebagai `RESPONS_TIDAK_SAH` (502), layar tampilkan galat + **Coba lagi**, pageerror 0 |
| REV05C-02 | `GET /kemajuan` | `{}`, `[null]` | `some is not a function`, `Cannot read properties of null (reading 'selesai_pada')` | Ditolak sebagai `RESPONS_TIDAK_SAH` (502), layar tampilkan galat + **Coba lagi**, tidak ada status centang palsu, pageerror 0 |

## 2. Root cause

**REV05C-01 (`/konten/checklist`)**
- `hooks/useButirDaftarPeriksa.ts` memanggil `apiFetch` tanpa memeriksa bentuk respons. `[]` dan `{}` lolos sebagai `DaftarPeriksaResponse` padahal `kategori` tidak ada.
- Konsumen langsung mengakses `kategori`: `hooks/useArahSaya.ts:208` (`butirUmum.data?.kategori.flatMap`, crash), dan `lib/daftarPeriksa.ts` (`kategori.map`) lewat `useProgresDaftarPeriksa` untuk `/daftar-periksa`, `/akun`, dan `/cek-posisi`.

**REV05C-02 (`/kemajuan`)**
- `hooks/useKemajuan.ts` memanggil `apiFetch` tanpa memeriksa bentuk respons. `{}` bukan array, `[null]` berisi elemen null.
- Konsumen memanggil `.some`, `for..of`, `.filter`, dan `k.selesai_pada` tanpa pemeriksaan.

**Akar kedua (false status, ditemukan saat analisis dan browser)**
- Saat `/kemajuan` gagal, `useLangkahSayaV2` dan `LinimasaScreen` memperlakukan data kosong sebagai "belum ada yang dicentang". Hasilnya hitungan `0 dari N langkah` dan kartu **Mulai dari Sini** muncul pada akun yang sebenarnya punya data. Ini status palsu.
- Pada verifikasi browser ditemukan akar ketiga: `Coba lagi` di Langkah Saya kelas 12 tidak memuat ulang `GET /konten/checklist`, sehingga galatnya tidak pernah pulih. Pada putaran pertama browser, `/akun` (build v2) juga menampilkan galat tanpa tombol Coba lagi. Keduanya sudah diperbaiki (lihat putaran 2 di bagian 6).

**Mengapa perbaikannya tidak melebar.** Validasi hanya ditambahkan pada dua endpoint yang disebut dalam 05C.1. Pengambil tunggal `ambilResponsSah` dari 05B dipakai ulang, tanpa perubahan API client, tanpa menambah saklar, dan tanpa mengubah kontrak server. `hooks/useArahSaya.ts` tidak diubah: `butirUmum.isError ? null : …` sudah melindungi akses `kategori` setelah validasi aktif.

## 3. Kontrak respons yang diterapkan

Kontrak diambil dari pemakaian konsumen dan dari `server/src/modul/kemajuan/kemajuan.repo.js` (kolom `butir_id`, `selesai_pada` yang null atau teks).

| Endpoint | Bentuk sah | Dipakai konsumen | Sengaja tidak diperiksa |
|---|---|---|---|
| `/konten/checklist` | objek dengan `kategori` berupa array; tiap kategori punya `id` dan `nama` (teks) dan `butir` (array); tiap butir punya `id` dan `judul` (teks) | `flatMap`, `map`, `butir.filter` | `total_butir`, `urutan` (tidak dibaca konsumen) |
| `/kemajuan` | array; tiap item punya `butir_id` (teks) dan `selesai_pada` (`null` atau teks) | `some`, `filter`, `for..of`, `selesai_pada` | field lain |

- Array kosong `[]` untuk kemajuan dan `{ kategori: [] }` untuk checklist **diterima** sebagai data kosong yang sah.
- Item `null`, `undefined`, tipe salah, atau field hilang **membatalkan seluruh respons** (tidak disaring diam-diam).

## 4. File yang diubah

| File | Perubahan |
|---|---|
| `lib/responsSah.ts` | Tambah `daftarPeriksaSah`, `kemajuanSah`, `PESAN_RESPONS_TIDAK_SAH_CHECKLIST`, `PESAN_RESPONS_TIDAK_SAH_KEMAJUAN` |
| `hooks/ambilResponsSah.ts` | Parameter `query` opsional (dipakai checklist untuk `kelas`, `jalur_seleksi`, `rumpun`) |
| `hooks/useButirDaftarPeriksa.ts` | Query memakai `ambilResponsSah` + `daftarPeriksaSah`; `queryKey` dan `staleTime` tetap |
| `hooks/useKemajuan.ts` | Query memakai `ambilResponsSah` + `kemajuanSah`; `enabled: !!token` tetap; `useTandaiKemajuan` (PUT/DELETE) tidak berubah |
| `hooks/useProgresDaftarPeriksa.ts` | Tambah `muatUlang` (refetch butir, kemajuan, pribadi); `isError` mencakup kemajuan |
| `hooks/useLangkahSayaV2.ts` | `memuat` dan `galatJaringan` mencakup kemajuan; `muatUlang` ikut memuat ulang checklist kelas 12 |
| `hooks/usePosisi.ts` | Tambah `galat` (Daftar Periksa atau kemajuan gagal) dan `muatUlang` |
| `components/screens/CekPosisiScreen.tsx` | Cabang galat dengan **Coba lagi**; tahap tidak ditampilkan saat galat |
| `components/screens/DaftarPeriksaScreen.tsx` | Galat Checklist kini punya **Coba lagi** (`hasil.muatUlang`) |
| `components/screens/AkunScreen.tsx` | Galat kemajuan kelas 12 (v1) punya **Coba lagi** |
| `components/screens/v2/TampilanAkunV2.tsx` | Galat kemajuan kelas 12 (rute `/akun` v2) punya **Coba lagi** |
| `components/screens/LinimasaScreen.tsx` | Galat kemajuan: tidak menampilkan `Mulai dari Sini`, tidak menampilkan hitungan palsu, ada **Coba lagi** |
| `server/tests/stabilisasi-05c1.test.js` | **Baru**: 37 tes |
| `docs/redesign-05/05B-harness/skenario-05c1.js` | **Baru**: skenario browser payload cacat dan pemulihan |
| `docs/redesign-05/05B-harness/skenario-rute-05c1.js` | **Baru**: probe rute terdampak dengan data valid |
| `docs/redesign-05/05B-harness/skenario-akun-pulih-05c1.js` | **Baru**: probe teks `/akun` setelah pulih |
| `docs/redesign-05/05B-harness/hasil-05c1/` | **Baru**: hasil JSON dan teks dari putaran browser |

Tidak diubah: `hooks/useArahSaya.ts`, backend, database, `app.json`/`eas.json`, feature flag, teks Jejak Waktu, 26 teks baseline alur masuk.

## 5. Matriks pengujian

| Kriteria 05C.1 | REV05C-01 (checklist) | REV05C-02 (kemajuan) |
|---|---|---|
| Payload cacat tidak crash | Tes pengambil + pemeriksa: `[]`, `{}`, `null`, `[null]`, `{kategori:null}`, `{kategori:[null]}`, field hilang, tipe salah. Browser `/arah-saya`, `/daftar-periksa`, `/akun`, `/cek-posisi`: **pageerror 0** | Tes pemeriksa: `{}`, `[null]`, `null`, objek tunggal, `butir_id` hilang/salah tipe, `selesai_pada` hilang/angka, satu item rusak. Browser `/langkah-saya`, `/linimasa`, `/daftar-periksa`, `/akun`, `/cek-posisi`: **pageerror 0** |
| Respons valid tetap bekerja | Tes valid dikembalikan apa adanya; browser `valid-arah-saya`: tanpa galat (`cobaLagi` 0, pageerror 0) | Tes valid; browser `valid-langkah-saya-kosong` dan `valid-linimasa`: tanpa galat |
| Respons kosong yang sah diterima | `{kategori: []}`, `kategori` dengan `butir: []` lolos | `[]` lolos; browser `valid-langkah-saya-kosong` |
| Payload cacat tidak menjadi data kosong palsu | Tes: `[]` dan `{}` ditolak, bukan `{kategori: []}` | Tes: `{}` dan `[null]` ditolak; browser: tidak ada `0 dari`, `Mulai dari Sini`, atau `Belum ada yang dicentang` pada keadaan galat (`adaStatusPalsu=false` di awal) |
| Loading, empty, error bisa dibedakan | `Memuat` sebelum data; `KeadaanGalat` + Coba lagi saat galat; `Kosong` saat `kategori` kosong | Galat kemajuan memakai teks galat; `memuat` mencakup `kemajuanQuery.isPending` |
| Retry / pemulihan tersedia | Tombol **Coba lagi** di Arah Saya, Daftar Periksa, Akun (v1 dan v2), Cek Posisi; `muatUlang` memuat ulang checklist | Tombol **Coba lagi** di Langkah Saya, Linimasa, Akun (v1 dan v2), Cek Posisi; `refetch` kemajuan |
| Pemulihan setelah respons valid | Browser (putaran 2): `cobaLagi` 1 → 0 setelah klik pada semua kasus checklist | Browser (putaran 2): `cobaLagi` 1 → 0 setelah klik pada semua kasus kemajuan |
| Tidak ada perubahan aturan bisnis | Tidak ada perubahan `lib/cekPosisi`, `lib/daftarPeriksa`, `lib/langkahSayaV2` (logika), atau `hitungProgres` | Sama; hanya kondisi tampil yang berubah |
| Jelajah → Arah Saya | Browser `skenario-jurnal.js`: lulus (6 langkah, tanpa pageerror) | sama |
| Kelas 12 tanpa regresi | Browser `valid-arah-saya` dan `checklist-arah-saya-*` (kelas 12) | `kemajuan-langkah-*` dan `valid-langkah-saya-kosong` (kelas 12) |

## 6. Hasil tes dan perintah

Lingkungan: Windows 11, Git Bash, Node 24.13, Chrome dari Playwright (`chromium-1255`), web dev Metro `scripts/web-dev.js --jelajah --port 8089` (dihentikan setelah dipakai). API sintetis di harness, tanpa server nyata atau DB.

### 6.1 TypeScript
```
npx tsc --noEmit --pretty false   →  exit 0 (dijalankan dua kali: sebelum dan sesudah perbaikan Coba lagi)
```

### 6.2 Tes terarah
```
node --test server/tests/stabilisasi-05c1.test.js   →  37 / 37 PASS
node --test server/tests/stabilisasi-05b.test.js    →  39 / 39 PASS
```

### 6.3 Suite lintas layar 12 berkas (05C)
```
node --test server/tests/redesign-01d.test.js server/tests/redesign-02-kelompok1.test.js \
  server/tests/redesign-02-kelompok2.test.js server/tests/redesign-03.test.js \
  server/tests/redesign-03b.test.js server/tests/pembuka-kelinci.test.js \
  server/tests/akun-privasi-v2.test.js server/tests/jejak-waktu-langkah-saya-v2.test.js \
  server/tests/mode-gelap-v2.test.js server/tests/core-journey-01.test.js \
  server/tests/arah-saya-01a.test.js server/tests/arah-saya-01b.test.js   →  132 / 132 PASS
```

### 6.4 Tes tambahan yang menyentuh hook atau layar terdampak
```
node --test server/tests/web-fungsional-046.test.js   →  7 / 7 PASS   (memeriksa staleTime checklist)
node --test server/tests/jalur-saya-v2.test.js        →  13 / 13 PASS
node --test server/tests/jelajah-v2.test.js           →  14 / 14 PASS
node --test server/tests/beranda-hero-navigasi.test.js →  23 / 27 (lihat 6.6)
```

### 6.5 Browser (API sintetis, Metro lokal)
```
cd docs/redesign-05/05B-harness
NODE_PATH="<scratchpad>/pw/node_modules" node skenario-05c1.js <label>
NODE_PATH="<scratchpad>/pw/node_modules" node skenario-smoke.js
NODE_PATH="<scratchpad>/pw/node_modules" node skenario-jurnal.js
NODE_PATH="<scratchpad>/pw/node_modules" node skenario-rute-05c1.js
NODE_PATH="<scratchpad>/pw/node_modules" node skenario-akun-pulih-05c1.js
```

| Pengujian | Hasil |
|---|---|
| `skenario-05c1.js` putaran 1 (sebelum Coba lagi Langkah Saya kelas 12 dan Akun v2) | 18 kasus, pageerror 0. Gagal pulih: `/daftar-periksa` (2 kasus checklist, tombol tidak memuat ulang checklist) dan `/akun` (3 kasus: 2 checklist dan 1 kemajuan, galat tanpa tombol Coba lagi) |
| `skenario-05c1.js` putaran 2 (setelah perbaikan) | 18 kasus, pageerror 0, **semua galat pulih** (`cobaLagi` 1 → 0). Tiga kasus `/akun` menandai `adaStatusPalsu=true` setelah pulih. Teks yang dicek manual benar: `0 dari 1 langkah Daftar Periksa selesai` (kemajuan-akun-objek, butir pribadi belum dicentang; `skenario-akun-pulih-05c1.js`) dan `1 dari 2 langkah` (checklist dan kemajuan valid, probe awal). Pola regex `0 dari N` cocok dengan data valid yang belum dicentang, jadi ini false positive detektor. Dua kasus checklist-akun lain tidak dicetak penuh (cuplikan 140 karakter) |
| `skenario-smoke.js` (8 rute × 360/390 gelap/1280) | **24 / 24**: tanpa overflow, pageerror 0, satu `h1` per halaman |
| `skenario-jurnal.js` (Jelajah → Kuliner → Bekerja → Jadikan tujuan → Simpan → Langkah → Lihat di Arah Saya) | **Lulus**, pageerror 0, `tidakDitangani` kosong |
| `skenario-rute-05c1.js` (`/akun`, `/cek-posisi`, `/daftar-periksa`, `/linimasa` di 390 px dengan data valid) | Semua: scrollW = viewport, h1 = 1, tanpa galat, pageerror 0 |
| `skenario-akun-pulih-05c1.js` (`/akun`, kemajuan `{}` lalu valid) | Teks pulih `Kemajuan 0 dari 1 langkah Daftar Periksa selesai`, pageerror 0 |

Hasil JSON dan teks ada di `docs/redesign-05/05B-harness/hasil-05c1/`. Screenshot awal dan pulih ada di `docs/redesign-05/05B-harness/bukti/05c1-*.png`.

### 6.6 Tes yang gagal atau tidak dijalankan
- `beranda-hero-navigasi.test.js`, 4 gagal, bukan karena 05C.1:
  - Satu gagal karena `IsiKelasScreen.tsx` memuat kalimat "Nanti bisa diubah di Data Akun." sebanyak 4 kali, sedangkan tes mengharapkan 2. Berkas ini tidak diubah di 05C.1.
  - Tiga gagal karena tes membaca `docs/salinan-teks-lanjut.md` dan `docs/lembar-review-draf-teks.md` di folder induk repo, yang tidak ada di salinan ini (`PATH LUAR REPO HILANG`).
  - Saya **belum** membandingkan dengan baseline sebelum 05C.1, jadi penyebab ini ditentukan dari lokasi kegagalan dan isi berkas yang tidak disentuh.
- `persiapan-ujian.test.js`: **tidak dijalankan**. Berkas ini memuat konfigurasi server dan gagal saat start (`DB_HOST` kosong). Ini termasuk tes yang membuka koneksi database, jadi sesuai instruksi tidak dijalankan.
- Tidak dijalankan (tes DB-backed): `kemajuan.test.js`, `progres-beranda.test.js`, `progres-butir-pribadi.test.js`, `beranda-grid-mulai.test.js`, `pilih-mapel-rangkuman.test.js`, `server-hapus-samarkan-035.test.js`.
- Baseline 05B yang tetap (di luar cakupan): 3 tes `alur-masuk-v2.test.js` dan `jejak-waktu-langkah-saya-042.test.js` (teks Jejak Waktu 41 kata). Tidak disentuh.

## 7. Risiko tersisa

1. **Jalur v1 (pilot, `NAVIGASI_V2=0`) belum diuji di browser.** Build browser memakai navigasi v2. Perubahan di `DaftarPeriksaScreen.tsx`, `AkunScreen.tsx`, `CekPosisiScreen.tsx`, dan `LinimasaScreen.tsx` (v1) hanya diverifikasi lewat tes statis dan TypeScript. Verifikasi browser untuk pilot perlu dijalankan terpisah.
2. **Respons kemajuan tanpa `selesai_pada` akan ditolak.** Server saat ini selalu mengirim kolom itu (dari `SELECT butir_id, selesai_pada`), jadi aman. Jika kontrak berubah, respons sah akan berubah menjadi galat 502. Ini disengaja: tidak ada penyaringan diam-diam.
3. **Validasi hanya untuk dua endpoint.** `useButirPribadi`, `useTahapanLinimasa`, `useRiwayatLatihan`, `useKartuSaya`, dan lain-lain belum divalidasi. Itu di luar cakupan 05C.1 dan tidak dilaporkan sebagai temuan di 05C.
4. **Jendela sebelum galat tampil sekitar 1 detik** karena retry otomatis satu kali untuk 502 di `QueryProvider`. Skenario menunggu 6,5 detik sebelum membaca keadaan, sesuai catatan 05B.
5. **Kelas non-12 pada `/daftar-periksa`** (`DaftarPeriksaBukanKelas12`) tidak diuji di browser dengan payload cacat.
6. **Teks galat sengaja sama.** Kalimat galat baru mengikuti pesan 05B (`Data … belum bisa dibaca. Coba lagi.`) dan teks layar yang sudah ada. Belum ada tinjauan salinan teks oleh PO.
7. **Perangkat native dan Expo Go belum diuji.** Tidak ada klaim native UAT. Persistensi server nyata, OAuth nyata, dan `fontScale` OS sungguhan tetap **NOT VERIFIED**.
8. **Detektor status palsu di harness memakai regex sederhana** dan menghasilkan false positive pada data valid (dicatat di 6.5). Verifikasi manusia atau pemeriksaan teks yang lebih spesifik lebih andal.

## 8. Rekomendasi untuk independent closure (05C.1)

1. Ulangi reproduksi 05C pada build yang sama: `GET /konten/checklist` = `[]` dan `{}`; `GET /kemajuan` = `{}` dan `[null]`. Konfirmasi **tidak ada** pageerror di `/arah-saya`, `/langkah-saya`, `/daftar-periksa`, `/akun`, `/cek-posisi`, dan `/linimasa`.
2. Pastikan **Coba lagi** tampil dan memulihkan halaman saat respons berikutnya valid. Tunggu minimal 6,5 detik sebelum menilai, karena ada retry otomatis.
3. Periksa bahwa dalam keadaan galat **tidak** muncul `0 dari N langkah`, `Mulai dari Sini`, atau `Belum ada yang dicentang`. Di `/akun` dan `/cek-posisi`, tidak muncul tahap posisi.
4. Ulangi pemeriksaan 1–3 pada **profil pilot** (`NAVIGASI_V2=0`) untuk `/daftar-periksa`, `/akun`, `/cek-posisi`, dan `/linimasa`. Ini belum dilakukan di sini.
5. Jalankan ulang `skenario-jurnal.js` (Jelajah → Arah Saya) dan `skenario-smoke.js`.
6. Verifikasi kelas 12 dan kelas non-12 terpisah.
7. Abaikan keempat kegagalan `beranda-hero-navigasi.test.js` dan `persiapan-ujian.test.js` di 6.6 sebagai di luar cakupan. Minta verifikasi terpisah jika ingin dipastikan.
