// LANJUT_046: Web Functional Validation & UX Refinement.
// Menguji halaman 404 (+not-found.tsx), deep-link/sesi Web auth layout v2,
// batas waktu request apiFetch, filter retry 4xx QueryProvider, staleTime katalog statis,
// kepatuhan token (0 HEX, 0 ungu terlarang), dan keutuhan alur v1.

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const AKAR_APP = path.join(__dirname, '..', '..');
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');
const ts = require(require.resolve('typescript', { paths: [AKAR_APP] }));
const responsif = muatModulApp('lib/responsifV2');

const ast = (rel) => ts.createSourceFile(rel, baca(rel), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
function jelajah(n, fn) {
  fn(n);
  ts.forEachChild(n, (c) => jelajah(c, fn));
}

describe('LANJUT_046 — Halaman 404 Bahasa Indonesia (+not-found.tsx)', () => {
  test('app/+not-found.tsx tersedia, dua mode, Bahasa Indonesia, tanpa error teknis', () => {
    const src = baca('app/+not-found.tsx');
    assert.match(src, /export default function HalamanTidakDitemukan/);
    assert.match(src, /TEKS_TIDAK_DITEMUKAN_V2/);
    assert.match(src, /useTemaV2\(\)/);
    assert.match(src, /useResponsifV2\(\)/);
    assert.match(src, /ruteAwalApp\(Constants\.expoConfig\?\.extra\)/);
    assert.match(src, /warna\.halaman/);
    assert.match(src, /warna\.permukaan/);
    assert.match(src, /warna\.latarMaskot/);
    assert.doesNotMatch(src, /Unmatched Route|Sitemap|Page could not be found|stack/i);

    assert.equal(responsif.TEKS_TIDAK_DITEMUKAN_V2.judul, 'Halaman tidak ditemukan');
    assert.ok(responsif.TEKS_TIDAK_DITEMUKAN_V2.ringkasan.length > 10);
    assert.ok(responsif.TEKS_TIDAK_DITEMUKAN_V2.keBeranda);
    assert.ok(responsif.TEKS_TIDAK_DITEMUKAN_V2.keMasuk);
  });
});

describe('LANJUT_046 — Deep link Web & keutuhan AuthGroupLayout', () => {
  test('AuthGroupLayoutV2 tidak mengunci deep link /daftar atau muat ulang sesudah onboarding dilewati', () => {
    const src = baca('app/(auth)/_layout.tsx');
    // v1 tetap 100% utuh untuk onboarding.test.js
    assert.match(src, /function AuthGroupLayout\(\) \{[\s\S]*<OnboardingScreen keluar=\{!perluOnboarding\}/);
    // v2 di Web menyimpan tanda sessionStorage sesi tab & mengizinkan /daftar langsung
    assert.match(src, /KUNCI_PENGANTAR_WEB\s*=\s*'lanjut_pengantar_dilihat'/);
    assert.match(src, /Platform\.OS === 'web' &&[\s\S]*pathname === '\/daftar' \|\| sudahLihatPengantarWeb\(\)[\s\S]*ruteWebBersih === '\/daftar'/);
    assert.match(src, /tandaiLihatPengantarWeb\(\)/);
  });
});

describe('LANJUT_046 — Efisiensi API, batas waktu request, & penanganan galat 4xx', () => {
  test('apiFetch memasang AbortController timeout & membungkus AbortError ke ApiError JARINGAN', () => {
    const src = baca('api/client.ts');
    assert.match(src, /new AbortController\(\)/);
    assert.match(src, /controller\.abort\(\)/);
    assert.match(src, /name === 'AbortError'/);
    assert.match(src, /'JARINGAN'/);
  });

  test('QueryProvider tidak mengulang request 4xx & tanpa persistensi disk', () => {
    const src = baca('providers/QueryProvider.tsx');
    assert.match(src, /galat instanceof ApiError && galat\.status >= 400 && galat\.status < 500\) return false;/);
    assert.match(src, /refetchOnWindowFocus:\s*false/);
    assert.doesNotMatch(src, /persist/i);
  });

  test('Hook katalog statis memakai staleTime agar perpindahan tab Web tidak menembak GET berulang', () => {
    for (const rel of [
      'hooks/useProdi.ts',
      'hooks/useMapel.ts',
      'hooks/useTahapanLinimasa.ts',
      'hooks/useButirDaftarPeriksa.ts',
    ]) {
      assert.match(baca(rel), /staleTime:\s*5 \* 60 \* 1000/, `${rel} wajib memakai staleTime`);
    }
  });
});

describe('LANJUT_046 — Kepatuhan token & interaksi keyboard form', () => {
  test('0 HEX langsung & 0 ungu terlarang di seluruh berkas yang disentuh LANJUT_046', () => {
    const POLA_WARNA = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\(.*)$/i;
    const NAMA_WARNA = new Set(['white', 'black', 'red', 'green', 'blue', 'gray', 'grey', 'orange', 'yellow', 'transparent']);
    const UNGU_TERLARANG = new RegExp('#' + '6a3dff', 'i');
    for (const rel of [
      'app/+not-found.tsx',
      'app/(auth)/_layout.tsx',
      'providers/QueryProvider.tsx',
      'lib/responsifV2.ts',
      'api/client.ts',
      'components/screens/v2/JalurSayaV2.tsx',
    ]) {
      const isi = baca(rel);
      assert.doesNotMatch(isi, UNGU_TERLARANG, `${rel}: ungu terlarang`);
      jelajah(ast(rel), (n) => {
        if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && (POLA_WARNA.test(n.text) || NAMA_WARNA.has(n.text.toLowerCase()))) {
          assert.fail(`Warna tertulis langsung di ${rel}: "${n.text}"`);
        }
      });
    }
  });

  test('FormTujuanV2: Target memakai pemilih tanggal (bukan isian teks) dan formulir tetap terkirim lewat tombol Simpan', () => {
    // Core Journey 01: isian teks Target diganti PemilihTanggal, jadi tidak ada lagi Enter-kirim di Target.
    const jalurSrc = baca('components/screens/v2/JalurSayaV2.tsx');
    assert.match(jalurSrc, /<PemilihTanggal[\s\S]*?label=\{T\.labelTarget\}/);
    assert.match(jalurSrc, /<Tombol varian="utama" label=\{T\.simpan\}[^>]*onPress=\{kirim\}/);
  });
});
