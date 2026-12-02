# Tahap D — Label, Microcopy & Navigational Clarity (`04-label-microcopy.md`)

> **Sasaran (§8.1):** Menggunakan Bahasa Indonesia yang mudah dipahami siswa SMA/SMK/MA/SMP dengan tingkat literasi digital berbeda, konsisten di seluruh perangkat, bebas jargon yang membingungkan, serta menjaga identitas nama produk K47 sebelum keputusan PO baru.

---

## 1. Audit Istilah, Label Menu, Tombol, & Konsistensi (§8.2–8.3)

| Lokasi Saat Ini | Teks Sekarang | Masalah | Perbaikan Task 049 | Alasan |
|---|---|---|---|---|
| Mobile `TabBarV2` Tab 3 (`lib/navigasiV2.ts`) | `Profil Saya` (buka `/akun`) | Bertentangan dengan judul layar `Akun & Privasi` dan Sidebar Desktop; fitur `/discover-profil` tidak aktif (`DISCOVER=0`). | Ubah menjadi tombol sekunder kanan atas Mobile berlabel **`Akun`** (`aria-label="Akun & Privasi"`), sementara bottom bar memakai 4 pilar (`Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`). | Menyamakan model mental Desktop & Mobile; label jelas sesuai layar `/akun`. |
| Desktop `LangkahSayaV2` & `JalurSayaV2` | *(Tanpa `<h1>`, langsung subjudul)* | Hilangnya judul halaman membuat siswa kehilangan orientasi menu aktif (`before-04`, `before-05`). | Tampilkan **`HeaderLayar` (`<h1>` = `Langkah Saya` / `Jalur Saya`)** beserta ringkasannya. | Orientasi halaman langsung jelas di Desktop & Mobile. |
| `MasukV2` / `DaftarV2` (`lib/alurMasukV2.ts`) | `Tetap masuk di HP ini` / `Matikan bila HP ini dipakai bersama.` | Terasa janggal ketika dibuka di browser laptop atau komputer lab sekolah (`masuk_1280_light`). | **`Tetap masuk di perangkat ini`** / **`Matikan bila perangkat ini dipakai bersama.`** | Netral dan akurat untuk HP, tablet, maupun desktop Web. |
| `KecenderunganV2` (`lib/alurMasukV2.ts`) | `Boleh pilih lebih dari satu.` diikuti langsung oleh `Boleh pilih lebih dari satu · ...` (`Pilihan.tsx`) | Kalimat berulang persis dua baris berturut-turut. | **`Pilih jalur yang sedang kamu pertimbangkan saat ini.`** | Memberi panduan bermakna tanpa pengulangan literal. |
| `JalurSayaV2` kartu prodi (`lib/jalurSayaV2.ts`) | `Prodi impian · Akun & Privasi` (kartu pasif, tak bisa diklik) | Kartu memberi petunjuk ke *Akun & Privasi* tetapi tidak langsung menaut ke `/akun`. | **`Prodi opsional · Ubah di Akun & Privasi`** + **`onPress={() => router.push('/akun')}`**. | Tindakan langsung tanpa harus mencari menu secara manual. |
| `JalurSayaV2` form target (`lib/jalurSayaV2.ts`) | `Contoh: 2027-06-30` | Format `YYYY-MM-DD` sering tertukar dengan kebiasaan Indonesia `DD-MM-YYYY`. | **`Format Tahun-Bulan-Tanggal, mis. 2027-06-30`**. | Mencegah kesalahan pengisian format tanggal target. |
| `AkunPrivasiV2` unduh (`lib/akunPrivasiV2.ts`) | `Salinan data akunmu (JSON); isi foto tidak ikut.` & `Buka di peramban untuk mengunduh.` | Kata *"peramban"* kurang akrab dan perlu kejelasan berkas teks tanpa melewati batas 40 kata/layar. | **`Salinan teks (JSON) data akunmu; foto tidak ikut.`** (`8` kata) & **`Buka lewat browser untuk mengunduh.`** (`5` kata) | Istilah familiar (*browser*), jujur soal konten JSON teks, dan menjaga batas `<= 40` kata (39/40). |
| `HalamanTidakDitemukan` (`lib/responsifV2.ts`) | `Kembali ke halaman sebelumnya` | Konsisten dengan prinsip navigasi kembali kontekstual (§8.3). | Dipertahankan + dipastikan berada di dalam `<ScrollView>` & `<Main>`. | Memastikan pemulihan jelas di semua layar. |

