# Rencana checkpoint lokal 01D–03

Dicatat sebelum implementasi 03 pada 16 Desember 2026. Repositori LANJUT - App, branch `lanjut-ui-01b-arah-saya`, HEAD `3df9966e3f217168c35c2fbd81d62589eabc6371`. Indeks kosong. Belum ada otorisasi commit.

[Daftar berkas sebelum perubahan 03](BASELINE-01D-02C.csv) memuat 389 path lokal yang berbeda dari HEAD, termasuk berkas baru, dengan SHA-256 byte asli. Daftar ini membantu memeriksa batas perubahan. Hash tidak menyimpan isi berkas.

1. **Keluarkan Jelajah dari seluruh checkpoint di bawah.** Pertahankan `components/screens/v2/{BidangV2,GridResponsifV2,JelajahV2,JelajahUI}.tsx`. Verifikasi keempat hash sebelum dan sesudah. Pisahkan pula 123 artefak visual-exploration sampai pemiliknya memastikan cakupan.
2. **Fondasi dan 01D.** Periksa 43 berkas fondasi dan tes per hunk. Kelompokkan registry, aset, skrip, token, Teks, navigasi, AppBar, TabBar, LatarLangit, ArahSayaUI, ArahSayaV2 dan maskot beserta tes terkait. Pastikan pemakai Jelajah tetap dapat mengimpor aset dan antarmuka lama. Jangan memasukkan seluruh berkas bersama tanpa pemeriksaan.
3. **02B–02C menurut kelompok.** Pisahkan HalamanLangit, Jalur, Jejak dan Langkah dari Akun, VerifikasiEmail, Profil, tampilan dan Kebijakan. Kelompokkan penyempurnaan 02C dengan komponen konsumennya. Riwayat lokal belum memiliki batas commit 02B ke 02C. Bagi hunk bersama menurut dependensi dan jalankan tes tiap kelompok. Tinjau 205 berkas bukti 01D–02C sebelum memasukkannya ke checkpoint dokumentasi.
4. **03.** Isolasi diff terhadap baseline di atas untuk presentasi autentikasi, pengantar dan gerbang profil. Pisahkan hunk tes yang sudah berubah sebelum 03. Sertakan laporan dan bukti 03 setelah pemeriksaan informasi pribadi.
5. **Hanya setelah izin terpisah.** Gunakan path eksplisit dan pemilihan hunk. Periksa daftar staged, diff staged, TypeScript dan tes pada snapshot tiap kelompok sebelum commit lokal. Hindari staging massal, reset, stash atau pemulihan berkas orang lain. Rencana ini tidak mencakup push, merge atau rilis.

## Pemeriksaan setelah implementasi

Dari 389 berkas di baseline, 387 tetap identik. Keempat hash Jelajah cocok. Dua berkas bersama perlu pemilihan hunk manual.

| Berkas | Pertahankan untuk pekerjaan sebelumnya | Pisahkan untuk 03 |
|---|---|---|
| `server/tests/perbaikan-mode-gelap-039.test.js` | Pemeriksaan Akun, shell dan pemilih tema | Deteksi langit Pengantar dan modal kebijakan dua tema |
| `server/tests/restore-v1-arah-saya.test.js` | Perubahan 01D–02C di luar pembungkus auth | Entri KerangkaV2 dan PengantarV2 pada daftar pembungkus Poppins |

Gunakan [daftar perubahan 03](LAPORAN.md) untuk berkas lainnya. Urutan yang disarankan setelah izin adalah pembuka dan bingkai beserta aset, pemakai pada auth dan gerbang beserta salinan DRAF, tes serta audit antarmuka terkait dalam checkpoint kode yang sama, lalu laporan dan bukti dalam checkpoint dokumentasi. Periksa diff tiap bagian terhadap daftar awal. HEAD masih sama dan indeks masih kosong.

