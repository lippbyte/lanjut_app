# Kelompok 3 · Inventaris rute dan gerbang

Audit awal 16 Desember 2026. Profil pilot sesuai [Kelompok 2](../redesign-02/KELOMPOK-2-LAPORAN.md) dengan navigasiV2, alurMasukV2, modeGelap, jalurTujuan dan discover. Saklar lain tetap. Lihat [rencana checkpoint](RENCANA-CHECKPOINT.md).

| Pintu masuk | Perilaku dari kode |
|---|---|
| `/` | `PembukaKelinci` menunggu kesiapan dengan waktu minimum 800 ms di pilot. Lapisan ini tidak punya URL. `app/index.tsx` memakai `ruteAwalApp`. Pilot menuju `/arah-saya`, lalu penjaga grup aplikasi mengarahkan sesi keluar ke `/masuk`. |
| `/masuk` dan `/daftar` | Grup auth menunggu pemulihan sesi. Pengantar tampil saat dibuka tanpa sesi. Di web, tab yang sudah melihat pengantar dan tautan langsung ke daftar melewatinya. Mulai memilih Daftar, Saya sudah punya akun memilih Masuk, Lewati menjaga tujuan semula. Tiga halaman geser adalah keadaan komponen. |
| `/masuk` | Nama pengguna dan sandi atau permintaan kode email, verifikasi enam angka, kirim ulang dan ganti email. Tidak ada rute lupa sandi terpisah. Tetap masuk dipilih pengguna. Sesi berakhir dan akun terhapus punya keterangan sendiri. |
| `/daftar` | Tujuh tahap utama. Usia, akun, email opsional, privasi, jenjang, kelas, ringkasan. Belum 18 menyisipkan persetujuan orang tua/wali. Kelas 10–12 menyisipkan jenis sekolah. Email terisi memerlukan verifikasi kode. Pilihan prodi lama tidak ada dalam `langkahDaftar`. |
| `/masuk-google` | Callback publik di luar grup. Tombol hanya tersedia sesuai konfigurasi Google. Ekspor QA lokal tidak memuat kredensial penyedia. Validasi hasil, nonce, pembersihan fragmen dan login menggunakan alur lama. Kegagalan dapat kembali ke Masuk. |
| `(app)/_layout` | Setelah login atau pemulihan sesi, sandi baru wajib jika ditandai. Berikutnya kelas dan jenis sekolah bila belum lengkap. Akses `/akun` dikecualikan dari gerbang kelas dan jenis saja. Keluar tetap tersedia. Ini lapisan layar tanpa URL baru. |
| Gerbang arah | `useTanyaArahV2` memeriksa akun, tanda lokal dan jalur aktif. Pilihan bisa jamak. Belum tahu bersifat eksklusif dan tidak mengirim jalur. Daftar kosong bisa dilanjutkan. Gagal memuat daftar menyediakan coba lagi atau lanjut dulu. Gagal membaca pilihan lama tidak dianggap belum memilih. Komponen yang sama dipakai dialog Arah Saya. |
| Persetujuan dan tujuan | Setelah gerbang, prompt versi kebijakan hanya bila diperlukan dan di luar `/terima-kebijakan`. `/kebijakan-privasi` publik dan `/terima-kebijakan` terproteksi tetap milik Kelompok 2. Baca lengkap saat daftar membuka modal. `/persetujuan-ortu` terpisah dari konfirmasi lokal usia. Pilot berakhir di `/arah-saya`. |
| Pemulihan | AuthProvider membaca sesi lokal, memulihkan profil, lalu memeriksanya lewat `/auth/saya`. Respons 401 yang mengakhiri sesi kembali ke Masuk. Kegagalan jaringan pemeriksaan profil tidak otomatis menghapus sesi. |

Rute masuk dan pendaftaran lama serta onboarding cerita dipertahankan untuk konfigurasi v1. Pengaturan fitur, penyimpanan sesi, izin, payload dan urutan gerbang tidak diubah.
