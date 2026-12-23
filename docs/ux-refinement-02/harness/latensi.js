// Latensi umpan tekan per bingkai (UX Refinement 02): berapa ms dari pointerdown sampai umpan pertama terlihat berubah.
// Browser nyata, backend dev nyata (akun B), mouse. Sampel per requestAnimationFrame selama 260 ms sejak pointerdown;
// yang diamati opasitas dan skala kontrol DAN seluruh turunannya (umpan bisa di lapisan, halo, kapsul tab, atau isi).
// Keluaran: shot/uji/hasil-latensi.json
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR || 'shot/uji';
fs.mkdirSync(KELUAR, { recursive: true });

const KONTROL = [
  { nama: 'baris-pintasan (baris, isi meredup)', rute: '/arah-saya', cari: (p) => p.getByRole('button', { name: /^Jelajah/ }).first() },
  { nama: 'zona-langkah-berikutnya (kartu, lapisan)', rute: '/arah-saya', cari: (p) => p.getByRole('button', { name: /Langkah berikutnya/ }).first() },
  { nama: 'tab-langkah-saya (kapsul ikon dan ikon mengecil)', rute: '/arah-saya', cari: (p) => p.getByRole('link', { name: /^Langkah Saya/ }).or(p.getByRole('button', { name: /^Langkah Saya/ })).first() },
  { nama: 'tombol-tambah-langkah (tombol, lapisan dan skala)', rute: '/langkah-saya', cari: (p) => p.getByRole('button', { name: /^Tambah langkah/ }).first() },
];

const maksSel = (x, y) => Math.max(0, ...x.map((v, i) => Math.abs(v - y[i])));

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const hasil = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', locale: 'id-ID', storageState: 'sesi-ux-b.json', reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  let rute = '';
  for (const k of KONTROL) {
    if (k.rute !== rute) { await page.goto(BASE + k.rute, { waitUntil: 'domcontentloaded', timeout: 90000 }); await tunggu(4500); rute = k.rute; }
    const el = k.cari(page);
    if (!(await el.count())) { hasil.push({ kontrol: k.nama, galat: 'kontrol tidak ditemukan' }); continue; }
    await el.scrollIntoViewIfNeeded(); await tunggu(500);
    const kotak = await el.boundingBox();
    const px = kotak.x + kotak.width / 2, py = kotak.y + kotak.height / 2;
    await page.mouse.move(px, py); await tunggu(500);
    // Pasang pengambil sampel, lalu tekan. Sampel dicatat per bingkai relatif terhadap pointerdown.
    const pegangan = await el.elementHandle();
    await page.evaluate((e) => {
      window.__samp = { s: [] };
      const baca = () => {
        const semua = [e, ...Array.from(e.querySelectorAll('*')).slice(0, 24)];
        const op = semua.map((n) => +(+getComputedStyle(n).opacity).toFixed(3));
        const sk = semua.map((n) => { const m = getComputedStyle(n).transform; return m && m !== 'none' ? +(+m.match(/matrix\(([^,]+)/)[1]).toFixed(4) : 1; });
        return { op, sk };
      };
      document.addEventListener('pointerdown', (ev) => {
        window.__samp.awal = baca();
        const mulai = performance.now();
        const tik = () => { window.__samp.s.push({ t: +(performance.now() - ev.timeStamp).toFixed(1), ...baca() }); if (performance.now() - mulai < 260) requestAnimationFrame(tik); };
        requestAnimationFrame(tik);
      }, { once: true, capture: true });
    }, pegangan);
    await page.mouse.down(); await tunggu(420);
    const samp = await page.evaluate(() => window.__samp);
    await page.mouse.move(2, 2); await page.mouse.up(); await tunggu(500);
    const a = samp.awal; const s = samp.s;
    const beda = (x) => maksSel(x.op, a.op) > 0.015 || maksSel(x.sk, a.sk) > 0.002;
    const pertama = s.find(beda);
    const akhir = s[s.length - 1];
    const selisih = (x) => ({ maksOpasitas: +maksSel(x.op, a.op).toFixed(3), maksSkala: +maksSel(x.sk, a.sk).toFixed(4) });
    const di100 = s.find((x) => x.t >= 100) || akhir;
    hasil.push({
      kontrol: k.nama, bingkai: s.length,
      umpanPertamaMs: pertama ? pertama.t : null,
      umpanPertama: pertama ? selisih(pertama) : null,
      di100ms: selisih(di100),
      akhir: { t: akhir.t, ...selisih(akhir) },
    });
  }
  await ctx.close();
  await browser.close();
  fs.writeFileSync(`${KELUAR}/hasil-latensi.json`, JSON.stringify(hasil, null, 1));
  for (const h of hasil) console.log(h.galat ? `${h.kontrol}: ${h.galat}` : `${h.kontrol}: umpan pertama ${h.umpanPertamaMs} ms ${JSON.stringify(h.umpanPertama)}; di 100 ms ${JSON.stringify(h.di100ms)}; akhir ${JSON.stringify(h.akhir)}`);
})().catch((e) => { console.error('FATAL', e.message.split('\n').slice(0, 3).join(' | ')); process.exit(1); });
