// Tangkapan matriks SESUDAH yang sadar batas laju (API: 300 permintaan / 15 menit / IP). Satu konteks per
// (viewport, akun); pindah halaman lewat router di dalam aplikasi (tanpa muat ulang); terang lalu gelap lewat
// emulateMedia pada halaman yang sama; galat/429 terdeteksi dari teks dan diulang setelah jendela batas mereda.
// Juga mengukur luapan horizontal dan CLS pada tiap halaman. Env: KELUAR, VIEWPORT, HALAMAN, AKUN.
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR; if (!KELUAR) throw new Error('KELUAR wajib');
fs.mkdirSync(KELUAR, { recursive: true });
const VIEWPORT = (process.env.VIEWPORT || '360x640,390x844,430x932,768x1024,1280x800').split(',').map((v) => v.split('x').map(Number));
const FILTER = process.env.HALAMAN ? process.env.HALAMAN.split(',') : null;
const AKUN = process.env.AKUN ? process.env.AKUN.split(',') : ['a', 'b'];
const SESI = { a: 'sesi-ux.json', b: 'sesi-ux-b.json' };

const kuliner = async (p) => { await p.getByRole('button', { name: /Kuliner/ }).first().click(); await tunggu(2200); };
const HALAMAN = {
  a: [
    { k: 'arah-saya-segar', rute: '/arah-saya' },
    { k: 'jelajah', rute: '/discover' },
    { k: 'bidang-kuliner', rute: '/discover', aksi: kuliner },
    { k: 'bidang-jalur-bekerja', rute: '/discover', aksi: async (p) => { await kuliner(p); await p.getByRole('button', { name: /^Bekerja/ }).first().click(); await tunggu(2200); } },
    { k: 'tulis-tujuan', rute: '/jalur-tujuan-tulis' },
    { k: 'akun', rute: '/akun' },
  ],
  b: [
    { k: 'arah-saya-data', rute: '/arah-saya' },
    { k: 'langkah-saya', rute: '/langkah-saya' },
    { k: 'jalur-saya', rute: '/jalur-tujuan' },
    { k: 'jejak-waktu', rute: '/jejak-waktu', aksi: async (p) => { const b = p.getByRole('button', { name: /Perkembangan terbaru/ }).first(); if (await b.count() && (await b.getAttribute('aria-expanded')) !== 'true') { await b.click(); await tunggu(700); } } },
  ],
};

