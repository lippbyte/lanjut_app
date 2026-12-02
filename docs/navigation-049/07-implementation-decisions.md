# Keputusan Desain & Rencana Implementasi Navigasi (`07-implementation-decisions.md`)

> **Prinsip (§2.2, §12.3, §17):** Evaluasi berbasis bukti struktur produk terlebih dahulu; konsolidasikan sumber navigasi tunggal tanpa menghapus rute atau mengubah keputusan PO / kontrak API / skema basis data / feature flag nonaktif (`ai_aktif=0`, `DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `SMTP=false`, `GOOGLE=false`).

---

## 1. Perbandingan Alternatif Pola Navigasi Mobile

Mengapa tidak langsung mengadopsi pola 4 tab generik tanpa evaluasi:

| Kriteria Evaluasi (§2.2) | Opsi 1 — 3 Tab Lama (`Arah`, `Jejak Waktu`, `Profil Saya`) | Opsi 2 — 3 Tab (`Arah`, `Langkah`, `Akun`) + Menu Sekunder | Opsi 3 — 4 Tab + `Akun` di Bawah (`Arah`, `Langkah`, `Jejak Waktu`, `Akun`) | Opsi 4 *(Dipilih)* — **4 Tab Pilar Perjalanan (`Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`) + Tombol `Akun` di Header Atas Mobile** |
|---|---|---|---|---|
| **Representasi 4 fitur inti siswa** | `Langkah Saya` & `Jalur Saya` tidak ada di tab | `Jejak Waktu` & `Jalur Saya` tersembunyi | `Jalur Saya` tetap tak punya tempat di nav utama Mobile (§6.1 #3) | **100% setara** antara Sidebar Utama Desktop/Tablet dan TabBar Mobile |
| **Frekuensi pakai & akses 1 ketuk** | Tugas tersering (`Langkah Saya`) butuh 2 langkah & salah highlight tab | Cek jadwal resmi butuh kembali ke beranda dahulu | `Jalur Saya` tetap 2 ketuk | Ke-4 fitur perjalanan 1 ketuk di jangkauan ibu jari; `Akun & Privasi` tetap 1 ketuk dari Header kapan pun |
| **Konsistensi Label & Hubungan Akun** | Gagal (`Profil Saya` membuka `Akun & Privasi`) | Benar | Benar (`Akun`) | **Benar** (`Akun` / `Akun & Privasi`), dan memisahkan tugas belajar vs utilitas akun persis garis pemisah `SidebarV2` |
| **Kepadatan di `360×800`** | 120 px/tab | 120 px/tab | 90 px/tab | **90 px/tab** (nyaman 2 baris tanpa kepadatan; header atas punya >120 px ruang kanan untuk pil logo+`Akun`) |
| **Skalabilitas saat `DISCOVER=1`** | Saat `DISCOVER=1` pun `Langkah` & `Jalur` tetap tersingkir | Harus bongkar total | Naik menjadi **5** tab tanpa `Jalur` atau **6** tab (melampaui batas 5 tab HIG/Material!) | Tetap aman **<= 5 tab** bila `Jelajah` diaktifkan (`Arah Saya`, `Jelajah`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`), tanpa menggeser utilitas akun |
| **Akurasi Active State** | `Langkah Saya` menyalakan `Jejak Waktu`; `Jalur Saya` menyalakan `Arah Saya` | `Jalur Saya` tetap meminjam tab lain | `Jalur Saya` & `/akun` sama-sama bermasalah atau tak seimbang | Setiap tab punya rute sendiri; `/jalur-tujuan-tulis` menyorot `Jalur Saya`; `/akun` & `/hapus-akun` menyorot tombol `Akun` di Header (`tabAktifV2` = `null`) |
| **Reversibilitas Konfigurasi** | — | Konfigurasi deklaratif | Konfigurasi deklaratif | **100% deklaratif & reversibel** di `lib/navigasiV2.ts` + `lib/responsifV2.ts` tanpa menyentuh route/API/DB/v1 |

**Keputusan Desain:** Mengadopsi **Opsi 4** dengan konfigurasi terpusat pada `lib/navigasiV2.ts` dan `lib/responsifV2.ts`, serta menyelaraskan kembali komponen shell, judul `<h1>`, isolasi rute v1 bocor, dan aksesibilitas navigasi Web/Mobile.

---

## 2. Daftar Perubahan Terencana (Dalam Mandat PO & Task 049)

