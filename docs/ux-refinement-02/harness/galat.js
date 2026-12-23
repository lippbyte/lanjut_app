// Keadaan memuat, galat, dan pemulihan pada BACKEND NYATA, tanpa mock dan tanpa page.route.
//
// FASE=memuat : jaringan peramban diperlambat lewat CDP (Network.emulateNetworkConditions: latensi tinggi) sesudah satu muatan
//               normal; kerangka memuat (role=progressbar, aria-busy) ditangkap saat data nyata belum tiba.
// FASE=galat  : kuota API nyata (300 permintaan per 15 menit per IP) dihabiskan dengan permintaan GET tanpa autentikasi
//               (dijawab 401, tidak mengubah data) sampai server nyata menjawab 429; lalu halaman inti dibuka dan keadaan galat
//               ditangkap; setelah jendela kuota berganti, "Coba lagi" ditekan dan halaman pulih.
// Memakai sesi akun B (sesi-ux-b.json). Env: FASE, KELUAR (shot/galat), API (http://127.0.0.1:4000/api/v1)
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR || 'shot/galat'; fs.mkdirSync(KELUAR, { recursive: true });
const API = process.env.API || 'http://127.0.0.1:4000/api/v1';
const FASE = process.env.FASE || 'galat';
const LOG = `${KELUAR}/galat-${FASE}-log.txt`;
const catat = (...a) => { const b = `[${new Date().toTimeString().slice(0, 8)}] ${a.join(' ')}`; console.log(b); fs.appendFileSync(LOG, b + '\n'); };
const VP = { width: 390, height: 844 };

const HALAMAN = [
  { k: 'arah-saya', rute: '/arah-saya', judul: /Belum bisa memuat\b/ },
  { k: 'langkah-saya', rute: '/langkah-saya', judul: /Belum bisa memuat langkah/ },
  { k: 'jalur-saya', rute: '/jalur-tujuan', judul: /Belum bisa memuat data/ },
  { k: 'jejak-waktu', rute: '/jejak-waktu', judul: /Belum bisa memuat jadwal/ },
];
const TAB = { 'langkah-saya': 'Langkah Saya', 'jejak-waktu': 'Jejak Waktu', 'jalur-saya': 'Jalur Saya' };

async function teksHalaman(page) { return page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); }

async function memuat() {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: VP, colorScheme: 'light', locale: 'id-ID', storageState: 'sesi-ux-b.json' });
  const page = await ctx.newPage();
  const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 120)));
  const hasil = { fase: 'memuat', tangkapan: {}, pageerror: [] };
  catat('muatan normal pertama (bundel masuk ke cache peramban)');
  await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await page.waitForFunction(() => document.body.innerText.length > 60, null, { timeout: 120000 }).catch(() => {});
  await tunggu(4500);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  // Latensi 2,5 dtk per permintaan; data nyata baru tiba setelah itu, jadi kerangka memuat harus terlihat
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 2500, downloadThroughput: 600 * 1024, uploadThroughput: 300 * 1024 });
  catat('jaringan diperlambat: latensi 2500 ms, 600 KB/s');
  const tangkap = async (nama, batas = 90000) => {
    const t0 = Date.now(); let ada = null;
    while (Date.now() - t0 < batas) {
      ada = await page.evaluate(() => { const e = document.querySelector('[aria-busy="true"]'); return e ? { label: e.getAttribute('aria-label') || '', role: e.getAttribute('role') || '' } : null; }).catch(() => null);
      if (ada) break; await tunggu(120);
    }
    if (!ada) { catat(nama, ': kerangka memuat TIDAK terlihat dalam', Math.round((Date.now() - t0) / 1000), 'dtk'); hasil.tangkapan[nama] = { terlihat: false }; return; }
    await tunggu(350);
    await page.screenshot({ path: `${KELUAR}/memuat-${nama}.png` });
    const jml = await page.evaluate(() => document.querySelectorAll('[aria-busy="true"]').length);
    catat(nama, ': kerangka terlihat', Math.round(Date.now() - t0), 'ms setelah mulai; label =', JSON.stringify(ada.label), '; jumlah aria-busy =', jml);
    hasil.tangkapan[nama] = { terlihat: true, label: ada.label, jumlahAriaBusy: jml };
  };
  // 1) Muat ulang penuh Arah Saya di jaringan lambat
  await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await tangkap('arah-saya');
  // 2) Tab lain: pindah lewat router tidak menampilkan kerangka bila datanya sudah ada di cache (dibagi antarhalaman), jadi
  //    tiap halaman dimuat penuh di jaringan lambat (konteks yang sama, bundel sudah di cache peramban).
  for (const k of ['langkah-saya', 'jejak-waktu', 'jalur-saya']) {
    const rute = HALAMAN.find((x) => x.k === k).rute;
    await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]'), null, { timeout: 120000 }).catch(() => {});
    await page.goto(BASE + rute, { waitUntil: 'domcontentloaded', timeout: 300000 });
    await tangkap(k, 90000);
  }
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  hasil.pageerror = galat; catat('pageerror', galat.length);
  fs.writeFileSync(`${KELUAR}/galat-memuat.json`, JSON.stringify(hasil, null, 1));
  await browser.close();
}
async function habiskan() {
  let n = 0, akhir = null;
  for (; n < 700; n++) {
    const r = await fetch(API + '/tujuan');
    akhir = { status: r.status, sisa: r.headers.get('ratelimit-remaining'), reset: Number(r.headers.get('ratelimit-reset')) };
    if (r.status === 429) { n++; break; }
  }
  return { permintaan: n, ...akhir };
}

