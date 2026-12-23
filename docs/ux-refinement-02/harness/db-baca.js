// Pembacaan BASIS DATA DEV (lanjut_dev) hanya-baca untuk akun sintetis tertentu. Tidak mencetak kredensial.
// Pemakaian: node db-baca.js <berkas-akun.json>
const fs = require('fs'); const path = require('path');
const SERVER = 'd:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App/server';
const mysql = require(path.join(SERVER, 'node_modules/mysql2/promise'));
const env = {}; for (const baris of fs.readFileSync(path.join(SERVER, '.env'), 'utf8').split(/\r?\n/)) { const m = baris.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
(async () => {
  if (!/^(127\.0\.0\.1|localhost)$/.test(env.DB_HOST) || env.DB_NAME !== 'lanjut_dev') { console.log('GERBANG: bukan lanjut_dev lokal, berhenti'); process.exit(3); }
  const c = await mysql.createConnection({ host: env.DB_HOST, port: +env.DB_PORT, user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME });
  await c.query('SET SESSION TRANSACTION READ ONLY');
  const akun = JSON.parse(fs.readFileSync(process.argv[2]));
  const [[p]] = await c.query('SELECT id, kelas, jenis_sekolah FROM pengguna WHERE nama_pengguna = ?', [akun.nama_pengguna]);
  if (!p) { console.log('akun tidak ada'); process.exit(4); }
  const [tujuan] = await c.query('SELECT id, judul, jalur_minat_id, status, prioritas, target_pada, dibuat_pada FROM tujuan WHERE pengguna_id = ? ORDER BY dibuat_pada', [p.id]);
  const [butir] = await c.query('SELECT id, judul, tujuan_id, selesai_pada, ditunda_pada FROM butir_pribadi WHERE pengguna_id = ? ORDER BY dibuat_pada', [p.id]).catch(async () => [await c.query('SHOW COLUMNS FROM butir_pribadi').then(([r]) => r.map((x) => x.Field))]);
  console.log(JSON.stringify({ pengguna: { kelas: p.kelas, jenis: p.jenis_sekolah }, tujuan, butir }, null, 1));
  await c.end();
})().catch((e) => { console.error('GALAT', e.code || e.message.split('\n')[0]); process.exit(1); });
