// Menangkap layar pembuka (splash) beberapa kali setelah halaman dibuka, karena bundel dev butuh waktu.
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR; fs.mkdirSync(KELUAR, { recursive: true });
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  for (const tema of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: tema, locale: 'id-ID' });
    const page = await ctx.newPage();
    await page.goto(BASE + '/', { waitUntil: 'commit' });
    const t0 = Date.now();
    for (let i = 0; i < 14; i++) { await tunggu(350); await page.screenshot({ path: `${KELUAR}/splash-${tema}-${String(i).padStart(2, '0')}-${Date.now() - t0}ms.png` }); }
    await ctx.close();
  }
  await browser.close();
})();
