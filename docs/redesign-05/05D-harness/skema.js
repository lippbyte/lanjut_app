const APP = 'D:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App/server';
require(APP + '/node_modules/dotenv').config({ path: APP + '/.env' });
const mysql = require(APP + '/node_modules/mysql2/promise');
(async () => {
  const c = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });
  const [t] = await c.query("SELECT table_name n FROM information_schema.tables WHERE table_schema=DATABASE() ORDER BY 1"); console.log('TABEL:', t.map((r) => r.n).join(', '));
  for (const nama of ['sesi_login', 'sesi', 'pilihan_jalur_minat', 'jalur_minat_pengguna', 'tujuan', 'butir_pribadi', 'kemajuan', 'persetujuan']) {
    const [cols] = await c.query('SELECT column_name n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name=? ORDER BY ordinal_position', [nama]);
    if (cols.length) console.log(nama + ':', cols.map((r) => r.n).join(', '));
  }
  await c.end();
})().catch((e) => { console.error('GAGAL:', e.code || e.message); process.exit(1); });
