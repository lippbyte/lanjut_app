// Diagnosis jank pindah tab: Long Animation Frames (skrip vs tata letak/gaya).
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', locale: 'id-ID', storageState: 'sesi-ux-b.json' });
  const page = await ctx.newPage();
  await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await page.waitForFunction(() => document.body.innerText.length > 60, null, { timeout: 120000 }).catch(() => {});
  await tunggu(3500);
  for (const nama of (process.env.KE || 'Langkah Saya,Arah Saya,Jejak Waktu,Arah Saya').split(',')) {
    await page.evaluate(() => {
      window.__loaf = [];
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__loaf.push({
        durasi: Math.round(e.duration), blok: Math.round(e.blockingDuration || 0),
        mulaiRender: e.renderStart ? Math.round(e.renderStart - e.startTime) : null,
        gayaTata: e.styleAndLayoutStart ? Math.round(e.styleAndLayoutStart - e.startTime) : null,
        skrip: (e.scripts || []).map((s) => ({ d: Math.round(s.duration), invoker: (s.invoker || '').slice(0, 60), tipe: s.invokerType, sumber: (s.sourceURL || '').split('/').pop().slice(0, 40) })).sort((a, b) => b.d - a.d).slice(0, 4),
      }); }).observe({ type: 'long-animation-frame', buffered: false });
    });
    await page.getByRole('link', { name: new RegExp('^' + nama) }).first().click();
    await tunggu(900);
    console.log(nama, JSON.stringify(await page.evaluate(() => window.__loaf)));
  }
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
