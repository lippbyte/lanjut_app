// LANJUT_092: validator skema metadata konten (read-only).
const test = require('node:test');
const assert = require('node:assert/strict');
const { periksaEntri, STATUS, CAKUPAN } = require('../src/db/verifikasi/validator-skema.js');

const valid = {
  id: 'contoh',
  url_sumber: 'https://snpmb.id/',
  diperiksa_pada: '2026-12-02',
  berlaku_dari: null,
  berlaku_sampai: null,
  cakupan: 'nasional',
  status: 'terverifikasi',
  lisensi: 'tidak_berlaku',
};

test('entri lengkap dan terverifikasi lolos', () => {
  assert.deepEqual(periksaEntri(valid), []);
});

test('status terverifikasi tanpa url https ditolak', () => {
  const galat = periksaEntri({ ...valid, url_sumber: 'bukan-url' });
  assert.ok(galat.some((g) => g.includes('url_sumber https')));
});

test('status terverifikasi tanpa diperiksa_pada ditolak', () => {
  const galat = periksaEntri({ ...valid, diperiksa_pada: null });
  assert.ok(galat.some((g) => g.includes('wajib punya diperiksa_pada')));
});

test('diperiksa_pada null hanya boleh untuk draf', () => {
  const galat = periksaEntri({ ...valid, status: 'belum_diverifikasi', diperiksa_pada: null });
  assert.ok(galat.some((g) => g.includes('hanya boleh untuk status draf')));
  assert.deepEqual(periksaEntri({ ...valid, status: 'draf', diperiksa_pada: null, url_sumber: '[ISI: sumber]' }).filter((g) => g.includes('diperiksa_pada')), []);
});

test('kosakata status dan cakupan ditolak bila di luar daftar', () => {
  assert.ok(periksaEntri({ ...valid, status: 'resmi' }).some((g) => g.includes('status "resmi"')));
  assert.ok(periksaEntri({ ...valid, cakupan: 'dunia' }).some((g) => g.includes('cakupan "dunia"')));
  assert.deepEqual(STATUS, ['draf', 'belum_diverifikasi', 'terverifikasi', 'kedaluwarsa']);
  assert.deepEqual(CAKUPAN, ['nasional', 'provinsi', 'kota']);
});

test('kunci periode berlaku wajib ada, dan dari tidak boleh melewati sampai', () => {
  const tanpaKunci = { ...valid };
  delete tanpaKunci.berlaku_dari;
  assert.ok(periksaEntri(tanpaKunci).some((g) => g.includes('berlaku_dari wajib ada')));
  const terbalik = { ...valid, berlaku_dari: '2026-09-01', berlaku_sampai: '2026-08-01' };
  assert.ok(periksaEntri(terbalik).some((g) => g.includes('melewati')));
});

test('lisensi wajib ada dan tidak kosong', () => {
  const tanpa = { ...valid };
  delete tanpa.lisensi;
  assert.ok(periksaEntri(tanpa).some((g) => g.includes('lisensi wajib ada')));
  assert.ok(periksaEntri({ ...valid, lisensi: '  ' }).some((g) => g.includes('tidak kosong')));
});

test('terverifikasi dengan berlaku_sampai yang sudah lewat ditandai kedaluwarsa', () => {
  const galat = periksaEntri({ ...valid, berlaku_sampai: '2026-01-01' }, '2026-12-04');
  assert.ok(galat.some((g) => g.includes('seharusnya kedaluwarsa')));
});

test('validator tidak mengubah objek masukan', () => {
  const salinan = JSON.stringify(valid);
  periksaEntri(valid);
  assert.equal(JSON.stringify(valid), salinan);
});
