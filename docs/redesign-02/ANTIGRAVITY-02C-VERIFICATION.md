# LANJUT — Antigravity 02C Independent Verification Report

**Tanggal verifikasi:** 16 Desember 2026  
**Verifier:** Antigravity (Independent Visual & Interaction QA)  
**Objek verifikasi:** Enam temuan P1 (`ASTRA-01` – `ASTRA-06`) dari [ANTIGRAVITY-ASTRA-REVIEW.md](ANTIGRAVITY-ASTRA-REVIEW.md) serta alur terdampak pada Kelompok 1 & Kelompok 2 pasca-perbaikan Codex ([ASTRA-02C-CLOSURE.md](ASTRA-02C-CLOSURE.md)) pada working tree branch `lanjut-ui-01b-arah-saya` (`HEAD 3df9966`, uncommitted & unpushed)  
**Mode kerja:** Read-only terhadap source code, skrip tes, database, dan data bisnis  
**Rekomendasi final penerimaan Kelompok 1 & 2:** **GO (Web Terverifikasi — Native Android/iOS Masih `UNVERIFIED`)**

---

## 1. Ringkasan Eksekutif & Verdict

> **Status 6 Temuan P1:** **6 `CLOSED` · 0 `STILL OPEN` · 0 `REGRESSION` · 0 `NOT VERIFIED`**  
> **Rekomendasi Final:** **GO (Web Terverifikasi — Siap Diterima untuk Kelompok 1 & 2 pada Platform Web)**
>
> Keenam temuan wajib P1 (`ASTRA-01` s.d. `ASTRA-06`) telah diverifikasi ulang secara independen di Chrome menggunakan Playwright + Expo Web + mock API in-memory (tanpa menyentuh database, source code, atau melakukan full re-audit 41 rute). Seluruh 6 perbaikan P1 terbukti berhasil bersih tanpa regresi baru pada alur formulir, navigasi kembali, fokus, keyboard, mode terang/gelap, simulasi skala huruf 130%, maupun alur persetujuan privasi. Tiga dari lima temuan minor P2 juga mengalami perbaikan (`ASTRA-08` selesai, `ASTRA-10` & `ASTRA-11` sebagian), meninggalkan minor non-blocker yang dapat diselesaikan secara terpisah atau setelah konfirmasi salinan PO.
>
> **Batas platform:** Pengujian pada perangkat fisik **Android dan iOS masih berstatus `UNVERIFIED`** dan tetap wajib diuji langsung pada perangkat native (safe-area, keyboard lunak, `fontScale` OS, tombol kembali perangkat keras, TalkBack/VoiceOver) sebelum rilis build produksi/APK pilot.

---

## 2. Tabel Status Verifikasi P1 (`ASTRA-01` – `ASTRA-06`)

