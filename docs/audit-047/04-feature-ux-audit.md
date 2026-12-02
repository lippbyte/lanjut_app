# Fase 3 — Audit UX Tingkat Fitur (`04-feature-ux-audit.md`)

> **Lingkup:** Evaluasi masing-masing fitur aktif v2 Web dan fitur nonaktif memakai format 10 aspek standar `LANJUT_047` berdasarkan inspeksi kode sumber dan observasi langsung Chrome + MySQL `lanjut_dev`.

---

## A. Arah Saya (`/arah-saya`, `ArahSayaV2.tsx`)

1. **Tujuan fitur:** Halaman beranda tenang yang merangkum arah minat siswa (`Arahku`), menyorot satu tindakan terdekat (`Langkah berikutnya`), serta memberi pintu masuk cepat ke `Jalur Saya` dan `Langkah Saya`.
2. **Pengguna & kebutuhan:** Semua siswa (SMA/SMK/MA/SMP) yang butuh titik awal tanpa kewalahan daftar panjang.
3. **Alur penggunaan:** Login/Daftar → (jika pertama kali: `GerbangArahV2`) → mendarat di `/arah-saya` → mengetuk chip `Arahku` atau kartu `Langkah berikutnya` / kartu pintu.
4. **Kejelasan informasi:** Hierarki ringkas bersih (`BATAS_KATA = 40`). Namun saat pengguna belum punya arah minat (atau `jalur_minat` masih `draf`), `Pilih arahmu` di `Arahku` kurang menjelaskan apa manfaat mengisi arah, dan bagi Persona C (SMK-Bekerja) kelas 12, `Langkah berikutnya` menampilkan `"Siapkan KTP"` yang bersumber dari checklist PTN (`checklist.json`) tanpa konteks asal checklist.
5. **Kemudahan interaksi:** Seluruh kartu merupakan `<Sentuh>` `>= 44 pt`; tata letak desktop 2 kolom seimbang (`11-personaA-arah-1280-light.png`).
6. **Feedback sistem:** Saat `Siapkan KTP` diselesaikan dan riset prodi `Informatika` ditambah di `Langkah Saya`, kartu `Langkah berikutnya` dinamis berganti menjadi `"Cari tahu lebih lanjut soal Informatika"` (**Verified**).
7. **Kondisi kosong:** Ketika profil/tujuan belum lengkap, tetap menyajikan kartu `Pilih arahmu` + kartu pintu `Jalur Saya` / `Langkah Saya` (*berguna secara navigasi*).
8. **Kondisi loading:** Menggunakan `PlaceholderMemuat` tenang tanpa flicker tata letak.
9. **Kondisi error:** `hooks/useArahSaya.ts:25` memfilter `403/404` dan menyediakan `<KeadaanGalat>` + `Coba lagi`. Namun `useArahSaya.ts:83-84` memanggil `useTahapanLinimasa()` & `useMapel()` tanpa saklar `enabled`, sehingga siswa kelas 7–11 tetap menembak endpoint tersebut di latar (`audit-047-metrics.json:1221-1223`).
10. **Kekurangan & rekomendasi:** Kaitkan penentuan `Langkah berikutnya` ke pilihan `jalur_minat` siswa (`Bekerja`/`Wirausaha` tidak disuguhi langkah PTN secara default), saring fetch `useTahapanLinimasa`/`useMapel` berdasarkan jenjang/fitur aktif, dan samarkan konsistensi tombol `Pilih arahmu` -> `/jalur-tujuan` bila jalur sudah aktif.

---

## B. Jejak Waktu (`/jejak-waktu`, `JejakWaktuV2.tsx`)

