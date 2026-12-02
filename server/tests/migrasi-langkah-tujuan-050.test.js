// Task 050: migrasi 034_langkah_tujuan_inklusif.sql naik & turun pada DB bersih dan DB berisi.
// Memakai database terisolasi agar tidak mengganggu tes paralel di DB uji utama.

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mysql = require('mysql2/promise');
const env = require('../src/config/env');
const pool = require('../src/db/koneksi');
const { jalankanSatu, pastikanTabelMigrasi, daftarBerkasMigrasi } = require('../src/db/jalankan-migrasi');
const { turunkanSatu } = require('../src/db/turunkan-migrasi');

const NAMA = '034_langkah_tujuan_inklusif.sql';
const DB_UJI = `${env.DB_NAME}_migrasi_050`;
const dasar = { host: env.DB_HOST, port: env.DB_PORT, user: env.DB_USER, password: env.DB_PASSWORD };

const ID_PENGGUNA = '11111111-1111-4111-8111-111111111111';
const ID_TUJUAN = '22222222-2222-4222-8222-222222222222';
const ID_BUTIR_LAMA = '33333333-3333-4333-8333-333333333333';
const ID_BUTIR_BARU = '44444444-4444-4444-8444-444444444444';
const WAKTU = '2026-11-20 08:00:00';

let admin;
let c;

before(async () => {
  admin = await mysql.createConnection(dasar);
  await admin.query('DROP DATABASE IF EXISTS ??', [DB_UJI]);
  await admin.query('CREATE DATABASE ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci', [DB_UJI]);
  c = await mysql.createConnection({ ...dasar, database: DB_UJI, dateStrings: true });
  await pastikanTabelMigrasi(c);
  for (const nama of daftarBerkasMigrasi().filter((n) => n < NAMA)) await jalankanSatu(c, nama);
});

after(async () => {
  try {
    await c.end();
    await admin.query('DROP DATABASE IF EXISTS ??', [DB_UJI]);
  } finally {
    await admin.end();
    await pool.end();
  }
});

async function kolom(tabel) {
  const [baris] = await c.query(
    `SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION`,
    [DB_UJI, tabel]
  );
  return baris;
}

test('DB bersih: naik menambah kolom/FK 034 dengan aman, turun mengembalikan skema awal', async () => {
  const butirAwal = await kolom('butir_pribadi');
  const tujuanAwal = await kolom('tujuan');

  await jalankanSatu(c, NAMA);

  const butirSesudah = await kolom('butir_pribadi');
  const tujuanSesudah = await kolom('tujuan');
  const jenis = butirSesudah.find((k) => k.COLUMN_NAME === 'jenis');
  const prodi = butirSesudah.find((k) => k.COLUMN_NAME === 'prodi_id');
  assert.equal(jenis.COLUMN_TYPE, "enum('mapel_tka','riset_kampus','langkah_jalur','langkah_kustom')");
  assert.equal(prodi.IS_NULLABLE, 'YES');
  for (const k of ['jalur_minat_id', 'tujuan_id', 'kode_templat', 'catatan', 'ditunda_pada']) {
    assert.ok(butirSesudah.some((x) => x.COLUMN_NAME === k), `kolom ${k} harus ada`);
  }
  const prioritas = tujuanSesudah.find((k) => k.COLUMN_NAME === 'prioritas');
  assert.equal(prioritas.COLUMN_TYPE, 'tinyint(1)');
  assert.equal(prioritas.COLUMN_DEFAULT, '0');

  await turunkanSatu(c, NAMA);
  assert.deepEqual(await kolom('butir_pribadi'), butirAwal);
  assert.deepEqual(await kolom('tujuan'), tujuanAwal);
  const [catat] = await c.query('SELECT nama FROM _migrasi WHERE nama = ?', [NAMA]);
  assert.equal(catat.length, 0);
});

