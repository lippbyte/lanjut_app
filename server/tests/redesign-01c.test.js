'use strict';
// LANJUT-UI-REDESIGN-01C: manifest referensi visual yang terkoreksi dan kandidat hero berujung langit pucat.
// Menjaga yang tidak terlihat dari tangkapan layar: token lama tidak berubah, mode gelap tidak berubah, rute di manifest ada.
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
const tema = () => ({
  warna: muat('theme/v2/warna.ts', { './kontras': 'theme/v2/kontras.ts' }),
  kontras: muat('theme/v2/kontras.ts'),
});

test('manifest referensi: 11 gambar unik, rute nyata ada di app/(app), nama yang salah punya nama benar', () => {
  const manifest = JSON.parse(baca('docs/redesign-01/MANIFEST-REFERENSI-VISUAL.json'));
  const md = baca('docs/redesign-01/MANIFEST-REFERENSI-VISUAL.md');
  const g = manifest.gambar;
  assert.equal(g.length, 11);
  assert.equal(new Set(g.map((x) => x.berkas)).size, 11);
  assert.deepEqual(g.map((x) => x.berkas.slice(0, 2)), ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10']);
  assert.equal(g.filter((x) => x.namaCocok).length, 5);
  for (const x of g) {
    assert.ok(md.includes(x.berkas.replace(/\.png$/, '')), `${x.berkas} belum ada di manifest .md`);
    if (!x.namaCocok) assert.ok(x.namaBenar, `${x.berkas} salah nama tetapi tanpa namaBenar`);
    if (x.rute) assert.ok(fs.existsSync(path.join(AKAR, 'app', '(app)', `${x.rute.slice(1)}.tsx`)), `rute ${x.rute} tidak ada`);
  }
  const rute = g.filter((x) => x.rute).map((x) => x.rute);
  assert.equal(new Set(rute).size, rute.length, 'satu rute dipetakan ke dua gambar');
  // Pasangan yang tertukar pada paket asli harus tercatat sebagai tidak cocok.
  for (const f of ['02_jelajah.png', '03_detail_bidang.png', '04_jalur_saya.png', '06_tulis_tujuan.png', '07_level_in.png', '08_arsip_belajar.png']) {
    assert.equal(g.find((x) => x.berkas === f).namaCocok, false, f);
  }
});

test('hero 01C: ujung bawah terang memakai token BARU, token lama dan mode gelap tidak berubah', () => {
  const { warna, kontras } = tema();
  assert.equal(warna.warnaTerang.kepalaBerandaBawah, '#E4F3F7');
  assert.equal(warna.warnaTerang.kepalaAtas, '#B4E1EB');
  assert.equal(warna.warnaTerang.kepalaBawah, '#95BDD7', 'token lama tidak boleh berubah');
  assert.equal(warna.warnaGelap.kepalaBerandaBawah, warna.warnaGelap.kepalaBawah, 'mode gelap tidak berubah');
  assert.deepEqual(Object.keys(warna.warnaGelap).sort(), Object.keys(warna.warnaTerang).sort());
  for (const [nama, set] of [['terang', warna.warnaTerang], ['gelap', warna.warnaGelap]]) {
    const p = warna.PASANGAN.filter((x) => x.latar === 'kepalaBerandaBawah');
    assert.ok(p.some((x) => x.depan === 'teks'), 'teks di kepala wajib terdaftar');
    for (const x of p) {
      assert.ok(kontras.rasioKontras(set[x.depan], set[x.latar]) >= (x.jenis === 'teks' ? 4.5 : 3), `${nama}: ${x.depan} di ${x.latar}`);
    }
  }
  // Lebih terang dari ujung lama (luminans relatif lebih besar).
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).reduce((a, v, i) => a + [0.2126, 0.7152, 0.0722][i] * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), 0);
  assert.ok(lum(warna.warnaTerang.kepalaBerandaBawah) > lum(warna.warnaTerang.kepalaBawah));
});

test('hero 01C: KepalaBeranda memakai token baru dan tidak lagi membaca kepalaBawah; struktur data dan CTA tetap', () => {
  const ui = tanpaKomentar(baca('components/screens/v2/ArahSayaUI.tsx'));
  assert.match(ui, /colors=\{\[warna\.kepalaBerandaAtas, warna\.kepalaBerandaBawah\]\}/);
  assert.doesNotMatch(ui, /warna\.kepalaBawah\b/);
  const v2 = baca('components/screens/v2/ArahSayaV2.tsx');
  assert.match(v2, /varian="utama"/, 'kartu aksi utama tetap ada');
  assert.doesNotMatch(tanpaKomentar(baca('components/screens/v2/AppBarV2.tsx')), /kepalaBerandaBawah/, 'hero tidak boleh mengubah app bar anak');
});
