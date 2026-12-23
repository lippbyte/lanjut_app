// Investigasi artefak "rectangle saat ditekan" UX Refinement 02 (Bagian 8 arahan PO). Browser nyata, backend dev nyata, tanpa mock.
// Untuk setiap kontrol di halaman: diam -> hover -> tekan-tahan -> batal (lepas di luar) dengan crop piksel, ukuran lapisan keadaan,
// transform, dan gaya terhitung. Mode: mouse | sentuh (CDP touch: tahan, batal, gulir) | papan (Tab, Enter/Spasi).
// Tidak ada klik yang berhasil (lepas selalu di luar kontrol), jadi tidak ada perubahan data. Analisis piksel dilakukan analisis-diff.py.
// Env: KELUAR (wajib), MODE, AKUN (a|b), RUTE (daftar dipisah koma), VIEWPORT (390x844), MAKS (kontrol per halaman), FASE (sebelum|sesudah).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR; if (!KELUAR) throw new Error('KELUAR wajib');
fs.mkdirSync(KELUAR, { recursive: true });
const MODE = process.env.MODE || 'mouse';
const AKUN = process.env.AKUN || 'b';
const SESI = { a: 'sesi-ux.json', b: 'sesi-ux-b.json', c: 'sesi-ux-c.json' }[AKUN];
const [LEBAR, TINGGI] = (process.env.VIEWPORT || '390x844').split('x').map(Number);
const MAKS = +(process.env.MAKS || 14);
const RUTE = (process.env.RUTE || '/arah-saya,/langkah-saya,/jalur-tujuan,/jejak-waktu,/akun,/discover').split(',');
const MARGIN = 16;
// BAR=1: uji hanya kontrol di tepi (app bar atas dan bilah tab bawah) yang dilewati pemilihan biasa.
const BAR = process.env.BAR === '1';
const bersih = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'tanpa-nama';

let sisa = 300, reset = 0, lihat = Date.now();
function pantau(page) {
  page.on('response', (r) => {
    if (!r.url().includes('/api/v1')) return;
    const h = r.headers();
    if (h['ratelimit-remaining'] !== undefined) { sisa = +h['ratelimit-remaining']; reset = +h['ratelimit-reset']; lihat = Date.now(); }
  });
}
async function jatah(butuh) {
  const sisaWaktu = reset - (Date.now() - lihat) / 1000;
  if (sisa < butuh && sisaWaktu > 0) { console.log(`  [jatah ${sisa} < ${butuh}] tunggu ${Math.ceil(sisaWaktu)} dtk`); await tunggu((sisaWaktu + 5) * 1000); sisa = 300; reset = 0; }
}

/** Daftar kontrol interaktif yang terlihat. Menandai tiap elemen dengan data-inv agar bisa dipilih ulang. */
const DAFTAR = () => {
  const sel = '[role="button"],[role="link"],[role="checkbox"],[role="tab"],[role="radio"],[role="switch"],button,a[href]';
  const hasil = [];
  let n = 0;
  document.querySelectorAll(sel).forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || el.closest('[aria-hidden="true"]')) return;
    el.setAttribute('data-inv', String(n));
    const label = (el.getAttribute('aria-label') || el.innerText || '').replace(/\s+/g, ' ').trim();
    const warna = cs.backgroundColor.match(/[\d.]+/g) || [];
    const alfa = warna.length === 4 ? +warna[3] : (cs.backgroundColor === 'transparent' ? 0 : 1);
    hasil.push({
      n, cy: Math.round(r.top + r.height / 2), label: label.slice(0, 70), peran: el.getAttribute('role') || el.tagName.toLowerCase(),
      w: Math.round(r.width), h: Math.round(r.height),
      latar: cs.backgroundColor, alfaLatar: alfa, radius: cs.borderTopLeftRadius, tebalGaris: cs.borderTopWidth,
      bayangan: cs.boxShadow !== 'none', transform: cs.transform,
    });
    n++;
  });
  return hasil;
};
const UKUR_LAPISAN = (el) => {
  const anak = [...el.children].filter((c) => c.getAttribute('aria-hidden') === 'true' && getComputedStyle(c).position === 'absolute');
  const ov = anak[anak.length - 1];
  const cs = getComputedStyle(el);
  const gaya = { transform: cs.transform, opacityKontrol: +cs.opacity, outline: `${cs.outlineStyle} ${cs.outlineWidth}`, latar: cs.backgroundColor, userSelect: cs.userSelect };
  if (!ov) return { lapisan: null, ...gaya };
  const o = getComputedStyle(ov), r = ov.getBoundingClientRect(), re = el.getBoundingClientRect();
  return { lapisan: { opasitas: +(+o.opacity).toFixed(3), latar: o.backgroundColor, radius: o.borderTopLeftRadius, w: Math.round(r.width), h: Math.round(r.height), samaDenganKontrol: Math.abs(r.width - re.width) < 2 && Math.abs(r.height - re.height) < 2 }, ...gaya };
};

