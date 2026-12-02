// Rute `butir-pribadi` — butir / langkah pribadi milik akun (LANJUT_034, diperluas Task 050),
// seluruhnya wajib login (§4.5).
//
//   GET    /                daftar butir milik sendiri
//   POST   /                simpan mapel_tka, riset_kampus, langkah_jalur, atau langkah_kustom
//   PATCH  /:id             ubah catatan, kaitan jalur/tujuan, atau judul langkah_kustom
//   PUT    /:id/selesai     centang selesai (otomatis melepas status tunda)
//   DELETE /:id/selesai     batal centang (selesai_pada NULL, baris tetap)
//   PUT    /:id/tunda       tunda sementara (melepas centang selesai bila ada)
//   DELETE /:id/tunda       aktifkan kembali dari tunda
//   DELETE /:id             hapus butir (hapus lunak)

const express = require('express');
const wajibLogin = require('../../middleware/wajibLogin');
const { validasiBody } = require('../../middleware/validasi');
const { POLA_UUID } = require('../butir-bukti/butir-bukti.skema');
const { simpanSkema, ubahButirSkema } = require('./butir-pribadi.skema');
const { GalatApi, sukses } = require('../../util/respons');
const layanan = require('./butir-pribadi.layanan');

const router = express.Router();

router.use(wajibLogin);

router.param('id', (req, res, next, nilai) =>
  POLA_UUID.test(nilai) ? next() : next(new GalatApi('TIDAK_DITEMUKAN', 'Butir daftar periksa tidak ditemukan.'))
);

const tangani = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

router.get('/', tangani(async (req, res) => sukses(res, await layanan.daftar(req.pengguna.id))));
router.post(
  '/',
  validasiBody(simpanSkema),
  tangani(async (req, res) => {
    const { butir, baru } = await layanan.simpan(req.pengguna.id, req.body);
    sukses(res, butir, undefined, baru ? 201 : 200);
  })
);
router.patch(
  '/:id',
  validasiBody(ubahButirSkema),
  tangani(async (req, res) => sukses(res, await layanan.ubah(req.pengguna.id, req.params.id, req.body)))
);
router.put(
  '/:id/selesai',
  tangani(async (req, res) => sukses(res, await layanan.aturSelesai(req.pengguna.id, req.params.id, true)))
);
router.delete(
  '/:id/selesai',
  tangani(async (req, res) => sukses(res, await layanan.aturSelesai(req.pengguna.id, req.params.id, false)))
);
router.put(
  '/:id/tunda',
  tangani(async (req, res) => sukses(res, await layanan.aturTunda(req.pengguna.id, req.params.id, true)))
);
router.delete(
  '/:id/tunda',
  tangani(async (req, res) => sukses(res, await layanan.aturTunda(req.pengguna.id, req.params.id, false)))
);
router.delete(
  '/:id',
  tangani(async (req, res) => {
    await layanan.hapus(req.pengguna.id, req.params.id);
    sukses(res, { dihapus: true });
  })
);

module.exports = router;