async function galatDanPulih() {
  const dari = await fetch(API + '/tujuan');
  catat('kuota sebelum: sisa', dari.headers.get('ratelimit-remaining'), 'reset dalam', dari.headers.get('ratelimit-reset'), 'dtk');
  const h = await habiskan();
  catat('kuota dihabiskan dengan', h.permintaan, 'permintaan GET tanpa autentikasi; status terakhir', h.status, '; reset dalam', h.reset, 'dtk');
  if (h.status !== 429) { catat('TIDAK mencapai 429; berhenti'); process.exit(2); }
  const resetPada = Date.now() + (h.reset + 6) * 1000;
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const halaman = [];
  const hasil = { fase: 'galat', habiskan: h, kasus: [] };
  const kasus = [];
  for (const tema of ['light', 'dark']) for (const hal of HALAMAN) {
    if (tema === 'dark' && !['arah-saya', 'langkah-saya'].includes(hal.k)) continue;
    kasus.push({ tema, hal });
  }
  for (const { tema, hal } of kasus) {
    const ctx = await browser.newContext({ viewport: VP, colorScheme: tema, locale: 'id-ID', storageState: 'sesi-ux-b.json' });
    const page = await ctx.newPage();
    const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 120)));
    const api = []; page.on('response', (r) => { if (r.url().includes('/api/v1')) api.push(`${r.request().method()} ${new URL(r.url()).pathname.replace('/api/v1', '')} ${r.status()}`); });
    await page.goto(BASE + hal.rute, { waitUntil: 'domcontentloaded', timeout: 300000 });
    const t0 = Date.now(); let ketemu = false;
    while (Date.now() - t0 < 60000) { const t = await teksHalaman(page); if (hal.judul.test(t)) { ketemu = true; break; } await tunggu(300); }
    await tunggu(900);
    const t = await teksHalaman(page);
    const tombol = await page.getByRole('button', { name: /Coba lagi/ }).count();
    const alertEl = await page.getByRole('alert').count();
    await page.screenshot({ path: `${KELUAR}/galat-${hal.k}__${tema}.png` });
    const sekitar = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    const jumlah429 = api.filter((x) => / 429$/.test(x)).length;
    catat(`${hal.k} ${tema}: galat tampil=${ketemu} tombolCobaLagi=${tombol} role=alert=${alertEl} api429=${jumlah429}/${api.length} luap=${sekitar.sw > sekitar.cw ? 'YA' : 'tidak'} pageerror=${galat.length} :: ${t.slice(0, 160)}`);
    hasil.kasus.push({ k: hal.k, tema, galatTampil: ketemu, tombolCobaLagi: tombol, roleAlert: alertEl, api429: jumlah429, apiTotal: api.length, sw: sekitar.sw, cw: sekitar.cw, pageerror: galat.length, teks: t.slice(0, 200) });
    halaman.push({ ctx, page, hal, tema, galat });
  }
  const tunggu_ms = Math.max(0, resetPada - Date.now());
  catat('menunggu jendela kuota berganti:', Math.ceil(tunggu_ms / 1000), 'dtk (halaman galat tetap terbuka)');
  await tunggu(tunggu_ms);
  const cek = await fetch(API + '/tujuan'); catat('kuota sesudah menunggu: status', cek.status, 'sisa', cek.headers.get('ratelimit-remaining'));
  hasil.sesudahTunggu = { status: cek.status, sisa: cek.headers.get('ratelimit-remaining') };
  for (const { page, hal, tema, galat } of halaman) {
    const tombol = page.getByRole('button', { name: /Coba lagi/ }).first();
    const ada = await tombol.count();
    if (!ada) { catat(`${hal.k} ${tema}: tombol Coba lagi tidak ada`); continue; }
    await tombol.scrollIntoViewIfNeeded().catch(() => {});
    await tombol.click();
    const t0 = Date.now(); let pulih = false;
    while (Date.now() - t0 < 45000) { const t = await teksHalaman(page); if (!hal.judul.test(t) && t.length > 80) { pulih = true; break; } await tunggu(300); }
    await tunggu(1400);
    await page.screenshot({ path: `${KELUAR}/pulih-${hal.k}__${tema}.png` });
    const t = await teksHalaman(page);
    const sekitar = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    catat(`${hal.k} ${tema}: pulih=${pulih} dalam ${Math.round((Date.now() - t0) / 100) / 10} dtk luap=${sekitar.sw > sekitar.cw ? 'YA' : 'tidak'} pageerror=${galat.length} :: ${t.slice(0, 140)}`);
    const k = hasil.kasus.find((x) => x.k === hal.k && x.tema === tema); if (k) Object.assign(k, { pulih, pageerrorAkhir: galat.length, teksPulih: t.slice(0, 160) });
  }
  fs.writeFileSync(`${KELUAR}/galat-galat.json`, JSON.stringify(hasil, null, 1));
  await browser.close();
}

(FASE === 'memuat' ? memuat() : galatDanPulih()).catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
