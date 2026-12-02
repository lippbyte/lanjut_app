# Desain Logika Produk Tiga Jalur (`01-product-logic.md`) — Task 050

> **Tahap:** Tahap 1 — Desain Pengalaman Tiga Jalur & Logika Produk.  
> **Dasar Audit:** [00-audit-fondasi.md](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/pathways-050/00-audit-fondasi.md).  
> **Keterkaitan Invarian:** PO Decisions 1–10 ([TASK 050](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/task/TASK%20050_Inclusive%20Pathway%20Experience)), tetap mematuhi §9 (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `SMTP=false`, `GOOGLE=false`, tanpa gamifikasi/leaderboard/perubahan kebijakan privasi).

---

## 1. Prinsip Produk Mengikat Tiga Jalur Setara

1. **Kedudukan Setara:** Tiga jalur utama — **`Bekerja`** (`bekerja`), **`Melanjutkan Pendidikan`** (`melanjutkan`), dan **`Wirausaha`** (`wirausaha`) — tampil bersamaan, memiliki bobot visual setara (tanpa hierarki aksen yang mendominasi jalur kuliah), dan semuanya aktif (`status_teks = 'disetujui'`, sesuai keputusan PO Task 050 §1).
2. **Keberadaan Pagar `K37` Tetap Utuh:** Lapisan API dan UI tetap mempertahankan penyaringan `status_teks = 'disetujui'` + penyamaran `samarkanJalur` apabila ada jalur baru/eksternal berstatus `draf` atau `aktif = 0`.
3. **Bebas Asumsi Latar Belakang (Anti-Stereotip):**
   - Tidak memetakan `SMK` otomatis ke `Bekerja` dan `SMA/MA` otomatis ke `Melanjutkan Pendidikan`.
   - Tidak mengasumsikan siswa `Bekerja` sudah pernah PKL/magang/bekerja.
   - Tidak mengasumsikan siswa `Wirausaha` punya modal uang, aset bisnis, atau dukungan usaha keluarga.
   - Tidak membatasi `Melanjutkan Pendidikan` ke PTN/SNBP/SNBT; melainkan merangkum perguruan tinggi (S1/D3/D4), politeknik & vokasi, sekolah kedinasan, hingga kursus/pelatihan kejuruan sebagai pilihan yang sama-sama valid.
4. **Kepemilikan Penuh oleh Siswa:** Siswa boleh mengeksplorasi tanpa memutuskan tujuan, boleh memilih lebih dari satu jalur sekaligus, boleh mengubah atau menghentikan tujuan kapan pun tanpa kehilangan jejak histori, dan tidak pernah dipaksa mengisi `prodi_impian`.

---

## 2. Status Eksplorasi & Siklus Hidup Jalur dan Tujuan

Untuk menjaga model data tetap sederhana tanpa menumpuk status tumpang tindih (§5.1 & §5.3 Task 050):

### 2.1 Kondisi Awal Siswa (Turunan Otomatis / Derived State)
Status awal tidak disimpan sebagai kolom terpisah di `pengguna` (menghindari ketidaksinkronan data), melainkan diturunkan konsisten dari tabel `pengguna_jalur_minat` dan `tujuan`:

| Kondisi | Definisi Data | Makna untuk Pengalaman Produk |
|---|---|---|
| `belum_menentukan` | `0` babak jalur `aktif` **dan** `0` tujuan `aktif` | Menampilkan ruang pengenalan netral ketiganya + opsi langsung mengeksplorasi tanpa paksaan memilih. |
| `sedang_eksplorasi` | `>= 1` babak jalur `aktif`, namun `0` tujuan `aktif` | Menyoroti jalur yang sedang ditinjau, area eksplorasi jalur tersebut, dan saran langkah pembuka ringan. |
| `sudah_punya_tujuan` | `>= 1` tujuan `aktif` (dengan atau tanpa `jalur_minat_id`) | Menampilkan daftar tujuan aktif, fokus pilihan siswa (opsional), tautan langkah kerja/pendidikan/usaha konkret, dan target waktu. |

### 2.2 Siklus Hidup Pilihan Jalur (`pengguna_jalur_minat`)
Memakai penuh siklus hidup yang sudah ada di skema `030`:
- Memilih jalur: membuat baris `status = 'aktif'` (boleh 1, 2, atau ketiganya sekaligus).
- Menjeda jalur: `PATCH /api/v1/jalur-minat/saya/:id` → `status = 'dijeda'`. Baris histori tetap tersimpan (`perjalanan`).
- Mengakhiri/meninggalkan atau menyelesaikan eksplorasi jalur: `status = 'selesai' | 'ditinggalkan'`. Memilih kembali jalur yang dijeda/selesai menciptakan babak baru tanpa menimpa babak lama.