let sisa = 300, reset = 0, lihat = Date.now(), dipakai = 0;
function pantau(page) {
  page.on('response', (r) => {
    if (!r.url().includes('/api/v1')) return; dipakai++;
    const h = r.headers();
    if (h['ratelimit-remaining'] !== undefined) { sisa = +h['ratelimit-remaining']; reset = +h['ratelimit-reset']; lihat = Date.now(); }
  });
}
async function jatah(butuh) {
  const sisaWaktu = reset - (Date.now() - lihat) / 1000;
  if (sisa < butuh && sisaWaktu > 0) { console.log(`  [jatah ${sisa} < ${butuh}] menunggu ${Math.ceil(sisaWaktu)} dtk`); await tunggu((sisaWaktu + 5) * 1000); sisa = 300; reset = 0; }
}
const GALAT_TEKS = () => /Belum bisa memuat|Terlalu banyak permintaan|Coba lagi/i.test(document.body.innerText);
const CARI_LUAPAN = () => {
  const vw = window.innerWidth; const hasil = [];
  const terpotong = (el) => { for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) { const c = getComputedStyle(p); if (/(hidden|auto|scroll|clip)/.test(c.overflowX)) { const r = p.getBoundingClientRect(); if (r.right <= vw + 1 && r.left >= -1) return true; } } return false; };
  for (const el of document.querySelectorAll('body *')) {
    const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden' || c.position === 'fixed') continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    if ((r.right > vw + 1.5 || r.left < -1.5) && !terpotong(el)) hasil.push({ tag: el.tagName.toLowerCase(), label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40), kiri: Math.round(r.left), kanan: Math.round(r.right), vw });
  }
  return { jumlah: hasil.length, contoh: hasil.slice(0, 4) };
};
const TAB = { '/arah-saya': 'Arah Saya', '/discover': 'Jelajah', '/langkah-saya': 'Langkah Saya', '/jejak-waktu': 'Jejak Waktu', '/jalur-tujuan': 'Jalur Saya' };
/** Pindah lewat tab (tanpa muat ulang) bila ada; selain itu muat penuh. */
async function pindah(page, rute) {
  await page.evaluate(() => { window.__cls = 0; window.__klaster = []; });
  const nama = TAB[rute];
  if (nama) {
    const t = page.getByRole('link', { name: new RegExp('^' + nama) }).or(page.getByRole('button', { name: new RegExp('^' + nama) })).first();
    if (await t.count()) { await t.click(); return; }
  }
  await page.goto(BASE + rute, { waitUntil: 'domcontentloaded' });
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ringkas = []; const galat = []; let n = 0;
  for (const [w, h] of VIEWPORT) for (const akun of AKUN) {
    const daftar = HALAMAN[akun].filter((x) => !FILTER || FILTER.includes(x.k)); if (!daftar.length) continue;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: 'light', locale: 'id-ID', storageState: SESI[akun], deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { window.__cls = 0; window.__klaster = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; window.__klaster.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime) }); } }).observe({ type: 'layout-shift', buffered: true }); } catch {} });
    const page = await ctx.newPage(); pantau(page); page.on('pageerror', (e) => galat.push(`${w}x${h} ${akun}: ${e.message.slice(0, 100)}`));
    let awal = true;
    for (const hal of daftar) {
      for (let coba = 1; coba <= 3; coba++) {
        try {
          await jatah(awal ? 45 : 30);
          if (awal) { await page.goto(BASE + hal.rute, { waitUntil: 'domcontentloaded' }); awal = false; }
          else await pindah(page, hal.rute);
          await tunggu(2600);
          if (hal.aksi) await hal.aksi(page);
          await tunggu(900);
          if (await page.evaluate(GALAT_TEKS) && !hal.galatBoleh) { console.log(`  ${hal.k} ${w}x${h}: keadaan galat terdeteksi (percobaan ${coba}); sisa jatah ${sisa}`); sisa = Math.min(sisa, 0); await jatah(1); awal = true; continue; }
          const cls = await page.evaluate(() => +window.__cls.toFixed(4));
          const lu = await page.evaluate(CARI_LUAPAN);
          await page.screenshot({ path: `${KELUAR}/${hal.k}__${w}x${h}__light.png` });
          await page.emulateMedia({ colorScheme: 'dark' }); await tunggu(800);
          await page.screenshot({ path: `${KELUAR}/${hal.k}__${w}x${h}__dark.png` });
          const luGelap = await page.evaluate(CARI_LUAPAN);
          await page.emulateMedia({ colorScheme: 'light' }); await tunggu(500);
          ringkas.push({ halaman: hal.k, viewport: `${w}x${h}`, cls, luapanTerang: lu.jumlah, luapanGelap: luGelap.jumlah, contoh: lu.contoh.concat(luGelap.contoh).slice(0, 3) });
          n += 2; console.log(`ok ${hal.k} ${w}x${h} cls=${cls} luapan=${lu.jumlah}/${luGelap.jumlah} sisa=${sisa}`);
          break;
        } catch (e) { galat.push(`${hal.k} ${w}x${h} (coba ${coba}): ${e.message.split('\n')[0]}`); awal = true; await tunggu(1500); }
      }
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(`${KELUAR}/ringkas-tangkap.json`, JSON.stringify({ ringkas, galat, permintaanApi: dipakai }, null, 1));
  console.log('selesai', n, 'tangkapan; permintaan API', dipakai, '; galat', galat.length); galat.slice(0, 10).forEach((g) => console.log('  ', g));
})();
