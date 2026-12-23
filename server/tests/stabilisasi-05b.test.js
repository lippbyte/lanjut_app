// Task 05B: penutupan lima temuan review independen 05A (REV05-01 sampai REV05-04).
// REV05-01 validasi respons lintas hook, REV05-02 ketersediaan jalur, REV05-03 pil filter panjang,
// REV05-04 heading /discover-refleksi. Perilaku hook diuji dengan memuat `hooks/ambilResponsSah.ts`
// bersama `ApiError` tiruan; kelakuan layar diperiksa statis dan dibuktikan di browser (lihat 05B).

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
const jelajah = muatModulApp('lib/jelajahV2');
const jalurSaya = muatModulApp('lib/jalurSayaV2');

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

const JALUR = (id, nama, status_teks = 'disetujui') => ({ id, nama, deskripsi_singkat: '', status_teks, urutan: 1 });
const PILIHAN = { id: 'p1', jalur_minat_id: 'bekerja', jalur_belum_tersedia: false, status: 'aktif' };
const TUJUAN = { id: 't1', judul: 'Kerja di dapur', status: 'aktif', jalur_minat_id: null };
const PERISTIWA = { jenis: 'jalur_dipilih', pada: '2026-12-01T00:00:00.000Z', jalur_minat_id: 'bekerja' };
const PRODI = { id: 'administrasi-bisnis', nama: 'Administrasi Bisnis', rumpun: 'Sosial' };

// ---------------------------------------------------------------------------------------------
describe('REV05-01: pemeriksa bentuk respons bersama', () => {
  const KASUS = [
    ['daftarJalurSah', [JALUR('bekerja', 'Bekerja')], { id: 1, nama: 'x' }, { nama: 'x' }],
    ['daftarPilihanJalurSah', [PILIHAN], { ...PILIHAN, status: 5 }, { id: 'p1' }],
    ['perjalananSah', [PERISTIWA], { ...PERISTIWA, pada: 20261201 }, { jenis: 'jalur_dipilih' }],
    ['daftarProdiSah', [PRODI], { ...PRODI, nama: 7 }, { id: 'x', nama: 'y' }],
    ['riwayatTujuanSah', [TUJUAN], { ...TUJUAN, judul: null }, { id: 't1' }],
  ];

  for (const [nama, valid, tipeSalah, fieldHilang] of KASUS) {
    test(`${nama}: valid dan kosong lolos; null, objek, teks, elemen null, tipe salah dan field hilang ditolak`, () => {
      const f = sah[nama];
      assert.equal(f(valid), true, 'payload valid');
      assert.equal(f([]), true, 'daftar kosong yang sah bukan galat');
      for (const rusak of [null, undefined, {}, 'teks', 42, [null], [undefined], ['teks'], [[]], [tipeSalah], [fieldHilang], [valid[0], null]]) {
        assert.equal(f(rusak), false, `${nama} harus menolak ${JSON.stringify(rusak)}`);
      }
    });
  }

  test('daftarTujuanSah: { tujuan: [] } sah; null, tanpa array, elemen null, tipe salah dan prodi_impian bukan objek ditolak', () => {
    assert.equal(sah.daftarTujuanSah({ tujuan: [TUJUAN], prodi_impian: null }), true);
    assert.equal(sah.daftarTujuanSah({ tujuan: [TUJUAN] }), true);
    assert.equal(sah.daftarTujuanSah({ tujuan: [], prodi_impian: { prodi_id: 'x', nama: null, sumber: 'data_akun' } }), true);
    for (const rusak of [
      null, undefined, {}, [], 'teks', { tujuan: null }, { tujuan: {} }, { tujuan: [null] },
      { tujuan: [{ ...TUJUAN, status: undefined }] }, { tujuan: [{ ...TUJUAN, judul: 3 }] },
      { tujuan: [TUJUAN], prodi_impian: 'x' }, { tujuan: [TUJUAN], prodi_impian: [] },
    ]) {
      assert.equal(sah.daftarTujuanSah(rusak), false, JSON.stringify(rusak));
    }
  });

  test('pemeriksaJalurTujuan memetakan semua subkunci cache jalur_tujuan yang berbagi data', () => {
    assert.equal(sah.pemeriksaJalurTujuan('jalur'), sah.daftarJalurSah);
    assert.equal(sah.pemeriksaJalurTujuan('pilihan'), sah.daftarPilihanJalurSah);
    assert.equal(sah.pemeriksaJalurTujuan('tujuan'), sah.daftarTujuanSah);
    assert.equal(sah.pemeriksaJalurTujuan('perjalanan'), sah.perjalananSah);
    assert.equal(sah.pemeriksaJalurTujuan('riwayat:abc'), sah.riwayatTujuanSah);
    assert.equal(sah.pemeriksaJalurTujuan('tidak-dikenal'), null);
  });
});

