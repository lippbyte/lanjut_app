// Task 05D.2 REAL05-02 — kontrak GET /tujuan/perjalanan dengan peristiwa `langkah_selesai`, diuji
// terhadap MySQL nyata (uji INTEGRASI; hanya basis data lanjut_test*, lihat tests/bantuan.js).
// Mencakup: semantik penyelesaian (selesai, batal, selesai ulang, hapus, tunda), urutan bersama
// peristiwa tujuan, kompatibilitas kontrak lama, dan isolasi data antar akun sintetis.
// Jalankan di kontainer terisolasi: DB_NAME=lanjut_test (docs/redesign-05/DEVELOPMENT-RUNBOOK.md).

process.env.JALUR_TUJUAN_AKTIF = '1';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { nyalakanServer, urlDari, daftarPenggunaBaru, pool, kunciKonfigurasiGlobal } = require('./bantuan');
const { muatModulApp } = require('./muat-ts-app');

const sah = muatModulApp('lib/responsSah');
let server;
let baseUrl;
let versiKebijakan;
let lepasKunci;

async function panggil(metode, jalur, token, body) {
  const res = await fetch(`${baseUrl}/api/v1${jalur}`, {
    method: metode,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, json: await res.json() };
}

async function akun() {
  const { json } = await daftarPenggunaBaru(baseUrl, { versi_kebijakan: versiKebijakan });
  return { id: json.data.pengguna.id, token: json.data.token };
}

const perjalanan = async (a) => {
  const res = await panggil('GET', '/tujuan/perjalanan', a.token);
  assert.equal(res.status, 200, JSON.stringify(res.json));
  return res.json.data;
};
const selesaiSaja = (data) => data.filter((e) => e.jenis === 'langkah_selesai');

async function buatTujuan(a, judul) {
  const res = await panggil('POST', '/tujuan', a.token, { judul });
  assert.equal(res.status, 201, JSON.stringify(res.json));
  return res.json.data;
}

async function buatLangkah(a, judul, tujuanId) {
  const res = await panggil('POST', '/butir-pribadi', a.token, { jenis: 'langkah_kustom', judul, ...(tujuanId ? { tujuan_id: tujuanId } : {}) });
  assert.equal(res.status, 201, JSON.stringify(res.json));
  return res.json.data;
}

before(async () => {
  lepasKunci = await kunciKonfigurasiGlobal();
  server = await nyalakanServer();
  baseUrl = urlDari(server);
  const [[baris]] = await pool.query("SELECT nilai FROM konfigurasi_levelin WHERE kunci = 'persetujuan_versi_kebijakan'");
  versiKebijakan = Number(baris.nilai);
});

after(async () => {
  await new Promise((r) => server.close(r));
  if (lepasKunci) await lepasKunci();
  await pool.end();
});

test('Akun baru tanpa langkah selesai: perjalanan hanya berisi peristiwa lama (kontrak lama utuh)', async () => {
  const a = await akun();
  assert.deepEqual(await perjalanan(a), []);
  const t = await buatTujuan(a, 'Bekerja di dapur');
  await buatLangkah(a, 'Belum selesai', t.id);
  const data = await perjalanan(a);
  assert.deepEqual(data.map((e) => e.jenis), ['tujuan_dibuat']);
  assert.deepEqual(Object.keys(data[0]).sort(), ['jalur_belum_tersedia', 'jalur_minat_id', 'judul', 'jenis', 'pada', 'tujuan_id'].sort());
});

test('Menyelesaikan langkah menambah satu peristiwa langkah_selesai dengan timestamp aktual dan konteks tujuan', async () => {
  const a = await akun();
  const t = await buatTujuan(a, 'Bekerja di dapur');
  const l1 = await buatLangkah(a, 'Latih satu resep', t.id);
  await buatLangkah(a, 'Pelajari kebersihan dapur', t.id);

  const sebelum = Date.now();
  const put = await panggil('PUT', `/butir-pribadi/${l1.id}/selesai`, a.token);
  assert.equal(put.status, 200, JSON.stringify(put.json));
  const sesudah = Date.now();

  const data = await perjalanan(a);
  assert.equal(sah.perjalananSah(data), true, 'respons nyata lolos validator app');
  const selesai = selesaiSaja(data);
  assert.equal(selesai.length, 1, 'hanya langkah yang selesai');
  const [e] = selesai;
  assert.equal(e.judul, 'Latih satu resep');
  assert.equal(e.butir_id, l1.id);
  assert.equal(e.tujuan_id, t.id);
  assert.equal(e.tujuan_judul, 'Bekerja di dapur');
  assert.equal(e.pada, put.json.data.selesai_pada, 'sama dengan selesai_pada yang dikembalikan PUT');
  const ms = Date.parse(e.pada);
  assert.ok(ms >= sebelum - 2000 && ms <= sesudah + 2000, 'timestamp aktual, bukan waktu pembuatan');
  assert.match(e.pada, /Z$/, 'tetap UTC ISO');
  // urutan bersama peristiwa tujuan
  assert.deepEqual(data.map((x) => x.jenis), ['tujuan_dibuat', 'langkah_selesai']);

  // Cocok dengan kolom di database.
  const [[baris]] = await pool.query('SELECT selesai_pada FROM butir_pribadi WHERE id = ?', [l1.id]);
  assert.equal(new Date(baris.selesai_pada).toISOString(), e.pada);
});

test('Batal selesai menghilangkan peristiwa; selesai ulang memberi tepat satu entri dengan waktu baru', async () => {
  const a = await akun();
  const t = await buatTujuan(a, 'Tujuan uji batal');
  const l = await buatLangkah(a, 'Langkah bolak-balik', t.id);

  const p1 = await panggil('PUT', `/butir-pribadi/${l.id}/selesai`, a.token);
  const pertama = selesaiSaja(await perjalanan(a));
  assert.equal(pertama.length, 1);

  // PUT berulang (centang dua kali) tidak menggandakan entri.
  await panggil('PUT', `/butir-pribadi/${l.id}/selesai`, a.token);
  assert.equal(selesaiSaja(await perjalanan(a)).length, 1, 'tanpa duplikasi');

  const del = await panggil('DELETE', `/butir-pribadi/${l.id}/selesai`, a.token);
  assert.equal(del.status, 200);
  assert.deepEqual(selesaiSaja(await perjalanan(a)), [], 'batal selesai menghilangkan peristiwa');
  assert.deepEqual((await perjalanan(a)).map((e) => e.jenis), ['tujuan_dibuat'], 'peristiwa lama tetap');

  await new Promise((r) => setTimeout(r, 1100)); // selesai_pada berpresisi detik
  const p2 = await panggil('PUT', `/butir-pribadi/${l.id}/selesai`, a.token);
  const ulang = selesaiSaja(await perjalanan(a));
  assert.equal(ulang.length, 1, 'selesai ulang = satu entri');
  assert.equal(ulang[0].butir_id, l.id);
  assert.equal(ulang[0].pada, p2.json.data.selesai_pada);
  assert.ok(Date.parse(ulang[0].pada) > Date.parse(p1.json.data.selesai_pada), 'memakai timestamp penyelesaian yang baru');
});

test('Langkah dihapus atau ditunda tidak lagi muncul sebagai penyelesaian', async () => {
  const a = await akun();
  const l1 = await buatLangkah(a, 'Akan dihapus');
  const l2 = await buatLangkah(a, 'Akan ditunda');
  const l3 = await buatLangkah(a, 'Tetap selesai');
  for (const l of [l1, l2, l3]) assert.equal((await panggil('PUT', `/butir-pribadi/${l.id}/selesai`, a.token)).status, 200);
  assert.equal(selesaiSaja(await perjalanan(a)).length, 3);

  assert.equal((await panggil('DELETE', `/butir-pribadi/${l1.id}`, a.token)).status, 200);
  assert.equal((await panggil('PUT', `/butir-pribadi/${l2.id}/tunda`, a.token)).status, 200);

  const sisa = selesaiSaja(await perjalanan(a));
  assert.deepEqual(sisa.map((e) => e.judul), ['Tetap selesai']);
  assert.equal('tujuan_id' in sisa[0], false, 'langkah tanpa tujuan tidak membawa konteks tujuan');
});

test('Beberapa langkah terurut menurut waktu penyelesaian bersama peristiwa tujuan', async () => {
  const a = await akun();
  const t = await buatTujuan(a, 'Tujuan urutan');
  const l1 = await buatLangkah(a, 'Satu', t.id);
  const l2 = await buatLangkah(a, 'Dua', t.id);
  await panggil('PUT', `/butir-pribadi/${l2.id}/selesai`, a.token);
  await new Promise((r) => setTimeout(r, 1100));
  await panggil('PUT', `/butir-pribadi/${l1.id}/selesai`, a.token);
  const data = await perjalanan(a);
  const waktu = data.map((e) => e.pada);
  assert.deepEqual(waktu, [...waktu].sort(), 'urut menurut waktu');
  assert.deepEqual(selesaiSaja(data).map((e) => e.judul), ['Dua', 'Satu'], 'urutan penyelesaian, bukan urutan pembuatan');
  assert.equal(data[0].jenis, 'tujuan_dibuat');
});

test('Butir mapel_tka (otomatis selesai saat dibuat) bukan pencapaian dan tidak muncul', async () => {
  const a = await akun();
  const [[pm]] = await pool.query('SELECT prodi_id, mapel_id FROM prodi_mapel ORDER BY bobot DESC LIMIT 1');
  assert.ok(pm, 'butuh data prodi_mapel hasil benih');
  const res = await panggil('POST', '/butir-pribadi', a.token, { jenis: 'mapel_tka', prodi_id: pm.prodi_id, mapel_ids: [pm.mapel_id] });
  assert.equal(res.status, 201, JSON.stringify(res.json));
  assert.ok(res.json.data.selesai_pada, 'butir mapel_tka memang langsung selesai');
  assert.deepEqual(selesaiSaja(await perjalanan(a)), []);
});

test('ISOLASI: akun B tidak melihat langkah selesai akun A, dan tidak bisa menyelesaikannya', async () => {
  const a = await akun();
  const b = await akun();
  const ta = await buatTujuan(a, 'Tujuan rahasia A');
  const la = await buatLangkah(a, 'Langkah rahasia A', ta.id);
  assert.equal((await panggil('PUT', `/butir-pribadi/${la.id}/selesai`, a.token)).status, 200);

  const tb = await buatTujuan(b, 'Tujuan B');
  const lb = await buatLangkah(b, 'Langkah B', tb.id);
  assert.equal((await panggil('PUT', `/butir-pribadi/${lb.id}/selesai`, b.token)).status, 200);

  const dataA = await perjalanan(a);
  const dataB = await perjalanan(b);
  const teksB = JSON.stringify(dataB);
  for (const rahasia of ['rahasia A', la.id, ta.id, a.id]) assert.ok(!teksB.includes(rahasia), `data A bocor ke B: ${rahasia}`);
  const teksA = JSON.stringify(dataA);
  for (const rahasia of ['Langkah B', lb.id, tb.id]) assert.ok(!teksA.includes(rahasia), `data B bocor ke A: ${rahasia}`);
  assert.deepEqual(selesaiSaja(dataA).map((e) => e.judul), ['Langkah rahasia A']);
  assert.deepEqual(selesaiSaja(dataB).map((e) => e.judul), ['Langkah B']);

  // B tidak dapat membatalkan atau menyelesaikan langkah A, dan perjalanan A tidak berubah.
  assert.equal((await panggil('DELETE', `/butir-pribadi/${la.id}/selesai`, b.token)).status, 404);
  assert.equal((await panggil('PUT', `/butir-pribadi/${la.id}/selesai`, b.token)).status, 404);
  assert.equal(selesaiSaja(await perjalanan(a)).length, 1);

  // Langkah B tidak bisa ditautkan ke tujuan A (tidak ada konteks tujuan A yang bocor lewat langkah B).
  const tautan = await panggil('POST', '/butir-pribadi', b.token, { jenis: 'langkah_kustom', judul: 'Pinjam tujuan A', tujuan_id: ta.id });
  assert.equal(tautan.status, 404);
});

test('Gerbang tetap berlaku: tanpa token 401; tanpa persetujuan kebijakan 403', async () => {
  assert.equal((await panggil('GET', '/tujuan/perjalanan')).status, 401);
  const { json } = await daftarPenggunaBaru(baseUrl, {});
  const tanpaSetuju = await panggil('GET', '/tujuan/perjalanan', json.data.token);
  assert.equal(tanpaSetuju.status, 403);
  assert.equal(tanpaSetuju.json.galat.kode, 'AI_BELUM_DIIZINKAN');
});
