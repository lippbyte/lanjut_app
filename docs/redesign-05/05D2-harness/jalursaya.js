const { chromium } = require('playwright-core');
const { teks, tunggu, BASE, SHOT } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', timezoneId: 'Asia/Jakarta', locale: 'id-ID', storageState: 'sesi-k.json' });
  const page = await ctx.newPage(); const err = [];
  page.on('pageerror', (e) => err.push(e.message));
  await page.goto(BASE + '/jalur-tujuan', { waitUntil: 'domcontentloaded', timeout: 120000 }); await tunggu(5000);
  for (const n of [/Riwayat|Perjalanan|Perkembangan/]) { const b = page.getByRole('button', { name: n }).first(); if (await b.count()) { await b.click().catch(() => {}); await tunggu(1200); } }
  const t = await teks(page); await page.screenshot({ path: `${SHOT}/jG-jalur-saya.png`, fullPage: true });
  console.log('url', page.url().replace(BASE, ''), '| ada kalimat penyelesaian:', /Menyelesaikan langkah/.test(t), '| tanggal 18 Desember 2026:', /18 Desember 2026/.test(t), '| pageerror', err.length);
  console.log(t.slice(0, 700));
  await browser.close();
})();
