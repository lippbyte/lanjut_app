# Tahap H — Hasil Regresi, Build, Aksesibilitas & Uji Nyata (`08-regression-results.md`)

> Seluruh angka dan status di bawah berasal langsung dari keluaran eksekusi sesudah suntingan kode terakhir pada sesi `LANJUT_049`.

---

## 1. TypeScript, Linter/Token & Gerbang Rilis

| Pemeriksaan | Perintah | Hasil Aktual Terukur |
|---|---|---|
| **TypeScript (`tsc --noEmit`)** | `npx tsc --noEmit` | **Lulus (`TSC_EXIT=0`)**, 0 error kompilasi. |
| **Audit Kontras & Saklar (`--tanpa-db`)** | `node server/tools/audit-siap-tester.js --tanpa-db` | `ringkas031bGagal: 0`, `pasanganKomponenTotal: 28` (`pasanganKomponenGagal: []`), `ruteV1DalamShellGelap: 18/18` lolos, `semuaAlatDialihkanSaatMati: true`, `kesegaranJadwal.segar: true`. |
| **Release Gate CLI** | `npm run periksa-gerbang-rilis` | **Tetap tertahan oleh 22 pemblokir pra-rilis bawaan (`exit 1`)**: 19 isian `[ISI]` pada `lib/kebijakan-privasi.json` + 3 bundel teks berstatus draf (+ 41 berkas / 144 penanda draf non-pemblokir). |
| **Keutuhan `lib/kebijakan-privasi.json`** | `git diff --stat -- lib/kebijakan-privasi.json` | **0 baris berubah** (identik dengan `HEAD` / hasil Task 048). |

---

## 2. Rangkaian Tes Terfokus & Baru (`server/tests`)

Dijalankan dari `LANJUT - App/server` dengan `NODE_ENV=test DB_NAME=lanjut_test LEWATI_TES_LUAR_REPO=1`:

```
node --test tests/navigasi-049.test.js tests/navigasi-v2.test.js tests/akun-privasi-v2.test.js \
  tests/jejak-waktu-langkah-saya-v2.test.js tests/jejak-waktu-langkah-saya-042.test.js \
  tests/jelajah-v2.test.js tests/jalur-saya-v2.test.js tests/alat-belajar-saklar-040.test.js \
  tests/alur-masuk-v2.test.js tests/responsif-web-045.test.js tests/web-fungsional-046.test.js \
  tests/perbaikan-mode-gelap-039.test.js tests/perbaikan-kritis-048.test.js tests/mode-gelap-v2.test.js \
  tests/rekam-jejak-v2.test.js tests/persetujuan-orang-tua-041.test.js \
  tests/periksa-gerbang-rilis.test.js tests/sandi-baru-app.test.js
```

- **Hasil:** **`246` dari `246` tes lulus (`74` sub-rangkaian, `0` gagal, `0` dilewati, `TEST_EXIT=0`)**.
- **Tambahan `tests/fondasi-desain-v2.test.js`:** **`29/30` lulus** (`Target sentuh dan aksesibilitas bawaan` lulus setelah `Teks.tsx` memancarkan `accessibilityRole={judul ? 'header' : undefined}` untuk `judulKecil`; **1 kegagalan pra-ada yang disengaja:** `app/+not-found.tsx` memakai token v2 sesuai keputusan Task 046).
- *(Catatan transparansi cakupan: menjalankan glob penuh `tests/*.test.js` di dalam sandbox terisolasi terhenti/gagal pada tes DB & peninggalan lama seperti `kebijakan-privasi.test.js`, `perbaikan-080b.test.js`, `beranda-hero-navigasi.test.js`; seluruh modul terdampak Task 048 & 049 diverifikasi 100% di 18 suite terfokus di atas serta Chrome E2E nyata.)*

