// UI Sprint 01A: tiga perilaku Arah Saya (langkah berikutnya, "belum tahu", gagal jaringan).
const { test } = require('node:test');
const assert = require('node:assert/strict');

const { muatModulApp } = require('./muat-ts-app');

const arah = muatModulApp('lib/arahSaya');
const { keadaanTanyaArah } = muatModulApp('lib/tandaArah');
const { dahulukanButir } = muatModulApp('lib/langkahSayaV2');
const { daftarSaranLangkahUntukKonteks } = muatModulApp('lib/panduanJalurV2');

const hariIni = Date.parse('2026-10-15T00:00:00Z');
const langkah = (p) => arah.pilihLangkahBerikutnya({ kelas: '10', hariIniMs: hariIni, ...p });
const butir = (id, lain = {}) => ({ id, judul: id, tujuan_id: null, selesai_pada: null, ditunda_pada: null, ...lain });

test('saran jalur tidak mengulang templat yang sudah disimpan, selesai maupun ditunda', () => {
  const semua = daftarSaranLangkahUntukKonteks({ jalurAktifIds: ['bekerja'] });
  assert.ok(semua.length >= 2);
  const selesai = (s) => butir(s.kodeTemplat, { kode_templat: s.kodeTemplat, selesai_pada: '2026-10-01' });

  const berikut = langkah({ jalurAktifIds: ['bekerja'], butirPribadi: [selesai(semua[0])] });
  assert.equal(berikut.judul, semua[1].judul);
  assert.deepEqual(berikut.params, { tambah: '1', saran: semua[1].kodeTemplat });

  assert.equal(langkah({ jalurAktifIds: ['bekerja'], butirPribadi: semua.map(selesai) }), null);

  const ditunda = butir('x', { kode_templat: semua[0].kodeTemplat, ditunda_pada: '2026-10-01' });
  assert.notEqual(langkah({ jalurAktifIds: ['bekerja'], butirPribadi: [ditunda] }).judul, semua[0].judul);
});

test('tiap sumber rekomendasi membawa konteks ke layar tujuan', () => {
  assert.deepEqual(langkah({ butirPribadi: [butir('bp')] }).params, { sorot: 'bp' });
  assert.deepEqual(
    langkah({ tujuanAktif: [{ id: 't1', judul: 'Magang', status: 'aktif', prioritas: true }] }).params,
    { tujuanId: 't1', tambah: '1' },
  );

  const umum = { kelas: '12', butirUmum: [{ id: 'b1', judul: 'Siapkan KTP', urutan: 1 }], kemajuan: [] };
  assert.equal(langkah(umum).keterangan, undefined);
  assert.equal(langkah({ ...umum, jalurSeleksiDipilih: false }).keterangan, arah.TEKS_ARAH_SAYA.pilihJalurSeleksi);

  const uts = { id: 'e1', jenis: 'uts', tanggal: '2026-10-18', mapel_id: null };
  assert.deepEqual(langkah({ kelas: '8', eventSekolah: [uts] }).params, { sorot: 'e1' });

  const tka = { id: 'l1', judul: 'TKA', tanggal_mulai: '2026-10-20', tanggal_selesai: '2026-10-30', status_verifikasi: 'terverifikasi', diperiksa_pada: '2026-09-01' };
  assert.deepEqual(langkah({ kelas: '12', tahapanLinimasa: [tka] }).params, { buka: 'linimasa:l1' });
});

test('tanpa langkah aktif: pesan dan aksi mengikuti sebabnya', () => {
  assert.equal(arah.sebabKosongLangkah([]), 'belum_ada');
  assert.equal(arah.sebabKosongLangkah(undefined), 'belum_ada');
  assert.equal(arah.sebabKosongLangkah([butir('a', { selesai_pada: '2026-10-01' })]), 'selesai');
  assert.equal(arah.sebabKosongLangkah([butir('a', { ditunda_pada: '2026-10-01' })]), 'ditunda');

  assert.deepEqual(arah.isiKosongLangkah('selesai', false).params, { tambah: '1' });
  assert.deepEqual(arah.isiKosongLangkah('ditunda', false).params, { ditunda: '1' });
  // Discover menyala tidak mengalihkan siswa yang semua langkahnya selesai dari menambah langkah.
  assert.equal(arah.isiKosongLangkah('selesai', true).href, '/langkah-saya');

  const saklar = { discover: true, portofolio: true, alatBelajar: true, jalurTujuan: true };
  for (const sebabKosong of ['belum_ada', 'selesai', 'ditunda']) {
    for (const arahku of ['ada_jalur_draf', 'belum_tahu', 'belum_memilih']) {
      const teks = arah.teksTetapArahSaya({ saklar, arahku, langkahKosong: true, sebabKosong });
      assert.ok(arah.hitungKata(teks.join(' ')) <= arah.BATAS_KATA_ARAH_SAYA, `${arahku}/${sebabKosong}`);
    }
  }
});

test('gagal memuat pilihan jalur bukan "belum memilih" dan tidak memunculkan gerbang arah', () => {
  assert.equal(arah.keadaanArahku({ pilihan: null, daftarJalur: [], tanda: 'dijawab' }).keadaan, 'tidak_diketahui');
  assert.equal(arah.keadaanArahku({ pilihan: [], daftarJalur: [], tanda: 'kosong' }).keadaan, 'belum_memilih');
  assert.equal(arah.keadaanArahku({ pilihan: [], daftarJalur: [], tanda: 'dijawab' }).keadaan, 'belum_tahu');

  const dasar = { aktif: true, tanda: null, daftar: [], pilihan: undefined };
  assert.equal(keadaanTanyaArah({ ...dasar, pilihanGagal: true }), 'tidak');
  assert.notEqual(keadaanTanyaArah({ ...dasar, pilihan: [] }), 'tidak');
});

test('butir yang disorot naik ke urutan pertama tanpa mengubah daftar asli', () => {
  const daftar = [
    { id: 'k1', butir: [{ id: 'a' }] },
    { id: 'k2', butir: [{ id: 'b' }, { id: 'c' }] },
  ];
  const hasil = dahulukanButir(daftar, 'c');
  assert.deepEqual(hasil.map((k) => k.id), ['k2', 'k1']);
  assert.deepEqual(hasil[0].butir.map((b) => b.id), ['c', 'b']);
  assert.deepEqual(daftar[1].butir.map((b) => b.id), ['b', 'c']);
  assert.equal(dahulukanButir(daftar, 'tidak-ada'), daftar);
  assert.equal(dahulukanButir(daftar, undefined), daftar);
});
