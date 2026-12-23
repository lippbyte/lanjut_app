// Memilih lalu menjeda satu jalur pada akun C: ukur geser tata letak dan tangkap keadaan terpilih.
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
(async () => {
  const w = +(process.env.W || 390), h = +(process.env.H || 844);
  const tema = (process.env.TEMA || 'light').split(',');
  const keluar = process.env.KELUAR || 'shot/r3'; fs.mkdirSync(keluar, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  for (const t of tema) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: t, locale: 'id-ID', storageState: 'sesi-ux-c.json', reducedMotion: process.env.KURANGI ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 160)));
    await page.goto(BASE + '/jalur-tujuan', { waitUntil: 'domcontentloaded', timeout: 300000 });
    await page.waitForFunction(() => document.body.innerText.includes('Panduan'), null, { timeout: 120000 });
    await tunggu(1500);
    const ukur = () => page.evaluate(() => {
      const cb = [...document.querySelectorAll('[role="checkbox"]')];
      return cb.map((el) => { const t = el.parentElement.getBoundingClientRect(); return { label: el.getAttribute('aria-label'), checked: el.getAttribute('aria-checked'), h: Math.round(t.height), w: Math.round(t.width) }; });
    });
    const judulKonten = () => page.evaluate(() => { const el = [...document.querySelectorAll('h2')].find((e) => e.textContent.includes('Tujuanmu')); return el ? Math.round(el.getBoundingClientRect().top) : null; });
    const sebelum = await ukur(); const atasSebelum = await judulKonten();
    console.log(t, 'sebelum', JSON.stringify(sebelum), 'tujuanmu.top', atasSebelum);
    await page.screenshot({ path: `${keluar}/pilih_0_${t}.png` });
    const bekerja = page.locator('[role="checkbox"][aria-label="Bekerja"]');
    await bekerja.click();
    await page.waitForFunction(() => document.querySelector('[role="checkbox"][aria-label="Bekerja"]')?.getAttribute('aria-checked') === 'true', null, { timeout: 20000 }).catch(() => console.log('tidak terpilih?'));
    await tunggu(900);
    const sesudah = await ukur(); const atasSesudah = await judulKonten();
    console.log(t, 'sesudah', JSON.stringify(sesudah), 'tujuanmu.top', atasSesudah);
    await page.screenshot({ path: `${keluar}/pilih_1_${t}.png` });
    // jeda lagi supaya akun kembali ke keadaan semula
    await bekerja.click();
    await page.waitForFunction(() => document.querySelector('[role="checkbox"][aria-label="Bekerja"]')?.getAttribute('aria-checked') === 'false', null, { timeout: 20000 }).catch(() => console.log('tidak dijeda?'));
    await tunggu(600);
    console.log(t, 'akhir', JSON.stringify(await ukur()), 'pageerror', galat.length);
    await ctx.close();
  }
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
