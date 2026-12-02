# Arsitektur Informasi & Hubungan Antarlayar (`03-information-architecture.md`) — Task 050

> **Tahap:** Tahap 2 — Penyelarasan Arsitektur Informasi.  
> **Dasar Navigasi (`LANJUT_049`):** Mempertahankan penuh arsitektur 4 Pilar Utama (`Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`) + utilitas pendukung 1-ketuk `Akun & Privasi` (`/akun`), tanpa menambah tab baru maupun menyalakan fitur nonaktif (`DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`).

---

## 1. Struktur & Peran Setiap Layar dalam 4 Pilar

| Pilar / Area | Rute | Peran Produk yang Diperkuat Task 050 | Sumber Data Utama |
|---|---|---|---|
| **Onboarding** | `/daftar`, overlay `GerbangArahV2` | Mengumpulkan identitas minimum tanpa bias PTN + memperkenalkan 3 jalur setara (`Bekerja`, `Melanjutkan Pendidikan`, `Wirausaha`) & status `Belum tahu`. | `POST /auth/daftar`, `GET /jalur-minat`, `POST /jalur-minat/saya` |
| **1. Arah Saya** *(Beranda)* | `/arah-saya` | Ringkasan kondisi diri saat ini (*Belum menentukan* / *Sedang mengeksplorasi* / *Punya tujuan*) + 1 `Langkah berikutnya` yang selaras dengan jalur/tujuan aktif + 2–4 pintu pilar. | `GET /jalur-minat`, `/jalur-minat/saya`, `/tujuan`, `/butir-pribadi`, kondisional `/kemajuan` & `/konten/linimasa` |
| **2. Langkah Saya** | `/langkah-saya` | Ruang tindakan konkret siswa lintas jalur: daftar langkah pribadi terkait tujuan/jalur (aktif, selesai, ditunda), tambah langkah kustom/saran terkurasi per jalur, serta sub-alur opsional Seleksi PTN & Event Sekolah SMP. | `GET/POST/PATCH/DELETE /butir-pribadi`, `GET /tujuan`, `GET /jalur-minat`, `GET /jalur-minat/saya`, kondisional `/konten/checklist` & `/kemajuan` |
| **3. Jejak Waktu** | `/jejak-waktu` | Tampilan tenang jadwal & target waktu (`Segera <= 30 hari`, `Berikutnya`, `Sudah lewat` terlipat): menggabungkan target waktu pribadi tujuan (`Tujuan.target_pada`), jadwal resmi `tahapan_linimasa` (jika relevan), jadwal sekolah SMP (`event_sekolah`), dan ringkasan perkembangan terkini. | `GET /tujuan`, `GET /tujuan/perjalanan`, `GET /konten/linimasa` (jika kelas 12), `GET /pengguna/event` (jika SMP) |
| **4. Jalur Saya** | `/jalur-tujuan`, `/jalur-tujuan-tulis` | Pusat pengelolaan masa depan siswa: memilih/menjeda 1–3 jalur, membuka modal panduan eksplorasi masing-masing jalur, mengelola banyak tujuan (buat, fokuskan, ubah ke versi baru, selesaikan, hentikan/lanjutkan kembali), melihat langkah terkait tujuan, serta lipatan `Perjalananmu`. | `GET /jalur-minat`, `/jalur-minat/saya`, `GET/POST /tujuan`, `/tujuan/:id/versi`, `/tujuan/:id/status`, `/tujuan/:id/prioritas`, `/tujuan/:id/riwayat`, `/tujuan/perjalanan`, `/butir-pribadi` |
| **Pendukung: Akun & Privasi** | `/akun`, `/hapus-akun`, `/kebijakan-privasi`, `/terima-kebijakan` | Utilitas profil (`kelas`, `jenis_sekolah`, `prodi_impian` opsional, `gaya_belajar` opsional), tema Terang/Gelap, unduh data, keluar, kebijakan, dan hapus akun. Tetap terpisah dari navigasi 4 pilar utama (`LANJUT_049`). | `/pengguna/saya`, `/persetujuan/saya`, `PATCH /pengguna/saya`, `/pengguna/saya/ekspor` |

---

## 2. Aliran Konteks & Parameter Antarlayar

1. **Dari `Jalur Saya` → `Langkah Saya`:**
   - Menekan aksi `"Kelola langkah"` pada sebuah kartu tujuan di `Jalur Saya` menavigasi ke `/langkah-saya?tujuan=<tujuanId>` (atau `jalur=<jalurId>` jika membuka langkah dari kartu eksplorasi jalur), sehingga `LangkahSayaV2` langsung memfokuskan daftar ke konteks yang tepat tanpa menyembunyikan tombol ganti filter `"Semua"`.
2. **Dari `Jalur Saya` (Panduan Jalur) → `Langkah Saya` / `Tulis Tujuan`:**
   - Dari modal panduan jalur (`Bekerja`, `Melanjutkan Pendidikan`, atau `Wirausaha`), siswa bisa langsung: (a) mengambil salah satu saran langkah (`POST /butir-pribadi`), atau (b) mengetuk `"Tulis tujuan di jalur ini"` yang membuka modal `Tulis Tujuan` dengan pilihan jalur terisi otomatis.
3. **Dari `Arah Saya` → `Jalur Saya` / `Langkah Saya`:**
   - Menekan chip `Arahku` atau `"Jelajahi tiga jalur"` mengarah ke `/jalur-tujuan`.
   - Menekan kartu `Langkah berikutnya` mengarah ke `/langkah-saya` (dengan query `?tujuan=<id>` bila langkah terkait tujuan tertentu).
4. **Dari `Jejak Waktu` → `Langkah Saya` / `Jalur Saya`:**
   - Setiap butir waktu jenis **`Target tujuan`** memiliki tautan cepat membuka langkah di `/langkah-saya` atau tujuan terkait di `/jalur-tujuan`.

---

## 3. Batasan Kompleksitas & Pengendalian Kepadatan UI

- Menjaga prinsip `LANJUT_031`–`033`: teks antarmuka tetap setiap layar diusahakan **`<= 40` kata** (khusus `Alur Masuk v2 <= 60` kata), bebas metrik kompetitif/gamifikasi (`skor`, `streak`, `leaderboard`), dan memanfaatkan pengungkapan bertahap (*progressive disclosure*: modal panduan jalur, lipatan `Tujuan selesai & dihentikan`, lipatan `Langkah ditunda`, lipatan `Perjalananmu`, dan lipatan opsional `Persiapan seleksi PTN`).
- **Kesesuaian Tes Isolasi & Kata Kunci:**
  - `hooks/useArahSaya.ts`, `hooks/useLangkahSayaV2.ts`, dan `hooks/useJalurSayaV2.ts` terus tidak mengimpor `hooks/useJalurTujuan.ts` v1 agar uji isolasi `server/tests/jalur-tujuan-app.test.js` dan kontrak v1 `useJalurTujuan` tetap lulus utuh.
  - Berkas baru/ubah di app tetap mematuhi `apk-v2-app.test.js` (tidak membocorkan label v2 `"Jalur Saya"` secara bebas ke komponen v1) dan `audit-siap-tester.js` (0 istilah v1 seperti `"Data Akun"`, `"Daftar Periksa"`, `"Sedang dikejar"`, `"Portofolio"`, `"Discover"`, `"Linimasa"` pada teks v2).
