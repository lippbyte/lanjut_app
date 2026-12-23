// Payload /kemajuan NON-KOSONG nyata: centang satu butir checklist (akun sintetis akun-ui), validasi, lalu batalkan.
const fs = require('fs');
const AKAR = 'd:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App';
const s = require(AKAR + '/server/tests/muat-ts-app').muatModulApp('lib/responsSah');
const ls = JSON.parse(fs.readFileSync('sesi-ui.json')).origins[0].localStorage;
const token = ls.find((x) => x.name === 'auth_token').value;
const B = 'http://127.0.0.1:4000/api/v1';
const h = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
(async () => {
  const j = async (m, p, body) => { const r = await fetch(B + p, { method: m, headers: h, body: body && JSON.stringify(body) }); let d = null; try { d = (await r.json()).data; } catch {} return { st: r.status, d }; };
  const ck = await j('GET', '/konten/checklist?kelas=12&jalur_seleksi=SNBP'); console.log('checklist', ck.st, 'valid=', s.daftarPeriksaSah(ck.d));
  const id = ck.d.kategori[0].butir[0].id;
  const put = await j('PUT', '/kemajuan/' + id); console.log('PUT kemajuan', put.st);
  const g = await j('GET', '/kemajuan'); console.log('GET kemajuan', g.st, 'larik', g.d.length, 'valid=', s.kemajuanSah(g.d), 'kunci=', Object.keys(g.d[0]).join(','), 'selesai_pada=', typeof g.d[0].selesai_pada);
  const del = await j('DELETE', '/kemajuan/' + id); console.log('DELETE kemajuan', del.st);
  const g2 = await j('GET', '/kemajuan'); console.log('GET sesudah batal', g2.st, 'larik', g2.d.length, 'valid=', s.kemajuanSah(g2.d));
})();
