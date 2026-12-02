# Tahap 5 — Uji Responsif, Zoom 200%, Keyboard & Screen Reader (`docs/refinement-051/05-responsive-testing.md`)

> Hasil pengujian langsung pada bundel Web produksi lokal ([dist/](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/dist)) melalui Google Chrome Headless + DevTools CDP (`Accessibility.getFullAXTree`) terhadap API `lanjut_dev` ([api/v1](file:///d:/DATA%20ALIF/Project%20-%20Profesional/EDILAKSO%20Group/LANJUT%20-%20Project/LANJUT%20-%20App/server/src/index.js)).

---

## 1. Matriks 6 Viewport × 2 Mode × 5 Rute MVP (`60` Render)

Semua render diperiksa dengan akun uji nyata (`uji051_130431`, nama panjang `"Rafi Aditya Pratama Nusantara Gemilang Test051"`), tujuan ganda aktif, 1 langkah aktif + 1 langkah ditunda, dalam Mode Terang (`rgb(255, 255, 255)`) dan Mode Gelap (`rgb(12, 27, 51)`).

| Viewport | Kategori | Mode Terang (`overflowPx` / `< 43.5px`) | Mode Gelap (`overflowPx` / `< 43.5px`) | `hasMain` (`5/5` rute) | Target Terinspeksi per Rute |
|---|---|---|---|---|---|
| `360×480` | Mobile pendek (simulasi keyboard virtual) | `0` / `0` | `0` / `0` | Ya | `11, 20, 8, 20, 13` |
| `360×800` | Mobile standar sempit | `0` / `0` | `0` / `0` | Ya | `11, 20, 8, 20, 13` |
| `390×844` | Mobile modern | `0` / `0` | `0` / `0` | Ya | `11, 20, 8, 20, 13` |
| `768×1024` | Tablet | `0` / `0` | `0` / `0` | Ya | `12, 21, 9, 21, 14` |
| `1280×800` | Laptop / Desktop standar | `0` / `0` | `0` / `0` | Ya | `12, 21, 9, 21, 14` |
| `1440×900` | Desktop lebar | `0` / `0` | `0` / `0` | Ya | `12, 21, 9, 21, 14` (Terang); `7, 13, 7, 7, 14` (Gelap*) |

> **Total:** **`60` kombinasi viewport × mode × rute**, **`0` overflow horizontal**, **`0` target sentuh `< 43.5 px`**, **`5/5` rute memiliki `<main id="konten-utama">` & `document.title` spesifik rute**.  
> `*Catatan 1440×900 Gelap:` pada akhir sapuan ke-60 tanpa jeda, pengulangan GET memicu pembatas laju pengembangan (`batasGlobal` 300 req/15 menit pada request #303–321), sehingga beberapa daftar bersarang tidak me-render item anak pada tangkapan terakhir tersebut; `overflowPx` dan `smallTargetsCount` tetap `0`. Server API di-restart bersih sebelum uji penghapusan akun `/hapus-akun`.

---

## 2. Simulasi Reflow Zoom 200% (`640×400` Web)

| Rute | `scrollWidth` / `clientWidth` | `overflowPx` | Target Terinspeksi | Target `< 43.5 px` | `hasMain` | `document.title` |
|---|---|---|---|---|---|---|
| `/arah-saya` | `640 / 640` | `0` | `11` | `0` | Ya | `Arah Saya — LANJUT` |
| `/langkah-saya` | `640 / 640` | `0` | `20` | `0` | Ya | `Langkah Saya — LANJUT` |
| `/jejak-waktu` | `640 / 640` | `0` | `8` | `0` | Ya | `Jejak Waktu — LANJUT` |
| `/jalur-tujuan` | `640 / 640` | `0` | `20` | `0` | Ya | `Jalur Saya — LANJUT` |
| `/akun` | `640 / 640` | `0` | `13` | `0` | Ya | `Akun & Privasi — LANJUT` |

---

## 3. Verifikasi Keyboard-Only, Fokus, Modal Trap, & Accessibility Tree (Chrome CDP)

1. **`PengantarV2`:** Tombol panah keyboard `ArrowRight` memajukan `Kartu 1 dari 3` → `Kartu 2 dari 3`; tombol `Sebelumnya` mengembalikan ke `Kartu 1 dari 3`. AX-Tree hanya memuat tepat `1` heading level `1` aktif (`"Selamat datang di LANJUT"`).
2. **`LewatiKontenAuthV2` (Skip Link Auth):** Berada di indeks fokus ke-0 DOM (`<a href="#konten-utama">Lewati ke konten utama</a>`); menekan `Shift+Tab` dari `#konten-utama` di `/daftar` menampilkan pil kontras tinggi di `(16, 16)` berukuran `187.4 × 55 px`, dan menekan `Enter` memindahkan fokus ke `<main id="konten-utama">`.
3. **`MasukV2`:** Kirim kosong menampilkan pesan validasi `"Isi nama pengguna dulu."` dan langsung memindahkan fokus ke kolom `<input>` pertama; tombol toggle lihat kata sandi berukuran `44 × 44 px` dan mengubah `<input type>` ke `"text"` + memperbarui label menjadi `"Sembunyikan kata sandi"`.
4. **Alur Daftar & `DialogV2` Trap (`PromptKebijakanV2`):**
   - Memilih `"Belum"` (usia < 18) mengarah ke langkah konfirmasi orang tua/wali dengan tombol `Lanjut` dalam status `aria-disabled="true"` sampai kotak centang dipilih.
   - Membuka modal `"Baca lengkap"` memunculkan `[role="dialog"]`, mengunci `document.body.style.overflow = "hidden"`, memfokuskan isi dialog, menahan `Tab` tetap di dalam dialog, dan saat menekan `Escape` menutup dialog, mengembalikan `overflow`, serta memulihkan fokus persis ke tombol `"Baca lengkap"`.
5. **`JalurSayaV2`:** Menyimpan jalur mengumumkan status `"Pilihan jalur tersimpan."`; menyimpan tujuan kosong memfokuskan kolom wajib; menekan `Selesai` memfokuskan tombol konfirmasi sebaris `"Batal"` lalu setelah disetujui memperbarui `#status-jalur-saya` menjadi `"Tujuan ditandai tercapai."`.
6. **`LangkahSayaV2`:** Pada `ModalTambahLangkahV2`, tombol panah `ArrowRight` pada tab memindahkan antar-tab (`Saran jalur` ↔ `Tulis sendiri` hingga input kustom tampil); menambah langkah mengumumkan `"Langkah ditambahkan."`. Pada `360×800`, bagian `Ditunda` merender teks penuh tanpa terjepit 1 kata/baris.
7. **`PilihModeTampilanV2`:** Memilih `Gelap` menyalakan `aria-checked="true"` dan mengumumkan `"Mode tampilan diperbarui."`.
8. **`HapusAkunV2`:** Kirim tanpa centang → fokus berpindah ke `#centang-paham-hapus`; centang tanpa sandi → fokus berpindah ke `<input>` kata sandi; sandi salah → HTTP `401 KREDENSIAL_SALAH` `"Kata sandi tidak cocok."`; sandi benar → HTTP `200 {"ok":true,"data":{"dihapus":true}}`, diarahkan ke `/masuk`, dan `REMAINING: []` terkonfirmasi di `lanjut_dev`.
9. **CDP AX-Tree Snapshot (`9` layar/keadaan):** Seluruh 9 audit (`pengantar_1`, `masuk_light`, `jalur_saya_light`, `langkah_saya_light`, `langkah_saya_360_light`, `jejak_waktu_360_light`, `akun_360_light`, `arah_1280_dark`, `hapus_akun`) mencatat **`1` `<h1>` aktif**, **`0` empty headings**, **`0` unnamed interactive controls**, dan **`main` landmark di `9/9`** (ditambah `navigation` pada semua rute dalam app dan `banner` pada rute mobile `360×800`).
