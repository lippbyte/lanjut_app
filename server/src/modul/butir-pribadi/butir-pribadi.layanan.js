// Aturan bisnis butir pribadi / langkah persiapan milik akun (LANJUT_034, diperluas Task 050).
// Tidak ada SQL di sini — hanya memanggil repositori.

const { buatUuid } = require('../../util/id');
const { sekarangUntukDb, keIso } = require('../../util/waktu');
const { GalatApi } = require('../../util/respons');
const repo = require('./butir-pribadi.repo');
const tujuanRepo = require('../tujuan/tujuan.repo');
const { pastikanJalurTersedia, idJalurTersedia, samarkanJalur } = require('../jalur-minat/jalur-minat.layanan');

const KATEGORI_DASAR = {
  mapel_tka: { kategori_id: 'pendaftaran', kategori_nama: 'Pendaftaran' },
  riset_kampus: { kategori_id: 'riset-kampus', kategori_nama: 'Riset Kampus' },
};

const KATEGORI_JALUR = {
  melanjutkan: { kategori_id: 'jalur-melanjutkan', kategori_nama: 'Melanjutkan Pendidikan' },
  bekerja: { kategori_id: 'jalur-bekerja', kategori_nama: 'Bekerja' },
  wirausaha: { kategori_id: 'jalur-wirausaha', kategori_nama: 'Wirausaha' },
};

const KATEGORI_PRIBADI = { kategori_id: 'langkah-pribadi', kategori_nama: 'Langkah Pribadi' };

const tidakDitemukan = () => new GalatApi('TIDAK_DITEMUKAN', 'Butir daftar periksa tidak ditemukan.');

function tentukanKategori(jenis, jalurMinatIdTersamar) {
  if (KATEGORI_DASAR[jenis]) return KATEGORI_DASAR[jenis];
  return (jalurMinatIdTersamar && KATEGORI_JALUR[jalurMinatIdTersamar]) || KATEGORI_PRIBADI;
}

function bentukButir(baris, tersedia) {
  const jalur = samarkanJalur(baris.jalur_minat_id, tersedia);
  return {
    id: baris.id,
    jenis: baris.jenis,
    prodi_id: baris.prodi_id,
    ...jalur,
    tujuan_id: baris.tujuan_id ?? null,
    kode_templat: baris.kode_templat ?? null,
    judul: baris.judul,
    catatan: baris.catatan ?? null,
    ...tentukanKategori(baris.jenis, jalur.jalur_minat_id),
    selesai_pada: keIso(baris.selesai_pada),
    ditunda_pada: keIso(baris.ditunda_pada),
    dibuat_pada: keIso(baris.dibuat_pada),
  };
}

async function daftar(penggunaId) {
  const [baris, tersedia] = await Promise.all([repo.daftarMilikSendiri(penggunaId), idJalurTersedia()]);
  return baris.map((b) => bentukButir(b, tersedia));
}

/** Judul disusun dari data server untuk butir prodi — kalimatnya sama dengan PWA. */
async function susunJudulProdi({ jenis, prodi_id, mapel_ids }) {
  const prodi = await repo.namaProdi(prodi_id);
  if (!prodi) {
    throw new GalatApi('VALIDASI_GAGAL', 'Prodi tidak ditemukan.', { prodi_id: 'tidak ditemukan' });
  }
  if (jenis === 'riset_kampus') return `Cari tahu lebih lanjut soal ${prodi}`;

  const terkait = await repo.mapelUntukProdi(prodi_id, mapel_ids);
  const nama = mapel_ids.map((id) => terkait.find((m) => m.id === id)?.nama);
  if (nama.some((n) => !n)) {
    throw new GalatApi('VALIDASI_GAGAL', 'Mapel tidak cocok dengan prodi.', { mapel_ids: 'tidak cocok dengan prodi' });
  }
  return `Pilih ${nama.join(' & ')} sebagai mapel TKA — untuk ${prodi}`;
}

/** Validasi K37 untuk jalur + kepemilikan & status aktif tujuan bila dikirim. */
async function validasiKaitan(penggunaId, { jalur_minat_id, tujuan_id }) {
  if (jalur_minat_id !== undefined && jalur_minat_id !== null) {
    await pastikanJalurTersedia(jalur_minat_id);
  }
  if (tujuan_id === undefined || tujuan_id === null) return null;
  const tujuan = await tujuanRepo.ambilMilikSendiri(penggunaId, tujuan_id);
  if (!tujuan) {
    throw new GalatApi('TIDAK_DITEMUKAN', 'Tujuan tidak ditemukan.');
  }
  if (tujuan.status !== 'aktif') {
    throw new GalatApi('TUJUAN_BUKAN_TERKINI', 'Tujuan ini sudah berakhir atau diperbarui. Pilih tujuan aktif.');
  }
  return tujuan;
}

/**
 * Simpan langkah pribadi:
 * - mapel_tka / riset_kampus: terikat prodi (kompatibel APK 1.0.0+)
 * - langkah_jalur: saran langkah terkurasi per jalur (unik per kode_templat)
 * - langkah_kustom: langkah pribadi bebas terikat jalur dan/atau tujuan
 */
