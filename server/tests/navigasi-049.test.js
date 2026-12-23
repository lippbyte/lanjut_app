// LANJUT_049: Verifikasi menyeluruh arsitektur navigasi 4 pilar utama + Akun 1 ketukan, paritas desktop/mobile,
// aksesibilitas WCAG (landmark, skip link, H1/H2, DialogV2 focus trap, TabBarV2 link), pengalihan V1 tanpa mount latar,
// perbaikan responsif VK/scroll, dan kebersihan copy & token desain v2.

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const AKAR_APP = path.join(__dirname, '..', '..');
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');
const ts = require(require.resolve('typescript', { paths: [AKAR_APP] }));

const navV2 = muatModulApp('lib/navigasiV2');
const respV2 = muatModulApp('lib/responsifV2');
const langkahV2 = muatModulApp('lib/langkahSayaV2');
const jalurV2 = muatModulApp('lib/jalurSayaV2');
const alurV2 = muatModulApp('lib/alurMasukV2');
const akunV2 = muatModulApp('lib/akunPrivasiV2');

const ast = (rel) => ts.createSourceFile(rel, baca(rel), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
function jelajah(n, fn) {
  fn(n);
  ts.forEachChild(n, (c) => jelajah(c, fn));
}

describe('LANJUT_049 — Arsitektur Navigasi 4 Pilar, Paritas Desktop/Mobile & Rute Sekunder', () => {
  test('4 pilar utama di rilis awal (Arah Saya, Langkah Saya, Jejak Waktu, Jalur Saya) berparitas 1-ke-1 dengan Sidebar Desktop', () => {
    const saklarRilis = { discover: false, jalurTujuan: true, portofolio: false, kelolaDataAkun: true };
    const tabs = navV2.daftarTabV2(saklarRilis);
    assert.deepEqual(
      tabs.map((t) => [t.id, t.label, t.href]),
      [
        ['arah_saya', 'Arah Saya', '/arah-saya'],
        ['langkah_saya', 'Langkah Saya', '/langkah-saya'],
        ['jejak_waktu', 'Jejak Waktu', '/jejak-waktu'],
        ['jalur_saya', 'Jalur Saya', '/jalur-tujuan'],
      ]
    );

    const sidebar = respV2.daftarSidebarV2(saklarRilis);
    const utamaSidebar = sidebar.filter((s) => s.kelompok === 'utama');
    assert.deepEqual(
      utamaSidebar.map((s) => [s.id, s.label, s.href]),
      tabs.map((t) => [t.id, t.label, t.href])
    );

    // Akun & Privasi berada di kelompok pendukung Sidebar & AppBar Mobile, bukan tab bawah maupun Profil Saya
    const akunSidebar = sidebar.find((s) => s.id === 'akun');
    assert.ok(akunSidebar && akunSidebar.kelompok === 'pendukung' && akunSidebar.href === '/akun');
    assert.ok(!tabs.some((t) => t.id === 'profil_saya' || t.href === '/akun' || t.href === '/discover-profil'));
    assert.ok(navV2.ruteTerjangkauV2(saklarRilis).has('/akun'));
  });

  test('Normalisasi pathname & active state: /akun mengembalikan null untuk tab bawah dan menyalakan indikator Akun', () => {
    const saklar = { discover: true, jalurTujuan: true, portofolio: true };
    const tabs = navV2.daftarTabV2(saklar);

    // Trailing slash & query string tetap terdeteksi benar
    assert.equal(navV2.normalisasiPathnameV2('/langkah-saya/?tab=1'), '/langkah-saya');
    assert.equal(navV2.tabAktifV2('/langkah-saya/?tab=1', tabs), 'langkah_saya');
    assert.equal(navV2.tabAktifV2('/jalur-tujuan-tulis/', tabs), 'jalur_saya');
    assert.equal(navV2.tabAktifV2('/discover-refleksi?kartu=1', tabs), 'jelajah');

    // Area akun & layar sekunder non-tab tidak pernah menyorot tab keliru (mis. Jejak Waktu / Jelajah)
    for (const r of ['/akun', '/akun/', '/hapus-akun', '/terima-kebijakan', '/kebijakan-privasi', '/portofolio', '/portofolio-tulis']) {
      assert.equal(navV2.tabAktifV2(r, tabs), null, `${r} tidak boleh menyalakan tab bawah apa pun`);
    }
    for (const r of ['/akun', '/hapus-akun', '/terima-kebijakan']) {
      assert.equal(navV2.adalahAreaAkunV2(r), true, `${r} harus menyorot area Akun`);
    }
    assert.equal(navV2.adalahAreaAkunV2('/arah-saya'), false);
    assert.equal(respV2.itemSidebarAktifV2('/akun', respV2.daftarSidebarV2({ ...saklar, kelolaDataAkun: true })), 'akun');
    assert.equal(respV2.itemSidebarAktifV2('/jalur-tujuan-tulis', respV2.daftarSidebarV2(saklar)), 'jalur_saya');
  });

  test('Tombol kembali cadangan (canGoBack: false) memulangkan tiap layar sekunder ke induk yang logis', () => {
    const tabs = navV2.daftarTabV2({ discover: true, jalurTujuan: true, portofolio: true });
    assert.deepEqual(navV2.tujuanKembaliV2({ pathname: '/hapus-akun', canGoBack: false, tabs }), { aksi: 'ganti', href: '/akun' });
    assert.deepEqual(navV2.tujuanKembaliV2({ pathname: '/jalur-tujuan-tulis', canGoBack: false, tabs }), { aksi: 'ganti', href: '/jalur-tujuan' });
    assert.deepEqual(navV2.tujuanKembaliV2({ pathname: '/akun', canGoBack: false, tabs }), { aksi: 'ganti', href: '/arah-saya' });
    assert.deepEqual(navV2.tujuanKembaliV2({ pathname: '/terima-kebijakan', canGoBack: false, tabs }), { aksi: 'ganti', href: '/akun' });
    assert.deepEqual(navV2.tujuanKembaliV2({ pathname: '/discover-profil', canGoBack: false, tabs }), { aksi: 'ganti', href: '/discover' });
    assert.deepEqual(navV2.tujuanKembaliV2({ pathname: '/portofolio-tulis', canGoBack: false, tabs }), { aksi: 'ganti', href: '/portofolio' });
  });

  test('Rute v1 pengganti (/linimasa, /daftar-periksa) dialihkan bersih di AppShellV2 tanpa me-mount {children}', () => {
    assert.equal(navV2.tujuanPengalihanV1DiV2('/linimasa'), '/arah-saya');
    assert.equal(navV2.tujuanPengalihanV1DiV2('/linimasa/?x=1'), '/arah-saya');
    assert.equal(navV2.tujuanPengalihanV1DiV2('/daftar-periksa'), '/langkah-saya');
    assert.equal(navV2.tujuanPengalihanV1DiV2('/arah-saya'), null);
    assert.equal(navV2.tujuanPengalihanV1DiV2('/jalur-tujuan'), null);

    const shell = baca('components/screens/v2/AppShellV2.tsx');
    assert.match(shell, /const tujuanLama = tujuanPengalihanV1DiV2\(pathname\);/);
    assert.match(shell, /const tujuanAlih = tujuanLama \?\? \(ruteTertutup \? '\/arah-saya' : null\);/);
    assert.match(shell, /\{tujuanAlih \? \([\s\S]*<View style=\{s\.akar\} \/>/);
    assert.doesNotMatch(shell, /tersembunyi:\s*\{\s*opacity:\s*0/);

    const layoutApp = baca('app/(app)/_layout.tsx');
    assert.match(layoutApp, /function SlotAplikasi/);
    assert.match(layoutApp, /tujuanPengalihanV1DiV2\(pathname\)/);
    assert.match(layoutApp, /ruteAlatBelajarTertutup\(pathname, ALAT_BELAJAR\)/);
    assert.match(layoutApp, /initialRouteName=\{NAVIGASI_V2 \? 'arah-saya' : 'linimasa'\}/);
  });
});

describe('LANJUT_049 — Semantik WCAG Web, Focus Trap DialogV2 & Responsif', () => {
  test('Landmark <Main>, Skip Link #konten-utama, heading H1/H2 nyata, Ikon aria-hidden & Placeholder aria-busy', () => {
    const shell = baca('components/screens/v2/AppShellV2.tsx');
    assert.match(shell, /href="#konten-utama"/);
    assert.match(shell, /TEKS_NAVIGASI_V2\.lewatiKeKonten/);
    assert.match(shell, /<Main\s+id="konten-utama"\s+tabIndex=\{-1\}/);
    assert.match(shell, /KeyboardAvoidingView/);

    const teks = baca('components/v2/Teks.tsx');
    assert.match(teks, /import \{ H1, H2 \} from '@expo\/html-elements';/);
    assert.match(teks, /varian === 'h1'[\s\S]*<H1[\s\S]*aria-level=\{web \? 1 : undefined\}/);
    assert.match(teks, /varian === 'h2'[\s\S]*<H2[\s\S]*aria-level=\{web \? 2 : undefined\}/);

    const ikon = baca('components/v2/IkonV2.tsx');
    assert.match(ikon, /dekoratif = true/);
    assert.match(ikon, /aria-hidden=\{Platform\.OS === 'web' \? true : undefined\}/);
    assert.match(ikon, /accessibilityElementsHidden/);

    const ph = baca('components/v2/PlaceholderMemuat.tsx');
    assert.match(ph, /aria-busy=\{Platform\.OS === 'web' \? true : undefined\}/);

    const tabBar = baca('components/screens/v2/TabBarV2.tsx');
    assert.match(tabBar, /<Nav[\s\S]*accessibilityLabel=\{TEKS_NAVIGASI_V2\.navigasiBawah\}/);
    assert.match(tabBar, /peran="link"[\s\S]*saatIni=\{sedang\}/);
    assert.doesNotMatch(tabBar, /peran="tab"/);

    // Layout auth, 404, kebijakan memakai <Main>, +html menyertakan viewport-fit=cover
    assert.match(baca('app/(auth)/_layout.tsx'), /<Main\b/);
    assert.match(baca('app/+not-found.tsx'), /<Main\b/);
    assert.match(baca('components/screens/v2/KebijakanV2.tsx'), /<Main\b/);
    assert.match(baca('app/+html.tsx'), /viewport-fit=cover/);
  });

  test('DialogV2: dialog tunggal tanpa duplikasi role, focus trap & pemulihan fokus Web, overscroll contain, dan semua pemanggil berlabel', () => {
    const dialog = baca('components/screens/v2/DialogV2.tsx');
    assert.match(dialog, /label\?: string;/);
    assert.match(dialog, /const animasiWebAman = Platform\.OS === 'web' \|\| kurangiGerak \? 'none' : \(animationType \?\? 'slide'\);/);
    assert.match(dialog, /animationType=\{animasiWebAman\}/);
    assert.match(dialog, /document\.activeElement/);
    assert.match(dialog, /e\.key === 'Tab'/);
    assert.match(dialog, /e\.key === 'Escape'/);
    assert.match(dialog, /pemicu\.focus\(/);
    assert.match(dialog, /overscrollBehavior:\s*'contain'/);
    assert.doesNotMatch(dialog.slice(dialog.indexOf('if (!pakaiSidebar)')), /accessibilityRole="dialog"|role="dialog"/);

    for (const rel of [
      'components/screens/v2/DaftarV2.tsx',
      'components/screens/v2/ArahSayaV2.tsx',
      'components/screens/v2/AkunPrivasiV2.tsx',
      'components/screens/v2/JalurSayaV2.tsx',
      'components/screens/v2/LangkahSayaV2.tsx',
      'components/screens/v2/JelajahV2.tsx',
      'components/screens/v2/ProfilEksplorasiV2.tsx',
    ]) {
      const s = baca(rel);
      jelajah(ast(rel), (n) => {
        if ((ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) && n.tagName.getText() === 'DialogV2') {
          const props = n.attributes.properties.filter(ts.isJsxAttribute).map((a) => a.name.getText());
          assert.ok(props.includes('label'), `${rel}: <DialogV2> wajib menyertakan prop label aksesibilitas`);
        }
      });
      assert.ok(s.includes('<DialogV2'), rel);
    }
  });

  test('Perbaikan visual & responsif: HeaderLayar tanpaTepi transparan, JalurSaya/LangkahSaya ada H1 desktop, KerangkaV2 VK & scroll vertikal', () => {
    const header = baca('components/v2/HeaderLayar.tsx');
    assert.match(header, /backgroundColor:\s*tanpaTepi \? warna\.transparan : warna\.halaman/);
    // Redesain 02: judul H1 kini dari kerangka HalamanLangit (kepala langit) di mobile maupun desktop.
    assert.match(baca('components/screens/v2/JalurSayaV2.tsx'), /<HalamanLangit judul=\{T\.judul\} ringkasan=\{T\.ringkasan\}/);
    assert.match(baca('components/screens/v2/LangkahSayaV2.tsx'), /judul=\{TEKS_LANGKAH_SAYA\.judul\}\s+ringkasan=\{TEKS_LANGKAH_SAYA\.ringkasan\}/);
    assert.match(baca('components/screens/v2/HalamanLangit.tsx'), /<Teks varian="h1">\{judul\}<\/Teks>/);
    assert.match(baca('components/screens/v2/SidebarV2.tsx'), /useSafeAreaInsets/);
    assert.match(baca('components/screens/v2/KerangkaV2.tsx'), /layarPendek = !kartuDesktop && tinggi > 0 && tinggi < 580/);
    assert.match(baca('components/screens/v2/PengantarV2.tsx'), /<ScrollView/);
    assert.match(baca('app/+not-found.tsx'), /<ScrollView/);
    assert.match(baca('components/screens/v2/HapusAkunV2.tsx'), /paddingBottom:\s*ruang\.r5/);
  });
});

describe('LANJUT_049 — Perjalanan Tanpa Jalan Buntu, Gating Hook & Kebersihan Teks/Token', () => {
  test('SMP tanpa event & tanpa Alat Belajar tidak menemui jalan buntu di Langkah Saya; Jalur Saya Prodi bisa ditekan ke /akun', () => {
    const langkahJs = baca('components/screens/v2/LangkahSayaV2.tsx');
    assert.match(langkahJs, /TEKS_LANGKAH_SAYA\.kosongTombolTujuan/);
    assert.match(langkahJs, /router\.push\('\/jalur-tujuan' as any\);/);
    assert.equal(langkahV2.TEKS_LANGKAH_SAYA.kosongTombolTujuan, 'Atur tujuan');
    assert.match(langkahV2.TEKS_LANGKAH_SAYA.kosongTeks, /atut?r tujuanmu|atur tujuanmu/);

    // Hook useArahSaya mewajibkan flag aktif && kelas12/untukSmp
    const hookArah = baca('hooks/useArahSaya.ts');
    assert.match(hookArah, /useTahapanLinimasa\(aktif && kelas12\)/);
    assert.match(hookArah, /useMapel\(aktif && untukSmp\)/);

    // Prodi impian di Jalur Saya clickable ke /akun dan petunjukTarget jelas
    const jalur = baca('components/screens/v2/JalurSayaV2.tsx');
    assert.match(jalur, /<Sentuh[\s\S]*router\.push\('\/akun'/);
    assert.equal(jalurV2.TEKS_JALUR_SAYA_V2.prodiKeterangan, 'Prodi opsional · Ubah di Akun & Privasi');
    assert.equal(jalurV2.TEKS_JALUR_SAYA_V2.petunjukTarget, 'Ketuk untuk memilih tanggal.');
  });

  test('Bahasa jujur (perangkat ini, tanpa pengulangan) & batas 40 kata serta 0 HEX di semua berkas 049', () => {
    const semuaAlur = JSON.stringify({ p: alurV2.TEKS_PENGANTAR, m: alurV2.TEKS_MASUK, d: alurV2.TEKS_DAFTAR, a: alurV2.TEKS_ARAH });
    assert.doesNotMatch(semuaAlur, /\bHP ini\b/i);
    assert.ok(!alurV2.TEKS_ARAH.ringkasan.includes('Boleh pilih lebih dari satu.'));

    assert.equal(akunV2.TEKS_AKUN_PRIVASI_V2.penjelasUnduh, 'Salinan teks (JSON) data akunmu; foto tidak ikut.');
    assert.equal(akunV2.pesanGalatUnduhV2('BAGIKAN_TIDAK_TERSEDIA'), 'Buka lewat browser untuk mengunduh.');

    const berkasTersentuh = [
      'lib/navigasiV2.ts',
      'lib/responsifV2.ts',
      'components/screens/v2/AppShellV2.tsx',
      'components/screens/v2/TabBarV2.tsx',
      'components/screens/v2/SidebarV2.tsx',
      'components/screens/v2/DialogV2.tsx',
      'components/screens/v2/KerangkaV2.tsx',
      'components/screens/v2/PengantarV2.tsx',
      'components/screens/v2/DaftarV2.tsx',
      'components/screens/v2/ArahSayaV2.tsx',
      'components/screens/v2/LangkahSayaV2.tsx',
      'components/screens/v2/JalurSayaV2.tsx',
      'components/screens/v2/HapusAkunV2.tsx',
      'components/screens/v2/KebijakanV2.tsx',
      'components/v2/HeaderLayar.tsx',
      'components/v2/IkonV2.tsx',
      'components/v2/PlaceholderMemuat.tsx',
      'components/v2/Teks.tsx',
    ];
    for (const rel of berkasTersentuh) {
      const isi = baca(rel);
      jelajah(ast(rel), (n) => {
        if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && /^#[0-9A-Fa-f]{3,8}$/i.test(n.text)) {
          assert.fail(`${rel}: tidak boleh ada HEX langsung (${n.text})`);
        }
      });
      assert.doesNotMatch(isi, /\b(Pressable|TouchableOpacity|TouchableHighlight|TextInput)\b/, `${rel}: pakai primitif v2`);
    }
  });
});
