// Isolasi data nyata di lanjut_dev: dua akun sintetis (K baru, J lama 05D) saling tidak melihat perjalanan.
const fs = require('fs');
const tok = (f) => JSON.parse(fs.readFileSync(f)).origins[0].localStorage.find((x) => x.name === 'auth_token').value;
const g = async (t, p) => { const r = await fetch('http://127.0.0.1:4000/api/v1' + p, { headers: { Authorization: 'Bearer ' + t } }); return { st: r.status, d: (await r.json()).data }; };
(async () => {
  const k = await g(tok('sesi-k.json'), '/tujuan/perjalanan'), j = await g(tok('sesi-j.json'), '/tujuan/perjalanan');
  const ids = (x) => x.d.map((e) => e.butir_id || e.tujuan_id).filter(Boolean);
  console.log('K', k.st, k.d.map((e) => e.jenis).join(','), '| J', j.st, j.d.map((e) => e.jenis).join(','));
  console.log('irisan id butir/tujuan K∩J =', ids(k).filter((x) => ids(j).includes(x)).length);
  console.log('K membaca butir J? ', (await g(tok('sesi-k.json'), '/butir-pribadi')).d.some((b) => ids(j).includes(b.id)));
})();
