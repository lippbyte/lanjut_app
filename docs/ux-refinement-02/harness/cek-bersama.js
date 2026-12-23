// Komponen bersama v2 (Tombol, Teks, HeaderLayar, PesanStatus, PlaceholderMemuat) yang dipakai layar DI LUAR halaman v2:
//   app/+not-found.tsx (rute tak dikenal), app/masuk-google.tsx (tanpa parameter: hanya pesan gagal, tidak menghubungi Google).
// Tanpa sesi (konteks baru), tanpa mock. Diam, tekan-tahan pada tombol pertama (dengan selisih piksel), batal (geser keluar, lepas).
// Env: KELUAR (shot/bersama)
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR || 'shot/bersama'; fs.mkdirSync(KELUAR, { recursive: true });
const RUTE = [['tidak-ada', '/halaman-yang-tidak-ada'], ['masuk-google', '/masuk-google']];

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const hasil = [];
  for (const tema of ['light', 'dark']) for (const [nama, rute] of RUTE) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: tema, locale: 'id-ID' });
    const page = await ctx.newPage();
    const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 120)));
    await page.goto(BASE + rute, { waitUntil: 'domcontentloaded', timeout: 300000 });
    await page.waitForFunction(() => document.body.innerText.length > 30, null, { timeout: 120000 }).catch(() => {});
    await tunggu(4500);
    const url = page.url().replace(BASE, '');
    const teks = (await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))).slice(0, 160);
    await page.screenshot({ path: `${KELUAR}/${nama}__${tema}__diam.png` });
    const tombol = page.getByRole('button').first().or(page.getByRole('link').first());
    const ada = await tombol.count();
    let tekan = null;
    if (ada) {
      const kotak = await tombol.first().boundingBox();
      if (kotak) {
        const x = kotak.x + kotak.width / 2, y = kotak.y + kotak.height / 2;
        await page.mouse.move(x, y, { steps: 6 }); await tunggu(250);
        await page.mouse.down(); await tunggu(500);
        await page.screenshot({ path: `${KELUAR}/${nama}__${tema}__tekan.png` });
        await page.mouse.move(6, 6, { steps: 6 }); await tunggu(200);
        await page.mouse.up(); await tunggu(500);
        await page.screenshot({ path: `${KELUAR}/${nama}__${tema}__batal.png` });
        tekan = { label: (await tombol.first().getAttribute('aria-label')) || (await tombol.first().innerText()).slice(0, 40), lebar: Math.round(kotak.width), tinggi: Math.round(kotak.height), urlSesudah: page.url().replace(BASE, '') };
      }
    }
    const lebar = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    hasil.push({ nama, tema, urlAwal: rute, urlTampil: url, teks, tombol: ada, tekan, luapan: lebar.sw > lebar.cw, pageerror: galat.length });
    console.log(`${nama} ${tema}: url=${url} tombol=${ada} luapan=${lebar.sw > lebar.cw} pageerror=${galat.length} :: ${teks.slice(0, 110)}`);
    await ctx.close();
  }
  fs.writeFileSync(`${KELUAR}/hasil-bersama.json`, JSON.stringify(hasil, null, 1));
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
