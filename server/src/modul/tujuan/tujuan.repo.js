// Repositori `tujuan` (LANJUT_008 seri v2, diperluas Task 050). SATU-SATUNYA tempat SQL untuk tabel ini.
// Setiap query WAJIB memfilter pengguna_id: tujuan akun lain menghasilkan "tidak ditemukan", bukan kebocoran.
// Query statis, nilai lewat placeholder `?`.

const pool = require('../../db/koneksi');
const { denganKunciPengguna } = require('../../db/transaksi-pengguna');

async function daftarMilikSendiri(penggunaId) {
  const [baris] = await pool.execute(
    `SELECT id, jalur_minat_id, judul, uraian, target_pada, prioritas, status, diubah_dari_id, dibuat_pada, diubah_pada
       FROM tujuan
      WHERE pengguna_id = ?
      ORDER BY dibuat_pada, id`,
    [penggunaId]
  );
  return baris;
}

async function ambilMilikSendiri(penggunaId, tujuanId) {
  const [baris] = await pool.execute(
    `SELECT id, jalur_minat_id, judul, uraian, target_pada, prioritas, status, diubah_dari_id, dibuat_pada, diubah_pada
       FROM tujuan
      WHERE id = ? AND pengguna_id = ?
      LIMIT 1`,
    [tujuanId, penggunaId]
  );
  return baris[0] || null;
}

/** Cegah duplikasi tujuan aktif identik milik pengguna yang sama (Task 050 §6). */
async function adaAktifSamaDiKoneksi(koneksi, { penggunaId, judul, jalurMinatId = null, kecualiId = null }) {
  const [baris] = await koneksi.execute(
    `SELECT id
       FROM tujuan
      WHERE pengguna_id = ?
        AND status = 'aktif'
        AND LOWER(TRIM(judul)) = LOWER(TRIM(?))
        AND COALESCE(jalur_minat_id, '') = COALESCE(?, '')
        AND (? IS NULL OR id <> ?)
      LIMIT 1`,
    [penggunaId, judul, jalurMinatId ?? null, kecualiId, kecualiId]
  );
  return baris.length > 0;
}

async function adaAktifSama(parameter) {
  return adaAktifSamaDiKoneksi(pool, parameter);
}

/** Buat tujuan aktif secara atomik di bawah kunci akun agar permintaan serentak tidak mengganda. */
async function buatAktifJikaUnik({
  id,
  penggunaId,
  jalurMinatId = null,
  judul,
  uraian = null,
  targetPada = null,
  prioritas = false,
  waktu,
}) {
  return denganKunciPengguna(penggunaId, async (koneksi) => {
    if (await adaAktifSamaDiKoneksi(koneksi, { penggunaId, judul, jalurMinatId })) {
      return 'duplikat';
    }
    await koneksi.execute(
      `INSERT INTO tujuan
         (id, pengguna_id, jalur_minat_id, judul, uraian, target_pada, prioritas, status, diubah_dari_id, dibuat_pada, diubah_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'aktif', NULL, ?, ?)`,
      [id, penggunaId, jalurMinatId, judul, uraian, targetPada, prioritas ? 1 : 0, waktu, waktu]
    );
    return 'ok';
  });
}

/**
 * `diubahDariId` hanya boleh menunjuk tujuan milik akun yang sama. Foreign key tidak
 * memeriksa pemilik, jadi pemeriksaannya ada di sini. Mengembalikan false bila ditolak.
 */
async function buat({
  id,
  penggunaId,
  jalurMinatId = null,
  judul,
  uraian = null,
  targetPada = null,
  prioritas = false,
  status = 'aktif',
  diubahDariId = null,
  waktu,
}) {
  const [hasil] = await pool.query(
    `INSERT INTO tujuan
       (id, pengguna_id, jalur_minat_id, judul, uraian, target_pada, prioritas, status, diubah_dari_id, dibuat_pada, diubah_pada)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
       FROM DUAL
      WHERE ? IS NULL OR EXISTS (SELECT 1 FROM tujuan AS asal WHERE asal.id = ? AND asal.pengguna_id = ?)`,
    [
      id,
      penggunaId,
      jalurMinatId,
      judul,
      uraian,
      targetPada,
      prioritas ? 1 : 0,
      status,
      diubahDariId,
      waktu,
      waktu,
      diubahDariId,
      diubahDariId,
      penggunaId,
    ]
  );
  return hasil.affectedRows > 0;
}

/** Medan bernilai `undefined` berarti "jangan diubah", dibedakan dari `null` yang berarti "kosongkan". */
async function ubahMilikSendiri(penggunaId, tujuanId, { jalurMinatId, judul, uraian, targetPada, prioritas, status, waktu }) {
  const [hasil] = await pool.execute(
    `UPDATE tujuan SET
      jalur_minat_id = CASE WHEN ? THEN ? ELSE jalur_minat_id END,
      judul = CASE WHEN ? THEN ? ELSE judul END,
      uraian = CASE WHEN ? THEN ? ELSE uraian END,
      target_pada = CASE WHEN ? THEN ? ELSE target_pada END,
      prioritas = CASE WHEN ? THEN ? ELSE prioritas END,
      status = CASE WHEN ? THEN ? ELSE status END,
      diubah_pada = ?
     WHERE id = ? AND pengguna_id = ?`,
    [
      jalurMinatId !== undefined, jalurMinatId ?? null,
      judul !== undefined, judul ?? null,
      uraian !== undefined, uraian ?? null,
      targetPada !== undefined, targetPada ?? null,
      prioritas !== undefined, prioritas ? 1 : 0,
      status !== undefined, status ?? null,
      waktu,
      tujuanId,
      penggunaId,
    ]
  );
  return hasil.affectedRows > 0;
}

