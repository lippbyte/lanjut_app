// LANJUT_051: Accessibility & Visual Refinement regression suite.
// Menguji utilitas aksesibilitas papan ketik Web, pengurangan gerak Web, token dua mode,
// komponen primitif v2 (Teks, PesanStatus, Isian, Tombol, DialogV2), normalisasi navigasi,
// propagasi galat jaringan hook, kontrol konfirmasi/fokus layar MVP, draf teks, dan 0 HEX.

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const AKAR_APP = path.join(__dirname, '..', '..');
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');
const ts = require(require.resolve('typescript', { paths: [AKAR_APP] }));

const kb = muatModulApp('lib/aksesibilitasKeyboardV2');
const navV2 = muatModulApp('lib/navigasiV2');
const alurMasukV2 = muatModulApp('lib/alurMasukV2');
const langkahV2 = muatModulApp('lib/langkahSayaV2');
const jalurV2 = muatModulApp('lib/jalurSayaV2');
const akunV2 = muatModulApp('lib/akunPrivasiV2');
const warnaV2 = muatModulApp('theme/v2/warna');
const kontrasV2 = muatModulApp('theme/v2/kontras');
const tokenV2 = muatModulApp('theme/v2/token');

function ast(rel) {
  return ts.createSourceFile(rel, baca(rel), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
}

function jelajah(node, fn) {
  fn(node);
  ts.forEachChild(node, (anak) => jelajah(anak, fn));
}

// ---------------------------------------------------------------------------------------------
describe('LANJUT_051 — Primitif Aksesibilitas, Papan Ketik & Gerak Terkurangi', () => {
  test('perluAktivasiEnterLink & indeksSasaranPanahTab bekerja konsisten serta mencegah aktivasi saat mati/berulang', () => {
    assert.equal(kb.perluAktivasiEnterLink({ peran: 'link', kunci: 'Enter' }), true);
    assert.equal(kb.perluAktivasiEnterLink({ peran: 'link', kunci: 'Enter', mati: true }), false);
    assert.equal(kb.perluAktivasiEnterLink({ peran: 'link', kunci: 'Enter', berulang: true }), false);
    assert.equal(kb.perluAktivasiEnterLink({ peran: 'button', kunci: 'Enter' }), false);
    assert.equal(kb.perluAktivasiEnterLink({ peran: 'link', kunci: ' ' }), false);

    assert.equal(kb.indeksSasaranPanahTab(0, 2, 'ArrowRight'), 1);
    assert.equal(kb.indeksSasaranPanahTab(1, 2, 'ArrowRight'), 0);
    assert.equal(kb.indeksSasaranPanahTab(0, 2, 'ArrowLeft'), 1);
    assert.equal(kb.indeksSasaranPanahTab(1, 3, 'Home'), 0);
    assert.equal(kb.indeksSasaranPanahTab(0, 3, 'End'), 2);
    assert.equal(kb.indeksSasaranPanahTab(0, 3, 'ArrowDown'), null);
    assert.equal(kb.indeksSasaranPanahTab(-1, 2, 'ArrowRight'), null);
    assert.equal(kb.indeksSasaranPanahTab(0, 0, 'ArrowRight'), null);
  });

  test('useKurangiGerak membaca prefers-reduced-motion Web secara sinkron sejak render pertama', () => {
    const src = baca('hooks/useKurangiGerak.ts');
    assert.match(src, /function bacaKurangiGerakAwalWeb\(\): boolean/);
    assert.match(src, /window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/);
    assert.match(src, /useState<boolean>\(bacaKurangiGerakAwalWeb\)/);
  });

  test('Teks mendukung label, badanTebal, bahaya/teksPadaBahaya, tabular-nums, dan H1/H2 Web bersih', () => {
    assert.ok(tokenV2.tipografi.label);
    assert.ok(tokenV2.tipografi.badanTebal);
    assert.equal(tokenV2.tipografi.label.fontFamily, tokenV2.keluargaHuruf.judulTebal);

    const teksSrc = baca('components/v2/Teks.tsx');
    assert.match(teksSrc, /'teksPadaBahaya'/);
    assert.match(teksSrc, /'bahaya'/);
    assert.match(teksSrc, /angkaTabular\?: boolean/);
    assert.match(teksSrc, /fontVariant:\s*\['tabular-nums'\]/);
    assert.match(teksSrc, /const adalahH1 = varian === 'h1' \|\| varian === 'hero';/);
    assert.match(teksSrc, /if \(adalahH1\) \{\s*return \(\s*<H1\b[^>]*aria-level=\{web \? 1 : undefined\}/);
    assert.match(teksSrc, /if \(varian === 'h2'\) \{\s*return \(\s*<H2\b[^>]*aria-level=\{web \? 2 : undefined\}/);
  });

  test('PesanStatus memancarkan role="status" (sukses) dan role="alert" (galat) dengan ikon non-warna', () => {
    const src = baca('components/v2/PesanStatus.tsx');
    assert.match(src, /role=\{web \? \(galat \? 'alert' : 'status'\) : undefined\}/);
    assert.match(src, /aria-live=\{web \? \(galat \? 'assertive' : 'polite'\) : undefined\}/);
    assert.match(src, /<Ikon nama=\{galat \? 'waspada' : 'centang'\}/);
  });

  test('Isian menghubungkan aria-describedby, mendukung wajib, ref teks, dan tombol sandi >= 44pt', () => {
    const src = baca('components/v2/Isian.tsx');
    assert.match(src, /export type RefTeksIsian = TextInput;/);
    assert.match(src, /aria-describedby=\{web \? deskripsiIds : undefined\}/);
    assert.match(src, /wajib \? `\$\{label\} \(wajib\)` : label/);
    assert.match(src, /inputRef\?: React\.RefObject<TextInput \| null>/);
    assert.match(src, /Sembunyikan \$\{label\.toLowerCase\(\)\}/);

    const idx = baca('components/v2/index.ts');
    assert.match(idx, /type RefTeksIsian/);
  });

  test('Tombol mendukung varian destruktif, mempertahankan fokus saat memuat, dan menyembunyikan spinner dari pembaca layar', () => {
    const src = baca('components/v2/Tombol.tsx');
    assert.match(src, /destruktif:\s*\{\s*latar:\s*'bahaya',\s*latarTekan:\s*'bahayaTekan',\s*garis:\s*'bahaya',\s*teks:\s*'teksPadaBahaya'\s*\}/);
    assert.match(src, /sibuk=\{memuat\}/);
    assert.match(src, /aria-hidden=\{Platform\.OS === 'web' \? true : undefined\}/);
    assert.match(src, /kurangiGerak/);
  });
});

// ---------------------------------------------------------------------------------------------
describe('LANJUT_051 — Token Dua Mode, Fokus CSS, dan Dialog Modal Web', () => {
  test('Token warna terang & gelap memiliki bahaya, garisHalus, dan seluruh PASANGAN lulus ambang WCAG', () => {
    for (const [namaMode, palet] of [
      ['terang', warnaV2.warnaTerang],
      ['gelap', warnaV2.warnaGelap],
    ]) {
      for (const kunci of ['bahaya', 'bahayaTekan', 'bahayaLatar', 'teksPadaBahaya', 'peringatan', 'peringatanLatar', 'info', 'infoLatar']) {
        assert.ok(palet[kunci], `${namaMode}.${kunci} wajib tersedia`);
      }
      for (const p of warnaV2.PASANGAN) {
        const rasio = kontrasV2.rasioKontras(palet[p.depan], palet[p.latar]);
        const min = p.jenis === 'teks' ? 4.5 : 3;
        assert.ok(rasio >= min, `${namaMode}: ${p.depan}/${p.latar} = ${rasio.toFixed(2)} < ${min}`);
      }
    }
  });

  test('app/+html.tsx tidak memakai HEX hardcode di CSS fokus dan menyembunyikan ring klik mouse pada #konten-utama', () => {
    const htmlSrc = baca('app/+html.tsx');
    assert.doesNotMatch(htmlSrc, /#3B5F80/i);
    assert.match(htmlSrc, /var\(--lanjut-fokus, currentColor\)/);
    assert.match(htmlSrc, /#konten-utama:focus:not\(:focus-visible\)/);
  });

  test('DialogV2 mengisolasi latar (inert + scroll lock), menjaga fokus stabil, dan membatasi tinggi layar pendek', () => {
    const src = baca('components/screens/v2/DialogV2.tsx');
    assert.match(src, /sinkronkanIsolasiLatarWeb/);
    assert.match(src, /el\.inert = true/);
    assert.match(src, /document\.body\.style\.overflow = 'hidden'/);
    assert.match(src, /\[role="switch"\]:not\(\[aria-disabled="true"\]\), \[role="tab"\]:not\(\[aria-disabled="true"\]\)/);
    assert.match(src, /if \(e\.isComposing\) return;/);
    assert.match(src, /if \(amanTutupRef\.current\)/);
    assert.match(src, /Math\.min\(tinggiDialogDesktop\(tinggi\), Math\.max\(220, tinggi - ruangAmanVertikal\)\)/);
    assert.match(src, /useSafeAreaInsets/);
    assert.doesNotMatch(src, /\b(Pressable|TouchableOpacity|TouchableHighlight|TextInput)\b/);
  });
});

// ---------------------------------------------------------------------------------------------
describe('LANJUT_051 — Normalisasi Navigasi, Shell Web, & Penyebaran Galat Hook', () => {
  test('butuhWadahTerangV1 menormalkan pathname dan menonaktifkan wadah terang v1 pada layar v2/kebijakan', () => {
    const semuaMati = { discover: false, jalurTujuan: false, portofolio: false, kelolaDataAkun: false };
    assert.equal(navV2.butuhWadahTerangV1('/arah-saya/', semuaMati), false);
    assert.equal(navV2.butuhWadahTerangV1('/jejak-waktu', semuaMati), false);
    assert.equal(navV2.butuhWadahTerangV1('/terima-kebijakan/', semuaMati), false);
    assert.equal(navV2.butuhWadahTerangV1('/jalur-tujuan/', { ...semuaMati, jalurTujuan: true }), false);
    assert.equal(navV2.butuhWadahTerangV1('/akun/', { ...semuaMati, kelolaDataAkun: true }), false);
    assert.equal(navV2.butuhWadahTerangV1('/jalur-tujuan/', semuaMati), true);

    assert.equal(navV2.judulHalamanWebV2('/jalur-tujuan/'), 'Jalur Saya — LANJUT');
    assert.equal(navV2.judulHalamanWebV2('/akun/'), 'Akun & Privasi — LANJUT');
  });

  test('AppShellV2 & SidebarV2 memakai aria-controls, judul halaman Web, Skip Link, dan isolasi AuthGroupLayoutV2 utuh', () => {
    const shell = baca('components/screens/v2/AppShellV2.tsx');
    const sidebar = baca('components/screens/v2/SidebarV2.tsx');
    const authLayout = baca('app/(auth)/_layout.tsx');
    const authSkip = baca('components/screens/v2/LewatiKontenAuthV2.tsx');

    assert.match(shell, /document\.title = judulWeb/);
    assert.match(shell, /role:\s*'status'/);
    assert.match(shell, /scrollIntoView/);
    assert.match(shell, /<Teks varian="label"/);
    assert.doesNotMatch(shell, /outlineStyle:\s*'none'/);

    assert.match(sidebar, /kontrole="daftar-sidebar-v2"/);
    assert.match(sidebar, /nativeID="daftar-sidebar-v2"/);
    assert.doesNotMatch(sidebar, /peran="link"[\s\S]{0,120}terpilih=/);

    assert.match(authLayout, /LewatiKontenAuthV2/);
    assert.match(authSkip, /href="#konten-utama"/);
    assert.match(authSkip, /role:\s*'status'/);
  });

  test('useArahSaya & useJejakWaktuV2 merambatkan galat jaringan dari jalur_tujuan, dan useLangkahSayaV2 mereset filter tak valid', () => {
    const arahHook = baca('hooks/useArahSaya.ts');
    const waktuHook = baca('hooks/useJejakWaktuV2.ts');
    const langkahHook = baca('hooks/useLangkahSayaV2.ts');

    assert.match(arahHook, /pilihanJalur\.isError && !bukanGalatJaringan\(pilihanJalur\.error\)/);
    assert.match(arahHook, /JALUR_TUJUAN_AKTIF && tujuanQuery\.isError && !bukanGalatJaringan\(tujuanQuery\.error\)/);

    assert.match(waktuHook, /jalurQuery\.isError && !bukanGalatJaringan\(jalurQuery\.error\)/);
    assert.match(waktuHook, /perjalananQuery\.isError && !bukanGalatJaringan\(perjalananQuery\.error\)/);

    assert.match(langkahHook, /filterKonteks\.jenis === 'jalur' && !jalurAktif\.some/);
    assert.match(langkahHook, /setFilterKonteks\(\{ jenis: 'semua' \}\)/);
  });
});

// ---------------------------------------------------------------------------------------------
describe('LANJUT_051 — Aksesibilitas & Interaksi Layar Inti serta Konsistensi Draf', () => {
  test('PengantarV2, MasukV2, DaftarV2, KebijakanV2 mendukung orientasi judul tunggal H1, keyboard Enter, & fokus galat', () => {
    const pengantar = baca('components/screens/v2/PengantarV2.tsx');
    const masuk = baca('components/screens/v2/MasukV2.tsx');
    const daftar = baca('components/screens/v2/DaftarV2.tsx');
    const kebijakan = baca('components/screens/v2/KebijakanV2.tsx');

    assert.match(pengantar, /varian=\{aktif \? 'h1' : 'judulKecil'\}/);
    assert.match(pengantar, /inert/);
    assert.match(pengantar, /ArrowLeft/);

    assert.match(masuk, /RefTeksIsian/);
    assert.match(masuk, /TEKS_MASUK\.isiNama/);
    assert.match(masuk, /TEKS_MASUK\.isiSandi/);

    assert.match(daftar, /RefTeksIsian/);
    assert.match(daftar, /PromptKebijakanV2|ModalKebijakanV2/);
    assert.match(kebijakan, /export function PromptKebijakanV2/);
    assert.match(kebijakan, /<DialogV2/);
  });

  test('LangkahSayaV2, JalurSayaV2, AkunPrivasiV2, HapusAkunV2 menjaga larangan primitif v1 & timer, dengan live region + konfirmasi', () => {
    const langkah = baca('components/screens/v2/LangkahSayaV2.tsx');
    const jalur = baca('components/screens/v2/JalurSayaV2.tsx');
    const akun = baca('components/screens/v2/AkunPrivasiV2.tsx');
    const hapus = baca('components/screens/v2/HapusAkunV2.tsx');
    const mode = baca('components/screens/v2/PilihModeTampilanV2.tsx');

    for (const [nama, src] of [
      ['LangkahSayaV2.tsx', langkah],
      ['JalurSayaV2.tsx', jalur],
      ['AkunPrivasiV2.tsx', akun],
      ['HapusAkunV2.tsx', hapus],
      ['PilihModeTampilanV2.tsx', mode],
      ['LewatiKontenAuthV2.tsx', baca('components/screens/v2/LewatiKontenAuthV2.tsx')],
    ]) {
      assert.doesNotMatch(src, /\b(Pressable|TouchableOpacity|TouchableHighlight|TextInput)\b/, `${nama} tidak boleh impor primitif v1`);
    }

    assert.match(langkah, /nativeID="status-langkah-saya"/);
    assert.match(langkah, /accessibilityRole="tablist"/);
    assert.match(langkah, /varian="destruktif"/);

    assert.match(jalur, /nativeID="status-jalur-saya"/);
    assert.match(jalur, /konfirmasiAksi/);
    assert.match(jalur, /T\.konfirmasiSelesai/);
    assert.match(jalur, /T\.konfirmasiHentikan/);
    assert.match(jalur, /RefTeksIsian/);
    for (const nama of ['ubin', 'ubinTegak', 'ubinSentuhTegak', 'ubinSentuhMendatar', 'panduanUbin']) {
      const blok = jalur.match(new RegExp('\\b' + nama + ':\\s*\\{([^}]*)\\}'));
      assert.ok(blok, 'Gaya ubin wajib ditemukan sebelum memeriksa cincin fokus: ' + nama);
      assert.doesNotMatch(blok[1], /overflow:\s*['"]hidden['"]/);
    }

    assert.match(akun, /nativeID="status-akun-privasi"/);
    assert.match(akun, /RefTeksIsian/);
    assert.match(akun, /onBersihkanGalatServer/);

    assert.match(hapus, /nativeID="status-hapus-akun"/);
    assert.match(hapus, /nativeID="centang-paham-hapus"/);
    assert.match(hapus, /galatPaham/);
    assert.match(hapus, /galatSandi/);
    assert.match(hapus, /galatKode/);
    assert.match(mode, /nativeID="status-pilih-mode"/);
  });

  test('Seluruh teks baru Task 051 tercatat verbatim di docs/draf-teks-*.md dan 0 HEX di berkas yang disentuh', () => {
    const cekDraf = [
      [alurMasukV2.TEKS_PENGANTAR, 'docs/draf-teks-alur-masuk-v2.md'],
      [alurMasukV2.TEKS_MASUK, 'docs/draf-teks-alur-masuk-v2.md'],
      [langkahV2.TEKS_LANGKAH_SAYA, 'docs/draf-teks-jejak-waktu-v2.md'],
      [jalurV2.TEKS_JALUR_SAYA_V2, 'docs/draf-teks-jalur-saya-v2.md'],
      [akunV2.TEKS_AKUN_PRIVASI_V2, 'docs/draf-teks-akun-privasi-v2.md'],
    ];
    for (const [obj, relDoc] of cekDraf) {
      const isiDoc = baca(relDoc);
      for (const [k, v] of Object.entries(obj)) {
        if (typeof v === 'string') {
          assert.ok(isiDoc.includes(v), `${relDoc} harus mencatat ${k}: "${v}"`);
        }
      }
    }

    const POLA_WARNA = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\(.*)$/i;
    const NAMA_WARNA = new Set(['white', 'black', 'red', 'green', 'blue', 'gray', 'grey', 'orange', 'yellow', 'transparent']);
    for (const rel of [
      'components/v2/Teks.tsx',
      'components/v2/PesanStatus.tsx',
      'components/v2/Isian.tsx',
      'components/v2/Tombol.tsx',
      'components/screens/v2/DialogV2.tsx',
      'components/screens/v2/LewatiKontenAuthV2.tsx',
      'components/screens/v2/JalurSayaV2.tsx',
      'components/screens/v2/AkunPrivasiV2.tsx',
      'components/screens/v2/HapusAkunV2.tsx',
      'components/screens/v2/PilihModeTampilanV2.tsx',
    ]) {
      jelajah(ast(rel), (n) => {
        if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && (POLA_WARNA.test(n.text) || NAMA_WARNA.has(n.text.toLowerCase()))) {
          assert.fail(`Warna tertulis langsung ditemukan di ${rel}: "${n.text}"`);
        }
      });
    }
  });
});
