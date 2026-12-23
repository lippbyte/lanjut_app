# Inventaris Jelajah untuk 04B

17 Desember 2026. Audit source dan [Jelajah 01](../jelajah-01/LAPORAN.md). Laporan lama merupakan observasi tanggal 10 Desember, bukan jaminan keadaan data saat ini.

| Rute | Implementasi dan aksi |
|---|---|
| /discover | `JelajahV2` memuat kartu dan refleksi melalui `useDataJelajahV2`, menyaring kartu disetujui, membuka rincian dengan parameter kartu, bidang, refleksi dan profil. Loading, kebijakan, kosong, galat dan coba lagi tersedia. |
| /discover-bidang | `BidangV2` membaca parameter bidang dan jalur. Gambaran memuat kegiatan, keterampilan dan tiga jalur. ID tidak dikenal menampilkan belum tersedia dan kembali ke Jelajah. |
| /discover-bidang dengan jalur | Rincian jalur menampilkan seksi, pilihan dan sumber. Tab berpindah jalur. Pilihan menuju rencana. |
| /discover-rencana | `RencanaBidangV2` menghubungkan pilihan bidang dengan tujuan yang mirip atau baru dan langkah. Memuat, galat, validasi, simpan dan selesai ditangani. Selesai menuju Arah Saya atau Langkah Saya. |
| /discover-refleksi | Form refleksi menyimpan atau menghapus jawaban. Validasi, proses dan galat tersedia. |
| /discover-profil | Profil eksplorasi dan riwayat berasal dari data akun. Rute dijaga flag discover. |

Tiga jalur melanjutkan pendidikan, bekerja dan wirausaha dipetakan dari konten bidang. Hubungan ke tujuan diimplementasikan pada `RencanaBidangV2` dan layar tujuan yang tersedia, termasuk `/jalur-tujuan-tulis`. Periksa parameter aktual sebelum mengubah navigasi. Arah Saya mengonsumsi tujuan dan langkah tersimpan, sehingga perubahan alur berisiko memengaruhi beranda.

`EXPO_PUBLIC_DISCOVER` dan `DISCOVER_AKTIF` adalah dua gerbang berbeda. Navigasi v2 dan jalur tujuan memiliki gerbang sendiri. Data Jelajah melalui `hooks/useDiscover.ts`, kartu ditampilkan hanya bila disetujui. Konten bidang dan catatan sumber harus diperiksa pada registry yang dipakai sebelum diklaim final. Laporan lama menyebut konten draf, keadaan server aktual belum diverifikasi.

Empat berkas dilindungi adalah `BidangV2.tsx`, `GridResponsifV2.tsx`, `JelajahV2.tsx`, `JelajahUI.tsx`. Semuanya memiliki perubahan lokal, termasuk JelajahUI yang belum terlacak. Hash cocok dengan baseline 03. Aset yang tersedia di registry `components/v2/aset.ts` mencakup kelinci eksplorasi, langit, laptop, buku, toko digital, kuliner dan benda lain. Penggunaan aset bukan bukti persetujuan isi konten.
