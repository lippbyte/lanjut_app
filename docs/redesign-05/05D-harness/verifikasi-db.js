// Verifikasi persistensi: HANYA SELECT. Memakai kredensial dari server/.env tanpa mencetaknya. Hash/token tidak dipilih.
const APP = 'D:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App/server';
require(APP + '/node_modules/dotenv').config({ path: APP + '/.env' });
const mysql = require(APP + '/node_modules/mysql2/promise');
const nama = process.argv[2];
(async () => {
  const c = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });
  const q = async (sql, p = []) => (await c.query(sql, p))[0];
  const [u] = await q('SELECT id, kelas, jenis_sekolah, status FROM pengguna WHERE nama_pengguna = ?', [nama]);
  if (!u) { console.log('AKUN TIDAK ADA'); process.exit(2); }
  const id = u.id;
  const out = {
    db: (await q('SELECT DATABASE() db'))[0].db,
    pengguna: { kelas: u.kelas, jenis_sekolah: u.jenis_sekolah, status: u.status },
    persetujuan: await q('SELECT jenis, versi, status, sumber FROM persetujuan WHERE pengguna_id = ? ORDER BY id', [id]),
    pengguna_jalur_minat: await q('SELECT * FROM pengguna_jalur_minat WHERE pengguna_id = ?', [id]),
    tujuan: await q('SELECT id, jalur_minat_id, judul, status, diubah_dari_id IS NOT NULL AS hasil_revisi FROM tujuan WHERE pengguna_id = ? ORDER BY dibuat_pada', [id]),
    butir_pribadi: await q('SELECT id, jenis, kode_templat, tujuan_id IS NOT NULL AS terkait_tujuan, judul, selesai_pada IS NOT NULL AS selesai, dihapus_pada IS NOT NULL AS dihapus FROM butir_pribadi WHERE pengguna_id = ? ORDER BY dibuat_pada', [id]),
    kemajuan: await q('SELECT butir_id, selesai_pada IS NOT NULL AS selesai FROM kemajuan WHERE pengguna_id = ?', [id]),
    sesi_aktif_jumlah: (await q('SELECT COUNT(*) n FROM sesi_pengguna WHERE pengguna_id = ?', [id]))[0].n,
  };
  console.log(JSON.stringify(out, (k, v) => (typeof v === 'bigint' ? Number(v) : v), 1));
  await c.end();
})().catch((e) => { console.error('GAGAL:', e.code || e.message); process.exit(1); });
