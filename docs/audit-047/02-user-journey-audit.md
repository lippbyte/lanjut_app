# Fase 1 — Audit Perjalanan Pengguna (`02-user-journey-audit.md`)

> **Metode:** Expert walkthrough berbasis simulasi **4 persona sintetis (`A`, `B`, `C`, `D`)** terhadap kode sumber dan aplikasi Web v2 nyata (`Express` + `MySQL lanjut_dev` + `Chrome`).  
> **Pertanyaan utama:** *Apakah siswa baru dapat memahami kondisi dirinya, menemukan pilihan relevan, dan mengetahui tindakan berikutnya tanpa kebingungan?*

---

## 1. Diagram Alur Perjalanan Utama Saat Ini

```mermaid
flowchart LR
    P["PengantarV2: Janji 3 Jalur\n(Melanjutkan · Bekerja · Wirausaha)"] --> D["/daftar (8–9 langkah)\nWajib jawab 'Prodi impian?'"]
    D --> GA["GerbangArahV2\n'Pilihan jalur sedang disiapkan'"]
    GA --> AS["/arah-saya\nKelas 12: otomatis 'Siapkan KTP' (SNPMB)"]
    AS -->|Persona C Bekerja| DeadEnd1["Jalur Saya kosong jalur\nLangkah Saya wajib pilih TKA/SNBP/SNBT\nJejak Waktu tunggu SNPMB 2027"]
    AS -->|Persona A Belum tahu| DeadEnd2["Jelajah (DISCOVER=0) mati\nMasuk Langkah Saya langsung ditagih\n'Tambah langkah riset prodi'"]
    AS -->|Persona B Kuliah PTN| PathB["Jalur Tujuan tulis target\nLangkah Saya centang SNPMB + prodi\n(Terputus dari Jejak Waktu & edit profil)"]
    AS -->|Persona D Kelas 10–11| DeadEnd3["Jejak Waktu kosong total\nLangkah Saya kosong, hanya 'riset prodi'"]
```

---

## 2. Evaluasi Per Persona Sintetis

### Persona A — Siswa yang Belum Memiliki Tujuan (SMA Kelas 12, `prodi: belum`)
- **Simulasi (`uji_w047_a_hqys` — Verified):**
  1. Membaca Pengantar: dijanjikan *"Boleh lebih dari satu. Belum tahu juga tidak apa-apa."*
  2. Masuk `/daftar`: dipaksa memilih jawaban *"Sudah punya prodi impian?"* -> memilih *"Belum, aku belum tahu"*. (Jika mencoba mengisi email di langkah 4, tetap dijanjikan kode verifikasi lalu ditolak di langkah 8 saat `SMTP=false`).
  3. Masuk ke `GerbangArahV2`: berharap mulai mengeksplorasi minat, namun justru menemui **`"Pilihan jalur sedang disiapkan / Kamu bisa lanjut dulu."`** (`audit-047-metrics.json:1167`).
  4. Mendarat di `/arah-saya`: melihat `Pilih arahmu` (membuka modal yang sama-sama masih kosong) dan `Langkah berikutnya: Siapkan KTP` (`08-personaA-arah-360-light.png`).
  5. Membuka `/langkah-saya`: langsung ditodong **`"Pilih jalur seleksimu dulu"`** (`TKA / SNBP / SNBT`) atau **`"Tambah langkah riset prodi"`** (`14-personaA-langkah-1280-light.png`).
- **Jawaban Pertanyaan Audit:**
  - *Apakah membantu memulai?* **Sebagian.** `Siapkan KTP` konkret, tetapi bagi siswa yang belum tahu mau kuliah atau tidak, aplikasi memperlakukan seolah ia pasti ikut seleksi PTN.
  - *Tahu tindakan pertama?* Cukup jelas dari kartu `Langkah berikutnya`, tetapi bila mengeklik `Pilih arahmu` atau membuka `Jalur Saya`, siswa justru mentok di keadaan kosong `draf` sementara fitur eksplorasi utama (`DISCOVER=0`) mati.
  - *Bisa tanpa mengisi semua dulu?* Bisa melewatkan email & prodi saat daftar, namun **tetap wajib** memilih `TKA/SNBP/SNBT` untuk melihat daftar langkah kelas 12.

