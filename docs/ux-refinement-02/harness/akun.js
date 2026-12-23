// Buat akun sintetis UX-01 lewat API pendaftaran (seperti form asli). Kredensial hanya ke berkas lokal scratchpad.
const fs = require('fs');
const API = 'http://127.0.0.1:4000/api/v1';
const rand = (n) => require('crypto').randomBytes(n).toString('hex');
(async () => {
  const nama = process.argv[2] || 'akun-ux.json';
  const kelas = process.argv[3] || '12';
  const jenis = process.argv[4] || 'SMA';
  if (fs.existsSync(nama)) { console.log('sudah ada:', nama); return; }
  const akun = { nama_pengguna: 'uji_ux01_' + rand(3), kata_sandi: rand(9) + 'Aa1', nama_tampilan: 'Siswa Uji UX' };
  const r = await fetch(API + '/auth/daftar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...akun, kelas, jenis_sekolah: jenis, versi_kebijakan: 1 }) });
  const j = await r.json().catch(() => ({}));
  if (r.status !== 201) { console.log('GAGAL', r.status, JSON.stringify(j).slice(0, 200)); process.exit(1); }
  fs.writeFileSync(nama, JSON.stringify(akun));
  console.log('akun dibuat:', nama, 'status', r.status, 'kelas', kelas);
})();