| ID | Ringkasan Temuan | Status 02C | Viewport & Mode Diverifikasi | Bukti Sebelum → Sesudah |
| :---: | --- | :---: | --- | --- |
| **`ASTRA-01`** | Double header pada `/jalur-tujuan-tulis` tablet/desktop | **`CLOSED`** | `360×640`, `768×1024`, `1024×768`, `1280×800` (Terang & Gelap) + klik Kembali | [768 before](bukti-antigravity/tulis-tujuan-768-double-header.png) → [768 after](bukti-antigravity-02c/01-tulis-tujuan-768-terang.png)<br>[1280 before](bukti-antigravity/tulis-tujuan-1280-gelap-double-header.png) → [1280 after](bukti-antigravity-02c/01-tulis-tujuan-1280-gelap.png) |
| **`ASTRA-02`** | `tipografiPoppins.label` (`20 pt`) merusak hierarki formulir | **`CLOSED`** | `390×844` (Terang & Gelap) pada 4 editor + tes validasi/simpan/Escape | [Profil before](bukti-antigravity/profil-saya-modal-ubah-390.png) → [Profil after](bukti-antigravity-02c/02-profil-modal-390-terang.png)<br>[Akun before](bukti-antigravity/akun-modal-ubah-profil-390.png) → [Akun after](bukti-antigravity-02c/02-akun-modal-390-terang.png) |
| **`ASTRA-03`** | Lencana centang `UbinPilihanJalurV2` menimpa ilustrasi `360–375 px` | **`CLOSED`** | `360×640`, `375×812` (Terang & Gelap, 3 terpilih), fokus/keyboard, `130%` teks | [360 before](bukti-antigravity/jalur-saya-360-3terpilih-overlap.png) → [360 after](bukti-antigravity-02c/03-jalur-360-3terpilih-terang.png)<br>[375 dark after](bukti-antigravity-02c/03-jalur-375-3terpilih-gelap.png) · [fokus](bukti-antigravity-02c/03-jalur-360-fokus.png) |
| **`ASTRA-04`** | `SidebarV2` tablet/desktop masih memakai `Source Sans 3` | **`CLOSED`** | `768×1024`, `812×375`, `1024×768`, `1280×800` (Terang & Gelap) + toggle & `130%` rail | [1280 before](bukti-antigravity/akun-1280-terang.png) → [1280 after](bukti-antigravity-02c/04-sidebar-1280-gelap.png)<br>[812 before](bukti-antigravity/jalur-saya-landscape-812x375.png) → [812 after](bukti-antigravity-02c/04-sidebar-812-gelap.png) |
| **`ASTRA-05`** | Dual maskot, lingkaran `#B4E1EB` mode gelap, CTA meleset kiri pada empty state | **`CLOSED`** | `390×844` (Terang & Gelap) pada `/langkah-saya`, `/jejak-waktu`, `/jalur-tujuan` + klik CTA | [Langkah before](bukti-antigravity/langkah-saya-390-gelap-dual-maskot.png) → [Langkah after](bukti-antigravity-02c/05-langkah-390-terang.png)<br>[Jejak before](bukti-antigravity/jejak-waktu-kosong-390-gelap.png) → [Jejak after](bukti-antigravity-02c/05-jejak-kosong-390-gelap.png) |
| **`ASTRA-06`** | Fokus awal `DialogV2` berisiko menggulir `PromptKebijakanV2` melewati judul & draf | **`CLOSED`** | 5× buka `360×640` Terang, `360` Gelap, `812×375`, `1280`, `130%`, `version_mismatch`, keyboard | [Prompt before](bukti-antigravity/prompt-kebijakan-360-autoscroll.png) → [Prompt after](bukti-antigravity-02c/06-prompt-360-terang.png)<br>[Landscape](bukti-antigravity-02c/06-prompt-812x375-gelap.png) · [Font 130%](bukti-antigravity-02c/06-prompt-360-font130.png) |

---

## 3. Rincian Verifikasi per Temuan & Uji Regresi

### 3.1 `ASTRA-01` — Double Header `/jalur-tujuan-tulis` Desktop (`CLOSED`)
- **Perubahan yang diverifikasi:** `AppShellV2.tsx` (`291–302`) mengganti `kepalaAnakDesktop` dengan satu tombol `< Kembali` di atas `HalamanLangit` untuk `RUTE_LANGIT`, sehingga judul `"Tulis Tujuan"` hanya tampil sekali sebagai `<h1>` di dalam kepala langit.
- **Hasil pengujian independen:**
  - `360×640`, `768×1024`, `1024×768`, `1280×800` (Terang & Gelap): jumlah teks `"Tulis Tujuan"` tepat **`1`** (`h1`, `24px`, `y=114` di mobile / `y=170` di `768–1280`), tombol `Kembali` tepat **`1`** (`>= 48 px`), `0` overflow horizontal, `0` non-Poppins, `0` kontrol < `48×48`.
  - Regresi klik tombol `Kembali` pada `360×640` maupun `1280×800` mengarahkan kembali dengan bersih ke `/jalur-tujuan`.
- **Bukti:** [01-tulis-tujuan-768-terang.png](bukti-antigravity-02c/01-tulis-tujuan-768-terang.png), [01-tulis-tujuan-1280-gelap.png](bukti-antigravity-02c/01-tulis-tujuan-1280-gelap.png).

