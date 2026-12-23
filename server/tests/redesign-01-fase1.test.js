'use strict';
// LANJUT-UI-REDESIGN-01, Fase 1 (shell + Arah Saya): logika petunjuk maskot, token baru, dan aturan yang tidak terlihat
// dari tangkapan layar (tanpa obrolan palsu, gerak dapat dimatikan, target sentuh 48, kontras kartu aksi utama).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const AKAR = path.join(__dirname, '..', '..');
const baca = (rel) => fs.readFileSync(path.join(AKAR, rel), 'utf8').replace(/\r\n/g, '\n');
const tanpaKomentar = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');

function muat(rel, peta = {}) {
  const ts = require(require.resolve('typescript', { paths: [AKAR] }));
  const js = ts.transpileModule(baca(rel), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('module', 'exports', 'require', js)(m, m.exports, (n) => (peta[n] ? muat(peta[n], peta) : require(n)));
  return m.exports;
}
const maskot = () => muat('lib/maskotArah.ts');
const tema = () => ({
  warna: muat('theme/v2/warna.ts', { './kontras': 'theme/v2/kontras.ts' }),
  token: muat('theme/v2/token.ts'),
  kontras: muat('theme/v2/kontras.ts'),
});

const dasar = {
  memuat: false,
  galat: false,
  adaTujuan: true,
  sumberLangkah: 'butir_pribadi',
  sebabKosong: 'belum_ada',
  discover: true,
  selesai: 0,
  baruSelesai: false,
};

test('petunjuk maskot: satu pilihan per keadaan, tanpa petunjuk saat memuat atau galat', () => {
  const { pilihPesanMaskot, TEKS_MASKOT } = maskot();
  assert.equal(pilihPesanMaskot({ ...dasar, memuat: true }), null);
  assert.equal(pilihPesanMaskot({ ...dasar, galat: true }), null);
  assert.equal(pilihPesanMaskot(dasar).teks, TEKS_MASKOT.langkahSiap);
  assert.equal(pilihPesanMaskot({ ...dasar, sumberLangkah: 'tujuan_tanpa_langkah' }).teks, TEKS_MASKOT.tanpaLangkah);
  assert.equal(pilihPesanMaskot({ ...dasar, sumberLangkah: null, sebabKosong: 'selesai' }).teks, TEKS_MASKOT.semuaSelesai);
  assert.equal(pilihPesanMaskot({ ...dasar, sumberLangkah: null, sebabKosong: 'ditunda' }), null);
  // Belum ada tujuan: ajakan jelajah hanya bila Jelajah memang menyala, selain itu ajakan menulis tujuan.
  const tanpaTujuan = { ...dasar, adaTujuan: false, sumberLangkah: null };
  assert.equal(pilihPesanMaskot(tanpaTujuan).teks, TEKS_MASKOT.tanpaTujuanJelajah);
  assert.equal(pilihPesanMaskot({ ...tanpaTujuan, discover: false }).teks, TEKS_MASKOT.tanpaTujuanTulis);
  // Tujuan ada tetapi belum punya langkah.
  assert.equal(pilihPesanMaskot({ ...dasar, sumberLangkah: null }).teks, TEKS_MASKOT.tanpaLangkah);
});

test('respons langkah selesai hanya bila jumlah selesai benar-benar bertambah, dan id-nya ikut jumlah', () => {
  const { adaLangkahBaruSelesai, pilihPesanMaskot, TEKS_MASKOT } = maskot();
  assert.equal(adaLangkahBaruSelesai(undefined, 3), false);
  assert.equal(adaLangkahBaruSelesai(2, 2), false);
  assert.equal(adaLangkahBaruSelesai(3, 2), false);
  assert.equal(adaLangkahBaruSelesai(2, 3), true);
  const p = pilihPesanMaskot({ ...dasar, selesai: 3, baruSelesai: true });
  assert.equal(p.teks, TEKS_MASKOT.baruSelesai);
  assert.equal(p.id, 'baru-selesai:3');
});

test('teks maskot: pendek, netral, tanpa klaim AI, tanpa angka, tanpa em dash, dan jujur bahwa belum bisa menjawab', () => {
  const { TEKS_MASKOT, BATAS_KATA_MASKOT, petunjukDimatikan, kunciPetunjukMaskot } = maskot();
  const petunjuk = ['tanpaTujuanJelajah', 'tanpaTujuanTulis', 'tanpaLangkah', 'langkahSiap', 'baruSelesai', 'semuaSelesai'];
  for (const k of petunjuk) {
    const t = TEKS_MASKOT[k];
    assert.ok(t.trim().split(/\s+/).length <= BATAS_KATA_MASKOT, `${k}: terlalu panjang`);
    assert.doesNotMatch(t, /\d/, `${k}: angka`);
  }
  for (const [k, t] of Object.entries(TEKS_MASKOT)) {
    assert.doesNotMatch(t, /\u2014/, `${k}: em dash`);
    assert.doesNotMatch(t, /\b(AI|pintar|cerdas|rekomendasi|cocok|terbaik)\b/i, `${k}: klaim`);
  }
  assert.match(TEKS_MASKOT.jujur, /belum bisa menjawab/);
  assert.equal(petunjukDimatikan('mati'), true);
  assert.equal(petunjukDimatikan('hidup'), false);
  assert.equal(petunjukDimatikan(null), false);
  assert.match(kunciPetunjukMaskot('abc'), /abc$/);
});

test('token Fase 1: radius hero 28, target sentuh 48, sapaan hero Poppins 30/38, bayangan melayang', () => {
  const { token } = tema();
  assert.equal(token.radius.hero, 28);
  assert.ok(token.radius.hero >= token.radius.besar);
  assert.equal(token.ukuran.sentuhMin, 48);
  assert.deepEqual([token.tipografiPoppins.hero.fontSize, token.tipografiPoppins.hero.lineHeight], [30, 38]);
  assert.match(token.tipografiPoppins.hero.fontFamily, /^Poppins_600SemiBold$/);
  assert.ok(token.elevasi.melayang.boxShadow);
  assert.ok(token.ukuran.maskotRingkas >= 48 && token.ukuran.maskotHero > token.ukuran.maskotRingkas);
});

test('kartu aksi utama: teks pada aksen lolos 4,5:1 di kedua ujung gradasi, dua mode', () => {
  const { warna, kontras } = tema();
  for (const [nama, set] of [['terang', warna.warnaTerang], ['gelap', warna.warnaGelap]]) {
    for (const ujung of ['aksen', 'aksenTekan']) {
      const r = kontras.rasioKontras(set.teksPadaAksen, set[ujung]);
      assert.ok(r >= 4.5, `${nama}: teksPadaAksen di ${ujung} = ${r}`);
    }
    // Panah di tombol bundar: aksen di atas teksPadaAksen, komponen grafis (3:1).
    assert.ok(kontras.rasioKontras(set.aksen, set.teksPadaAksen) >= 3, `${nama}: panah`);
  }
});

// Redesain 01D mengganti maskot garis putih di lingkaran navy dengan kelinci berwarna dari paket aset resmi.
test('maskot pendamping: kelinci berwarna dari registri aset, posenya dari data', () => {
  const kode = tanpaKomentar(baca('components/screens/v2/ArahSayaUI.tsx'));
  const badan = kode.slice(kode.indexOf('export function MaskotPendamping'), kode.indexOf('export function PanelMaskot'));
  assert.match(badan, /source=\{KELINCI\[pose\]\.sumber\}/);
  assert.doesNotMatch(badan, /mascot-(white|blue)\.png/, 'satu maskot saja di kepala');
  assert.match(tanpaKomentar(baca('components/screens/v2/ArahSayaV2.tsx')), /pose=\{pilihPose\(konteksMaskot\)\}/);
});

test('maskot pendamping: bukan obrolan, gerak dapat dimatikan dan hanya sekali, target sentuh 48, nama aksesibel', () => {
  const ui = baca('components/screens/v2/ArahSayaUI.tsx');
  const kode = tanpaKomentar(ui);
  assert.doesNotMatch(kode, /TextInput|onChangeText/, 'maskot tidak boleh punya kolom ketik');
  assert.doesNotMatch(kode, /Animated\.loop/);
  // Lambaian sekali per sesi, lompatan hanya saat diketuk atau saat pose menjadi piala; semua lewat izin gerak.
  assert.match(kode, /SUDAH_MELAMBAI/);
  assert.match(kode, /const boleh = gerakBoleh\(kurangiGerak\);[\s\S]*useGerakKelinci\(boleh, pose\)/);
  assert.match(kode, /tutupPesan: \{\s*width: ukuran\.sentuhMin,\s*height: ukuran\.sentuhMin/);
  assert.match(kode, /label=\{TEKS_MASKOT\.tutupPetunjuk\}/);
  assert.match(kode, /label=\{TEKS_MASKOT\.labelMaskot\}/);
  assert.match(kode, /label=\{mati \? TEKS_MASKOT\.nyalakan : TEKS_MASKOT\.matikan\}/);
  // Gambar maskot disembunyikan dari pembaca layar; tombolnya yang punya nama.
  assert.match(kode, /accessible=\{false\}/);
});

test('shell: tab bar melayang tanpa tombol Ngobrol, Arah Saya tanpa angka persen karangan, hero tetap satu h1', () => {
  const tab = tanpaKomentar(baca('components/screens/v2/TabBarV2.tsx'));
  assert.match(tab, /elevasi\.melayang/);
  assert.doesNotMatch(tab, /Ngobrol|ngobrol/);
  const layar = tanpaKomentar(baca('components/screens/v2/ArahSayaV2.tsx'));
  // Tidak ada teks persen di dalam JSX (lebar '100%' di gaya bukan teks tampilan).
  assert.doesNotMatch(layar, />[^<{]*\d+\s*%[^<{]*</);
  assert.doesNotMatch(baca('lib/arahSaya.ts'), /\d+\s*%/);
  assert.doesNotMatch(layar, /ngobrol/i);
  assert.equal((layar.match(/varian="hero"/g) || []).length, 1);
  assert.match(baca('components/v2/Teks.tsx'), /const adalahH1 = varian === 'h1' \|\| varian === 'hero'/);
});

test('Fase 1B: panel maskot melayang (tidak menggeser kartu), bisa ditutup lewat Escape dan tombol kembali Android', () => {
  const ui = tanpaKomentar(baca('components/screens/v2/ArahSayaUI.tsx'));
  const layar = tanpaKomentar(baca('components/screens/v2/ArahSayaV2.tsx'));
  // Panel bukan lagi bagian baris maskot: tidak ada Tombol atau keadaan panel di dalam MaskotPendamping.
  const maskotSaja = ui.slice(ui.indexOf('export function MaskotPendamping'), ui.indexOf('export function PanelMaskot'));
  assert.doesNotMatch(maskotSaja, /<Tombol\b|useState\(/, 'panel tidak boleh lagi memanjangkan baris maskot');
  // Panel: posisi mutlak di atas kartu, di dalam lembar, dan hanya tampil saat dibuka.
  assert.match(ui, /panel: \{\s*position: 'absolute',\s*zIndex: 20/);
  assert.match(layar, /<LembarBeranda[^>]*>\s*\{panelMaskot\.terbuka \? \(\s*<PanelMaskot/);
  // Penutupan: Escape di web, tombol kembali Android, lalu fokus kembali ke maskot; tombol Tutup ada di panel.
  assert.match(ui, /e\.key === 'Escape'/);
  assert.match(ui, /BackHandler\.addEventListener\('hardwareBackPress'/);
  assert.match(ui, /getElementById\(ID_TOMBOL_MASKOT\)/);
  assert.match(ui, /label=\{TEKS_MASKOT\.tutupPanel\}/);
  // Tanpa animasi masuk (gerak dikurangi otomatis terhormat) dan diumumkan pembaca layar saat muncul.
  const panelSaja = ui.slice(ui.indexOf('export function PanelMaskot'), ui.indexOf('export function KosongBeranda'));
  assert.doesNotMatch(panelSaja, /Animated\./);
  assert.match(panelSaja, /accessibilityLiveRegion="polite"/);
});

test('Fase 1B: app bar tanpa maskot, label kecil bukan huruf kapital, progres tujuan selebar kartu, 48 pt tanpa sisa 44 di kode', () => {
  const bar = tanpaKomentar(baca('components/screens/v2/AppBarV2.tsx'));
  assert.doesNotMatch(bar, /mascot|maskot/i);
  const ui = tanpaKomentar(baca('components/screens/v2/ArahSayaUI.tsx'));
  const eyebrow = ui.slice(ui.indexOf('eyebrow: {'), ui.indexOf('seksi: {'));
  assert.doesNotMatch(eyebrow, /uppercase|letterSpacing/);
  // Progres tujuan lewat `bawah`, baris penuh di bawah ikon dan teks.
  assert.match(tanpaKomentar(baca('components/screens/v2/ArahSayaV2.tsx')), /bawah=\{\s*ringkas \? \(/);
  // Target sentuh dasar mengikuti token (48), tidak ada angka 44 yang tersisa di kode komponen v2 milik Fase 1.
  assert.match(tanpaKomentar(baca('components/v2/Sentuh.tsx')), /minHeight: ukuran\.sentuhMin, minWidth: ukuran\.sentuhMin/);
  for (const rel of ['components/screens/v2/AppBarV2.tsx', 'components/screens/v2/ArahSayaUI.tsx', 'components/screens/v2/TabBarV2.tsx', 'components/v2/Sentuh.tsx']) {
    assert.doesNotMatch(tanpaKomentar(baca(rel)), /(?:width|height|minHeight|minWidth):\s*44\b/, `${rel}: sisa 44`);
  }
});

test('berkas Fase 1 tanpa HEX, warna mentah, dan em dash', () => {
  for (const rel of ['lib/maskotArah.ts', 'hooks/usePetunjukMaskot.ts', 'components/screens/v2/ArahSayaUI.tsx', 'components/screens/v2/ArahSayaV2.tsx', 'components/screens/v2/TabBarV2.tsx']) {
    const kode = tanpaKomentar(baca(rel));
    assert.doesNotMatch(kode, /#[0-9a-fA-F]{3,8}\b/, `${rel}: HEX`);
    assert.doesNotMatch(kode, /rgba?\(/, `${rel}: warna mentah`);
    assert.doesNotMatch(kode, /\u2014/, `${rel}: em dash`);
  }
});
