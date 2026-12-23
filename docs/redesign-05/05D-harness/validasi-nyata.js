// Menjalankan validator ASLI lib/responsSah.ts terhadap badan respons GET yang direkam dari backend dev nyata.
const path = require('path'), fs = require('fs');
const AKAR = 'd:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App';
const { muatModulApp } = require(AKAR + '/server/tests/muat-ts-app');
const s = muatModulApp('lib/responsSah');
const rek = { ...JSON.parse(fs.readFileSync(__dirname + '/rekaman-A.json')), ...JSON.parse(fs.readFileSync(__dirname + '/rekaman-J.json')) };
const peta = { '/konten/checklist': ['daftarPeriksaSah'], '/kemajuan': ['kemajuanSah'], '/konten/prodi': ['daftarProdiSah'],
  '/jalur-minat': ['daftarJalurSah', 'daftarPilihanJalurSah'], '/jalur-minat/saya': ['daftarPilihanJalurSah', 'daftarJalurSah'], '/tujuan': ['daftarTujuanSah'], '/tujuan/perjalanan': ['perjalananSah'] };
for (const [rute, vs] of Object.entries(peta)) {
  if (!(rute in rek)) { console.log(rute.padEnd(22), 'tidak ada rekaman'); continue; }
  const d = rek[rute];
  const ringkas = Array.isArray(d) ? `larik(${d.length})` : `objek{${Object.keys(d).join(',')}}`;
  console.log(rute.padEnd(22), ringkas.padEnd(48), vs.map((v) => `${v}=${s[v](d)}`).join('  '));
}