### 3.2 `ASTRA-02` — Token `tipografiPoppins.label` & Hierarki Formulir (`CLOSED`)
- **Perubahan yang diverifikasi:** `theme/v2/token.ts` (`66`) menyesuaikan `tipografiPoppins.label` menjadi `16 / 22` (`Poppins_500Medium`); label grup radio `"Jalur (opsional)"` (`JalurSayaV2.tsx:1149`) dan grup opsi modal profil (`TampilanAkunV2.tsx:333`) diseragamkan ke `varian="label"` tanpa `aria-level="3"`.
- **Hasil pengukuran DOM (Terang & Gelap, `390×844`):**
  1. `/jalur-tujuan-tulis` ([02-tulis-tujuan-390-terang.png](bukti-antigravity-02c/02-tulis-tujuan-390-terang.png)): H1 `"Tulis Tujuan"` (`24px`), keempat label (`Tujuan (wajib)`, `Jalur (opsional)`, `Cerita singkat (opsional)`, `Target waktu (opsional)`) seragam **`16px / 22px Poppins_500Medium`**, `ariaLevel: null` (lompatan heading `h1→h3` teratasi). Regresi validasi kosong (`alert` tampil) & simpan (`→ /jalur-tujuan`) lulus.
  2. Modal `Tambah Langkah` (`Tulis sendiri`) di `/langkah-saya` ([02-langkah-modal-390-terang.png](bukti-antigravity-02c/02-langkah-modal-390-terang.png)): judul modal `24px`, 4 label seragam `16px / 22px`, `Escape` menutup modal bersih.
  3. Modal `Ubah profil` di `/akun` ([02-akun-modal-390-terang.png](bukti-antigravity-02c/02-akun-modal-390-terang.png)): judul modal `20px` (H2), kelima label (`Nama tampilan (wajib)`, `Kelas`, `Jenis sekolah`, `Target prodi`, `Gaya belajar`) seragam **`16px / 22px`**. Fokus awal tetap jatuh di `Nama tampilan` dan `PATCH /api/v1/pengguna/saya` tetap hanya mengirim field yang diubah (`{"nama_tampilan":"Rani Verified"}`).
  4. Modal `Ubah Profil` di `/discover-profil` ([02-profil-modal-390-terang.png](bukti-antigravity-02c/02-profil-modal-390-terang.png)): judul modal `18px` kini lebih besar daripada label `Catatan pribadi` (`16px`).

### 3.3 `ASTRA-03` — Ubin `Jalur Saya` `360–375 px` & Fokus Keyboard (`CLOSED`)
- **Perubahan yang diverifikasi:** `JalurSayaV2.tsx` (`464–584`) memindahkan centang terpilih dari sudut ilustrasi ke baris status tertulis `✓ Dipilih` di bawah judul ubin, menambahkan kompensasi padding saat `borderWidth` naik `1 → 2 px`, membulatkan sudut bawah checkbox di atas `Panduan`, serta menyediakan tata letak mendatar (`ubinMendatar`) saat teks dibesarkan.
- **Hasil pengukuran & interaksi:**
  - `360×640` & `375×812` (Terang & Gelap) dengan **ketiga ubin aktif serentak**: **`overlapPx: 0`** di seluruh ubin (`imgBottom: 327`, `svgTop: 385`), `clipped: false`, lebar checkbox `100×156` (`360px`) & `105×156` (`375px`), posisi atas tombol `Panduan` **sejajar persis** di seluruh 3 ubin (`[415, 415, 415]`), target sentuh `Panduan` `48 px`, dan pengumuman `role="status"` di dalam `<main>` tinggal 1 (`Pilihan jalur tersimpan.`).
  - Uji keyboard `360×640`: `Space` mencentang/menjeda ubin secara langsung, cincin fokus persegi membulat bersih di atas celah `4 px` tanpa memotong pemisah `Panduan` ([03-jalur-360-fokus.png](bukti-antigravity-02c/03-jalur-360-fokus.png)), `Enter` di `Panduan Bekerja` membuka modal panduan, dan `Escape` menutupnya.
  - Uji skala teks `130%` pada `360×640`: otomatis berpindah menjadi kartu mendatar penuh (`w: 316 px`) tanpa tumpang-tindih atau overflow horizontal ([03-jalur-360-font130.png](bukti-antigravity-02c/03-jalur-360-font130.png)).

### 3.4 `ASTRA-04` — `SidebarV2` Konsistensi Poppins di Adaptive Web (`CLOSED`)
- **Perubahan yang diverifikasi:** `SidebarV2.tsx` (`130`) dibungkus `<GayaHurufV1>` dengan penyesuaian `marginHorizontal: -garis.fokus` pada label rail ringkas.
- **Hasil verifikasi:**
  - `768×1024` (Terang), `812×375` landscape (Gelap), `1024×768` (Terang), dan `1280×800` (Gelap): **ketujuh item `SidebarV2`** merender `Poppins_400Regular` (nonaktif) / `Poppins_500Medium` (aktif), `document.fonts.check` regular & medium = `true`, **`nonPoppinsCount: 0`** di seluruh DOM halaman, `0` overflow horizontal.
  - Uji toggle ciut/perluas (`aria-expanded`: `true → false → true`), `Enter` menuju `/akun`, serta simulasi teks `130%` pada rail `768×1024` (`scrollWidth === clientWidth`, ketujuh label terbaca penuh termasuk `"Langkah"`, meski margin kiri-kanannya sengaja rapat pada rail sempit — [04-rail-768-font130.png](bukti-antigravity-02c/04-rail-768-font130.png)).
