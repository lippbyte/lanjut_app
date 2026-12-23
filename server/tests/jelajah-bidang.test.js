// Jelajah 02: bidang Kuliner. Isi hanya tampil bila setiap pernyataan faktual berbukti, tidak ada klaim
// gaji/biaya/peluang/syarat izin, dan "Jadikan tujuan" serta saran langkah tidak menggandakan data.
const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { muatModulApp } = require('./muat-ts-app');

const AKAR_APP = path.resolve(__dirname, '..', '..');
const baca = (...b) => fs.readFileSync(path.join(AKAR_APP, ...b), 'utf8').replace(/\r\n/g, '\n');

const J = muatModulApp('lib/jelajahBidang');
const { KULINER } = muatModulApp('lib/konten/kuliner');
const { REVIEW_KULINER } = muatModulApp('lib/konten/reviewKuliner');
const { SUMBER_KULINER } = muatModulApp('lib/konten/sumberKuliner');

const [ENTRI] = J.KATALOG_BIDANG;
const BUTIR = J.semuaButir(KULINER);
const SEMUA_TEKS = [
  KULINER.judul,
  KULINER.ringkas,
  KULINER.gambaran,
  ...BUTIR.map((b) => b.teks),
  ...KULINER.jalur.flatMap((j) => [j.judul, j.ringkas, ...j.pilihan.flatMap((p) => [p.judul, p.judulTujuan, ...p.saranLangkah])]),
  ...Object.values(J.TEKS_BIDANG),
];

describe('Jelajah 02: gerbang pemeriksaan sumber', () => {
  test('Kuliner siap tampil; setiap pernyataan faktual punya bukti per sumber', () => {
    assert.equal(J.bidangSiapTampil(ENTRI), true);
    assert.equal(J.ambilBidang('kuliner'), ENTRI);
    assert.equal(new Set(BUTIR.map((b) => b.id)).size, BUTIR.length, 'id butir harus unik');
    const idButir = new Set(BUTIR.map((b) => b.id));
    for (const id of Object.keys(REVIEW_KULINER.bukti)) assert.ok(idButir.has(id), `bukti tanpa butir: ${id}`);
    for (const b of BUTIR) assert.equal((REVIEW_KULINER.bukti[b.id] ?? []).length > 0, b.sumber.length > 0, b.id);
    for (const s of SUMBER_KULINER) assert.match(s.url, /^https:\/\/[^/]*(\.go\.id|\.ac\.id)\//, s.id);
  });

  test('Satu saja bolong, seluruh bidang disembunyikan', () => {
    const rusak = (ubah) => J.daftarBidangTampil([{ ...ENTRI, ...ubah }]);
    const tanpaSatuBukti = { ...REVIEW_KULINER.bukti };
    delete tanpaSatuBukti['warung-nib'];
    assert.deepEqual(rusak({ review: { ...REVIEW_KULINER, status: 'belum_siap' } }), []);
    assert.deepEqual(rusak({ review: { ...REVIEW_KULINER, diperiksaPada: '' } }), []);
    assert.deepEqual(rusak({ review: { ...REVIEW_KULINER, bukti: tanpaSatuBukti } }), []);
    assert.deepEqual(rusak({ sumber: SUMBER_KULINER.filter((s) => s.id !== 'oss') }), []);
    assert.equal(J.ambilBidang('kuliner', [{ ...ENTRI, review: { ...REVIEW_KULINER, status: 'belum_siap' } }]), null);
    assert.equal(J.ambilBidang('otomotif'), null);
  });
});

describe('Jelajah 02: isi', () => {
  test('Tiga jalur sama dengan id jalur minat; tiap jalur punya pilihan, kelebihan, tantangan, persiapan', () => {
    const idJalur = JSON.parse(baca('server', 'data-konten', 'jalur-minat.json')).data.map((j) => j.id);
    assert.deepEqual(KULINER.jalur.map((j) => j.id), idJalur);
    for (const j of KULINER.jalur) {
      assert.ok(j.pilihan.length >= 2, j.id);
      for (const bagian of [j.kelebihan, j.tantangan, j.persiapan]) assert.ok(bagian.length > 0, j.id);
      for (const p of j.pilihan) {
        assert.ok(p.judulTujuan.length <= 200, p.id);
        assert.ok(p.saranLangkah.length > 0 && p.saranLangkah.every((l) => l.length <= J.BATAS_JUDUL_LANGKAH), p.id);
      }
    }
  });

  test('Tidak ada klaim gaji, peluang diterima, nominal biaya, atau kewajiban izin; tidak ada em dash', () => {
    const TERLARANG = /gaji|upah|penghasilan|\bRp\.?\s?\d|\d\s*(ribu|juta|rupiah)|peluang (di)?terima|pasti (diterima|bekerja|laku)|dijamin|wajib (punya|memiliki|mengurus)/i;
    for (const t of SEMUA_TEKS) {
      assert.ok(!TERLARANG.test(t), t);
      assert.ok(!t.includes('—'), t);
    }
  });

  test('Semua teks tercatat di dokumen draf, dan berkasnya dijaga gerbang rilis', () => {
    const draf = baca('docs', 'draf-teks-bidang-kuliner.md');
    assert.match(draf, /DRAF/);
    for (const t of SEMUA_TEKS) assert.ok(draf.includes(t), `belum ada di dokumen draf: ${t}`);
    const gerbang = require('../tools/periksa-gerbang-rilis');
    const entri = gerbang.TEKS.find((x) => x.id === 'jelajah-bidang');
    assert.equal(entri.saklar, 'EXPO_PUBLIC_DISCOVER');
    assert.ok(gerbang.SEMUA_SAKLAR.includes('EXPO_PUBLIC_DISCOVER'));
    for (const b of ['lib/jelajahBidang.ts', 'lib/konten/kuliner.ts', 'lib/konten/sumberKuliner.ts', 'components/screens/v2/BidangV2.tsx', 'docs/draf-teks-bidang-kuliner.md']) {
      assert.ok(entri.berkas.includes(b), b);
    }
    // Teksnya masih draf, jadi entri ini belum boleh ditandai disetujui.
    assert.ok(!baca('docs', 'persetujuan-teks-rilis.json').includes('jelajah-bidang'));
  });

  test('Isi dan sumber tidak ditulis di komponen layar', () => {
    const layar = baca('components', 'screens', 'v2', 'BidangV2.tsx');
    assert.ok(!/import \{[^}]*\} from '[^']*lib\/konten\//.test(layar.replace(/import type \{[^}]*\} from '[^']*';/g, '')));
    for (const s of SUMBER_KULINER) assert.ok(!layar.includes(s.url));
  });
});

