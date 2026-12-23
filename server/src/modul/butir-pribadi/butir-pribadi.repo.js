// Repositori `butir_pribadi` (LANJUT_034, diperluas Task 050). SATU-SATUNYA tempat SQL untuk
// tabel ini. Setiap query atas butir WAJIB memfilter pengguna_id (§8.4) —
// butir milik akun lain menghasilkan "tidak ditemukan", bukan kebocoran.
// Seluruh query statis, nilai lewat placeholder `?` (§2.2 aturan 2).

const pool = require('../../db/koneksi');
const { denganKunciPengguna } = require('../../db/transaksi-pengguna');

async function daftarMilikSendiri(penggunaId) {
  const [baris] = await pool.execute(
    `SELECT id, jenis, prodi_id, jalur_minat_id, tujuan_id, kode_templat, judul, catatan, ditunda_pada, selesai_pada, dibuat_pada, diubah_pada
       FROM butir_pribadi
      WHERE pengguna_id = ? AND dihapus_pada IS NULL
      ORDER BY dibuat_pada, id`,
    [penggunaId]
  );
  return baris;
}

/**
 * Langkah milik akun yang SEDANG berstatus selesai (`selesai_pada` terisi, belum dihapus lunak).
 * Sumber peristiwa `langkah_selesai` pada `GET /tujuan/perjalanan`. `mapel_tka` dikecualikan: butir itu
 * ditandai selesai otomatis saat dibuat, jadi bukan pencapaian siswa. Selalu memfilter pengguna_id (§8.4).
 */
async function selesaiMilikSendiri(penggunaId) {
  const [baris] = await pool.execute(
    `SELECT id, jalur_minat_id, tujuan_id, judul, selesai_pada
       FROM butir_pribadi
      WHERE pengguna_id = ? AND dihapus_pada IS NULL AND selesai_pada IS NOT NULL AND jenis <> 'mapel_tka'
      ORDER BY selesai_pada, id`,
    [penggunaId]
  );
  return baris;
}

async function ambilMilikSendiri(penggunaId, butirId) {
  const [baris] = await pool.execute(
    `SELECT id, jenis, prodi_id, jalur_minat_id, tujuan_id, kode_templat, judul, catatan, ditunda_pada, selesai_pada, dibuat_pada, diubah_pada
       FROM butir_pribadi
      WHERE id = ? AND pengguna_id = ? AND dihapus_pada IS NULL
      LIMIT 1`,
    [butirId, penggunaId]
  );
  return baris[0] || null;
}

async function ambilMenurutKunci(penggunaId, jenis, prodiId) {
  const [baris] = await pool.execute(
    `SELECT id, jenis, prodi_id, jalur_minat_id, tujuan_id, kode_templat, judul, catatan, ditunda_pada, selesai_pada, dibuat_pada, diubah_pada
       FROM butir_pribadi
      WHERE pengguna_id = ? AND jenis = ? AND prodi_id = ? AND dihapus_pada IS NULL
      LIMIT 1`,
    [penggunaId, jenis, prodiId]
  );
  return baris[0] || null;
}

async function ambilMenurutTemplat(penggunaId, kodeTemplat) {
  const [baris] = await pool.execute(
    `SELECT id, jenis, prodi_id, jalur_minat_id, tujuan_id, kode_templat, judul, catatan, ditunda_pada, selesai_pada, dibuat_pada, diubah_pada
       FROM butir_pribadi
      WHERE pengguna_id = ? AND kode_templat = ? AND dihapus_pada IS NULL
      LIMIT 1`,
    [penggunaId, kodeTemplat]
  );
  return baris[0] || null;
}

async function adaKustomSamaDiKoneksi(koneksi, { penggunaId, judul, tujuanId = null, jalurMinatId = null, kecualiId = null }) {
  const [baris] = await koneksi.execute(
    `SELECT id FROM butir_pribadi
      WHERE pengguna_id = ? AND dihapus_pada IS NULL AND jenis = 'langkah_kustom'
        AND LOWER(TRIM(judul)) = LOWER(TRIM(?))
        AND COALESCE(tujuan_id, '') = COALESCE(?, '')
        AND COALESCE(jalur_minat_id, '') = COALESCE(?, '')
        AND (? IS NULL OR id <> ?)
      LIMIT 1`,
    [penggunaId, judul, tujuanId ?? null, jalurMinatId ?? null, kecualiId, kecualiId]
  );
  return baris.length > 0;
}

