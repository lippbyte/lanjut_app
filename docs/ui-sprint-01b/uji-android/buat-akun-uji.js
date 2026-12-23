// Membuat lima akun sintetis untuk mencoba Arah Saya (Sprint 01B) lewat API server dev.
// Hanya memakai endpoint publik aplikasi; tidak menyentuh database langsung.
//
//   node buat-akun-uji.js http://192.168.x.x:4000/api/v1
//
// Sandi: dari variabel SANDI_UJI bila diisi, jika tidak dibuat acak dan dicetak sekali di akhir.
// Menolak alamat yang bukan komputer sendiri atau jaringan lokal, supaya tidak pernah membuat
// akun uji di server produksi.
const crypto = require('node:crypto');

const API = (process.argv[2] || '').replace(/\/+$/, '');
const host = (() => {
  try {
    return new URL(API).hostname;
  } catch {
    return '';
  }
})();
const lokal =
  host === 'localhost' ||
  /^127\./.test(host) ||
  /^10\./.test(host) ||
  /^192\.168\./.test(host) ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(host);
if (!API.endsWith('/api/v1') || !lokal) {
  console.error('Pakai: node buat-akun-uji.js http://<IP-komputer-atau-localhost>:4000/api/v1');
  console.error('Alamat harus komputer sendiri atau jaringan lokal (127.x, 10.x, 172.16-31.x, 192.168.x).');
  process.exit(1);
}

const SANDI = process.env.SANDI_UJI || crypto.randomBytes(9).toString('base64url');
const RUN = crypto.randomBytes(3).toString('hex');

async function api(token, metode, jalur, badan) {
  const r = await fetch(API + jalur, {
    method: metode,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: badan ? JSON.stringify(badan) : undefined,
  });
  const j = await r.json().catch(() => null);
  if (r.status === 429) {
    throw new Error(
      'Batas pendaftaran server dev tercapai (5 akun per jam per alamat, disimpan di memori server). ' +
        'Matikan server dev (Ctrl+C), nyalakan lagi dengan npm start, lalu jalankan skrip ini sekali lagi. ' +
        'Akun yang sempat dibuat sebelum gagal tetap ada; tidak apa-apa.'
    );
  }
  if (!j?.ok) throw new Error(`${metode} ${jalur} -> ${r.status} ${JSON.stringify(j?.galat)}`);
  return j.data;
}

async function buatAkun(kode, jalur) {
  const nama = `uji01b_${kode}_${RUN}`;
  const s = await api(null, 'POST', '/auth/daftar', { nama_pengguna: nama, kata_sandi: SANDI, kelas: '11', jenis_sekolah: 'SMK' });
  const p = await api(s.token, 'GET', '/persetujuan/saya');
  await api(s.token, 'POST', '/persetujuan', { jenis: 'kebijakan_privasi', versi: p.versi_berlaku ?? p.versi_kebijakan ?? 1 });
  for (const j of jalur) await api(s.token, 'POST', '/jalur-minat/saya', { jalur_minat_id: j });
  return { nama, token: s.token };
}
const tujuan = (a, judul, lain = {}) => api(a.token, 'POST', '/tujuan', { judul, ...lain });
const langkah = (a, judul, tujuanId) =>
  api(a.token, 'POST', '/butir-pribadi', { jenis: 'langkah_kustom', judul, ...(tujuanId ? { tujuan_id: tujuanId } : {}) });
const selesai = (a, b) => api(a.token, 'PUT', `/butir-pribadi/${b.id}/selesai`);

(async () => {
  const hasil = [];

  const a1 = await buatAkun('belum_memilih', []);
  hasil.push([a1.nama, 'Belum punya jalur. Ketuk "Pilih arahmu" lalu "Belum tahu" untuk keadaan eksplorasi.']);

  const a2 = await buatAkun('jalur_saja', ['bekerja']);
  hasil.push([a2.nama, 'Jalur Bekerja, belum ada tujuan: "Belum ada tujuan." dan "Tulis tujuan".']);

  const a3 = await buatAkun('tujuan_langkah', ['bekerja']);
  const t3 = await tujuan(a3, 'Magang di bengkel motor', { target_pada: '2027-05-05', prioritas: true });
  await tujuan(a3, 'Tujuan lain yang tidak difokuskan');
  await selesai(a3, await langkah(a3, 'Tanya kakak kelas soal magang', t3.id));
  await langkah(a3, 'Siapkan CV satu halaman', t3.id);
  await langkah(a3, 'Catat tiga keterampilanku', t3.id);
  hasil.push([a3.nama, 'Tujuan dengan target dan progres 1/3 langkah, kartu langkah berikutnya bersorot.']);

  const a4 = await buatAkun('semua_selesai', ['bekerja']);
  const t4 = await tujuan(a4, 'Magang di bengkel motor', { prioritas: true });
  await selesai(a4, await langkah(a4, 'Tanya kakak kelas soal magang', t4.id));
  await selesai(a4, await langkah(a4, 'Siapkan CV satu halaman', t4.id));
  for (const kode of ['bekerja-skill-utama', 'bekerja-cv-ringkas', 'bekerja-amati-lowongan', 'bekerja-latih-wawancara']) {
    const x = await api(a4.token, 'POST', '/butir-pribadi', { jenis: 'langkah_jalur', kode_templat: kode, judul: `Saran ${kode}`, jalur_minat_id: 'bekerja' });
    await selesai(a4, x);
  }
  hasil.push([a4.nama, 'Semua langkah selesai (2/2): "Semua langkah selesai" dan "Tambah langkah".']);

  const a5 = await buatAkun('tanpa_langkah', ['bekerja']);
  await tujuan(a5, 'Kuliah di jurusan desain', { prioritas: true });
  hasil.push([a5.nama, 'Tujuan tanpa langkah: kartu langkah hanya "Tambah langkah" (judul tujuan tidak diulang).']);

  console.log('\nAkun sintetis dibuat di', API, '\n');
  for (const [nama, ket] of hasil) console.log(`${nama}\n   ${ket}`);
  console.log(process.env.SANDI_UJI ? '\nSandi: sesuai SANDI_UJI.' : `\nSandi (sama untuk kelimanya, dicetak sekali ini saja): ${SANDI}`);
  console.log('Keadaan "data gagal dimuat": matikan Wi-Fi HP atau hentikan server, lalu buka Arah Saya.');
})().catch((e) => {
  console.error('Gagal:', e.message);
  process.exit(1);
});