/**
 * Memperbarui tujuan tanpa menimpa (LANJUT_023, diperbarui Task 050):
 * versi baru dibuat dengan `diubah_dari_id`, versi lama menjadi `diubah`, dan
 * langkah pribadi (`butir_pribadi`) aktif yang menaut ke tujuan lama dipindahkan
 * ke versi terbaru dalam satu transaksi agar progres & rencana tetap relevan.
 */
async function buatVersiMilikSendiri(penggunaId, tujuanLamaId, { id, jalurMinatId, judul, uraian, targetPada, prioritas = false, waktu }) {
  return denganKunciPengguna(penggunaId, async (koneksi) => {
    const [baris] = await koneksi.execute(
      'SELECT id, status FROM tujuan WHERE id = ? AND pengguna_id = ? FOR UPDATE',
      [tujuanLamaId, penggunaId]
    );
    const lama = baris[0];
    if (!lama || lama.status !== 'aktif') {
      return lama ? 'bukan_terkini' : 'tidak_ada';
    }
    if (await adaAktifSamaDiKoneksi(koneksi, { penggunaId, judul, jalurMinatId, kecualiId: tujuanLamaId })) {
      return 'duplikat';
    }
    await koneksi.execute(
      `INSERT INTO tujuan
         (id, pengguna_id, jalur_minat_id, judul, uraian, target_pada, prioritas, status, diubah_dari_id, dibuat_pada, diubah_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'aktif', ?, ?, ?)`,
      [id, penggunaId, jalurMinatId, judul, uraian, targetPada, prioritas ? 1 : 0, tujuanLamaId, waktu, waktu]
    );
    await koneksi.execute("UPDATE tujuan SET status = 'diubah', diubah_pada = ? WHERE id = ? AND pengguna_id = ?", [
      waktu,
      tujuanLamaId,
      penggunaId,
    ]);
    await koneksi.execute(
      'UPDATE butir_pribadi SET tujuan_id = ?, diubah_pada = ? WHERE pengguna_id = ? AND tujuan_id = ? AND dihapus_pada IS NULL',
      [id, waktu, penggunaId, tujuanLamaId]
    );
    return 'ok';
  });
}

/**
 * Mengubah status tujuan terkini:
 * - 'tercapai' atau 'ditinggalkan': hanya dari 'aktif'.
 * - 'aktif' (lanjutkan lagi): gunakan `aktifkanKembaliJikaUnik` agar bebas balapan duplikasi.
 */
async function akhiriMilikSendiri(penggunaId, tujuanId, status, waktu) {
  const statusAsal = status === 'aktif' ? 'ditinggalkan' : 'aktif';
  const [hasil] = await pool.execute(
    'UPDATE tujuan SET status = ?, diubah_pada = ? WHERE id = ? AND pengguna_id = ? AND status = ?',
    [status, waktu, tujuanId, penggunaId, statusAsal]
  );
  return hasil.affectedRows > 0;
}

/** Mengaktifkan kembali tujuan 'ditinggalkan' secara atomik sembari mencegah bentrok duplikasi. */
async function aktifkanKembaliJikaUnik(penggunaId, tujuanId, waktu) {
  return denganKunciPengguna(penggunaId, async (koneksi) => {
    const [baris] = await koneksi.execute(
      'SELECT id, status, judul, jalur_minat_id FROM tujuan WHERE id = ? AND pengguna_id = ? FOR UPDATE',
      [tujuanId, penggunaId]
    );
    const lama = baris[0];
    if (!lama) return 'tidak_ada';
    if (lama.status !== 'ditinggalkan') return 'bukan_terkini';
    if (
      await adaAktifSamaDiKoneksi(koneksi, {
        penggunaId,
        judul: lama.judul,
        jalurMinatId: lama.jalur_minat_id,
        kecualiId: tujuanId,
      })
    ) {
      return 'duplikat';
    }
    const [hasil] = await koneksi.execute(
      "UPDATE tujuan SET status = 'aktif', diubah_pada = ? WHERE id = ? AND pengguna_id = ? AND status = 'ditinggalkan'",
      [waktu, tujuanId, penggunaId]
    );
    return hasil.affectedRows > 0 ? 'ok' : 'bukan_terkini';
  });
}

/** Mengubah penanda prioritas/fokus sukarela pada tujuan aktif. */
async function aturPrioritasMilikSendiri(penggunaId, tujuanId, prioritas, waktu) {
  const [hasil] = await pool.execute(
    "UPDATE tujuan SET prioritas = ?, diubah_pada = ? WHERE id = ? AND pengguna_id = ? AND status = 'aktif'",
    [prioritas ? 1 : 0, waktu, tujuanId, penggunaId]
  );
  return hasil.affectedRows > 0;
}

/** DELETE sungguhan. Butir bukti dan butir pribadi yang menunjuk tujuan ini tetap ada (`tujuan_id` NULL). */
async function hapusMilikSendiri(penggunaId, tujuanId) {
  const [hasil] = await pool.execute('DELETE FROM tujuan WHERE id = ? AND pengguna_id = ?', [tujuanId, penggunaId]);
  return hasil.affectedRows > 0;
}

module.exports = {
  daftarMilikSendiri,
  ambilMilikSendiri,
  adaAktifSama,
  buat,
  buatAktifJikaUnik,
  ubahMilikSendiri,
  buatVersiMilikSendiri,
  akhiriMilikSendiri,
  aktifkanKembaliJikaUnik,
  aturPrioritasMilikSendiri,
  hapusMilikSendiri,
};
