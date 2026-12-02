# Tahap C — Core User Journey Evaluation (`03-core-user-journey.md`)

> **Penegasan Metodologi (§7.3):** Evaluasi perjalanan ini dilakukan melalui **simulasi empat persona sintetis** dan uji jalur end-to-end terukur — bukan uji kegunaan langsung bersama siswa sungguhan. Pembaruan menyeluruh atas konten/kurikulum tiga jalur dan onboarding baru tetap menjadi cakupan Task 050.

---

## 1. Evaluasi 4 Persona Sintetis Terhadap Navigasi & Perjalanan Inti

### Persona A — Siswa Belum Memiliki Tujuan (SMA Kelas 12, `prodi: belum`)
- **Kondisi Sebelum 049:** Setelah login tiba di `Arah Saya`, melihat chip `Pilih arahmu` (membuka `GerbangArahV2` yang kosong karena `jalur_minat` masih `draf`). Saat mengetuk kartu `Langkah Saya` di Mobile, ia mendarat di checklist seleksi PTN sambil melihat ikon kalender `Jejak Waktu` menyala di bawah; jika ia mengetuk `Profil Saya` untuk melihat datanya, ia justru dibawa ke `Akun & Privasi`.
- **Dampak Perbaikan Navigasi 049:**
  - Keempat area (`Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`) langsung terlihat seimbang di navigasi utama semua perangkat, sementara tombol `Akun` berdiri jelas di header atas Mobile.
  - Tidak dipaksa memilih prodi (status dari Task 048 dipertahankan).
  - Pada kondisi kosong/belum memilih seleksi atau kelas 10–11 (`LangkahSayaV2`), empty state menjelaskan *mengapa* daftar otomatis belum muncul dan memberi jalur aksi nyata (`Tambah prodi yang ingin dipelajari` atau `Lihat tujuan di Jalur Saya`).

### Persona B — Siswa Memiliki Tujuan Kuliah (SMA Kelas 12, `prodi: Informatika`)
- **Kondisi Sebelum 049:** Bisa membuka `Jalur Saya`, menulis tujuan, dan mencentang `Langkah Saya`, namun `Jalur Saya` tidak memiliki entri di Mobile TabBar (saat dibuka menyorot `Arah Saya`), judul `<h1>` hilang di Desktop `/langkah-saya` & `/jalur-tujuan`, kartu `prodi_impian` (`Prodi impian · Akun & Privasi`) tidak bisa diklik langsung ke `/akun`, dan menutup modal `DialogV2` berisiko meninggalkan bayangan overlay fade di Web.
- **Dampak Perbaikan Navigasi 049:**
  - `Jalur Saya` dan `Langkah Saya` langsung memiliki tab mandiri + `<h1>` jelas di Desktop & Mobile.
  - Kartu `prodi_impian` di `Jalur Saya` dapat langsung diketuk (`Kelola di Akun & Privasi`) menuju `/akun` untuk mengubah `prodi_impian`, `kelas`, atau `gaya_belajar` lewat `DialogUbahProfilV2` (hasil 048) tanpa harus mencari menu secara manual.
  - Overlay `DialogV2` bersih saat ditutup tanpa bayangan hantu di Web (`animationType="none"` di Web + kembalinya fokus ke tombol pemicu).

### Persona C — Siswa SMK Ingin Bekerja (`SMK Kelas 12`, `prodi: belum`)
- **Kondisi Sebelum 049:** Ketika membuka `Langkah Saya` atau `Jejak Waktu`, bahasa ajakan terasa mendorong riset prodi / SNPMB tanpa memberi konteks mengapa daftarnya seperti itu atau jalur alternatif (`Jalur Saya`). Istilah *"Tunggu jadwal SNPMB 2027"* pada `Jejak Waktu` mengasumsikan seluruh siswa Kelas 12 ikut seleksi PTN.
- **Batas Scope Task 049 vs Task 050:** Task 049 tidak mengubah skema backend `butir_pribadi` / data `checklist.json` / aktivasi `jalur_minat` `draf` (itu cakupan Task 050). **Yang diperbaiki Task 049:**
  - Bahasa `Langkah Saya` dan `Jejak Waktu` dibuat lebih jujur dan netral terhadap siswa non-kuliah (menjelaskan bahwa jadwal & daftar otomatis saat ini baru mencakup jalur seleksi PTN/sekolah, sambil memberi tautan langsung ke **`Jalur Saya`** untuk mencatat tujuan kerja/wirausaha pribadinya).
  - Tidak ada pemaksaan memilih prodi di profil maupun saat bernavigasi.

