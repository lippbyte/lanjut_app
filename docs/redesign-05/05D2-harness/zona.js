// REAL05-03: data nyata yang sama (akun sintetis 05D, dibuat 2026-12-17T17:21:28Z) dibuka pada tiga zona waktu perangkat. Hanya baca.
const { chromium } = require('playwright-core');
const { teks, tunggu, BASE, SHOT } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  for (const zona of ['Asia/Jakarta', 'Asia/Jayapura', 'UTC']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', timezoneId: zona, locale: 'id-ID', storageState: 'sesi-j.json' });
    const page = await ctx.newPage(); const err = []; const mut = [];
    page.on('pageerror', (e) => err.push(e.message));
    page.on('request', (r) => { if (r.method() !== 'GET' && r.url().includes('/api/v1')) mut.push(r.method() + ' ' + new URL(r.url()).pathname); });
    await page.goto(BASE + '/jejak-waktu', { waitUntil: 'domcontentloaded', timeout: 300000 }); await tunggu(5000);
    const b = page.getByRole('button', { name: /Perkembangan terbaru/ }).first();
    if (await b.count() && (await b.getAttribute('aria-expanded')) !== 'true') { await b.click(); await tunggu(1000); }
    const t = await teks(page);
    const i = t.indexOf('Perkembangan terbaru');
    await page.screenshot({ path: `${SHOT}/zona-${zona.replace('/', '_')}.png` });
    console.log(zona.padEnd(14), 'offset', await page.evaluate(() => -new Date().getTimezoneOffset()), '|', t.slice(i, i + 330), '| pageerror', err.length, '| mutasi', mut.length);
    await ctx.close();
  }
  await browser.close();
})();
