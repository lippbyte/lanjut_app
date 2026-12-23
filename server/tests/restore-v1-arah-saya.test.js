'use strict';
// Restore v1 (15 Des 2026): identitas visual v1 untuk Arah Saya dan navigasi utama. Menjaga yang tidak
// terlihat dari tangkapan layar: token, aturan "hanya di layar acuan", gerak, aksesibilitas, tanpa HEX.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const AKAR = path.join(__dirname, '..', '..');
const baca = (rel) => fs.readFileSync(path.join(AKAR, rel), 'utf8');
// Buang komentar supaya penjelasan boleh menyebut HEX atau kata terlarang.
const tanpaKomentar = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');

function muatTema() {
  const ts = require(require.resolve('typescript', { paths: [AKAR] }));
  const muat = (rel) => {
    const js = ts.transpileModule(baca(rel), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
    const m = { exports: {} };
    new Function('module', 'exports', 'require', js)(m, m.exports, (n) => {
      if (n === './kontras') return muat('theme/v2/kontras.ts');
      if (n === './warna') return muat('theme/v2/warna.ts');
      if (n === './token') return muat('theme/v2/token.ts');
      return require(n);
    });
    return m.exports;
  };
  return { warna: muat('theme/v2/warna.ts'), token: muat('theme/v2/token.ts'), kontras: muat('theme/v2/kontras.ts') };
}

const FILE_BARU = ['components/screens/v2/ArahSayaUI.tsx', 'components/screens/v2/AppBarV2.tsx', 'components/screens/v2/TabBarV2.tsx'];

test('kepala bergradasi: warna terang sama dengan app bar v1, dua mode punya peran yang sama', () => {
  const { warna } = muatTema();
  assert.equal(warna.warnaTerang.kepalaAtas, '#B4E1EB');
  assert.equal(warna.warnaTerang.kepalaBawah, '#95BDD7');
  assert.deepEqual(Object.keys(warna.warnaGelap).sort(), Object.keys(warna.warnaTerang).sort());
  assert.notEqual(warna.warnaGelap.kepalaAtas, warna.warnaGelap.halaman);
});

test('teks di atas kepala bergradasi lolos kontras di kedua mode', () => {
  const { warna, kontras } = muatTema();
  const pasangan = warna.PASANGAN.filter((p) => p.latar === 'kepalaAtas' || p.latar === 'kepalaBawah');
  assert.ok(pasangan.length >= 3);
  for (const [nama, set] of [['terang', warna.warnaTerang], ['gelap', warna.warnaGelap]]) {
    for (const p of pasangan) {
      const r = kontras.rasioKontras(set[p.depan], set[p.latar]);
      assert.ok(r >= (p.jenis === 'teks' ? 4.5 : 3), `${nama}: ${p.depan} di ${p.latar} = ${r}`);
    }
  }
});

test('skala Poppins mencakup semua varian, memakai huruf yang dimuat, dan tidak lebih kecil dari 14', () => {
  const { token } = muatTema();
  assert.deepEqual(Object.keys(token.tipografiPoppins).sort(), Object.keys(token.tipografi).sort());
  const dimuat = baca('app/_layout.tsx');
  for (const [v, gaya] of Object.entries(token.tipografiPoppins)) {
    assert.match(gaya.fontFamily, /^Poppins_(400Regular|500Medium|600SemiBold)$/, v);
    assert.match(dimuat, new RegExp(gaya.fontFamily), `${v}: ${gaya.fontFamily} belum dimuat di app/_layout.tsx`);
    assert.ok(gaya.fontSize >= 14, `${v} ${gaya.fontSize}`);
    assert.ok(gaya.lineHeight >= gaya.fontSize * 1.2, `${v} tinggi baris`);
  }
});

test('Poppins hanya berlaku di dalam GayaHurufV1 pada acuan, navigasi dan empat kelompok redesign', () => {
  assert.match(baca('components/v2/Teks.tsx'), /\(hurufV1 \? tipografiPoppins : tipografi\)\[varian\]/);
  const pemakai = [];
  const telusuri = (dir) => {
    for (const e of fs.readdirSync(path.join(AKAR, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) telusuri(rel);
      else if (/\.tsx$/.test(e.name) && /<GayaHurufV1>/.test(baca(rel))) pemakai.push(rel);
    }
  };
  ['components', 'app'].forEach(telusuri);
  assert.deepEqual(pemakai.sort(), [
    'components/screens/v2/AppBarV2.tsx',
    'components/screens/v2/AppShellV2.tsx',
    'components/screens/v2/ArahSayaV2.tsx',
    'components/screens/v2/BidangV2.tsx',
    // Redesain 02 kelompok 1: Langkah Saya, Jalur Saya, Tulis Tujuan, Jejak Waktu lewat kerangka HalamanLangit.
    'components/screens/v2/HalamanLangit.tsx',
    'components/screens/v2/KebijakanV2.tsx',
    'components/screens/v2/KerangkaV2.tsx',
    'components/screens/v2/PengantarV2.tsx',
    'components/screens/v2/ProfilEksplorasiV2.tsx',
    'components/screens/v2/SidebarV2.tsx',
    'components/screens/v2/TabBarV2.tsx',
    'components/screens/v2/TampilanAkunV2.tsx',
  ]);
});

test('dialog "Pilih arahmu" tetap di luar konteks beranda dan memakai tipografi KerangkaV2 sendiri', () => {
  const layar = baca('components/screens/v2/ArahSayaV2.tsx');
  const tutup = layar.indexOf('</GayaHurufV1>');
  assert.ok(tutup > 0);
  assert.ok(layar.indexOf('<DialogV2') > tutup);
});

test('berkas tampilan baru tanpa HEX dan tanpa em dash; warna hanya dari tema', () => {
  for (const rel of FILE_BARU) {
    const kode = tanpaKomentar(baca(rel));
    assert.doesNotMatch(kode, /#[0-9a-fA-F]{3,8}\b/, `${rel}: HEX di luar token`);
    assert.doesNotMatch(kode, /—/, `${rel}: em dash`);
    assert.doesNotMatch(kode, /rgba?\(/, `${rel}: warna mentah`);
  }
});

test('gerak: hanya opacity dan transform, mati saat Kurangi gerakan, tanpa putaran tanpa henti', () => {
  for (const rel of ['components/screens/v2/ArahSayaUI.tsx', 'components/screens/v2/AppBarV2.tsx', 'components/screens/v2/TabBarV2.tsx']) {
    const kode = baca(rel);
    assert.match(kode, /useKurangiGerak/, rel);
    assert.match(kode, /gerakBoleh\(/, rel);
    assert.doesNotMatch(kode, /Animated\.loop/, `${rel}: gerak tanpa henti`);
  }
  // Satu-satunya animasi layout (lebar batang progres) memang bukan native driver; sisanya native di HP.
  const ui = baca('components/screens/v2/ArahSayaUI.tsx');
  assert.equal((ui.match(/useNativeDriver: false/g) || []).length, 1);
  assert.match(ui, /JARAK_NAIK = 8/);
  assert.match(ui, /SKALA_TEKAN = 0\.97/);
  assert.match(ui, /MAKS_BERURUT = 9/);
});

test('kartu langkah utama hanya satu di Arah Saya, dan prop sorot Kartu lama tidak lagi dipakai siapa pun', () => {
  const layar = baca('components/screens/v2/ArahSayaV2.tsx');
  assert.equal((layar.match(/<KartuLangkahUtama\b/g) || []).length, 1);
  // Redesain 01 Fase 1: kartu aksi utama berwarna penuh dipilih lewat varian="utama" (tombol bundar sudah bagian varian).
  assert.equal((layar.match(/varian="utama"/g) || []).length, 1);
  assert.doesNotMatch(layar, /<Kartu\b/);
});

test('app bar: banner, label akun dari prop, wordmark berlabel LANJUT, tanpa maskot (redesain 01B), tombol kembali di halaman anak', () => {
  const bar = baca('components/screens/v2/AppBarV2.tsx');
  assert.match(bar, /role=\{Platform\.OS === 'web' \? \('banner' as any\) : undefined\}/);
  assert.match(bar, /label=\{labelAkun\}/);
  assert.match(bar, /accessibilityLabel="LANJUT"/);
  // Keputusan PO (redesain 01B): maskot kecil dekoratif dihapus dari app bar; hanya wordmark resmi yang tersisa.
  assert.doesNotMatch(bar.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''), /mascot/i);
  assert.match(bar, /label=\{TEKS_ARAH_SAYA\.kembali\}/);
  const shell = baca('components/screens/v2/AppShellV2.tsx');
  assert.match(shell, /labelAkun=\{TEKS_NAVIGASI_V2\.tombolAkunLabel\}/);
  assert.match(shell, /menyatu=\{RUTE_LANGIT\.has\(pathname\)\}/);
  // Halaman anak berlangit: kembali menjadi tombol bundar di bar melayang, baris judul putih tidak dipasang.
  assert.match(bar, /const satuBaris = menyatu \|\| ringkas;/);
  assert.match(bar, /\{satuBaris && judulAnak \? \([\s\S]*?onPress=\{onKembali\}/);
  assert.match(bar, /\{judulAnak && !satuBaris \? \(/);
});

test('tab bar: landmark nav, aria-current lewat saatIni, ikon terisi saat aktif, label minimal 12', () => {
  const tab = baca('components/screens/v2/TabBarV2.tsx');
  assert.match(tab, /accessibilityLabel=\{TEKS_NAVIGASI_V2\.navigasiBawah\}/);
  assert.match(tab, /saatIni=\{sedang\}/);
  assert.match(tab, /bobot=\{terisi \? 'fill' : 'regular'\}/);
  assert.match(tab, /fontSize: ukuran\.teksKecil/);
});

test('metaTujuan tidak mengulang jalur yang sudah tampil sebagai chip', () => {
  const ts = require(require.resolve('typescript', { paths: [AKAR] }));
  const kode = baca('lib/arahSaya.ts').replace(/\r\n/g, '\n'); // berkas hasil checkout git bisa CRLF
  const awal = kode.indexOf('export function metaTujuan');
  const akhir = kode.indexOf('\n}\n', awal) + 3;
  const js = ts.transpileModule(kode.slice(awal, akhir), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const m = { exports: {} };
  new Function('exports', `${js.replace('export function', 'function')}; exports.metaTujuan = metaTujuan;`)(m.exports);
  const { metaTujuan } = m.exports;
  const t = { jalur: 'Melanjutkan Pendidikan', target: 'Target 30 Juni 2027' };
  assert.equal(metaTujuan(t, ['Melanjutkan Pendidikan']), 'Target 30 Juni 2027');
  assert.equal(metaTujuan(t, []), 'Melanjutkan Pendidikan · Target 30 Juni 2027');
  assert.equal(metaTujuan(t, ['Bekerja']), 'Melanjutkan Pendidikan · Target 30 Juni 2027');
  assert.equal(metaTujuan({ jalur: 'Bekerja', target: null }, ['Bekerja']), '');
  assert.equal(metaTujuan({ jalur: null, target: null }, []), '');
});

test('keadaan memuat, kosong, dan galat tetap ada di layar acuan', () => {
  const layar = baca('components/screens/v2/ArahSayaV2.tsx');
  assert.match(layar, /<KerangkaArahSaya label=\{TEKS_ARAH_SAYA\.memuatLabel\}/);
  assert.match(layar, /<KosongBeranda/);
  assert.match(layar, /<KeadaanGalat/);
  const ui = baca('components/screens/v2/ArahSayaUI.tsx');
  assert.match(ui, /<PlaceholderMemuat/);
  assert.match(ui, /accessibilityElementsHidden/);
});

test('wordmark di app bar mobile transparan tanpa kapsul (UX Refinement 02) dan mode gelap tanpa warna baru', () => {
  // Versi restore v1 menuntut wordmark putih di dalam kapsul navy `badgeLogo`. Kapsul dihapus atas arahan PO (UX-02, bagian 6):
  // mode terang memakai varian transparan, mode gelap tetap aset resmi putih; kedua set warna tidak lagi punya `badgeLogo`.
  const { warna } = muatTema();
  const bar = baca('components/screens/v2/AppBarV2.tsx');
  assert.match(bar, /<Image\s+source=\{wordmarkUntukMode\(mode\)\}/);
  assert.doesNotMatch(bar, /badgeLogo/);
  assert.equal(warna.warnaTerang.badgeLogo, undefined);
  assert.equal(warna.warnaGelap.badgeLogo, undefined);
  // Kepala gelap memakai nilai yang sudah ada di set gelap, bukan hex baru.
  assert.equal(warna.warnaGelap.kepalaAtas, warna.warnaGelap.permukaanLembut);
  assert.equal(warna.warnaGelap.kepalaBawah, warna.warnaGelap.permukaan);
});
