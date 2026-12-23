// Task 05D.2: penutupan tiga temuan perilaku produk dari review 05D.1.
// REAL05-01 konteks jalur dari Jelajah ke form tujuan, REAL05-02 penyelesaian langkah di Jejak Waktu
// (kontrak GET /tujuan/perjalanan), REAL05-03 tanggal aktivitas menurut zona waktu perangkat.
// Tes ini TIDAK memakai database: modul app dimuat lewat muat-ts-app, layanan server diuji dengan
// repositori tiruan. Bukti database nyata ada di perjalanan-langkah-05d2.test.js dan dokumen 05D2.

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { muatModulApp } = require('./muat-ts-app');

const AKAR_APP = path.join(__dirname, '..', '..');
const SRC = path.join(__dirname, '..', 'src');
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');

const linimasa = muatModulApp('lib/linimasa');
const jalurSaya = muatModulApp('lib/jalurSayaV2');
const jalurTujuan = muatModulApp('lib/jalurTujuan');
const sah = muatModulApp('lib/responsSah');

const JALUR = [
  { id: 'melanjutkan', nama: 'Melanjutkan Pendidikan', deskripsi_singkat: 'x', status_teks: 'disetujui', urutan: 1 },
  { id: 'bekerja', nama: 'Bekerja', deskripsi_singkat: 'x', status_teks: 'disetujui', urutan: 2 },
  { id: 'wirausaha', nama: 'Wirausaha', deskripsi_singkat: 'x', status_teks: 'disetujui', urutan: 3 },
];

// ---------------------------------------------------------------------------------------
describe('REAL05-01 — konteks jalur terbawa dari Jelajah ke form tujuan', () => {
  test('BidangV2 meneruskan jalurAwal dari jalur resmi yang tersedia ke FormTujuanV2', () => {
    const bidang = baca('components', 'screens', 'v2', 'BidangV2.tsx');
    const blok = bidang.slice(bidang.indexOf('<FormTujuanV2'), bidang.indexOf('/>', bidang.indexOf('<FormTujuanV2')));
    assert.match(blok, /jalurAwal=\{namaJalur\?\.id \?\? null\}/);
    assert.match(bidang, /const namaJalur = daftarJalur\.find\(\(j\) => j\.id === jalur\.id\)/, 'sumbernya daftar jalur yang sudah disaring ke disetujui');
    assert.match(bidang, /daftarJalur=\{jalurDisetujuiSaja\(jalur\.data\)\}/);
  });

  test('FormTujuanV2 memakai jalurAwalSah dan tetap menyediakan "Belum terkait jalur"', () => {
    const form = baca('components', 'screens', 'v2', 'JalurSayaV2.tsx');
    assert.match(form, /awal \? nilaiJalurAwalFormV2\(awal, daftarJalur\) : jalurAwalSah\(jalurAwal, daftarJalur\)/);
    assert.match(form, /label=\{T\.tanpaJalur\}[\s\S]{0,80}aktif=\{jalurId === null\}/, 'pilihan kosong tetap ada');
    assert.match(form, /setJalurId\(j\.id\)/, 'pengguna bisa mengganti ke jalur lain');
  });

  test('jalurAwalSah: id resmi diterima; kosong, tidak dikenal, atau draf menjadi null', () => {
    for (const id of ['melanjutkan', 'bekerja', 'wirausaha']) assert.equal(jalurSaya.jalurAwalSah(id, JALUR), id);
    assert.equal(jalurSaya.jalurAwalSah(null, JALUR), null);
    assert.equal(jalurSaya.jalurAwalSah(undefined, JALUR), null);
    assert.equal(jalurSaya.jalurAwalSah('', JALUR), null);
    assert.equal(jalurSaya.jalurAwalSah('jalur-ngawur', JALUR), null);
    // Jalur draf sudah dibuang oleh jalurDisetujuiSaja, jadi tidak ada di daftar yang diberikan ke form.
    const hanyaSetujui = jalurSaya.jalurDisetujuiSaja([...JALUR, { ...JALUR[1], id: 'magang', status_teks: 'draf' }]);
    assert.equal(jalurSaya.jalurAwalSah('magang', hanyaSetujui), null);
    assert.equal(jalurSaya.jalurAwalSah('bekerja', []), null, 'daftar kosong tidak memaksakan jalur');
  });

  test('Payload mengikuti pilihan akhir: terisi otomatis, diganti, atau dikosongkan', () => {
    const isi = (jalur) => ({ judul: 'Bekerja di dapur', uraian: '', target: '', jalur, prioritas: false });
    const dariJelajah = jalurSaya.jalurAwalSah('bekerja', JALUR);
    assert.equal(jalurSaya.badanTujuanV2(isi(dariJelajah)).jalur_minat_id, 'bekerja');
    assert.equal(jalurSaya.badanTujuanV2(isi('wirausaha')).jalur_minat_id, 'wirausaha', 'diganti pengguna');
    const kosong = jalurSaya.badanTujuanV2(isi(null));
    assert.ok(kosong.jalur_minat_id === null || kosong.jalur_minat_id === undefined, 'dikosongkan pengguna = tujuan mandiri');
    assert.equal(jalurSaya.periksaIsianTujuan(isi(null)).judul, undefined, 'tujuan tanpa jalur tetap sah');
  });
});

