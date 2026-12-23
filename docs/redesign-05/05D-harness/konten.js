const APP = 'D:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App/server';
require(APP + '/node_modules/dotenv').config({ path: APP + '/.env' });
const mysql = require(APP + '/node_modules/mysql2/promise');
(async () => {
  const c = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });
  const q = async (sql) => (await c.query(sql))[0];
  console.log('JALUR_MINAT:', JSON.stringify(await q('SELECT id, nama, status_teks FROM jalur_minat ORDER BY urutan')));
  const k = await q('SELECT id, jenis, judul, status_teks FROM kartu_discover ORDER BY id'); console.log('KARTU_DISCOVER:'); k.forEach((r) => console.log('  ', JSON.stringify(r)));
  const cols = await q("SELECT column_name n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='kartu_discover'"); console.log('KOLOM kartu_discover:', cols.map((r) => r.n).join(', '));
  console.log('CHECKLIST kategori:', JSON.stringify(await q('SELECT id, nama FROM kategori_daftar_periksa ORDER BY urutan'))).catch?.(() => {});
  await c.end();
})().catch((e) => { console.error('GAGAL:', e.code || e.message); process.exit(1); });