1. **Tujuan fitur:** Menampilkan jadwal/tenggat seleksi secara bertingkat waktu (`Segera <= 30 hari`, `Berikutnya`, `Sudah lewat` terlipat bawaan) tanpa pemicu panik (`0` timer berdetak, `0` warna merah).
2. **Pengguna & kebutuhan:** Terutama siswa kelas 12 jalur SNBP/SNBT/TKA.
3. **Alur penggunaan:** Navigasi `Jejak Waktu` → lihat item aktif atau buka kelompok `Sudah lewat (3)` → atau klik tombol `Langkah Saya` saat jadwal resmi belum terbit.
4. **Kejelasan informasi:** Sangat jujur dalam penandaan sumber (`Dicek 27 November 2026 · snpmb.id (beranda)` pada `13-personaA-jejak-1280-light.png`). **Kelemahan nama:** Istilah *"Jejak Waktu"* terasa seperti arsip masa lalu bagi pelajar; dan pada kelas 12 non-kuliah (SMK Bekerja), pesan kosong mengasumsikan seluruh siswa menunggu pengumuman **SNPMB 2027**.
5. **Kemudahan interaksi:** Akordeon `Sudah lewat (3)` sederhana; pada Mobile, kartu atas `PINTU_TAB_V2` (`21`/`jejak`) meminjam ruang teratas untuk menaut ke `Langkah Saya`.
6. **Feedback sistem:** Konsisten mempertahankan URL & status setelah `reload` (**Verified**).
7. **Kondisi kosong:** Kelas 10–11 (`24-personaD-kelas11-jejak-1280-light.png`) menampilkan kartu kosong + CTA ke `Langkah Saya`; Kelas 12 (`13-personaA-jejak-1280-light.png`) menjelaskan jadwal resmi 2027 belum terbit sambil mempertahankan grup `Sudah lewat (3)` di bawahnya (perbaikan `LANJUT_042`). Namun **`target_pada` dari Tujuan di `Jalur Saya` tidak tampil di sini** (`goalTargetDateAppearsInJejakWaktu: false`).
8. **Kondisi loading:** `PlaceholderMemuat`.
9. **Kondisi error:** `<KeadaanGalat>` + `Coba lagi`.
10. **Kekurangan & rekomendasi:** Evaluasi penamaan/subjudul *"Jadwal Seleksi & Target"*, sertakan tanggal target pribadi siswa (`Tujuan.target_pada`) secara opsional di `Segera`/`Berikutnya`, dan netralkan empty state 2027 agar tidak memaksa konteks SNPMB ke siswa non-kuliah.

---

## C. Langkah Saya (`/langkah-saya`, `LangkahSayaV2.tsx`)

1. **Tujuan fitur:** Mengelola daftar tindakan konkret (`checklist` bertema + `butir_pribadi` riset prodi), bilah progres, dan pencegahan salah hapus.
2. **Pengguna & kebutuhan:** Siswa kelas 12 (TKA/SNBP/SNBT) + kelas 10–11 yang ingin mencari tahu prodi.
3. **Alur penggunaan:** Pilih jalur seleksi (`TKA` / `SNBP` / `SNBT`) → centang langkah selesai → opsional buka `Tambah langkah riset prodi` → pilih prodi → simpan langkah.
4. **Kejelasan informasi:** Kategorisasi (`Berkas`, `Pendaftaran`, `Jalur Pembiayaan`, `Persiapan Ujian`, `Riset Kampus`) jelas beserta catatan sumber (`Saran dari LANJUT untuk persiapan belajar...` di `20-personaB-langkah-390-light.png`). **Kekurangan kritis:**
   - **Di Desktop/Tablet (`14-personaA-langkah-1280-light.png`), judul halaman `<h1>` hilang total** (langsung kalimat subjudul `Satu per satu, sesuai ritmemu.`).
   - Siswa kelas 12 tidak dijelaskan mengapa pilihan filter `Kelas 10` & `Kelas 11` muncul di panel filter, sementara siswa kelas 10–11 tidak mendapat filter maupun checklist sama sekali (`23-personaD-kelas11-langkah-1280-light.png`).
   - Siswa SMK ingin bekerja (`22-personaC-smk-langkah-360-light.png`) dipaksa memilih jalur seleksi PTN atau riset prodi kuliah (`0` dukungan kerja/wirausaha; backend menolak langkah bebas tanpa `prodi_id`).
