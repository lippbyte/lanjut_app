# Tahap A — Information Architecture (`01-information-architecture.md`)

> **Prinsip (§5.1):** Struktur informasi harus merepresentasikan cara siswa SMA/SMK memahami tugas dan kebutuhannya di LANJUT, bukan cerminan folder route atau struktur backend.  
> **Batasan PO (§2.1, §2.4):** Tiga jalur masa depan (*Bekerja*, *Melanjutkan*, *Wirausaha*) setara; `prodi_impian` bersifat opsional; fitur ber-saklar mati tetap tersembunyi.

---

## 1. Evaluasi Pengelompokan Fitur Aktif Saat Ini

Analisis fungsi nyata, data yang dikelola, serta frekuensi penggunaan setiap halaman aktif:

| Halaman / Route | Fungsi Inti untuk Siswa | Sumber Data Utama | Frekuensi Pakai | Hubungan dengan Halaman Lain | Penempatan Tepat |
|---|---|---|---|---|---|
| **Arah Saya** (`/arah-saya`) | Ringkasan awal: *"Saat ini aku mengarah ke mana dan apa 1 langkah terdekatku?"* | Gabungan `jalur-minat/saya`, `butir-pribadi`, `kemajuan`, `event-sekolah`, `linimasa` | Setiap sesi (Titik Masuk) | Pintu ringkas ke **Langkah Saya**, **Jalur Saya**, dan **Jejak Waktu** | **Navigasi Utama — Tab/Menu #1 (Beranda)** |
| **Langkah Saya** (`/langkah-saya`) | Ruang kerja aksi: mencentang daftar persiapan, menambah langkah pribadi (`riset prodi`), mengelola jadwal sekolah SMP | `kemajuan`, `checklist`, `butir-pribadi`, `event-sekolah` | Paling sering (harian/mingguan) | Setiap perubahan langsung memperbarui `Langkah berikutnya` di **Arah Saya** | **Navigasi Utama — Tab/Menu #2** (sejajar utama, bukan anak dari `Jejak Waktu`!) |
| **Jejak Waktu** (`/jejak-waktu`) | Kalender resmi ke depan: tenggat & jadwal terverifikasi (`Segera`, `Berikutnya`, `Sudah lewat`) + sumber resmi | `tahapan_linimasa`, `event-sekolah`, `status_jadwal_berikutnya` | Berkala (cek tenggat / verifikasi) | Memberi konteks tanggal bagi aksi di **Langkah Saya** | **Navigasi Utama — Tab/Menu #3** |
| **Jalur Saya** (`/jalur-tujuan`) | Ruang refleksi & tujuan jangka panjang: mempertimbangkan jalur minat (bisa >1), melihat `prodi_impian` opsional, menulis/memperbarui tujuan berversi + riwayat `Perjalananmu` | `jalur-minat`, `jalur-minat/saya`, `tujuan` (+ versi), `auth/saya` | Berkala (awal & saat arah/target berubah) | Memengaruhi chip `Arahku` di **Arah Saya**; kartu `prodi_impian` menaut langsung ke **Akun & Privasi** (`/akun`); punya child `/jalur-tujuan-tulis` | **Navigasi Utama — Tab/Menu #4** |
| **Akun & Privasi** (`/akun`) | Identitas & kontrol pribadi: ubah profil (`nama`, `kelas`, `jenis_sekolah`, `prodi_impian` opsional, `gaya_belajar`), status izin ortu (read-only), tema Terang/Gelap, unduh salinan data, tautan kebijakan, keluar | `auth/saya`, `preferensi tema lokal`, `pengguna/saya/ekspor` | Sekunder / Pengaturan | Parent bagi **Hapus Akun** (`/hapus-akun`), **Kebijakan Privasi** (`/kebijakan-privasi`), dan **Terima Kebijakan** (`/terima-kebijakan`); diakses dari `prodi_impian` di `Jalur Saya` & header/sidebar | **Navigasi Sekunder / Area Pendukung** (bukan alur belajar harian) |

