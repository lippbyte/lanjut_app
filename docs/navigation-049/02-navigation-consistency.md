# Tahap B — Navigation Consistency (`02-navigation-consistency.md`)

> **Lingkup (§6):** Memverifikasi dan menuntaskan inkonsistensi navigasi antarplatform, penanda aktif (`active state`), tujuan tautan, serta hubungan parent-child rute pada codebase `LANJUT - App`.

---

## 1. Verifikasi 5 Masalah Utama (§6.1) Terhadap Baseline

Setiap butir di §6.1 telah **diverifikasi langsung di kode sumber dan DOM Chrome baseline**:

| # | Masalah yang Wajib Diperiksa (§6.1) | Bukti Aktual di Kode & Baseline Chrome | Keputusan Perbaikan |
|---|---|---|---|
| **B1** | **`Profil Saya` mengarah atau memiliki hubungan tak konsisten dengan `Akun & Privasi`** | Di `lib/navigasiV2.ts:65-72`, tab ke-3 Mobile berlabel `'Profil Saya'` dengan `hrefCadangan: '/akun'` saat `DISCOVER=0`, mendarat di `AkunPrivasiV2` berjudul `'Akun & Privasi'` (`before-02-arah-saya-360-light.png`). Desktop menamainya `'Akun & Privasi'`. | Pisahkan utilitas akun ke tombol sekunder header Mobile berlabel **`Akun`** (accessible name **`Akun & Privasi`**) yang membuka `/akun`, dan hapus tab palsu `'Profil Saya'` saat `DISCOVER=0`. Bila `DISCOVER=1`, `/discover-profil` tetap dapat dijangkau lewat `/discover` & Sidebar `Pendukung`. |
| **B2** | **`Langkah Saya` membuat item `Jejak Waktu` terlihat aktif** | Di `lib/navigasiV2.ts:175`, `TAB_INDUK_V2['/langkah-saya'] = 'jejak_waktu'`. Pada `390×844` (`before-03-langkah-saya-390-light.png`), header menampilkan `< Langkah Saya` sementara ikon kalender `Jejak Waktu` menyala aktif. | Jadikan `Langkah Saya` (`/langkah-saya`) tab utama sendiri di `KONFIGURASI_TAB_V2` dan petakan `/langkah-saya` → `'langkah_saya'`. |
| **B3** | **`Jalur Saya` belum punya posisi jelas dalam navigasi utama** | `Jalur Saya` (`/jalur-tujuan`) ada di `SidebarV2` Desktop, namun tidak ada di `TabBarV2` dan **tidak terdaftar sama sekali** di `TAB_INDUK_V2` (`lib/navigasiV2.ts:170-181`), sehingga menyorot tab `Arah Saya` (`jalur_saya_390_light` `activeTabs: ["Arah Saya"]`). | Tambahkan `Jalur Saya` (`/jalur-tujuan`, ber-saklar `jalurTujuan`) ke `KONFIGURASI_TAB_V2` dan petakan `/jalur-tujuan` + `/jalur-tujuan-tulis` ke induk `'jalur_saya'` (saat `jalurTujuan=1`). |
| **B4** | **Sidebar desktop & TabBar mobile merepresentasikan produk berbeda** | Desktop menampilkan 4 fitur utama + 1 pendukung; Mobile hanya 3 tab (`Arah`, `Waktu`, `Profil Saya`) dengan pintu tambahan menumpuk di `Jejak Waktu` (`PINTU_TAB_V2`). | Satukan definisi **Navigasi Utama (4 Pilar: `Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`)** dan **Area Pendukung (`Akun & Privasi`)** agar Mobile, Tablet Rail, & Desktop Sidebar memiliki model mental identik. |
| **B5** | **Label tombol & nama halaman tidak selalu konsisten; rute Desktop hilang `H1`** | Desktop `/langkah-saya` (`headings: []`) dan `/jalur-tujuan` tanpa `<h1>` (`before-04`, `before-05`); `JalurSayaV2` berbunyi `Tujuanmu`; tombol kosong `Jejak Waktu` hanya `Langkah Saya`; rute `/linimasa` & `/daftar-periksa` masih membuka layar v1. | Render `HeaderLayar` (`<h1>` + ringkasan) di `LangkahSayaV2` & `JalurSayaV2` di Desktop/Mobile; selaraskan CTA kosong (`Buka Langkah Saya`); alihkan `/linimasa` → `/arah-saya` & `/daftar-periksa` → `/langkah-saya` di `AppShellV2`. |

---

## 2. Arsitektur Route Matching & Active State Terpusat

### Masalah Mekanisme Lama
- Rute dengan trailing slash `/langkah-saya/` atau query `/jalur-tujuan-tulis?id=123` bisa gagal cocok di `tabAktifV2(pathname, tabs)` dan `adalahRuteTab(pathname, tabs)` karena `tabAktifV2` sebelumnya langsung melakukan `t.href === pathname` tanpa normalisasi `bersih = pathname.split('?')[0].replace(/\/+$/, '') || '/'` (berbeda dengan `itemSidebarAktifV2` di `responsifV2.ts:273` yang sudah menormalisasi!).
- Pada route utilitas sekunder (`/akun`, `/hapus-akun`, `/terima-kebijakan`), `tabAktifV2` mengembalikan `'profil_saya'` atau jatuh ke `tabs[0]` (`'arah_saya'`) sehingga tab beranda menyala palsu saat user berada di halaman akun.

