'use strict';
// LANJUT-REDESIGN-01D: aset ilustrasi, pose kelinci, dan aturan yang tidak terlihat dari tangkapan layar
// (satu kelinci per komposisi, app bar transparan hanya di Arah Saya, gerak bisa dimatikan, kontras langit).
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

/** Ukuran dari kepala berkas WebP beralpha (potongan VP8X), tanpa dependensi. */
function ukuranWebp(berkas) {
  const b = fs.readFileSync(berkas);
  assert.equal(b.toString('ascii', 12, 16), 'VP8X', `${berkas}: bukan WebP beralpha`);
  return { lebar: b.readUIntLE(24, 3) + 1, tinggi: b.readUIntLE(27, 3) + 1, alfa: (b[20] & 0x10) !== 0, byte: b.length };
}

test('registri aset: setiap berkas ada, ukurannya cocok, beralpha, dan di bawah 100 KB', () => {
  const sumber = baca('components/v2/aset.ts');
  const entri = [...sumber.matchAll(/gambar\(require\('\.\.\/\.\.\/(assets\/ilustrasi\/[^']+)'\),\s*(\d+),\s*(\d+)\)/g)];
  assert.equal(entri.length, 16);
  assert.equal(new Set(entri.map((e) => e[1])).size, 16, 'tidak ada aset ganda');
  for (const [, rel, lebar, tinggi] of entri) {
    const u = ukuranWebp(path.join(AKAR, rel));
    assert.deepEqual([u.lebar, u.tinggi], [Number(lebar), Number(tinggi)], rel);
    assert.ok(u.alfa, `${rel}: tanpa alpha`);
    assert.ok(u.byte < 100 * 1024, `${rel}: ${u.byte} byte`);
  }
});

test('pose kelinci mengikuti data: menyapa, eksplorasi, piala', () => {
  const { pilihPose } = muat('lib/maskotArah.ts');
  const dasar = { memuat: false, galat: false, adaTujuan: true, sumberLangkah: 'butir_pribadi', sebabKosong: 'belum_ada', discover: true, selesai: 0, baruSelesai: false };
  assert.equal(pilihPose(dasar), 'menyapa');
  assert.equal(pilihPose({ ...dasar, baruSelesai: true, selesai: 1 }), 'piala');
  assert.equal(pilihPose({ ...dasar, sumberLangkah: null, sebabKosong: 'selesai' }), 'piala');
  assert.equal(pilihPose({ ...dasar, adaTujuan: false, sumberLangkah: null }), 'eksplorasi');
  assert.equal(pilihPose({ ...dasar, adaTujuan: false }), 'menyapa');
  assert.equal(pilihPose({ ...dasar, memuat: true, baruSelesai: true }), 'menyapa');
  assert.equal(pilihPose({ ...dasar, galat: true, adaTujuan: false, sumberLangkah: null }), 'menyapa');
});

test('satu kelinci per komposisi: latar memakai potongan sekolah, bukan lanskap yang sudah berkelinci', () => {
  const latar = tanpaKomentar(baca('components/screens/v2/LatarLangit.tsx'));
  assert.match(latar, /LANGIT\.sekolah/);
  assert.doesNotMatch(latar, /LANGIT\.perjalanan/);
  for (const rel of ['components/screens/v2/ArahSayaUI.tsx', 'components/screens/v2/ArahSayaV2.tsx']) {
    assert.doesNotMatch(baca(rel), /LANGIT\.perjalanan/, rel);
  }
  // Hiasan tidak menangkap sentuhan dan tidak dibacakan.
  assert.match(latar, /pointerEvents: 'none'/);
  assert.match(latar, /accessibilityElementsHidden/);
});

test('app bar transparan hanya di halaman berlangit dan berlatar saat digulir', () => {
  const shell = tanpaKomentar(baca('components/screens/v2/AppShellV2.tsx'));
  // Redesain 02 kelompok 1 memperluas dari Arah Saya ke halaman yang memakai HalamanLangit. Task 04B memindahkan
  // Jelajah (/discover) ke HalamanLangit juga, jadi ia ikut; halaman anak Jelajah (bidang, rencana, refleksi, profil)
  // tidak memakai HalamanLangit dan tidak termasuk (Task 05B, REV05-05).
  assert.match(shell, /menyatu=\{RUTE_LANGIT\.has\(pathname\)\}/);
  const rute = shell.match(/const RUTE_LANGIT = new Set\(\[([^\]]*)\]\)/)[1];
  assert.deepEqual(
    rute.split(',').map((x) => x.trim().replace(/'/g, '')).filter(Boolean),
    ['/arah-saya', '/langkah-saya', '/jejak-waktu', '/jalur-tujuan', '/jalur-tujuan-tulis', '/discover']
  );
  assert.match(baca('components/screens/v2/JelajahV2.tsx'), /<HalamanLangit\b/, '/discover memang berkepala langit');
  const bar = tanpaKomentar(baca('components/screens/v2/AppBarV2.tsx'));
  assert.match(bar, /tergulir \? warna\.kepalaBerandaAtas : warna\.transparan/);
});

test('gerak kelinci berhenti seluruhnya saat "Kurangi gerakan"; tanpa pengulangan', () => {
  const ui = tanpaKomentar(baca('components/screens/v2/ArahSayaUI.tsx'));
  const gerak = ui.slice(ui.indexOf('function useGerakKelinci'), ui.indexOf('const ID_TOMBOL_MASKOT'));
  assert.match(gerak, /if \(!boleh\) return;/);
  assert.match(gerak, /if \(!boleh\) \{\s*masuk\.setValue\(1\);\s*lambai\.setValue\(0\);\s*return;/);
  assert.doesNotMatch(gerak, /Animated\.(loop|spring)/);
});

test('token langit baru terbaca di dua mode, berkas baru tanpa HEX dan em dash', () => {
  const warna = muat('theme/v2/warna.ts', { './kontras': 'theme/v2/kontras.ts' });
  const kontras = muat('theme/v2/kontras.ts');
  for (const set of [warna.warnaTerang, warna.warnaGelap]) {
    assert.ok(kontras.rasioKontras(set.teks, set.kepalaBerandaAtas) >= 4.5);
    assert.ok(kontras.rasioKontras(set.aksen, set.kepalaBerandaAtas) >= 3);
  }
  for (const rel of ['components/v2/aset.ts', 'components/screens/v2/LatarLangit.tsx']) {
    const kode = tanpaKomentar(baca(rel));
    assert.doesNotMatch(kode, /#[0-9a-fA-F]{3,8}\b|rgba?\(/, `${rel}: warna mentah`);
    assert.doesNotMatch(kode, /\u2014/, `${rel}: em dash`);
  }
});