- **Bukti:** [04-sidebar-812-gelap.png](bukti-antigravity-02c/04-sidebar-812-gelap.png), [04-sidebar-1024-terang.png](bukti-antigravity-02c/04-sidebar-1024-terang.png), [04-sidebar-1280-gelap.png](bukti-antigravity-02c/04-sidebar-1280-gelap.png).

### 3.5 `ASTRA-05` — Empty State Kelompok 1: Maskot Tunggal, Objek Living Companion, & CTA Rata Tengah (`CLOSED`)
- **Perubahan yang diverifikasi:** `HalamanLangit.tsx` (`17–23`) menyediakan `IlustrasiKosong` (`OBJEK.tabletPena`, `OBJEK.kalenderChecklist`, `OBJEK.folderDokumen`, `opacity: 0.72` di mode gelap, non-interaktif, `aria-hidden`), dipakai di `LangkahSayaV2.tsx:610`, `JejakWaktuV2.tsx:75`, dan `JalurSayaV2.tsx:447`, disertai pembungkus CTA rata tengah `aksiKosong`.
- **Hasil pengujian independen (`390×844` Terang & Gelap):**
  - Jumlah maskot kelinci per layar tepat **`1`** (hanya di `HalamanLangit`); **`0`** pemakaian `mascot-blue` dan **`0`** lingkaran `#B4E1EB` pada kartu kosong di kedua mode.
  - Judul kartu kosong naik ke semantik **`H2`** (`Pilih jalur seleksimu dulu`).
  - CTA `"Tambah langkah riset prodi"` (`Langkah Saya`) dan `"Langkah Saya"` (`Jejak Waktu`) tepat berada di tengah horizontal kartu (`selisih pusat: 0 px`).
  - Uji interaksi CTA lulus: mengetuk `"Langkah Saya"` di `Jejak Waktu` menavigasi ke `/langkah-saya`, dan mengetuk `"Tambah langkah riset prodi"` di `Langkah Saya` membuka dialog riset prodi yang menutup bersih lewat `Escape`.
- **Bukti:** [05-langkah-390-terang.png](bukti-antigravity-02c/05-langkah-390-terang.png), [05-jejak-kosong-390-gelap.png](bukti-antigravity-02c/05-jejak-kosong-390-gelap.png), [05-jalur-kosong-390-gelap.png](bukti-antigravity-02c/05-jalur-kosong-390-gelap.png).

### 3.6 `ASTRA-06` — Fokus Awal `DialogV2` & Stabilitas Gulir `PromptKebijakanV2` (`CLOSED`)
- **Perubahan yang diverifikasi:** `DialogV2.tsx` (`114, 177`) menambahkan prop `cegahGulirAwal` (`focus({ preventScroll })`), dan `KebijakanV2.tsx` (`226–237, 344–353`) menaruh `ScrollView` area baca (`tabIndex=0`) sebagai penerima fokus pertama dengan kotak **`Versi 1` + `Draf pra-rilis`** langsung di bawah judul sebelum paragraf pengantar. *(Catatan keterbukaan atas ulasan 02B: Codex benar mencatat kedua file PNG bukti awal `prompt-kebijakan-360-autoscroll.png` dan `prompt-kebijakan-360-atas.png` pada akhirnya memiliki hash identik karena penimpaan file saat eksekusi ulang 02B; meski demikian, akar risiko fokus ke tombol bawah memang nyata dan perbaikan `DialogV2` + `KebijakanV2` mengatasinya secara struktural.)*
- **Hasil pengujian independen:**
  - **5× buka ulang berturut-turut** pada `360×640` Terang: seluruh 5 percobaan dimulai tepat di **`scrollTop = 0`**, fokus awal jatuh ke area baca `"Kebijakan privasi"`, judul `H1`, kotak `Versi 1` + `Draf pra-rilis` tampil sebelum pengantar, dan latar belakang diisolasi (`inert = 6`).
  - Lintas viewport & mode (`360×640` Gelap, `812×375` landscape Gelap, `1280×800` Gelap, `360×640` `130%` teks): seluruhnya terbuka bersih di `scrollTop = 0` dengan judul dan kotak versi/draf terlihat di bagian atas.
  - Uji keyboard & consent: `PageDown` menggulir bacaan (`0 → 489 px`), `Home` mengembalikan ke **`0 px`**, `Shift+Tab` ke `"Nanti saja"`, `Tab` kembali ke area baca lalu `"Baca kebijakan privasi lengkap"`, `Enter` membuka 20 subjudul kebijakan penuh, `Escape` menutup dialog dengan **0** request `POST /api/v1/persetujuan`, klik `"Terima"` mengirim tepat 1 payload `{"jenis":"kebijakan_privasi","versi":1}` dan menutup dialog, dan skenario `version_mismatch` tampil normal tanpa tombol `Terima`.
