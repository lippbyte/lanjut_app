// Mengembalikan akun B ke 1/2 langkah (seperti saat tangkapan SEBELUM): langkah kedua dibuka kembali.
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'id-ID', storageState: 'sesi-ux-b.json' });
  const p = await ctx.newPage(); const g = []; p.on('pageerror', (e) => g.push(e.message.slice(0, 100)));
  await p.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4000);
  const cb = p.getByRole('checkbox'); const n = await cb.count();
  const status = []; for (let i = 0; i < n; i++) status.push(await cb.nth(i).getAttribute('aria-checked'));
  console.log('sebelum', JSON.stringify(status));
  // Keadaan acuan: langkah pertama selesai, langkah kedua belum (urutan daftar tetap menurut waktu dibuat).
  const alvo = ['true', 'false'];
  for (let i = 0; i < Math.min(n, 2); i++) { if (status[i] !== alvo[i]) { await cb.nth(i).click(); await tunggu(2300); } }
  const sesudah = []; for (let i = 0; i < n; i++) sesudah.push(await cb.nth(i).getAttribute('aria-checked'));
  console.log('sesudah', JSON.stringify(sesudah), 'pageerror', g.length);
  await ctx.storageState({ path: 'sesi-ux-b.json' }); await b.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
