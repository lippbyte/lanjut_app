const { buka, stateBaru, BASE, BUKTI } = require('./harness');
const path = require('path');
(async () => {
  const state = stateBaru();
  state.override['GET /konten/prodi'] = (n) => (n <= 2 ? { status: 200, body: {} } : { status: 200, body: state.prodi });
  const { browser, page, galatHalaman } = await buka({ state });
  await page.goto(`${BASE}/langkah-saya`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(3500);
  // data valid dan pilihan pengguna: pilih filter tujuan lalu buka modal prodi
  await page.getByRole('radio', { name: /Menjadi juru masak/ }).click();
  await page.waitForTimeout(300);
  const dipilih = await page.getByRole('radio', { name: /Menjadi juru masak/ }).getAttribute('aria-checked');
  await page.getByText('Persiapan seleksi PTN (opsional)').first().click(); await page.waitForTimeout(600);
  await page.getByRole('button', { name: 'Tambah langkah riset prodi' }).first().click();
  await page.waitForTimeout(3500);
  const teksModal = await page.evaluate(() => document.querySelector('[role="dialog"]')?.innerText?.replace(/\s+/g, ' ').slice(0, 300) || 'TANPA DIALOG');
  await page.screenshot({ path: path.join(BUKTI, 'rev05-01-sesudah-prodi-galat-modal.png') });
  await page.getByRole('button', { name: /coba lagi/i }).first().click();
  await page.waitForTimeout(3000);
  const teksSetelah = await page.evaluate(() => document.querySelector('[role="dialog"]')?.innerText?.replace(/\s+/g, ' ').slice(0, 300) || 'TANPA DIALOG');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const filterMasihDipilih = await page.getByRole('radio', { name: /Menjadi juru masak/ }).getAttribute('aria-checked');
  console.log(JSON.stringify({ dipilih, teksModal, teksSetelah, filterMasihDipilih, galatHalaman, hitungProdi: state.hitung['GET /konten/prodi'] }, null, 1));
  await browser.close();
})().catch((e) => { console.error('GAGAL', e.message); process.exit(1); });
