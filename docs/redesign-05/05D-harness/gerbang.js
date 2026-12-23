// Gerbang isolasi 05D: HANYA SELECT/SHOW. Kredensial dibaca dari server/.env dan tidak dicetak.
const APP = 'D:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App/server';
require(APP + '/node_modules/dotenv').config({ path: APP + '/.env' });
const mysql = require(APP + '/node_modules/mysql2/promise');
(async () => {
  const c = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });
  const [[id]] = await c.query('SELECT VERSION() v, @@port p, DATABASE() db, @@hostname h, @@read_only ro, @@version_comment vc');
  console.log('IDENTITAS:', JSON.stringify({ versi: id.v, portDalamKontainer: id.p, db: id.db, hostKontainer: id.h, readOnly: id.ro, komentar: id.vc }));
  const [dbs] = await c.query('SHOW DATABASES'); console.log('DB TERLIHAT:', dbs.map((r) => Object.values(r)[0]).join(', '));
  const [gr] = await c.query('SHOW GRANTS FOR CURRENT_USER()'); console.log('GRANTS:'); gr.forEach((r) => console.log('  ', Object.values(r)[0].replace(/IDENTIFIED BY.*$/, '')));
  const [tb] = await c.query('SELECT COUNT(*) n FROM information_schema.tables WHERE table_schema = DATABASE()'); console.log('JUMLAH TABEL:', tb[0].n);
  const [mg] = await c.query('SELECT COUNT(*) n, MAX(nama) terakhir FROM _migrasi').catch(() => [[{ n: 'tidak ada tabel _migrasi' }]]); console.log('MIGRASI:', JSON.stringify(mg[0]));
  const [pg] = await c.query("SELECT COUNT(*) total, SUM(email IS NULL) tanpa_email, SUM(email LIKE '%@contoh.test') contoh_test, SUM(email IS NOT NULL AND email NOT LIKE '%@contoh.test') email_lain FROM pengguna").catch(() => [[{ total: 'tabel pengguna tidak ada' }]]); console.log('PENGGUNA:', JSON.stringify(pg[0]));
  const [nm] = await c.query('SELECT nama_pengguna FROM pengguna ORDER BY id LIMIT 30').catch(() => [[]]); console.log('NAMA_PENGGUNA:', nm.map((r) => r.nama_pengguna).join(', '));
  const [st] = await c.query("SELECT table_name t, table_rows r FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name IN ('pengguna','sesi','kemajuan','butir_daftar_periksa','kategori_daftar_periksa','jalur_minat','tujuan','butir_pribadi','kartu_discover','pilihan_jalur') ORDER BY 1").catch(() => [[]]); console.log('BARIS PERKIRAAN:', st.map((r) => `${r.t}=${r.r}`).join(' '));
  await c.end();
})().catch((e) => { console.error('GAGAL:', e.code || e.message); process.exit(1); });
