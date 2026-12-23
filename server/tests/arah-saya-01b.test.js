// UI Sprint 01B: Arah Saya personal (tujuan fokus + progres) dan kartu beranda yang kontekstual.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { muatModulApp } = require('./muat-ts-app');

const arah = muatModulApp('lib/arahSaya');

const tujuan = (id, lain = {}) => ({ id, judul: `Tujuan ${id}`, status: 'aktif', prioritas: false, target_pada: null, ...lain });
const butir = (id, tujuanId, lain = {}) => ({ id, judul: id, tujuan_id: tujuanId, selesai_pada: null, ditunda_pada: null, ...lain });

test('tujuan fokus: prioritas lebih dulu, lalu aktif pertama; tanpa tujuan aktif = null', () => {
  assert.equal(arah.pilihTujuanFokus([], []), null);
  assert.equal(arah.pilihTujuanFokus(null, null), null);
  assert.equal(arah.pilihTujuanFokus([tujuan('a', { status: 'tercapai' }), tujuan('b', { status: 'ditinggalkan' })], []), null);
  assert.equal(arah.pilihTujuanFokus([tujuan('a'), tujuan('b', { prioritas: true })], []).id, 'b');
  assert.equal(arah.pilihTujuanFokus([tujuan('a'), tujuan('b')], []).id, 'a');
});

test('progres tujuan hanya dari langkah aktif yang terhubung; tanpa langkah total 0 (tidak ada angka karangan)', () => {
  const fokus = (b) => arah.pilihTujuanFokus([tujuan('t1')], b);
  assert.deepEqual(
    [fokus([]).selesai, fokus([]).total],
    [0, 0],
  );
  const hasil = fokus([
    butir('a', 't1', { selesai_pada: '2026-10-01' }),
    butir('b', 't1'),
    butir('c', 't1', { ditunda_pada: '2026-10-02' }), // ditunda tidak dihitung
    butir('d', 't2'), // milik tujuan lain
    butir('e', null), // tanpa tujuan
  ]);
  assert.deepEqual([hasil.selesai, hasil.total], [1, 2]);
});

test('target hanya tampil bila siswa mengisinya', () => {
  assert.equal(arah.pilihTujuanFokus([tujuan('t1')], []).target, null);
  assert.match(arah.pilihTujuanFokus([tujuan('t1', { target_pada: '2027-05-05' })], []).target, /^Target .*2027/);
});

test('kartu Jelajah hanya saat perlu eksplorasi dan saklar discover menyala', () => {
  const j = (discover, arahku, adaTujuan) => arah.tampilkanJelajah({ discover, arahku, adaTujuan });
  assert.equal(j(false, 'belum_memilih', false), false);
  assert.equal(j(true, 'belum_memilih', false), true);
  assert.equal(j(true, 'belum_tahu', false), true);
  assert.equal(j(true, 'ada_jalur', false), true);
  assert.equal(j(true, 'ada_jalur', true), false);
});

test('Rekam Jejak satu-satunya kartu pintu dan hanya bila portofolio menyala', () => {
  assert.deepEqual(arah.daftarPintuArahSaya({ discover: true, jalurTujuan: true, portofolio: false }), []);
  assert.deepEqual(
    arah.daftarPintuArahSaya({ discover: true, jalurTujuan: true, portofolio: true }).map((p) => p.href),
    ['/portofolio'],
  );
});

test('kartu langkah tidak mengulang judul tujuan fokus, tetapi tetap menyebut tujuan lain', () => {
  const tanpaLangkah = (tujuanId) => ({
    judul: `Tujuan ${tujuanId}`,
    keterangan: arah.TEKS_ARAH_SAYA.aksiTambahLangkahTujuan,
    sumber: 'tujuan_tanpa_langkah',
    params: { tujuanId, tambah: '1' },
  });
  // Tujuan yang kosong adalah tujuan fokus: judul tidak diulang, kartu cukup mengajak menambah.
  assert.deepEqual(arah.isiKartuLangkah(tanpaLangkah('a'), { id: 'a' }), { judul: 'Tambah langkah' });
  // Tujuan lain yang kosong: judulnya perlu, karena kartu tujuan di atas bukan miliknya.
  assert.deepEqual(arah.isiKartuLangkah(tanpaLangkah('b'), { id: 'a' }), { judul: 'Tujuan b', keterangan: 'Tambah langkah' });
  // Tanpa tujuan fokus (saklar mati atau gagal dimuat): isi apa adanya.
  assert.deepEqual(arah.isiKartuLangkah(tanpaLangkah('a'), null), { judul: 'Tujuan a', keterangan: 'Tambah langkah' });
  // Langkah biasa tidak pernah diubah.
  const biasa = { judul: 'Siapkan CV', sumber: 'butir_pribadi', params: { sorot: 'x' } };
  assert.deepEqual(arah.isiKartuLangkah(biasa, { id: 'a' }), { judul: 'Siapkan CV', keterangan: undefined });
});

