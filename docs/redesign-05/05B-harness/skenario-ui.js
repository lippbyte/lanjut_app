// Skenario REV05-02 / REV05-03 (UI). Argumen: label (sebelum|sesudah)
const { buka, stateBaru, J, KARTU, TUJUAN_PANJANG, BASE, BUKTI } = require('./harness');
const path = require('path');
const label = process.argv[2] || 'sesudah';
const hasil = {};
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

async function ukurLangkah(lebar, tinggi, skala) {
  const { browser, page, galatHalaman } = await buka({ lebar, tinggi });
  await page.goto(`${BASE}/langkah-saya`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.getByRole('radio').first().waitFor({ timeout: 180000 });
  await tunggu(3500);
  if (skala !== 1) {
    // Simulasi fontScale 130%: kalikan ukuran font dan tinggi baris semua teks (RN web tidak membaca skala font OS).
    await page.evaluate((k) => { for (const e of document.querySelectorAll('body *')) { const c = getComputedStyle(e); if (e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { e.style.setProperty('font-size', parseFloat(c.fontSize) * k + 'px', 'important'); if (c.lineHeight.endsWith('px')) e.style.setProperty('line-height', parseFloat(c.lineHeight) * k + 'px', 'important'); } } }, skala);
    await tunggu(500);
  }
  const r = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const pil = [...document.querySelectorAll('[role="radio"]')].map((e) => { const b = e.getBoundingClientRect(); return { teks: e.getAttribute('aria-label') || e.textContent, kiri: Math.round(b.left), kanan: Math.round(b.right), tinggi: Math.round(b.height) }; });
    window.scrollTo(200, 0); const geserX = window.scrollX; return { geserX, vw, scrollW: document.documentElement.scrollWidth, bodyScrollW: document.body.scrollWidth, pil, kananMax: Math.max(...pil.map((p) => p.kanan)) };
  });
  const berkas = path.join(BUKTI, `rev05-03-${label}-${lebar}x${tinggi}${skala !== 1 ? '-font130' : ''}.png`);
  await page.screenshot({ path: berkas });
  await browser.close();
  return { ...r, galatHalaman, berkas };
}

(async () => {
  for (const [l, t, s] of [[390, 844, 1], [360, 640, 1], [390, 844, 1.3], [360, 640, 1.3], [1280, 800, 1]]) {
    hasil[`langkah-${l}x${t}${s !== 1 ? '-font130' : ''}`] = await ukurLangkah(l, t, s);
  }
  for (const [k, v] of Object.entries(hasil)) console.log(k, JSON.stringify({ vw: v.vw, scrollW: v.scrollW, geserX: v.geserX, kananMax: v.kananMax, pil: v.pil.map((p) => `${p.kiri}-${p.kanan} h${p.tinggi}`), galat: v.galatHalaman }));
})().catch((e) => { console.error('GAGAL', e); process.exit(1); });