5. **Kemudahan interaksi:** Filter jalur bersifat lokal per perangkat (`useProfilLokal`). Kontrol `Space` di keyboard Web **gagal memicu radio filter maupun checkbox** (`UX-047-004`). Di Mobile, tombol `Tambah langkah riset prodi` berada di dalam modal/kartu kosong atau bagian bawah.
6. **Feedback sistem:** Optimistic update centang + bilah progres teks (`1 dari 9 selesai` + kalimat tenang `Pelan-pelan, langkahmu terus bertambah.`) dan konfirmasi hapus inline (`Ya, hapus` / `Batal`) mencegah salah ketuk.
7. **Kondisi kosong:** Kelas 10–11 menampilkan maskot + tombol `Tambah langkah riset prodi`; **untuk SMP (`event_sekolah_aktif=0`), tidak ada tombol aksi sama sekali (`null`)**.
8. **Kondisi loading:** `PlaceholderMemuat`.
9. **Kondisi error:** Pesan status kesalahan muat & simpan inline; pembatalan rollback jika request gagal.
10. **Kekurangan & rekomendasi:** Kembalikan `<h1>` di Desktop, perbaiki `Space` pada `Sentuh`, dukung langkah pribadi bebas (non-`prodi_id`), dan sediakan checklist dasar untuk jalur Bekerja, Wirausaha, serta eksplorasi Kelas 10–11.

---

## D. Jalur Tujuan / Jalur Saya (`/jalur-tujuan`, `/jalur-tujuan-tulis`, `JalurSayaV2.tsx`)

1. **Tujuan fitur:** Ruang refleksi dan pencatatan tujuan siswa: memilih 1–3 jalur minat (`Melanjutkan`/`Bekerja`/`Wirausaha`), menyimpan tujuan berversi dengan riwayat perubahan, serta melihat `Perjalananmu`.
2. **Pengguna & kebutuhan:** Siswa yang menentukan target masa depan maupun yang masih mencoba/membandingkan jalur.
3. **Alur penggunaan:** Lihat jalur minat + kartu prodi impian → ketuk `Tulis tujuan` → isi judul, jalur opsional, cerita, target waktu (`YYYY-MM-DD`) → simpan (via tombol/Enter) → ketuk `Ubah` untuk membuat versi ke-2 atau `Tandai tercapai` / `Lihat perubahan`.
4. **Kejelasan informasi:** Konsep riwayat versi + catatan *("Boleh lebih dari satu, dan boleh berubah")* sangat suportif bagi remaja. **Kekurangan kritis:**
   - **Di Desktop/Tablet (`15-personaA-jalur-1280-light.png`), judul `<h1>` `"Jalur Saya"` hilang.**
   - **`Pilihan jalur sedang disiapkan`** muncul permanen karena 3 baris `jalur_minat` masih `draf`.
   - **Janji palsu pada kartu prodi (`19-personaB-jalur-1280-light.png`):** Tertulis `'Prodi impian · Akun & Privasi'`, mengarahkan pengguna ke halaman `/akun` yang ternyata **tidak punya editor prodi**.
   - **Tidak ada tombol hapus/batalkan (`ditinggalkan`)** pada tujuan aktif (hanya `Ubah` dan `Tandai tercapai`).
5. **Kemudahan interaksi:** Mendukung submit `Enter` di kolom target waktu; mendukung rute langsung `/jalur-tujuan-tulis`. Namun format target waktu teks mentah `2027-06-30` rawan galat ketik.
6. **Feedback sistem:** Banner hijau `Tujuanmu tersimpan.` jelas, **tetapi saat dialog menutup, overlay modal `DialogV2` tertinggal semitransparan sesaat menutupi layar** (`19-personaB-jalur-1280-light.png`).
7. **Kondisi kosong:** Jujur dan tenang (`Belum ada tujuan tertulis.` + tombol `Tulis tujuan`), meski ketika baik `jalur_minat` maupun `Tujuan` kosong sekaligus, halaman terasa kosong.
8. **Kondisi loading:** `PlaceholderMemuat`.
9. **Kondisi error:** Validasi judul wajib, validasi tanggal, dan penolakan membuat versi baru bila tidak ada teks yang berubah (pencegahan duplikasi bersih).
10. **Kekurangan & rekomendasi:** Tambahkan `<h1>` di Desktop, hapus/perbaiki rujukan buntu `'Prodi impian · Akun & Privasi'`, tambahkan aksi batalkan/arsipkan tujuan, ganti transisi modal Web agar tidak menyisakan ghost card di atas feedback, dan setujui data `jalur_minat`.

