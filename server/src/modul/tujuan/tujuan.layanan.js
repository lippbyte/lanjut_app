// Aturan Tujuan Saya (LANJUT_023 seri v2, diperluas Task 050).
// - Memperbarui tujuan selalu membuat versi baru (`diubah_dari_id`), versi lama menjadi `diubah`
//   dan tetap tersimpan; langkah pribadi aktif ikut tersambung ke versi terbaru.
// - Duplikasi identik tujuan aktif ditolak (`409 TUJUAN_SUDAH_ADA`).
// - `pengguna.prodi_tujuan` (medan API `prodi_impian`) tetap opsional di Data Akun / Akun & Privasi.
// - Perjalanan: babak jalur, versi tujuan, dan penyelesaian langkah pribadi disusun menurut waktu.
//   Peristiwa `langkah_selesai` dihitung dari `butir_pribadi.selesai_pada` SAAT INI (bukan log permanen):
//   batal centang atau hapus langkah menghilangkan peristiwanya, selesai ulang memberi satu entri baru.

const { GalatApi } = require('../../util/respons');
const { buatUuid } = require('../../util/id');
const { sekarangUntukDb, keIso } = require('../../util/waktu');
const tujuanRepo = require('./tujuan.repo');
const pilihanRepo = require('../jalur-minat/pengguna-jalur-minat.repo');
const butirRepo = require('../butir-bukti/butir-bukti.repo');
const butirPribadiRepo = require('../butir-pribadi/butir-pribadi.repo');
const penggunaRepo = require('../pengguna/pengguna.repo');
const kontenRepo = require('../konten/konten.repo');
const { pastikanJalurTersedia, idJalurTersedia, samarkanJalur } = require('../jalur-minat/jalur-minat.layanan');

const tujuanTidakAda = () => new GalatApi('TIDAK_DITEMUKAN', 'Tujuan tidak ditemukan.');
const bukanTerkini = () =>
  new GalatApi('TUJUAN_BUKAN_TERKINI', 'Tujuan ini sudah diperbarui atau sudah berakhir. Buka versi terbarunya.');
const tujuanSudahAda = () =>
  new GalatApi('TUJUAN_SUDAH_ADA', 'Tujuan aktif dengan judul dan jalur yang sama sudah ada.', { judul: 'sudah ada' });

const tanggal = (nilai) => (nilai instanceof Date ? nilai.toISOString().slice(0, 10) : nilai ?? null);

function bentukTujuan(t, tersedia) {
  return {
    id: t.id,
    ...samarkanJalur(t.jalur_minat_id, tersedia),
    judul: t.judul,
    uraian: t.uraian,
    target_pada: tanggal(t.target_pada),
    prioritas: Boolean(t.prioritas),
    status: t.status,
    diubah_dari_id: t.diubah_dari_id,
    dibuat_pada: keIso(t.dibuat_pada),
    diubah_pada: keIso(t.diubah_pada),
  };
}

/** Semua versi satu tujuan, lama ke baru. `semua` hanya berisi tujuan milik akun ini. */
function rantaiVersi(semua, id) {
  const perId = new Map(semua.map((t) => [t.id, t]));
  const turunan = new Map(semua.filter((t) => t.diubah_dari_id).map((t) => [t.diubah_dari_id, t]));
  const dilihat = new Set();
  let awal = perId.get(id);
  while (awal && awal.diubah_dari_id && perId.has(awal.diubah_dari_id) && !dilihat.has(awal.id)) {
    dilihat.add(awal.id);
    awal = perId.get(awal.diubah_dari_id);
  }
  const rantai = [];
  dilihat.clear();
  for (let t = awal; t && !dilihat.has(t.id); t = turunan.get(t.id)) {
    dilihat.add(t.id);
    rantai.push(t);
  }
  return rantai;
}

async function prodiImpian(penggunaId) {
  const profil = await penggunaRepo.cariProfil(penggunaId);
  if (!profil || !profil.prodi_tujuan) return null;
  const prodi = (await kontenRepo.ambilProdi()).find((p) => p.id === profil.prodi_tujuan);
  return { prodi_id: profil.prodi_tujuan, nama: prodi ? prodi.nama : null, sumber: 'data_akun' };
}

