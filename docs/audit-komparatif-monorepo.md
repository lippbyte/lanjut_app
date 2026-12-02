# Audit komparatif monorepo `lanjut-app` dan `lanjut_app` (LANJUT_087)

**Tanggal:** 2 Des 2026
**Sifat:** read-only. **Tidak ada berkas yang dipindah atau diarsipkan.** Repo lama tidak dihapus.
**Dasar:** `lippbyte/lanjut_app` `main` `1c525f6`; `lippbyte/lanjut-app` HEAD `4ae0722` (20 Nov 2026), working tree bersih.

## 1. Inventaris berkas yang dilacak

| Lokasi di monorepo | Berkas dilacak | Status di `lanjut_app` |
|---|---|---|
| `LANJUT_App/` (salinan aplikasi) | 422 | salinan tertinggal; `lanjut_app` memuat 1144 berkas dilacak |
| `MVP-PWA/` | 51 | tidak ada di `lanjut_app` (referensi sekunder PD-02) |
| `LandingPage/` | 26 | tidak ada di `lanjut_app` |
| `landing/` | 92 | tidak ada di `lanjut_app` |
| `docs/` | 156 | sebagian sudah ada di `lanjut_app/docs`; belum dicocokkan per berkas |
| `diagrams/` | 14 | tidak ada di `lanjut_app` |
| `assets/` | 3 | tidak ada di `lanjut_app` |
| `design/` | 1 | tidak ada di `lanjut_app` |
| `LANJUT UI mockups/` | 31 | tidak ada di `lanjut_app` |
| `Wireframe-low fidelity/` | 9 | tidak ada di `lanjut_app` |
| `task/` | 0 (tidak dilacak) | folder tidak ada di disk |

Total monorepo: 806 berkas dilacak.

## 2. Selisih `LANJUT_App/` terhadap `lanjut_app`

Perbandingan `diff -rq` antara `LANJUT_App/` dan root `lanjut_app`: 320 entri berbeda. Sebagian besar karena versi berkas yang berbeda, bukan berkas yang hilang.

**Hanya ada di monorepo (perlu keputusan sebelum arsip):**

| Berkas | Catatan |
|---|---|
| `LANJUT_App/.env.docker.example` | contoh env Docker; isi tidak diperiksa lebih jauh (jangan membuka `.env` nyata) |
| `LANJUT_App/server/src/modul/sinkron/` (`sinkron.layanan.js`, `sinkron.repo.js`, `sinkron.rute.js`, `sinkron.skema.js`) | modul sinkron, sekitar 600 baris bersama tesnya. **Tidak dipakai di `main`.** Riwayat: menyentuh commit `72f4069` (LANJUT_083). |
| `LANJUT_App/server/tests/sinkron.test.js` dan `sinkron-lintas-akun.test.js` | tes untuk modul sinkron |

**Keputusan yang dibutuhkan:** modul `sinkron` diadopsi ke `lanjut_app`, atau diarsipkan sebagai referensi saja. Keputusan ini tidak boleh dibuat oleh audit.

## 3. Ketergantungan tes pada monorepo

Suite tes di `lanjut_app` membaca berkas yang hanya ada di monorepo (lihat `docs/baseline-090.md`). Contoh: `MVP-PWA/`, `LandingPage/`, dan salinan teks. Akibatnya, arsip monorepo tanpa pemindahan membuat tes ini gagal. Ini harus ditangani sebelum arsip: pindahkan berkas yang dibutuhkan, atau ubah tes agar tidak membacanya.

## 4. Rencana pemindahan (usulan, belum disetujui)

| Item | Tujuan | Syarat |
|---|---|---|
| `MVP-PWA/` | tetap tersedia sebagai referensi sekunder PD-02 | dipindah ke `lanjut_app` atau dibuat tautan tertulis |
| `LandingPage/`, `landing/` | keputusan terpisah (PD-16 poin 4): tetap di repo landpage atau diserap | keputusan PO |
| `diagrams/`, `assets/`, `design/`, `LANJUT UI mockups/`, `Wireframe-low fidelity/` | dokumen desain | pindah atau arsip baca-saja dengan indeks |
| `docs/` (monorepo) | dicocokkan per berkas dengan `lanjut_app/docs` | belum dilakukan |
| `LANJUT_App/` | dibuang setelah diverifikasi: semua berkas unik sudah dipindah | verifikasi hitung berkas |
| `.env.docker.example` | dipindah bila masih dibutuhkan | tanpa isi rahasia |
| `sinkron/` | keputusan adopsi atau arsip | keputusan PO |

## 5. Yang belum diperiksa

- Riwayat git monorepo (commit penting yang belum ada di `lanjut_app`) belum ditelusuri per direktori.
- Isi `docs/` monorepo belum dicocokkan per berkas.
- Perbandingan isi per berkas untuk 320 entri yang berbeda belum dilakukan.

## 6. Kondisi arsip

Belum ada arsip. Monorepo tetap aktif. Syarat arsip (PD-16): audit disetujui PO, dan semua item di bagian 2 dan 4 sudah berstatus aman.
