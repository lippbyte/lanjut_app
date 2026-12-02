# Fase 2 — Audit Arsitektur Informasi & Navigasi (`03-information-architecture.md`)

> **Lingkup:** Evaluasi pengelompokan menu, penamaan, pemahaman model mental siswa (`Arah` vs `Jalur` vs `Tujuan` vs `Langkah` vs `Jejak Waktu`), navigasi kembali, serta konsistensi antara `SidebarV2` Desktop (`>= 768 px`) dan `TabBarV2` Mobile (`< 768 px`).

---

## 1. Struktur Navigasi Saat Ini (Saklar Web v2 Aktif)

### 1.1 Perbandingan Navigasi Lintas Perangkat (`Verified`)

| Urutan | Desktop / Tablet `SidebarV2` (`lib/responsifV2.ts:161-232`) | Mobile `TabBarV2` (`lib/navigasiV2.ts:60-87`) | Tujuan Rute Aktual |
|---|---|---|---|
| 1 | **Arah Saya** (`/arah-saya`) | **Arah Saya** (`/arah-saya`) | `ArahSayaV2` |
| 2 | **Jejak Waktu** (`/jejak-waktu`) | **Jejak Waktu** (`/jejak-waktu`) *(+ kartu pintu atas ke `Langkah Saya`)* | `JejakWaktuV2` |
| 3 | **Langkah Saya** (`/langkah-saya`) | *(Tidak ada di tab — diakses lewat beranda atau pintu atas `Jejak Waktu`; saat dibuka menyorot tab **Jejak Waktu**)* | `LangkahSayaV2` |
| 4 | **Jalur Saya** (`/jalur-tujuan`) | *(Tidak ada di tab & tidak ada di `TAB_INDUK_V2`! Saat dibuka menyorot tab **Arah Saya**; hanya dapat diakses lewat `Arah Saya`)* | `JalurSayaV2` |
| 5 | *(Pemisah)* **Akun & Privasi** (`/akun`) | **Profil Saya** (`hrefCadangan: '/akun'` saat `DISCOVER=0`, menuju layar berjudul **`Akun & Privasi`**!) | `AkunPrivasiV2` |

---

## 2. Masalah Arsitektur Informasi & Navigasi yang Ditemukan

### 2.1 Ketidakkonsistenan Label Tab Mobile ke-3: `"Profil Saya"` → `"Akun & Privasi"` (`UX-047-006`, Verified)
- Di Mobile (`08-personaA-arah-360-light.png`), pengguna mengetuk tab kanan bertuliskan **"Profil Saya"**, namun mendarat di layar dengan judul halaman **"Akun & Privasi"** (`18-personaA-hapus-akun-360-light.png` & `AkunPrivasiV2.tsx:59`) yang bahkan tidak punya editor profil jenjang/sekolah/prodi!
- Di Desktop (`11-personaA-arah-1280-light.png`), menu yang menuju `/akun` itu langsung dinamai **"Akun & Privasi"**.
- Apabila kelak `DISCOVER=1` diaktifkan, tab *"Profil Saya"* di Mobile mendadak berpindah fungsi ke `/discover-profil` (dan `Akun & Privasi` baru muncul sebagai tautan di dalamnya), menciptakan kejutan antarmuka (*muscle-memory break*).

### 2.2 Penurunan Peringkat Ekstrem untuk `Jalur Saya` & `Langkah Saya` di Mobile (`UX-047-006`, Verified)
- Pada Mobile (`< 768 px`), pengguna hanya punya 3 tab di bawah (padahal batas nyaman tab bar mobile HIG/Material Design adalah 3–5 tab!).
- **`Jalur Saya` (`/jalur-tujuan`)** sama sekali tidak ada di `TabBarV2` dan bahkan **tidak terdaftar di `TAB_INDUK_V2`** (`lib/navigasiV2.ts:170-181`). Saat dibuka, `TabBarV2` tetap menyalakan tab **`Arah Saya`** (`lib/navigasiV2.ts:191`). Satu-satunya akses di Mobile hanyalah kartu di `Arah Saya` (mengetuk `Pilih arahmu` pada chip `Arahku` justru membuka modal `GerbangArahV2`, bukan `/jalur-tujuan`).
- **`Langkah Saya` (`/langkah-saya`)** menyalakan tab **`Jejak Waktu`** di bawah (`20-personaB-langkah-390-light.png`), sementara header atas memunculkan tombol kembali `< Langkah Saya`! Hal ini membingungkan model mental siswa: *"Kenapa saat saya mencentang daftar tugas di Langkah Saya, ikon kalender Jejak Waktu yang menyala di bawah?"*

