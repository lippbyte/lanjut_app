# Tahap F — Responsive Navigation Experience (`06-responsive-navigation.md`)

> **Lingkup (§10):** Evaluasi desain dan fungsi navigasi lintas 5 viewport (`360×800`, `390×844`, `768×1024`, `1280×800`, `1440×900`) pada Light & Dark Mode, pemilihan pola Tablet, serta ketahanan form terhadap Virtual Keyboard (`360×480`) dan font scaling.

---

## 1. Evaluasi per Kategori Perangkat

### 1.1 Mobile (`360×800` & `390×844`)
- **Jumlah item & kepadatan:** Dengan 4 tab utama bawah (`Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`) saat `JALUR_TUJUAN=1`, setiap tab memperoleh lebar **`90 px` di `360 px`** (`97.5 px` di `390 px`). Label `baris={2}` + pil ikon terpusat cukup lega tanpa menabrak atau terpotong elipsis.
- **Navigasi Sekunder (`Akun`):** Header atas Mobile menaruh logo `Lanjut.` di kiri dan pil berikon + label **`Akun`** (`>= 44 pt` tinggi × lebar nyaman, `accessibilityLabel="Akun & Privasi"`) di kanan. Pada halaman sekunder/anak (`/akun`, `/hapus-akun`, `/terima-kebijakan`, `/jalur-tujuan-tulis`), Header menampilkan tombol `<` Kembali + judul layar jelas; bottom bar tetap tampil agar pengguna dapat beralih langsung antar 4 pilar utama tanpa harus menekan Kembali berkali-kali.
- **Scroll & Ruang Bawah:** Menambahkan sedikit padding bawah konten (`paddingBottom: ruang.r5` pada `HapusAkunV2`) dan memastikan `+not-found.tsx`, `PengantarV2`, dan `HapusAkunV2` tidak memotong tombol aksi di tinggi pendek (`360×800` / `360×480`).
- **Tampilan saat berada di `/akun` & `/hapus-akun`:** Ketika mengetuk tombol `Akun` (area `44 px` di header Mobile), `AppShellV2` menampilkan sub-header `<- Kembali` + judul (`Akun & Privasi` / `Hapus Akun`), sedangkan seluruh 4 tab bawah tetap tidak aktif agar pengguna bisa berpindah keluar atau kembali dengan 1 ketuk ([after-08](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-08-hapus-akun-360-light.png)).

### 1.2 Tablet (`768×1024`) — Pemilihan Pola Navigasi (§10.2)
Alternatif yang dievaluasi untuk lebar `768–1023 px`:
1. **Navigation Rail Ringkas (`88 px`, expandable ke `256 px` melalui tombol toggle sidebar) — POLA TERPILIH:**
   - Pada `768 px`, konten masih memperoleh `768 - 88 = 680 px` ruang bersih (cukup nyaman untuk grid 2 kolom kartu `Arah Saya`, `Langkah Saya`, & `Jalur Saya`, tanpa harus mempersempit konten jadi 1 kolom).
   - Berbeda dari bottom tab bar pada tablet besar (di mana pengguna harus menggerakkan kedua tangan jauh ke tepi bawah 1024 px) atau drawer tersembunyi (yang menyembunyikan seluruh peta aplikasi di balik hamburger), **compact navigation rail** menjaga orientasi posisi *selalu terlihat* sekaligus hemat ruang.
   - Menggunakan data & pengelompokan identik (`Utama` vs garis pemisah `Pendukung`) dengan Desktop Sidebar sehingga transisi tablet <-> desktop terasa mulus tanpa belajar ulang.
   - **Perbaikan Wajib 049 di Tablet (`UX-047-024`):** Tambahkan `useSafeAreaInsets()` pada `SidebarV2` agar status bar & home indicator iPadOS tidak menabrak logo atau menu terbawah.

### 1.3 Desktop (`1280×800` & `1440×900`)
- Sidebar `256 px` penuh (dapat diciutkan manual ke `88 px`) memberi batas jelas antara area utama (`Navigasi utama`: 4 pilar) dan utilitas (`Area pendukung`: `Akun & Privasi`), konten dibatasi `maxWidth: 1040 px` (dashboard) / `680 px` (form) / `720 px` (baca) agar panjang baris tetap ergonomis.
- **Perbaikan Wajib 049 di Desktop:**
  - Tampilkan `<h1>` judul layar di `LangkahSayaV2` dan `JalurSayaV2` (yang sebelumnya kosong karena AppBar desktop disembunyikan pada rute utama).
  - Buat background `HeaderLayar` transparan saat `tanpaTepi=true` agar tidak meninggalkan kotak `#FFFFFF` di atas permukaan kartu `#F4F7FB` pada Desktop auth/form (`UX-047-015`).

