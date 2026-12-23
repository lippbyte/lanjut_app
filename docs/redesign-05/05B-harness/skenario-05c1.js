// Task 05C.1: payload cacat /konten/checklist ([] dan {}) dan /kemajuan ({} dan [null]) di rute terdampak.
// API sintetis in-memory (harness 05B); tidak menyentuh server atau DB.
// Pemakaian: node skenario-05c1.js <label> [filter-nama]
// Tiap skenario: (1) muat dengan payload cacat selama 2 percobaan, (2) catat pageerror, teks, dan
// status palsu, (3) klik Coba lagi bila ada, lalu periksa bahwa respons valid memulihkan halaman.
const { buka, stateBaru, BASE, BUKTI } = require('./harness');
const path = require('path');
const label = process.argv[2] || 'sesudah';
const filter = process.argv[3];
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (body) => ({ status: 200, body });
const PROFIL = JSON.stringify({ kelas: '12', jalur: 'SNBP' });

const CHECKLIST_VALID = {
  kategori: [
    {
      id: 'kat-dokumen',
      nama: 'Dokumen Pendaftaran',
      urutan: 1,
      butir: [
        {
          id: 'dok-ijazah',
          judul: 'Ijazah dan transkrip nilai',
          urutan: 1,
          berlaku_untuk_kelas: ['12'],
          berlaku_untuk_jalur_seleksi: ['SNBP'],
          sumber: 'uji',
          pemilik: 'uji',
          status_verifikasi: 'terverifikasi',
          asal: 'uji',
          url_sumber: null,
          diperiksa_pada: null,
        },
      ],
    },
  ],
  total_butir: 1,
};
const KEMAJUAN_VALID = [{ butir_id: 'dok-ijazah', selesai_pada: '2026-12-01T00:00:00.000Z' }];

// Pola status palsu: hitungan 0 langkah, "Mulai dari Sini" untuk akun yang sebenarnya punya data, atau "belum dicentang".
const POLA_PALSU = /\b0 dari \d+ langkah|Belum ada yang dicentang|Mulai dari Sini/;

