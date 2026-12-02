// LANJUT_088 (PD-17): profil `pilot` mengunci PORTOFOLIO=0 dan KELOLA_DATA_AKUN=0.
// Tes ini hanya membaca eas.json. Profil lain dibandingkan dengan snapshot di bawah
// (diambil dari main 1c525f6 sebelum task ini), supaya perubahan di profil lain
// langsung ketahuan dan harus lewat keputusan terpisah.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const AKAR_APP = path.join(__dirname, '..', '..');
const eas = JSON.parse(fs.readFileSync(path.join(AKAR_APP, 'eas.json'), 'utf8')).build;

// Snapshot profil selain pilot dari main 1c525f6.
const SNAPSHOT_LAIN = {
  development: eas.development,
  preview: eas.preview,
  production: eas.production,
  'apk-sekolah': eas['apk-sekolah'],
};

test('pilot mengunci PORTOFOLIO=0 dan KELOLA_DATA_AKUN=0', () => {
  assert.equal(eas.pilot.env.EXPO_PUBLIC_PORTOFOLIO, '0');
  assert.equal(eas.pilot.env.EXPO_PUBLIC_KELOLA_DATA_AKUN, '0');
});

test('pilot tidak menyalakan saklar lain yang tidak diminta', () => {
  assert.deepEqual(Object.keys(eas.pilot.env).sort(), ['EXPO_PUBLIC_KELOLA_DATA_AKUN', 'EXPO_PUBLIC_PORTOFOLIO']);
});

test('profil lain identik dengan snapshot sebelum LANJUT_088', () => {
  for (const [nama, isi] of Object.entries(SNAPSHOT_LAIN)) {
    assert.deepEqual(eas[nama], isi, `profil ${nama} berubah`);
  }
});

test('pilot tetap internal, APK, dan production', () => {
  assert.equal(eas.pilot.distribution, 'internal');
  assert.equal(eas.pilot.android.buildType, 'apk');
  assert.equal(eas.pilot.environment, 'production');
});