- **Bukti:** [06-prompt-360-terang.png](bukti-antigravity-02c/06-prompt-360-terang.png), [06-prompt-812x375-gelap.png](bukti-antigravity-02c/06-prompt-812x375-gelap.png), [06-prompt-1280-gelap.png](bukti-antigravity-02c/06-prompt-1280-gelap.png), [06-prompt-360-font130.png](bukti-antigravity-02c/06-prompt-360-font130.png).

---

## 4. Verifikasi Statis, Isolasi Jelajah & Spot-Check P2

- **TypeScript (`tsc --noEmit`):** Exit code `0` (bersih).
- **Kebersihan diff (`git diff --check`):** Lulus tanpa error.
- **Kontras warna token (`node server/tools/kontras-token.js`):** 45/45 pasangan mode terang lulus, 45/45 pasangan mode gelap lulus.
- **Unit test (15 berkas terkait Kelompok 1, 2, aksesibilitas & navigasi):** **190/190 lulus**, 0 gagal, 0 dilewati (45 suite).
- **Isolasi pekerjaan Jelajah:** Timestamp keempat berkas terlarang tetap tidak tersentuh (`BidangV2.tsx`, `JelajahV2.tsx`, `JelajahUI.tsx`, `GridResponsifV2.tsx`).
- **Browser console errors:** `0` selama seluruh sesi verifikasi 02C (part 1 & part 2).
- **Spot-check perbaikan P2 oportunistik oleh Codex:**
  - `ASTRA-08` (**Selesai**): Pada `360×640` `/jalur-tujuan`, kartu `"Prodi pilihan"` yang kosong kini berada di bawah kartu tujuan aktif (`goalY = 493 < prodiY = 906`), sehingga tujuan fokus siswa tampil langsung di atas lipatan layar ([p2-urutan-prodi-360.png](bukti-antigravity-02c/p2-urutan-prodi-360.png)).
  - `ASTRA-10` (**Sebagian**): `aria-controls="kontak-akun-v2"` terpasang pada disclosure PII `/akun`, pengumuman status `/jalur-tujuan` tunggal, label form & empty state terbenahi (urutan heading modal/kartu `ProfilEksplorasiV2` ditunda P2).
  - `ASTRA-11` (**Sebagian**): Opasitas sekolah `/akun` gelap diturunkan ke `0.55`, tombol `"Kembali"` `/terima-kebijakan` desktop saat sudah diterima tinggal `1` ([p2-terima-diterima-1280.png](bukti-antigravity-02c/p2-terima-diterima-1280.png)), dan gaya mati `barisIkonJudul` dibersihkan (`INVENTARIS-RUTE.md` & aset lingkaran corner rail ditunda non-blocker).
  - `ASTRA-07` (border pratinjau gelap di `PilihModeTampilanV2`) & `ASTRA-09` (penyelarasan istilah `"Daftar Periksa"` vs `"Langkah Saya"` menunggu salinan PO): tetap berstatus **P2 minor (tidak menghambat penerimaan)**.

---

## 5. Rekomendasi Final Penerimaan Kelompok 1 & 2

1. **Keputusan pada Platform Web: `GO` (Diterima untuk Kelompok 1 & 2).**  
   Seluruh 6 temuan P1 telah berstatus **`CLOSED`** tanpa regresi baru, konsistensi Living Companion & Poppins lintas mobile dan adaptive web sudah menyatu, dark mode tenang dan terbaca, navigasi keyboard/fokus tertib, serta seluruh jaminan privasi & persetujuan kebijakan tetap utuh. Tim dapat **membuka Kelompok 3** dengan catatan tidak mencampurkan pekerjaan Jelajah yang masih berjalan.
2. **Syarat Rilis Perangkat Fisik (Masih `UNVERIFIED`):**  
   Sebelum rilis APK / uji lapangan pengguna nyata, tetap wajib melakukan verifikasi singkat langsung pada **perangkat Android fisik** (dan iOS jika didukung) untuk memastikan safe-area, keyboard lunak, `fontScale` sistem OS, hardware Back, serta pembaca layar (TalkBack / VoiceOver).