async function jalankan(nama, rute, atur) {
  const state = stateBaru();
  atur(state);
  const { browser, page, galatHalaman } = await buka({ state });
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['lanjut.profil.lokal.v1:u1', PROFIL]);
  await page.goto(`${BASE}${rute}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await tunggu(6500); // satu retry otomatis (QueryProvider) lalu keadaan galat
  const baca = () =>
    page.evaluate(() => ({
      teks: document.body.innerText.replace(/\s+/g, ' ').slice(0, 400),
      cobaLagi: [...document.querySelectorAll('button,[role="button"]')].filter((b) => /coba lagi/i.test(b.getAttribute('aria-label') || b.textContent || '')).length,
    }));
  const awal = await baca();
  const r = { nama, rute, awal: { cobaLagi: awal.cobaLagi, adaStatusPalsu: POLA_PALSU.test(awal.teks), cuplikan: awal.teks.slice(0, 140) } };
  await page.screenshot({ path: path.join(BUKTI, `05c1-${label}-${nama}-awal.png`) });
  if (awal.cobaLagi) {
    await page.getByRole('button', { name: /coba lagi/i }).first().click();
    await tunggu(3500);
    const pulih = await baca();
    r.setelahCobaLagi = { cobaLagi: pulih.cobaLagi, adaStatusPalsu: POLA_PALSU.test(pulih.teks), cuplikan: pulih.teks.slice(0, 140) };
    await page.screenshot({ path: path.join(BUKTI, `05c1-${label}-${nama}-pulih.png`) });
  }
  r.pageerror = galatHalaman.length;
  r.galatHalaman = [...galatHalaman].slice(0, 3);
  r.hitung = Object.fromEntries(Object.entries(state.hitung).filter(([k]) => /checklist|kemajuan/.test(k)));
  await browser.close();
  return r;
}

// Percobaan 1 dan 2 (termasuk retry otomatis) memakai payload cacat; percobaan 3 valid.
const cacat = (rusak, valid) => (n) => (n <= 2 ? ok(rusak) : ok(valid));
const S = [
  // REV05C-01: /konten/checklist
  ['checklist-arah-saya-kosong-array', '/arah-saya', (s) => { s.override['GET /konten/checklist'] = cacat([], CHECKLIST_VALID); }],
  ['checklist-arah-saya-objek', '/arah-saya', (s) => { s.override['GET /konten/checklist'] = cacat({}, CHECKLIST_VALID); }],
  ['checklist-daftar-periksa-array', '/daftar-periksa', (s) => { s.override['GET /konten/checklist'] = cacat([], CHECKLIST_VALID); }],
  ['checklist-daftar-periksa-objek', '/daftar-periksa', (s) => { s.override['GET /konten/checklist'] = cacat({}, CHECKLIST_VALID); }],
  ['checklist-akun-array', '/akun', (s) => { s.override['GET /konten/checklist'] = cacat([], CHECKLIST_VALID); }],
  ['checklist-akun-objek', '/akun', (s) => { s.override['GET /konten/checklist'] = cacat({}, CHECKLIST_VALID); }],
  ['checklist-cek-posisi-array', '/cek-posisi', (s) => { s.override['GET /konten/checklist'] = cacat([], CHECKLIST_VALID); }],
  ['checklist-cek-posisi-objek', '/cek-posisi', (s) => { s.override['GET /konten/checklist'] = cacat({}, CHECKLIST_VALID); }],
  // REV05C-02: /kemajuan
  ['kemajuan-langkah-objek', '/langkah-saya', (s) => { s.override['GET /kemajuan'] = cacat({}, KEMAJUAN_VALID); }],
  ['kemajuan-langkah-null', '/langkah-saya', (s) => { s.override['GET /kemajuan'] = cacat([null], KEMAJUAN_VALID); }],
  ['kemajuan-linimasa-objek', '/linimasa', (s) => { s.override['GET /kemajuan'] = cacat({}, KEMAJUAN_VALID); }],
  ['kemajuan-linimasa-null', '/linimasa', (s) => { s.override['GET /kemajuan'] = cacat([null], KEMAJUAN_VALID); }],
  ['kemajuan-daftar-periksa-null', '/daftar-periksa', (s) => { s.override['GET /kemajuan'] = cacat([null], KEMAJUAN_VALID); }],
  ['kemajuan-akun-objek', '/akun', (s) => { s.override['GET /kemajuan'] = cacat({}, KEMAJUAN_VALID); }],
  ['kemajuan-cek-posisi-null', '/cek-posisi', (s) => { s.override['GET /kemajuan'] = cacat([null], KEMAJUAN_VALID); }],
  // Baseline valid: respons sah tetap bekerja dan tidak ada galat
  ['valid-arah-saya', '/arah-saya', (s) => { s.override['GET /konten/checklist'] = () => ok(CHECKLIST_VALID); s.override['GET /kemajuan'] = () => ok(KEMAJUAN_VALID); }],
  ['valid-langkah-saya-kosong', '/langkah-saya', (s) => { s.override['GET /kemajuan'] = () => ok([]); }],
  ['valid-linimasa', '/linimasa', (s) => { s.override['GET /kemajuan'] = () => ok(KEMAJUAN_VALID); }],
];

(async () => {
  const hasil = [];
  for (const [nama, rute, atur] of S) {
    if (filter && !nama.includes(filter)) continue;
    try {
      hasil.push(await jalankan(nama, rute, atur));
    } catch (e) {
      hasil.push({ nama, rute, gagalSkrip: String(e.message || e).split('\n')[0] });
    }
  }
  console.log(JSON.stringify(hasil, null, 1));
})().catch((e) => { console.error('GAGAL', e); process.exit(1); });
