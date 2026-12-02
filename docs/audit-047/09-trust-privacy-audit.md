# Fase 8 — Audit Trust, Privacy & User Control (`09-trust-privacy-audit.md`)

> **Lingkup:** Audit transparansi pengumpulan data, kelengkapan kebijakan privasi, kontrol pengguna atas ekspor & hapus akun, penyimpanan sesi klien, keamanan transport/header Web, isolasi data antar-pengguna (IDOR), serta desain arsitektur privasi untuk **Parent Companion** & **Counseling Dashboard** masa depan.

---

## 1. Pengumpulan Data Saat Registrasi & Profil

- **Klaim "Jawaban ini tidak disimpan" (`DaftarV2` Langkah 1 usia 18+ — Verified secara kode):**
  - `bentukKirimanDaftar` (`lib/alurMasukV2.ts:265-272`) hanya mengirim `nama_pengguna`, `kata_sandi`, `kelas`, `versi_kebijakan`, serta opsional `jenis_sekolah`, `prodi_impian`, dan `email`. State `usia` dan `orangTuaSetuju` tetap di memori klien dan tidak dikirim ke server.
  - Skema server `daftarSkema` (`server/src/modul/auth/auth.skema.js:45-58`) memakai Zod allow-list tanpa `.passthrough()`.
- **Celah Kritis Gerbang Usia & Konsistensi (`UX-047-008`, Verified):**
  1. **Tanpa rekam jejak audit server:** Server tidak membedakan pengguna yang menyatakan `>= 18` tahun vs `< 18` tahun dengan centang persetujuan orang tua. Klien v1 (`RegisterScreen`) maupun pemanggilan langsung `POST /api/v1/auth/daftar` (di mana `kelas` & `versi_kebijakan` bersifat `.optional()` demi kompatibilitas APK 1.0.0) dapat melewati pertanyaan usia dan orang tua sepenuhnya.
  2. **Bypass oleh Google Sign-In:** Bila `GOOGLE=1` suatu saat dinyalakan, `google.layanan.js:44-76` otomatis membuat akun baru untuk email Google tanpa gerbang usia 18+, tanpa izin orang tua, dan tanpa `versi_kebijakan` (`PromptKebijakan` pasca-login bahkan boleh ditunda via `"Nanti saja"`).
  3. **Dua izin orang tua yang saling bertabrakan:** Siswa `<18` yang sudah mencentang izin orang tua saat daftar dapat mengira orang tuanya sudah menyetujui seluruh platform, padahal di DB kolom `persetujuan.ortu_wali` untuk fitur AI/khusus tetap `false` dan harus diminta lagi lewat sekolah/`/persetujuan-ortu`.
- **Hilangnya Kontrol Edit Profil di Web v2 (`UX-047-003`, Verified):**
  - `AkunPrivasiV2.tsx:62-111` hanya menampilkan `nama_tampilan`, `@nama_pengguna`, dan `email` (tanpa editor `nama_tampilan`, `kelas`, `jenis_sekolah`, `prodi_impian`, `gaya_belajar`, tanpa status izin ortu, dan tanpa ajakan verifikasi email), melanggar janji langsung di `lib/kebijakan-privasi.json:161,171` (`bisa kamu lihat/ubah sendiri di Data Akun`).

---

## 2. Kelengkapan Kebijakan Privasi & Ketidaksesuaian Realitas UI

- **Status Legal & Teks (`UX-047-001`, Verified di Chrome + `periksa-gerbang-rilis.js`):**
  - `docs/persetujuan-teks-rilis.json:3` bernilai `"disetujui": []` (22 pemblokir build rilis).
  - **`19` placeholder `[ISI: ...]`** masih kosong di `lib/kebijakan-privasi.json` (identitas badan pengelola & alamat, keabsahan konfirmasi ortu di app, penyedia SMTP & negara pemrosesan, retensi log, akses DB, lokasi server, penyedia model AI & lokasi, dasar transfer luar negeri, hak cipta modul, mesin pencari, logging OpenRouter, izin ortu akun non-AI, mekanisme DSAR AI, SLA verifikasi ortu, backup & enkripsi server, syarat re-consent ortu, notifikasi ubah kebijakan, kontak resmi / PDP officer).
  - Seluruh 19 placeholder + label **`"DRAF — belum berlaku"`** saat ini tampil mentah kepada pengguna di `/kebijakan-privasi` (`17-personaA-kebijakan-1280-light.png`) maupun `ModalKebijakanV2` (`25-modal-kebijakan-open-1280-light.png`).
- **Ketidaksesuaian Fakta dalam Teks Kebijakan:**
  - `kebijakan-privasi.json:8,161` hanya menyebut izin orang tua *"lewat sekolah"*, padahal aplikasi sudah menyediakan endpoint swadaya `/persetujuan-ortu` (`sumber='konfirmasi_di_app'` tanpa verifikasi identitas).
  - `kebijakan-privasi.json:43-47` belum mencatat penyimpanan lokal baru di perangkat (`lanjut.arah.v2:<id>`, `lanjut.kebijakan.ditunda.v1`, `lanjut.modeTampilan.v2`, `google_nonce`, serta `lanjut_pengantar_dilihat` di `sessionStorage`).
  - `KebijakanV2.tsx:152` menampilkan `terima.error.message` mentah server saat gagal, bukan dipetakan ramah melalui `pesanUntuk()`.

