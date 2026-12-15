# Manifest referensi visual (terkoreksi), LANJUT-UI-REDESIGN-01C

Disusun 15 Desember 2026 untuk Product Owner dan siapa pun yang mengerjakan Fase 2 sampai 5. Versi mesin: `MANIFEST-REFERENSI-VISUAL.json`.
Sumber: paket `LANJUT_Visual_References_v1/LANJUT_UI_Visual_References_v1` (11 PNG dan `README.md`) di folder induk repo.
**Paket itu tidak diubah dan tidak diganti nama.** Manifest ini yang menjadi rujukan; nama berkas di paket tidak boleh dipakai untuk menentukan layar.

## 1. Cara memeriksa

Setiap gambar dibuka dan dibaca satu per satu. Kolom "Isi sebenarnya" memakai judul yang tertulis di dalam gambar. Rute dan saklar diambil dari kode
(`app/(app)/*.tsx`, `lib/navigasiV2.ts`, `lib/fiturApp.ts`), bukan dari perkiraan. Gambar adalah **konsep visual**; keberadaannya tidak membuktikan fitur ada
(`README.md` paket, butir "Intent" dan guardrail 4).

Hasil: **5 dari 11 berkas cocok dengan namanya** (00, 01, 05, 09, 10). **6 berkas berisi layar lain** (02, 03, 04, 06, 07, 08).

## 2. Pemetaan

| Berkas | Isi sebenarnya | Cocok? | Layar nyata (rute) | Status fitur di kode | Fase |
|---|---|---|---|---|---|
| `00_exploration_board` | Papan tiga arah: A Refined v1, B Editorial Explorer, C Living Companion, dan panel Brief | ya | bukan layar | pembanding arah; arah C diterima PO | tidak ada |
| `01_arah_saya` | Arah Saya | ya | `/arah-saya` | aktif (v2, selalu ada) | 1 |
| `02_jelajah` | **Level-In** ("Ayo, Belajar Bersama!") | **tidak** | `/level-in` | tertutup: saklar `alatBelajar` mati, dialihkan ke `/arah-saya` | 4 |
| `03_detail_bidang` | **Arsip Belajar** | **tidak** | `/arsip` | tertutup: saklar `alatBelajar` mati | 4 |
| `04_jalur_saya` | **Detail Bidang** (Teknik Informatika) | **tidak** | `/discover-bidang` | sebagian: saklar `discover`; `BidangV2` punya perubahan Jelajah belum di-commit | 3 |
| `05_langkah_saya` | Langkah Saya | ya | `/langkah-saya` | aktif (v2, selalu ada) | 2 |
| `06_tulis_tujuan` | **Jelajah** ("Temukan Minat, Jalur, dan Peluang") | **tidak** | `/discover` | sebagian: saklar `discover`; `JelajahV2` punya perubahan Jelajah belum di-commit | 3 |
| `07_level_in` | **Jalur Saya** | **tidak** | `/jalur-tujuan` | sebagian: saklar `jalurTujuan` | 2 |
| `08_arsip_belajar` | **Tulis Tujuan** | **tidak** | `/jalur-tujuan-tulis` | sebagian: saklar `jalurTujuan` | 2 |
| `09_rekam_jejak` | Rekam Jejak (tab bawah bertulis "Portofolio") | ya | `/portofolio` | sebagian: saklar `portofolio` (mati di peluncur uji) | 4 |
| `10_ngobrol_konsep_belum_aktif` | Ngobrol dengan AI LANJUT | ya | `/ngobrol` | tertutup: `alatBelajar` mati; terkunci bila `boleh_pakai_ai` belum disetujui; mikrofon lewat saklar `mikrofonNgobrol` | 5 |

Saklar peluncur uji (`npm run android:jelajah`): **nyala** `navigasiV2`, `alurMasukV2`, `modeGelap`, `jalurTujuan`, `discover`; **mati** `portofolio`, `kelolaDataAkun`, `alatBelajar`, `mikrofonNgobrol`, `galeriKomponen`.

### Pasangan yang paling berbahaya bila nama dipercaya

| Bila orang membaca nama | Padahal gambarnya | Akibat salah |
|---|---|---|
| `02_jelajah` | Level-In | Jelajah (Fase 3) dirancang dari layar belajar dengan streak dan modul karangan |
| `07_level_in` | Jalur Saya | Jalur Saya (Fase 2) tidak punya acuan, Level-In dikira punya "tahap jalur" |
| `03_detail_bidang` | Arsip Belajar | Detail bidang dirancang sebagai daftar berkas |
| `08_arsip_belajar` | Tulis Tujuan | Arsip dirancang sebagai formulir tujuan |
| `04_jalur_saya` | Detail Bidang | Jalur Saya dirancang sebagai halaman penjelasan bidang |
| `06_tulis_tujuan` | Jelajah | Tulis Tujuan dirancang sebagai halaman telusur |

## 3. Yang tidak boleh disalin dari gambar mana pun

Dari `README.md` paket dan hasil pemeriksaan kode:

- Angka dan progres karangan (70%, 60%, 12 modul, streak 5 hari, 12/5/7/4). Di kode tidak ada nilai persen; yang ada hanya hitungan langkah ("x/y langkah"). Pencarian `streak` di kode: 0 hasil.
- Lonceng notifikasi. Pencarian `notifikasi` di kode: 0 hasil.
- Pembuat CV. Pencarian `buat cv` dan `pembuat cv` di kode: 0 hasil.
- Tombol tengah "Ngobrol" di tab bar: rute tertutup bila `alatBelajar` mati dan terkunci bila `boleh_pakai_ai` tidak disetujui.
- Klaim kecocokan ("Kenapa jalur ini cocok?", "Cocok untuk kamu jika...", "Tips Lanjut: cocok buat kamu") tanpa bukti atau persetujuan (guardrail 6).
- Avatar siswa, foto "Cerita Alumni", nama siswa contoh, isi bidang yang belum terverifikasi (hanya irisan Kuliner yang terverifikasi).
- Wordmark dan kelinci berwarna di gambar: itu konsep. Aset resmi hanya yang ada di `assets/` (guardrail 3 dan 8).

## 4. Perbedaan navigasi gambar dan aplikasi

| Gambar | Aplikasi (v2) |
|---|---|
| Tab: Arah Saya, Jelajah, **Ngobrol (tombol tengah)**, Jalur, Langkah | Tab: Arah Saya, Jelajah, Langkah Saya, **Jejak Waktu**, Jalur Saya |
| Tab terakhir di `09` bertulis "Portofolio" | Rekam Jejak bukan tab; hanya ada bila saklar `portofolio` menyala |
| Tidak ada Jejak Waktu | Jejak Waktu adalah tab nyata dan tidak punya gambar acuan |

Kebenaran fitur menang atas gambar: tab dan label mengikuti `lib/navigasiV2.ts`.

## 5. Aturan pakai

1. Cari layar lewat **kolom "Isi sebenarnya"** atau rute, bukan lewat nama berkas.
2. Satu layar, satu gambar acuan: Fase 2 memakai `05`, `07`, `08`; Fase 3 memakai `06`, `04`; Fase 4 memakai `09`, `03`, `02`; Fase 5 memakai `10`. `01` sudah dipakai Fase 1.
3. Bila PO ingin berkas diganti nama supaya cocok, saran nama ada di `MANIFEST-REFERENSI-VISUAL.json` (`namaBenar`). Saya tidak mengubah paket itu.
4. Bila kode berubah (saklar baru, rute baru), perbarui manifest ini. Satu tes kecil (`redesign-01c.test.js`) memeriksa bahwa semua rute di manifest ada di `app/(app)`.