### 2.3 Siklus Hidup Tujuan (`tujuan`)
Memanfaatkan `status ENUM('aktif', 'tercapai', 'diubah', 'ditinggalkan')` + penanda fokus sukarela `prioritas` (`TINYINT(1) DEFAULT 0`):
- **Buat tujuan (`POST /tujuan`):**
  - `judul` wajib (1–200 karakter), `jalur_minat_id` opsional (`'bekerja' | 'melanjutkan' | 'wirausaha' | null`), `uraian` opsional (<= 2000), `target_pada` opsional (`YYYY-MM-DD`), `prioritas` opsional boolean (bawaan `false`).
  - **Cegah duplikasi tidak terkendali (§6.8):** Bila siswa sudah punya tujuan berstatus `aktif` dengan `LOWER(TRIM(judul))` + `COALESCE(jalur_minat_id, '')` yang sama persis, tolak di backend (`409 TUJUAN_SUDAH_ADA`).
- **Perbarui tujuan (`POST /tujuan/:id/versi`):**
  - Membuat baris versi baru (`diubah_dari_id -> lama.id`), mengubah baris lama menjadi `status = 'diubah'`.
  - Memindahkan rujukan aktif `butir_pribadi.tujuan_id` dari `lama.id` ke `baru.id` dalam satu transaksi DB, **sehingga progres dan langkah konkret siswa tidak hilang ketika tujuan diperjelas atau diperbarui**.
- **Tandai tercapai (`PATCH /tujuan/:id/status` `{ status: 'tercapai' }`):** Menandai tujuan selesai; tetap tampil di tab/lipatan arsip/selesai beserta riwayat & langkah historisnya.
- **Hentikan / arsipkan tujuan (`PATCH /tujuan/:id/status` `{ status: 'ditinggalkan' }`):** Tujuan berhenti aktif tanpa dihapus dari DB maupun `Perjalananmu`. Langkah pribadi terkait (`butir_pribadi`) tetap aman (ditampilkan dalam riwayat atau dapat dialihkan ke tujuan lain / dilepas tautannya oleh siswa).
- **Aktifkan kembali tujuan yang dihentikan (`PATCH /tujuan/:id/status` `{ status: 'aktif' }`, hanya sah dari status `'ditinggalkan'`):** Memungkinkan siswa yang sempat berhenti/jeda melanjutkan tujuannya lagi; hanya mencatat status kembali `'aktif'` (tetap menolak dari `'diubah'` agar rantai versi tetap garis lurus!).
- **Tandai fokus tujuan (`PATCH /tujuan/:id/prioritas`):** Mengubah `prioritas` tanpa membuat versi baru (bila diubah terpisah dari teks tujuan), sehingga siswa yang punya beberapa tujuan lintas jalur bisa menonjolkan 1–2 prioritas tanpa menghilangkan tujuan lain.

---

## 3. Logika Tiga Jalur Bermakna & Anti-Bias

### 3.1 Panduan Eksplorasi Jalur Terkurasi (`lib/panduanJalurV2.ts`)
Setiap jalur menyediakan ringkasan terstruktur (tersedia di `Jalur Saya` & `Langkah Saya` tanpa membuka fitur nonaktif `/discover`):

1. **Bekerja (`bekerja`)** — *Fokus: kesiapan keterampilan, bukti kemampuan, dan peluang kerja.*
   - **Area eksplorasi:** Minat bidang kerja, keterampilan yang dicari vs dikuasai, celah belajar/pelatihan singkat, pengalaman belajar (organisasi, proyek kelas, tugas kelompok, praktik/PKL, magang — tidak wajib sudah kerja), bukti kerja sederhana, CV awal, cara mencari peluang aman.
   - **Contoh langkah terkurasi (`kode_templat`):**
     - `kerja-bidang`: *Catat 2–3 bidang kerja yang ingin dikenal lebih dekat*
     - `kerja-keterampilan`: *Petakan keterampilan yang sudah punya & yang ingin dilatih*
     - `kerja-bukti-pengalaman`: *Kumpulkan 1–2 contoh tugas sekolah, proyek, atau kegiatan sebagai bukti kerja*
     - `kerja-cv`: *Susun draf CV singkat satu halaman*
     - `kerja-pelatihan`: *Cari pelatihan, kursus, atau sertifikasi yang terjangkau*
     - `kerja-peluang`: *Kenali sumber lowongan, bursa kerja, atau program magang aman*