async function adaKustomSama(parameter) {
  return adaKustomSamaDiKoneksi(pool, parameter);
}

async function namaProdi(prodiId) {
  const [baris] = await pool.execute('SELECT nama FROM prodi WHERE id = ? LIMIT 1', [prodiId]);
  return baris[0] ? baris[0].nama : null;
}

/** Mapel yang memang terkait prodi itu (prodi_mapel). Id lain tidak ikut kembali. */
async function mapelUntukProdi(prodiId, mapelIds) {
  const [baris] = await pool.execute(
    `SELECT m.id, m.nama
       FROM prodi_mapel pm
       JOIN mapel m ON m.id = pm.mapel_id
      WHERE pm.prodi_id = ? AND pm.mapel_id IN (?, ?)`,
    [prodiId, mapelIds[0], mapelIds[1] ?? mapelIds[0]]
  );
  return baris;
}

/**
 * Buat atau perbarui butir bawaan prodi (pengguna, jenis, prodi), termasuk menghidupkan
 * kembali butir yang sebelumnya dihapus lunak.
 */
async function simpan({
  id,
  penggunaId,
  jenis,
  prodiId,
  jalurMinatId,
  tujuanId,
  judul,
  catatan,
  tandaiSelesai,
  waktu,
}) {
  const ubahTujuan = tujuanId !== undefined;
  const ubahCatatan = catatan !== undefined;
  await pool.execute(
    `INSERT INTO butir_pribadi
       (id, pengguna_id, jenis, prodi_id, jalur_minat_id, tujuan_id, judul, catatan, selesai_pada, dibuat_pada, diubah_pada)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       jalur_minat_id = COALESCE(jalur_minat_id, ?),
       tujuan_id = CASE WHEN ? THEN ? WHEN dihapus_pada IS NOT NULL THEN ? ELSE tujuan_id END,
       catatan = CASE WHEN ? THEN ? WHEN dihapus_pada IS NOT NULL THEN ? ELSE catatan END,
       selesai_pada = CASE WHEN ? THEN ? WHEN dihapus_pada IS NOT NULL THEN NULL ELSE selesai_pada END,
       ditunda_pada = CASE WHEN ? OR dihapus_pada IS NOT NULL THEN NULL ELSE ditunda_pada END,
       dibuat_pada = CASE WHEN dihapus_pada IS NOT NULL THEN ? ELSE dibuat_pada END,
       judul = ?,
       diubah_pada = ?,
       dihapus_pada = NULL`,
    [
      id, penggunaId, jenis, prodiId, jalurMinatId ?? null, tujuanId ?? null, judul, catatan ?? null,
      tandaiSelesai ? waktu : null, waktu, waktu,
      jalurMinatId ?? null,
      ubahTujuan, tujuanId ?? null, tujuanId ?? null,
      ubahCatatan, catatan ?? null, catatan ?? null,
      tandaiSelesai, waktu,
      tandaiSelesai,
      waktu,
      judul,
      waktu,
    ]
  );
}

