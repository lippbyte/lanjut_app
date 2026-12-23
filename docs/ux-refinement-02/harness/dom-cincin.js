const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'id-ID', storageState: 'sesi-ux-b.json' });
  const page = await ctx.newPage();
  await page.goto(BASE + (process.env.RUTE || '/langkah-saya'), { waitUntil: 'domcontentloaded' }); await tunggu(4500);
  const el = page.getByRole('button', { name: new RegExp(process.env.NAMA || 'Persiapan seleksi PTN') }).first();
  await el.scrollIntoViewIfNeeded(); await tunggu(300);
  await page.keyboard.press('Tab'); await el.focus(); await tunggu(300);
  const info = await el.evaluate((e) => {
    const out = []; let p = e;
    for (let i = 0; i < 8 && p && p !== document.body; i++, p = p.parentElement) {
      const cs = getComputedStyle(p); const r = p.getBoundingClientRect();
      out.push({ tag: p.tagName.toLowerCase(), role: p.getAttribute('role'), overflow: cs.overflowX + '/' + cs.overflowY, z: cs.zIndex, pos: cs.position, top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), outline: i === 0 ? cs.outlineStyle + ' ' + cs.outlineWidth + ' off ' + cs.outlineOffset : undefined, radius: cs.borderTopLeftRadius, clip: cs.clipPath !== 'none' ? cs.clipPath : undefined });
    }
    return out;
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
