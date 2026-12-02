// Skema zod butir pribadi (LANJUT_034, diperluas Task 050).
// Daftar putih ketat: jenis dibatasi empat tipe terdefinisi, dan judul langkah
// bawaan (mapel_tka, riset_kampus) tetap disusun server (§8.3).

const { z } = require('zod');
const { POLA_UUID } = require('../butir-bukti/butir-bukti.skema');

const prodiId = z.string().trim().min(1).max(64);
const jalurIdOpsional = z.string().trim().min(1).max(64).nullable().optional();
const tujuanIdOpsional = z.string().trim().regex(POLA_UUID, 'ID tujuan tidak valid.').nullable().optional();
const catatanOpsional = z
  .string()
  .trim()
  .max(500)
  .nullable()
  .optional()
  .transform((v) => (v === '' ? null : v));

const simpanSkema = z.discriminatedUnion('jenis', [
  z.object({
    jenis: z.literal('mapel_tka'),
    prodi_id: prodiId,
    // Saran Pilih Mapel = dua mapel berbobot tertinggi; satu kalau prodi
    // hanya punya satu mapel pendukung.
    mapel_ids: z
      .array(z.string().trim().min(1).max(64))
      .min(1)
      .max(2)
      .refine((ids) => new Set(ids).size === ids.length, 'Mapel tidak boleh kembar.'),
    tujuan_id: tujuanIdOpsional,
    catatan: catatanOpsional,
  }),
  z.object({
    jenis: z.literal('riset_kampus'),
    prodi_id: prodiId,
    tujuan_id: tujuanIdOpsional,
    catatan: catatanOpsional,
  }),
  z.object({
    jenis: z.literal('langkah_jalur'),
    kode_templat: z.string().trim().min(1).max(64),
    judul: z.string().trim().min(1).max(200),
    jalur_minat_id: jalurIdOpsional,
    tujuan_id: tujuanIdOpsional,
    catatan: catatanOpsional,
  }),
  z.object({
    jenis: z.literal('langkah_kustom'),
    judul: z.string().trim().min(1).max(200),
    jalur_minat_id: jalurIdOpsional,
    tujuan_id: tujuanIdOpsional,
    catatan: catatanOpsional,
  }),
]);

const ubahButirSkema = z
  .object({
    judul: z.string().trim().min(1).max(200).optional(),
    jalur_minat_id: jalurIdOpsional,
    tujuan_id: tujuanIdOpsional,
    catatan: catatanOpsional,
  })
  .refine((d) => Object.keys(d).length > 0, 'Isi minimal satu perubahan langkah.');

module.exports = { simpanSkema, ubahButirSkema };