// ---------------------------------------------------------------------------------------------
describe('REV05-01: pengambil menolak payload cacat dan tidak mengubahnya menjadi data kosong', () => {
  test('payload valid dikembalikan apa adanya, termasuk daftar kosong yang sah', async () => {
    const a = muatPengambil([PRODI]);
    assert.deepEqual(await a.ambilResponsSah('/konten/prodi', undefined, sah.daftarProdiSah, 'pesan'), [PRODI]);
    const b = muatPengambil([]);
    assert.deepEqual(await b.ambilResponsSah('/konten/prodi', undefined, sah.daftarProdiSah, 'pesan'), []);
    const c = muatPengambil({ tujuan: [], prodi_impian: null });
    assert.deepEqual(await c.ambilJalurTujuanSah('tujuan', '/tujuan', 'tok', 'pesan'), { tujuan: [], prodi_impian: null });
  });

  const CACAT = {
    '/tujuan': ['tujuan', [{ tujuan: [null] }, {}, null, { tujuan: [{ id: 't' }] }, 'x']],
    '/tujuan/perjalanan': ['perjalanan', [{}, null, [null], [{ jenis: 'a' }], [{ jenis: 'a', pada: 5 }]]],
    '/jalur-minat': ['jalur', [{}, null, [null], [{ id: 'a' }]]],
    '/jalur-minat/saya': ['pilihan', [{}, null, [null], [{ id: 'a' }]]],
    '/tujuan/x/riwayat': ['riwayat:x', [{}, null, [null]]],
  };
  for (const [rute, [subkunci, daftar]] of Object.entries(CACAT)) {
    test(`${rute}: tiap payload cacat dilempar sebagai ApiError 502 RESPONS_TIDAK_SAH`, async () => {
      for (const rusak of daftar) {
        const a = muatPengambil(rusak);
        await assert.rejects(
          () => a.ambilJalurTujuanSah(subkunci, rute, 'tok', 'Data belum bisa dibaca.'),
          (e) => e instanceof a.ApiError && e.status === 502 && e.kode === 'RESPONS_TIDAK_SAH' && e.message === 'Data belum bisa dibaca.',
          JSON.stringify(rusak)
        );
      }
    });
  }

  test('/konten/prodi non-array ditolak (bukan diam-diam dianggap kosong)', async () => {
    for (const rusak of [{}, null, 'x', [null], [{ id: 'a' }]]) {
      const a = muatPengambil(rusak);
      await assert.rejects(() => a.ambilResponsSah('/konten/prodi', undefined, sah.daftarProdiSah, 'p'), { kode: 'RESPONS_TIDAK_SAH' });
    }
  });

  test('kegagalan jaringan dan galat server diteruskan apa adanya, berbeda dari respons tidak sah', async () => {
    const jaringan = Object.assign(new Error('Network request failed'), { status: 0, kode: 'JARINGAN' });
    const a = muatPengambil(jaringan);
    await assert.rejects(() => a.ambilJalurTujuanSah('tujuan', '/tujuan', 'tok', 'p'), (e) => e === jaringan && e.kode === 'JARINGAN');
  });

  test('retry: percobaan pertama cacat ditolak, percobaan kedua valid dipulihkan, token dikirim', async () => {
    const a = muatPengambil((n) => (n === 1 ? {} : { tujuan: [TUJUAN], prodi_impian: null }));
    await assert.rejects(() => a.ambilJalurTujuanSah('tujuan', '/tujuan', 'tok', 'p'), { kode: 'RESPONS_TIDAK_SAH' });
    const pulih = await a.ambilJalurTujuanSah('tujuan', '/tujuan', 'tok', 'p');
    assert.deepEqual(pulih.tujuan, [TUJUAN]);
    assert.equal(a.panggilan.length, 2);
    assert.equal(a.panggilan[1].opsi.token, 'tok');
  });

  test('subkunci tak dikenal tidak diperiksa tetapi tetap lewat apiFetch', async () => {
    const a = muatPengambil({ bebas: true });
    assert.deepEqual(await a.ambilJalurTujuanSah('lain', '/lain', 'tok', 'p'), { bebas: true });
  });
});

