// Pengukuran ulang satu butir luapan matriks r5: `arah-saya-data` 1280x800 terang melaporkan satu <div> dari -38 sampai 1318.
// Dugaan: layar pembuka (SKALA_KELUAR = 1,06 di lib/pembuka.ts) yang masih memudar saat pengukuran. Diukur pada dua waktu:
// "awal" (seperti tangkap2.js) dan "mapan" (layar pembuka sudah hilang dari DOM). Tidak ada mock; sesi akun B.
// Env: AKUN (b), RUTE (/arah-saya), W (1280), H (800), TEMA (light), KELUAR (shot/cek-luapan)
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const SESI = { a: 'sesi-ux.json', b: 'sesi-ux-b.json', c: 'sesi-ux-c.json' };

const CARI = () => {
  const vw = window.innerWidth; const hasil = [];
  const terpotong = (el) => {
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      const c = getComputedStyle(p);
      if (/(hidden|auto|scroll|clip)/.test(c.overflowX)) { const r = p.getBoundingClientRect(); if (r.right <= vw + 1 && r.left >= -1) return true; }
    }
    return false;
  };
  for (const el of document.querySelectorAll('body *')) {
    const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden' || c.position === 'fixed') continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    if ((r.right > vw + 1.5 || r.left < -1.5) && !terpotong(el)) hasil.push({ tag: el.tagName.toLowerCase(), kiri: Math.round(r.left), kanan: Math.round(r.right) });
  }
  const akar = document.scrollingElement || document.documentElement;
  // Layar pembuka: elemen berukuran layar penuh yang bertransform skala (bukan 'none')
  const pembuka = [...document.querySelectorAll('body *')].filter((e) => { const c = getComputedStyle(e); return c.transform !== 'none' && /matrix\(1\.0[1-9]/.test(c.transform); }).length;
  return { jumlah: hasil.length, contoh: hasil.slice(0, 4), scrollW: akar.scrollWidth, vw, elemenBerskalaBesar: pembuka };
};

(async () => {
  const akun = process.env.AKUN || 'b'; const rute = process.env.RUTE || '/arah-saya';
  const w = +(process.env.W || 1280), h = +(process.env.H || 800), tema = process.env.TEMA || 'light';
  const keluar = process.env.KELUAR || 'shot/cek-luapan'; fs.mkdirSync(keluar, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: tema, locale: 'id-ID', storageState: SESI[akun] });
  const page = await ctx.newPage();
  const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 100)));
  const hasil = { rute, viewport: `${w}x${h}`, tema, ukur: [] };
  await page.goto(BASE + rute, { waitUntil: 'domcontentloaded', timeout: 300000 });
  await page.waitForFunction(() => document.body.innerText.length > 60, null, { timeout: 120000 }).catch(() => {});
  // Pengukuran berkala selama 14 detik: kapan luapan ada dan kapan hilang
  for (const [nama, jeda] of [['t+1,5 dtk', 1500], ['t+3,5 dtk', 2000], ['t+6 dtk', 2500], ['t+9 dtk', 3000], ['t+14 dtk', 5000]]) {
    await tunggu(jeda);
    const u = await page.evaluate(CARI); hasil.ukur.push({ waktu: nama, ...u });
    if (nama === 't+3,5 dtk') await page.screenshot({ path: `${keluar}/awal.png` });
  }
  await page.screenshot({ path: `${keluar}/mapan.png` });
  hasil.pageerror = galat;
  fs.writeFileSync(`${keluar}/cek-luapan.json`, JSON.stringify(hasil, null, 1));
  for (const u of hasil.ukur) console.log(u.waktu, '| luapan', u.jumlah, JSON.stringify(u.contoh), '| scrollW', u.scrollW, '/', u.vw, '| elemen berskala besar', u.elemenBerskalaBesar);
  console.log('pageerror', galat.length);
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
