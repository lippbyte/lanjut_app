# Fase 5 — Audit Responsif & Pengalaman Mobile (`06-responsive-mobile-audit.md`)

> **Lingkup:** Pengujian langsung pada **5 viewport** (`360×800`, `390×844`, `768×1024`, `1280×800`, `1440×900`) di **Light Mode & Dark Mode**, ditambah simulasi ruang sempit **virtual keyboard `360×480`** dan telaah kode RN Mobile.

---

## 1. Ringkasan Hasil Pengukuran 5 Viewport (`Verified`)

| Perangkat / Viewport | Mode Tema | Layar Diuji | `scrollW` vs `innerW` | Horizontal Overflow | `tinyTargets44` | Bukti |
|---|---|---|---|---|---|---|
| **Mobile kecil (`360×800`)** | Light & Dark | `Pengantar`, `Masuk`, `Daftar`, `Arah Saya`, `Langkah Saya`, `Hapus Akun`, `404` | `360 === 360` | **Tidak (0)** | **0** | `02`, `04`, `05`, `06`, `08`, `18`, `21`, `22` |
| **Mobile besar (`390×844`)** | Light | `Arah Saya`, `Langkah Saya` | `390 === 390` | **Tidak (0)** | **0** | `09`, `20` |
| **Tablet (`768×1024`)** | Dark & Light | `Arah Saya` (rail sidebar kompak `88 px`) | `768 === 768` | **Tidak (0)** | **0** | `10-personaA-arah-768-dark.png` |
| **Desktop (`1280×800`)** | Light & Dark | `Masuk`, `Daftar`, `Arah Saya`, `Jejak Waktu`, `Langkah Saya`, `Jalur Saya`, `Akun`, `Kebijakan` | `1280 === 1280` | **Tidak (0)** | **0** | `01`, `03`, `07`, `11`, `13`–`17`, `19`, `23`–`25` |
| **Desktop lebar (`1440×900`)** | Light | `Arah Saya` | `1440 === 1440` | **Tidak (0)** | **0** | `12-personaA-arah-1440-light.png` |

> Target sentuh `>= 44 pt` (`Sentuh.tsx:78,82`), jarak antar tombol `>= 8 px` (`crampedGaps: []`), dan pencegahan horizontal overflow di 5 breakpoint standar sudah terpenuhi sangat baik.

---

## 2. Masalah Responsif, Mobile, & Perangkat Keras yang Ditemukan

### 2.1 Tumpang Tindih Virtual Keyboard pada Mobile (`360×480`, `UX-047-012`, **Verified**)
- Saat viewport disusutkan menjadi **`360×480`** (simulasi setengah layar termakan keyboard lunak Android/iOS) di halaman `/masuk`:
  - `pwBottom = 320 px`, sedangkan area aksi sticky bawah (`Masuk`) mulai pada `btnTop = 316 px` (`probe-modal-email` `vk360x480`).
  - Artinya footer sticky `KerangkaV2.tsx:120-129` (**tidak ikut tergulir di luar `<ScrollView>`**) mulai memotong `4 px` bagian bawah kolom Kata Sandi, dan pada formulir dengan lebih banyak bidang atau pesan galat, ruang gulir di antara atas layar dan footer sticky menjadi terlalu sesak.
- Pada `KerangkaV2.tsx:67,103`, `KeyboardAvoidingView` hanya memasang `behavior="padding"` untuk **iOS** (tanpa `keyboardVerticalOffset` dan tanpa penyesuaian Web/Android edge-to-edge), sedangkan `AppShellV2.tsx` tidak memakai `KeyboardAvoidingView` sama sekali (berpengaruh pada form panjang di dalam shell seperti `/hapus-akun` dan `TujuanTulisV2`).

### 2.2 Keterpotongan Tombol di `/hapus-akun` & Ketidakadaan Scroll di `+not-found` / `PengantarV2` (`UX-047-012`, **Verified**)
- **`/hapus-akun` di `360×800` (`18-personaA-hapus-akun-360-light.png`):**
  - Dalam tampilan awal tanpa scroll, tombol berbahaya `"Hapus akun permanen"` berada tepat di garis atas `TabBarV2` dan sebagian bawah tombol terpotong visual oleh bar navigasi bawah (`docOverflowLocked: true` di `ScrollViewStyleReset`). Pengguna tetap bisa menggulir sedikit, tetapi kondisi awal memberi kesan elemen terpotong.
  ![Tombol Hapus akun permanen terpotong sebagian di Mobile 360x800](evidence/screenshots/18-personaA-hapus-akun-360-light.png)
- **`app/+not-found.tsx:33-80` & `PengantarV2.tsx:68-123`:**
  - Kedua layar ini **tidak dibungkus `<ScrollView>` vertikal**, sementara `+html.tsx` menyertakan `ScrollViewStyleReset` (`body { overflow: hidden; height: 100% }`). Bila dibuka di layar sangat pendek, mode landscape HP, atau pembesaran font sistem 200%, konten kartu terpotong keras tanpa bisa digulir (*Likely/Verified dari struktur `body.overflow: hidden`*).

### 2.3 Posisi Navigasi Mobile, Satu Tangan, & Kembali (`UX-047-006`, **Verified**)
- **Keunggulan satu tangan:** `TabBarV2` bawah mudah dijangkau ibu jari; `KerangkaV2` meletakkan CTA primer `Masuk`/`Lanjut` di bagian bawah layar (`02`, `05`, `06`).
- **Hambatan nyata:**
  - Tombol `< Kembali` di `HeaderLayar` (`DaftarV2`, `06-daftar-ortu-360-light.png`) dan `AppShellV2` (`< Langkah Saya`, `20`, `22`) berada di pojok kiri atas (zona paling jauh dari ibu jari). Di Android/iOS, navigasi kembali tetap terbantu gesture hardware back, tetapi di Web Mobile pengguna harus menjangkau bagian paling atas layar.
  - Penyorotan tab aktif bawah di Mobile keliru untuk `Langkah Saya` (menyala tab `Jejak Waktu`, `20`) dan absen untuk `Jalur Saya` (kembali menyala `Arah Saya`).

### 2.4 Safe Area Tablet iPad & Penguncian Orientasi (`UX-047-024`, **Kode Verified**)
- `SidebarV2.tsx:99-115` tidak memakai `useSafeAreaInsets()`: pada iPad (`app.config.ts:108` `supportsTablet: true` dengan lebar ≥ 768 px memicu sidebar), bagian atas logo dan item paling bawah sidebar tidak terlindung dari status bar / home indicator iPadOS.
- `app/+html.tsx:15` belum menyertakan `viewport-fit=cover` untuk mode PWA standalone iOS ber-notch.
- `app.config.ts:82` menetapkan `orientation: 'portrait'` yang mengunci rotasi lanskap untuk seluruh perangkat ponsel native (ketegangan terhadap WCAG 1.3.4 *Orientation* bagi pengguna disabilitas motorik yang memasang ponsel di dudukan lanskap).
- **Tablet `768×1024` (`10-personaA-arah-768-dark.png`):** Rail sidebar kompak `88 px` terlihat seimbang dengan label singkat (`Arah`, `Waktu`, `Langkah`, `Jalur`, `Akun`) serta konten 2 kolom di kanan; namun `SidebarV2` memaksa `baris={2}` pada label rail yang rawan terpotong elipsis bila pengguna membesarkan skala font sistem (*Dynamic Type*).
