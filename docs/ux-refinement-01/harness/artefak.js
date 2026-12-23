// Investigasi artefak "rectangle" saat ditekan: tekan tanpa melepas, lepas di luar (batal), catat gaya terhitung + crop.
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE, SHOT } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR || SHOT;
const HANYA = process.env.HANYA ? process.env.HANYA.split(',') : null;
const TARGET_SEMUA = [
  { rute: '/arah-saya', nama: 'kartu-langkah-utama', cari: (p) => p.getByRole('button', { name: /Langkah berikutnya/ }).first() },
  { rute: '/arah-saya', nama: 'ubin-jelajah', cari: (p) => p.getByRole('button', { name: /^Jelajah/ }).first() },
  { rute: '/arah-saya', nama: 'chip-atau-tombol-ubah', cari: (p) => p.getByRole('button', { name: /^Ubah$/ }).first() },
  { rute: '/akun', nama: 'baris-keluar', cari: (p) => p.getByRole('button', { name: /^Keluar$/ }).last() },
  { rute: '/akun', nama: 'baris-daftar-akun', cari: (p) => p.getByRole('link').or(p.getByRole('button')).filter({ hasText: /Ubah|Kebijakan|Mode|Tampilan|Privasi|Keluar/ }).first() },
  { rute: '/discover', nama: 'kartu-bidang', cari: (p) => p.getByRole('button', { name: /Kuliner/ }).first() },
];
const TARGET = TARGET_SEMUA.filter((t) => !HANYA || HANYA.includes(t.nama));
async function selidiki(konteks, nama) {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ ...konteks, storageState: 'sesi-ux.json', colorScheme: 'light', locale: 'id-ID' });
  const page = await ctx.newPage();
  const hasil = [];
  for (const t of TARGET) {
    if (!page.url().endsWith(t.rute)) { await page.goto(BASE + t.rute, { waitUntil: 'domcontentloaded' }); await tunggu(3500); }
    const el = t.cari(page);
    if (!(await el.count())) { hasil.push({ nama: t.nama, ada: false }); continue; }
    await el.scrollIntoViewIfNeeded();
    const kotak = await el.boundingBox();
    const klip = { x: Math.max(0, kotak.x - 12), y: Math.max(0, kotak.y - 12), width: kotak.width + 24, height: kotak.height + 24 };
    const gaya = (e) => { const c = getComputedStyle(e); return { latar: c.backgroundColor, outline: `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor} off ${c.outlineOffset}`, radius: c.borderRadius, transisi: c.transitionProperty + ' ' + c.transitionDuration, tapHighlight: c.webkitTapHighlightColor, transform: c.transform, opacity: c.opacity, kursor: c.cursor, tabindex: e.getAttribute('tabindex'), overflow: c.overflow }; };
    const sebelum = await el.evaluate(gaya);
    await page.screenshot({ path: `${KELUAR}/artefak-${nama}-${t.nama}-1-diam.png`, clip: klip });
    await page.mouse.move(kotak.x + kotak.width / 2, kotak.y + kotak.height / 2);
    await tunggu(250);
    const hover = await el.evaluate(gaya);
    await page.screenshot({ path: `${KELUAR}/artefak-${nama}-${t.nama}-2-hover.png`, clip: klip });
    await page.mouse.down(); await tunggu(160);
    const tekan = await el.evaluate(gaya);
    await page.screenshot({ path: `${KELUAR}/artefak-${nama}-${t.nama}-3-tekan.png`, clip: klip });
    // batalkan: geser keluar sebelum melepas
    await page.mouse.move(2, 2); await page.mouse.up(); await tunggu(300);
    const fokusAktif = await page.evaluate(() => { const a = document.activeElement; return a ? (a.getAttribute('aria-label') || a.tagName) : null; });
    const sesudah = await el.evaluate(gaya);
    await page.screenshot({ path: `${KELUAR}/artefak-${nama}-${t.nama}-4-sesudah-batal.png`, clip: klip });
    // papan ketik: Tab lalu fokus ke elemen -> cincin HARUS tampil
    await page.mouse.move(2, 2); await page.keyboard.press('Tab'); await el.focus(); await tunggu(300);
    const papanKetik = await el.evaluate(gaya);
    await page.screenshot({ path: `${KELUAR}/artefak-${nama}-${t.nama}-5-papan-ketik.png`, clip: klip });
    hasil.push({ nama: t.nama, ada: true, sebelum, hover, tekan, sesudahBatal: sesudah, papanKetik, fokusAktif });
  }
  fs.writeFileSync(`${KELUAR}/artefak-${nama}${process.env.SUFIKS || ''}.json`, JSON.stringify(hasil, null, 1));
  for (const h of hasil) {
    if (!h.ada) { console.log(`[${nama}] ${h.nama}: TIDAK ADA`); continue; }
    console.log(`[${nama}] ${h.nama} | fokusAktif=${h.fokusAktif}`);
    for (const k of ['sebelum', 'hover', 'tekan', 'sesudahBatal', 'papanKetik']) console.log(`   ${k.padEnd(12)} latar=${h[k].latar} outline=[${h[k].outline}] radius=${h[k].radius} transisi=[${h[k].transisi}] tap=${h[k].tapHighlight} transform=${h[k].transform} opacity=${h[k].opacity}`);
  }
  await browser.close();
}
(async () => {
  await selidiki({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, 'seluler');
  await selidiki({ viewport: { width: 1280, height: 800 } }, 'desktop');
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