### Persona D — Siswa Mempertimbangkan Beberapa Jalur (SMA Kelas 11)
- **Kondisi Sebelum 049:** Membuka `Langkah Saya` (kelas 11) menemui kotak kosong minimal tanpa konteks (`Belum ada langkah tersimpan / Simpan langkah saat kamu siap`); saat `ALAT_BELAJAR=0`, siswa kelas 10–11 atau SMP bahkan mendapat tombol CTA kosong (`null`) selain riset prodi. Membuka `Jejak Waktu` di kelas 11 kosong dan tidak terhubung ke tujuan mereka di `Jalur Saya`.
- **Dampak Perbaikan Navigasi 049:**
  - Posisi `Jalur Saya` kini sejajar di navigasi utama semua perangkat, mempermudah perpindahan konteks antara **membandingkan/menulis tujuan (`Jalur Saya`)**, **melihat langkah aksi (`Langkah Saya`)**, dan **mengecek jadwal (`Jejak Waktu`)** dalam 1 ketukan tanpa kehilangan posisi.
  - Empty state Kelas 10–11 & SMP memberikan penjelasan kondisi yang jelas + CTA fungsional (mis. membuka `Jalur Saya` untuk mencatat tujuan sambil mengeksplorasi pilihan) alih-alih halaman pasif buntu.

---

## 2. Evaluasi Skenario Perjalanan J01–J12 (Sebelum vs Target Sesudah 049)