describe('Jelajah 02: tujuan dan langkah', () => {
  const pilihan = J.cariPilihan('kerja-dapur');

  test('Pilihan ditemukan beserta jalurnya; id asing tidak', () => {
    assert.equal(pilihan.jalur.id, 'bekerja');
    assert.equal(J.cariPilihan('tidak-ada'), null);
    assert.equal(J.cariPilihan(undefined), null);
  });

  test('Tujuan serupa hanya yang aktif dengan judul sama (abaikan huruf besar dan spasi tepi)', () => {
    const t = (judul, status = 'aktif') => ({ id: judul + status, judul, status });
    assert.ok(J.tujuanSerupa([t(' bekerja DI dapur ')], 'Bekerja di dapur'));
    assert.equal(J.tujuanSerupa([t('Bekerja di dapur', 'dihentikan'), t('Bekerja di dapur hotel')], 'Bekerja di dapur'), undefined);
  });

  test('Hanya saran yang dicentang yang disimpan, terhubung ke tujuannya, tanpa kembar', () => {
    const saran = [
      { teks: 'Latih satu resep', dipilih: true },
      { teks: 'Tidak dipilih', dipilih: false },
      { teks: ' latih satu resep ', dipilih: true },
      { teks: 'Sudah ada', dipilih: true },
    ];
    const ada = J.judulLangkahTujuan(
      [
        { jenis: 'langkah_kustom', tujuan_id: 'A', judul: 'sudah ada' },
        { jenis: 'langkah_kustom', tujuan_id: 'B', judul: 'Latih satu resep' },
      ],
      'A'
    );
    assert.deepEqual(J.langkahUntukDisimpan(saran, 'A', ada), {
      badan: [{ jenis: 'langkah_kustom', judul: 'Latih satu resep', tujuan_id: 'A' }],
      galat: null,
    });
  });

  test('Tanpa centang atau teks kosong: tidak ada yang dikirim', () => {
    assert.deepEqual(J.langkahUntukDisimpan([{ teks: 'a', dipilih: false }], 'A', new Set()), { badan: [], galat: 'belum_pilih' });
    assert.deepEqual(J.langkahUntukDisimpan([{ teks: '  ', dipilih: true }], 'A', new Set()), { badan: [], galat: 'teks_kosong' });
  });

  test('Layar tidak memilih jalur atau prioritas lewat API, dan memakai kunci anti ketukan ganda', () => {
    const layar = baca('components', 'screens', 'v2', 'BidangV2.tsx');
    // Task 05D.2 (REAL05-01), keputusan PO: jalur yang dipilih pengguna di Jelajah kini mengisi radio jalur di form
    // tujuan (jalurAwal). Itu hanya nilai awal form dari daftar jalur disetujui; pengguna tetap bisa mengganti atau
    // mengosongkannya, dan layar tidak pernah memilih jalur (POST /jalur-minat/saya) atau prioritas sendiri.
    assert.match(layar, /jalurAwal=\{namaJalur\?\.id \?\? null\}/, 'jalur bidang mengisi awal form tujuan');
    assert.ok(layar.includes('const namaJalur = daftarJalur.find((j) => j.id === jalur.id)'), 'hanya dari daftar jalur disetujui');
    assert.ok(!layar.includes('prioritas'), 'prioritas tidak diatur layar');
    assert.ok(!layar.includes('jalur-minat/saya') && !layar.includes('usePilihJalurV2'));
    assert.ok(layar.includes('if (kunci.current) return;'));
    assert.ok(baca('components', 'screens', 'v2', 'JalurSayaV2.tsx').includes('if (sedangKirim.current) return;'));
  });
});
