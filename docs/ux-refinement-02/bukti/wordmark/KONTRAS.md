# Kontras wordmark LANJUT tanpa kapsul (VIS03-02)

Riwayat temuan (lihat `docs/redesign-03/ANTIGRAVITY-VISUAL-03-REVIEW.md` dan `docs/redesign-03/VIS03-02-CLOSURE.md`): VIS03-02 menemukan wordmark putih resmi hampir tidak terbaca di atas permukaan terang. Penutupnya di Redesign 04A.1 adalah kapsul biru malam, dan UX Refinement 01 mempertahankannya. Sekarang Product Owner meminta kapsul itu dihapus dan wordmark dibuat transparan pada mode terang, dengan syarat VIS03-02 tidak muncul kembali. Dokumen ini mencatat ukuran kontras setelah kapsul dihapus.

## Kesimpulan

- **Aset resmi** (`assets/lanjut-wordmark.png`, huruf putih) **tidak dapat dipakai transparan di atas permukaan terang.** Median kontras hurufnya 1,00:1 (putih) sampai 1,41:1 (app bar); batas WCAG untuk teks besar dan grafik adalah 3:1. Mengembalikannya ke kapsul adalah satu-satunya jalan bila hanya aset itu yang tersedia.
- Karena itu saya membuat satu **varian turunan** yang hanya mengubah warna (huruf putih menjadi biru malam `#2F5273`, "L" biru muda menjadi `#3E78AE`, garis dalam menjadi `#CDE2F0`). Bentuk, topi, dan kelinci tidak digambar ulang. Median kontras huruf varian: 5,79:1 sampai 8,15:1 pada semua permukaan terang; bagian "L" terburuk (persentil ke-10) 3,31:1 sampai 4,66:1, di atas 3:1.
- Varian ini **[USULAN VARIAN, perlu persetujuan brand dan Product Owner]**. Berkasnya: `assets/lanjut-wordmark-terang.png` dan `assets/logo/lanjut-wordmark-trimmed-terang.png`; skrip penurunannya `scripts/aset-wordmark-terang.py` (dapat diulang, hanya mengubah warna per piksel).
- Mode gelap tetap memakai aset resmi putih. Di atas permukaan gelap yang benar-benar ada di belakangnya (app bar `#1E3761`, sidebar `#16294A`, splash `#0C1B33`) huruf mencapai 11,84:1 sampai 17,21:1 dan bagian "L" terburuk 4,49:1 sampai 6,53:1. Varian biru malam tidak terbaca di sana (1,45:1 sampai 2,11:1), jadi tidak dipakai.
- Kapsul tidak dikembalikan di mana pun. Dua tempat jalur v1 pilot (`components/layout/AppShell.tsx`, `components/screens/auth/AuthUI.tsx`) masih memakai wordmark putih resmi karena jalur itu tidak diubah (lihat laporan bagian 12).

## Metode

`harness/wordmark/kontras-wordmark.py` membaca aset dan menghitung kontras relatif WCAG per piksel padat (alfa 250 atau lebih; piksel campuran di tepi diabaikan) terhadap warna permukaan di belakangnya. Kelas piksel:

- aset resmi: "L" = piksel kebiruan (`b - r > 28`); huruf = bukan kebiruan dan terang (putih); garis = bukan kebiruan dan gelap;
- varian: huruf = `#2F5273`, "L" = `#3E78AE`, garis dalam = `#CDE2F0` (toleransi 12 per kanal).

Yang dilaporkan: **median** kontras kelas huruf, dan **persentil ke-10** kelas "L" (angka terburuk yang masih mewakili bentuknya). Skrip hanya membaca; tidak menulis apa pun.

## Hasil (per piksel)

| Permukaan | Aset resmi: huruf (median) | Aset resmi: "L" (p10) | Varian: huruf (median) | Varian: "L" (p10) |
|---|---|---|---|---|
| App bar (`biruMuda`) `#B4E1EB` | 1,41:1 | 1,87:1 | **5,79:1** | **3,31:1** |
| Langit atas `#D4EEFE` | 1,20:1 | 2,19:1 | **6,78:1** | **3,88:1** |
| Langit bawah `#E4F3F7` | 1,14:1 | 2,32:1 | **7,17:1** | **4,10:1** |
| Halaman `#F4F7FB` | 1,07:1 | 2,45:1 | **7,59:1** | **4,34:1** |
| Putih `#FFFFFF` | 1,00:1 | 2,63:1 | **8,15:1** | **4,66:1** |
| Biru malam `#2F5273` (warna bekas kapsul, bukan permukaan mode gelap) | 8,15:1 | 3,10:1 | 1,00:1 (tidak dipakai) | 1,75:1 (tidak dipakai) |
| Gelap: app bar `#1E3761` (`kepalaAtas`; juga ujung atas langit di halaman publik) | **11,84:1** | **4,49:1** | 1,45:1 (tidak dipakai) | 2,54:1 (tidak dipakai) |
| Gelap: permukaan `#16294A` (sidebar; ujung bawah langit) | **14,48:1** | **5,50:1** | 1,78:1 (tidak dipakai) | 3,10:1 (tidak dipakai) |
| Gelap: halaman `#0C1B33` (splash) | **17,21:1** | **6,53:1** | 2,11:1 (tidak dipakai) | 3,69:1 (tidak dipakai) |

Keluaran mentah: `kontras-wordmark.txt` di folder ini. Nilai permukaan gelap diambil dari `theme/v2/warna.ts` (`warnaGelap`); tidak ada warna baru. Catatan koreksi: versi awal tabel ini memberi label baris `#2F5273` sebagai "mode gelap"; itu warna kapsul lama, bukan permukaan mode gelap, dan baris gelap yang benar ditambahkan di atas.

## Bukti visual

- `aset-asli-di-abu.jpg`, `aset-asli-di-navy.jpg`: aset resmi di atas permukaan terang dan di atas biru malam.
- `aset-terang-di-permukaan.jpg`, `aset-terang-penuh.jpg`, `aset-trimmed-terang-cek.jpg`: varian di atas permukaan yang dipakai aplikasi.
- `banding-<halaman>__<mode>__390x844.jpg`: Selamat Datang, Masuk, Daftar, dan splash, sebelum (kapsul) di kiri dan sesudah (transparan) di kanan, terang dan gelap.

## Batas pernyataan

Angka ini membuktikan kontras per piksel pada warna permukaan yang dipakai di token tema. Itu bukan pengukuran pada layar fisik di bawah cahaya nyata, dan bukan keputusan merek. Keputusan memakai varian turunan ada pada Product Owner dan pemilik merek. Bila varian ditolak, yang tersisa adalah (a) aset resmi berwarna gelap yang disediakan tim merek, atau (b) kapsul. Saya tidak memilih (b) secara diam-diam.