test('label Tujuan tercatat sebagai teks tetap dan dihitung dalam batas 40 kata', () => {
  const saklar = { navigasiV2: true, discover: true, portofolio: true, alatBelajar: true, jalurTujuan: true };
  const dengan = arah.teksTetapArahSaya({ saklar, arahku: 'ada_jalur', langkahKosong: false, tujuan: true });
  const tanpa = arah.teksTetapArahSaya({ saklar, arahku: 'ada_jalur', langkahKosong: false, tujuan: false });
  assert.ok(dengan.includes('Tujuan'));
  assert.ok(!tanpa.includes('Tujuan'));
  assert.ok(arah.hitungKata(dengan.join(' ')) <= arah.BATAS_KATA_ARAH_SAYA);
});

test('layar: tujuan dan tombol Tulis tujuan hanya saat daftar tujuan sungguh dimuat; progres berlabel teks', () => {
  const layar = fs.readFileSync(path.join(__dirname, '..', '..', 'components/screens/v2/ArahSayaV2.tsx'), 'utf8');
  assert.match(layar, /data\.tujuanDimuat && !data\.tujuanFokus/);
  const ui = fs.readFileSync(path.join(__dirname, '..', '..', 'components/screens/v2/ArahSayaUI.tsx'), 'utf8');
  assert.match(ui, /accessibilityRole="progressbar"[\s\S]*?accessibilityLabel=\{label\}/);
  assert.match(layar, /<BilahProgres[\s\S]*?label=\{ringkas\}/);
  assert.match(layar, /jalur-tujuan-tulis/);
  assert.match(layar, /TEKS_ARAH_SAYA\.labelTujuan\}\s*<\/Eyebrow>/);
  assert.match(layar, /isiKartuLangkah\(data\.langkah, data\.tujuanFokus\)/);
});

test('prop sorot pada Kartu v2 tetap aman (default tidak mengubah kartu lain) dan, sejak Restore v1, tidak dipakai kartu mana pun; langkah berikutnya memakai KartuLangkahUtama', () => {
  const akar = path.join(__dirname, '..', '..');
  const kartu = fs.readFileSync(path.join(akar, 'components/v2/Kartu.tsx'), 'utf8');
  assert.match(kartu, /sorot = false/);
  assert.match(kartu, /sorot && !nonaktif \? \{ borderWidth: garis\.fokus \} : null/);
  assert.match(kartu, /\(hover \|\| sorot\) && !nonaktif \? warna\.aksen : warna\.garisHalus/);
  const ts = require(require.resolve('typescript', { paths: [akar] }));
  const pemakai = [];
  const telusuri = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) telusuri(p);
      else if (/\.tsx$/.test(e.name)) {
        const sumber = ts.createSourceFile(p, fs.readFileSync(p, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
        let n = 0;
        const jalan = (node) => {
          if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText() === 'Kartu') {
            if (node.attributes.properties.some((a) => ts.isJsxAttribute(a) && a.name.getText() === 'sorot')) n += 1;
          }
          ts.forEachChild(node, jalan);
        };
        jalan(sumber);
        if (n > 0) pemakai.push([path.relative(akar, p).replace(/\\/g, '/'), n]);
      }
    }
  };
  telusuri(path.join(akar, 'components'));
  telusuri(path.join(akar, 'app'));
  assert.deepEqual(pemakai, []);
  const layarArah = fs.readFileSync(path.join(akar, 'components/screens/v2/ArahSayaV2.tsx'), 'utf8');
  assert.equal((layarArah.match(/<KartuLangkahUtama/g) || []).length, 1);
});