1. **`lib/navigasiV2.ts` & `lib/responsifV2.ts`:**
   - Satukan `normalisasiPathnameV2()` (menghapus duplikasi di active matching).
   - Susun `KONFIGURASI_TAB_V2` menjadi **4 Pilar Utama** (`Arah Saya`, `Jelajah [saklar discover]`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya [saklar jalurTujuan]`), dan selaraskan urutan `KONFIGURASI_SIDEBAR_V2` (`Utama`: `Arah Saya`, `Jelajah`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`; `Pendukung`: `Rekam Jejak`, `Profil Saya`, `Akun & Privasi`).
   - Petakan `TAB_INDUK_V2` lengkap (`/langkah-saya` → `'langkah_saya'`, `/jalur-tujuan` & `/jalur-tujuan-tulis` → `'jalur_saya'`, rute akun/sekunder mengembalikan `null` di tab bawah sambil menyorot `adalahAreaAkunV2(pathname)` di tombol Header Mobile).
   - Perbarui `tujuanKembaliV2` agar child route `/hapus-akun` & `/terima-kebijakan` bila tanpa stack kembali ke `/akun`, `/jalur-tujuan-tulis` ke `/jalur-tujuan`, serta pastikan `ruteTerjangkauV2` tetap menjangkau `/akun` & semua 15 rute v2 across seluruh kombinasi saklar.
   - Hapus pintu redundan `PINTU_TAB_V2` di `/jejak-waktu` menuju `/langkah-saya` karena `Langkah Saya` sudah memiliki navigasi utamanya sendiri (`PINTU_TAB_V2` tetap menyimpan pintu `/discover-profil` → `/akun`).
2. **`components/screens/v2/TabBarV2.tsx`, `SidebarV2.tsx`, `AppShellV2.tsx`:**
   - Ganti `role="tablist"`/`peran="tab"` pada `TabBarV2` menjadi `<Nav accessibilityLabel="Navigasi bawah">` + `<Sentuh peran="link" saatIni={sedang}>` (`aria-current="page"`).
   - Pada `AppShellV2` & `app/(app)/_layout.tsx`:
     - Tambahkan **Web Skip Link** terfokus pertama (`"Lewati ke konten utama"` → `#konten-utama` dengan `<Main id="konten-utama" tabIndex={-1}>`).
     - Di Mobile AppBar (non-child route), sejajarkan logo di kiri dan tambahkan tombol **`Akun`** (`>= 44 pt`, `accessibilityLabel="Akun & Privasi"`, `peran="link"`, `saatIni={diAreaAkun}`) di kanan.
     - Di `app/(app)/_layout.tsx`, bungkus `<Shell>` di dalam `<Navigator initialRouteName={NAVIGASI_V2 ? 'arah-saya' : 'linimasa'}>` dengan **`<SlotAplikasi />`** berpenjaga (dan `tujuanAlih` di `AppShellV2`) agar navigator Expo Router tidak kehilangan state, namun layar v1 tertutup (`/arsip`, `/linimasa`, `/daftar-periksa`) **tidak pernah ter-mount** sehingga request API v1 di latar belakang bernilai **0**.
     - Reset scroll & alihkan fokus ke `#konten-utama` saat `pathname` berpindah di Web pasca-mount awal (mendukung klik link maupun Browser Back/Forward).
     - Tambahkan wrapper `KeyboardAvoidingView` yang aman pada body Mobile.
   - Di `SidebarV2`: tambahkan `useSafeAreaInsets()` untuk perlindungan notch/home-indicator Tablet iPadOS.
3. **`components/v2/Teks.tsx`, `HeaderLayar.tsx`, `IkonV2.tsx`, `PlaceholderMemuat.tsx`:**
   - `Teks.tsx`: Emit `aria-level={1}` untuk `h1` & `<H2 aria-level={2}>` untuk `h2` agar tidak terjadi duplikasi `<h1>`.
   - `HeaderLayar.tsx`: Gunakan latar transparan saat `tanpaTepi=true` (menghilangkan kotak `#FFFFFF` di kartu `#F4F7FB`).
   - `IkonV2.tsx`: Tambahkan `aria-hidden` di Web pada wrapper ikon dekoratif (`svgsNoAriaHidden` → `0`).
   - `PlaceholderMemuat.tsx`: Emit `aria-busy={true}` di Web.
