// Kontrak UI pilot. Perilaku browser dan perangkat diuji terpisah dari pemeriksaan sumber.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const alur = muatModulApp('lib/alurMasukV2');
const arah = muatModulApp('lib/tandaArah');
const { BELUM_TAHU } = muatModulApp('lib/pilihan');
const layar = (nama) => fs.readFileSync(path.join(__dirname, '../../components/screens/v2', nama + '.tsx'), 'utf8');

test('03 · usia dan kelas hanya menambah tahap yang relevan', () => {
  assert.deepEqual(alur.langkahDaftar('8', 'ya'),
    ['usia', 'akun', 'email', 'persetujuan', 'jenjang', 'kelas', 'siap']);
  assert.deepEqual(alur.langkahDaftar('11', 'belum'),
    ['usia', 'orang_tua', 'akun', 'email', 'persetujuan', 'jenjang', 'kelas', 'jenis', 'siap']);
  assert.equal(alur.gerbangUsiaTerpenuhi({ usia: 'belum', orangTuaSetuju: false }), false);
});

test('03 · eksplorasi tidak mengirim pilihan dan daftar kosong bisa ditanyakan lagi', () => {
  const daftar = [{ id: 'a', nama: 'Kerja', status_teks: 'disetujui' }, { id: 'b', status_teks: 'draf' }];
  const opsi = arah.opsiArah(daftar);
  assert.deepEqual(arah.jalurUntukDikirim(['a', BELUM_TAHU], opsi), []);
  assert.deepEqual(arah.jalurUntukDikirim(['a', 'b'], opsi), ['a']);
  const awal = { aktif: true, pilihan: [], tanda: 'kosong' };
  assert.equal(arah.keadaanTanyaArah({ ...awal, daftar: [] }), 'tidak');
  assert.equal(arah.keadaanTanyaArah({ ...awal, daftar }), 'tanya');
  assert.equal(arah.keadaanTanyaArah({ ...awal, daftar, pilihanGagal: true }), 'tidak');
});

test('03 · ilustrasi dekoratif, navigasi tanpa animasi dan kembali Android', () => {
  const langit = layar('LangitMasukV2');
  assert.match(langit, /KELINCI\[pose\]/);
  assert.match(langit, /pointerEvents="none"/);
  assert.match(langit, /importantForAccessibility="no-hide-descendants"/);
  assert.doesNotMatch(langit, /Animated\.loop/);
  const pengantar = layar('PengantarV2');
  assert.match(pengantar, /animated: !kurangiGerak/);
  assert.match(pengantar, /hardwareBackPress/);
  assert.match(pengantar, /if \(indeksRef\.current === 0\) return false/);
});

test('03 · keyboard dan aksi panjang berada dalam jangkauan gulir', () => {
  const bingkai = layar('KerangkaV2');
  assert.match(bingkai, /KeyboardAvoidingView/);
  assert.match(bingkai, /keyboardShouldPersistTaps="handled"/);
  assert.match(bingkai, /footerDalamGulir = .*layarPendek.*padatAksi.*fontScale/);
  assert.match(layar('DaftarV2'), /padatAksi=\{langkah === 'persetujuan' \|\| terakhir\}/);
  assert.match(layar('DaftarV2'), /<IsiKebijakanV2/);
});

test('03 · layar tidak mencatat atau menyimpan kredensial sendiri', () => {
  for (const nama of ['DaftarV2', 'MasukV2']) {
    const kode = layar(nama);
    assert.match(kode, /useKembaliMasuk\(.*sibuk\)/);
    assert.doesNotMatch(kode, /console\.|localStorage|sessionStorage|AsyncStorage|SecureStore/);
  }
});