/** Simpan atau hidupkan ulang langkah terkurasi jalur berdasarkan (pengguna_id, kode_templat). */
async function simpanTemplat({ id, penggunaId, jalurMinatId, tujuanId, kodeTemplat, judul, catatan, waktu }) {
  const ubahJalur = jalurMinatId !== undefined;
  const ubahTujuan = tujuanId !== undefined;
  const ubahCatatan = catatan !== undefined;
  await pool.execute(
    `INSERT INTO butir_pribadi
       (id, pengguna_id, jenis, prodi_id, jalur_minat_id, tujuan_id, kode_templat, judul, catatan, dibuat_pada, diubah_pada)
     VALUES (?, ?, 'langkah_jalur', NULL, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       jalur_minat_id = CASE WHEN ? THEN ? WHEN dihapus_pada IS NOT NULL THEN ? ELSE jalur_minat_id END,
       tujuan_id = CASE WHEN ? THEN ? WHEN dihapus_pada IS NOT NULL THEN ? ELSE tujuan_id END,
       judul = ?,
       catatan = CASE WHEN ? THEN ? WHEN dihapus_pada IS NOT NULL THEN ? ELSE catatan END,
       selesai_pada = CASE WHEN dihapus_pada IS NOT NULL THEN NULL ELSE selesai_pada END,
       ditunda_pada = CASE WHEN dihapus_pada IS NOT NULL THEN NULL ELSE ditunda_pada END,
       dibuat_pada = CASE WHEN dihapus_pada IS NOT NULL THEN ? ELSE dibuat_pada END,
       diubah_pada = ?,
       dihapus_pada = NULL`,
    [
      id, penggunaId, jalurMinatId ?? null, tujuanId ?? null, kodeTemplat, judul, catatan ?? null, waktu, waktu,
      ubahJalur, jalurMinatId ?? null, jalurMinatId ?? null,
      ubahTujuan, tujuanId ?? null, tujuanId ?? null,
      judul,
      ubahCatatan, catatan ?? null, catatan ?? null,
      waktu,
      waktu,
    ]
  );
}

async function buatKustom({ id, penggunaId, jalurMinatId = null, tujuanId = null, judul, catatan = null, waktu }) {
  await pool.execute(
    `INSERT INTO butir_pribadi
       (id, pengguna_id, jenis, prodi_id, jalur_minat_id, tujuan_id, kode_templat, judul, catatan, dibuat_pada, diubah_pada)
     VALUES (?, ?, 'langkah_kustom', NULL, ?, ?, NULL, ?, ?, ?, ?)`,
    [id, penggunaId, jalurMinatId, tujuanId, judul, catatan, waktu, waktu]
  );
}

async function buatKustomJikaBelumAda({ id, penggunaId, jalurMinatId = null, tujuanId = null, judul, catatan = null, waktu }) {
  return denganKunciPengguna(penggunaId, async (koneksi) => {
    if (await adaKustomSamaDiKoneksi(koneksi, { penggunaId, judul, tujuanId, jalurMinatId })) {
      return 'duplikat';
    }
    await koneksi.execute(
      `INSERT INTO butir_pribadi
         (id, pengguna_id, jenis, prodi_id, jalur_minat_id, tujuan_id, kode_templat, judul, catatan, dibuat_pada, diubah_pada)
       VALUES (?, ?, 'langkah_kustom', NULL, ?, ?, NULL, ?, ?, ?, ?)`,
      [id, penggunaId, jalurMinatId, tujuanId, judul, catatan, waktu, waktu]
    );
    return 'ok';
  });
}

async function ubahDenganCekKustom(penggunaId, butirId, { judul, jalurMinatId, tujuanId, catatan, waktu }) {
  return denganKunciPengguna(penggunaId, async (koneksi) => {
    const [baris] = await koneksi.execute(
      `SELECT id, jenis, judul, jalur_minat_id, tujuan_id
         FROM butir_pribadi
        WHERE id = ? AND pengguna_id = ? AND dihapus_pada IS NULL
        FOR UPDATE`,
      [butirId, penggunaId]
    );
    const lama = baris[0];
    if (!lama) return 'tidak_ada';
    if (lama.jenis === 'langkah_kustom') {
      const judulBerikut = judul !== undefined ? judul : lama.judul;
      const jalurBerikut = jalurMinatId !== undefined ? jalurMinatId : lama.jalur_minat_id;
      const tujuanBerikut = tujuanId !== undefined ? tujuanId : lama.tujuan_id;
      if (
        await adaKustomSamaDiKoneksi(koneksi, {
          penggunaId,
          judul: judulBerikut,
          tujuanId: tujuanBerikut,
          jalurMinatId: jalurBerikut,
          kecualiId: butirId,
        })
      ) {
        return 'duplikat';
      }
    }
    await koneksi.execute(
      `UPDATE butir_pribadi SET
        judul = CASE WHEN ? THEN ? ELSE judul END,
        jalur_minat_id = CASE WHEN ? THEN ? ELSE jalur_minat_id END,
        tujuan_id = CASE WHEN ? THEN ? ELSE tujuan_id END,
        catatan = CASE WHEN ? THEN ? ELSE catatan END,
        diubah_pada = ?
       WHERE id = ? AND pengguna_id = ? AND dihapus_pada IS NULL`,
      [
        judul !== undefined, judul ?? null,
        jalurMinatId !== undefined, jalurMinatId ?? null,
        tujuanId !== undefined, tujuanId ?? null,
        catatan !== undefined, catatan ?? null,
        waktu,
        butirId,
        penggunaId,
      ]
    );
    return 'ok';
  });
}