async function simpan(penggunaId, masukan) {
  const [tujuanTerkait, tersedia] = await Promise.all([
    validasiKaitan(penggunaId, masukan),
    idJalurTersedia(),
  ]);
  const waktu = sekarangUntukDb();

  if (masukan.jenis === 'langkah_jalur') {
    const jalurMinatId =
      masukan.jalur_minat_id !== undefined ? masukan.jalur_minat_id : tujuanTerkait?.jalur_minat_id;
    const sudahAda = await repo.ambilMenurutTemplat(penggunaId, masukan.kode_templat);
    await repo.simpanTemplat({
      id: buatUuid(),
      penggunaId,
      jalurMinatId,
      tujuanId: masukan.tujuan_id,
      kodeTemplat: masukan.kode_templat,
      judul: masukan.judul,
      catatan: masukan.catatan,
      waktu,
    });
    const baris = await repo.ambilMenurutTemplat(penggunaId, masukan.kode_templat);
    return { butir: bentukButir(baris, tersedia), baru: !sudahAda };
  }

  if (masukan.jenis === 'langkah_kustom') {
    const jalurMinatId =
      masukan.jalur_minat_id !== undefined ? masukan.jalur_minat_id : tujuanTerkait?.jalur_minat_id ?? null;
    const tujuanId = masukan.tujuan_id ?? null;
    const id = buatUuid();
    const hasil = await repo.buatKustomJikaBelumAda({
      id,
      penggunaId,
      jalurMinatId,
      tujuanId,
      judul: masukan.judul,
      catatan: masukan.catatan ?? null,
      waktu,
    });
    if (hasil === 'duplikat') {
      throw new GalatApi('LANGKAH_SUDAH_ADA', 'Langkah yang sama sudah ada pada tujuan atau jalur ini.', {
        judul: 'sudah ada',
      });
    }
    const baris = await repo.ambilMilikSendiri(penggunaId, id);
    return { butir: bentukButir(baris, tersedia), baru: true };
  }

  const judul = await susunJudulProdi(masukan);
  const sudahAda = await repo.ambilMenurutKunci(penggunaId, masukan.jenis, masukan.prodi_id);
  await repo.simpan({
    id: buatUuid(),
    penggunaId,
    jenis: masukan.jenis,
    prodiId: masukan.prodi_id,
    jalurMinatId: tersedia.has('melanjutkan') ? 'melanjutkan' : null,
    tujuanId: masukan.tujuan_id,
    judul,
    catatan: masukan.catatan,
    tandaiSelesai: masukan.jenis === 'mapel_tka',
    waktu,
  });
  const baris = await repo.ambilMenurutKunci(penggunaId, masukan.jenis, masukan.prodi_id);
  return { butir: bentukButir(baris, tersedia), baru: !sudahAda };
}

async function ubah(penggunaId, butirId, masukan) {
  const lama = await repo.ambilMilikSendiri(penggunaId, butirId);
  if (!lama) throw tidakDitemukan();
  if (masukan.judul !== undefined && lama.jenis !== 'langkah_kustom') {
    throw new GalatApi('VALIDASI_GAGAL', 'Judul langkah bawaan tidak bisa diubah langsung.', {
      judul: 'hanya untuk langkah kustom',
    });
  }
  await validasiKaitan(penggunaId, masukan);

  const hasil = await repo.ubahDenganCekKustom(penggunaId, butirId, {
    judul: masukan.judul,
    jalurMinatId: masukan.jalur_minat_id,
    tujuanId: masukan.tujuan_id,
    catatan: masukan.catatan,
    waktu: sekarangUntukDb(),
  });
  if (hasil === 'tidak_ada') throw tidakDitemukan();
  if (hasil === 'duplikat') {
    throw new GalatApi('LANGKAH_SUDAH_ADA', 'Langkah yang sama sudah ada pada tujuan atau jalur ini.', {
      judul: 'sudah ada',
    });
  }
  const [baris, tersedia] = await Promise.all([repo.ambilMilikSendiri(penggunaId, butirId), idJalurTersedia()]);
  return bentukButir(baris, tersedia);
}

/** 404 (bukan 403) untuk butir milik akun lain — §8.4. */
async function aturSelesai(penggunaId, butirId, selesai) {
  const waktu = sekarangUntukDb();
  const berhasil = await repo.aturSelesaiMilikSendiri(penggunaId, butirId, selesai ? waktu : null, waktu);
  if (!berhasil) throw tidakDitemukan();
  const [baris, tersedia] = await Promise.all([repo.ambilMilikSendiri(penggunaId, butirId), idJalurTersedia()]);
  return bentukButir(baris, tersedia);
}

async function aturTunda(penggunaId, butirId, ditunda) {
  const waktu = sekarangUntukDb();
  const berhasil = await repo.aturTundaMilikSendiri(penggunaId, butirId, ditunda ? waktu : null, waktu);
  if (!berhasil) throw tidakDitemukan();
  const [baris, tersedia] = await Promise.all([repo.ambilMilikSendiri(penggunaId, butirId), idJalurTersedia()]);
  return bentukButir(baris, tersedia);
}

async function hapus(penggunaId, butirId) {
  const berhasil = await repo.hapusLunakMilikSendiri(penggunaId, butirId, sekarangUntukDb());
  if (!berhasil) throw tidakDitemukan();
}

module.exports = { daftar, simpan, ubah, aturSelesai, aturTunda, hapus };