---

## 3. Kontrol Pengguna: Unduh Data & Hapus Akun

### 3.1 Unduh Data (`/pengguna/saya/ekspor`, `UX-047-009` & `UX-047-025`)
- **Sudah Baik:** Endpoint dilindungi `wajibLogin` & `batasDataAkun`, menghapus kolom sensitif `kata_sandi_hash` dan `token_hash`, membatasi total ukuran 30 MB, dan menyertakan tabel profil, tujuan, kemajuan, butir pribadi, persetujuan, serta riwayat sesi/percobaan masuk.
- **Temuan Kebocoran Internal & UX:**
  1. `server/src/modul/data-pengguna/data-pengguna.layanan.js:28-29` memasukkan output mentah `butirBuktiRepo.daftarMilikSendiri` (`rujukan_jenis`, `rujukan_id`) dan `lampiranRepo.daftarSemuaMilikSendiri` (**`nama_tersimpan`** UUID fisik di disk server) ke JSON ekspor, menyalahi komentar kontrak `butir-bukti.layanan.js:29`.
  2. Batas 20.000 baris per tabel (`repo.barisUntukEkspor`) hanya diterapkan ke bagian tabel lama, belum ke `eksporDataV2`/`eksporDiscover`.
  3. Di Web (`hooks/useDataAkun.ts:11-22`), `URL.revokeObjectURL` dijalankan setelah 1.000 ms (potensi race pada file besar) sambil langsung menyatakan `"Berkas disiapkan."`, dan server tidak menyetel `Cache-Control: private, no-store` pada response ekspor.
  4. UI v2 (`lib/akunPrivasiV2.ts:42`) tidak memberi tahu pengguna bahwa log percobaan masuk, sesi aktif/dicabut, dan item soft-delete juga ikut diunduh.

### 3.2 Penghapusan Akun (`/hapus-akun`, `DELETE /pengguna/saya`, `UX-047-009`)
- **Sudah Baik:** Transaksi atomik (`hapusAkunDalamTransaksi` dengan `FOR UPDATE` + `ON DELETE CASCADE` ke 16 tabel + hapus eksplisit `percobaan_masuk`, `kode_otp_email`, `pendaftaran_tertunda`, file disk foto/modul, serta `OPTIMIZE TABLE potongan_modul`), dilindungi password lockout / OTP khusus `tujuan='hapus_akun'`.
- **Temuan Konsen & Operasional:**
  1. **`HapusAkunV2.tsx:76-91` menghilangkan informasi `YANG_TIDAK_TERHAPUS`** (pesan AI yang sudah dikirim ke penyedia OpenRouter, email yang telanjur terkirim, log server, dan cadangan DB otomatis) serta `saranUnduh` yang sebelumnya ada di `HapusAkunScreen.tsx:87-89`.
  2. `badanHapusAkun` diam-diam mengisi string `'HAPUS AKUN SAYA'` hanya berbekal centang `paham`.
  3. Akun Google Sign-In tidak memiliki sandi lokal, sehingga bila `SMTP=false`, pemilik akun Google tersebut **tidak dapat menghapus akunnya sendiri** lewat `/hapus-akun`.
  4. `ON DELETE CASCADE` pada tabel `persetujuan` menghapus jejak historis apakah akun dulu pernah tercatat mendapat izin orang tua untuk AI (`012_persetujuan.sql:31`).
  5. `selesaiHapusAkun()` (`AuthProvider.tsx:165-175`) tidak menghapus kunci `lanjut.kebijakan.ditunda.v1` di `localStorage` (`token.slice(-16)` tertinggal di browser).

---

## 4. Penyimpanan Sesi, Kebocoran PII, & Keamanan Web (`UX-047-002` & `UX-047-020`)

