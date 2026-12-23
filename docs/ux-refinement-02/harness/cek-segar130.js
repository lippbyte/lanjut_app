// Penyelidikan satu temuan: font130 arah-saya-segar 360x640 melaporkan satu <div> dari -8 sampai 368.
// Dugaan: lapisan pembuka (splash) yang sedang memudar. Cek pada dua waktu: seperti font130 (3,4 dtk) dan sesudah mapan (9 dtk).
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';

const CARI = () => {
  const vw = window.innerWidth; const hasil = [];
  const terpotong = (el) => {
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      const c = getComputedStyle(p);
      if (/(hidden|auto|scroll|clip)/.test(c.overflowX)) { const r = p.getBoundingClientRect(); if (r.right <= vw + 1 && r.left >= -1) return true; }
    }
    return false;
  };
  const rantai = (el) => {
    const r = []; for (let p = el; p && p !== document.documentElement && r.length < 7; p = p.parentElement) {
      const c = getComputedStyle(p); const b = p.getBoundingClientRect();
      r.push({ tag: p.tagName.toLowerCase(), id: p.id || '', testid: p.getAttribute('data-testid') || '', aria: (p.getAttribute('aria-label') || '').slice(0, 30), pos: c.position, tf: c.transform === 'none' ? '' : c.transform.slice(0, 40), op: c.opacity, ovx: c.overflowX, l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), h: Math.round(b.height), z: c.zIndex, pe: c.pointerEvents });
    } return r;
  };
  for (const el of document.querySelectorAll('body *')) {
    const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden' || c.position === 'fixed') continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    if (r.right > vw + 1.5 || r.left < -1.5) { if (!terpotong(el)) hasil.push({ tag: el.tagName.toLowerCase(), kiri: Math.round(r.left), kanan: Math.round(r.right), rantai: rantai(el) }); }
  }
  const akar = document.scrollingElement || document.documentElement;
  return { jumlah: hasil.length, contoh: hasil.slice(0, 3), scrollW: akar.scrollWidth, vw, adaSplash: !!document.querySelector('[data-testid*="pembuka"], [aria-label*="Pembuka"]') };
};
const SKALA = (k) => {
  for (const e of document.querySelectorAll('body *')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (!e.dataset.f0) { const c = getComputedStyle(e); e.dataset.f0 = String(parseFloat(c.fontSize)); e.dataset.l0 = c.lineHeight.endsWith('px') ? String(parseFloat(c.lineHeight)) : ''; }
    e.style.setProperty('font-size', (+e.dataset.f0 * k) + 'px', 'important');
    if (e.dataset.l0) e.style.setProperty('line-height', (+e.dataset.l0 * k) + 'px', 'important');
  }
};

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, colorScheme: 'light', locale: 'id-ID', storageState: 'sesi-ux.json' });
  const page = await ctx.newPage();
  const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 100)));
  await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' });
  const keluar = {};
  await tunggu(2600); await tunggu(800);
  await page.evaluate(SKALA, 1.3); await tunggu(700);
  keluar.awal = await page.evaluate(CARI);
  await page.screenshot({ path: 'shot/uji/cek-segar130-awal.png' });
  await tunggu(6000);
  keluar.mapan = await page.evaluate(CARI);
  await page.screenshot({ path: 'shot/uji/cek-segar130-mapan.png' });
  // Tanpa penskalaan: apakah elemen itu ada di 100% juga pada waktu awal?
  keluar.pageerror = galat;
  fs.writeFileSync('shot/uji/cek-segar130.json', JSON.stringify(keluar, null, 1));
  console.log('awal  : luapan', keluar.awal.jumlah, 'scrollW', keluar.awal.scrollW, '/', keluar.awal.vw);
  console.log('mapan : luapan', keluar.mapan.jumlah, 'scrollW', keluar.mapan.scrollW, '/', keluar.mapan.vw);
  for (const c of keluar.awal.contoh) { console.log('contoh awal', c.tag, c.kiri, c.kanan); for (const r of c.rantai) console.log('   ', JSON.stringify(r)); }
  console.log('pageerror', galat.length);
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
