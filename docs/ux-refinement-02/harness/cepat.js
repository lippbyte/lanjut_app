// Tangkapan cepat satu atau beberapa halaman dengan sesi tersimpan (akun a|b|c). Memuat penuh tiap rute.
// Env: AKUN (b), RUTE (/arah-saya,/langkah-saya), W (390), H (844), TEMA (light|dark|light,dark), KELUAR (folder), AWALAN (nama berkas), TUNGGU (ms)
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const SESI = { a: 'sesi-ux.json', b: 'sesi-ux-b.json', c: 'sesi-ux-c.json' };
(async () => {
  const akun = process.env.AKUN || 'b';
  const rute = (process.env.RUTE || '/arah-saya').split(',');
  const w = +(process.env.W || 390), h = +(process.env.H || 844);
  const tema = (process.env.TEMA || 'light').split(',');
  const keluar = process.env.KELUAR || 'shot/cepat'; fs.mkdirSync(keluar, { recursive: true });
  const awalan = process.env.AWALAN || 'x';
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  for (const t of tema) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: t, locale: 'id-ID', storageState: SESI[akun], deviceScaleFactor: +(process.env.DSF || 1), reducedMotion: process.env.KURANGI ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 160)));
    for (const r of rute) {
      await page.goto(BASE + r, { waitUntil: 'domcontentloaded', timeout: 300000 });
      await page.waitForFunction(() => document.body.innerText.length > 60, null, { timeout: 120000 }).catch(() => {});
      await tunggu(+(process.env.TUNGGU || 3500));
      const nama = `${keluar}/${awalan}${r.replace(/\//g, '_')}__${w}x${h}__${t}.png`;
      await page.screenshot({ path: nama, fullPage: !!process.env.PENUH, ...(process.env.KLIP ? { clip: (([x, y, w, h]) => ({ x, y, width: w, height: h }))(process.env.KLIP.split(',').map(Number)) } : {}) });
      const lebar = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      console.log(`${r} ${t} ${w}x${h}: ${nama.split('/').pop()} sw=${lebar.sw} cw=${lebar.cw} pageerror=${galat.length}`);
    }
    await ctx.close();
  }
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
