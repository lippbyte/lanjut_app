# Desain Alur Pengguna & Skenario (`02-user-flow.md`) — Task 050

> **Tahap:** Tahap 2 — Audit & Desain Alur Pengguna.  
> **Lingkup:** Seluruh titik sentuh perjalanan siswa pada Onboarding (`DaftarV2` + `GerbangArahV2`), `ArahSayaV2`, `JalurSayaV2`, `LangkahSayaV2`, `JejakWaktuV2`, serta navigasi & reload antarlayar untuk **Persona A, B, C, D** dan **P050-01 s.d. P050-12**.

---

## 1. Alur Terpadu Lintas Fitur

```mermaid
flowchart TD
    D["/daftar (DaftarV2)\nUsia -> Akun -> Email -> Privasi -> Jenjang/Kelas/Jenis\n(Tanpa memaksa pertanyaan prodi_impian)"] --> GA["GerbangArahV2\n3 Jalur Setara + Belum tahu\n(Bekerja · Melanjutkan Pendidikan · Wirausaha)"]
    GA --> AS["ArahSayaV2 (/arah-saya)\nRingkasan kondisi + 1 Langkah berikutnya yang kontekstual\n+ 3 pintu utama: Langkah Saya, Jalur Saya, Jejak Waktu"]
    AS --> JS["JalurSayaV2 (/jalur-tujuan)\n1. Kelola & Eksplorasi 3 Jalur (modal ringkas tiap jalur)\n2. Banyak Tujuan Aktif + Arsip/Tercapai/Dihentikan\n3. Riwayat Versi & Prodi Impian opsional"]
    JS -->|"Susun / Lihat langkah untuk tujuan"| LS["LangkahSayaV2 (/langkah-saya)\n1. Saring per Jalur/Tujuan (atau Semua)\n2. Langkah Pribadi (aktif / selesai / ditunda) + Tambah Bebas\n3. Saran Langkah Sesuai Jalur + Sub-alur PTN opsional"]
    JS -->|"Target waktu & Perjalanan"| JW["JejakWaktuV2 (/jejak-waktu)\n1. Target Waktu Tujuan Aktif + Jadwal Resmi Relevan\n2. Riwayat Aktivitas Tujuan & Langkah terbaru\n3. Keadaan kosong kontekstual (tanpa asumsi SNPMB untuk semua)"]
```

---

## 2. Alur Detail per Area UI (§5 Task 050)

### 2.1 Onboarding (`DaftarV2` + `GerbangArahV2`)
1. **`DaftarV2`:**
   - Langkah pendaftaran diringkas menjadi langkah identitas & jenjang esensial: `usia -> [orang_tua] -> akun -> email -> persetujuan -> jenjang -> kelas -> [jenis] -> siap`.
   - Langkah *"Sudah punya prodi impian?"* **tidak lagi memaksa semua siswa** saat mendaftar (`prodi` tetap `null` secara bawaan; siswa tetap bisa mengisinya kapan saja di `Akun & Privasi` atau saat mengelola tujuan kuliah di `Jalur Saya`, dan kontrak API `POST /auth/daftar` v1 tetap utuh menerima `prodi_impian` opsional).
   - Ringkasan `siap` hanya menampilkan baris sekolah & identitas yang benar-benar relevan (tidak menampilkan `Prodi impian` bila tidak diisi).
2. **`GerbangArahV2` (pasca-daftar / masuk pertama kali):**
   - Karena ketiga jalur di `jalur_minat` kini berstatus `disetujui`, siswa langsung melihat ketiganya secara setara (**Bekerja**, **Melanjutkan Pendidikan**, **Wirausaha**) beserta deskripsi singkat yang jelas dan opsi eksklusif **`Belum tahu`** (*"Belum tahu · Masih mengeksplorasi"*).
   - Boleh memilih **lebih dari satu jalur sekaligus** (mis. `Bekerja` + `Wirausaha` untuk Persona D, atau `Bekerja` + `Melanjutkan Pendidikan`).
   - Memilih `"Belum tahu"` menyimpan penanda lokal `'dijawab'` dan tetap membuka penuh seluruh area aplikasi tanpa blokir.