### Test Lama yang Diperbarui Beserta Alasan (`§13.1`)
1. `server/tests/navigasi-v2.test.js` (`L150`, `L522`, `L554`): diperbarui dari tab 3-item (`Profil Saya` cadangan `/akun`) menjadi **4 pilar utama (`Arah Saya`, `Langkah Saya`, `Jejak Waktu`, `Jalur Saya`)**, dari `peran="tab"` menjadi `peran="link" saatIni={sedang}` dalam `<Nav>`, serta fallback `/akun -> /arah-saya` dan `/hapus-akun -> /akun`.
2. `server/tests/akun-privasi-v2.test.js` (`L108`): diperbarui agar memverifikasi akses `/akun` 1 ketuk lewat Header Mobile `Akun` (`tombolAkunMobile`/`router.push('/akun')`), `ruteTerjangkauV2.has('/akun')`, Sidebar Desktop `Pendukung`, serta pintu `/discover-profil -> /akun`.
3. `server/tests/jejak-waktu-langkah-saya-v2.test.js` (`L118`): mengganti pemeriksaan `PINTU_TAB_V2` `/jejak-waktu -> /langkah-saya` (yang dihapus karena redundan) menjadi verifikasi keduanya sebagai tab utama sejajar di `KONFIGURASI_TAB_V2`.
4. `server/tests/jelajah-v2.test.js` (`L109`): disesuaikan dengan pemisahan tab `Profil Saya` dari utilitas `/akun`.
5. `server/tests/jejak-waktu-langkah-saya-042.test.js` (`L281`): diperluas untuk mencakup fallback `TEKS_LANGKAH_SAYA.kosongTombolTujuan` (`Buka Jalur Saya`) pada SMP.
6. `server/tests/alat-belajar-saklar-040.test.js` (`L307`): diperbarui dari pola mount tersembunyi `<View style={s.tersembunyi}>{children}</View>` (sekarang dilarang karena memicu request v1 di latar belakang) ke pengalihan `tujuanAlih` tanpa mount `{children}` + guard `SlotAplikasi`.
7. `server/tests/perbaikan-mode-gelap-039.test.js` (`L125`, `L219`, `L233`, `L246`): diperbarui untuk atribut `<Main id="konten-utama">`, `TabBarV2` `peran="link" saatIni={sedang}`, serta salinan `Prodi opsional · Ubah di Akun & Privasi`.

---

## 3. Verifikasi Bundel Web Nyata + Headless Chrome + Express + MySQL (`lanjut_dev`)

- **Bundel Uji:** Diekspor ke `scratch/dist-e2e/` (`npx expo export --platform web --clear`, `entry-24bfebf697780a418c3af4c38d848796.js`) dengan `EXPO_PUBLIC_ALUR_MASUK_V2=1`, `EXPO_PUBLIC_NAVIGASI_V2=1`, `EXPO_PUBLIC_MODE_GELAP=1`, `EXPO_PUBLIC_KELOLA_DATA_AKUN=1`, `EXPO_PUBLIC_JALUR_TUJUAN=1` dan seluruh flag tertunda mati (`DISCOVER=0`, `PORTOFOLIO=0`, `ALAT_BELAJAR=0`, `MIKROFON_NGOBROL=0`). `LANJUT - App/dist/` bawaan tidak disentuh.
- **Ringkasan `verify_049_chrome.py` (`VERIFY_049_OK`):**
  - `routes`: `14` pengukuran halaman; `viewports`: `8` sapuan (`360×800`, `390×844`, `768×1024`, `1280×800`, `1440×900` Terang/Gelap + `360×480` VK).
  - `overflow`: **0 kasus** di seluruh `22` pengukuran (`sw <= cw`).
  - `tablistCount`: **`0`**, `roleTabCount`: **`0`**, `svgsNoAriaHidden`: **`0`** di seluruh layar.
  - `modal_audit`: `dialogCount: 1`, `nestedDialogs: 0`, `ariaLabel: "Kebijakan Privasi"`.
  - `keyboard`: `skip_link_tab -> #konten-utama -> inside_main: true`; `modal_tab_trap_ok: true`; `modal_escape_closes: true`; `modal_focus_restored_label: "Baca lengkap"`.
  - `vk_360x480`: `pwBottom: 322`, `btnTop: 457`, **`overlapPx: 0`**.
  - `back_forward_nav`: `back: { path: "/jejak-waktu", active: "Jejak Waktu" }`, `forward: { path: "/jalur-tujuan", active: "Jalur Saya" }`.
  - `api_calls_on_arsip`: **0** panggilan `/modul`, `/kartu?sumber=pengguna`, atau `/konten/mapel` (kebocoran 3 API latar baseline tereliminasi penuh).
  - `page_errors`: **`[]` (`0`)**, `http_5xx`: **`[]` (`0`)**.
  - `console_errors`: **`2`** pesan identik `'Failed to load resource: the server responded with a status of 403 (Forbidden)'` yang wajar ketika Persona D (SMP tanpa `event_sekolah_aktif`) mengakses `/langkah-saya` (`GET /api/v1/pengguna/event`), tertangani aman oleh fallback CTA `Buka Jalur Saya`.
  - `personas`: Persona A (`SMK 12`), B (`SMA 12 + Prodi`), C (`SMA 11`), D (`SMP 8`) seluruhnya lulus dan terhapus bersih lewat UI (`clean-049-users.cjs` mengonfirmasi **`REMAINING: []`**).