/** Tujuan terkini (semua kecuali versi lama), dan prodi impian opsional dari Akun. */
async function daftar(penggunaId) {
  const [semua, tersedia, prodi] = await Promise.all([
    tujuanRepo.daftarMilikSendiri(penggunaId),
    idJalurTersedia(),
    prodiImpian(penggunaId),
  ]);
  // Urutan mengikuti kapan tujuan PERTAMA dibuat, bukan versi terkini: mengubah tujuan membuat baris baru,
  // dan tanpa ini tujuan yang baru diedit pindah ke urutan terakhir (tujuan fokus berganti sendiri).
  const dengan = semua
    .filter((t) => t.status !== 'diubah')
    .map((t) => {
      const rantai = rantaiVersi(semua, t.id);
      return { t, rantai, awal: new Date(rantai[0].dibuat_pada).getTime(), idAwal: rantai[0].id };
    })
    .sort((a, b) => a.awal - b.awal || a.idAwal.localeCompare(b.idAwal));
  const tujuan = dengan.map(({ t, rantai }) => ({ ...bentukTujuan(t, tersedia), jumlah_versi: rantai.length }));
  return { tujuan, prodi_impian: prodi };
}

async function buat(penggunaId, data) {
  await pastikanJalurTersedia(data.jalur_minat_id);
  const jalurMinatId = data.jalur_minat_id ?? null;
  const id = buatUuid();
  const hasil = await tujuanRepo.buatAktifJikaUnik({
    id,
    penggunaId,
    jalurMinatId,
    judul: data.judul,
    uraian: data.uraian ?? null,
    targetPada: data.target_pada ?? null,
    prioritas: Boolean(data.prioritas),
    waktu: sekarangUntukDb(),
  });
  if (hasil === 'duplikat') throw tujuanSudahAda();
  return bentukTujuan(await tujuanRepo.ambilMilikSendiri(penggunaId, id), await idJalurTersedia());
}

/** Versi baru dari tujuan terkini. Medan yang tidak dikirim disalin dari versi sebelumnya. */
async function perbarui(penggunaId, id, data) {
  const lama = await tujuanRepo.ambilMilikSendiri(penggunaId, id);
  if (!lama) throw tujuanTidakAda();
  if (lama.status !== 'aktif') throw bukanTerkini();
  await pastikanJalurTersedia(data.jalur_minat_id);
  const pilih = (medan, kolom) => (data[medan] !== undefined ? data[medan] : kolom);
  const baru = {
    judul: pilih('judul', lama.judul),
    uraian: pilih('uraian', lama.uraian),
    targetPada: pilih('target_pada', tanggal(lama.target_pada)),
    jalurMinatId: pilih('jalur_minat_id', lama.jalur_minat_id),
    prioritas: data.prioritas !== undefined ? Boolean(data.prioritas) : Boolean(lama.prioritas),
  };
  if (
    baru.judul === lama.judul &&
    baru.uraian === lama.uraian &&
    baru.targetPada === tanggal(lama.target_pada) &&
    baru.jalurMinatId === lama.jalur_minat_id &&
    baru.prioritas === Boolean(lama.prioritas)
  ) {
    throw new GalatApi('VALIDASI_GAGAL', 'Tidak ada perubahan.', { _: 'Tidak ada perubahan.' });
  }
  const idBaru = buatUuid();
  const hasil = await tujuanRepo.buatVersiMilikSendiri(penggunaId, id, { id: idBaru, ...baru, waktu: sekarangUntukDb() });
  if (hasil === 'tidak_ada') throw tujuanTidakAda();
  if (hasil === 'bukan_terkini') throw bukanTerkini();
  if (hasil === 'duplikat') throw tujuanSudahAda();
  return bentukTujuan(await tujuanRepo.ambilMilikSendiri(penggunaId, idBaru), await idJalurTersedia());
}

async function akhiri(penggunaId, id, { status }) {
  const waktu = sekarangUntukDb();
  if (status === 'aktif') {
    const hasil = await tujuanRepo.aktifkanKembaliJikaUnik(penggunaId, id, waktu);
    if (hasil === 'tidak_ada') throw tujuanTidakAda();
    if (hasil === 'duplikat') throw tujuanSudahAda();
    if (hasil === 'bukan_terkini') throw bukanTerkini();
  } else {
    const ada = await tujuanRepo.ambilMilikSendiri(penggunaId, id);
    if (!ada) throw tujuanTidakAda();
    if (!(await tujuanRepo.akhiriMilikSendiri(penggunaId, id, status, waktu))) throw bukanTerkini();
  }
  return bentukTujuan(await tujuanRepo.ambilMilikSendiri(penggunaId, id), await idJalurTersedia());
}

async function aturPrioritas(penggunaId, id, { prioritas }) {
  if (!(await tujuanRepo.ambilMilikSendiri(penggunaId, id))) throw tujuanTidakAda();
  if (!(await tujuanRepo.aturPrioritasMilikSendiri(penggunaId, id, prioritas, sekarangUntukDb()))) throw bukanTerkini();
  return bentukTujuan(await tujuanRepo.ambilMilikSendiri(penggunaId, id), await idJalurTersedia());
}

/**
 * Semua versi satu tujuan, lama ke baru. `versi_ke` (LANJUT_026) dihitung dari urutan rantai
 * `diubah_dari_id`, bukan dari waktu.
 */