### 2.2 Arah Saya (`ArahSayaV2`, `/arah-saya`)
- **Bagian Arahku:**
  - Menampilkan chip jalur yang sedang aktif (`Bekerja`, `Melanjutkan Pendidikan`, `Wirausaha`) + ringkasan status jujur (mis. *"2 tujuan aktif · Sedang mengeksplorasi 2 jalur"* atau *"Belum menentukan arah · Jelajahi kapan saja"*).
  - Mengetuk chip atau tombol `Ubah` mengarahkan ke `/jalur-tujuan` (jika `jalurTujuan` aktif) atau membuka modal pilih arah; jika masih `"Belum menentukan arah"`, siswa langsung memiliki tombol eksplorasi ke `/jalur-tujuan` dan `/langkah-saya`.
- **Bagian Langkah berikutnya:**
  - Mengambil 1 langkah konkret dari `butir_pribadi` / `tujuan` / panduan jalur aktif siswa (tidak menyodorkan `"Siapkan KTP"` SNPMB ke siswa kerja/wirausaha/belum tahu).
  - Menunjukkan konteks mengapa langkah ini disarankan (mis. terhubung ke tujuan `"Cari kerja bidang desain"` atau jalur `"Wirausaha"`).
- **Kartu Pintu:** Mengarah bersih ke `Jalur Saya` dan `Langkah Saya` tanpa kartu statistik angka hampa maupun leaderboard.

### 2.3 Jalur Saya (`JalurSayaV2`, `/jalur-tujuan` & `/jalur-tujuan-tulis`)
1. **Eksplorasi & Pemilihan Ketiga Jalur Setara:**
   - Grid 3 kartu setara (`Bekerja`, `Melanjutkan Pendidikan`, `Wirausaha`).
   - Tiap kartu menyediakan: (a) aksi memilih / menjeda jalur (`checkbox` + label `"Dipilih"`), dan (b) tombol sekunder **`Lihat panduan`** untuk membuka lembaran eksplorasi ringkas berisi 4 bagian: tujuan jalur, area eksplorasi (termasuk opsi non-PTN di Melanjutkan Pendidikan & uji ide minim modal di Wirausaha serta tanpa asumsi PKL di Bekerja), contoh langkah nyata yang bisa langsung disimpan (`+ Tambah ke Langkah Saya`), serta pintasan `Buat tujuan di jalur ini`.
2. **Tujuanmu (Aktif & Arsip/Selesai):**
   - Mendukung **banyak tujuan sekaligus** lintas jalur (`jalur_minat_id` opsional: `Bekerja`, `Melanjutkan Pendidikan`, `Wirausaha`, atau `Masih dieksplorasi / Belum terkait jalur`).
   - **Prodi impian (`prodi_impian` opsional):** Hanya tampil menonjol bila siswa sudah mengisi `prodi_impian` atau memilih jalur `Melanjutkan Pendidikan` (tetap berlabel eksplisit *opsional* — bukan kewajiban untuk jalur pendidikan!). Tidak ditampilkan di atas tujuan bila siswa hanya menargetkan `Bekerja` / `Wirausaha` dan `prodi_impian` kosong.
   - Setiap kartu **Tujuan Aktif** menampilkan:
     - Judul tujuan + status (`Aktif` + penanda `Fokus` opsional jika dipilih siswa)
     - Meta konteks: nama jalur (`Bekerja` / `Melanjutkan Pendidikan` / `Wirausaha` / `Umum`) + target tanggal + ringkasan langkah terkait (`"2 dari 4 langkah selesai"`)
     - Aksi: **`Ubah`** (buat versi baru tanpa menimpa versi lama), **`Langkah`** (buka `/langkah-saya?tujuan=<id>` untuk kelola langkah tujuan ini), **`Fokuskan`** (`prioritas`), **`Selesai`** (`tercapai`), **`Hentikan`** (`ditinggalkan` — dengan konfirmasi ringan atau dapat dibuka lagi dari Arsip), serta **`Lihat perubahan`** (riwayat versi bila `> 1`).
   - Kelompok lipatan **`Tujuan selesai & dihentikan (N)`** di bawah daftar tujuan aktif menjaga tujuan lama yang `tercapai` atau `ditinggalkan` tetap mudah dilihat riwayatnya, dan tujuan `ditinggalkan` memiliki tombol **`Lanjutkan lagi`** (`status = 'aktif'`).