| Aspek | Kondisi Implementasi Aktual | Risiko Teridentifikasi | Kepastian |
|---|---|---|---|
| **Token Web (`Tetap masuk = ON`)** | Bearer token berumur 90 hari (perpanjangan bergulir) + PII `auth_pengguna` disimpan plaintext di `window.localStorage` (`api/penyimpananAman.web.ts:9`). | Jika ada celah XSS di domain Web, token 90 hari dapat diambil alih (*session hijacking*). | **Verified** (kode) |
| **Header Keamanan Hosting Web** | `Dockerfile:31-50` & `docker-compose.yml:61-80` memakai `serve -s dist` tanpa Nginx dan tanpa `Content-Security-Policy`, `X-Frame-Options`, atau `Referrer-Policy` di aplikasi/HTML. | Memperbesar dampak potensi XSS dan clickjacking apabila reverse-proxy luar tidak menambahkannya. | **Verified** (repo) / **Likely** (prod) |
| **Token Web (`Tetap masuk = OFF`)** | Token hanya di memori JS; `reload` `F5` memutus sesi Web (`LANJUT_046`), namun **sesi server 90 hari di `sesi_pengguna` tetap hidup** bila tab ditutup tanpa `Keluar`; dan `Google Login` mengabaikan opsi ini (selalu `tetapMasuk = true`). Selain itu `useTundaKebijakan` tetap menulis potongan token `token.slice(-16)` ke `localStorage`. | Komputer bersama tetap menyimpan jejak jika memakai Google Login atau membiarkan sesi server terbuka. | **Verified** |
| **Fallback Native `SecureStore`** | Bila `SecureStore` error di perangkat Android/iOS (`lib/sesiAman.ts:46-59,82-87`), token diam-diam jatuh ke `AsyncStorage` plaintext (`android:allowBackup="true"`). | Potensi eksposur token pada backup perangkat native bila SecureStore bermasalah. | **Verified** (kode) |
| **Kebocoran Log/URL/Rate Limit** | Deep link Google native membawa `id_token` di query URL (`lib/googleMasuk.ts:10-11`); `util/jalurLog.js` baru membersihkan query string khusus rute `/modul/cari`; `batasDaftar` (`5 req/jam/IP`) berisiko memblokir pendaftaran serentak satu lab komputer sekolah (NAT IP sama). | Risiko log query pada fitur mendatang & friksi onboarding massal di lab sekolah. | **Verified** (kode) |

---

## 5. Isolasi Data Antar-Pengguna (IDOR) — **LULUS (`Verified`)**

Pemeriksaan seluruh rute ber-autentikasi server (`pengguna`, `tujuan`, `kemajuan`, `butir-pribadi`, `ekspor`, `hapus-akun`, `butir-bukti`, `jalur-minat`, `discover`, `kartu`, `modul`, `event-sekolah`, `levelin`, `persetujuan`, `ngobrol`) memastikan:
- Tidak ada endpoint pribadi yang mempercayai ID pengguna dari path/body klien: semua query memakai **`req.pengguna.id`** dari token sesi terverifikasi + Zod allow-list + filter SQL `WHERE ... pengguna_id = ?`.
- Tautan bukti portofolio (`PATCH /tujuan/bukti/:butirId`) memvalidasi kepemilikan **kedua** sumber (`butir_bukti` dan `tujuan`).
- Berkas lampiran foto disimpan di luar direktori publik dan disajikan melalui endpoint auth dengan `Cache-Control: private, no-store`.

---

## 6. Pertimbangan Arsitektur Privasi Masa Depan: **Parent Companion** & **Counseling Dashboard**

> **Prinsip wajib:** Jangan mengimplementasikan kedua fitur sekarang, dan **jangan pernah berasumsi data siswa boleh terbuka otomatis kepada orang tua maupun guru BK** hanya karena hubungan keluarga atau sekolah.

1. **Pisahkan Tegas "Izin Penggunaan Aplikasi (`persetujuan.ortu_wali`)" vs "Izin Berbagi Data (`izin_berbagi_data`)":**
   - Izin orang tua untuk anak menggunakan platform atau AI tidak boleh secara implisit membuka isi tujuan, refleksi, catatan belajar, atau obrolan siswa kepada orang tua/guru.
2. **Kontrol Opt-In Eksplisit & Pairing Diprakarsai Siswa:**
   - Tambahkan peran terpisah di server (`ENUM` selain `'siswa' | 'tim'`, yakni `'orang_tua'` & `'konselor'`) dengan autentikasi & verifikasi identitas tersendiri.
   - Tautan akun pendamping harus dipicu oleh siswa lewat token/kode pairing berumur pendek (*one-time pairing code*), bukan pengaitan otomatis berdasarkan nama sekolah atau email kelas.
3. **Granularitas Berbagi Per Penerima & Klasifikasi Data:**
   - **Data Privat Bawaan (tidak otomatis terlihat pendamping/konselor):** transkrip/pertanyaan `Ngobrol` (tetap tidak disimpan atau berprotokol terpisah), isi refleksi bebas (`refleksi_discover.yang_kurang_menarik`, `profil_eksplorasi.catatan`), `kartu`/`modul` belajar, `event_sekolah`, dan skor kesalahan latihan (mencegah ketakutan siswa menulis jujur).
   - **Data Opsional yang Bisa Dibagikan per Saklar:** ringkasan progres persentase `Langkah Saya`, daftar `jalur_minat` aktif, tujuan tertentu (`tujuan`), serta butir `Rekam Jejak` yang `visibilitas`-nya secara sadar diubah siswa dari `'privat'` ke `'terbatas_ortu'` atau `'terbatas_konselor'`.
4. **Pencabutan Akses Instan, Audit Log, & Cascade:**
   - Sediakan halaman manajemen pendamping di `Akun & Privasi` yang memperlihatkan siapa yang terhubung, kategori apa yang terlihat, **riwayat kapan data diakses (*access log*)**, serta tombol **Cabut Akses** satu klik yang langsung menghentikan akses endpoint server. Pemutusan otomatis juga harus masuk transaksi `DELETE /pengguna/saya` dan tercatat di ekspor JSON.