| ID | Skenario | Titik Masuk | Langkah & Perpindahan | Kebingungan / Dead End / Konteks Hilang **(Sebelum 049)** | Target & Verifikasi **(Sesudah 049)** |
|---|---|---|---|---|---|
| **J01** | **Login → Beranda** | `/masuk` | Isi user+sandi → `Masuk` (1 perpindahan; +1 gerbang bila profil belum lengkap) | Pada layar pendek `360×480` tombol `Masuk` menimpa input sandi `6 px`; istilah `"HP ini"` janggal di laptop/desktop; `<main>` belum ada di `/masuk`. | Form responsif (`0 px` overlap di `360×480`), `<main>` hadir, langsung tiba di `/arah-saya` dengan Tab 1 `Arah Saya` aktif. |
| **J02** | **Beranda → Arah Saya** | `/` atau post-login | Landing di `/arah-saya` (`0` klik ekstra) | 3 elemen `<H1>` sekaligus di DOM tanpa `aria-level` pembeda seksi; chip `Arahku` kosong saat `jalur_minat=draf`. | 1 `<h1>` utama sapaan + 2 `<h2>` (`aria-level="2"`) seksi jelas; kartu pintu sejajar dengan menu utama. |
| **J03** | **Arah Saya → Jejak Waktu** | Beranda `/arah-saya` | 1 ketuk Tab 3 `Jejak Waktu` (Mobile) / Sidebar `Jejak Waktu` (Desktop) | Sebelumnya `Jejak Waktu` menampilkan kartu sekunder ke `Langkah Saya` di atas isi dan penamaan pesan kosong kelas 12 bias SNPMB. | Perpindahan langsung lewat navigasi utama; pesan kosong kelas 12/10–11/SMP jelas dengan CTA `Buka Langkah Saya`. |
| **J04** | **Beranda → Langkah Saya** | `/arah-saya` | 1 ketuk Tab 2 `Langkah Saya` atau kartu pintu `Langkah Saya` | **Kritis:** di Mobile menyorot tab **`Jejak Waktu`** (salah ikon & konteks!), di Desktop hilang **`<h1>`**, dan kelas 10–11/SMP minimal buntu. | Tab **`Langkah Saya`** menyala akurat di Mobile & Desktop, **`<h1>` tampil konsisten**, empty state berpenjelasan & ber-CTA. |
| **J05** | **Langkah Saya → Daftar Periksa (`/daftar-periksa`)** | Direct URL atau bookmark lama v1 | Buka `/daftar-periksa` saat `NAVIGASI_V2=1` | **Bocor:** `/daftar-periksa` merender layar v1 (`DaftarPeriksaScreen`) di dalam `AppShellV2`, memicu istilah *"Daftar Periksa"* & layout lama. *(Catatan: Di v2, daftar periksa terintegrasi penuh di `/langkah-saya`.)* | `/daftar-periksa` otomatis dialihkan mulus ke **`/langkah-saya`** di `AppShellV2` (tanpa menghapus rute v1 saat `NAVIGASI_V2=0`). |
| **J06** | **Beranda → Jalur Tujuan (`Jalur Saya`)** | `/arah-saya` | 1 ketuk Tab 4 `Jalur Saya` atau kartu pintu `Jalur Saya` | Tidak ada di TabBar Mobile & tak masuk `TAB_INDUK_V2` (menyala `Arah Saya`); Desktop tanpa `<h1>`; `prodi_impian` mengarah pasif ke `Akun & Privasi`. | `Jalur Saya` berada di navigasi utama semua ukuran layar, memiliki `<h1>`, dan kartu prodi menaut langsung ke `/akun`. |
| **J07** | **Jalur Tujuan → Akun & Privasi** | `/jalur-tujuan` | 1 klik dari kartu prodi atau tombol Header `Akun` / Sidebar `Akun & Privasi` | Sebelumnya kartu prodi pasif (non-klik); Tab 3 Mobile bernama `Profil Saya`, membingungkan apakah sama dengan `Akun & Privasi`. | Kartu prodi klik-langsung ke `/akun`, Header `Akun` (`aria-label="Akun & Privasi"`) selalu siap di kanan atas Mobile & Sidebar di Desktop; bottom tab workflow tak lagi salah menyala. |
| **J08** | **Profil → Ubah Profil** | `/akun` | 1 klik tombol `Ubah profil` → buka dialog → ubah field opsional → `Simpan perubahan` | Fokus awal/return saat `DialogUbahProfilV2` dibuka/ditutup di Web belum dikelola rapi; dialog nested/aria-label perlu dirapikan. | Dialog memiliki `aria-label` jelas, fokus masuk & kembali ke tombol `Ubah profil` saat ditutup/Esc, perubahan tersimpan & sinkron. |
| **J09** | **Halaman sekunder → Kembali** | `/hapus-akun`, `/terima-kebijakan`, `/jalur-tujuan-tulis`, `/kebijakan-privasi` | Ketuk tombol `< Kembali` di AppBar atau tombol `Batal` | Direct reload di `/hapus-akun` atau `/terima-kebijakan` bila `!canGoBack` sebelumnya fallback ke `/discover-profil` (saat `discover=0` jatuh ke `/arah-saya` atau `/akun` tergantung urutan), dan header Mobile sempat terlihat dobel dengan `<h1>` isi. | `tujuanKembaliV2` memetakan `/hapus-akun` & `/terima-kebijakan` → `/akun` dan `/jalur-tujuan-tulis` → `/jalur-tujuan` secara deterministik bila tanpa riwayat stack. |
| **J10** | **Browser Back / Forward** | Navigasi antar menu via klik Sidebar / Kartu / History | Klik 2–3 halaman lalu tekan `Browser Back` dan `Browser Forward` | Active state sidebar terbarui, namun fokus keyboard bisa tertinggal di sidebar lama & tombol `TabBar` belum sinkron jika resize viewport terjadi bersamaan. | Active state terpusat di Sidebar, TabBar Mobile & tombol Akun selalu akurat sesuai `pathname`, scroll direset & fokus `#konten-utama` terjaga saat route berpindah. |
| **J11** | **Reload halaman dalam route tertentu** | F5 / reload di `/langkah-saya`, `/jalur-tujuan`, `/akun`, `/hapus-akun` | Muat ulang langsung URL rute v2 aktif | Auth hydration sempat melewati cek sesi sebelum kembali ke route sama; perlu memastikan active state, judul `<h1>`, & data query pulih utuh pasca-reload. | Route tetap berada di URL semula pasca-reload (bila token valid), dengan active state & isi layar konsisten. |
| **J12** | **Direct URL ke halaman terproteksi & terlarang** | Buka langsung `/akun`, `/jalur-tujuan`, `/arsip`, `/ngobrol`, `/linimasa`, `/daftar-periksa`, `/discover`, `/tidak-ada` | Akses langsung lewat address bar (baik kondisi keluar maupun sudah masuk) | Kondisi keluar: sudah benar ke `/masuk`. Kondisi masuk: `/arsip` menembak 3 GET API v1 di latar sebelum redirect; `/linimasa` & `/daftar-periksa` terbuka merender v1. | Kondisi keluar: arah ke `/masuk`. Kondisi masuk: `/arsip` dst → redirect ke `/arah-saya` dengan **0 panggilan API v1 terlarang**; `/linimasa` → `/arah-saya`; `/daftar-periksa` → `/langkah-saya`; `/discover` & URL asing → `+not-found` ramah Bahasa Indonesia. |

