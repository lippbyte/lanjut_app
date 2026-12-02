# Tahap 7a — Pengujian Fungsional, Autentikasi, Navigasi, & Lintas Fitur (`docs/acceptance-052/04-cross-feature-testing.md`)

> **Lingkup Eksekusi Langsung (Google Chrome Headless via Playwright CDP atas Web `dist/` port `5500` + Backend `lanjut_dev` port `4000`):** seluruh matriks autentikasi (`AUTH-01` s.d. `AUTH-15`), navigasi inti (`Back/Forward`, *direct URL*, *refresh*, `+not-found`, pengalihan saklar nonaktif), serta aliran lintas fitur (`CF-01` s.d. `CF-12`) tanpa galat konsol tak terduga (`0`), tanpa error JS (`0`), tanpa HTTP `5xx` (`0`), dan tanpa panggilan API nonaktif ke `:4000` (`0`).

---

## 1. Matriks Uji Autentikasi & Akun (`AUTH-01` s.d. `AUTH-15`, §5.1)

| ID Uji | Skenario | Hasil | Bukti / Perilaku Teramati |
|---|---|---|---|
| `AUTH-01`, `AUTH-04` | Daftar akun baru tanpa mengisi `prodi_impian` + memilih opsi *Belum tahu* | **Lulus** | `POST /api/v1/auth/daftar` → `201`, langsung masuk ke `/arah-saya` dan menampilkan pesan eksplorasi yang tenang (`AUTH_01_04_signup_belum_tahu: true`) |
| `AUTH-02`, `AUTH-03` | Validasi kolom wajib & alur keyboard di layar Pengantar | **Lulus** | Kontrol tab/enter di pengantar berjalan lengkap (`pengantar_keyboard_ok: true`) |
| `AUTH-05`, `AUTH-07`, `AUTH-09` | Sesi aktif (`tetap_masuk` aktif secara default) tetap bertahan sesudah refresh halaman | **Lulus** | `AUTH_07_09_persist_reload: true` — tetap berada di `/arah-saya` setelah `page.reload()` penuh |
| `AUTH-06` | Penolakan kredensial salah & umpan balik pesan ramah | **Lulus** | `POST /api/v1/auth/masuk` → `401`, UI menampilkan `"Nama pengguna atau kata sandi belum cocok."` (`AUTH_06_invalid_login_msg: true`) |
| `AUTH-08`, `AUTH-15` | Masuk sementara (*ephemeral*) saat `tetap_masuk` dimatikan (`localStorage` bebas token sesi) + refresh menuntut masuk ulang | **Lulus** | Token tetap di memori selama navigasi SPA dan terhapus saat halaman dimuat ulang penuh (`AUTH_08_15_ephemeral_relogin_reload: true`) |
| `AUTH-10` | Token kedaluwarsa/tercabut di `localStorage` | **Lulus** | API membalas `401`, sesi klien otomatis bersih dan pengguna diarahkan ke `/masuk` (`AUTH_10_expired_token_redirect: true`) |
| `AUTH-11` | Kegagalan jaringan / server backend mati saat melakukan permintaan | **Lulus** | Menangkap kegagalan koneksi tanpa layar putih dan menampilkan pesan jaringan ramah (`AUTH_11_backend_down_network_msg: true`) |
| `AUTH-12` | Keluar (`POST /api/v1/auth/keluar`) membersihkan token & sesi browser | **Lulus** | Token terhapus dari penyimpanan dan pengguna dikembalikan ke alur auth (`AUTH_12_logout_clears_token: true`) |
| `AUTH-13` | Mengakses rute terlindungi (`/arah-saya`, dll.) saat belum masuk | **Lulus** | Langsung diarahkan ke `/masuk` / `/daftar` (`AUTH_13_protected_redirect: true`) |
| `AUTH-14` | Menghapus akun permanen via `/hapus-akun` & penolakan login ulang setelah terhapus | **Lulus** | Centang `#centang-paham-hapus` + sandi → `"Hapus akun permanen"` → redirect keluar + percobaan login ulang ditolak (`AUTH_14_delete_and_login_rejected: true`) |

---

## 2. Matriks Konsistensi Lintas Fitur (`CF-01` s.d. `CF-12`, §4.7)