---

## E. Profil Siswa & Pendaftaran (`/daftar`, `/masuk`, `AkunPrivasiV2`)

1. **Tujuan fitur:** Mengumpulkan profil belajar awal (`kelas`, `jenis_sekolah`, `prodi_impian`, opsional `email`) agar fitur dalam aplikasi menyesuaikan konteks siswa.
2. **Pengguna & kebutuhan:** Seluruh pendaftar baru & pengguna yang ingin memperbarui profil ketika naik kelas atau ganti prodi.
3. **Alur penggunaan:** 8–9 langkah di `/daftar` (`DaftarV2`); pasca-login melalui `IsiKelasScreen`/`IsiJenisSekolahScreen` jika kosong.
4. **Kejelasan informasi:** Satu pertanyaan per layar mengurangi beban kognitif (*progressive disclosure*). **Kelemahan:** Tidak dijelaskan di registrasi *mengapa* kelas & jenis sekolah ditanyakan dan di mana bisa diubah kelak; masih menyebut istilah v1 *"centang Daftar Periksamu"*; menanyakan *"prodi impian"* kepada anak SMP & SMK yang belum/tidak mau kuliah; tombol **`Lanjut` dinonaktifkan sebelum memilih** pada langkah usia/ortu sehingga pesan validasi tidak pernah terlihat.
5. **Kemudahan interaksi:** Kembali langkah per langkah bekerja dan mempertahankan isian (`testEmailDeadEnd` membuktikan mundur 5 langkah tetap menjaga seluruh form). Namun tombol `Space` mati pada radio/checkbox, tidak ada show/hide kata sandi, dan **tidak ada fitur edit profil di `AkunPrivasiV2` (`/akun`)** (**UX-047-003, P0/P1**).
6. **Feedback sistem:** Saat `SMTP=false`, mengisi email di Langkah 4 baru ditolak di Langkah 8 akhir (`Buat akun`). Di `/masuk`, `Masuk dengan kode email` juga baru memberi tahu `"belum bisa dipakai sekarang"` setelah siswa mengetik email dan menekan `Kirim kode`.
7. **Kondisi kosong / opsional:** Email dan prodi bersifat opsional (*field wajib vs opsional terlihat di judul*), namun pada ringkasan `Siap membuat akun`, tidak ada tanda untuk mengubah kolom tertentu secara langsung (harus menekan `< Kembali` berulang kali).
8. **Kondisi loading:** Tombol `Buat akun` / `Masuk` menonaktifkan ulang klik sambil mempertahankan label + spinner.
9. **Kondisi error:** Pemetaan galat per kolom + melompat balik ke langkah bersangkutan di `DaftarV2` sangat membantu. Fokus belum berpindah ke input yang error.
10. **Kekurangan & rekomendasi:** Kembalikan editor profil lengkap ke `AkunPrivasiV2` (`nama_tampilan`, `kelas`, `jenis_sekolah`, `prodi_impian`, `gaya_belajar`), beri tahu status `SMTP=false` langsung sebelum pengguna mengetik email, tambahkan toggle lihat sandi, dan perbaiki `Space` keyboard.

---

## F. Akun & Privasi (`/akun`, `/hapus-akun`, `/terima-kebijakan`, `/kebijakan-privasi`)

