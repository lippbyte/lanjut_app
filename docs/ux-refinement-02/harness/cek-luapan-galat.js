// Pengukuran ulang luapan sesaat pada keadaan GALAT Jalur Saya (terang, 390x844): galat.js melaporkan scrollWidth 402 lawan 390 sekitar 4 detik sesudah muat,
// saat layar pembuka masih memudar. Di sini keadaan galat dibuat TANPA memakai kuota API: panggilan ke API diblokir di tingkat peramban
// (CDP Network.setBlockedURLs; fetch ditolak, tidak ada permintaan yang sampai ke server) lalu diukur berkala selama 14 detik.
// Ini galat jaringan, bukan HTTP 429; tampilan galatnya komponen yang sama. Tidak ada mock respons. Env: RUTE, W, H, TEMA, AKUN, KELUAR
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
  const akun = process.env.AKUN || 'b'; const rute = process.env.RUTE || '/jalur-tujuan';
  const w = +(process.env.W || 390), h = +(process.env.H || 844), tema = process.env.TEMA || 'light';
  const keluar = process.env.KELUAR || 'shot/cek-luapan-galat'; fs.mkdirSync(keluar, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: tema, locale: 'id-ID', storageState: SESI[akun] });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.setBlockedURLs', { urls: ['http://127.0.0.1:4000/*', 'http://localhost:4000/*'] });
  const diblok = []; page.on('requestfailed', (r) => { if (r.url().includes(':4000/')) diblok.push(r.failure()?.errorText || 'gagal'); });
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
  hasil.pageerror = galat; hasil.panggilanDiblok = diblok.length; hasil.teks = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 220); hasil.cobaLagi = await page.getByRole('button', { name: /Coba lagi/ }).count();
  fs.writeFileSync(`${keluar}/cek-luapan-galat.json`, JSON.stringify(hasil, null, 1));
  for (const u of hasil.ukur) console.log(u.waktu, '| luapan', u.jumlah, JSON.stringify(u.contoh), '| scrollW', u.scrollW, '/', u.vw, '| elemen berskala besar', u.elemenBerskalaBesar);
  console.log('pageerror', galat.length, '| panggilan API diblokir', diblok.length, '| tombol Coba lagi', hasil.cobaLagi, '|', hasil.teks);
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