### Catatan Istilah yang Tetap Memerlukan Keputusan PO
- Istilah **"Jejak Waktu"** (berkonotasi masa lalu padahal menampilkan jadwal masa depan seperti *"Jadwal"*) dipertahankan di Task 049 agar tidak mengganti identitas produk K47 tanpa persetujuan PO (`§8.3 #7` & `docs/draf-teks-jejak-waktu-v2.md`). Direkomendasikan untuk tinjauan PO pasca-049.

---

## 2. Evaluasi Empty State (§8.4) & Error/Dead-End Recovery (§8.5)

Setiap keadaan kosong dan kondisi galat wajib memenuhi 4 komponen: **kondisi saat ini**, **alasan singkat**, **tindakan berikutnya**, dan **tombol/tautan yang benar-benar berfungsi**:

| Kondisi | Halaman | Sebelum 049 | Perbaikan Task 049 |
|---|---|---|---|
| **Kelas 10–11 belum punya langkah** | `LangkahSayaV2` | Hanya `Belum ada langkah tersimpan / Simpan langkah saat kamu siap.` | **`Belum ada langkah tersimpan / Simpan langkah atau atur tujuanmu saat kamu siap.`** (`teksTetapLangkahSaya <= 40` kata) + CTA `Tambah langkah riset prodi`. |
| **Siswa SMP saat `event_sekolah=0`** | `LangkahSayaV2` | `aksiKosongLangkahSaya` bernilai `null` & tidak punya riset prodi → kartu kosong tampil **tanpa CTA fungsional** (*dead-end*). | Fallback **`kosongTombolTujuan` (`Buka Jalur Saya`)** menuju `/jalur-tujuan` bila `aksiKosong` & `aksiRisetProdi` kosong agar siswa SMP tidak menemui halaman buntu. |
| **Jadwal 2027 belum diumumkan / kelas 10–11 / SMP kosong** | `JejakWaktuV2` | Sudah jujur mencantumkan alasan & `Dicek ... · snpmb.id`; tombol berbunyi `Langkah Saya`. | Dipertahankan kejelasan & tanggal dinamisnya; tombol `Langkah Saya` tetap fungsional ke `/langkah-saya` (`jejak-waktu-langkah-saya-042.test.js` konsisten). |
| **Kartu jalur minat kosong (`draf`)** | `JalurSayaV2` | `Pilihan jalur sedang disiapkan / Kamu tetap bisa menulis tujuanmu di bawah.` | Menjelaskan alasan & langsung memberi aksi utama **`Tulis tujuan`** di kartu `Tujuanmu`. |
| **Data gagal dimuat (jaringan / timeout)** | Semua layar v2 | Memakai `KeadaanGalat` dengan tombol **`Coba lagi`** yang memanggil `muatUlang()`. | Konsisten dipertahankan; dipastikan setiap tombol `Coba lagi` fokus-able & bersuara alert (`accessibilityRole="alert"`). |
| **Sesi kedaluwarsa (`401`)** | `api/client.ts`, `AuthProvider.tsx`, `MasukV2` | Otomatis membersihkan sesi (`hapusSesiLokal`), mengarahkan ke `/masuk`, & menampilkan kartu `Sesi masuk berakhir. Silakan masuk lagi.` (diverifikasi di 048). | Dipertahankan — jalan pemulihan 1 langkah masuk kembali tanpa membuang pengguna ke halaman rusak. |
| **Fitur tidak tersedia / rute tertutup / 404** | `+not-found.tsx`, `AppShellV2` | `/arsip` dll redirect ke `/arah-saya` (namun sempat menembak API v1); `/linimasa` & `/daftar-periksa` belum tertutup; `+not-found` tidak scrollable. | Hentikan mount anak saat `ruteTertutup`, tutup kebocoran `/linimasa`→`/arah-saya` & `/daftar-periksa`→`/langkah-saya`, dan beri `ScrollView` pada `+not-found.tsx`. |
| **Batas maksimal 40 kata per layar** | `lib/arahSaya.ts`, `lib/jejakWaktuV2.ts`, `lib/langkahSayaV2.ts`, `lib/jalurSayaV2.ts`, `lib/akunPrivasiV2.ts` | Seluruh kamus draf disinkronkan dan dihitung otomatis (`<= 40` kata). | Setiap penyesuaian teks di Task 049 diverifikasi tetap **`<= 40` kata** dan tercatat pada dokumen `docs/draf-teks-*.md` terkait. |
