// Gerak gulir dengan jari (emulasi sentuh) di atas kontrol: apakah halaman benar-benar bergulir, dan apakah umpan tekan dibatalkan?
// Env: KELUAR (folder keluaran, wajib), AKUN (b), RUTE (/langkah-saya), TARGET (label regex), FASE (sebelum|sesudah)
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR; fs.mkdirSync(KELUAR, { recursive: true });
const SESI = { a: 'sesi-ux.json', b: 'sesi-ux-b.json', c: 'sesi-ux-c.json' }[process.env.AKUN || 'b'];
const RUTE = process.env.RUTE || '/langkah-saya';
const TARGET = new RegExp(process.env.TARGET || '^Persiapan seleksi PTN|^Latih satu resep');
const UKUR = (el) => {
  let p = el; let skrol = null;
  while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 4) { skrol = p; break; } p = p.parentElement; }
  const anak = [...el.children].filter((c) => c.getAttribute('aria-hidden') === 'true' && getComputedStyle(c).position === 'absolute');
  const ov = anak[anak.length - 1]; const cs = getComputedStyle(el);
  return { skrolTop: skrol ? Math.round(skrol.scrollTop) : (document.scrollingElement ? document.scrollingElement.scrollTop : -1), lapisan: ov ? +(+getComputedStyle(ov).opacity).toFixed(3) : null, opasitasKontrol: +cs.opacity, transform: cs.transform };
};
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'id-ID', storageState: SESI });
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  await page.goto(BASE + RUTE, { waitUntil: 'domcontentloaded' }); await tunggu(3500);
  const daftar = page.locator('[role="button"],[role="checkbox"],[role="radio"]').filter({ hasText: TARGET });
  const hasil = [];
  for (let i = 0; i < Math.min(2, await daftar.count()); i++) {
    const el = daftar.nth(i);
    await el.scrollIntoViewIfNeeded(); await tunggu(200);
    const kotak = await el.boundingBox(); if (!kotak) continue;
    const cx = kotak.x + kotak.width / 2; const cy = Math.min(kotak.y + kotak.height / 2, 700);
    const titik = (y) => [{ x: cx, y, id: 1 }];
    const rec = { label: (await el.getAttribute('aria-label') || '').slice(0, 40), titik: [] };
    rec.awal = await el.evaluate(UKUR);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: titik(cy) });
    for (const t of [40, 100, 160]) { await tunggu(t === 40 ? 40 : 60); rec.titik.push({ t, fase: 'diam', ...(await el.evaluate(UKUR)) }); }
    for (let s = 1; s <= 8; s++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: titik(cy - 14 * s) }); await tunggu(24);
      if (s === 2 || s === 5 || s === 8) rec.titik.push({ t: s, fase: 'geser', ...(await el.evaluate(UKUR)) });
    }
    await tunggu(150); rec.sesudahGeser = await el.evaluate(UKUR);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await tunggu(450);
    rec.sesudahLepas = await el.evaluate(UKUR);
    hasil.push(rec);
  }
  fs.writeFileSync(`${KELUAR}/gulir-${process.env.FASE || 'sebelum'}.json`, JSON.stringify(hasil, null, 1));
  console.log(JSON.stringify(hasil, null, 1));
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