### Solusi Konsolidasi (`lib/navigasiV2.ts` & `lib/responsifV2.ts`)
1. Satu fungsi pembantu terpusat **`normalisasiPathnameV2(pathname)`** digunakan bersama oleh `navigasiV2.ts` dan `responsifV2.ts` (menghapus duplikasi logika normalisasi!).
2. **`tabAktifV2(pathname, tabs)`**:
   - Cocokkan exact rute setelah normalisasi (`bersih`).
   - Cek `TAB_INDUK_V2[bersih]` — hanya mengembalikan induk bila `induk` ada di `tabs` aktif.
   - Bila `bersih` termasuk rute **Area Pendukung / Akun** (`/akun`, `/hapus-akun`, `/terima-kebijakan`, `/kebijakan-privasi`) atau rute `discover-profil`/`portofolio` saat bukan bagian tab bawah, kembalikan **`null`** sehingga **tidak satu pun tab utama bawah menyala keliru**.
3. **Indikator Aktif Area Akun (`adalahAreaAkunV2(pathname)`):**
   - Menyalakan tombol **`Akun`** pada Mobile AppBar (`aria-current="page"`) saat berada di `/akun`, `/hapus-akun`, `/terima-kebijakan`.
   - Menyalakan item **`Akun & Privasi`** pada Desktop/Tablet `SidebarV2` via `INDUK_SIDEBAR_V2`.
4. **Browser Back / Forward & Tombol Kembali (`tujuanKembaliV2`):**
   - Mobile bottom tab memakai `router.replace`, sedangkan Desktop Sidebar & kartu dalam-halaman memakai `router.push` agar riwayat browser Back/Forward di desktop berjalan alami.
   - `tujuanKembaliV2` memperluas fallback parent rute sekunder: `/hapus-akun` & `/terima-kebijakan` bila `!canGoBack` kembali ke **`/akun`** (`Akun & Privasi`), `/jalur-tujuan-tulis` kembali ke **`/jalur-tujuan`** (`Jalur Saya`).
   - Seluruh item navigasi aktif memancarkan **`aria-current="page"`** (di Desktop Sidebar, Tablet Rail, Mobile TabBar, dan Mobile tombol Akun), menghapus penggunaan invalid `role="tab"`/`aria-selected` pada navigasi halaman.
5. **Satu Tabel Sumber label & ikon:** Urutan utama `SidebarV2` dan `TabBarV2` sama persis (`Arah Saya` → `Jelajah [bila aktif]` → `Langkah Saya` → `Jejak Waktu` → `Jalur Saya`) dan nama/ikon diturunkan konsisten dari definisi navigasi bersama.

---

## 3. Hasil Verifikasi Konsistensi Sesudah Implementasi (`verify-049-metrics.json`)

- **Mobile (`360×800` & `390×844` Terang — [after-02](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-02-arah-saya-360-light.png), [after-03](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-03-langkah-saya-390-light.png), [after-08](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-08-hapus-akun-360-light.png)):**
  - `TabBarV2` merender tepat 4 item `role="link"`: `Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya` (`role="tablist"` = `0`, `role="tab"` = `0`).
  - `/arah-saya`: `activeCurrentPage = ["Arah Saya"]`; tinggi tombol Header Mobile `Akun` = **`44 px`**.
  - `/langkah-saya`: `activeCurrentPage = ["Langkah Saya"]` (tidak lagi menyorot `Jejak Waktu`).
  - `/jalur-tujuan`: `activeCurrentPage = ["Jalur Saya"]` (tidak lagi menyorot `Arah Saya`).
  - `/akun` (ketuk 1 kali dari Header `Akun`): seluruh 4 bottom tab tidak aktif (`current !== "page"`), sedangkan Header menampilkan `<-` `Kembali` + **`Akun & Privasi`**.
- **Desktop & Tablet (`1280×800` & `768×1024` Terang/Gelap — [after-04](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-04-langkah-saya-1280-light.png), [after-05](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-05-jalur-saya-1280-dark.png), [after-06](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-06-arah-saya-768-dark.png)):**
  - `SidebarV2` merender 5 tautan dalam urutan identik: `["Arah Saya", "Langkah Saya", "Jejak Waktu", "Jalur Saya", "Akun & Privasi"]`.
  - `/langkah-saya` & `/jalur-tujuan` keduanya memiliki `<h1>` nyata (`h1Count >= 1`), `tablistCount: 0`.
  - **Browser Back / Forward:** Klik berantai ke `/jalur-tujuan` → `Back` → `/jejak-waktu` (`aria-current="page"` = `Jejak Waktu`) → `Forward` → `/jalur-tujuan` (`aria-current="page"` = `Jalur Saya`) sinkron penuh.
- **Pengalihan v1 & Rute Tertutup ([after-07](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-07-linimasa-redirect-1280-light.png)):**
  - `/linimasa` → `/arah-saya`; `/daftar-periksa` → `/langkah-saya`; `/arsip` → `/arah-saya` dengan **0 request background v1** (`/modul`, `/kartu`, `/konten/mapel` tidak terpanggil thanks to `<Navigator>` + `<SlotAplikasi />` di `app/(app)/_layout.tsx`).