async function ubahMilikSendiri(penggunaId, butirId, { judul, jalurMinatId, tujuanId, catatan, waktu }) {
  const [hasil] = await pool.execute(
    `UPDATE butir_pribadi SET
      judul = CASE WHEN ? THEN ? ELSE judul END,
      jalur_minat_id = CASE WHEN ? THEN ? ELSE jalur_minat_id END,
      tujuan_id = CASE WHEN ? THEN ? ELSE tujuan_id END,
      catatan = CASE WHEN ? THEN ? ELSE catatan END,
      diubah_pada = ?
     WHERE id = ? AND pengguna_id = ? AND dihapus_pada IS NULL`,
    [
      judul !== undefined, judul ?? null,
      jalurMinatId !== undefined, jalurMinatId ?? null,
      tujuanId !== undefined, tujuanId ?? null,
      catatan !== undefined, catatan ?? null,
      waktu,
      butirId,
      penggunaId,
    ]
  );
  return hasil.affectedRows > 0;
}

/** `selesaiPada` null = batal centang — baris tetap ada (pola kemajuan, §6.4). */
async function aturSelesaiMilikSendiri(penggunaId, butirId, selesaiPada, waktu) {
  const [hasil] = await pool.execute(
    `UPDATE butir_pribadi SET
      selesai_pada = ?,
      ditunda_pada = CASE WHEN ? THEN NULL ELSE ditunda_pada END,
      diubah_pada = ?
     WHERE id = ? AND pengguna_id = ? AND dihapus_pada IS NULL`,
    [selesaiPada, selesaiPada !== null, waktu, butirId, penggunaId]
  );
  return hasil.affectedRows > 0;
}

/** Tunda sementara atau aktifkan kembali langkah tanpa menghapus jejak. */
async function aturTundaMilikSendiri(penggunaId, butirId, ditundaPada, waktu) {
  const [hasil] = await pool.execute(
    `UPDATE butir_pribadi SET
      ditunda_pada = ?,
      selesai_pada = CASE WHEN ? THEN NULL ELSE selesai_pada END,
      diubah_pada = ?
     WHERE id = ? AND pengguna_id = ? AND dihapus_pada IS NULL`,
    [ditundaPada, ditundaPada !== null, waktu, butirId, penggunaId]
  );
  return hasil.affectedRows > 0;
}

/** Hapus lunak. WHERE id = ? AND pengguna_id = ? (pola kartu, §6.4). */
async function hapusLunakMilikSendiri(penggunaId, butirId, waktu) {
  const [hasil] = await pool.execute(
    `UPDATE butir_pribadi SET dihapus_pada = ?, diubah_pada = ?
      WHERE id = ? AND pengguna_id = ? AND dihapus_pada IS NULL`,
    [waktu, waktu, butirId, penggunaId]
  );
  return hasil.affectedRows > 0;
}

module.exports = {
  daftarMilikSendiri,
  selesaiMilikSendiri,
  ambilMilikSendiri,
  ambilMenurutKunci,
  ambilMenurutTemplat,
  adaKustomSama,
  namaProdi,
  mapelUntukProdi,
  simpan,
  simpanTemplat,
  buatKustom,
  buatKustomJikaBelumAda,
  ubahDenganCekKustom,
  ubahMilikSendiri,
  aturSelesaiMilikSendiri,
  aturTundaMilikSendiri,
  hapusLunakMilikSendiri,
};