### 2.3 Tumpang Tindih Istilah & Model Mental (`Arah`, `Jalur`, `Tujuan`, `Langkah`, `Jejak`) (`UX-047-019`)
Dari sudut pandang siswa SMA/SMK, empat istilah perjalanan hidup yang berdiri bersebelahan di menu memiliki batas konsep yang kabur:
1. **Arah Saya** vs **Jalur Saya** vs **Langkah Saya**: Ketiganya berpola `[Kata Benda Perjalanan] + Saya`. Tanpa sub-konteks jelas di menu, siswa baru tidak langsung paham bahwa *Arah Saya* = Beranda/Ringkasan, *Jalur Saya* = Pemilihan jalur minat + Tujuan tertulis, dan *Langkah Saya* = Checklist harian.
2. **"Jejak Waktu" salah konotasi:** Dalam Bahasa Indonesia alami, *"jejak"* berarti rekam jejak masa lalu (sepadan dengan *Rekam Jejak* dan *Perjalananmu*), sedangkan halaman `/jejak-waktu` sesungguhnya berfungsi sebagai **kalender/jadwal tahapan ke depan (`Segera`, `Berikutnya`)**!
3. **Keterputusan Tujuan → Langkah → Jadwal:** Tujuan dengan tanggal target yang dibuat di `Jalur Saya` tidak menghasilkan butir aksi di `Langkah Saya` dan tidak tampil pada linimasa `Jejak Waktu`, sehingga siswa mengelola tiga kotak terpisah secara manual.

### 2.4 Inkonsistensi Navigasi Kembali & Judul Halaman (`UX-047-010`, Verified)
- Di Desktop/Tablet, `AppShellV2.tsx:246` menyembunyikan header atas untuk rute utama sidebar. **`LangkahSayaV2` dan `JalurSayaV2` tidak merender `HeaderLayar` di dalam isi halaman** (`14-personaA-langkah-1280-light.png`, `15-personaA-jalur-1280-light.png`), sehingga di Desktop kedua menu utama tersebut muncul **tanpa judul halaman (`H1`) sama sekali**!
- Sebaliknya di Mobile, layar seperti `/terima-kebijakan` dan `/hapus-akun` (`18-personaA-hapus-akun-360-light.png`) merender judul ganda (`Hapus Akun` di bar atas + `Hapus akun` di isi halaman).
- Rute bocor `/linimasa` dan `/daftar-periksa` masih dapat dikunjungi di Web (`audit-047-metrics.json:1231-1267`), memunculkan daftar menu v1 lawas (`Arsip Belajar`, `Eksplorasi Kampus`, `Level-In`, `Cerita Alumni`) di dalam shell v2 yang kemudian mental ke `/arah-saya` saat diklik.

---

## 3. Rekomendasi Struktur Navigasi (Sebelum vs Sesudah)

> **Prinsip Task 047:** Jangan mengganti nama menu hanya demi estetika; rekomendasi penamaan hanya diajukan bila ada masalah pemahaman atau ketidakkonsistenan terukur.

| Area | Kondisi Sekarang | Rekomendasi Struktur (Untuk Persetujuan PO) | Alasan Berbasis Pemahaman Pengguna |
|---|---|---|---|
| **Mobile TabBar** | 3 tab (`Arah Saya`, `Jejak Waktu`, `Profil Saya`); `Langkah Saya` meminjam highlight `Jejak Waktu`; `Jalur Saya` tak punya induk | Pertimbangkan **4 tab seimbang di Mobile** (`Beranda / Arah Saya`, `Langkah Saya`, `Jadwal / Jejak Waktu`, `Jalur & Akun` atau memunculkan `Langkah Saya` sebagai tab utama dan mengganti nama `Profil Saya` → **`Akun`** saat `DISCOVER=0`), serta daftarkan `/jalur-tujuan` ke `TAB_INDUK_V2` agar navigasi aktif selalu akurat. | `Langkah Saya` adalah aktivitas berulang paling sering; menyamainya dengan `Jejak Waktu` dan menyembunyikan `Jalur Saya` memicu disorientasi tab aktif di Mobile. Penyelarasan `Profil Saya` → `Akun` menyamakan label Mobile dengan Desktop saat `DISCOVER=0`. |
| **Judul Desktop** | `LangkahSayaV2` & `JalurSayaV2` kehilangan `<h1>` di Desktop | Render `<h1>` judul halaman pada `LangkahSayaV2` & `JalurSayaV2` saat `pakaiSidebar` (atau gunakan komponen judul terpusat seperti `JejakWaktuV2`). | Menjamin pengguna langsung tahu di halaman mana mereka berada secara visual maupun pembaca layar. |
| **Istilah *"Jejak Waktu"*** | Mengonotasikan masa lalu ("jejak") padahal berisi jadwal & tenggat masa depan | Diskusikan di level Produk: apakah *"Jejak Waktu"* perlu dipertahankan sebagai merek internal atau diperjelas sub-label/namanya menjadi **"Jadwal"** / **"Linimasa"**. | Kata *"Jadwal"* atau *"Jadwal Seleksi"* langsung dipahami siswa SMA/SMK tanpa tebak-tebakan semantik. |
| **Penutupan Rute v1** | `/linimasa` & `/daftar-periksa` tetap terbuka merender layar v1 di Web v2 | Redirect `/linimasa` → `/arah-saya` & `/daftar-periksa` → `/langkah-saya` bila `NAVIGASI_V2=1`, dan arahkan fallback `<Redirect href="/linimasa" />` ke `ruteAwalApp`. | Mencegah pengguna Web masuk ke UI v1 lawas penuh fitur nonaktif lewat URL langsung. |
