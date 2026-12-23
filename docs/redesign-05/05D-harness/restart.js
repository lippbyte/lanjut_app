// Bukti persistensi setelah restart backend: sesi lama (token tersimpan) dipakai tanpa login ulang.
const { chromium } = require('playwright-core');
const fs = require('fs');
const { teks, tunggu, BASE, SHOT } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', storageState: 'sesi-j.json' });
  const page = await ctx.newPage(); const api = [], err = [];
  page.on('pageerror', (e) => err.push(e.message));
  page.on('response', (r) => { const u = new URL(r.url()); if (u.pathname.startsWith('/api/v1')) api.push(`${r.request().method()} ${u.pathname.replace('/api/v1','')} ${r.status()}`); });
  const hasil = {};
  for (const [k, p] of [['arah', '/arah-saya'], ['langkah', '/langkah-saya']]) {
    await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 300000 }); await tunggu(5000);
    const t = await teks(page); await page.screenshot({ path: `${SHOT}/restart-${k}.png` });
    hasil[k] = { url: page.url().replace(BASE, ''), tujuan: /Bekerja di dapur/.test(t), progres: (t.match(/\d+\/\d+ langkah|\d+ dari \d+ selesai/) || [''])[0] };
  }
  hasil.langkah1 = await page.getByRole('checkbox', { name: 'Latih satu resep sampai hasilnya konsisten, lalu catat takarannya', exact: true }).first().getAttribute('aria-checked');
  console.log(JSON.stringify({ hasil, pageerror: err.length, api: [...new Set(api)] }, null, 1));
  await browser.close();
})();
