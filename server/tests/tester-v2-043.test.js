// LANJUT_043: profil build `tester-v2` terkonfigurasi (belum pernah dibangun).
// Tes ini hanya membaca eas.json dan app.config.ts. Profil lain dibandingkan dengan
// snapshot dari main 1c525f6. Profil `pilot` sengaja tidak dikunci di sini: itu
// wewenang LANJUT_088 (PD-17).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const AKAR_APP = path.join(__dirname, '..', '..');
const baca = (rel) => fs.readFileSync(path.join(AKAR_APP, rel), 'utf8');
const eas = JSON.parse(baca('eas.json')).build;

const ENV_TESTER = {
  EXPO_PUBLIC_API_URL: 'ISI_URL_SERVER_PENGUJI',
  EXPO_PUBLIC_NAVIGASI_V2: '1',
  EXPO_PUBLIC_ALUR_MASUK_V2: '1',
  EXPO_PUBLIC_MODE_GELAP: '1',
  EXPO_PUBLIC_KELOLA_DATA_AKUN: '1',
  EXPO_PUBLIC_JALUR_TUJUAN: '1',
  EXPO_PUBLIC_ALAT_BELAJAR: '0',
  EXPO_PUBLIC_PORTOFOLIO: '0',
  EXPO_PUBLIC_DISCOVER: '0',
  EXPO_PUBLIC_GALERI_KOMPONEN: '0',
  EXPO_PUBLIC_MIKROFON_NGOBROL: '0',
};

// Snapshot profil selain tester-v2 dan pilot dari main 1c525f6.
const SNAPSHOT_LAIN = {
  development: {},
  preview: {},
  production: {},
  'apk-sekolah': {},
};

test('tester-v2 memuat saklar sesuai spesifikasi 043 (bagian 3)', () => {
  assert.deepEqual(eas['tester-v2'].env, ENV_TESTER);
});

test('tester-v2 menjaga PORTOFOLIO dan DISCOVER tetap mati', () => {
  assert.equal(eas['tester-v2'].env.EXPO_PUBLIC_PORTOFOLIO, '0');
  assert.equal(eas['tester-v2'].env.EXPO_PUBLIC_DISCOVER, '0');
});

test('tester-v2 tidak memuat URL produksi: nilainya penanda, bukan alamat', () => {
  const url = eas['tester-v2'].env.EXPO_PUBLIC_API_URL;
  assert.equal(url, 'ISI_URL_SERVER_PENGUJI');
  assert.ok(!/https?:\/\//.test(url));
});

test('profil lain tidak berubah dibanding snapshot sebelum LANJUT_043', () => {
  for (const [nama, env] of Object.entries(SNAPSHOT_LAIN)) {
    assert.deepEqual(eas[nama].env ?? {}, env, `profil ${nama} berubah`);
  }
});

test('teks izin native tidak lagi menyebut "portofolio" dan ditandai DRAF', () => {
  const izin = baca('app.config.ts').split('\n').filter((baris) => /Permission:\s*'/.test(baris));
  assert.equal(izin.length, 2, 'dua teks izin foto dan kamera harus ada');
  for (const baris of izin) {
    assert.ok(!/portofolio/i.test(baris), `masih menyebut portofolio: ${baris.trim()}`);
  }
  assert.ok(baca('app.config.ts').includes('DRAF (LANJUT_043)'));
});

test('tester-v2 tidak memakai build dengan PORTOFOLIO menyala, jadi teks izin foto tidak ikut bundel', () => {
  assert.equal(eas['tester-v2'].env.EXPO_PUBLIC_PORTOFOLIO, '0');
  assert.ok(baca('app.config.ts').includes('const PORTOFOLIO_AKTIF = process.env.EXPO_PUBLIC_PORTOFOLIO'));
});