3. **Perjalananmu:** Lipatan kronologis mencatat penambahan/penjedaan jalur serta pembuatan, pembaruan versi, pencapaian, penghentian, dan pengaktifan kembali tujuan.

### 2.4 Langkah Saya (`LangkahSayaV2`, `/langkah-saya`)
1. **Saring Konteks Cerdas (Jalur & Tujuan):**
   - Jika siswa memiliki jalur aktif dan/atau tujuan aktif, di bagian atas tampil pil saring ringan: **`Semua`**, filter per jalur aktif (`Bekerja`, `Melanjutkan Pendidikan`, `Wirausaha`), atau filter per tujuan spesifik (`?tujuan=<id>` dari `Jalur Saya`).
2. **Daftar Langkah Nyata Siswa (`butir_pribadi` + opsional PTN `kemajuan`):**
   - Menampilkan langkah aktif & selesai milik siswa, dikelompokkan rapi per tujuan/jalur terkait.
   - Setiap butir pribadi punya aksi: centang/batal-centang (`selesai`), **`Tunda`** (`ditunda_pada` — pindah ke lipatan `"Ditunda (N)"` agar fokus tetap tenang, dengan tombol **`Aktifkan`** kapan saja), **`Ubah kaitan / catatan`** (pilih ulang `tujuan_id` / `jalur_minat_id`), atau **`Hapus`** (dengan konfirmasi 2 ketuk `Ya, hapus`).
3. **Tambah Langkah Sendiri & Saran Sesuai Jalur (Bukan Satu Template Untuk Semua):**
   - Tombol utama/aksi **`Tambah langkah`**: membuka dialog ringkas dengan 2 tab/pilihan jelas:
     - **(A) Tulis langkah sendiri:** input `judul` singkat, pilih keterkaitan (`Tujuan aktif` opsional, `Jalur` opsional), dan catatan opsional → `POST /api/v1/butir-pribadi` (`jenis: 'langkah_kustom'`).
     - **(B) Pilih saran relevan:** menampilkan saran langkah berdasarkan **jalur atau tujuan yang dipilih siswa** (*Bekerja*, *Melanjutkan Pendidikan*, *Wirausaha*, atau *Eksplorasi Awal* jika belum memilih jalur) lengkap dengan penjelasan singkat alasan saran → 1 ketuk langsung menambah ke `butir_pribadi` (`jenis: 'langkah_jalur'`).
   - Untuk `Melanjutkan Pendidikan`: tombol **`Tambah riset prodi`** tetap ada (opsional di bawah/dalam modal), dan sub-alur **Persiapan Seleksi PTN (SNBP / SNBT / TKA)** untuk kelas 11–12 disajikan sebagai bagian lipatan / saklar pilihan *"Pakai daftar seleksi PTN (SNBP/SNBT/TKA)"* (otomatis terbuka bila kelas 12 sudah pernah memilih `jalur_seleksi` TKA/SNBP/SNBT atau tidak punya jalur non-kuliah spesifik dan membuka opsi PTN, serta tersembunyi rapi jika siswa hanya mengeksplorasi `Bekerja`/`Wirausaha`).

### 2.5 Jejak Waktu (`JejakWaktuV2`, `/jejak-waktu`)
1. **Mengakomodasi Target Waktu Tujuan + Jadwal Resmi Secara Terpisah & Jujur:**
   - Jika siswa menetapkan `target_pada` pada tujuan aktifnya (jalur apa pun: Bekerja, Wirausaha, Melanjutkan, atau Umum), target tersebut muncul di kelompok waktu **`Segera`** (`<= 30 hari`) atau **`Berikutnya`** (`> 30 hari`) dengan jenis **`Target tujuan`** dan penanda jalur terkait (serta tidak pernah mencampurkannya dengan tanggal resmi pemerintah).
   - Jadwal resmi `tahapan_linimasa` terverifikasi (`SNPMB`/`TKA`) tetap tampil untuk siswa yang relevan (`kelas === '12'` dan memiliki konteks pendidikan / jadwal terverifikasi), dipisahkan label sumber resminya secara jujur.
   - Siswa SMP tetap melihat jadwal `event_sekolah` saat saklar aktif.