| Kode | Alur Teruji Lintas Layar | Hasil | Bukti Aktual (`verify_052_results.json`) |
|---|---|---|---|
| `CF-01` | Pilihan arah saat registrasi/pengaturan (`Belum tahu`, `Melanjutkan Pendidikan`, `Bekerja`, `Wirausaha`) sinkron ke *Arah Saya*, *Jalur Saya*, & *Langkah Saya* | **Lulus** | `CF_01_arah_consistent: true`; chip di *Arahku* (`Bekerja >`, `Wirausaha >`) mencerminkan pilihan aktif |
| `CF-02` | Multi-jalur (`Bekerja` + `Wirausaha`) dan multi-tujuan aktif sekaligus | **Lulus** | `CF_02_multi_tujuan: true`; kedua kartu tujuan tampil berdampingan di *Jalur Saya* |
| `CF-03`, `CF-04` | Menautkan langkah terkurasi (`langkah_jalur`) & kustom (`langkah_kustom`) ke satu tujuan lalu mencentang 1 selesai → progres tujuan di *Jalur Saya* langsung bertambah | **Lulus** | `PUT /api/v1/butir-pribadi/:id/selesai` (`200`) memperbarui ringkasan kartu tujuan di *Jalur Saya* menjadi `1/2 langkah` (`CF_03_04_linked_step_updates_goal_progress: true`) |
| `CF-05` | Menunda 1 langkah (`Tunda`) memindahkannya ke seksi lipat *Ditunda (1)* dan mengeluarkan dari progres aktif | **Lulus** | `PUT .../tunda` (`200`), `Ditunda (1)` terbuka menampilkan butir (`CF_05_tunda: true`) |
| `CF-06` | Mengaktifkan kembali langkah ditunda (*Aktifkan lagi*) mengembalikannya ke daftar aktif tanpa hilang catatan | **Lulus** | `DELETE .../tunda` (`200`) mengembalikan tombol `Tunda:` di daftar utama (`CF_06_aktifkan_lagi: true`) |
| `CF-07` | Menandai / melepas tanda *Fokus* pada salah satu tujuan aktif (`prioritas`) | **Lulus** | `PATCH /api/v1/tujuan/:id/prioritas` (`200`), label berubah menjadi `Lepas fokus` dan lencana `Fokus` tampil (`CF_07_prioritas_fokus: true`) |
| `CF-08` | Mengubah tujuan (`Ubah`) membuat versi baru (`Riwayat`), lalu *Hentikan* memindahkan tujuan ke arsip *Selesai & dihentikan (1)* | **Lulus** | `POST /tujuan/:id/versi` (`201`), `PATCH /tujuan/:id/status` (`200`, `CF_08_hentikan_masuk_arsip: true`) |
| `CF-09` | Mengaktifkan kembali (*Lanjutkan lagi*) dari arsip mempertahankan seluruh riwayat versi | **Lulus** | Tombol `Riwayat` tetap tersedia & utuh sesudah reaktivasi (`CF_09_lanjutkan_riwayat_utuh: true`) |
| `CF-10` | Mengubah nama profil di *Akun & Privasi* + unduh data JSON (*Unduh data saya*) | **Lulus** | `"Berkas disiapkan."` (`akun_export_ui_ok: true`); sapaan *Arah Saya* berubah menjadi `"Halo, Siswa Multi Jalur 052"` (`CF_10_profil_reflected_di_arah_saya: true`) |
| `CF-11` | Menghapus *prodi impian* (`prodi_id: null`) di modal profil lalu menyimpannya tanpa wajib pilih ulang | **Lulus** | `PATCH /api/v1/pengguna/saya` (`200`) membersihkan `prodi_tujuan` (`CF_11_clear_prodi_ok: true`) |
| `CF-12` | Refresh halaman penuh (`reload`) sesudah seluruh perubahan profil, jalur, tujuan, langkah, & tema | **Lulus** | Data dan tema bertahan persisten di DB & UI sesudah reload (`CF_12_reload_consistent: true`) |

---

## 3. Verifikasi Navigasi, History Browser, & Proteksi Rute Mati (§4.8)

| Uji Navigasi | Hasil | Keterangan Aktual |
|---|---|---|
| Navigasi langsung 5 rute inti (`/arah-saya`, `/langkah-saya`, `/jejak-waktu`, `/jalur-tujuan`, `/akun`) | **Lulus** | Seluruh 5 rute dirender bersih dengan landmark `main` + `navigation` dan 1 `<h1>` per layar |
| Tombol *Back* & *Forward* browser (`page.go_back()`, `page.go_forward()`) | **Lulus** | Kembali dari `/jejak-waktu` ke `/langkah-saya` (`browser_back_ok: true`) dan maju ke `/jejak-waktu` (`browser_forward_ok: true`) |
| Rute fitur Alat Belajar non-MVP (`/arsip`, `/latihan`, `/ngobrol`) | **Lulus** | Teralihkan otomatis ke `/arah-saya` saat `ALAT_BELAJAR=0` (`true`) |
| Rute non-MVP dikeluarkan dari bundel Metro (`DISCOVER=0`, `PORTOFOLIO=0`: `/discover`, `/portofolio`) | **Lulus** | Melalui `metro.config.js`, berkas rute tidak dibundel ke Web sehingga URL menampilkan `+not-found` (`"Halaman tidak ditemukan"`) tanpa membocorkan UI maupun panggilan API |
| Rute tidak dikenal (`/rute-palsu-052`) | **Lulus** | Menampilkan layar `404` `+not-found.tsx` dengan mode Terang/Gelap valid (`not_found_ok: true`) |
| Bebas kesalahan konsol, exception halaman, HTTP 5xx, dan panggilan API fitur mati | **Lulus** | `unexpected_console_errors: 0`, `page_errors: 0`, `http_5xx: 0`, `disabled_api_calls` ke endpoint non-MVP: `0` |
