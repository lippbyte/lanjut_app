// Mengukur transisi pindah tab: opasitas EFEKTIF (hasil kali opasitas leluhur sampai #konten-utama) judul langit,
// elemen isi lembar, app bar, dan tab bar tiap bingkai; plus selisih bingkai (jank).
// Env: AKUN (b), DARI (/arah-saya), KE (Langkah Saya,Jejak Waktu,Arah Saya), W, H, TEMA, KURANGI, KELUAR
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const SESI = { a: 'sesi-ux.json', b: 'sesi-ux-b.json', c: 'sesi-ux-c.json' };

(async () => {
  const akun = process.env.AKUN || 'b';
  const dari = process.env.DARI || '/arah-saya';
  const ke = (process.env.KE || 'Langkah Saya,Jejak Waktu,Arah Saya').split(',');
  const w = +(process.env.W || 390), h = +(process.env.H || 844);
  const tema = process.env.TEMA || 'light';
  const keluar = process.env.KELUAR || 'shot/transisi'; fs.mkdirSync(keluar, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, colorScheme: tema, locale: 'id-ID', storageState: SESI[akun],
    reducedMotion: process.env.KURANGI ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 160)));
  await page.goto(BASE + dari, { waitUntil: 'domcontentloaded', timeout: 300000 });
  await page.waitForFunction(() => document.body.innerText.length > 60, null, { timeout: 120000 }).catch(() => {});
  await tunggu(3500);

  const hasil = [];
  for (const nama of ke) {
    await page.evaluate(() => {
      const efektif = (el) => { let o = 1; for (let n = el; n && n.id !== 'konten-utama'; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o; };
      const efektifPenuh = (el) => { let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o; };
      window.__rec = []; window.__t0 = performance.now(); let prev = window.__t0;
      const f = (now) => {
        const judul = document.querySelector('#konten-utama h1');
        const isi = [...document.querySelectorAll('#konten-utama [role="button"], #konten-utama [role="checkbox"], #konten-utama [role="progressbar"]')].filter((e) => !e.closest('h1')).pop();
        const lembar = [...document.querySelectorAll('#konten-utama div')].find((e) => { const c = getComputedStyle(e); return c.borderTopLeftRadius === '28px' && c.marginTop === '-28px'; });
        const bar = document.querySelector('[role="banner"]');
        const tab = document.querySelector('nav');
        window.__rec.push({
          t: +(now - window.__t0).toFixed(1), dt: +(now - prev).toFixed(1),
          langit: judul ? +efektif(judul).toFixed(3) : null,
          isi: isi ? +efektif(isi).toFixed(3) : null,
          lembar: lembar ? +parseFloat(getComputedStyle(lembar).opacity).toFixed(3) : null,
          appbar: bar ? +efektifPenuh(bar).toFixed(3) : null,
          tabbar: tab ? +efektifPenuh(tab).toFixed(3) : null,
        });
        prev = now; window.__id = requestAnimationFrame(f);
      };
      window.__id = requestAnimationFrame(f);
    });
    await page.getByRole('link', { name: new RegExp('^' + nama) }).or(page.getByRole('button', { name: new RegExp('^' + nama) })).first().click();
    await tunggu(650);
    const rec = await page.evaluate(() => { cancelAnimationFrame(window.__id); return window.__rec; });
    const dt = rec.map((r) => r.dt).slice(1).sort((a, b) => a - b);
    const q = (p) => dt.length ? dt[Math.min(dt.length - 1, Math.floor(dt.length * p))] : null;
    const min = (k) => Math.min(...rec.map((r) => r[k]).filter((v) => v != null));
    const awal = rec.findIndex((r) => r.isi != null && r.isi < 1);
    hasil.push({
      ke: nama, bingkai: rec.length, p50: q(0.5), p95: q(0.95), maks: dt[dt.length - 1], lebih33: dt.filter((x) => x > 33.4).length,
      langitMin: min('langit'), isiMin: min('isi'), appbarMin: min('appbar'), tabbarMin: min('tabbar'),
      lembarMin: min('lembar'),
      lembarJejak: rec.filter((r) => r.lembar != null && r.lembar < 1).slice(0, 14).map((r) => `${r.t}:${r.lembar}`).join(' '),
      isiPertama: rec.slice(0, 14).map((r) => `${r.t}:${r.isi}`).join(' '),
    });
    console.log(JSON.stringify(hasil[hasil.length - 1]));
    await page.screenshot({ path: `${keluar}/setelah-${nama.replace(/\s/g, '-')}.png` });
  }
  fs.writeFileSync(`${keluar}/transisi-${w}x${h}-${tema}${process.env.KURANGI ? '-kurangi' : ''}.json`, JSON.stringify({ hasil, pageerror: galat }, null, 1));
  console.log('pageerror', galat.length);
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
