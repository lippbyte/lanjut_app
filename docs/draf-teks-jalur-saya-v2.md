# Draf Teks Jalur Saya v2 (LANJUT_033)

> **Status: DRAF — belum disetujui Khalifa.**
> **Saklar:** `EXPO_PUBLIC_NAVIGASI_V2` (mati bawaan) bersama `EXPO_PUBLIC_JALUR_TUJUAN` (mati bawaan). Terdaftar di `server/tools/periksa-gerbang-rilis.js` pada entri `navigasi-v2`; profil build mana pun di `eas.json` yang menyalakan `EXPO_PUBLIC_NAVIGASI_V2` akan ditahan selama berkas ini dan `lib/jalurSayaV2.ts` masih bertanda DRAF.
> **Nada:** mengikuti `docs/draf-teks-alur-masuk-v2.md` — pendek, menenangkan, tanpa janji hasil, tanpa tekanan, dan tanpa menyalin teks jalur draf ataupun mengarang deskripsi jalur.
> **Batas kata:** maksimal **40 kata teks tetap per keadaan layar** (di luar data milik siswa dan teks jalur disetujui dari server).

---

## 1. Aturan Keras Penyamaran Jalur (K37, K44, K47)

1. **Hanya jalur berstatus `status_teks === 'disetujui'`** yang boleh menampilkan nama dan `deskripsi_singkat` dari server (`jalurDisetujuiSaja` + `labelJalur` di `lib/jalurSayaV2.ts`). Dokumen ini **tidak** menyalin nama atau deskripsi draf dari `server/data-konten/jalur-minat.json` dan **tidak** mengarang deskripsi jalur baru.
2. **Jalur yang kembali draf** (`jalur_belum_tersedia: true` atau `jalur_minat_id` tidak ada di daftar jalur disetujui) selalu tampil dengan label netral **`Belum bisa dipilih`** dan satu tombol **`Jeda`**.
3. **Id jalur mentah** (mis. `melanjutkan`, `bekerja`, `wirausaha`) **tidak pernah** tampil di layar, judul, label aksesibilitas, pilihan formulir, atau pesan galat.

---

## 2. Daftar Salinan Teks (`TEKS_JALUR_SAYA_V2` di `lib/jalurSayaV2.ts`)

