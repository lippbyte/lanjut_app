// LANJUT_043: pengecualian tertulis yang disetujui PO untuk profil build `tester-v2`.
// Tes lama yang memeriksa eas.json memakai helper ini: profil `tester-v2` dikeluarkan
// dari pemeriksaan, dan SEMUA profil lain tetap diperiksa seperti sebelumnya.
// Helper ini bukan tes (tidak berakhiran .test.js).
const fs = require('node:fs');
const path = require('node:path');

const AKAR_APP = path.join(__dirname, '..', '..');
const PENGECUALIAN = 'tester-v2';

function easTanpaTester() {
  const build = JSON.parse(fs.readFileSync(path.join(AKAR_APP, 'eas.json'), 'utf8')).build;
  const { [PENGECUALIAN]: _dikecualikan, ...lain } = build;
  return lain;
}

function teksEasTanpaTester() {
  return JSON.stringify(easTanpaTester());
}

// Pengganti baca(rel) untuk daftar berkas: eas.json dibaca tanpa tester-v2.
function bacaTanpaTester(rel) {
  if (rel === 'eas.json') return teksEasTanpaTester();
  return fs.readFileSync(path.join(AKAR_APP, rel), 'utf8');
}

module.exports = { easTanpaTester, teksEasTanpaTester, bacaTanpaTester, PENGECUALIAN };
