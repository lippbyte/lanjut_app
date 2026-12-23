// Task 05C.1: penutupan dua temuan P1 hasil reproduksi independen Antigravity (05C).
// REV05C-01 GET /konten/checklist (payload [] dan {} tidak boleh crash atau jadi data kosong palsu).
// REV05C-02 GET /kemajuan (payload {} dan [null] tidak boleh crash atau tampil sebagai belum dicentang).
// Pengambil diuji dengan memuat hooks/ambilResponsSah.ts bersama ApiError tiruan (pola 05B);
// konsumen diperiksa statis; perilaku nyata dibuktikan lewat browser dengan API sintetis (lihat 05C1).

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { muatModulApp } = require('./muat-ts-app');

const AKAR_APP = path.join(__dirname, '..', '..');
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');
const ts = require(require.resolve('typescript', { paths: [AKAR_APP] }));

const sah = muatModulApp('lib/responsSah');

/** Memuat hooks/ambilResponsSah.ts dengan `apiFetch` tiruan yang membalas `balasan` (atau melempar). */
function muatPengambil(balasan) {
  class ApiError extends Error {
    constructor(status, message, kode) {
      super(message);
      this.status = status;
      this.kode = kode;
    }
  }
  const panggilan = [];
  const apiFetch = async (rute, opsi) => {
    panggilan.push({ rute, opsi });
    const nilai = typeof balasan === 'function' ? balasan(panggilan.length) : balasan;
    if (nilai instanceof Error) throw nilai;
    return nilai;
  };
  const { outputText } = ts.transpileModule(baca('hooks/ambilResponsSah.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const modul = { exports: {} };
  const requireTiruan = (nama) => {
    if (nama === '../api/client') return { ApiError, apiFetch };
    if (nama === '../lib/responsSah') return sah;
    throw new Error(`impor tak terduga: ${nama}`);
  };
  vm.runInNewContext(outputText, { exports: modul.exports, module: modul, require: requireTiruan });
  return { ...modul.exports, ApiError, panggilan };
}

const BUTIR = { id: 'b1', judul: 'Ijazah dan transkrip' };
const KATEGORI = { id: 'kat-1', nama: 'Dokumen', butir: [BUTIR] };
const CHECKLIST = { kategori: [KATEGORI], total_butir: 1, urutan: ['kat-1'] };
const KEMAJUAN = { butir_id: 'b1', selesai_pada: '2026-12-01T00:00:00.000Z' };
const KEMAJUAN_BELUM = { butir_id: 'b1', selesai_pada: null };

// ---------------------------------------------------------------------------------------------
describe('REV05C-01: pemeriksa /konten/checklist', () => {
  test('payload valid lolos; kategori kosong dan butir kosong adalah respons sah (bukan galat)', () => {
    assert.equal(sah.daftarPeriksaSah(CHECKLIST), true);
    assert.equal(sah.daftarPeriksaSah({ kategori: [] }), true, 'checklist tanpa kategori tetap sah');
    assert.equal(sah.daftarPeriksaSah({ kategori: [{ id: 'k', nama: 'K', butir: [] }] }), true);
  });

  test('payload cacat yang terbukti crash ([] dan {}) ditolak', () => {
    assert.equal(sah.daftarPeriksaSah([]), false, '[] harus ditolak, bukan dianggap kosong');
    assert.equal(sah.daftarPeriksaSah({}), false, '{} tanpa kategori harus ditolak');
  });

  test('null, undefined, teks, angka, array bersarang ditolak', () => {
    for (const rusak of [null, undefined, 'teks', 42, [null], [{ kategori: [] }], true]) {
      assert.equal(sah.daftarPeriksaSah(rusak), false, `harus menolak ${JSON.stringify(rusak)}`);
    }
  });

  test('kategori hilang, bukan array, atau berisi elemen null/tipe salah ditolak', () => {
    const rusak = [
      { kategori: null },
      { kategori: 'dokumen' },
      { kategori: {} },
      { kategori: [null] },
      { kategori: ['teks'] },
      { kategori: [{ nama: 'Dokumen', butir: [] }] }, // id hilang
      { kategori: [{ id: 1, nama: 'Dokumen', butir: [] }] }, // id bukan teks
      { kategori: [{ id: 'k', butir: [] }] }, // nama hilang
      { kategori: [{ id: 'k', nama: 'K' }] }, // butir hilang
      { kategori: [{ id: 'k', nama: 'K', butir: 'x' }] }, // butir bukan array
      { kategori: [{ id: 'k', nama: 'K', butir: [null] }] },
      { kategori: [{ id: 'k', nama: 'K', butir: [{ id: 'b' }] }] }, // judul hilang
      { kategori: [{ id: 'k', nama: 'K', butir: [{ id: 'b', judul: 7 }] }] }, // judul bukan teks
    ];
    for (const r of rusak) {
      assert.equal(sah.daftarPeriksaSah(r), false, `harus menolak ${JSON.stringify(r)}`);
    }
  });
});

describe('REV05C-01: pengambil checklist menolak payload cacat dan tidak mengubahnya menjadi data kosong', () => {
  const RUTE = '/konten/checklist';
  const jalankan = (a, token) =>
    a.ambilResponsSah(RUTE, token, sah.daftarPeriksaSah, sah.PESAN_RESPONS_TIDAK_SAH_CHECKLIST, {
      kelas: '12',
      jalur_seleksi: 'snbp',
      rumpun: undefined,
    });

  test('payload valid dikembalikan apa adanya dan query dikirim (undefined dibuang)', async () => {
    const a = muatPengambil(CHECKLIST);
    const hasil = await jalankan(a);
    assert.deepEqual(hasil, CHECKLIST);
    assert.equal(a.panggilan[0].rute, RUTE);
    assert.deepEqual(a.panggilan[0].opsi.query, { kelas: '12', jalur_seleksi: 'snbp', rumpun: undefined });
    assert.equal(a.panggilan[0].opsi.token, undefined, 'checklist publik tidak mengirim token');
  });

  test('kategori kosong yang sah diterima sebagai data kosong yang benar (bukan galat)', async () => {
    const a = muatPengambil({ kategori: [] });
    assert.deepEqual(await jalankan(a), { kategori: [] });
  });

  for (const rusak of [[], {}, null, [null], { kategori: null }, { kategori: [null] }]) {
    test(`${JSON.stringify(rusak)} dilempar sebagai ApiError 502 RESPONS_TIDAK_SAH, bukan data kosong`, async () => {
      const a = muatPengambil(rusak);
      await assert.rejects(jalankan(a), (e) => {
        assert.ok(e instanceof a.ApiError, 'harus ApiError');
        assert.equal(e.status, 502);
        assert.equal(e.kode, 'RESPONS_TIDAK_SAH');
        assert.equal(e.message, 'Data daftar periksa belum bisa dibaca. Coba lagi.');
        return true;
      });
    });
  }

  test('galat jaringan dan 4xx diteruskan apa adanya, berbeda dari respons tidak sah', async () => {
    const jaringan = new Error('Failed to fetch');
    const a = muatPengambil(jaringan);
    await assert.rejects(jalankan(a), (e) => e === jaringan);
    const b = muatPengambil(Object.assign(new Error('Tidak ditemukan'), { status: 404 }));
    await assert.rejects(jalankan(b), (e) => e.status === 404);
  });

  test('retry: percobaan pertama cacat ditolak, percobaan kedua valid dipulihkan', async () => {
    const a = muatPengambil((n) => (n === 1 ? [] : CHECKLIST));
    await assert.rejects(jalankan(a), (e) => e.kode === 'RESPONS_TIDAK_SAH');
    assert.deepEqual(await jalankan(a), CHECKLIST);
    assert.equal(a.panggilan.length, 2);
  });
});

describe('REV05C-02: pemeriksa /kemajuan', () => {
  test('array kosong dan item valid (selesai atau belum) lolos', () => {
    assert.equal(sah.kemajuanSah([]), true, 'belum ada kemajuan = array kosong yang sah');
    assert.equal(sah.kemajuanSah([KEMAJUAN]), true);
    assert.equal(sah.kemajuanSah([KEMAJUAN_BELUM]), true);
    assert.equal(sah.kemajuanSah([KEMAJUAN, KEMAJUAN_BELUM]), true);
  });

  test('payload cacat yang terbukti crash ({} dan [null]) ditolak', () => {
    assert.equal(sah.kemajuanSah({}), false, '{} bukan array');
    assert.equal(sah.kemajuanSah([null]), false, '[null] harus ditolak');
  });

  test('null, undefined, teks, angka, array bersarang, dan objek tunggal ditolak', () => {
    for (const rusak of [null, undefined, 'teks', 0, [[]], [undefined], ['teks'], KEMAJUAN]) {
      assert.equal(sah.kemajuanSah(rusak), false, `harus menolak ${JSON.stringify(rusak)}`);
    }
  });

  test('item dengan field hilang atau tipe salah ditolak', () => {
    const rusak = [
      [{ selesai_pada: null }], // butir_id hilang
      [{ butir_id: 7, selesai_pada: null }], // butir_id bukan teks
      [{ butir_id: 'b1' }], // selesai_pada hilang (bukan null)
      [{ butir_id: 'b1', selesai_pada: 20261201 }], // selesai_pada bukan teks/null
      [{ butir_id: 'b1', selesai_pada: true }],
      [KEMAJUAN, null], // satu item rusak membatalkan seluruh daftar
    ];
    for (const r of rusak) {
      assert.equal(sah.kemajuanSah(r), false, `harus menolak ${JSON.stringify(r)}`);
    }
  });
});

describe('REV05C-02: pengambil kemajuan menolak payload cacat dan tidak mengubahnya menjadi status palsu', () => {
  const RUTE = '/kemajuan';
  const jalankan = (a) =>
    a.ambilResponsSah(RUTE, 'token-uji', sah.kemajuanSah, sah.PESAN_RESPONS_TIDAK_SAH_KEMAJUAN);

  test('payload valid dikembalikan apa adanya; token dikirim', async () => {
    const a = muatPengambil([KEMAJUAN, KEMAJUAN_BELUM]);
    assert.deepEqual(await jalankan(a), [KEMAJUAN, KEMAJUAN_BELUM]);
    assert.equal(a.panggilan[0].opsi.token, 'token-uji');
  });

  test('array kosong yang sah tetap diterima', async () => {
    const a = muatPengambil([]);
    assert.deepEqual(await jalankan(a), []);
  });

  for (const rusak of [{}, [null]]) {
    test(`${JSON.stringify(rusak)} dilempar sebagai ApiError 502 RESPONS_TIDAK_SAH, bukan array kosong`, async () => {
      const a = muatPengambil(rusak);
      await assert.rejects(jalankan(a), (e) => {
        assert.equal(e.status, 502);
        assert.equal(e.kode, 'RESPONS_TIDAK_SAH');
        assert.equal(e.message, 'Data kemajuan belum bisa dibaca. Coba lagi.');
        return true;
      });
    });
  }

  test('retry: percobaan pertama [null] ditolak, percobaan kedua valid dipulihkan', async () => {
    const a = muatPengambil((n) => (n === 1 ? [null] : [KEMAJUAN]));
    await assert.rejects(jalankan(a), (e) => e.kode === 'RESPONS_TIDAK_SAH');
    assert.deepEqual(await jalankan(a), [KEMAJUAN]);
  });

  test('galat jaringan diteruskan apa adanya', async () => {
    const jaringan = new Error('Failed to fetch');
    const a = muatPengambil(jaringan);
    await assert.rejects(jalankan(a), (e) => e === jaringan);
  });
});

describe('REV05C-01/02: hook memakai pengambil tervalidasi dan tidak punya fallback data kosong', () => {
  test('useButirDaftarPeriksa memakai ambilResponsSah + daftarPeriksaSah, staleTime tetap ada, tanpa fallback kosong', () => {
    const s = baca('hooks/useButirDaftarPeriksa.ts');
    assert.match(s, /ambilResponsSah<DaftarPeriksaResponse>\(\s*'\/konten\/checklist'/);
    assert.match(s, /daftarPeriksaSah/);
    assert.match(s, /PESAN_RESPONS_TIDAK_SAH_CHECKLIST/);
    assert.match(s, /staleTime:\s*5\s*\*\s*60\s*\*\s*1000/, 'web-fungsional-046 mengharapkan staleTime');
    assert.doesNotMatch(s, /\?\?\s*\[\]|\|\|\s*\[\]/, 'tidak boleh mengganti data galat dengan array kosong');
  });

  test('useKemajuan memakai ambilResponsSah + kemajuanSah, enabled tetap butuh token, PUT/DELETE tidak berubah', () => {
    const s = baca('hooks/useKemajuan.ts');
    // Bagian query saja: `?? []` di useTandaiKemajuan membaca cache untuk optimistic update, bukan fallback galat.
    const query = s.slice(0, s.indexOf('export function useTandaiKemajuan'));
    assert.match(query, /ambilResponsSah<Kemajuan\[\]>\(\s*'\/kemajuan'/);
    assert.match(query, /kemajuanSah/);
    assert.match(query, /PESAN_RESPONS_TIDAK_SAH_KEMAJUAN/);
    assert.match(query, /enabled:\s*!!token/);
    assert.doesNotMatch(query, /\?\?\s*\[\]|\|\|\s*\[\]/, 'tidak boleh mengganti data galat dengan array kosong');
    assert.match(s, /method: selesai \? 'PUT' : 'DELETE'/, 'PUT/DELETE tidak berubah');
    assert.match(s, /\/kemajuan\/\$\{encodeURIComponent\(butirId\)\}/);
  });

  test('useProgresDaftarPeriksa mengekspor muatUlang di kedua jalur return dan isError mencakup kemajuan', () => {
    const s = baca('hooks/useProgresDaftarPeriksa.ts');
    assert.match(s, /const muatUlang = \(\) => \{/);
    assert.match(s, /return \{ siap, isPending, isError, muatUlang, data: null \};/, 'jalur tanpa data');
    assert.match(s, /return \{\s*siap,\s*isPending,\s*isError,\s*muatUlang,\s*data: \{/, 'jalur dengan data');
    assert.match(s, /isError = siap && \(butirQuery\.isError \|\| kemajuanQuery\.isError \|\| pribadiQuery\.isError\)/);
  });

  test('useLangkahSayaV2: kemajuan yang sedang dimuat dianggap memuat dan kemajuan yang gagal dianggap galat', () => {
    const s = baca('hooks/useLangkahSayaV2.ts');
    assert.match(s, /kemajuanQuery\.isPending/);
    assert.match(s, /kemajuanQuery\.isError/);
    assert.match(s, /muatUlang/);
  });

  test('useLangkahSayaV2: Coba lagi kelas 12 juga memuat ulang checklist (hasilKelas12.muatUlang), tidak hanya pribadi dan kemajuan', () => {
    const s = baca('hooks/useLangkahSayaV2.ts');
    const awalMuatUlang = s.indexOf('const muatUlang = useCallback');
    const akhirMuatUlang = s.indexOf('}, [pribadiQuery, kemajuanQuery, hasilKelas12', awalMuatUlang);
    assert.ok(awalMuatUlang > 0 && akhirMuatUlang > awalMuatUlang, 'muatUlang dan deps harus ada');
    const badan = s.slice(awalMuatUlang, akhirMuatUlang);
    assert.match(badan, /if \(mode === 'kelas12'\) hasilKelas12\.muatUlang\(\);/);
  });

  test('usePosisi menghitung galat dari Daftar Periksa dan kemajuan serta mengekspor muatUlang', () => {
    const s = baca('hooks/usePosisi.ts');
    assert.match(s, /const galat = hasil\.isError \|\| kemajuanQuery\.isError;/);
    assert.match(s, /return \{ isPending, galat, muatUlang: hasil\.muatUlang, posisi, ujian \};/);
  });
});

describe('REV05C-01/02: layar terdampak menampilkan galat dan Coba lagi, bukan status palsu', () => {
  test('CekPosisiScreen: galat menampilkan kartu galat dengan Coba lagi, bukan tahap', () => {
    const s = baca('components/screens/CekPosisiScreen.tsx');
    assert.match(s, /if \(galat\) \{/);
    assert.match(s, /<Tombol label="Coba lagi" besar penuh onPress=\{muatUlang\} \/>/);
    assert.ok(s.indexOf('if (galat)') < s.indexOf('posisi.tahap'), 'cek galat harus sebelum tahap dipakai');
  });

  test('DaftarPeriksaScreen: galat Checklist punya Coba lagi yang me-refetch', () => {
    const s = baca('components/screens/DaftarPeriksaScreen.tsx');
    assert.match(s, /if \(hasil\.isError\) \{/);
    assert.match(s, /<Tombol label="Coba lagi" varian="sekunder" kecil onPress=\{hasil\.muatUlang\} \/>/);
    assert.match(s, /\bTombol\b[^;]*from '\.\.\/ui'|Tombol, gaya \} from '\.\.\/ui'/);
  });

  test('TampilanAkunV2 (rute /akun v2): galat kemajuan kelas 12 punya Coba lagi yang memuat ulang sumber, tanpa angka palsu', () => {
    const s = baca('components/screens/v2/TampilanAkunV2.tsx');
    assert.match(s, /if \(hasil\.isError \|\| !hasil\.data\) \{/);
    assert.match(s, /<Tombol varian="sekunder" label="Coba lagi" onPress=\{hasil\.muatUlang\} \/>/);
  });

  test('AkunScreen: galat kemajuan kelas 12 punya Coba lagi', () => {
    const s = baca('components/screens/AkunScreen.tsx');
    assert.match(s, /Kemajuan belum bisa dimuat\. Coba lagi sebentar lagi\./);
    assert.match(s, /<Tombol label="Coba lagi" varian="garis" kecil onPress=\{hasil\.muatUlang\} \/>/);
  });

  test('LinimasaScreen: galat kemajuan tidak memunculkan Mulai dari Sini atau hitungan 0 langkah', () => {
    const s = baca('components/screens/LinimasaScreen.tsx');
    assert.match(s, /tampilMulaiDariSini: !memuatData && !kemajuanQuery\.isError && !punyaKemajuan,/);
    assert.match(s, /kemajuanQuery\.isError \? \(/);
    assert.match(s, /onPress=\{\(\) => void kemajuanQuery\.refetch\(\)\}/);
  });

  test('useArahSaya: butirUmum yang galat tetap null (tidak mengakses kategori), dan galat tetap tampil', () => {
    const s = baca('hooks/useArahSaya.ts');
    assert.match(s, /butirUmum: butirUmum\.isError \? null : butirUmum\.data\?\.kategori\.flatMap/);
    assert.match(s, /\(kelas12 && butirUmum\.isError/);
  });

  test('tidak ada fallback data kosong pada pengambil checklist dan kemajuan di lib/hooks', () => {
    for (const f of ['hooks/ambilResponsSah.ts', 'hooks/useButirDaftarPeriksa.ts', 'hooks/useKemajuan.ts']) {
      assert.doesNotMatch(baca(f), /catch\s*\(/, `${f} tidak boleh menelan galat`);
    }
  });
});
