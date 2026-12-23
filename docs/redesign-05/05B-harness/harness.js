// Harness browser 05B: API sintetis in-memory (tidak menyentuh server/DB). Dipakai bersama skenario.
const { chromium } = require('playwright-core');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:8089';
const CHROME = process.env.CHROME || 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const BUKTI = path.join(__dirname, 'bukti');

const PENGGUNA = { id: 'u1', nama_pengguna: 'siswa_uji', nama_tampilan: 'Siswa Uji', email: null, email_terverifikasi: true, peran: 'siswa', status: 'aktif', kelas: '12', jenis_sekolah: 'SMA', prodi_impian: null, gaya_belajar: null, minat_rumpun: [], mapel_pilihan: [], kesiapan_ujian: null, dibuat_pada: '2026-01-01T00:00:00.000Z', terakhir_masuk_pada: null };
const J = (id, nama, st = 'disetujui', urutan = 1) => ({ id, nama, deskripsi_singkat: `Ringkas ${nama}.`, status_teks: st, urutan });
const JALUR_RESMI = [J('melanjutkan', 'Melanjutkan', 'disetujui', 1), J('bekerja', 'Bekerja', 'disetujui', 2), J('wirausaha', 'Wirausaha', 'disetujui', 3)];
const TUJUAN_PANJANG = 'Menjadi juru masak pemula yang siap kerja di dapur restoran besar';
const TUJUAN = (id = 't1', judul = TUJUAN_PANJANG) => ({ id, jalur_minat_id: 'bekerja', jalur_belum_tersedia: false, judul, uraian: null, target_pada: null, prioritas: false, status: 'aktif', diubah_dari_id: null, dibuat_pada: '2026-12-01T00:00:00.000Z', diubah_pada: '2026-12-01T00:00:00.000Z', jumlah_versi: 1 });
const BUTIR = (id, judul, lain = {}) => ({ id, jenis: 'langkah_kustom', prodi_id: null, jalur_minat_id: 'bekerja', tujuan_id: 't1', judul, kategori_id: 'k', kategori_nama: 'Langkahku', selesai_pada: null, ditunda_pada: null, dibuat_pada: '2026-12-02T00:00:00.000Z', ...lain });
const KARTU = (id, jalurId) => ({ id, jenis: 'bidang', judul: `Bidang ${id}`, ringkasan: 'Mengenal bidang ini.', url_sumber: null, diperiksa_pada: null, status_teks: 'disetujui', jalur_minat_id: jalurId });

function stateBaru() {
  return {
    jalur: JALUR_RESMI, pilihan: [{ id: 'p1', jalur_minat_id: 'bekerja', jalur_belum_tersedia: false, status: 'aktif', mulai_pada: '2026-12-01T00:00:00.000Z', berakhir_pada: null, diubah_pada: '2026-12-01T00:00:00.000Z' }],
    tujuan: { tujuan: [TUJUAN()], prodi_impian: null }, perjalanan: [], butir: [BUTIR('b1', 'Siapkan CV')], prodi: [{ id: 'administrasi-bisnis', nama: 'Administrasi Bisnis', rumpun: 'Sosial' }],
    kartu: [KARTU('kuliner', 'bekerja')], refleksi: [],
    // override per rute: fungsi (n, req) => {status, body} | undefined
    override: {}, hitung: {}, log: [],
  };
}

async function buka({ lebar = 390, tinggi = 844, mode = 'terang', skala = 1, state = stateBaru(), tanpaToken = false } = {}) {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: lebar, height: tinggi }, colorScheme: mode === 'gelap' ? 'dark' : 'light', deviceScaleFactor: 1 });
  await ctx.addInitScript(({ p }) => {
    localStorage.setItem('auth_token', 'token-uji');
    localStorage.setItem('auth_pengguna', JSON.stringify(p));
  }, { p: PENGGUNA });
  const page = await ctx.newPage();
  const galatHalaman = [];
  page.on('pageerror', (e) => galatHalaman.push(String(e.message || e)));
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const rute = url.pathname.replace(/^.*\/api\/v1/, '');
    const metode = req.method();
    state.hitung[`${metode} ${rute}`] = (state.hitung[`${metode} ${rute}`] || 0) + 1;
    const n = state.hitung[`${metode} ${rute}`];
    state.log.push(`${metode} ${rute}`);
    const sukses = (data) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true, data }) });
    const galat = (status, kode, pesan) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: false, galat: { kode, pesan } }) });
    if (metode === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    const ov = state.override[`${metode} ${rute}`];
    if (ov) {
      const r = ov(n, req);
      if (r === 'putus') return route.abort('connectionreset');
      if (r) return r.status === 200 ? sukses(r.body) : galat(r.status, r.kode || 'GALAT', r.pesan || 'Galat');
    }
    if (rute === '/auth/saya') return sukses(PENGGUNA);
    if (rute === '/persetujuan/saya') return sukses({ kebijakan_privasi: null, ortu_wali: null, versi_kebijakan_berlaku: 1, kebijakan_terkini: true, ortu_wali_aktif: false, boleh_pakai_ai: false });
    if (rute === '/jalur-minat') return sukses(state.jalur);
    if (rute === '/jalur-minat/saya') return sukses(state.pilihan);
    if (rute === '/tujuan') return sukses(state.tujuan);
    if (rute === '/tujuan/perjalanan') return sukses(state.perjalanan);
    if (rute === '/butir-pribadi') return sukses(state.butir);
    if (rute === '/konten/prodi') return sukses(state.prodi);
    if (rute === '/konten/mapel') return sukses([]);
    if (rute === '/konten/linimasa') return sukses([]);
    if (rute === '/konten/checklist') return sukses({ kategori: [], total_butir: 0 });
    if (rute === '/kemajuan') return sukses([]);
    if (rute === '/discover/kartu') return sukses(state.kartu);
    if (rute === '/discover/refleksi') return sukses(state.refleksi);
    if (rute === '/discover/profil') return sukses(state.profil || { profil: { id: 'pr1', versi_ke: 1, status: 'aktif', diubah_dari_id: null, catatan: null, dibuat_pada: '2026-12-01T00:00:00.000Z', tertarik: [], belum_yakin: [], kurang_tertarik: [], refleksi_disembunyikan: 0, minat_rumpun: [], mapel_pilihan: [], jalur: [{ id: 'melanjutkan', nama: 'Melanjutkan' }, { id: 'bekerja', nama: 'Bekerja' }, { id: 'wirausaha', nama: 'Wirausaha' }], tujuan: [] }, jumlah_versi: 1 });
    if (rute === '/discover/profil/riwayat') return sukses([]);
    if (rute === '/pengguna/event') return sukses([]);
    if (rute.startsWith('/konten/banner')) return sukses([]);
    if (rute === '/butir-bukti') return sukses([]);
    state.tidakDitangani = state.tidakDitangani || new Set();
    state.tidakDitangani.add(`${metode} ${rute}`);
    return sukses(metode === 'GET' ? [] : {});
  });
  return { browser, ctx, page, state, galatHalaman, BASE, BUKTI };
}
module.exports = { buka, stateBaru, JALUR_RESMI, J, TUJUAN, BUTIR, KARTU, TUJUAN_PANJANG, PENGGUNA, BASE, BUKTI };