async function crop(page, kotak, nama) {
  const klip = {
    x: Math.max(0, kotak.x - MARGIN), y: Math.max(0, kotak.y - MARGIN),
    width: Math.min(LEBAR - Math.max(0, kotak.x - MARGIN), kotak.width + 2 * MARGIN),
    height: Math.min(TINGGI - Math.max(0, kotak.y - MARGIN), kotak.height + 2 * MARGIN),
  };
  await page.screenshot({ path: nama, clip: klip });
  return klip;
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const sentuh = MODE === 'sentuh';
  const ctx = await browser.newContext({
    viewport: { width: LEBAR, height: TINGGI }, colorScheme: process.env.TEMA || 'light', locale: 'id-ID', storageState: SESI,
    deviceScaleFactor: 2, hasTouch: sentuh, isMobile: sentuh,
  });
  const page = await ctx.newPage(); pantau(page);
  const galatHalaman = []; page.on('pageerror', (e) => galatHalaman.push(e.message.slice(0, 120)));
  const cdp = sentuh ? await ctx.newCDPSession(page) : null;
  const semua = [];
  let awal = true;
  for (const rute of RUTE) {
    await jatah(awal ? 40 : 25);
    if (awal) await page.goto(BASE + rute, { waitUntil: 'domcontentloaded' });
    else {
      const tab = { '/arah-saya': 'Arah Saya', '/discover': 'Jelajah', '/langkah-saya': 'Langkah Saya', '/jejak-waktu': 'Jejak Waktu', '/jalur-tujuan': 'Jalur Saya' }[rute];
      const t = tab ? page.getByRole('link', { name: new RegExp('^' + tab) }).or(page.getByRole('button', { name: new RegExp('^' + tab) })).first() : null;
      if (t && (await t.count())) await t.click(); else await page.goto(BASE + rute, { waitUntil: 'domcontentloaded' });
    }
    awal = false;
    await tunggu(3200);
    // Gambar (maskot, ilustrasi) harus sudah selesai dimuat, supaya tangkapan "diam" tidak mengira gambar yang belum muncul sebagai umpan.
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 8000 }).catch(() => {});
    await tunggu(500);
    const daftar = await page.evaluate(DAFTAR);
    // Pilih beragam: satu per kombinasi (peran, label singkat, bentuk) sampai MAKS.
    const dilihat = new Set(); const pilih = [];
    for (const d of daftar) {
      if (/lewati ke konten/i.test(d.label)) continue;
      if (BAR && !(d.cy < 64 || d.cy > TINGGI - 100)) continue;
      if (!BAR && (d.cy < 64 || d.cy > TINGGI - 100) && false) continue;
      const kunci = `${d.peran}|${d.w > 280 ? 'L' : d.w > 120 ? 'M' : 'S'}|${d.alfaLatar > 0.02 ? 'bg' : 'nobg'}|${d.radius}`;
      if (!BAR && dilihat.has(kunci) && pilih.length >= 6) continue;
      dilihat.add(kunci); pilih.push(d);
      if (pilih.length >= MAKS) break;
    }
    console.log(`${rute}: ${daftar.length} kontrol, diuji ${pilih.length}`);
    for (const d of pilih) {
      const id = `${bersih(rute)}__${String(d.n).padStart(2, '0')}-${bersih(d.label)}`;
      try {
        await page.evaluate(DAFTAR); // tandai ulang
        const el = page.locator(`[data-inv="${d.n}"]`).first();
        // scrollIntoView(nearest) seperti gulir fokus bawaan peramban: menghormati scroll-padding (scrollIntoViewIfNeeded milik Playwright tidak).
        await el.evaluate((e) => e.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
        await tunggu(120);
        if (MODE === 'papan') {
          // Gulir fokus bawaan peramban (menghormati scroll-padding) terjadi SEBELUM tangkapan "diam", dan fokus kontrol
          // sebelumnya dilepas, supaya dua tangkapan memakai kotak yang sama dan tidak memuat cincin kontrol lain.
          await page.mouse.move(2, 2);
          await el.evaluate((e) => { e.focus(); e.blur(); });
          await tunggu(250);
        }
        let kotak = await el.boundingBox(); if (!kotak) continue;
        const cx = kotak.x + kotak.width / 2, cy = kotak.y + kotak.height / 2;
        const tertutup = await page.evaluate(([x, y, n]) => { const t = document.elementFromPoint(x, y); const e = document.querySelector(`[data-inv="${n}"]`); return !(t && e && (e === t || e.contains(t))); }, [cx, cy, d.n]);
        if (tertutup || (!BAR && (cy < 60 || cy > TINGGI - 100))) { semua.push({ rute, ...d, id, dilewati: tertutup ? 'tertutup' : 'di bawah/atas bar' }); continue; }
        const rec = { rute, ...d, id, mode: MODE };
        const klip = await crop(page, kotak, `${KELUAR}/${id}__1-diam.png`);
        rec.klip = klip; rec.kotak = kotak;
        rec.diam = await el.evaluate(UKUR_LAPISAN);
        if (MODE === 'mouse') {
          await page.mouse.move(cx, cy); await tunggu(280);
          await crop(page, kotak, `${KELUAR}/${id}__2-hover.png`);
          rec.hover = await el.evaluate(UKUR_LAPISAN);
          await page.mouse.down(); await tunggu(340);
          rec.tekan = await el.evaluate(UKUR_LAPISAN);
          await crop(page, kotak, `${KELUAR}/${id}__3-tekan.png`);
          await tunggu(700); // tahan lama: pilihan teks?
          rec.pilihanTeks = await page.evaluate(() => (window.getSelection() ? window.getSelection().toString().length : 0));
          await page.mouse.move(2, 2, { steps: 3 }); await page.mouse.up(); await tunggu(520);
          rec.batal = await el.evaluate(UKUR_LAPISAN);
          await crop(page, kotak, `${KELUAR}/${id}__4-batal.png`);
          rec.fokusAktif = await page.evaluate(() => { const a = document.activeElement; return a ? (a.getAttribute('aria-label') || a.tagName) : null; });
        } else if (MODE === 'sentuh') {
          const titik = [{ x: cx, y: cy, id: 1 }];
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: titik }); await tunggu(340);
          rec.tekan = await el.evaluate(UKUR_LAPISAN);
          await crop(page, kotak, `${KELUAR}/${id}__3-tekan.png`);
          await tunggu(700);
          rec.pilihanTeks = await page.evaluate(() => (window.getSelection() ? window.getSelection().toString().length : 0));
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); await tunggu(520);
          rec.batal = await el.evaluate(UKUR_LAPISAN);
          await crop(page, kotak, `${KELUAR}/${id}__4-batal.png`);
          // gulir: sentuh lalu geser 90 pt ke atas; umpan tekan HARUS dibatalkan oleh gerak gulir
          const geser = 90;
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: titik }); await tunggu(120);
          for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx, y: cy - (geser * i) / 6, id: 1 }] }); await tunggu(30); }
          await tunggu(120);
          rec.saatGulir = await el.evaluate(UKUR_LAPISAN).catch(() => null);
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await tunggu(520);
          rec.urlSesudahGulir = page.url().replace(BASE, '');
          rec.sesudahGulir = await el.evaluate(UKUR_LAPISAN).catch(() => null);
          await el.scrollIntoViewIfNeeded().catch(() => {});
        } else if (MODE === 'papan') {
          await page.mouse.move(2, 2); await page.evaluate(() => document.activeElement && document.activeElement.blur());
          await page.keyboard.press('Escape'); // aktifkan modalitas papan ketik tanpa memindahkan fokus atau gulir (Tab menggulir ke awal)
          await el.evaluate((e) => e.focus({ preventScroll: true })); await tunggu(280);
          rec.fokus = await el.evaluate(UKUR_LAPISAN);
          await crop(page, kotak, `${KELUAR}/${id}__2-fokus.png`);
        }
        semua.push(rec);
      } catch (e) { semua.push({ rute, ...d, id, galat: e.message.split('\n')[0] }); }
    }
  }
  fs.writeFileSync(`${KELUAR}/investigasi-${MODE}${BAR ? '-bar' : ''}-${AKUN}-${LEBAR}x${TINGGI}.json`, JSON.stringify({ galatHalaman, sisaJatah: sisa, kontrol: semua }, null, 1));
  console.log(`selesai: ${semua.length} kontrol; pageerror ${galatHalaman.length}; sisa jatah ${sisa}`);
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
