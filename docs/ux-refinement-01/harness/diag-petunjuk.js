const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', locale: 'id-ID', storageState: 'sesi-ux-b.json' });
  const page = await ctx.newPage();
  await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3200);
  await page.screenshot({ path: 'shot/kare/petunjuk-0-awal.png' });
  const t = page.locator('[aria-expanded]').filter({ hasText: /^$/ }).first();
  const semua = await page.locator('[aria-expanded]').evaluateAll((els) => els.map((e) => ({ label: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40), exp: e.getAttribute('aria-expanded'), kotak: (() => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; })() })));
  console.log(JSON.stringify(semua));
  const toggle = page.locator('[aria-expanded="false"]').first();
  if (await toggle.count()) { await toggle.click(); await tunggu(900); await page.screenshot({ path: 'shot/kare/petunjuk-1-dibuka.png' }); }
  const sesudah = await page.locator('[aria-expanded]').evaluateAll((els) => els.map((e) => ({ label: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40), exp: e.getAttribute('aria-expanded') })));
  console.log(JSON.stringify(sesudah));
  await b.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