// ---------------------------------------------------------------------------------------
describe('REAL05-02 — penyelesaian langkah di Jejak Waktu', () => {
  test('teksPeristiwa: langkah_selesai memuat nama langkah dan konteks tujuan; semua peristiwa lama tak berubah', () => {
    const nama = (id) => ({ bekerja: 'Bekerja' })[id] ?? '';
    const t = (p) => jalurTujuan.teksPeristiwa({ pada: '2026-12-18T00:00:00.000Z', jalur_minat_id: null, ...p }, nama);
    assert.equal(
      t({ jenis: 'langkah_selesai', judul: 'Latih satu resep', tujuan_judul: 'Bekerja di dapur' }),
      'Menyelesaikan langkah "Latih satu resep" untuk tujuan "Bekerja di dapur"'
    );
    assert.equal(t({ jenis: 'langkah_selesai', judul: 'Latih satu resep' }), 'Menyelesaikan langkah "Latih satu resep"');
    assert.equal(t({ jenis: 'langkah_selesai' }), 'Menyelesaikan langkah', 'tanpa nama tetap kalimat netral, bukan kosong');
    // peristiwa lama
    assert.equal(t({ jenis: 'jalur_dipilih', jalur_minat_id: 'bekerja' }), 'Memilih jalur Bekerja');
    assert.equal(t({ jenis: 'tujuan_dibuat', judul: 'A' }), 'Menulis tujuan "A"');
    assert.equal(t({ jenis: 'tujuan_diperbarui', judul: 'A' }), 'Memperbarui tujuan menjadi "A"');
    assert.equal(t({ jenis: 'tujuan_tercapai', judul: 'A' }), 'Mencapai tujuan "A"');
    assert.equal(t({ jenis: 'jenis_baru_tak_dikenal' }), '', 'jenis tak dikenal tetap kosong (disaring layar)');
  });

  test('teksPeristiwaAmanV2 tidak membocorkan id jalur mentah pada langkah_selesai', () => {
    const teks = jalurSaya.teksPeristiwaAmanV2(
      { jenis: 'langkah_selesai', pada: '2026-12-18T00:00:00.000Z', jalur_minat_id: 'bekerja', judul: 'Langkah', tujuan_judul: 'Tujuan' },
      []
    );
    assert.ok(!teks.includes('bekerja'), teks);
  });

  test('perjalananSah: bentuk lama, bentuk baru, dan payload cacat', () => {
    const lama = [{ jenis: 'tujuan_dibuat', pada: '2026-12-18T00:32:56.000Z', jalur_minat_id: null, judul: 'Bekerja di dapur', tujuan_id: 't1' }];
    const baru = [
      ...lama,
      { jenis: 'langkah_selesai', pada: '2026-12-18T00:33:02.000Z', jalur_minat_id: null, jalur_belum_tersedia: false, butir_id: 'b1', tujuan_id: 't1', tujuan_judul: 'Bekerja di dapur', judul: 'Langkah 1' },
      { jenis: 'langkah_selesai', pada: '2026-12-18T00:34:00.000Z', jalur_minat_id: null, jalur_belum_tersedia: false, butir_id: 'b2', judul: 'Langkah lepas' },
    ];
    assert.equal(sah.perjalananSah([]), true, 'kosong sah');
    assert.equal(sah.perjalananSah(lama), true, 'kontrak lama tetap sah');
    assert.equal(sah.perjalananSah(baru), true);
    assert.equal(sah.perjalananSah([{ ...baru[1], tujuan_judul: 7 }]), false, 'tipe tujuan_judul salah ditolak');
    assert.equal(sah.perjalananSah([{ ...baru[1], pada: null }]), false);
    assert.equal(sah.perjalananSah({}), false);
    assert.equal(sah.perjalananSah([null]), false);
  });

  test('Mutasi langkah menyegarkan kunci perjalanan (centang, batal, tunda, ubah, hapus)', () => {
    const hook = baca('hooks', 'useButirPribadi.ts');
    assert.match(hook, /KUNCI_PERJALANAN = \['jalur_tujuan', 'perjalanan'\] as const/);
    const helper = hook.slice(hook.indexOf('const segarkanButirDanPerjalanan'), hook.indexOf('// LANJUT_034'));
    assert.match(helper, /invalidateQueries\(\{ queryKey: KUNCI_BUTIR_PRIBADI \}\)/);
    assert.match(helper, /invalidateQueries\(\{ queryKey: KUNCI_PERJALANAN \}\)/, 'helper benar-benar menyegarkan perjalanan');
    const pakai = hook.match(/segarkanButirDanPerjalanan\(queryClient\)/g) ?? [];
    assert.equal(pakai.length, 4, 'tandai, tunda, ubah, hapus');
    const tandai = hook.slice(hook.indexOf('export function useTandaiButirPribadi'), hook.indexOf('export function useUbahButirPribadi'));
    assert.match(tandai, /onSettled: \(\) => segarkanButirDanPerjalanan\(queryClient\)/);
    // Kunci sama dengan yang dipakai Jejak Waktu.
    assert.match(baca('hooks', 'useJejakWaktuV2.ts'), /queryKey: \['jalur_tujuan', 'perjalanan'\]/);
  });

  test('Jejak Waktu menampilkan tanggal instan menurut zona perangkat, bukan potongan UTC', () => {
    const hook = baca('hooks', 'useJejakWaktuV2.ts');
    assert.match(hook, /tanggal: formatTanggalInstan\(p\.pada\)/);
    assert.ok(!/p\.pada\.slice\(0, 10\)/.test(hook), 'tidak ada .slice(0, 10) pada timestamp');
  });
});