| Kunci | Teks DRAF | Keterangan pemakaian |
|---|---|---|
| `judul` | `Jalur Saya` | Judul layar di bilah atas v2 (`/jalur-tujuan`, K47) |
| `ringkasan` | `Boleh lebih dari satu.` | Subjudul tenang di atas pilihan jalur |
| `penandaDipilih` | `Dipilih` | Penanda tertulis pada kartu jalur yang sedang aktif (mendampingi ikon centang, bukan hanya warna) |
| `petunjukKetukPilih` | `Ketuk untuk memilih jalur ini` | Petunjuk pembaca layar pada kartu jalur yang belum dipilih |
| `petunjukKetukJeda` | `Ketuk untuk menjeda jalur ini` | Petunjuk pembaca layar pada kartu jalur yang sedang dipilih |
| `lihatPanduan` | `Panduan` | Tombol membuka jendela panduan dan langkah awal jalur (`TEKS_PANDUAN_JALUR_V2`) |
| `jalurBelumTersedia` | `Belum bisa dipilih` | Satu-satunya label netral untuk jalur yang belum disetujui / kembali draf |
| `jalurDrafKeterangan` | `Sedang disiapkan kembali.` | Keterangan singkat pada kartu pilihan siswa yang jalurnya kembali draf |
| `jeda` | `Jeda` | Label tombol menjeda pilihan jalur yang kembali draf |
| `labelAksiJedaDraf` | `Jeda jalur yang belum tersedia` | Label aksesibilitas tombol Jeda pada kartu jalur draf |
| `kosongJalurJudul` | `Pilihan jalur belum tersedia` | Judul keadaan kosong saat belum ada jalur disetujui (bersama maskot di lingkaran `latarMaskot`) |
| `kosongJalurTeks` | `Kamu bisa lanjut tanpa memilih sekarang. Kamu tetap bisa menulis tujuanmu di bawah.` | Kalimat penjelas keadaan kosong jalur |
| `tujuanJudul` | `Tujuanmu` | Judul seksi tujuan tertulis siswa |
| `kosongTujuanTeks` | `Belum ada tujuan tertulis.` | Kalimat tenang saat siswa belum menulis tujuan |
| `tulisTujuan` | `Tulis tujuan` | Tombol membuka isian tujuan pertama |
| `tambahTujuan` | `Tambah tujuan` | Tombol teks membuka isian tujuan tambahan saat sudah ada tujuan |
| `ubahTujuan` | `Ubah` | Tombol pada kartu tujuan aktif untuk membuat versi baru |
| `aksiLangkah` | `Langkah` | Tombol pintas menuju Langkah Saya tersaring untuk tujuan tersebut |
| `aksiFokus` | `Fokus` | Tombol menandai tujuan sebagai fokus utama (`prioritas: true`) |
| `lepasFokus` | `Lepas fokus` | Tombol melepas penanda fokus utama pada tujuan |
| `lencanaFokus` | `Fokus` | Lencana teks pendamping ikon bintang untuk tujuan prioritas |
| `tandaiTercapai` | `Selesai` | Tombol menandai tujuan aktif telah tercapai |
| `hentikanTujuan` | `Hentikan` | Tombol memindahkan tujuan aktif ke arsip `ditinggalkan` |
| `lanjutkanLagi` | `Lanjutkan lagi` | Tombol mengaktifkan kembali tujuan berstatus `ditinggalkan` |
| `arsipJudul` | `Selesai & dihentikan` | Judul lipatan tujuan yang telah tercapai atau dihentikan |
| `lihatRiwayat` | `Riwayat` | Tombol membuka daftar versi lama tujuan (bernomor & berjam seperti 026) |
| `tutupRiwayat` | `Tutup riwayat` | Tombol menutup daftar versi lama tujuan |
| `targetAwalan` | `Target` | Awalan tanggal target tujuan, mis. `Target 30 Juni 2027` |
| `prodiKeterangan` | `Prodi opsional · Ubah di Akun & Privasi` | Keterangan kartu dapat-ditekan `prodi_impian` menuju Akun & Privasi (hanya tampil bila relevan) |
| `prodiBelumTersedia` | `Prodi pilihan` | Label cadangan aman bila nama `prodi_impian` kosong |
| `perjalananJudul` | `Perjalananmu` | Judul seksi terlipat catatan perjalanan pilihan & tujuan |
| `perjalananKosong` | `Riwayat pilihanmu akan tercatat di sini.` | Teks saat bagian Perjalananmu dibuka tetapi belum ada peristiwa |
| `formJudulBaru` | `Tulis Tujuan` | Judul modal/layar saat membuat tujuan baru |
| `formJudulUbah` | `Ubah Tujuan` | Judul modal/layar saat memperbarui tujuan berversi |
| `formCatatanVersi` | `Versi lama tetap tersimpan di riwayatmu.` | Catatan tenang di atas formulir ubah tujuan |
| `labelJudul` | `Tujuan` | Label kolom judul tujuan (`maks 200 karakter`) |
| `labelJalur` | `Jalur (opsional)` | Label kelompok pilihan jalur terkait tujuan |
| `tanpaJalur` | `Belum terkait jalur` | Pilihan radio tujuan tanpa kaitan jalur |
| `labelUraian` | `Cerita singkat (opsional)` | Label kolom uraian tujuan (`maks 2000 karakter`) |
| `labelTarget` | `Target waktu (opsional)` | Label kolom tanggal target |
| `petunjukTarget` | `Ketuk untuk memilih tanggal.` | Petunjuk di bawah label target (Core Journey 01: pemilih tanggal menggantikan ketikan; format lama dihapus) |
| `bersihkanTarget` | `Kosongkan` | Tombol menghapus tanggal target di formulir |
| `jalurBelumDipilih` | `belum dipilih` | Keterangan di kartu tujuan bila jalur yang ditandai pada tujuan belum dipilih siswa (Core Journey 01) |
| `pilihJalurIni` | `Pilih jalur ini` | Tombol di kartu tujuan; jalur baru terpilih saat siswa mengetuknya (Core Journey 01) |
| `labelPrioritas` | `Jadikan fokus utama` | Kotak centang sukarela prioritas di formulir tujuan |
| `simpan` | `Simpan` | Tombol simpan tujuan |
| `batal` | `Batal` | Tombol menutup formulir tanpa menyimpan |
| `berhasilSimpanJalur` | `Pilihan jalur tersimpan.` | Umpan balik hangat 1 kalimat sesudah memilih jalur |
| `berhasilJedaJalur` | `Jalur dijeda.` | Umpan balik hangat 1 kalimat sesudah menjeda jalur |
| `berhasilSimpanTujuan` | `Tujuanmu tersimpan.` | Umpan balik hangat 1 kalimat sesudah menyimpan tujuan |
| `berhasilFokus` | `Fokus tujuan diperbarui.` | Umpan balik sesudah mengubah fokus tujuan |
| `berhasilTercapai` | `Tujuan ditandai tercapai.` | Umpan balik hangat 1 kalimat sesudah menandai tujuan tercapai |
| `berhasilHentikan` | `Tujuan dihentikan dan masuk arsip.` | Umpan balik sesudah menghentikan tujuan |
| `berhasilAktifkan` | `Tujuan diaktifkan kembali.` | Umpan balik sesudah mengaktifkan kembali tujuan dari arsip |
| `memuatLabel` | `Memuat Jalur Saya` | Label pembaca layar pada kerangka memuat |
| `fiturMatiJudul` | `Fitur ini belum tersedia` | Judul saat server mengembalikan 404 (saklar server mati) |
| `fiturMatiTeks` | `Coba buka kembali nanti.` | Keterangan saat fitur di server belum dinyalakan |
| `perluKebijakanJudul` | `Terima kebijakan privasi dulu` | Judul saat kebijakan privasi terkini belum disetujui |
| `perluKebijakanTeks` | `Setelah itu kamu bisa memakai fitur ini.` | Keterangan pengarah ke penerimaan kebijakan |
| `bacaKebijakan` | `Baca kebijakan` | Tombol menuju `/terima-kebijakan` |
| `galatJudul` | `Belum bisa memuat data` | Judul `KeadaanGalat` |
| `galatPesan` | `Periksa sambunganmu, lalu coba lagi.` | Pesan `KeadaanGalat` |
| `cobaLagi` | `Coba lagi` | Tombol muat ulang pada `KeadaanGalat` |
| `tidakDitemukanJudul` | `Tujuan tidak ditemukan` | Judul di `/jalur-tujuan-tulis?id=...` bila id bukan versi aktif terkini |
| `tidakDitemukanTeks` | `Mungkin sudah diperbarui ke versi baru.` | Keterangan tenang saat id tujuan lama dibuka langsung |
| `kembaliKeJalur` | `Kembali` | Tombol kembali ke `/jalur-tujuan` |
| `konfirmasiSelesai` | `Tandai tujuan ini selesai?` | Konfirmasi sebaris sebelum menandai tujuan tercapai (LANJUT_051) |
| `konfirmasiHentikan` | `Hentikan tujuan ini?` | Konfirmasi sebaris sebelum mengarsipkan tujuan (LANJUT_051) |
| `yaSelesai` | `Ya, selesai` | Konfirmasi menandai tujuan tercapai |
| `yaHentikan` | `Ya, hentikan` | Konfirmasi mengarsipkan tujuan |

