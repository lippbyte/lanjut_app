# Perbaikan UX-047-004 — Aksesibilitas Papan Ketik Radio, Checkbox, Switch, Tab & ARIA

- **Temuan:** `UX-047-004` (Kritis / P0)
- **Status Akhir:** `DONE`

---

## 1. Masalah yang Ditemukan pada LANJUT_047
1. Pada Web (`react-native-web` v0.21.2), `PressResponder.isValidKeyPress` hanya mengaktifkan `onPress` lewat tombol `Space` ketika target memiliki `role === 'button'` atau elemen `<button>`. Seluruh komponen v2 dengan peran `radio`, `checkbox`, `switch`, dan `tab` mengabaikan `Space` (dan memicu pengguliran halaman standar browser).
2. `radiogroup` di berbagai layar v2 (`Pilihan`, `PilihModeTampilanV2`, `AkunPrivasiV2`, `LangkahSayaV2`, `JalurSayaV2`, `JelajahV2`, `RekamJejakV2`) belum mendukung navigasi tombol panah WAI-ARIA (`ArrowDown`/`ArrowRight`/`ArrowUp`/`ArrowLeft`/`Home`/`End`).
3. `Sentuh.tsx` meneruskan `aria-selected={terpilih}` tanpa memfilter peran, sehingga elemen `role="radio"` sempat memancarkan atribut WAI-ARIA tidak sah (`aria-selected`) alih-alih cukup `aria-checked`.

---

## 2. Perubahan Teknis yang Diterapkan

### A. Logika Murni (`LANJUT - App/lib/aksesibilitasKeyboardV2.ts`)
- `perluAktivasiSpasiKustom({ peran, kunci, mati, berulang })`:
  - Bernilai `true` **hanya** untuk peran `'radio' | 'checkbox' | 'switch' | 'tab'` saat `Space` (`' '` / `'Spacebar'`), tidak `mati` (`nonaktif || sibuk`), dan bukan key repeat (`!e.repeat`).
  - Mengembalikan `false` untuk `button` (sudah ditangani `PressResponder`), `link`, dan tombol `Enter` (mencegah double-toggle dengan `keyupHandler` RNW).
- `indeksSasaranPanahRadio(indeksSaatIni, jumlah, kunci)`:
  - Menghitung perpindahan melingkar untuk `ArrowDown` / `ArrowRight` (`+1`), `ArrowUp` / `ArrowLeft` (`-1`), `Home` (`0`), dan `End` (`jumlah - 1`).
- `nilaiAriaSelectedV2()` & `nilaiAriaCheckedV2()`:
  - `aria-selected` hanya dipancarkan pada `peran === 'tab'`.
  - `aria-checked` hanya dipancarkan pada `radio`, `checkbox`, `switch`.

### B. Pembungkus Sentuh Terpusat (`LANJUT - App/components/v2/Sentuh.tsx`)
- Hanya ketika `Platform.OS === 'web'`:
  - `onKeyDown` memanggil `e.preventDefault()` + `e.stopPropagation()` + `onPress()` tepat satu kali saat `perluAktivasiSpasiKustom(...) === true` — menghentikan pengguliran halaman sekaligus memicu perubahan status radio/checkbox/tab.
  - Untuk `peran === 'radio'` di dalam kontainer `[role="radiogroup"]`: membaca daftar `[role="radio"]:not([aria-disabled="true"])`, menggeser `.focus()` ke opsi sasaran pada penekanan panah / `Home` / `End`, dan mengaktifkan opsi sasaran (`sasaran.click()`) bila berpindah elemen sehingga seluruh 7 pemakaian `radiogroup` v2 terlindungi secara konsisten tanpa duplikasi logika.
- Penyesuaian ekspektasi test konsisten dilakukan pada `server/tests/fondasi-desain-v2.test.js` dan `server/tests/jejak-waktu-langkah-saya-v2.test.js` untuk `ariaSelected` / `ariaChecked`.