2. **Perkembangan & Riwayat Lintas Jalur (Tenang & Ringkas):**
   - Menampilkan ringkasan terlipat/ringkas **`Riwayat perjalanan & perkembangan`** (mengambil dari `GET /tujuan/perjalanan` & langkah selesai terbaru) bila siswa sudah mencatat aktivitas tujuan/jalur — tanpa metrik kompetitif atau streak/skor.
3. **Keadaan Kosong Jujur & Kontekstual (Tidak Bias PTN):**
   - Kelas 12 **yang fokus Bekerja / Wirausaha** (tidak memilih `Melanjutkan Pendidikan`): pesan kosong netral menyebut target waktumu bisa ditambahkan dari tujuan di `Jalur Saya` dan langkahmu disusun di `Langkah Saya`, **bukan** menuduh mereka sedang menunggu pengumuman `SNPMB 2027`!
   - Kelas 12 **yang memilih `Melanjutkan Pendidikan`** (atau belum memilih sama sekali): tetap menyampaikan jujur bahwa jadwal resmi seleksi 2027 (`SNPMB`) belum dirilis sambil menyebut mereka bisa menambah target pribadi di `Jalur Saya`.

---

## 3. Matriks Verifikasi Persona (A, B, C, D) & Skenario P050-01..P050-12

| Persona / Skenario | Pengalaman Sebelum Task 050 | Pengalaman Setelah Task 050 |
|---|---|---|
| **Persona A** (Belum punya tujuan, SMA/SMK) — P050-01, P050-10 | Dipaksa pertanyaan prodi → Gerbang kosong `"sedang disiapkan"` → Langkah Saya tagih TKA/SNBP | Daftar tanpa paksaan prodi → Gerbang pilih `"Belum tahu"` → Arah Saya tawarkan eksplorasi 3 jalur & langkah ringan → Langkah Saya sediakan saran Eksplorasi Awal & bebas buat langkah. |
| **Persona B** (Kuliah ber-target) — P050-02, P050-03, P050-08 | Bisa tulis tujuan PTN, tetapi langkah/target terpisah dari tujuan | Bisa memilih `Melanjutkan Pendidikan` (kuliah S1, vokasi, kedinasan, beasiswa), punya tujuan kuliah TANPA wajib isi `prodi_impian`, atau isi prodi + target tanggal (muncul di Jejak Waktu), perbarui tujuan ke v2 tanpa kehilangan langkah terkait. |
| **Persona C** (Siswa SMK ingin bekerja) — P050-04, P050-08, P050-09 | Dipaksa tanya prodi → Arah Saya dorong `"Siapkan KTP"` SNPMB → 0 langkah kerja | Daftar tanpa asumsi/paksaan prodi → Pilih `Bekerja` → Eksplorasi area kerja tanpa asumsi PKL/kerja lama → Buat tujuan kerja + langkah kerja terkurasi/kustom → Arah Saya dorong langkah kerja & Jejak Waktu bebas bias SNPMB. |
| **Persona D** (Belum yakin, tertarik Bekerja + Wirausaha) — P050-02, P050-05, P050-06, P050-07 | Tidak bisa memilih dua jalur aktif (semua `draf`) → 0 langkah wirausaha | Pilih `Bekerja` dan `Wirausaha` (atau `Bekerja` + `Melanjutkan Pendidikan`) bersamaan → Buat tujuan di kedua jalur → Lihat & saring langkah keduanya di `Langkah Saya` → Arsip/hentikan salah satu tujuan tanpa hilangkan riwayat → Navigasi & reload konsisten (P050-11, P050-12). |
