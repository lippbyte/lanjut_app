# LANJUT — Task 05D.1: Independent Real Environment & Product Behavior Review

**Tanggal Verifikasi:** 18 Desember 2026  
**Reviewer:** Antigravity (Hydrogen — Independent Technical Reviewer)  
**Target Verifikasi:** Kesiapan lingkungan development, persistensi backend + MySQL nyata (`05D`), serta investigasi tiga temuan perilaku produk (`REAL05-01`, `REAL05-02`, `REAL05-03`) dan status konten draf / profil `pilot`.  
**Batasan Kerja:** Review only. Tidak ada perubahan kode produk, schema database, kontrak API, feature flag permanen, `eas.json`, atau SDK. Tidak ada rahasia yang dicetak. Seluruh proses server/Metro development dihentikan setelah pengujian dan volume Docker dipertahankan utuh.

---

## 1. Ringkasan Eksekutif

- **Gerbang Isolasi Database:** **LULUS.** Kontainer MySQL terisolasi (`lanjut-dev-mysql-dev-1`, MySQL `8.0.46`, volume `lanjut-dev_lanjut_dev_data`, loopback `127.0.0.1:3309->3306`), pengguna DB hanya punya hak `USAGE` global dan akses skema `lanjut_dev` / `lanjut_test%`, serta `server/.env` menunjuk `NODE_ENV=development`. Risiko root `.env` yang menunjuk API produksi berhasil dihindari lewat runbook (`scripts/web-dev.js --jelajah --port 8081 --localhost` dengan `EXPO_NO_DOTENV=1`). Eksternal OpenRouter dimatikan (`OPENROUTER_API_KEY=''`), SMTP dan `GOOGLE_CLIENT_ID` kosong.
- **Persistensi Nyata (Tanpa Mock) + Restart Kontainer MySQL:** **TERBUKTI.** Alur penuh akun sintetis baru (`uji_05d1_1797553950`) dari login UI → Jelajah → tambah tujuan → tambah 2 langkah → selesaikan 1 langkah → reload → logout → login kembali → **restart kontainer MySQL (`docker restart lanjut-dev-mysql-dev-1`)** mempertahankan tujuan, 2 langkah, status selesai (`1/2 langkah`), dan sesi aktif tanpa kehilangan data maupun `pageerror`.
- **Hasil Investigasi Temuan Produk:**
  1. **`REAL05-01` (P2 — UX/Konteks Jalur Hilang dari Jelajah):** **Terreproduksi (Bug UI Frontend, 1 baris).** `TujuanDariPilihan` di [BidangV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/BidangV2.tsx#L471-L476) lupa meneruskan prop `jalurAwal` ke `FormTujuanV2`, padahal `FormTujuanV2` ([JalurSayaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/JalurSayaV2.tsx#L1046-L1074)) sudah mendukung pre-seleksi `jalurAwal` tanpa menghilangkan opsi `"Belum terkait jalur"` untuk tujuan mandiri.
  2. **`REAL05-02` (Gap Produk / Kontrak API — Membutuhkan Keputusan PO):** **Terreproduksi, bukan bug penurunan data diam-diam.** `PUT /butir-pribadi/:id/selesai` bekerja normal (`selesai_pada` tersimpan di `butir_pribadi`), tetapi `GET /tujuan/perjalanan` ([tujuan.layanan.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/tujuan/tujuan.layanan.js#L183-L208)) dan parser frontend ([teksPeristiwa](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/jalurTujuan.ts#L130-L154)) memang hanya dirancang untuk peristiwa *jalur* dan *tujuan*, bukan penyelesaian langkah.
  3. **`REAL05-03` (P1/P2 — Bug Format Tanggal Timestamp UTC vs `Asia/Jakarta`):** **Terbukti Penuh.** Data `05D` (`uji_05d_j_de2817`) mencatat `dibuat_pada = 2026-12-17T17:21:28.000Z` (= **`18 Desember 2026 00:21:28 WIB`**), namun `useJejakWaktuV2` ([useJejakWaktuV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useJejakWaktuV2.ts#L166)) dan `formatTanggal` ([linimasa.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/linimasa.ts#L89-L123)) memotong 10 karakter pertama (`slice(0, 10)`) dan memformatnya di `timeZone: 'UTC'`, menghasilkan **`17 Desember 2026`** untuk aktivitas pukul `00:00`–`06:59 WIB`.
- **Konten Draf & Profil Rilis:** Seluruh 6 kartu `kartu_discover` di DB berstatus `draf` (tersaring server → `[]`); `Kuliner` berada statis di app ([kuliner.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/konten/kuliner.ts#L1-L48)) dengan label draf internal dan **tidak dapat dibuka pada profil `pilot` maupun `production`** karena `EXPO_PUBLIC_DISCOVER` dan `EXPO_PUBLIC_NAVIGASI_V2` mati.

---

## 2. Verifikasi Gerbang Isolasi Lingkungan

Pemeriksaan dilakukan sebelum dan selama pengujian tanpa mencetak secret apa pun:

| Komponen | Bukti Teramati | Status |
| --- | --- | :---: |
| **Kontainer & Port MySQL** | `lanjut-dev-mysql-dev-1` (`mysql:8.0`), bind `127.0.0.1:3309->3306/tcp`, volume `lanjut-dev_lanjut_dev_data` | **TERISOLASI** |
| **Identitas DB (`SELECT`)** | `v: 8.0.46`, `db: lanjut_dev`, `@@read_only: 0`, `@@time_zone: SYSTEM`, `@@system_time_zone: UTC`, `35` tabel, `34` migrasi (`034_langkah_tujuan_inklusif.sql`) | **TERISOLASI** |
| **Hak Akses DB (`SHOW GRANTS`)** | `USAGE ON *.*`; `ALL` hanya pada `` `lanjut_dev`.* `` dan `` `lanjut_test%`.* ``; `SHOW DATABASES` hanya melihat `information_schema`, `lanjut_dev`, `lanjut_test`, `performance_schema` | **TERISOLASI** |
| **Populasi Pengguna Awal** | `35` akun total (`32` pra-05D + `3` akun `uji_05d_*`), `15` berakhiran `@contoh.test`, `20` tanpa email, **`0` email non-sintetis**. Dua akun lama non-berpola (`a***p`, `l***p`) tidak diakses maupun diubah | **AMAN** |
| **Konfigurasi Server (`server/.env`)** | `NODE_ENV=development`, `DB_HOST=127.0.0.1`, `DB_PORT=3309`, `DB_NAME=lanjut_dev`, `GOOGLE_CLIENT_ID_SET=false`, `SMTP_HOST_SET=false`. `OPENROUTER_API_KEY` terisi namun dioverride kosong (`$env:OPENROUTER_API_KEY=''`) saat start backend; `ASAL_DIIZINKAN` mengizinkan `http://localhost:8081` | **TERISOLASI** |
| **Pencegahan `.env` Produksi Root** | Root `.env` terkonfirmasi memiliki `NODE_ENV=production` dan `EXPO_PUBLIC_API_URL=https://lanjut.smkn4bdg.sch.id/api/v1`. Eksekusi memakai `node scripts/web-dev.js --jelajah --port 8081 --localhost` (`EXPO_NO_DOTENV=1`), API mengarah ke `http://localhost:4000/api/v1` dan Metro terikat `--localhost` | **TERISOLASI** |

---

## 3. Bukti Persistensi Nyata & Restart Kontainer MySQL

Akun sintetis baru **`uji_05d1_1797553950`** didaftarkan via `POST /api/v1/auth/daftar` (`201`, `kelas: "12"`, `jenis_sekolah: "SMA"`, `versi_kebijakan: 1`) lalu diuji melalui browser Chromium (`http://localhost:8081`, tanpa `page.route` / mock):

| Tahap Uji Nyata | Bukti API / UI Teramati | Hasil DB Read-Only (`SELECT` pada `lanjut_dev`) |
| --- | --- | --- |
| **1. Simpan Tujuan (UI → `POST /tujuan`)** | Status `201`, id `6818330b-2bdc-4ed3-8349-28e3e904f103`, judul `"Bekerja di dapur"`, `dibuat_pada: "2026-12-18T00:32:56.000Z"` | `tujuan`: 1 baris aktif `"Bekerja di dapur"`, `jalur_minat_id = NULL` (lihat §4) |
| **2. Tambah 2 Langkah (`POST /butir-pribadi`)** | 2× status `201` (`6af10f77-...`, `30a43694-...`), keduanya terkait `tujuan_id` di atas | `butir_pribadi`: 2 baris `langkah_kustom`, `terkait_tujuan = 1` |
| **3. Selesaikan 1 Langkah (`PUT /butir-pribadi/:id/selesai`)** | `PUT /butir-pribadi/30a43694-5f3e-4461-a0ef-b3b60f2a9672/selesai -> 200`, `selesai_pada: "2026-12-18T00:33:02.000Z"` | `butir_pribadi`: 1 baris `selesai_pada` terisi, 1 baris `NULL`; `kemajuan`: `[]` |
| **4. Reload `/langkah-saya`** | Halaman reload penuh → tetap menampilkan `"1 dari 2 selesai"` dan butir pertama tercentang | Tetap konsisten |
| **5. Logout & Login Ulang via UI** | Konfirmasi `"Keluar"` → `POST /auth/keluar -> 200`, redirect `/masuk`; login ulang `POST /auth/masuk -> 200` → `/arah-saya` tampil `"Tujuan Bekerja di dapur 1/2 langkah"`, `/langkah-saya` tampil `"1 dari 2 selesai"` | `sesi_pengguna` sesi aktif `3` |
| **6. Restart Kontainer MySQL (`docker restart lanjut-dev-mysql-dev-1`)** | Volume `lanjut-dev_lanjut_dev_data` dipertahankan; `GET http://127.0.0.1:4000/health -> 200 {"ok":true}`. Membuka Chrome baru memakai `storage_state` lama (tanpa login ulang) → `/arah-saya` tampil `"Tujuan Bekerja di dapur 1/2 langkah"`, `/langkah-saya` tampil `"1 dari 2 selesai"` (`cb0_checked: "true"`, `pageerror: 0`) | `tujuan`, `butir_pribadi`, `persetujuan`, dan `sesi_pengguna` identik 100% pasca-restart |

---

## 4. Investigasi Temuan Produk

### 4.1 `REAL05-01` — Konteks Jalur `Bekerja` Tidak Terbawa ke Form Tujuan

- **Severity:** **P2** *(Fungsional/UX tidak memblokir pembuatan tujuan dan masih bisa dikoreksi manual di form, tetapi menurunkan akurasi keterkaitan tujuan-jalur serta memicu ajakan `"Masih eksplorasi, itu wajar. Kenali jalur"` di Arah Saya).*
- **Reproduksi Nyata Teramati:**
  1. Buka `/discover` → pilih `Kuliner` → pilih tab jalur `Bekerja` → klik `Jadikan tujuan` (`/discover-rencana?pilihan=kuliner-bekerja-dapur`).
  2. Pemeriksaan DOM `[role="radio"]` di `FormTujuanV2` sebelum sentuhan apa pun:
     - `"Belum terkait jalur"`: **`aria-checked="true"`**
     - `"Melanjutkan Pendidikan"`, `"Bekerja"`, `"Wirausaha"`: **`aria-checked="false"`**
  3. Di atas form, banner konteks sudah menampilkan `"Disarankan di jalur Bekerja..."`, tetapi radio tetap memilih `"Belum terkait jalur"` (pengguna masih bisa melihat dan mengklik `"Bekerja"` secara manual).
  4. Klik `Simpan` tanpa menyentuh radio → payload `POST /tujuan` yang dikirim adalah `{"judul": "Bekerja di dapur", "uraian": null, "target_pada": null, "jalur_minat_id": null}`, sehingga DB menyimpan `jalur_minat_id = NULL` (terulang pada akun `uji_05d_ui_444893` di 05D dan `uji_05d1_1797553950` di 05D.1).
- **Akar Masalah:**
  - Di [BidangV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/BidangV2.tsx#L414-L476), `TujuanDariPilihan` sudah mencari `const namaJalur = daftarJalur.find((j) => j.id === jalur.id)` (baris 414), tetapi saat merender `<FormTujuanV2>` (baris 471–476) ia **hanya meneruskan** `daftarJalur`, `judulAwal={pilihan.judulTujuan}`, `onSelesai`, dan `onBatal` — **prop `jalurAwal` tidak diteruskan** (berbeda dari `JalurSayaV2.tsx:328` yang meneruskan `jalurAwal={modalTujuan.jalurAwal}`).
  - Sementara itu, `FormTujuanV2` ([JalurSayaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/JalurSayaV2.tsx#L1049-L1074)) menginisialisasi `jalurId` dari `awal ? ... : (jalurAwal ?? null)`, sehingga jatuh ke `null`.
- **Kontrak API & Aturan Jalur Opsional:**
  - [tujuan.skema.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/tujuan/tujuan.skema.js#L23) mendefinisikan `jalur_minat_id: idJalur.nullable().optional()`, dan `FormTujuanV2` ([JalurSayaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/JalurSayaV2.tsx#L1151-L1159)) memang menyediakan pilihan `"Belum terkait jalur"` untuk tujuan yang ditulis mandiri di luar konteks jalur tertentu. **Jalur tidak boleh dijadikan wajib di semua form.**
- **Usulan Perbaikan Minimal (Frontend-only):**
  - Pada [BidangV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/BidangV2.tsx#L471-L476), tambahkan **`jalurAwal={namaJalur?.id}`** ke `<FormTujuanV2 />`. Dengan ini: (a) bila jalur resmi disetujui (`namaJalur` ada), `"Bekerja"` otomatis tercentang tetapi tetap terlihat dan bisa diganti/dihapus ke `"Belum terkait jalur"` oleh siswa; (b) bila jalur suatu saat berstatus `draf` (`namaJalur` tidak ada), `jalurAwal` aman bernilai `undefined` (`null`); (c) tujuan mandiri di Jalur Saya tetap bisa memakai `"Belum terkait jalur"`.
  - **Perlu perubahan backend atau schema?** **Tidak.**

---

### 4.2 `REAL05-02` — Jejak Waktu Tidak Menampilkan Penyelesaian Langkah

- **Severity / Klasifikasi:** **Gap Kebutuhan Produk / Kontrak API (`Perlu Keputusan PO`), bukan bug regresi UI.**
- **Bukti Alur Nyata:**
  1. Penyelesaian langkah mengirim `PUT /api/v1/butir-pribadi/30a43694-5f3e-4461-a0ef-b3b60f2a9672/selesai` → `200 OK`, kolom `selesai_pada` pada tabel `butir_pribadi` terisi `"2026-12-18T00:33:02.000Z"`.
  2. `GET /api/v1/kemajuan` tetap mengembalikan `[]` karena tabel `kemajuan` memang hanya menyimpan centang *daftar periksa resmi* (`butir_daftar_periksa`), bukan langkah pribadi (`butir_pribadi`).
  3. `GET /api/v1/tujuan/perjalanan` mengembalikan **1 entri saja**: `[{ "jenis": "tujuan_dibuat", "pada": "2026-12-18T00:32:56.000Z", "jalur_minat_id": null, "judul": "Bekerja di dapur" }]`.
- **Akar Masalah (Kontrak Saat Ini):**
  - Endpoint `GET /tujuan/perjalanan` ([tujuan.rute.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/tujuan/tujuan.rute.js#L7) & [tujuan.layanan.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/tujuan/tujuan.layanan.js#L183-L208)) secara eksplisit didefinisikan sebagai *"babak jalur dan versi tujuan, menurut waktu"*: hanya membaca tabel `pilihan_jalur` (`jalur_dipilih`, `jalur_<status>`) dan `tujuan` (`tujuan_dibuat`, `tujuan_diperbarui`, `tujuan_tercapai`, `tujuan_ditinggalkan`).
  - `butir-pribadi.layanan.js` ([butir-pribadi.layanan.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/modul/butir-pribadi/butir-pribadi.layanan.js#L186-L192)) tidak menulis ke log peristiwa maupun memicu entri perjalanan.
  - Di frontend, `teksPeristiwa` ([jalurTujuan.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/jalurTujuan.ts#L130-L154)) hanya memiliki `case` untuk 4 peristiwa jalur + 4 peristiwa tujuan; `susunJejakWaktu` ([jejakWaktuV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/jejakWaktuV2.ts#L371-L424)) hanya menyusun jadwal tenggat/target.
  - Jadi peristiwa penyelesaian langkah **memang tidak pernah dibuat atau masuk dalam kontrak API `/tujuan/perjalanan` maupun parser Jejak Waktu**.
- **Usulan Perbaikan Minimal (Menunggu Arahan PO):**
  - **Opsi A (Jika PO menghendaki langkah selesai muncul di `Perkembangan terbaru`):** Tambahkan sumber `butir_pribadi` dengan `selesai_pada IS NOT NULL` (dan opsional `kemajuan` ber-`selesai_pada IS NOT NULL`) ke `perjalanan()` di `tujuan.layanan.js` sebagai jenis peristiwa baru mis. `'langkah_selesai'` (`pada: keIso(b.selesai_pada)`), serta tambahkan branch pada `teksPeristiwa` (`lib/jalurTujuan.ts`) dan `perjalananSah` (`lib/responsSah.ts`). Catatan desain: bila siswa membatalkan centang (`selesai_pada = null`), entri ini menghilang kecuali disimpan sebagai log peristiwa terpisah.
  - **Opsi B (Jika desain memang hanya jalur & tujuan):** Tidak perlu ubah backend; pertimbangkan memperjelas label seksi `"Perkembangan terbaru"` menjadi lebih spesifik (mis. catatan jalur & tujuan) bila penguji salah mengira mencakup langkah harian.
  - **Perlu perubahan backend / schema?** **Kontrak API backend: Ya jika memilih Opsi A**; **Schema DB: Tidak** bila cukup membaca `butir_pribadi.selesai_pada` (butuh tabel/log peristiwa hanya jika riwayat uncheck ingin dipertahankan permanen).

---

### 4.3 `REAL05-03` — Perbedaan Tanggal 17 vs 18 Desember (UTC vs `Asia/Jakarta`)

- **Severity:** **P2** (Bila terjadi di `Jejak Waktu` / `Riwayat Perjalanan Jalur Saya` untuk aktivitas antara pukul **`00:00`–`06:59 WIB`**, seluruh aktivitas tersebut bergeser mundur 1 hari ke tanggal kemarin).
- **Bukti Empiris & Perbandingan Lintas Lapisan:**
  - **Database & Backend:** Pool MySQL memakai `timezone: 'Z'` ([koneksi.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/koneksi.js#L21)) dan `sekarangUntukDb()` / `keIso()` ([waktu.js](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/db/waktu.js#L7-L24)) memproduksi timestamp UTC ISO-8601. Pada DB `lanjut_dev` hasil `05D`:
    - Akun `uji_05d_j_de2817` (`05D`) tercatat `dibuat_pada = "2026-12-17T17:21:28.000Z"` (**18 Des 2026 pukul 00:21:28 `Asia/Jakarta`**).
    - Akun `uji_05d1_1797553950` (`05D.1`, dijalankan pagi) tercatat `dibuat_pada = "2026-12-18T00:32:56.000Z"` (**18 Des 2026 pukul 07:32:56 `Asia/Jakarta`**), sehingga tampil `"18 Desember 2026"`.
  - **Browser:** `Intl.DateTimeFormat().resolvedOptions().timeZone` = `"Asia/Jakarta"`.
  - **Akar Masalah Formatter Frontend:**
    - `hooks/useJejakWaktuV2.ts:166` memanggil `formatTanggal(p.pada.slice(0, 10))`.
    - Selain itu, `formatTanggal(iso)` di [linimasa.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/linimasa.ts#L89-L123) sendiri memanggil `uraiTanggal(iso)` yang melakukan `iso.slice(0, 10)` → `Date.UTC(tahun, bulan - 1, tanggal)` → `Intl.DateTimeFormat('id-ID', { ..., timeZone: 'UTC' })` (juga dipanggil tanpa `.slice` pada `p.pada` di [JalurSayaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/JalurSayaV2.tsx#L1037) dan [JalurTujuanScreens.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/JalurTujuanScreens.tsx#L239)).
    - `formatTanggal` dirancang untuk **tanggal kalender murni (`YYYY-MM-DD`)** seperti `target_pada` / `tanggal_mulai` / `diperiksa_pada`, bukan timestamp instan (`p.pada` / `dibuat_pada` bertanda `Z`).
  - **Uji Batas Tengah Malam `Asia/Jakarta` Langsung terhadap `lib/linimasa.ts`:**

| Input Timestamp / Tanggal | Waktu `Asia/Jakarta` (WIB) | Output `formatTanggal()` Saat Ini | Output `useJejakWaktuV2` Saat Ini | Tanggal Seharusnya (WIB) |
| --- | --- | --- | --- | --- |
| `2026-12-17T16:59:59.000Z` | 17 Des 2026 `23:59:59` WIB | `17 Desember 2026` | `17 Desember 2026` | `17 Desember 2026` |
| **`2026-12-17T17:00:00.000Z`** | **18 Des 2026 `00:00:00` WIB** | **`17 Desember 2026`** *(salah)* | **`17 Desember 2026`** *(salah)* | **`18 Desember 2026`** |
| **`2026-12-17T17:21:28.000Z`** *(data nyata 05D)* | **18 Des 2026 `00:21:28` WIB** | **`17 Desember 2026`** *(salah)* | **`17 Desember 2026`** *(salah)* | **`18 Desember 2026`** |
| `2026-12-18T00:32:56.000Z` *(data nyata 05D.1)* | 18 Des 2026 `07:32:56` WIB | `18 Desember 2026` | `18 Desember 2026` | `18 Desember 2026` |
| `2026-12-31` *(date-only `target_pada`)* | Tanggal kalender | `31 Desember 2026` | `31 Desember 2026` | `31 Desember 2026` |

- **Usulan Perbaikan Minimal:**
  - **Jangan ubah perilaku `formatTanggal("YYYY-MM-DD")`** untuk kolom tanggal murni (`target_pada`, `tanggal_mulai`, `diperiksa_pada`), karena kolom `DATE` tidak boleh digeser oleh offset zona waktu.
  - Tambahkan fungsi terpisah khusus **timestamp instan** di `lib/linimasa.ts` (mis. `formatTanggalInstanWib(iso)` menggunakan `hariIniWib(Date.parse(iso))` atau `timeZone: 'Asia/Jakarta'` / `formatWaktuSesi`-style), lalu ganti pemanggilan pada `p.pada` di [useJejakWaktuV2.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/hooks/useJejakWaktuV2.ts#L166), [JalurSayaV2.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/v2/JalurSayaV2.tsx#L1037), dan [JalurTujuanScreens.tsx](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/components/screens/JalurTujuanScreens.tsx#L239) (serta audit `PortofolioScreens.tsx:79` bila memakai `b.dibuat_pada`).
  - **Perlu perubahan backend atau schema?** **Tidak.** Penyimpanan UTC di backend dan serialisasi `keIso()` sudah benar.

---

## 5. Konfirmasi Konten Draf & Konfigurasi Rilis (`pilot` vs `development` v2)

| Aspek | Mode Development `--jelajah` (05D / 05D.1) | Profil `pilot` ([eas.json](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/eas.json#L33-L43)) & `production` |
| --- | --- | --- |
| **Feature Flag Aktif** | `ALUR_MASUK_V2`, `NAVIGASI_V2`, `MODE_GELAP`, `JALUR_TUJUAN`, `DISCOVER` aktif sementara per proses (`scripts/web-dev.js`) | `pilot`: hanya `EXPO_PUBLIC_PORTOFOLIO="1"` & `EXPO_PUBLIC_KELOLA_DATA_AKUN="1"`. `NAVIGASI_V2`, `DISCOVER`, `ALUR_MASUK_V2`, `MODE_GELAP` mati (`.env` root hanya menyalakan `EXPO_PUBLIC_JALUR_TUJUAN=1`, **bukan** `DISCOVER`) |
| **Kartu DB `kartu_discover` (6 baris)** | Seluruhnya `status_teks = 'draf'`; `GET /discover/kartu` → `[]` (tersembunyi) | Tetap tersembunyi oleh server |
| **Konten Statis `Kuliner` ([kuliner.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/konten/kuliner.ts#L1-L48) + [reviewKuliner.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/lib/konten/reviewKuliner.ts#L1-L27))** | `REVIEW_KULINER.status = 'siap_tampil'` (verifikasi kutipan sumber otomatis; teks masih **draf belum disetujui rilis**), tampil di `/discover` & `/discover-bidang?bidang=kuliner` bersama label eksplisit `"Konten draf untuk uji internal"` | **Tidak dapat terlihat.** `app/(app)/discover.tsx`, `discover-bidang.tsx`, dan `discover-rencana.tsx` mengarahkan keluar (`Redirect href="/linimasa"`) bila `!discoverAktif(...)` atau `!navigasiV2Aktif(...)`; dan `metro.config.js` mengecualikan rute tersebut saat flag build mati ([app.config.ts](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/app.config.ts#L149-L161)) |

**Kesimpulan:** Konten draf `Kuliner` aman dan tidak terbocor ke profil `pilot` atau `production` selama `EXPO_PUBLIC_DISCOVER` tidak dinyalakan saat build.

---

## 6. Risiko Tersisa & Keputusan Product Owner yang Dibutuhkan

1. **Keputusan PO diperlukan:**
   - **`REAL05-02` (Jejak Waktu):** Pastikan apakah penyelesaian langkah (`PUT /butir-pribadi/:id/selesai` dan/atau centang checklist `kemajuan`) diharapkan muncul di *"Perkembangan terbaru"* pada Jejak Waktu (perlu perubahan kontrak backend `/tujuan/perjalanan` atau endpoint terpisah) atau memang sengaja hanya menampilkan riwayat jalur dan tujuan.
   - **Kesiapan Expo Go & Google OAuth (dari 05D):** Keputusan jaringan aman (hotspot pribadi atau USB `adb reverse`) untuk perangkat fisik, penyediaan kredensial OAuth dev + `google-kembali.html`, konfirmasi 2 akun lama non-berpola (`a***p`, `l***p`) di DB dev, serta peninjauan/rotasi kunci `OPENROUTER_API_KEY` yang tersimpan di `server/.env`.
2. **Yang tetap `NOT VERIFIED`:** Google OAuth, OTP/SMTP email, fitur AI OpenRouter, perangkat fisik / Expo Go, serta jalur `v1 / pilot` (`NAVIGASI_V2=0`) terhadap backend nyata.