// ---------------------------------------------------------------------------------------
describe('REAL05-02 — layanan server perjalanan (repositori tiruan, tanpa DB)', () => {
  const tiruan = (rel, ekspor) => {
    const berkas = require.resolve(path.join(SRC, rel));
    require.cache[berkas] = { id: berkas, filename: berkas, loaded: true, exports: ekspor, children: [], paths: [] };
    return berkas;
  };

  function muatLayanan({ pilihan = [], tujuan = [], langkah = [], jalurTersedia = ['melanjutkan', 'bekerja', 'wirausaha'] }) {
    const kunci = [];
    kunci.push(tiruan('modul/tujuan/tujuan.repo.js', { daftarMilikSendiri: async () => tujuan }));
    kunci.push(tiruan('modul/jalur-minat/pengguna-jalur-minat.repo.js', { daftarMilikSendiri: async () => pilihan }));
    kunci.push(tiruan('modul/jalur-minat/jalur-minat.repo.js', { daftarDisetujui: async () => jalurTersedia.map((id) => ({ id })) }));
    kunci.push(tiruan('modul/butir-pribadi/butir-pribadi.repo.js', { selesaiMilikSendiri: async (penggunaId) => langkah.filter((b) => b.pengguna_id === penggunaId) }));
    kunci.push(tiruan('modul/butir-bukti/butir-bukti.repo.js', {}));
    kunci.push(tiruan('modul/pengguna/pengguna.repo.js', {}));
    kunci.push(tiruan('modul/konten/konten.repo.js', {}));
    kunci.push(tiruan('modul/persetujuan/persetujuan.layanan.js', {}));
    const layananBerkas = require.resolve(path.join(SRC, 'modul/tujuan/tujuan.layanan.js'));
    const jalurLayanan = require.resolve(path.join(SRC, 'modul/jalur-minat/jalur-minat.layanan.js'));
    delete require.cache[layananBerkas];
    delete require.cache[jalurLayanan];
    const modul = require(layananBerkas);
    return {
      modul,
      bersihkan: () => {
        for (const k of [...kunci, layananBerkas, jalurLayanan]) delete require.cache[k];
      },
    };
  }

  const tujuanA = { id: 't-a', judul: 'Bekerja di dapur', jalur_minat_id: 'bekerja', status: 'aktif', diubah_dari_id: null, dibuat_pada: new Date('2026-12-17T17:21:28.000Z'), diubah_pada: new Date('2026-12-17T17:21:28.000Z') };
  const langkah = (id, judul, selesai, ekstra = {}) => ({ id, pengguna_id: 'A', judul, jalur_minat_id: null, tujuan_id: 't-a', selesai_pada: new Date(selesai), ...ekstra });

  test('langkah selesai masuk perjalanan bersama peristiwa tujuan, terurut menurut waktu, dengan konteks tujuan', async () => {
    const { modul, bersihkan } = muatLayanan({
      tujuan: [tujuanA],
      langkah: [langkah('b2', 'Langkah dua', '2026-12-18T01:00:00.000Z'), langkah('b1', 'Langkah satu', '2026-12-17T17:30:00.000Z')],
    });
    try {
      const data = await modul.perjalanan('A');
      assert.deepEqual(data.map((e) => e.jenis), ['tujuan_dibuat', 'langkah_selesai', 'langkah_selesai']);
      assert.deepEqual(data.map((e) => e.pada), [...data.map((e) => e.pada)].sort());
      const [, satu, dua] = data;
      assert.equal(satu.judul, 'Langkah satu');
      assert.equal(satu.butir_id, 'b1');
      assert.equal(satu.tujuan_id, 't-a');
      assert.equal(satu.tujuan_judul, 'Bekerja di dapur');
      assert.equal(satu.pada, '2026-12-17T17:30:00.000Z', 'timestamp penyelesaian apa adanya (UTC ISO)');
      assert.equal(dua.pada, '2026-12-18T01:00:00.000Z');
      assert.equal(sah.perjalananSah(data), true, 'respons server lolos validator app');
      // Event lama tetap utuh.
      assert.equal(data[0].tujuan_id, 't-a');
      assert.equal(data[0].judul, 'Bekerja di dapur');
    } finally {
      bersihkan();
    }
  });

  test('tanpa langkah selesai: respons sama dengan kontrak lama (tidak ada jenis baru)', async () => {
    const { modul, bersihkan } = muatLayanan({ tujuan: [tujuanA], langkah: [] });
    try {
      const data = await modul.perjalanan('A');
      assert.deepEqual(data.map((e) => e.jenis), ['tujuan_dibuat']);
    } finally {
      bersihkan();
    }
  });

  test('langkah tanpa tujuan, atau tertaut ke tujuan yang bukan milik akun, tidak membawa konteks tujuan', async () => {
    const { modul, bersihkan } = muatLayanan({
      tujuan: [tujuanA],
      langkah: [langkah('b1', 'Lepas', '2026-12-18T01:00:00.000Z', { tujuan_id: null }), langkah('b2', 'Asing', '2026-12-18T02:00:00.000Z', { tujuan_id: 't-orang-lain' })],
    });
    try {
      const data = (await modul.perjalanan('A')).filter((e) => e.jenis === 'langkah_selesai');
      assert.equal(data.length, 2);
      for (const e of data) {
        assert.equal('tujuan_id' in e, false);
        assert.equal('tujuan_judul' in e, false);
      }
    } finally {
      bersihkan();
    }
  });

  test('akun lain tidak melihat langkah milik akun ini (filter pengguna di repositori)', async () => {
    const { modul, bersihkan } = muatLayanan({ tujuan: [], langkah: [langkah('b1', 'Rahasia A', '2026-12-18T01:00:00.000Z')] });
    try {
      const milikB = await modul.perjalanan('B');
      assert.deepEqual(milikB, []);
      assert.ok(!JSON.stringify(milikB).includes('Rahasia A'));
    } finally {
      bersihkan();
    }
  });

  test('jalur langkah yang kembali draf disamarkan seperti peristiwa lain', async () => {
    const { modul, bersihkan } = muatLayanan({
      jalurTersedia: ['melanjutkan'],
      langkah: [langkah('b1', 'Langkah', '2026-12-18T01:00:00.000Z', { jalur_minat_id: 'bekerja', tujuan_id: null })],
    });
    try {
      const [e] = await modul.perjalanan('A');
      assert.equal(e.jalur_minat_id, null);
      assert.equal(e.jalur_belum_tersedia, true);
    } finally {
      bersihkan();
    }
  });

  test('repositori: query selesai hanya milik sendiri, belum dihapus, sudah selesai, bukan mapel_tka', () => {
    const repo = fs.readFileSync(path.join(SRC, 'modul/butir-pribadi/butir-pribadi.repo.js'), 'utf8');
    const fn = repo.slice(repo.indexOf('async function selesaiMilikSendiri'), repo.indexOf('async function ambilMilikSendiri'));
    assert.match(fn, /WHERE pengguna_id = \?/);
    assert.match(fn, /dihapus_pada IS NULL/);
    assert.match(fn, /selesai_pada IS NOT NULL/);
    assert.match(fn, /jenis <> 'mapel_tka'/);
    assert.ok(!/\$\{/.test(fn), 'tanpa interpolasi SQL');
    assert.match(fn, /pool\.execute\(/);
  });

  test('tidak ada migrasi baru dan rute /tujuan/perjalanan tidak berubah', () => {
    const rute = fs.readFileSync(path.join(SRC, 'modul/tujuan/tujuan.rute.js'), 'utf8');
    assert.match(rute, /router\.get\('\/perjalanan', tangani\(async \(req, res\) => sukses\(res, await layanan\.perjalanan\(req\.pengguna\.id\)\)\)\)/);
    const migrasi = fs.readdirSync(path.join(SRC, 'db', 'migrasi')).filter((f) => f.endsWith('.sql')).sort();
    assert.equal(migrasi.length, 34);
    assert.equal(migrasi[migrasi.length - 1], '034_langkah_tujuan_inklusif.sql');
  });
});

// ---------------------------------------------------------------------------------------
describe('REAL05-03 — tanggal aktivitas menurut zona waktu', () => {
  const ZONA = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'UTC'];
  const kunci = (iso, zona) => linimasa.kunciTanggalInstan(iso, zona);

  test('batas tengah malam lokal: satu milidetik menentukan hari', () => {
    // 2026-12-17T17:00:00Z = 00:00 WIB 18 Des
    assert.equal(kunci('2026-12-17T16:59:59.999Z', 'Asia/Jakarta'), '2026-12-17');
    assert.equal(kunci('2026-12-17T17:00:00.000Z', 'Asia/Jakarta'), '2026-12-18');
    // WITA UTC+8: tengah malam = 16:00Z
    assert.equal(kunci('2026-12-17T15:59:59.999Z', 'Asia/Makassar'), '2026-12-17');
    assert.equal(kunci('2026-12-17T16:00:00.000Z', 'Asia/Makassar'), '2026-12-18');
    // WIT UTC+9: tengah malam = 15:00Z
    assert.equal(kunci('2026-12-17T14:59:59.999Z', 'Asia/Jayapura'), '2026-12-17');
    assert.equal(kunci('2026-12-17T15:00:00.000Z', 'Asia/Jayapura'), '2026-12-18');
    // UTC
    assert.equal(kunci('2026-12-17T23:59:59.999Z', 'UTC'), '2026-12-17');
    assert.equal(kunci('2026-12-18T00:00:00.000Z', 'UTC'), '2026-12-18');
  });

  test('data nyata 05D (17:21:28Z) menjadi 18 Desember di Jakarta, Makassar, Jayapura; 17 Desember di UTC', () => {
    const iso = '2026-12-17T17:21:28.000Z';
    assert.equal(linimasa.formatTanggalInstan(iso, 'Asia/Jakarta'), '18 Desember 2026');
    assert.equal(linimasa.formatTanggalInstan(iso, 'Asia/Makassar'), '18 Desember 2026');
    assert.equal(linimasa.formatTanggalInstan(iso, 'Asia/Jayapura'), '18 Desember 2026');
    assert.equal(linimasa.formatTanggalInstan(iso, 'UTC'), '17 Desember 2026');
    // data pagi 05D.1 tidak berubah
    for (const z of ZONA) assert.equal(linimasa.formatTanggalInstan('2026-12-18T00:32:56.000Z', z), '18 Desember 2026');
  });

  test('pergantian bulan dan tahun mengikuti zona', () => {
    assert.equal(linimasa.formatTanggalInstan('2026-01-31T17:00:00.000Z', 'Asia/Jakarta'), '1 Februari 2026');
    assert.equal(linimasa.formatTanggalInstan('2026-01-31T17:00:00.000Z', 'UTC'), '31 Januari 2026');
    assert.equal(linimasa.formatTanggalInstan('2026-12-31T17:00:00.000Z', 'Asia/Jakarta'), '1 Januari 2027');
    assert.equal(linimasa.formatTanggalInstan('2026-12-31T15:00:00.000Z', 'Asia/Jayapura'), '1 Januari 2027');
    assert.equal(linimasa.formatTanggalInstan('2026-12-31T15:00:00.000Z', 'Asia/Jakarta'), '31 Desember 2026');
    assert.equal(linimasa.formatTanggalInstan('2028-02-28T17:00:00.000Z', 'Asia/Jakarta'), '29 Februari 2028', 'tahun kabisat');
  });

  test('tanggal kalender murni tidak bergeser di zona mana pun', () => {
    for (const z of ZONA) {
      assert.equal(linimasa.formatTanggalInstan('2026-12-31', z), '31 Desember 2026', z);
      assert.equal(linimasa.formatTanggalInstan('2027-01-01', z), '1 Januari 2027', z);
      assert.equal(kunci('2026-03-01', z), '2026-03-01', z);
    }
    // formatTanggal (tanggal murni) tidak berubah perilakunya
    assert.equal(linimasa.formatTanggal('2026-12-31'), '31 Desember 2026');
    assert.equal(linimasa.formatTanggal('2026-12-17T17:21:28.000Z'), '17 Desember 2026', 'jalur kalender tetap memotong 10 karakter; instan wajib lewat formatTanggalInstan');
  });

  test('masukan tidak sah: kosong, bukan teks, atau tidak terbaca', () => {
    for (const x of [null, undefined, '', 'bukan tanggal', 20261218, {}]) assert.equal(linimasa.formatTanggalInstan(x, 'Asia/Jakarta'), '');
  });

  test('tanpa zona eksplisit memakai zona waktu perangkat (proses terpisah per TZ)', () => {
    const skrip = `
      const { muatModulApp } = require(${JSON.stringify(path.join(__dirname, 'muat-ts-app.js'))});
      const l = muatModulApp('lib/linimasa');
      process.stdout.write(JSON.stringify([
        l.kunciTanggalInstan('2026-12-17T17:21:28.000Z'),
        l.formatTanggalInstan('2026-12-17T17:21:28.000Z'),
        l.formatTanggalInstan('2026-12-31'),
        new Date('2026-12-17T17:21:28.000Z').getTimezoneOffset(),
      ]));`;
    const harapan = { 'Asia/Jakarta': ['2026-12-18', -420], 'Asia/Makassar': ['2026-12-18', -480], 'Asia/Jayapura': ['2026-12-18', -540], UTC: ['2026-12-17', 0] };
    for (const [tz, [hari, selisih]] of Object.entries(harapan)) {
      const hasil = spawnSync(process.execPath, ['-e', skrip], { env: { ...process.env, TZ: tz }, encoding: 'utf8' });
      assert.equal(hasil.status, 0, hasil.stderr);
      const [kunciHasil, label, murni, offset] = JSON.parse(hasil.stdout);
      assert.equal(offset, selisih, `TZ=${tz} dipakai proses anak`);
      assert.equal(kunciHasil, hari, tz);
      assert.equal(label, hari === '2026-12-18' ? '18 Desember 2026' : '17 Desember 2026', tz);
      assert.equal(murni, '31 Desember 2026', `${tz}: tanggal murni tidak bergeser`);
    }
  });

  test('semua konsumen timestamp perjalanan memakai formatTanggalInstan; tanggal murni tetap formatTanggal', () => {
    const jalur = baca('components', 'screens', 'v2', 'JalurSayaV2.tsx');
    // UX Refinement 02: riwayat "Perjalananmu" kini memakai garis waktu bersama (GarisWaktuV2) dan tanggal diformat
    // sebelum diteruskan sebagai `tanggal`, jadi bentuk JSX `{formatTanggalInstan(p.pada)}` berganti bentuk properti.
    // Kontraknya sama: timestamp perjalanan diformat sebagai instan (zona waktu perangkat), tidak sebagai tanggal murni.
    assert.match(jalur, /tanggal: formatTanggalInstan\(p\.pada\)/);
    assert.match(baca('hooks', 'useJejakWaktuV2.ts'), /tanggal: formatTanggalInstan\(p\.pada\)/, 'Jejak Waktu memakai formatter yang sama');
    assert.match(jalur, /formatTanggal\(tujuan\.target_pada\)/, 'target_pada tetap tanggal kalender');
    const layarLama = baca('components', 'screens', 'JalurTujuanScreens.tsx');
    assert.match(layarLama, /formatTanggalInstan\(p\.pada\)/);
    assert.match(layarLama, /formatTanggal\(tujuan\.target_pada\)/);
    // Rekam Jejak v2 mencampur tanggal_karya (kalender) dan dibuat_pada (instan). Portofolio v1 sengaja tidak disentuh
    // (dijaga rekam-jejak-v2.test.js); keterbatasan ini dicatat di 05D2 sebagai risiko tersisa.
    assert.match(baca('components', 'screens', 'v2', 'RekamJejakV2.tsx'), /formatTanggalInstan\(b\.tanggal_karya \?\? b\.dibuat_pada\)/);
    for (const f of [['components', 'screens', 'v2', 'JalurSayaV2.tsx'], ['components', 'screens', 'JalurTujuanScreens.tsx'], ['hooks', 'useJejakWaktuV2.ts']]) {
      assert.ok(!/formatTanggal\(p\.pada/.test(baca(...f)), `${f.join('/')} tidak memformat pada sebagai tanggal murni`);
    }
  });

  test('timestamp tersimpan tidak diubah: server tetap mengirim UTC ISO', () => {
    const waktu = fs.readFileSync(path.join(SRC, 'util', 'waktu.js'), 'utf8');
    assert.match(waktu, /toISOString\(\)/);
  });
});