1. **Tujuan fitur:** Menampilkan ringkasan identitas akun, pengaturan tema tampilan, peninjauan/penerimaan kebijakan privasi, unduh salinan data, keluar sesi, dan penghapusan akun permanen.
2. **Pengguna & kebutuhan:** Siswa & orang tua yang ingin memastikan transparansi dan kendali penuh atas data pribadi.
3. **Alur penggunaan:** Buka `Akun & Privasi` (`Profil Saya` di tab Mobile) → pilih tema (`Ikuti sistem`/`Terang`/`Gelap`), buka kebijakan, klik `Unduh data saya`, `Keluar`, atau masuk `/hapus-akun`.
4. **Kejelasan informasi:**
   - **Kritikal:** Tampilan `/kebijakan-privasi` & `ModalKebijakanV2` merender **`"DRAF — belum berlaku"`** dan **19 placeholder `[ISI: ...]`** mentah (`17-personaA-kebijakan-1280-light.png`, `25-modal-kebijakan-open-1280-light.png`).
   - Penjelasan ekspor terlalu ringkas (`Salinan data akunmu (JSON); isi foto tidak ikut`) dengan jargon `JSON`; di `/hapus-akun` (`18-personaA-hapus-akun-360-light.png`), **bagian penting `YANG_TIDAK_TERHAPUS` (log server, cadangan DB, email terkirim, pesan AI di OpenRouter) hilang dari v2**.
5. **Kemudahan interaksi:** Pemilihan 3 mode tampilan jernih dengan penanda ikon + tulisan `"Aktif"`. Di Mobile `360×800` `/hapus-akun` (`18-personaA-hapus-akun-360-light.png`), tombol bahaya `"Hapus akun permanen"` sedikit terpotong tab bar bawah pada guliran awal; tidak ada tombol tutup di bagian atas `ModalKebijakanV2`.
6. **Feedback sistem:** Konfirmasi ganda hapus akun bekerja aman; ekspor Web langsung menampilkan `"Berkas disiapkan."` usai `.click()` tanpa mengecek apakah unduhan dibatalkan/gagal di WebView.
7. **Kondisi kosong / error:** Email menampilkan `Belum ada`; galat unduh menampilkan tombol `Coba lagi`. Namun `KebijakanV2.tsx:152` menampilkan `error.message` mentah dari server bila `terima` gagal.
8. **Kondisi loading:** Spinner + pesan `Menyiapkan data…`, `Mengeluarkan…`, `Menghapus…` konsisten.
9. **Kesenjangan akun Google/tanpa sandi:** Jika `SMTP=false`, pengguna tanpa sandi lokal tidak bisa menghapus akunnya secara mandiri.
10. **Kekurangan & rekomendasi:** Lengkapi 19 isian legal + review hukum sebelum rilis, kembalikan `YANG_TIDAK_TERHAPUS` & saran unduh ke `HapusAkunV2`, perjelas bahasa awam pada fitur ekspor, pasang tombol `Tutup` persisten di atas `ModalKebijakanV2`, dan tambahkan ruang bawah agar tombol `/hapus-akun` bersih di mobile.

---

## G. Fitur Nonaktif (`DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`)

| Fitur Nonaktif | Tersembunyi di Navigasi? | Ada Tautan/Tombol Aktif? | Perilaku Saat URL Diakses Langsung (`Verified`) |
|---|---|---|---|
| **Jelajah** (`DISCOVER=0`) | Ya (`SidebarV2` & `TabBarV2` bebas dari `/discover*`) | Tidak ada tautan aktif di UI v2 | `finalPath: "/discover"`, menampilkan `+not-found.tsx` Bahasa Indonesia (`Alamat yang kamu buka tidak tersedia atau fiturnya belum diaktifkan.`) dengan 0 request discover (`audit-047-metrics.json:1188-1195`). |
| **Rekam Jejak / Portofolio** (`PORTOFOLIO=0`) | Ya | Tidak ada | `finalPath: "/portofolio"`, menampilkan `+not-found.tsx`, 0 request portofolio (`lines 1196-1202`). |
| **Alat Belajar v1** (`ALAT_BELAJAR=0`) | Ya di `SidebarV2`/`TabBarV2`, **TIDAK bila masuk `/linimasa`** | **YA di `/linimasa`!** `/linimasa` dan `/daftar-periksa` belum ditutup | `/arsip`, `/ngobrol`, `/khusus-smk` mengalihkan ke `/arah-saya`, **tetapi `ArsipScreen` sempat ter-mount (`display: 'none'`) dan menembak `GET /modul`, `/kartu`, `/konten/mapel`!** Sedangkan `/linimasa` & `/daftar-periksa` tidak dialihkan dan merender UI v1 penuh (`lines 1203-1302`). |
