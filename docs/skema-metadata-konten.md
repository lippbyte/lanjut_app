# Skema metadata konten (LANJUT_092)

**Tanggal:** 2 Des 2026
**Status:** **skema dirumuskan, validator belum dibuat.** `verifikasi-konten` belum diubah. Kode task 092 belum dikerjakan; dokumen ini adalah bagian pertama.
**Dasar:** `LANJUT_DATA_SOURCE_STRATEGY.md` bagian 3, dan kondisi berkas di `server/data-konten/`.

## 1. Field wajib untuk setiap entri

| Field | Wajib | Keterangan |
|---|---|---|
| `url_sumber` atau `sumber` | ya | tautan sumber resmi; tanpa sumber, entri tidak boleh berstatus `terverifikasi` |
| `diperiksa_pada` | ya | tanggal cek manusia, format `YYYY-MM-DD`; `null` hanya untuk status `draf` |
| `berlaku_dari` | ya untuk data berlaku | awal periode; bila tidak ada, tulis `null` dan alasannya |
| `berlaku_sampai` | ya untuk data berlaku | akhir periode; `null` bila belum diketahui |
| `cakupan` | ya | `nasional`, `provinsi`, atau `kota` |
| `status` | ya | salah satu dari empat nilai di bagian 2 |
| `lisensi` | ya untuk gambar dan sumber pihak ketiga | teks lisensi atau `tidak_berlaku` |

## 2. Nilai status

- `draf`: belum diperiksa manusia.
- `belum_diverifikasi`: sudah ditulis, sumber belum dicek manusia.
- `terverifikasi`: manusia sudah membuka sumber, mencatat tanggal, dan menetapkan status. **Model tidak boleh menetapkan nilai ini.**
- `kedaluwarsa`: melewati `berlaku_sampai` atau tidak diperiksa lebih dari periode yang ditetapkan.

Nilai lain ditolak.

## 3. Kondisi berkas saat ini (dicek 2 Des 2026)

| Berkas | Kondisi |
|---|---|
| `jalur-minat.json` | tingkat berkas `belum_diverifikasi`; tiga entri `status_teks: disetujui` (Task 050). Field `status_teks` memakai kosakata lain dan perlu dipetakan. |
| `discover.json` | kartu draf dengan `url_sumber: [ISI: sumber]`. Harus diisi sebelum 095. |
| `linimasa.json` | 3 entri `resmi`, 4 `mockup`, 7 tanpa `diperiksa_pada`. Nilai `resmi` dan `mockup` belum sesuai kosakata di bagian 2. |
| `prodi.json` | ada, tanpa sumber (PD-09). |

Kesimpulan: tidak ada berkas yang memenuhi skema ini sekarang. Pemetaan `status_teks` dan `resmi`/`mockup` ke kosakata baru harus dibuat dengan keputusan, bukan diubah diam-diam.

## 4. Yang belum dibuat

- Validator yang memeriksa field wajib dan nilai status.
- Perluasan `verifikasi-konten` (skrip CLI) untuk memakai skema.
- Tes unit dan sabotase.
- Keputusan PO atas pemetaan kosakata lama ke baru.

## 5. Batas

Validator hanya memeriksa kelengkapan dan kosakata. Ia **tidak** membuktikan bahwa sumber benar. Kebenaran sumber tetap dinilai manusia.