4. **`DialogV2.tsx`, `DaftarV2.tsx` (`ModalKebijakanV2`), `LangkahSayaV2.tsx`, `JalurSayaV2.tsx`, `HapusAkunV2.tsx`, `KerangkaV2.tsx`, `PengantarV2.tsx`, `+not-found.tsx`, `+html.tsx`, `app/(auth)/_layout.tsx`:**
   - `DialogV2.tsx`: Hilangkan nested `role="dialog"`, tambahkan `aria-label`, di Web matikan animasi fade agar overlay tak tertinggal, serta tambahkan fokus awal, focus trap `Tab`/`Shift+Tab` Web, dan pengembalian fokus ke elemen pemicu saat tutup.
   - `ModalKebijakanV2` (`DaftarV2.tsx`): Tambah bar header modal dengan tombol `Tutup` atas & `overflow: hidden`.
   - `LangkahSayaV2.tsx` & `JalurSayaV2.tsx`: Render `<HeaderLayar tanpaTepi />` (`<h1>`), lengkapi empty state kelas 10–11 & fallback SMP tanpa buntu, dan jadikan kartu `prodi_impian` di `JalurSayaV2` dapat diklik langsung ke `/akun`.
   - `KerangkaV2.tsx`: Pada tinggi layar pendek (`tinggi < 580`), rendernya `{aksi}` di dalam `<ScrollView>` untuk mencegah overlap virtual keyboard (`360×480`).
   - `+not-found.tsx`, `PengantarV2.tsx`, `HapusAkunV2.tsx`: Aktifkan scroll vertikal + landmark `<Main>` + padding bawah aman di atas `TabBarV2`.
   - `app/+html.tsx`: Tambahkan `viewport-fit=cover`.
   - `app/(auth)/masuk.tsx` / `daftar.tsx` / `kebijakan-privasi.tsx`: Bungkus atau pastikan `<Main>` hadir untuk aksesibilitas landmark.
5. **Perbaikan Microcopy Aman & Batas <= 40 Kata + Pembaruan Dokumen Draf (`lib/alurMasukV2.ts`, `lib/akunPrivasiV2.ts`, `lib/jalurSayaV2.ts`, `lib/langkahSayaV2.ts`, `docs/draf-teks-*.md`):**
   - Ganti `"HP ini"` → `"perangkat ini"`, hilangkan duplikasi *"Boleh pilih lebih dari satu."*, perbaiki `"peramban"` → `"browser"`, perjelas format target tanggal & empty state ramah siswa, dan jaga semua hitungan kata `<= 40` (`<= 60` untuk auth) serta nol kata terlarang/istilah v1 bocor.
6. **Penyesuaian Test Lama yang Mengunci Desain Tab 3-Item Sebelumnya (§13.1):**
   - Perbarui dengan penjelasan terdokumentasi di `navigasi-v2.test.js`, `jejak-waktu-langkah-saya-v2.test.js`, `jelajah-v2.test.js`, `akun-privasi-v2.test.js`, dan `alat-belajar-saklar-040.test.js` agar mencerminkan arsitektur baru (4 pilar utama + Header Akun + `peran="link"` + larangan mount hidden `{children}` pada rute tertutup), plus tambahkan test baru `navigasi-049.test.js` untuk Skip Link, Focus Management, Modal Focus Trap/Return, `aria-level`, Redirect `/linimasa` & `/daftar-periksa`, dan `360×480`.

---

## 3. Batasan & Bagian yang Tetap Ditinggalkan untuk Keputusan PO / Task Berikutnya

Sesuai §12.3 dan §17, hal-hal berikut **TIDAK diubah secara sepihak** dan dicatat sebagai keputusan yang membutuhkan PO pada laporan akhir:
1. Perubahan istilah fitur tingkat produk (seperti mengganti nama **"Jejak Waktu"** → **"Jadwal"** karena terikat ketetapan nama K47 & draf rilis).
2. Penyelesaian 19 isian hukum `lib/kebijakan-privasi.json` serta peninjauan ulang & pengesahan `docs/persetujuan-teks-rilis.json`.
3. Aktivasi fitur dan perubahan konten jalur kerja/wirausaha/kurikulum kelas 10–11 serta pengaktifan 3 baris `jalur_minat` (Task 050).
4. Perubahan skema DB, pengaktifan feature flag (`ai_aktif`, `DISCOVER`, `PORTOFOLIO`, `ALAT_BELAJAR`, `SMTP`, `GOOGLE`), serta pengubahan aset logo PNG (`badgeLogo` — memerlukan desainer merek).