---

## 3. Hasil Uji Perjalanan Nyata Chrome + Express + MySQL `lanjut_dev`

Simulasi terverifikasi pada 4 akun sintetis langsung via UI `/daftar` → penggunaan fitur inti → UI `/hapus-akun` (`verify_049_chrome.py`):

| Persona Uji (Akun Nyata DB Sementara) | Skenario & Jalur yang Ditempuh | Hasil Terukur |
|---|---|---|
| **Persona A (`SMK Kelas 12`, non-kuliah, `Bekerja`)** | Daftar lewat `/daftar` (usia + persetujuan orang tua + policy modal + SMK + `Belum tahu prodi`) → Skip Link `#konten-utama` → Arah Saya → Langkah Saya (`Space` centang & reload persist) → Jejak Waktu → Jalur Saya (tanpa kartu prodi memaksa, modal target form Esc + Back/Forward) → 5 viewport Terang/Gelap + `360×480` VK → redirect `/linimasa`, `/daftar-periksa`, `/arsip`, `/discover` → Logout scrubbing → Login ephemeral (`Tetap masuk` mati) → Hapus akun UI | **Lulus 100%** (token bersih sesudah Keluar & Hapus Akun; `0` v1 API leak di `/arsip`; `0 px` VK overlap). |
| **Persona B (`SMA Kelas 12`, memilih `Prodi` pertama, `Melanjutkan`)** | Daftar lewat `/daftar` dengan pilihan prodi nyata → `/jalur-tujuan` mengetuk kartu **`Prodi opsional · Ubah di Akun & Privasi`** → tiba di `/akun` → `/langkah-saya` menampilkan **`Tambah langkah riset prodi`** → Hapus akun UI | **Lulus 100%** (kartu prodi sinkron & klik-langsung ke `/akun`). |
| **Persona C (`SMA Kelas 11`, `Wirausaha`)** | Daftar lewat `/daftar` kelas 11 → `/langkah-saya` (`<= 40` kata, tombol riset prodi + fallback penjelasan aktif) → Hapus akun UI | **Lulus 100%**. |
| **Persona D (`SMP Kelas 8`, `ALAT_BELAJAR=0`, `/pengguna/event` 403 server)** | Daftar lewat `/daftar` SMP → `/langkah-saya` menerima 2 HTTP `403` non-fatal dari `/pengguna/event` → tetap menampilkan CTA **`Buka Jalur Saya`** tanpa buntu → klik → mendarat di `/jalur-tujuan` → Hapus akun UI | **Lulus 100%** (nol jalan buntu pada SMP; 0 akun sisa di `lanjut_dev` pascauji). |