### 1.4 Simulasi Virtual Keyboard (`360×480`) & Pembesaran Layar
- **Temuan Baseline (`before-01-masuk-vk-360x480.png`):** Ketika tinggi viewport menyusut menjadi `480 px` pada `/masuk`, footer `s.aksi` (`KerangkaV2.tsx`) yang terpisah di luar `<ScrollView>` menimpa bagian bawah kolom `Kata sandi` sebesar **`6 px`** (`pwBottom: 322 > btnTop: 316`), dan pada layar lebih sempit menghalangi input saat mengetik.
- **Solusi Task 049:**
  - Pada `KerangkaV2`, gunakan tinggi dinamis `useResponsifV2().tinggi`: ketika `!kartuDesktop && tinggi < 580`, pindahkan blok `{aksi}` ke dalam aliran `<ScrollView>` di bawah `{children}` alih-alih terkunci di bawah luar `<ScrollView>`! Dengan demikian input aktif selalu bebas digulir penuh (`0 px` overlap) baik saat virtual keyboard Android/iOS muncul maupun saat zoom tinggi di desktop/mobile Web.
  - Tambahkan `viewport-fit=cover` di `app/+html.tsx`.
  - Pastikan `+not-found.tsx` dan `PengantarV2.tsx` terbungkus `<ScrollView>` vertikal agar tidak pernah terpotong pada layar pendek atau zoom 200%.
  - Pastikan `HapusAkunV2.tsx` serta form lain dalam `AppShellV2` memakai jarak nyaman & scrollable penuh di atas keyboard virtual.

---

## 2. Verifikasi Lintas 5 Viewport × Terang/Gelap & `360×480` VK (`verify-049-metrics.json`)

| Viewport & Mode | Layar Terverifikasi | Horizontal Overflow (`sw <= cw`) | Bukti Visual / Hasil Kunci |
|---|---|---|---|
| **`360×480` Light (Simulasi VK)** | `/masuk`, `PengantarV2` | `false` (`360 <= 360`) | [after-01-masuk-vk-360x480.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-01-masuk-vk-360x480.png) — `pwBottom: 322`, `btnTop: 457`, **`overlapPx: 0`** (sebelumnya `6 px`). |
| **`360×800` Light** | `/arah-saya`, `/hapus-akun` | `false` (`360 <= 360`) | [after-02-arah-saya-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-02-arah-saya-360-light.png), [after-08-hapus-akun-360-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-08-hapus-akun-360-light.png) — Header pill `Akun` = `44 px`; tombol `Hapus akun permanen` & `Batal` utuh di atas tab bar. |
| **`390×844` Light** | `/langkah-saya`, `/jalur-tujuan`, `/akun` | `false` (`390 <= 390`) | [after-03-langkah-saya-390-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-03-langkah-saya-390-light.png) — Masing-masing menyorot tepat tabnya sendiri (`0` sorotan keliru di `/akun`). |
| **`768×1024` Dark (Tablet Rail)** | `/arah-saya` | `false` (`768 <= 768`) | [after-06-arah-saya-768-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-06-arah-saya-768-dark.png) — Rail `SidebarV2` berpadding `useSafeAreaInsets`, grid 2 kolom lega. |
| **`1280×800` Light & Dark** | `/masuk`, `/arah-saya`, `/langkah-saya`, `/jejak-waktu`, `/jalur-tujuan`, `/akun`, `/discover` (404), `/kebijakan-privasi` | `false` (`1280 <= 1280`) | [after-04-langkah-saya-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-04-langkah-saya-1280-light.png), [after-05-jalur-saya-1280-dark.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-05-jalur-saya-1280-dark.png), [after-07-linimasa-redirect-1280-light.png](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/docs/navigation-049/evidence/screenshots/after-07-linimasa-redirect-1280-light.png) — `HeaderLayar` tanpa kotak putih di mode gelap. |
| **`1440×900` Dark** | `/arah-saya` | `false` (`1440 <= 1440`) | Konten terkekang rapi oleh `lebarKonten` tanpa peregangan berlebihan. |
