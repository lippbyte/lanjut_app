// Task 05C.1: cek teks /akun setelah Coba lagi pulih dari kemajuan {} (putaran 1 lalu valid). Pemakaian: node skenario-akun-pulih-05c1.js
const { buka, stateBaru, BASE } = require('./harness');
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const state = stateBaru();
  state.override['GET /kemajuan'] = (n) => ({ status: 200, body: n <= 2 ? {} : [{ butir_id: 'dok-ijazah', selesai_pada: '2026-12-01T00:00:00.000Z' }] });
  const { browser, page, galatHalaman } = await buka({ state });
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['lanjut.profil.lokal.v1:u1', JSON.stringify({ kelas: '12', jalur: 'SNBP' })]);
  await page.goto(`${BASE}/akun`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await tunggu(6500);
  const cobaLagi = page.getByRole('button', { name: /coba lagi/i }).first();
  if (await cobaLagi.count()) { await cobaLagi.click(); await tunggu(3500); }
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  const i = t.indexOf('Kemajuan');
  console.log('PULIH:', t.slice(i, i + 110));
  console.log('pageerror', galatHalaman.length);
  await browser.close();
})().catch((e) => { console.error('GAGAL', e); process.exit(1); });
