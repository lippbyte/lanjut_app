const APP = 'D:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App/server';
require(APP + '/node_modules/dotenv').config({ path: APP + '/.env' });
const mysql = require(APP + '/node_modules/mysql2/promise');
(async () => {
  const c = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });
  const [cols] = await c.query("SELECT column_name n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='pengguna' ORDER BY ordinal_position"); console.log('KOLOM pengguna:', cols.map((r) => r.n).join(', '));
  const [[r]] = await c.query("SELECT MIN(dibuat_pada) paling_awal, MAX(dibuat_pada) paling_akhir, COUNT(*) n FROM pengguna"); console.log('RENTANG dibuat_pada (semua):', JSON.stringify(r));
  const [x] = await c.query("SELECT CONCAT(LEFT(nama_pengguna,1),'***',RIGHT(nama_pengguna,1)) nama_samar, DATE(dibuat_pada) dibuat, email IS NULL tanpa_email, peran, status, kelas, (SELECT COUNT(*) FROM kemajuan k WHERE k.pengguna_id=p.id) kemajuan FROM pengguna p WHERE nama_pengguna IN ('alipp','lipp')"); console.log('DUA AKUN BERPOLA NON-SINTETIS (disamarkan):'); x.forEach((z) => console.log('  ', JSON.stringify(z)));
  const [pr] = await c.query("SELECT peran, status, COUNT(*) n FROM pengguna GROUP BY peran, status"); console.log('PERAN/STATUS:', JSON.stringify(pr));
  await c.end();
})().catch((e) => { console.error('GAGAL:', e.code || e.message); process.exit(1); });