async function riwayat(penggunaId, id) {
  const [semua, tersedia] = await Promise.all([tujuanRepo.daftarMilikSendiri(penggunaId), idJalurTersedia()]);
  if (!semua.some((t) => t.id === id)) throw tujuanTidakAda();
  return rantaiVersi(semua, id).map((t, i) => ({ ...bentukTujuan(t, tersedia), versi_ke: i + 1 }));
}

/** Menautkan butir bukti milik sendiri ke jalur dan/atau tujuan milik sendiri. */
async function tautkanBukti(penggunaId, butirId, data) {
  if (!(await butirRepo.ambilMilikSendiri(penggunaId, butirId))) throw new GalatApi('TIDAK_DITEMUKAN', 'Butir tidak ditemukan.');
  await pastikanJalurTersedia(data.jalur_minat_id);
  const galatTujuan = () => new GalatApi('VALIDASI_GAGAL', 'Tujuan tidak ditemukan.', { tujuan_id: 'tidak ditemukan' });
  if (data.tujuan_id && !(await tujuanRepo.ambilMilikSendiri(penggunaId, data.tujuan_id))) throw galatTujuan();
  const berhasil = await butirRepo.ubahKaitanMilikSendiri(penggunaId, butirId, {
    jalurMinatId: data.jalur_minat_id,
    tujuanId: data.tujuan_id,
    waktu: sekarangUntukDb(),
  });
  if (!berhasil) throw galatTujuan();
  const [b, tersedia] = await Promise.all([butirRepo.ambilMilikSendiri(penggunaId, butirId), idJalurTersedia()]);
  return { id: b.id, ...samarkanJalur(b.jalur_minat_id, tersedia), tujuan_id: b.tujuan_id };
}

/** Peristiwa jalur, tujuan, dan penyelesaian langkah, lama ke baru. */
async function perjalanan(penggunaId) {
  const [pilihan, semuaTujuan, langkahSelesai, tersedia] = await Promise.all([
    pilihanRepo.daftarMilikSendiri(penggunaId),
    tujuanRepo.daftarMilikSendiri(penggunaId),
    butirPribadiRepo.selesaiMilikSendiri(penggunaId),
    idJalurTersedia(),
  ]);
  const peristiwa = [];
  for (const p of pilihan) {
    const jalur = samarkanJalur(p.jalur_minat_id, tersedia);
    peristiwa.push({ jenis: 'jalur_dipilih', pada: keIso(p.mulai_pada), ...jalur, pilihan_id: p.id });
    if (p.status !== 'aktif') {
      peristiwa.push({ jenis: `jalur_${p.status}`, pada: keIso(p.berakhir_pada ?? p.diubah_pada), ...jalur, pilihan_id: p.id });
    }
  }
  const perId = new Set(semuaTujuan.map((t) => t.id));
  const akar = semuaTujuan.filter((t) => !t.diubah_dari_id || !perId.has(t.diubah_dari_id));
  for (const t of akar.flatMap((a) => rantaiVersi(semuaTujuan, a.id))) {
    const dasar = { ...samarkanJalur(t.jalur_minat_id, tersedia), tujuan_id: t.id, judul: t.judul };
    peristiwa.push({ jenis: t.diubah_dari_id ? 'tujuan_diperbarui' : 'tujuan_dibuat', pada: keIso(t.dibuat_pada), ...dasar });
    if (t.status === 'tercapai' || t.status === 'ditinggalkan') {
      peristiwa.push({ jenis: `tujuan_${t.status}`, pada: keIso(t.diubah_pada), ...dasar });
    }
  }
  const judulTujuan = new Map(semuaTujuan.map((t) => [t.id, t.judul]));
  for (const b of langkahSelesai) {
    // Tambahan aditif: `judul` = nama langkah; `tujuan_id`/`tujuan_judul` hanya bila langkah tertaut ke tujuan milik akun ini.
    peristiwa.push({
      jenis: 'langkah_selesai',
      pada: keIso(b.selesai_pada),
      ...samarkanJalur(b.jalur_minat_id, tersedia),
      butir_id: b.id,
      ...(b.tujuan_id && judulTujuan.has(b.tujuan_id) ? { tujuan_id: b.tujuan_id, tujuan_judul: judulTujuan.get(b.tujuan_id) } : {}),
      judul: b.judul,
    });
  }
  return peristiwa.map((p, i) => [p, i]).sort((a, b) => a[0].pada.localeCompare(b[0].pada) || a[1] - b[1]).map(([p]) => p);
}

module.exports = { daftar, buat, perbarui, akhiri, aturPrioritas, riwayat, tautkanBukti, perjalanan, rantaiVersi };
