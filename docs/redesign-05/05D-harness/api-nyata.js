// Phase D 05D: request nyata ke backend dev (tanpa mock). Token dan sandi tidak dicetak.
const fs = require('fs'), crypto = require('crypto'), path = require('path');
const BASE = 'http://127.0.0.1:4000/api/v1';
const BERKAS = path.join(__dirname, 'akun.json');
const hasil = [];
async function minta(metode, rute, { token, body, query } = {}) {
  const url = BASE + rute + (query ? '?' + new URLSearchParams(query) : '');
  const r = await fetch(url, { method: metode, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch {}
  return { status: r.status, j };
}
const bentuk = (d) => Array.isArray(d) ? `array[${d.length}]` + (d[0] && typeof d[0] === 'object' ? ' item:{' + Object.keys(d[0]).join(',') + '}' : '') : d && typeof d === 'object' ? '{' + Object.keys(d).join(',') + '}' : String(d);
function catat(metode, rute, r, ket = '') { const baris = `${metode} ${rute} -> ${r.status} ok=${r.j && r.j.ok} data=${bentuk(r.j && r.j.data)}${ket ? ' | ' + ket : ''}`; hasil.push(baris); console.log(baris); }
(async () => {
  let akun;
  if (fs.existsSync(BERKAS)) akun = JSON.parse(fs.readFileSync(BERKAS, 'utf8'));
  else { akun = { nama_pengguna: 'uji_05d_' + crypto.randomBytes(3).toString('hex'), kata_sandi: crypto.randomBytes(9).toString('base64url') + 'A1!' }; fs.writeFileSync(BERKAS, JSON.stringify(akun)); }
  catat('GET', '/../health'.replace('/../', '/'), { status: (await fetch('http://127.0.0.1:4000/health')).status, j: { ok: true, data: null } }, 'health di luar /api/v1');
  let r = await minta('POST', '/auth/daftar', { body: { nama_pengguna: akun.nama_pengguna, kata_sandi: akun.kata_sandi, nama_tampilan: 'Siswa Uji 05D', kelas: '12', jenis_sekolah: 'SMA' } });
  catat('POST', '/auth/daftar', r, r.status === 201 ? 'akun sintetis dibuat' : JSON.stringify(r.j && r.j.galat && r.j.galat.kode));
  r = await minta('POST', '/auth/masuk', { body: { nama_pengguna: akun.nama_pengguna, kata_sandi: akun.kata_sandi } });
  catat('POST', '/auth/masuk', r, 'kunci data: ' + (r.j && r.j.data ? Object.keys(r.j.data).join(',') : '-'));
  const token = r.j && r.j.data && (r.j.data.token || r.j.data.sesi_token);
  if (!token) { console.log('TIDAK ADA TOKEN, berhenti'); process.exit(1); }
  const salah = await minta('POST', '/auth/masuk', { body: { nama_pengguna: akun.nama_pengguna, kata_sandi: 'salah-' + Date.now() } });
  catat('POST', '/auth/masuk (sandi salah)', salah, 'kode=' + (salah.j && salah.j.galat && salah.j.galat.kode));
  catat('GET', '/jalur-minat (sebelum terima kebijakan)', r = await minta('GET', '/jalur-minat', { token }), 'kode=' + (r.j && r.j.galat && r.j.galat.kode));
  catat('POST', '/persetujuan (kebijakan_privasi v1)', await minta('POST', '/persetujuan', { token, body: { jenis: 'kebijakan_privasi', versi: 1 } }));
  catat('GET', '/auth/saya (tanpa token)', await minta('GET', '/auth/saya'));
  catat('GET', '/auth/saya', await minta('GET', '/auth/saya', { token }));
  catat('GET', '/jalur-minat', r = await minta('GET', '/jalur-minat', { token }), r.j && r.j.data ? r.j.data.map((x) => `${x.id}:${x.status_teks}`).join(' ') : '');
  catat('GET', '/jalur-minat/saya', await minta('GET', '/jalur-minat/saya', { token }));
  catat('GET', '/tujuan', await minta('GET', '/tujuan', { token }));
  catat('GET', '/tujuan/perjalanan', await minta('GET', '/tujuan/perjalanan', { token }));
  catat('GET', '/konten/checklist?kelas=12&jalur_seleksi=SNBP', r = await minta('GET', '/konten/checklist', { token, query: { kelas: '12', jalur_seleksi: 'SNBP' } }), r.j && r.j.data ? `kategori=${(r.j.data.kategori || []).length} butir=${(r.j.data.kategori || []).reduce((a, k) => a + k.butir.length, 0)} total_butir=${r.j.data.total_butir}` : '');
  catat('GET', '/kemajuan', await minta('GET', '/kemajuan', { token }));
  catat('GET', '/butir-pribadi', await minta('GET', '/butir-pribadi', { token }));
  catat('GET', '/konten/prodi', r = await minta('GET', '/konten/prodi', { token }));
  catat('GET', '/discover/kartu', r = await minta('GET', '/discover/kartu', { token }), 'kartu draf tidak terkirim: ' + (r.j && r.j.data ? r.j.data.length : '?'));
  catat('GET', '/discover/profil', await minta('GET', '/discover/profil', { token }));
  catat('GET', '/persetujuan/saya', await minta('GET', '/persetujuan/saya', { token }));
  fs.writeFileSync(path.join(__dirname, 'hasil-api-nyata.txt'), hasil.join('\n'));
})().catch((e) => { console.error('GAGAL', e.message); process.exit(1); });