test('DB berisi: backfill aman pada butir_pribadi lama, langkah non-prodi valid, dan rollback aman', async () => {
  await c.query("INSERT INTO prodi (id, nama, rumpun, pemilik, asal) VALUES ('informatika', 'Informatika', 'Teknologi', 'tim', 'uji')");
  await c.query(
    "INSERT INTO pengguna (id, nama_pengguna, kata_sandi_hash, kelas, dibuat_pada) VALUES (?, 'siswa_050', 'x', '12', ?)",
    [ID_PENGGUNA, WAKTU]
  );
  await c.query(
    "INSERT INTO jalur_minat (id, nama, deskripsi_singkat, status_teks, urutan, pemilik, asal) VALUES ('melanjutkan', 'Melanjutkan Pendidikan', 'Kuliah.', 'disetujui', 1, 'tim', 'uji'), ('bekerja', 'Bekerja', 'Kerja.', 'disetujui', 2, 'tim', 'uji')"
  );
  await c.query(
    "INSERT INTO tujuan (id, pengguna_id, jalur_minat_id, judul, status, dibuat_pada, diubah_pada) VALUES (?, ?, 'bekerja', 'Kerja di bengkel', 'aktif', ?, ?)",
    [ID_TUJUAN, ID_PENGGUNA, WAKTU, WAKTU]
  );
  await c.query(
    "INSERT INTO butir_pribadi (id, pengguna_id, jenis, prodi_id, judul, dibuat_pada, diubah_pada) VALUES (?, ?, 'riset_kampus', 'informatika', 'Cari tahu lebih lanjut soal Informatika', ?, ?)",
    [ID_BUTIR_LAMA, ID_PENGGUNA, WAKTU, WAKTU]
  );

  await jalankanSatu(c, NAMA);

  const [[lama]] = await c.query('SELECT * FROM butir_pribadi WHERE id = ?', [ID_BUTIR_LAMA]);
  assert.equal(lama.jalur_minat_id, 'melanjutkan', 'backfill butir prodi lama');
  assert.equal(lama.tujuan_id, null);

  // Langkah jalur & langkah kustom tanpa prodi_id (prodi_id NULL) sah disimpan.
  await c.query(
    "INSERT INTO butir_pribadi (id, pengguna_id, jenis, prodi_id, jalur_minat_id, tujuan_id, kode_templat, judul, catatan, dibuat_pada, diubah_pada) VALUES (?, ?, 'langkah_jalur', NULL, 'bekerja', ?, 'kerja-cv-sederhana', 'Susun daftar keterampilan', 'Fokus praktik bengkel', ?, ?)",
    [ID_BUTIR_BARU, ID_PENGGUNA, ID_TUJUAN, WAKTU, WAKTU]
  );
  const [[baru]] = await c.query('SELECT * FROM butir_pribadi WHERE id = ?', [ID_BUTIR_BARU]);
  assert.equal(baru.prodi_id, null);
  assert.equal(baru.tujuan_id, ID_TUJUAN);

  // Hapus tujuan mengatur tujuan_id menjadi NULL (ON DELETE SET NULL).
  await c.query('DELETE FROM tujuan WHERE id = ?', [ID_TUJUAN]);
  const [[setelahHapusTujuan]] = await c.query('SELECT tujuan_id FROM butir_pribadi WHERE id = ?', [ID_BUTIR_BARU]);
  assert.equal(setelahHapusTujuan.tujuan_id, null);

  // Turun membersihkan baris non-prodi dan menjaga butir lama tetap utuh.
  await turunkanSatu(c, NAMA);
  const [semuaLama] = await c.query('SELECT id, jenis, prodi_id, judul FROM butir_pribadi');
  assert.deepEqual(
    semuaLama.map((r) => ({ ...r })),
    [{ id: ID_BUTIR_LAMA, jenis: 'riset_kampus', prodi_id: 'informatika', judul: 'Cari tahu lebih lanjut soal Informatika' }]
  );

  // Naik kembali setelah turun tetap berhasil tanpa galat.
  await jalankanSatu(c, NAMA);
  const [[pulih]] = await c.query('SELECT jalur_minat_id FROM butir_pribadi WHERE id = ?', [ID_BUTIR_LAMA]);
  assert.equal(pulih.jalur_minat_id, 'melanjutkan');
});
