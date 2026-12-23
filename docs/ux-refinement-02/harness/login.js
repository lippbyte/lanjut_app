// Masuk lewat UI sekali (hemat batas laju auth 10/15 menit), selesaikan onboarding, simpan storageState.
const fs = require('fs');
const { chromium } = require('playwright-core');
const { teks, tunggu, BASE, SHOT, masuk } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
(async () => {
  const berkasAkun = process.argv[2] || 'akun-ux.json', sesi = process.argv[3] || 'sesi-ux.json';
  const akun = JSON.parse(fs.readFileSync(berkasAkun));
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', locale: 'id-ID' });
  const page = await ctx.newPage();
  const err = []; page.on('pageerror', (e) => err.push(e.message));
  await masuk(page, akun);
  console.log('setelah masuk:', page.url().replace(BASE, ''), '::', (await teks(page)).slice(0, 300));
  const belum = page.getByText(/Belum tahu — ingin eksplorasi dulu/).first();
  if (await belum.count()) {
    await belum.click(); await tunggu(500);
    await page.getByRole('button', { name: /Simpan dan lanjut/ }).first().click(); await tunggu(4000);
  }
  console.log('setelah onboarding:', page.url().replace(BASE, ''), '::', (await teks(page)).slice(0, 400));
  await page.screenshot({ path: `${SHOT}/login-awal.png` });
  await ctx.storageState({ path: sesi });
  console.log('pageerror:', err.length, err.slice(0, 2));
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