### Halaman Pendukung / Kontekstual (Tidak Masuk Navigasi Utama)
- `/jalur-tujuan-tulis`: Layar formulir tujuan (child route dari **Jalur Saya**, biasanya dibuka via modal di Web/app).
- `/hapus-akun`: Alur destruktif sensitif (child dari **Akun & Privasi**).
- `/terima-kebijakan` & `/kebijakan-privasi`: Persetujuan & bacaan hukum (child dari **Akun & Privasi**, `/daftar`, atau prompt kebijakan).
- `/masuk`, `/daftar`, `/+not-found`: Rute luar sesi / pemulihan alamat salah.
- **Rute Terlarang / Dinonaktifkan (`DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `/linimasa`, `/daftar-periksa`):** Wajib tetap tidak tampil di seluruh navigasi utama maupun sekunder v2.

---

## 2. Pengujian Prinsip Keputusan Tiap Item Navigasi (§5.4)

1. **`Langkah Saya`:** Sering digunakan (aksi harian/mingguan siswa), menjadi tujuan utama siswa sesudah login, dan tidak secara konseptual tunduk di bawah `Jejak Waktu`. → **Wajib berstatus Navigasi Utama di semua perangkat (Mobile, Tablet, Desktop).**
2. **`Jalur Saya`:** Tujuan inti untuk menyamakan jalur *Melanjutkan / Bekerja / Wirausaha* dan mencatat tujuan hidup siswa. Sebelumnya absen dari TabBar Mobile dan `TAB_INDUK_V2`, membuat siswa mengira fitur ini hanya pelengkap kecil. → **Ditempatkan sejajar di Navigasi Utama (`Arah Saya` · `Langkah Saya` · `Jejak Waktu` · `Jalur Saya`), dengan catatan fitur nonaktif tetap tunduk saklar.**
3. **`Akun & Privasi`:** Berisi pengaturan akun, profil, tema, ekspor data, privasi, dan hapus akun. Pengguna memang harus mudah menjangkaunya dari mana saja, tetapi tidak memiliki hubungan konseptual dengan keempat alur perencanaan masa depan. → **Tepat sebagai Navigasi Sekunder / Area Pendukung** (bagian bawah garis pemisah di Desktop/Tablet Sidebar; tombol berlabel jelas **`Akun`** di pojok kanan atas bilah header Mobile, sejajar dengan pola industri lintas platform & memberi ruang 4 tab utama yang lega di bawah!).
4. **`Kebijakan Privasi`, `Terima Kebijakan`, `Hapus Akun`, `Tulis Tujuan`:** Hanya relevan dalam konteks spesifik → **Rute anak (child route)** dengan bilah `< Kembali` dan parent mapping yang jelas.

---

## 3. Peta Informasi Produk LANJUT (Task 049)

```mermaid
flowchart TD
    Auth["Luar Sesi (/masuk, /daftar, /kebijakan-privasi)"] -->|Masuk & Lulus Gerbang| Shell["AppShell v2 LANJUT"]

    Shell --> NavUtama["Area Utama — 4 Pilar Perjalanan Siswa"]
    Shell --> NavDukung["Area Pendukung — Kontrol Akun & Privasi"]

    NavUtama --> AS["Arah Saya (/arah-saya)\nBeranda & Langkah Terdekat"]
    NavUtama --> LS["Langkah Saya (/langkah-saya)\nChecklist & Langkah Pribadi"]
    NavUtama --> JW["Jejak Waktu (/jejak-waktu)\nJadwal Resmi & Tenggat"]
    NavUtama --> JS["Jalur Saya (/jalur-tujuan)\nJalur Minat & Tujuan Tertulis"]

    JS -->|Modal / Child Route| JTS["Tulis & Ubah Tujuan (/jalur-tujuan-tulis)"]
    AS -->|1 Langkah Terdekat| LS
    AS -->|Jadwal Terdekat| JW
    AS -->|Chip Arahku / Kartu| JS
    JW -->|Konteks Langkah| LS

    NavDukung --> AP["Akun & Privasi (/akun)\nProfil, Tema, Unduh Data, Keluar"]
    JS -->|Ubah Prodi Impian Opsional| AP
    AP -->|Child| HA["Hapus Akun (/hapus-akun)"]
    AP -->|Child| TK["Terima Kebijakan (/terima-kebijakan)"]
    AP -->|Tautan Baca| KP["Kebijakan Privasi (/kebijakan-privasi)"]
```

---

## 4. Ringkasan Hierarki Baru

1. **Tingkat Utama (4 Pilar):** `Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya` — urutan konsisten pada Desktop Sidebar, Tablet Rail, dan Mobile Bottom Nav (`Jelajah` ditambahkan hanya jika `EXPO_PUBLIC_DISCOVER=1` di masa depan).
2. **Tingkat Pendukung (1 Area Terpisah dari Workflow):** `Akun & Privasi` (`/akun`) — selalu dapat diakses dalam 1 ketukan dari mana saja melalui area pendukung Sidebar (Desktop/Tablet) dan tombol berlabel `"Akun"` pada AppBar kanan atas Mobile.
3. **Tingkat Sekunder (Kontekstual):** `/jalur-tujuan-tulis` (induk: `Jalur Saya`), `/hapus-akun`, `/terima-kebijakan`, `/kebijakan-privasi` (induk: `Akun & Privasi`).
4. **Dihindarkan dari UI Navigasi v2:** 17 rute `ALAT_BELAJAR=0`, `/discover*`, `/portofolio*`, serta rute v1 lawas `/linimasa` dan `/daftar-periksa` yang dialihkan bersih ke `/arah-saya` dan `/langkah-saya` bila `NAVIGASI_V2=1`.
