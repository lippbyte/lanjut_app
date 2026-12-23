// REV05-01: payload cacat lintas hook. Argumen: label
const { buka, stateBaru, BASE, BUKTI } = require('./harness');
const path = require('path');
const label = process.argv[2] || 'sesudah';
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (body) => ({ status: 200, body });

async function jalankan(nama, rute, atur, { tungguTeks, setelah } = {}) {
  const state = stateBaru();
  atur(state);
  const { browser, page, galatHalaman } = await buka({ state });
  await page.goto(`${BASE}${rute}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await tunggu(6500); // sisakan waktu untuk satu retry otomatis (QueryProvider) lalu keadaan galat
  const baca = async () => page.evaluate(() => ({ teks: document.body.innerText.replace(/\s+/g, ' ').slice(0, 400), cobaLagi: [...document.querySelectorAll('button,[role="button"]')].filter((b) => /coba lagi/i.test(b.getAttribute('aria-label') || b.textContent || '')).length, h1: document.querySelectorAll('h1').length }));
  const awal = await baca();
  const r = { nama, galatHalaman: [...galatHalaman], awal: { cobaLagi: awal.cobaLagi, kosongBody: awal.teks.length < 40, cuplikan: awal.teks.slice(0, 160) } };
  await page.screenshot({ path: path.join(BUKTI, `rev05-01-${label}-${nama}.png`) });
  if (setelah) r.setelah = await setelah(page, state, baca);
  r.hitung = Object.fromEntries(Object.entries(state.hitung).filter(([k]) => /tujuan|butir|prodi|jalur-minat/.test(k)));
  await browser.close();
  return r;
}

async function klikCobaLagi(page, _state, baca) {
  if (!(await page.getByRole('button', { name: /coba lagi/i }).count())) return { tidakAdaCobaLagi: true };
  await page.getByRole('button', { name: /coba lagi/i }).first().click();
  await tunggu(3000);
  return baca();
}

(async () => {
  const hasil = [];
  const hanya = process.argv[3];
  const S = [
    ['arah-saya-tujuan-null', '/arah-saya', (s) => { s.override['GET /tujuan'] = (n) => (n <= 1 ? ok({ tujuan: [null] }) : ok(s.tujuan)); }, { setelah: klikCobaLagi }],
    ['jejak-waktu-perjalanan-objek', '/jejak-waktu', (s) => { s.override['GET /tujuan/perjalanan'] = (n) => (n <= 1 ? ok({}) : ok([])); }, { setelah: klikCobaLagi }],
    ['langkah-prodi-objek', '/langkah-saya', (s) => { s.override['GET /konten/prodi'] = () => ok({}); }],
    ['langkah-butir-objek', '/langkah-saya', (s) => { s.override['GET /butir-pribadi'] = (n) => (n <= 2 ? ok({}) : ok(s.butir)); }, { setelah: klikCobaLagi }],
    ['langkah-butir-jaringan', '/langkah-saya', (s) => { s.override['GET /butir-pribadi'] = (n) => (n <= 2 ? 'putus' : ok(s.butir)); }, { setelah: klikCobaLagi }],
    ['langkah-butir-kosong', '/langkah-saya', (s) => { s.butir = []; }],
    ['langkah-valid', '/langkah-saya', () => {}],
    ['arah-saya-valid', '/arah-saya', () => {}],
    ['jejak-waktu-valid', '/jejak-waktu', () => {}],
  ];
  for (const [nama, rute, atur, opsi] of S) {
    if (hanya && !nama.includes(hanya)) continue;
    hasil.push(await jalankan(nama, rute, atur, opsi));
  }
  for (const h of hasil) console.log(JSON.stringify(h));
})().catch((e) => { console.error('GAGAL', e); process.exit(1); });
