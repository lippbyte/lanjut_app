// Tangkapan halaman tanpa sesi (splash, Selamat datang/Pengantar, Masuk, Daftar) untuk pemeriksaan wordmark UX Refinement 02.
// Env: KELUAR (wajib). Tanpa login, tanpa API berat. Terang dan gelap, 390x844 dan 1280x800.
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR; if (!KELUAR) throw new Error('KELUAR wajib');
fs.mkdirSync(KELUAR, { recursive: true });
const TEMA = (process.env.TEMA || 'light,dark').split(',');
const UKURAN = [[390, 844], [1280, 800]];
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  for (const tema of TEMA) {
    for (const [w, h] of UKURAN) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: tema, locale: 'id-ID', deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 100)));
      const nama = (n) => `${KELUAR}/${n}__${tema}__${w}x${h}.png`;
      await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
      await tunggu(Number(process.env.SPLASH_MS || 700));
      await page.screenshot({ path: nama('splash') });
      await tunggu(3800);
      await page.screenshot({ path: nama('selamat-datang') });
      for (const rute of ['/masuk', '/daftar']) {
        await page.goto(BASE + rute, { waitUntil: 'domcontentloaded' });
        await tunggu(2600);
        await page.screenshot({ path: nama(rute.slice(1)) });
      }
      console.log(`${tema} ${w}x${h}: ok pageerror=${galat.length}`);
      await ctx.close();
    }
  }
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