// ---------------------------------------------------------------------------------------------
describe('REV05-01: semua hook memakai pemeriksa yang sama (kunci cache jalur_tujuan dipakai bersama)', () => {
  const HOOK_JALUR = ['hooks/useArahSaya.ts', 'hooks/useJejakWaktuV2.ts', 'hooks/useLangkahSayaV2.ts', 'hooks/useJalurSayaV2.ts'];

  for (const rel of HOOK_JALUR) {
    test(`${rel}: GET jalur, pilihan, tujuan tidak lagi memakai apiFetch tanpa pemeriksaan`, () => {
      const kode = baca(rel);
      assert.match(kode, /from '\.\/ambilResponsSah'/);
      assert.doesNotMatch(kode, /apiFetch<(JalurMinat\[\]|PilihanJalur\[\]|DaftarTujuan|PeristiwaPerjalanan\[\])>\('\/(jalur-minat|tujuan)/, rel);
    });
  }

  test('useArahSaya, useJejakWaktuV2, useLangkahSayaV2 memanggil pemeriksa untuk subkunci yang mereka baca', () => {
    for (const [rel, subkunci] of [
      ['hooks/useArahSaya.ts', ['jalur', 'pilihan', 'tujuan']],
      ['hooks/useLangkahSayaV2.ts', ['jalur', 'pilihan', 'tujuan']],
      ['hooks/useJejakWaktuV2.ts', ['jalur', 'pilihan', 'tujuan', 'perjalanan']],
    ]) {
      const kode = baca(rel);
      for (const k of subkunci) assert.match(kode, new RegExp(`ambilJalurTujuanSah<[^>]+>\\('${k}'`), `${rel}: ${k}`);
    }
  });

  test('useJalurSayaV2 meneruskan semua subkunci (termasuk perjalanan dan riwayat) ke pemeriksa tunggal', () => {
    const kode = baca('hooks/useJalurSayaV2.ts');
    assert.match(kode, /ambilJalurTujuanSah<T>\(subkunci, ruteApi, token!, PESAN_RESPONS_TIDAK_SAH_TUJUAN\)/);
    assert.doesNotMatch(kode, /daftarRusak|tujuanRusak/, 'pemeriksaan inline 04D diganti pemeriksa bersama');
  });

  test('useProdi menolak respons bukan daftar prodi dan bisa dicoba ulang oleh pemakainya', () => {
    const kode = baca('hooks/useProdi.ts');
    assert.match(kode, /ambilResponsSah<Prodi\[\]>\('\/konten\/prodi', undefined, daftarProdiSah/);
    assert.doesNotMatch(kode, /apiFetch/);
  });

  test('endpoint, payload kirim, dan saklar tidak diubah: pemeriksa tidak membuka saklar baru', () => {
    const kode = baca('hooks/useJalurSayaV2.ts');
    assert.match(kode, /const FITUR_AKTIF = jalurTujuanAktif\(EXTRA\) && navigasiV2Aktif\(EXTRA\);/);
    assert.match(kode, /enabled: FITUR_AKTIF && !!token && aktif,/);
    assert.match(baca('hooks/useArahSaya.ts'), /enabled: aktif && JALUR_TUJUAN_AKTIF,/);
  });

  test('Langkah Saya: galat GET /butir-pribadi menampilkan galat + Coba lagi yang me-refetch butir pribadi', () => {
    const hook = baca('hooks/useLangkahSayaV2.ts');
    assert.match(hook, /\(pribadiQuery\.isError && !bukanGalatJaringan\(pribadiQuery\.error\)\)/);
    assert.match(hook, /void pribadiQuery\.refetch\(\);/);
    const butir = baca('hooks/useButirPribadi.ts');
    assert.match(butir, /throw new ApiError\(502, [^)]*'RESPONS_TIDAK_SAH'\)/);
    const layar = baca('components/screens/v2/LangkahSayaV2.tsx');
    assert.match(layar, /data\.galatJaringan \? \(\s*<KeadaanGalat[\s\S]*?onCobaLagi=\{data\.muatUlang\}/);
  });

  test('Langkah Saya: galat prodi tidak membuang data valid dan punya Coba lagi sendiri', () => {
    const hook = baca('hooks/useLangkahSayaV2.ts');
    assert.match(hook, /daftarProdi: prodiQuery\.data \?\? \[\],/);
    assert.match(hook, /galatProdi: prodiQuery\.isError,/);
    assert.match(baca('components/screens/v2/LangkahSayaV2.tsx'), /onCobaLagi=\{risetProdi\.muatUlangProdi\}/);
  });
});

// ---------------------------------------------------------------------------------------------
describe('REV05-02: ketersediaan dan nama jalur resmi di Jelajah dan Profil Eksplorasi', () => {
  const RESMI = [JALUR('melanjutkan', 'Melanjutkan'), JALUR('bekerja', 'Bekerja'), JALUR('wirausaha', 'Wirausaha')];
  const kartu = (id, jalurId) => ({ id, jenis: 'bidang', judul: `Kartu ${id}`, ringkasan: 'Ringkasan.', url_sumber: null, diperiksa_pada: null, jalur_minat_id: jalurId });

  test('melanjutkan, bekerja, wirausaha tampil dengan nama resmi dan dapat dipilih', () => {
    const chip = jelajah.jalurPenyaringKartu(
      [kartu('a', 'melanjutkan'), kartu('b', 'bekerja'), kartu('c', 'wirausaha')],
      RESMI
    );
    assert.deepEqual(chip.map((c) => c.label), ['Melanjutkan', 'Bekerja', 'Wirausaha']);
    assert.deepEqual(chip.map((c) => c.tersedia), [true, true, true]);
  });

  test('jalur draf, id tak dikenal, atau tanpa daftar resmi tetap netral dan tidak dapat dipilih', () => {
    const k = [kartu('a', 'bekerja'), kartu('b', 'rahasia')];
    const draf = jelajah.jalurPenyaringKartu(k, [JALUR('bekerja', 'Bekerja Draf Rahasia', 'draf'), JALUR('rahasia', 'Rahasia', 'draf')]);
    for (const c of draf) {
      assert.equal(c.label, 'Belum bisa dipilih');
      assert.equal(c.tersedia, false);
      assert.doesNotMatch(c.label, /bekerja|rahasia/i);
    }
    for (const tanpaDaftar of [undefined, null]) {
      const c = jelajah.jalurPenyaringKartu([kartu('a', 'bekerja')], tanpaDaftar);
      assert.deepEqual(c, [{ id: 'bekerja', label: 'Belum bisa dipilih', tersedia: false }]);
    }
    const tidakDikenal = jelajah.jalurPenyaringKartu([kartu('a', 'tidak-ada')], RESMI);
    assert.equal(tidakDikenal[0].tersedia, false);
    assert.equal(tidakDikenal[0].label, 'Belum bisa dipilih');
  });

  test('daftar resmi yang sudah dimuat tetapi kosong berarti tidak ada jalur tersedia', () => {
    const c = jelajah.jalurPenyaringKartu([kartu('a', 'bekerja')], []);
    assert.equal(c[0].tersedia, false);
    assert.equal(jelajah.labelJalurProfilV2({ id: 'bekerja', nama: 'Bekerja' }, []), 'Belum bisa dipilih');
  });

  test('profil: nama yang sama dengan id selain huruf besar-kecil ("Bekerja" untuk bekerja) adalah nama sah', () => {
    for (const [id, nama] of [['melanjutkan', 'Melanjutkan'], ['bekerja', 'Bekerja'], ['wirausaha', 'Wirausaha']]) {
      assert.equal(jelajah.labelJalurProfilV2({ id, nama }), nama, 'tanpa daftar resmi, nama dari server dipakai');
      assert.equal(jelajah.labelJalurProfilV2({ id, nama }, RESMI), nama, 'dengan daftar resmi');
    }
    assert.deepEqual(
      jelajah.daftarLabelJalurProfilV2([{ id: 'melanjutkan', nama: 'Melanjutkan' }, { id: 'bekerja', nama: 'Bekerja' }], RESMI),
      ['Melanjutkan', 'Bekerja']
    );
  });

  test('profil: daftar resmi menang atas nama dari server (jalur draf dan id mentah tidak bocor)', () => {
    const drafSemua = [JALUR('bekerja', 'Bekerja', 'draf')];
    assert.equal(jelajah.labelJalurProfilV2({ id: 'bekerja', nama: 'Bekerja' }, drafSemua), 'Belum bisa dipilih');
    assert.equal(jelajah.labelJalurProfilV2({ id: 'bekerja', nama: 'Nama Palsu' }, RESMI), 'Bekerja');
    assert.equal(jelajah.labelJalurProfilV2('bekerja', RESMI), 'Bekerja');
    // Id mentah yang bocor (nama persis sama dengan id, atau kosong) tetap disamarkan.
    for (const bocor of [{ id: 'bekerja', nama: 'bekerja' }, { id: 'bekerja', nama: ' bekerja ' }, { id: 'bekerja', nama: '' }]) {
      assert.equal(jelajah.labelJalurProfilV2(bocor), 'Belum bisa dipilih', JSON.stringify(bocor));
    }
  });

  test('tidak ada label fallback palsu: label netral hanya muncul bila jalur memang tidak tersedia', () => {
    assert.equal(jalurSaya.LABEL_JALUR_NETRAL, 'Belum bisa dipilih');
    const semua = jelajah.jalurPenyaringKartu([kartu('a', 'melanjutkan'), kartu('b', 'bekerja'), kartu('c', 'wirausaha')], RESMI);
    assert.equal(semua.filter((c) => c.label === jalurSaya.LABEL_JALUR_NETRAL).length, 0);
  });

  test('layar meneruskan daftar resmi lewat hook jalur yang tetap tunduk pada saklar, tanpa bypass', () => {
    const jelajahV2 = baca('components/screens/v2/JelajahV2.tsx');
    assert.match(jelajahV2, /const jalurResmi = useDaftarJalurV2\(\);/);
    assert.match(jelajahV2, /const daftarJalurResmi = jalurResmi\.isSuccess \? jalurResmi\.data : undefined;/);
    assert.match(jelajahV2, /jalurPenyaringKartu\(daftarKartuSah, daftarJalurResmi\)/);
    assert.match(jelajahV2, /nonaktif=\{!c\.tersedia && !aktif\}/);
    assert.match(jelajahV2, /if \(!c\.tersedia && !aktif\) return;/);
    assert.match(baca('components/screens/v2/ProfilEksplorasiV2.tsx'), /useDaftarJalurV2\(\);/);
    // Saklar tidak disentuh: useDaftarJalurV2 tetap hanya aktif bila saklar jalur dan navigasi v2 menyala.
    assert.match(baca('hooks/useJalurSayaV2.ts'), /enabled: FITUR_AKTIF && !!token && aktif,/);
  });
});

// ---------------------------------------------------------------------------------------------
describe('REV05-03: pil filter tujuan panjang tidak melewati lebar layar', () => {
  const layar = baca('components/screens/v2/LangkahSayaV2.tsx');
  const pil = layar.slice(layar.indexOf('function PilFilterKonteksV2'), layar.indexOf('function KelompokLangkahV2'));

  test('pil dibatasi lebar kontainer, teks menyusut, dua baris lalu elipsis (tanpa tinggi tetap)', () => {
    assert.match(layar, /\n  pil: \{[^}]*maxWidth: '100%',[^}]*\},/);
    assert.match(layar, /\n  teksPil: \{\s*flexShrink: 1,\s*\},/);
    assert.match(pil, /baris=\{2\}/);
    assert.match(pil, /gaya=\{aktif \? \[s\.teksPil, s\.teksTebal\] : s\.teksPil\}/);
    const gayaPil = layar.slice(layar.indexOf('\n  pil: {'), layar.indexOf('\n  teksPil:'));
    assert.doesNotMatch(gayaPil, /\b(height|maxHeight|numberOfLines)\b/, 'tidak ada tinggi tetap agar font 130% aman');
    assert.match(layar, /\n  daftarPil: \{\s*flexDirection: 'row',\s*flexWrap: 'wrap',/);
  });

  test('nama lengkap tetap tersedia untuk teknologi bantu dan pil tetap dapat dipilih', () => {
    assert.match(pil, /label=\{label\}/, 'label penuh menjadi accessibilityLabel Sentuh');
    assert.match(baca('components/v2/Sentuh.tsx'), /accessibilityLabel=\{label\}/);
    assert.match(pil, /onPress=\{onPilih\}/);
    assert.doesNotMatch(pil, /nonaktif/);
  });

  test('desain dan token tidak berubah: warna dan padding pil sama', () => {
    // Warna diam tidak berubah. UX Refinement 02: penukar latar saat ditekan/di-hover (`ditekan || hover ? permukaanLembut`)
    // dihapus dari gaya pil sengaja, karena umpan tekan kini dipegang `Sentuh tekan="tombol"` (lapisan sebentuk + susut
    // terbatas) dan penukar latar di kontrol bersudut itulah yang tampak sebagai persegi saat ditekan. Tes menjaga keduanya.
    assert.match(pil, /backgroundColor: aktif \? warna\.brand : warna\.permukaan/);
    assert.doesNotMatch(pil, /ditekan \|\| hover/, 'umpan tekan pil dipegang Sentuh, bukan penukar latar di gaya');
    assert.match(pil, /tekan="tombol"/);
    assert.match(layar, /\n  pil: \{\s*flexDirection: 'row',\s*alignItems: 'center',\s*justifyContent: 'center',\s*gap: ruang\.r1,\s*paddingHorizontal: ruang\.r2,\s*paddingVertical: ruang\.r1,\s*borderRadius: radius\.pil,/);
  });
});

// ---------------------------------------------------------------------------------------------
describe('REV05-04: /discover-refleksi punya satu heading utama semantik', () => {
  const layar = baca('components/screens/v2/JelajahV2.tsx');
  const form = layar.slice(layar.indexOf('function FormRefleksiV2'));

  test('judul kartu menjadi satu-satunya h1 (Teks varian h1 = <h1> di web, accessibilityRole header di native)', () => {
    assert.equal((form.match(/varian="h1"/g) ?? []).length, 1);
    assert.match(form, /<Teks varian="h1" gaya=\{hurufV1 \? tipografiPoppins\.judulKecil : tipografi\.judulKecil\}>\s*\{kartu\.judul\}/);
    const teks = baca('components/v2/Teks.tsx');
    assert.match(teks, /<H1\s+nativeID=\{nativeID\}\s+accessibilityRole="header"\s+aria-level=\{web \? 1 : undefined\}/);
  });

  test('tidak ada heading visual tambahan: teks "Tulis Refleksi" tetap hanya di app bar', () => {
    assert.doesNotMatch(form.replace(/\{\/\*[\s\S]*?\*\/\}|\/\/.*$/gm, ''), /Tulis [Rr]efleksi/);
    assert.match(baca('lib/navigasiV2.ts'), /'\/discover-refleksi': 'Tulis Refleksi'/);
  });
});
