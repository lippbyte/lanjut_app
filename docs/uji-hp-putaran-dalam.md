# Uji HP putaran dalam (belum dilakukan)

**Status:** rencana. **Uji ini belum dilakukan.** Jangan menulis "sudah diuji di HP" sebelum lembar hasil terisi dengan perangkat nyata.
**Batas:** Expo Go tidak membuktikan perilaku APK (izin native dan penyimpanan aman versi build). Hasil Expo Go harus dibaca dengan batas itu.

## 1. Persiapan
- Jalankan server dev dan Expo dari PowerShell dengan `--clear`. Langkah dasar ada di `docs/uji-hp-expo-go.md`; tidak disalin ulang di sini.
- HP dan komputer harus berada di jaringan yang sama.
- Gunakan **akun dummy**. Jangan memakai data siswa sungguhan.
- Isi `EXPO_PUBLIC_API_URL` dengan alamat server dev, bukan `ISI_URL_SERVER_PENGUJI`.

## 2. Putaran A: meniru profil `tester-v2`
Saklar sesuai `eas.json` profil `tester-v2`: `NAVIGASI_V2`, `ALUR_MASUK_V2`, `MODE_GELAP`, `KELOLA_DATA_AKUN`, `JALUR_TUJUAN` menyala; `PORTOFOLIO`, `DISCOVER`, `ALAT_BELAJAR`, `GALERI_KOMPONEN`, `MIKROFON_NGOBROL` mati.

## 3. Putaran B: semua saklar fitur menyala
**Hanya untuk orang dewasa dengan data dummy.** Tujuannya menguji kamera, foto, dan Jelajah yang tidak ikut Putaran A.

## 4. Daftar periksa
Setiap butir satu kalimat dengan hasil yang diharapkan.

- [ ] Alur daftar termasuk gerbang usia dan konfirmasi orang tua berjalan tanpa galat.
- [ ] Masuk dan keluar berfungsi.
- [ ] Token bertahan setelah aplikasi ditutup lalu dibuka lagi (K55).
- [ ] Mode terang, gelap, dan mengikuti sistem berfungsi.
- [ ] Huruf besar di pengaturan OS tidak memotong tombol atau teks penting.
- [ ] Pembaca layar (TalkBack/VoiceOver) membacakan Arah Saya, Jejak Waktu, Langkah Saya, dan Akun & Privasi.
- [ ] Jejak Waktu menampilkan keadaan kosong yang jujur untuk SMP, kelas 10–11, dan kelas 12.
- [ ] "Tambah langkah riset prodi" menampilkan butir sampai muncul.
- [ ] Ekspor dan hapus akun berhasil dengan akun dummy.
- [ ] (Putaran B) Kamera mengambil foto.
- [ ] (Putaran B) Memilih foto dari galeri, termasuk HEIC di iOS.
- [ ] (Putaran B) Berbagi berkas lewat `expo-sharing`.
- [ ] (Putaran B) Mikrofon di Ngobrol meminta izin dengan benar.

## 5. Batas laju API
Batas: 300 permintaan per 15 menit. Bila muncul galat batas laju, tunggu sebelum mencoba lagi. Jangan mengulang dengan cepat.

## 6. Lembar hasil
| Butir | Perangkat dan versi OS | Lulus / Gagal | Catatan | Tangkapan layar |
|---|---|---|---|---|
| | | | | |

Tempel lembar ini kembali ke chat setelah uji.