### Persona B — Siswa yang Sudah Memiliki Tujuan (`SMA Kelas 12`, `prodi: Informatika`)
- **Simulasi (`uji_w047_b_hqys` — Verified):**
  1. Memilih `Informatika` saat daftar (`DaftarV2` hanya menyediakan **19 prodi**; bila jurusan impian di luar daftar 19 prodi seperti Kedokteran Gigi/DKV/dll., terpaksa pilih *"Belum"*).
  2. Menulis tujuan `"Masuk Teknik Informatika 2027"` (`target: 2027-06-30`) di `/jalur-tujuan` (`19-personaB-jalur-1280-light.png`). Berhasil tersimpan, namun setelah `Simpan`, overlay transisi `DialogV2` tertinggal semitransparan di atas banner `"Tujuanmu tersimpan."`.
  3. Melihat kartu read-only `Informatika` dengan teks `'Prodi impian · Akun & Privasi'` (`19-personaB-jalur-1280-light.png`). Ketika pergi ke `/akun` (`AkunPrivasiV2`), **tidak ada cara mengubah `prodi_impian` maupun `kelas`**.
  4. Mencek `/jejak-waktu`: tanggal target `30 Juni 2027` dari Tujuan yang baru ditulis **tidak muncul** di linimasa (`goalTargetDateAppearsInJejakWaktu: false`).
  5. Membuka `/langkah-saya`, memilih `SNBT`, mencentang `Siapkan KTP`, dan menambah riset prodi `Informatika` (`20-personaB-langkah-390-light.png`): progres `"1 dari 9 selesai"` berubah langsung dan kartu `Langkah berikutnya` di `/arah-saya` dinamis berganti menjadi `"Cari tahu lebih lanjut soal Informatika"`.
- **Jawaban Pertanyaan Audit:**
  - *Mudah mencatat & memperbarui tujuan?* Ya untuk menambah & membuat versi v2, tetapi **tidak ada tombol hapus/batalkan** jika salah tulis, dan input tanggal masih string manual `YYYY-MM-DD`.
  - *Mengubah tujuan menjadi tindakan nyata?* **Terputus.** `Tujuan` di `/jalur-tujuan` tidak terhubung dengan `Langkah Saya` maupun `Jejak Waktu`; dan bila siswa ingin mengubah `prodi_impian`, jalannya buntu di `/akun`.

### Persona C — Siswa SMK yang Ingin Bekerja (`SMK Kelas 12`, `prodi: belum`)
- **Simulasi (`uji_w047_c_hqys` — Verified):**
  1. Saat mendaftar memilih `SMK`, **tidak ada pertanyaan mengenai target karier/keahlian SMK**. Tetap wajib melewati layar `"Sudah punya prodi impian?"` (hanya pilihan prodi kuliah atau `"Belum"`).
  2. Masuk ke `/arah-saya` (`21-personaC-smk-arah-360-light.png`): langsung diarahkan ke `Siapkan KTP` (yang berasal dari `checklist.json` PTN/SNPMB!).
  3. Membuka `/langkah-saya` (`22-personaC-smk-langkah-360-light.png`): diminta memilih `TKA`, `SNBP`, atau `SNBT`; CTA satu-satunya adalah **`"Tambah langkah riset prodi"`**. **0 butir persiapan kerja** (CV, UKK/sertifikasi BNSP, BKK SMK, PKL, bursa kerja). Backend `butir-pribadi.skema.js:9-25` bahkan secara skema **menolak** langkah pribadi selain `mapel_tka` atau `riset_kampus` dengan `prodi_id`.
  4. Membuka `/jejak-waktu`: mendapati `"Jadwal seleksi 2027 belum diumumkan / SNPMB belum merilis jadwal resmi 2027"`.
  5. Fitur pembuktian karya/sertifikat (`PORTOFOLIO=0`) & eksplorasi profesi (`DISCOVER=0`) keduanya nonaktif.
