// LANJUT_100: jadwal seleksi dengan tanggal cek, peringatan 14 hari, dan entri mockup tidak tampil sebagai resmi.
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const linimasa = muatModulApp('lib/linimasa');
const jejak = muatModulApp('lib/jejakWaktuV2');
const data = require('../data-konten/linimasa.json');
const TAHAPAN = Array.isArray(data) ? data : data.data;

const HARI_7_DES = Date.UTC(2026, 11, 7) - 7 * 3600000; // 7 Des 2026 00:00 WIB
const DARI = (iso) => ({ diperiksa_pada: iso, sumber: 'uji' });

describe('LANJUT_100: jadwal seleksi', () => {
  test('peringatan 14 hari: 14 hari masih segar, 15 hari mendapat peringatan', () => {
    const d = Date.UTC(2026, 11, 7);
    assert.equal(linimasa.periksaKesegaranJadwal(DARI('2026-11-23'), d).segar, true);
    const lewat = linimasa.periksaKesegaranJadwal(DARI('2026-11-22'), d);
    assert.equal(lewat.segar, false);
    assert.equal(lewat.peringatan, 'jadwal perlu diperiksa ulang');
  });

  test('tanggal cek tidak terbaca memberi peringatan, bukan galat', () => {
    const h = linimasa.periksaKesegaranJadwal(DARI('bukan-tanggal'), HARI_7_DES);
    assert.equal(h.segar, false);
    assert.equal(h.peringatan, 'jadwal perlu diperiksa ulang');
  });

  test('kelas 12: tanggal cek dan sumber selalu tampil; peringatan hanya bila usang', () => {
    const segar = jejak.keadaanKosongJejakWaktu('12', { judul: 'X', status: 'belum_resmi', sumber: 'snpmb.id (beranda)', diperiksa_pada: '2026-11-27' }, undefined, undefined, Date.UTC(2026, 11, 7));
    assert.equal(segar.metaPeriksa, 'Dicek 27 November 2026 · snpmb.id (beranda)');
    const usang = jejak.keadaanKosongJejakWaktu('12', { judul: 'X', status: 'belum_resmi', sumber: 'snpmb.id (beranda)', diperiksa_pada: '2026-11-01' }, undefined, undefined, Date.UTC(2026, 11, 7));
    assert.equal(usang.metaPeriksa, 'Dicek 1 November 2026 · snpmb.id (beranda) · jadwal perlu diperiksa ulang');
  });

  test('entri asal mockup tidak pernah tampil sebagai resmi di semua turunan', () => {
    const mockup = TAHAPAN.filter((t) => t.asal === 'mockup');
    assert.ok(mockup.length > 0, 'data uji harus memuat entri mockup');
    const hasil = linimasa.turunkanLinimasa(TAHAPAN, HARI_7_DES);
    for (const m of mockup) {
      assert.equal(hasil.butir.some((b) => b.id === m.id), false, `${m.id} tidak boleh tampil`);
    }
    const info = linimasa.tampilanInfoPenting(TAHAPAN, '12', HARI_7_DES);
    assert.notEqual(info.jenis, 'kartu', 'info penting tidak boleh memuat kartu dari mockup');
  });
});