Teks pemilih tanggal (`TEKS_PEMILIH_TANGGAL`, `lib/pemilihTanggal.ts`, Core Journey 01), semuanya DRAF:

| Kunci | Teks |
|---|---|
| `belumDipilih` | `Belum dipilih` |
| `tahun` / `bulan` / `tanggal` | `Tahun` / `Bulan` / `Tanggal` |
| `tahunSebelumnya` / `tahunBerikutnya` | `Tahun sebelumnya` / `Tahun berikutnya` |
| `tutup` | `Tutup` |

> **Catatan label status tujuan v2 (perbaikan kecil di LANJUT_034):** khusus di Jalur Saya v2 (`LABEL_STATUS_TUJUAN_V2`), status tujuan aktif memakai label **`Aktif`** (sementara v1 di `lib/jalurTujuan.ts` tetap **`Sedang dikejar`** tanpa diubah). Label status lain (`Tercapai`, `Sudah diperbarui`, `Ditinggalkan`), format riwayat versi (`Versi ke-<nomor> (<tanggal> pukul <jam>): <judul>`), kalimat peristiwa perjalanan, serta pesan validasi dan kode galat server (`GALAT_ISIAN_TUJUAN`, `pesanGalatJalurTujuan`) memakai ulang fungsi yang sudah tercatat DRAF di `docs/draf-teks-jalur-tujuan.md`.

---

## 3. Hitungan Kata Teks Tetap per Keadaan Layar (`teksTetapJalurSayaV2`)

- **Keadaan siap berisi lengkap** (judul + ringkasan + lencana `Dipilih` + kartu draf `Belum bisa dipilih` + `Jeda` + `Tujuanmu` + keterangan prodi + status + `Target` + `Ubah` + `Tandai tercapai` + `Lihat perubahan` + `Tambah tujuan` + `Perjalananmu`): **`32 kata`** (`≤ 40`).
- **Keadaan belum ada jalur disetujui (`kosong_jalur`)**: **`32 kata`** (`≤ 40`).
- **Formulir tulis/ubah tujuan (`form_tujuan`)**: **`27 kata`** (`≤ 40`).
- **Keadaan galat (`galat`)**: **`20 kata`** (`≤ 40`).
- **Keadaan perlu kebijakan (`perlu_kebijakan`)**: **`15 kata`** (`≤ 40`).
- **Keadaan fitur server mati (`fitur_mati`)**: **`10 kata`** (`≤ 40`).
