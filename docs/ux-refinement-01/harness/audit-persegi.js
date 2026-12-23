// Audit kontrol tanpa sudut (aturan "baris" di Sentuh): untuk tiap kontrol interaktif yang di keadaan diam tidak punya
// sudut sama sekali, ukur latar dan transform saat diam, hover, dan tekan (tanpa melepas), lalu batalkan.
// Harapan sesudah aturan: latar tidak berganti, skala 1, lapisan keadaan membulat (radius > 0) dan opacity naik.
// Env: KELUAR (folder hasil), VIEWPORT (mis. 390x844), AKUN (a|b).
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR || 'shot/uji'; fs.mkdirSync(KELUAR, { recursive: true });
const [W, H] = (process.env.VIEWPORT || '390x844').split('x').map(Number);
const AKUN = process.env.AKUN || 'a';
const SESI = { a: 'sesi-ux.json', b: 'sesi-ux-b.json' };
const RUTE = {
  a: ['/arah-saya', '/discover', '/jalur-tujuan-tulis', '/akun'],
  b: ['/arah-saya', '/langkah-saya', '/jalur-tujuan', '/jejak-waktu'],
};
const SEL = '[role="button"], [role="link"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"]';

const ukurDiam = () => {
  const px = (v) => parseFloat(v) || 0;
  const hasil = [];
  document.querySelectorAll('[role="button"], [role="link"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"]').forEach((el, i) => {
    const c = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (c.display === 'none' || c.visibility === 'hidden' || r.width < 2 || r.height < 2) return;
    const sudut = [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomLeftRadius, c.borderBottomRightRadius].map(px);
    hasil.push({ i, persegi: sudut.every((v) => v === 0), label: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44), w: Math.round(r.width), h: Math.round(r.height), peran: el.getAttribute('role') });
  });
  return hasil;
};
const gaya = (el) => {
  const c = getComputedStyle(el);
  const lap = el.querySelector(':scope > div[aria-hidden="true"]:last-child');
  const cl = lap ? getComputedStyle(lap) : null;
  return {
    latar: c.backgroundColor, transform: c.transform, outline: `${c.outlineStyle} ${c.outlineWidth}`,
    lapisanRadius: cl ? cl.borderTopLeftRadius : null, lapisanOpacity: cl ? +(+cl.opacity).toFixed(3) : null,
  };
};
const skalaDari = (m) => { if (!m || m === 'none') return 1; const a = m.match(/matrix\(([^)]+)\)/); return a ? +(+a[1].split(',')[0]).toFixed(3) : null; };

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, colorScheme: 'light', locale: 'id-ID', storageState: SESI[AKUN], deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const galat = [];
  page.on('pageerror', (e) => galat.push(String(e.message).slice(0, 120)));
  const semua = [];
  for (const rute of (process.env.RUTE_PILIH ? process.env.RUTE_PILIH.split(',') : RUTE[AKUN])) {
    await page.goto(BASE + rute, { waitUntil: 'domcontentloaded' }); await tunggu(3200);
    if (process.env.BUKA === '1') {
      const lipat = page.locator('[aria-expanded="false"]');
      const n = Math.min(await lipat.count(), 6);
      for (let k = 0; k < n; k++) { try { await lipat.nth(0).click({ timeout: 2500 }); await tunggu(500); } catch {} }
    }
    const daftar = await page.evaluate(ukurDiam);
    const persegi = daftar.filter((d) => d.persegi);
    console.log(`${rute}: ${daftar.length} kontrol, ${persegi.length} tanpa sudut`);
    for (const d of persegi.slice(0, 14)) {
      const el = page.locator(SEL).nth(d.i);
      try {
        // Tengah viewport: menghindari bilah atas dan bilah tab yang menetap (penunjuk akan mengenai bilah itu, bukan kontrol).
        await el.evaluate((e) => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await tunggu(320);
        const kotak = await el.boundingBox(); if (!kotak) continue;
        const kena = await el.evaluate((e, [x, y]) => { const t = document.elementFromPoint(x, y); return !!t && (e === t || e.contains(t)); }, [kotak.x + kotak.width / 2, kotak.y + kotak.height / 2]);
        if (!kena) { semua.push({ rute, label: d.label, peran: d.peran, w: d.w, h: d.h, terkenaPointer: false }); continue; }
        const diam = await el.evaluate(gaya);
        await page.mouse.move(kotak.x + kotak.width / 2, kotak.y + kotak.height / 2); await tunggu(280);
        const hover = await el.evaluate(gaya);
        await page.mouse.down(); await tunggu(220);
        const tekan = await el.evaluate(gaya);
        await page.mouse.move(2, 2); await page.mouse.up(); await tunggu(260);
        const sesudah = await el.evaluate(gaya);
        semua.push({ rute, label: d.label, peran: d.peran, w: d.w, h: d.h, diam, hover, tekan, sesudah,
          skalaTekan: skalaDari(tekan.transform), latarBerganti: diam.latar !== hover.latar || diam.latar !== tekan.latar });
      } catch (e) { semua.push({ rute, label: d.label, galat: e.message.split('\n')[0] }); }
    }
  }
  await browser.close();
  fs.writeFileSync(`${KELUAR}/hasil-persegi-${AKUN}-${W}x${H}${process.env.SUFIKS || ''}.json`, JSON.stringify({ viewport: `${W}x${H}`, akun: AKUN, kontrol: semua, galatHalaman: galat }, null, 1));
  let buruk = 0;
  for (const k of semua) {
    if (k.galat) { console.log(`  ? ${k.rute} "${k.label}": ${k.galat}`); continue; }
    if (k.terkenaPointer === false) { console.log(`  -- ${k.rute} "${k.label}": penunjuk tidak mengenai kontrol (tertutup bilah menetap); tidak dinilai`); continue; }
    // Skala: baris = 1. Sel bilah tab sengaja `ikon` (0.9, ikonnya yang mengecil). Yang dilarang: latar berganti atau lapisan persegi.
    const ok = !k.latarBerganti && k.skalaTekan <= 1 && k.tekan.lapisanOpacity > 0 && parseFloat(k.tekan.lapisanRadius) > 0 && (k.skalaTekan === 1 || k.w < 100);
    if (!ok) buruk++;
    console.log(`  ${ok ? 'ok ' : 'XX '} ${k.rute.padEnd(20)} ${k.peran.padEnd(8)} ${String(k.w).padStart(4)}x${String(k.h).padEnd(3)} "${k.label}" | latar ${k.diam.latar} -> hover ${k.hover.latar} -> tekan ${k.tekan.latar} | skala ${k.skalaTekan} | lapisan r=${k.tekan.lapisanRadius} op=${k.tekan.lapisanOpacity}`);
  }
  const tdkKena = semua.filter((k) => k.terkenaPointer === false).length;
  console.log(`ringkas ${AKUN} ${W}x${H}: ${semua.length - tdkKena} kontrol tanpa sudut diuji; ${buruk} tidak sesuai harapan; ${tdkKena} tidak terkena penunjuk; pageerror ${galat.length}`);
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