2. **Melanjutkan Pendidikan (`melanjutkan`)** — *Fokus: memilih bentuk pendidikan lanjutan yang tepat sesuai tujuan & kondisi.*
   - **Area eksplorasi:** Pilihan jalur pendidikan (**Vokasi/Politeknik D1–D4**, **Universitas/Institut S1 negeri atau swasta**, **Sekolah Kedinasan**, **Kursus & Pelatihan Bersertifikat**), eksplorasi bidang studi (tanpa wajib langsung memilih `prodi_impian`), syarat masuk, biaya & peluang beasiswa/keringanan, serta **Rencana Cadangan / Alternatif** jika pilihan utama tidak tercapai.
   - **Contoh langkah terkurasi (`kode_templat`):**
     - `lanjut-bentuk-pendidikan`: *Bandingkan pilihan kuliah (D3/D4/S1), vokasi, kedinasan, dan kursus*
     - `lanjut-bidang-minat`: *Tulis 1–2 bidang ilmu atau keahlian yang ingin didalami*
     - `lanjut-syarat`: *Periksa syarat masuk umum dan jalur pendaftaran yang relevan*
     - `lanjut-biaya`: *Cari informasi biaya pendidikan, beasiswa, atau bantuan biaya*
     - `lanjut-alternatif`: *Siapkan satu pilihan cadangan agar tetap punya opsi lanjut*
   - **Sub-alur Opsional Seleksi PTN (SNBP / SNBT / TKA):** Tetap tersedia sebagai kartu opsional yang bisa dibuka/ditutup di `Langkah Saya` bagi kelas 11–12 yang memang memilih mempersiapkan jalur seleksi PTN — **tidak pernah otomatis menghalangi atau menimpa halaman Langkah Saya** bila siswa tidak memilih seleksi PTN.

3. **Wirausaha (`wirausaha`)** — *Fokus: menguji ide usaha sederhana dari lingkungan sekitar secara bertahap dan berisiko kecil.*
   - **Area eksplorasi:** Mengamati masalah/kebutuhan nyata di sekitar, merumuskan ide produk/jasa sederhana, mengenali calon pembeli/pengguna awal, membuat contoh kecil (*prototipe* sederhana), memahami biaya awal tanpa asumsi modal besar, melakukan uji penjualan kecil, mencatat arus uang masuk-keluar dasar, mengenalkan produk dengan cara realistis.
   - **Contoh langkah terkurasi (`kode_templat`):**
     - `usaha-masalah`: *Amati 2 kebutuhan atau masalah sederhana di sekitar yang bisa dibantu*
     - `usaha-ide-produk`: *Tentukan 1 ide produk atau jasa sederhana tanpa perlu modal besar dulu*
     - `usaha-pelanggan`: *Kenali siapa calon pembeli pertama dan apa yang paling mereka butuhkan*
     - `usaha-uji-kecil`: *Buat contoh kecil dan uji ide ke 3–5 orang terdekat*
     - `usaha-biaya-dasar`: *Hitung perkiraan biaya awal paling minimal dan cara mencatat pemasukan*
     - `usaha-kenal`: *Coba cara sederhana mengenalkan produk lewat obrolan atau media lokal*

4. **Eksplorasi Awal — Belum Menentukan (`belum_menentukan`)**
   - **Contoh langkah terkurasi (`kode_templat`):**
     - `awal-minat-harian`: *Catat 3 hal yang membuatmu betah belajar atau mengerjakan sesuatu*
     - `awal-banding-jalur`: *Baca perbandingan tiga jalur: Bekerja, Melanjutkan Pendidikan, dan Wirausaha*
     - `awal-tanya-pengalaman`: *Ajak ngobrol 1 kakak kelas, alumni, atau kenalan soal langkah mereka setelah lulus*

---

## 4. Aturan Penentuan `Langkah berikutnya` (`Arah Saya`)

Fungsi murni `pilihLangkahBerikutnya()` diperbarui agar selalu menghormati jalur dan tujuan aktual siswa:

1. **Langkah pribadi aktif siswa (`butir_pribadi` dengan `selesai_pada == null && ditunda_pada == null`):**
   - Urutkan langkah yang terkait pada tujuan berprioritas (`tujuan.prioritas === true`) di urutan paling atas, lalu langkah pribadi aktif terbaru/tertua lain yang relevan.
2. **Tujuan aktif yang belum punya langkah (`tujuan.status === 'aktif'` tanpa `butir_pribadi` terkait):**
   - Ajak siswa memecah tujuan itu menjadi tindakan nyata pertama: judul `"Susun langkah: <judul tujuan>"`, menaut ke `/langkah-saya`.
3. **Checklist Seleksi PTN (`butir_daftar_periksa` & `kemajuan`):**
   - **HANYA dipertimbangkan** bila kelas = `'12'` **DAN** siswa memilih jalur `melanjutkan` **DAN** siswa sudah secara sadar mengaktifkan saringan `jalur_seleksi` (`TKA`/`SNBP`/`SNBT`) di `Langkah Saya`. Siswa `Bekerja`, `Wirausaha`, atau `Belum tahu` tidak akan pernah disuguhi `"Siapkan KTP"` / `"PDSS"` sebagai langkah beranda!
4. **Jalur yang sedang dieksplorasi tanpa langkah (`pengguna_jalur_minat.status === 'aktif'`):**
   - Tampilkan saran langkah pembuka yang relevan dari panduan jalur aktif pertamanya (`bekerja`, `wirausaha`, atau `melanjutkan`) → `/langkah-saya`.
5. **Belum menentukan jalur & belum ada langkah:**
   - Tampilkan ajakan ramah mengeksplorasi tiga jalur setara: *"Kenali Bekerja, Melanjutkan Pendidikan, dan Wirausaha"* → `/jalur-tujuan`, atau memulai langkah eksplorasi ringan di `/langkah-saya`.