- **Jawaban Pertanyaan Audit:**
  - *Apakah LANJUT terlalu berorientasi jalur kuliah?* **YA — Verified 100%.** Untuk siswa SMK yang ingin bekerja langsung, produk aktif saat ini terasa seperti aplikasi persiapan masuk PTN yang diberi label 3 jalur di halaman pembuka.

### Persona D — Siswa yang Masih Mempertimbangkan Beberapa Jalur (`SMA Kelas 11`, `prodi: belum`)
- **Simulasi (`uji_w047_d_hqys` — Verified):**
  1. Secara desain domain, `JalurSayaV2` dan `GerbangArahV2` mendukung pemilihan lebih dari 1 jalur minat (`Melanjutkan`, `Bekerja`, `Wirausaha`).
  2. Secara aktual di Web v2 saat ini: seluruh 3 kartu `jalur_minat` masih berstatus `draf`, sehingga perbandingan antarpilihan **lumpuh total** (`"Pilihan jalur sedang disiapkan"`). Tujuan yang ditulis tidak bisa ditautkan ke kategori jalur mana pun (`tanpaJalur`).
  3. Di `/jejak-waktu` (`24-personaD-kelas11-jejak-1280-light.png`): kosong penuh dengan pesan *"Jadwal kelas 10–11 belum tersedia"*.
  4. Di `/langkah-saya` (`23-personaD-kelas11-langkah-1280-light.png`): kosong total dengan satu tombol `"Tambah langkah riset prodi"`. Siswa kelas 10–11 yang ingin membandingkan langkah kerja/wirausaha vs kuliah tidak mendapat panduan konsekuensi maupun daftar persiapan bertahap.

---

## 3. Matriks Kesenjangan Lintas Persona

| Kriteria Perjalanan | Persona A (Belum Punya Tujuan) | Persona B (Sudah Punya Tujuan Kuliah) | Persona C (SMK Ingin Bekerja) | Persona D (Multi-Jalur / Kelas 11) |
|---|---|---|---|---|
| **Relevansi Registrasi** | Dipaksa pertanyaan `prodi` | Baik bila prodi masuk daftar 19 prodi | Bias kuliah (zero tanya kerja/SMK) | Tidak bisa pilih jalur minat |
| **Nilai Halaman Beranda (`/arah-saya`)** | Cukup menenangkan (`KTP`) | Tinggi (`Langkah berikutnya` dinamis) | Menyesatkan (dorong checklist SNPMB) | Minim nilai bila belum tambah riset prodi |
| **Langkah Nyata Tersedia** | Terhenti kecuali pilih seleksi PTN | Terstruktur (9+ langkah SNBT/SNBP) | **0** langkah kerja (bias 100% PTN) | **0** langkah umum; hanya riset prodi |
| **Hambatan Kritis Ditemukan** | `DISCOVER=0`, `jalur_minat` draf, `SMTP=false` di email | Tidak bisa edit `prodi_impian`/kelas di `/akun`; tujuan tak nyambung ke langkah/kalender | Seluruh produk terasa PTN-sentris; `PORTOFOLIO=0` | Tidak ada perbandingan jalur, jadwal kelas 10–11 kosong |

> **Kesimpulan Fase 1:** Siswa dengan **Persona B yang menyasar 19 prodi PTN** dapat memahami perjalanan dan menyelesaikan tindakan nyata. Namun untuk **Persona A, C (SMK Bekerja), dan D**, terdapat jurang besar antara janji produk *"tiga jalur setara"* dengan kenyataan implementasi aktif yang masih bias kuliah dan terputus antarfitur.
