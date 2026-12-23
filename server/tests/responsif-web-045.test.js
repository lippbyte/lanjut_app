// LANJUT_045: Fondasi tata letak responsif & navigasi desktop/tablet (Web & Lintas Platform).
// Menguji breakpoint terpusat, lebar wadah konten, grid adaptif, penyaringan sidebar berdasarkan saklar,
// pemetaan rute anak ke induk sidebar, target sentuh >= 44 pt, kepatuhan token (0 HEX & 0 ungu terlarang),
// ketiadaan tautan fitur mati / Alat belajar v1, dan keutuhan tampilan mobile (< 768 px).

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const AKAR_APP = path.join(__dirname, '..', '..');
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');
const ts = require(require.resolve('typescript', { paths: [AKAR_APP] }));

const responsif = muatModulApp('lib/responsifV2');
const navV2 = muatModulApp('lib/navigasiV2');
const tema = muatModulApp('theme/v2/index');

const ast = (rel) => ts.createSourceFile(rel, baca(rel), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
function jelajah(n, fn) {
  fn(n);
  ts.forEachChild(n, (c) => jelajah(c, fn));
}

const KOMBINASI_SAKLAR = [];
for (const discover of [false, true]) {
  for (const jalurTujuan of [false, true]) {
    for (const portofolio of [false, true]) {
      for (const alatBelajar of [false, true]) {
        KOMBINASI_SAKLAR.push({ discover, jalurTujuan, portofolio, alatBelajar });
      }
    }
  }
}

describe('LANJUT_045 — Breakpoint, wadah konten, dan kolom grid terpusat', () => {
  test('Breakpoint konsisten: mobile (< 768), tablet (768–1023), desktop (>= 1024)', () => {
    assert.deepEqual({ ...responsif.BREAKPOINT_V2 }, { tablet: 768, desktop: 1024, lebar: 1280 });
    for (const w of [0, 320, 360, 412, 767, NaN, -1]) {
      assert.equal(responsif.modeLayarDariLebar(w), 'mobile', String(w));
    }
    for (const w of [768, 800, 900, 1023]) {
      assert.equal(responsif.modeLayarDariLebar(w), 'tablet', String(w));
    }
    for (const w of [1024, 1280, 1440, 1920]) {
      assert.equal(responsif.modeLayarDariLebar(w), 'desktop', String(w));
    }
  });

  test('Lebar wadah konten & padding seimbang di mobile, tablet, desktop', () => {
    assert.equal(responsif.lebarKontenMaks('mobile', 'dashboard'), 420);
    assert.equal(responsif.lebarKontenMaks('mobile', 'form'), 420);
    assert.equal(responsif.lebarKontenMaks('tablet', 'dashboard'), 840);
    assert.equal(responsif.lebarKontenMaks('tablet', 'modal'), 540);
    assert.equal(responsif.lebarKontenMaks('desktop', 'dashboard'), 1040);
    assert.equal(responsif.lebarKontenMaks('desktop', 'form'), 680);
    assert.equal(responsif.lebarKontenMaks('desktop', 'baca'), 720);
    assert.equal(responsif.lebarKontenMaks('desktop', 'modal'), 580);

    assert.equal(responsif.paddingHorizontalKonten('mobile'), 16);
    assert.equal(responsif.paddingHorizontalKonten('tablet'), 24);
    assert.equal(responsif.paddingHorizontalKonten('desktop'), 40);

    assert.equal(responsif.kolomGridV2('mobile', 3), 1);
    assert.equal(responsif.kolomGridV2('tablet', 3), 2);
    assert.equal(responsif.kolomGridV2('desktop', 2), 2);
    assert.equal(responsif.kolomGridV2('desktop', 3), 3);

    assert.equal(responsif.tinggiDialogDesktop(800), 672);
    assert.equal(responsif.tinggiDialogDesktop(400), 360);
    assert.equal(responsif.tinggiDialogDesktop(1200), 680);
  });

  test('jenisWadahUntukRute memetakan rute dashboard, baca, dan formulir', () => {
    assert.equal(responsif.jenisWadahUntukRute('/arah-saya'), 'dashboard');
    assert.equal(responsif.jenisWadahUntukRute('/discover/'), 'dashboard');
    assert.equal(responsif.jenisWadahUntukRute('/terima-kebijakan'), 'baca');
    assert.equal(responsif.jenisWadahUntukRute('/kebijakan-privasi'), 'baca');
    assert.equal(responsif.jenisWadahUntukRute('/portofolio-tulis?id=1'), 'form');
    assert.equal(responsif.jenisWadahUntukRute('/hapus-akun'), 'form');
  });
});

describe('LANJUT_045 — SidebarV2: saklar fitur, rute aktual, status aktif, dan larangan Alat belajar v1', () => {
  test('Semua item sidebar memakai rute Expo Router aktual, mengikuti saklar, dan 0 tautan ke 17 rute Alat belajar', () => {
    const ruteApp = new Set(
      fs
        .readdirSync(path.join(AKAR_APP, 'app', '(app)'))
        .filter((f) => f.endsWith('.tsx') && f !== '_layout.tsx')
        .map((f) => `/${f.replace(/\.tsx$/, '')}`)
    );
    const setAlatBelajar = new Set(navV2.RUTE_ALAT_BELAJAR_TERTUTUP);

    for (const s of KOMBINASI_SAKLAR) {
      const items = responsif.daftarSidebarV2(s);
      const ids = items.map((i) => i.id);
      assert.ok(ids.includes('arah_saya') && ids.includes('jejak_waktu') && ids.includes('langkah_saya') && ids.includes('akun'));
      assert.equal(ids.includes('jelajah'), s.discover);
      assert.equal(ids.includes('profil_saya'), s.discover);
      assert.equal(ids.includes('jalur_saya'), s.jalurTujuan);
      assert.equal(ids.includes('rekam_jejak'), s.portofolio);

      for (const item of items) {
        assert.ok(ruteApp.has(item.href), `Rute sidebar tidak ditemukan di app/(app): ${item.href}`);
        assert.ok(!setAlatBelajar.has(item.href), `Sidebar dilarang menautkan rute Alat belajar v1: ${item.href}`);
      }
    }
  });

  test('Rute anak memetakan ke induk sidebar tepat (active state & adalahRuteUtamaSidebar)', () => {
    const items = responsif.daftarSidebarV2({ discover: true, jalurTujuan: true, portofolio: true });
    assert.equal(responsif.itemSidebarAktifV2('/portofolio-tulis?id=123', items), 'rekam_jejak');
    assert.equal(responsif.itemSidebarAktifV2('/portofolio-butir', items), 'rekam_jejak');
    assert.equal(responsif.itemSidebarAktifV2('/jalur-tujuan-tulis', items), 'jalur_saya');
    assert.equal(responsif.itemSidebarAktifV2('/discover-refleksi', items), 'jelajah');
    assert.equal(responsif.itemSidebarAktifV2('/hapus-akun', items), 'akun');
    assert.equal(responsif.itemSidebarAktifV2('/terima-kebijakan', items), 'akun');

    assert.equal(responsif.adalahRuteUtamaSidebar('/arah-saya', items), true);
    assert.equal(responsif.adalahRuteUtamaSidebar('/portofolio-tulis', items), false);
    assert.equal(responsif.adalahRuteUtamaSidebar('/hapus-akun', items), false);
  });
});

describe('LANJUT_045 — Integrasi shell, modal DialogV2, aksesibilitas, dan token', () => {
  test('SidebarV2 & AppShellV2 menjaga status aktif non-warna, mobile bottom TabBarV2, dan wordmark transparan tanpa kapsul', () => {
    const sidebar = baca('components/screens/v2/SidebarV2.tsx');
    assert.match(sidebar, /saatIni=\{sedang\}/);
    assert.match(sidebar, /bobot=\{sedang \? 'fill' : 'regular'\}/);
    // UX Refinement 02: kapsul `badgeLogo` dihapus; wordmark mengikuti mode lewat registry aset.
    assert.match(sidebar, /source=\{wordmarkUntukMode\(mode\)\}/);
    assert.doesNotMatch(sidebar, /badgeLogo/);
    assert.doesNotMatch(sidebar, /\b(Pressable|Touchable\w*)\b/);

    const shell = baca('components/screens/v2/AppShellV2.tsx');
    assert.match(shell, /pakaiSidebar \? \([\s\S]*?<SidebarV2/);
    assert.match(shell, /\{!pakaiSidebar \? <TabBarV2 tabs=\{tabs\} aktif=\{aktif\} onPilih=\{pilihTab\} \/> : null\}/);
    assert.match(shell, /router\.push\(href as any\)/);
  });

  test('DialogV2 mendukung Escape di Web dan fokus dialog terpusat; Sentuh memancarkan aria-current', () => {
    const dialog = baca('components/screens/v2/DialogV2.tsx');
    assert.match(dialog, /e\.key === 'Escape'/);
    assert.match(dialog, /accessibilityViewIsModal/);

    const sentuh = baca('components/v2/Sentuh.tsx');
    assert.match(sentuh, /aria-current=\{saatIni \? 'page' : undefined\}/);
    assert.match(sentuh, /hover: boolean/);
  });

  test('0 HEX langsung & 0 ungu terlarang di seluruh berkas baru LANJUT_045, serta target sentuh >= 44 pt', () => {
    assert.ok(tema.ukuran.sentuhMin >= 44);
    const POLA_WARNA = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\(.*)$/i;
    const NAMA_WARNA = new Set(['white', 'black', 'red', 'green', 'blue', 'gray', 'grey', 'orange', 'yellow', 'transparent']);
    const UNGU_TERLARANG = new RegExp('#' + '6a3dff', 'i');
    const BERKAS_045 = [
      'lib/responsifV2.ts',
      'hooks/useResponsifV2.ts',
      'components/screens/v2/SidebarV2.tsx',
      'components/screens/v2/GridResponsifV2.tsx',
      'components/screens/v2/DialogV2.tsx',
    ];
    for (const rel of BERKAS_045) {
      const isi = baca(rel);
      assert.doesNotMatch(isi, UNGU_TERLARANG, `${rel}: ungu terlarang`);
      jelajah(ast(rel), (n) => {
        if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && (POLA_WARNA.test(n.text) || NAMA_WARNA.has(n.text.toLowerCase()))) {
          assert.fail(`Warna tertulis langsung di ${rel}: "${n.text}"`);
        }
      });
    }
  });
});
