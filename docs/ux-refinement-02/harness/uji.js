// Uji perilaku UX Refinement 01 di browser nyata (backend dev nyata, tanpa mock/intercept).
// MODUL=luapan   : luapan horizontal + CLS per halaman x viewport (normal dan teks 130%)
// MODUL=gerak    : umpan tekan, Lipat, Percik, kotak centang dengan gerak normal vs Kurangi gerakan
// MODUL=papan    : papan ketik: cincin fokus hanya dari Tab, Enter/Spasi mengaktifkan, isi lipat tertutup tak terjangkau
// MODUL=kinerja  : selisih bingkai (rAF) saat tekan, buka-tutup, pindah tab
// MODUL=sentuh   : layar sentuh yang diemulasikan (CDP): tekan terlihat, batal tidak mengaktifkan, ketukan mengaktifkan, tanpa cincin menempel
// MODUL=font130  : teks dikalikan 1,3 di 360x640 dan 390x844, cek luapan
// Keluaran JSON ke KELUAR/hasil-<modul>.json
const fs = require('fs');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = process.env.KELUAR || 'shot/uji';
fs.mkdirSync(KELUAR, { recursive: true });
const MODUL = process.env.MODUL || 'luapan';
const SESI = { a: 'sesi-ux.json', b: 'sesi-ux-b.json' };

const HALAMAN = [
  { k: 'arah-saya-segar', akun: 'a', rute: '/arah-saya' },
  { k: 'arah-saya-data', akun: 'b', rute: '/arah-saya' },
  { k: 'jelajah', akun: 'a', rute: '/discover' },
  { k: 'bidang-kuliner', akun: 'a', rute: '/discover', aksi: async (p) => { await p.getByRole('button', { name: /Kuliner/ }).first().click(); await tunggu(2400); } },
  { k: 'langkah-saya', akun: 'b', rute: '/langkah-saya' },
  { k: 'jalur-saya', akun: 'b', rute: '/jalur-tujuan' },
  { k: 'tulis-tujuan', akun: 'a', rute: '/jalur-tujuan-tulis' },
  { k: 'jejak-waktu', akun: 'b', rute: '/jejak-waktu' },
  { k: 'akun', akun: 'a', rute: '/akun' },
];

async function konteks(browser, { w = 390, h = 844, mode = 'light', akun = 'a', reduce = 'no-preference', touch = false } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, colorScheme: mode, locale: 'id-ID', storageState: SESI[akun], reducedMotion: reduce,
    ...(touch ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}),
  });
  await ctx.addInitScript(() => {
    window.__cls = 0; window.__klaster = [];
    try {
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; window.__klaster.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime) }); } }).observe({ type: 'layout-shift', buffered: true });
    } catch {}
  });
  return ctx;
}

/** Elemen yang menembus tepi kanan/kiri viewport dan tidak terpotong oleh induk berguliran/tersembunyi. */
const CARI_LUAPAN = () => {
  const vw = window.innerWidth; const hasil = [];
  const terpotong = (el) => {
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      const c = getComputedStyle(p);
      if (/(hidden|auto|scroll|clip)/.test(c.overflowX)) { const r = p.getBoundingClientRect(); if (r.right <= vw + 1 && r.left >= -1) return true; }
    }
    return false;
  };
  for (const el of document.querySelectorAll('body *')) {
    const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden' || c.position === 'fixed') continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    if (r.right > vw + 1.5 || r.left < -1.5) { if (!terpotong(el)) hasil.push({ tag: el.tagName.toLowerCase(), label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40), kiri: Math.round(r.left), kanan: Math.round(r.right), vw }); }
  }
  const akar = document.scrollingElement || document.documentElement;
  return { luapanElemen: hasil.slice(0, 6), jumlah: hasil.length, scrollW: akar.scrollWidth, vw };
};
const SKALA_FONT = (k) => {
  for (const e of document.querySelectorAll('body *')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (!e.dataset.f0) { const c = getComputedStyle(e); e.dataset.f0 = String(parseFloat(c.fontSize)); e.dataset.l0 = c.lineHeight.endsWith('px') ? String(parseFloat(c.lineHeight)) : ''; }
    e.style.setProperty('font-size', (+e.dataset.f0 * k) + 'px', 'important');
    if (e.dataset.l0) e.style.setProperty('line-height', (+e.dataset.l0 * k) + 'px', 'important');
  }
};

async function luapan() {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const hasil = []; const galat = [];
  const viewport = [[360, 640], [390, 844], [430, 932], [768, 1024], [1280, 800]];
  for (const mode of ['light', 'dark']) for (const [w, h] of viewport) for (const akun of ['a', 'b']) {
    const daftar = HALAMAN.filter((x) => x.akun === akun); if (!daftar.length) continue;
    const ctx = await konteks(browser, { w, h, mode, akun });
    const page = await ctx.newPage(); page.on('pageerror', (e) => galat.push(`${mode} ${w}x${h}: ${e.message.slice(0, 100)}`));
    for (const hal of daftar) for (const skala of [1, 1.3]) {
      if (skala !== 1 && (mode === 'dark' || ![360, 390].includes(w))) continue; // teks 130% hanya di terang, 360 dan 390
      try {
        await page.goto(BASE + hal.rute, { waitUntil: 'domcontentloaded' }); await tunggu(3000);
        if (hal.aksi) await hal.aksi(page);
        await tunggu(1200);
        const cls = await page.evaluate(() => ({ cls: +window.__cls.toFixed(4), klaster: window.__klaster.slice(0, 4) }));
        if (skala !== 1) { await page.evaluate(SKALA_FONT, skala); await tunggu(600); }
        const l = await page.evaluate(CARI_LUAPAN);
        if (skala !== 1 && ['langkah-saya', 'arah-saya-data', 'jalur-saya', 'jelajah'].includes(hal.k)) await page.screenshot({ path: `${KELUAR}/font130-${hal.k}__${w}x${h}.png` });
        hasil.push({ halaman: hal.k, viewport: `${w}x${h}`, mode, skala, cls: cls.cls, klaster: cls.klaster, luapan: l.jumlah, contoh: l.luapanElemen, scrollW: l.scrollW });
      } catch (e) { galat.push(`${hal.k} ${w}x${h} ${mode} x${skala}: ${e.message.split('\n')[0]}`); }
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(`${KELUAR}/hasil-luapan.json`, JSON.stringify({ hasil, galat }, null, 1));
  const buruk = hasil.filter((x) => x.luapan > 0 || x.cls > 0.1);
  console.log(`luapan: ${hasil.length} pengukuran, bermasalah ${buruk.length}, pageerror ${galat.length}`);
  buruk.slice(0, 25).forEach((b) => console.log('  ', b.halaman, b.viewport, b.mode, 'x' + b.skala, 'luapan=' + b.luapan, 'cls=' + b.cls, JSON.stringify(b.contoh[0] || '')));
  const maksCls = hasil.reduce((m, x) => Math.max(m, x.cls), 0); console.log('CLS maksimum', maksCls, 'rata-rata', (hasil.reduce((a, x) => a + x.cls, 0) / hasil.length).toFixed(4));
  galat.slice(0, 6).forEach((g) => console.log('  galat', g));
}

async function gerak() {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const out = {};
  for (const reduce of ['no-preference', 'reduce']) {
    const ctx = await konteks(browser, { akun: 'b', reduce, touch: false });
    const page = await ctx.newPage(); const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 100)));
    const r = { reduce };
    // 1. Tekan: kartu langkah berikutnya / baris pintasan di Arah Saya (akun b punya tujuan).
    await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4500);
    const kartu = page.getByRole('button', { name: /^Jelajah/ }).first();
    // Elemen harus berada di dalam viewport dan tepat di bawah penunjuk, kalau tidak pengukuran tidak berarti.
    await kartu.scrollIntoViewIfNeeded(); await tunggu(500);
    const kotak = await kartu.boundingBox();
    const px = kotak.x + kotak.width / 2, py = kotak.y + kotak.height / 2;
    r.dititik = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); const k = document.querySelector('[role="button"][aria-label^="Jelajah"]'); return { dalamKontrol: !!(e && k && k.contains(e)), tinggiViewport: window.innerHeight, y: Math.round(y) }; }, [px, py]);
    await page.mouse.move(px, py); await tunggu(300);
    // UX-02: watak `baris` meredupkan isi (opasitas kontrol itu sendiri), tanpa lapisan; watak lain memakai lapisan di anak terakhir.
    const ambil = () => kartu.evaluate((e) => { const l = e.lastElementChild; return { transform: getComputedStyle(e).transform, opasitasKontrol: +(+getComputedStyle(e).opacity).toFixed(3), lapisan: l ? +(+getComputedStyle(l).opacity).toFixed(3) : null }; });
    r.tekan = { diam: await ambil() };
    await page.mouse.down(); await tunggu(40); r.tekan.t40 = await ambil(); await tunggu(260); r.tekan.t300 = await ambil();
    await page.mouse.move(2, 2); await page.mouse.up(); await tunggu(60); r.tekan.lepas60 = await ambil(); await tunggu(400); r.tekan.lepas460 = await ambil();
    // 2. Lipat: opsi langkah di Langkah Saya.
    await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3500);
    const opsi = page.getByRole('button', { name: /^Tunda \/ Hapus/ }).first();
    const tinggiLipat = () => page.evaluate(() => { const e = document.querySelector('[id^="aksi-langkah-"]'); return e ? Math.round(e.getBoundingClientRect().height) : null; });
    r.lipat = { sebelum: await tinggiLipat() };
    await opsi.click(); const t0 = Date.now();
    r.lipat.t30 = await tinggiLipat(); await tunggu(Math.max(0, 90 - (Date.now() - t0))); r.lipat.t90 = await tinggiLipat();
    await tunggu(Math.max(0, 450 - (Date.now() - t0))); r.lipat.t450 = await tinggiLipat();
    r.lipat.ariaExpanded = await opsi.getAttribute('aria-expanded');
    await opsi.click(); await tunggu(500); r.lipat.tutup = await tinggiLipat();
    // 3. Kotak centang + Percik: hitung node aria-hidden pada baris sebelum/sesudah centang.
    const cb = page.getByRole('checkbox').filter({ has: page.locator('xpath=.') }).first();
    const semua = page.getByRole('checkbox');
    const jumlah = await semua.count();
    let dipilih = null;
    for (let i = 0; i < jumlah; i++) { if ((await semua.nth(i).getAttribute('aria-checked')) === 'false') { dipilih = semua.nth(i); break; } }
    if (!dipilih) { dipilih = semua.first(); await dipilih.click(); await tunggu(900); }
    const hitung = () => dipilih.evaluate((e) => { const baris = e.closest('[id^="langkah-"]') || e.parentElement.parentElement; return { ariaHidden: baris.querySelectorAll('[aria-hidden="true"]').length, checked: e.getAttribute('aria-checked') }; });
    r.centang = { sebelum: await hitung() };
    await dipilih.click(); await tunggu(120); r.centang.t120 = await hitung(); await tunggu(700); r.centang.t820 = await hitung();
    r.pageerror = galat.length;
    out[reduce] = r; await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(`${KELUAR}/hasil-gerak.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
}

async function papan() {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await konteks(browser, { akun: 'b' });
  const page = await ctx.newPage(); const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 100)));
  const hasil = {};
  await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3500);
  const aktif = () => page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const c = getComputedStyle(a); return { label: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 50), role: a.getAttribute('role'), outline: c.outlineStyle === 'none' ? 'none' : `${c.outlineStyle} ${c.outlineWidth} off ${c.outlineOffset}`, expanded: a.getAttribute('aria-expanded') }; });
  // Klik (mouse) pada tombol opsi: tidak boleh meninggalkan cincin.
  const opsi = page.getByRole('button', { name: /^Tunda \/ Hapus/ }).first();
  await opsi.click(); await tunggu(500); hasil.setelahKlik = await aktif();
  // Tab: harus bergerak melewati kontrol; catat urutan dan cincin tiap fokus.
  await page.mouse.move(2, 2);
  const urutan = [];
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); await tunggu(120); urutan.push(await aktif()); }
  hasil.urutanTab = urutan;
  // Enter pada tombol opsi (kembali ke sana dulu): membuka/menutup lewat papan ketik.
  await opsi.focus(); await tunggu(100);
  const sebelum = await opsi.getAttribute('aria-expanded');
  await page.keyboard.press('Enter'); await tunggu(500);
  const sesudahEnter = await opsi.getAttribute('aria-expanded');
  await page.keyboard.press('Space'); await tunggu(500);
  const sesudahSpasi = await opsi.getAttribute('aria-expanded');
  hasil.lipatPapan = { sebelum, sesudahEnter, sesudahSpasi };
  // Isi lipat tertutup tidak ada di DOM; terbuka ada.
  // Kunci mengikuti keadaan sebenarnya saat dihitung (aria-expanded), bukan urutan langkah.
  const hitungIsi = async () => { const kunci = (await opsi.getAttribute('aria-expanded')) === 'true' ? 'saatTerbuka' : 'saatTertutup'; hasil.isiLipat[kunci] = await page.locator('[id^="aksi-langkah-"]').count(); };
  hasil.isiLipat = {}; await hitungIsi();
  await opsi.focus(); await page.keyboard.press('Enter'); await tunggu(500); await hitungIsi();
  hasil.pageerror = galat.length;
  await browser.close();
  fs.writeFileSync(`${KELUAR}/hasil-papan.json`, JSON.stringify(hasil, null, 1));
  console.log(JSON.stringify(hasil, null, 1));
}

async function kinerja() {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await konteks(browser, { akun: 'b', touch: false });
  const page = await ctx.newPage();
  const pasang = () => page.evaluate(() => { window.__fr = []; let t = performance.now(); const f = (n) => { window.__fr.push(n - t); t = n; window.__id = requestAnimationFrame(f); }; window.__id = requestAnimationFrame(f); });
  const ambil = () => page.evaluate(() => { cancelAnimationFrame(window.__id); const d = window.__fr.slice(2).sort((a, b) => a - b); const q = (p) => d.length ? +d[Math.min(d.length - 1, Math.floor(d.length * p))].toFixed(1) : null; return { bingkai: d.length, p50: q(0.5), p95: q(0.95), maks: d.length ? +d[d.length - 1].toFixed(1) : null, lebih33: d.filter((x) => x > 33.4).length, lebih50: d.filter((x) => x > 50).length }; });
  const out = {};
  await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3500);
  // a. tekan-lepas berulang pada baris pintasan
  const baris = page.getByRole('button', { name: /^Jelajah/ }).first(); const b = await baris.boundingBox();
  await pasang();
  for (let i = 0; i < 6; i++) { await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await tunggu(140); await page.mouse.move(2, 2); await page.mouse.up(); await tunggu(260); }
  out.tekanBerulang6x = await ambil();
  // b. pindah tab berturut-turut
  await pasang();
  for (const n of ['Jelajah', 'Langkah Saya', 'Jejak Waktu', 'Jalur Saya', 'Arah Saya']) { await page.getByRole('link', { name: new RegExp('^' + n) }).or(page.getByRole('button', { name: new RegExp('^' + n) })).first().click(); await tunggu(520); }
  out.pindahTab5x = await ambil();
  // b2. putaran kedua: rute sudah pernah dipasang, jadi tanpa biaya kompilasi dan pemasangan pertama di build dev
  await pasang();
  for (const n of ['Jelajah', 'Langkah Saya', 'Jejak Waktu', 'Jalur Saya', 'Arah Saya']) { await page.getByRole('link', { name: new RegExp('^' + n) }).or(page.getByRole('button', { name: new RegExp('^' + n) })).first().click(); await tunggu(520); }
  out.pindahTab5xHangat = await ambil();
  // c. buka-tutup lipat
  await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3500);
  const opsi = page.getByRole('button', { name: /^Tunda \/ Hapus/ }).first();
  await pasang();
  for (let i = 0; i < 4; i++) { await opsi.click(); await tunggu(380); }
  out.lipat4x = await ambil();
  // d. centang + percik
  const semua = page.getByRole('checkbox'); const n = await semua.count();
  await pasang();
  for (let i = 0; i < Math.min(n, 2); i++) { await semua.nth(i).click(); await tunggu(700); }
  out.centang2x = await ambil();
  // e. lipat besar (tinggi dianimasikan driver JS): "Perjalananmu" di Jalur Saya dan "Perkembangan terbaru" di Jejak Waktu
  for (const [nama, rute, kunci] of [['Perjalananmu', '/jalur-tujuan', 'lipatPerjalananJalurSaya4x'], ['Perkembangan terbaru', '/jejak-waktu', 'lipatPerkembanganJejakWaktu4x']]) {
    await page.goto(BASE + rute, { waitUntil: 'domcontentloaded' }); await tunggu(3500);
    const pembuka = page.getByRole('button', { name: new RegExp('^' + nama) }).first();
    if (!(await pembuka.count())) { out[kunci] = { galat: 'pembuka tidak ditemukan' }; continue; }
    await pembuka.scrollIntoViewIfNeeded(); await tunggu(300);
    await pasang();
    for (let i = 0; i < 4; i++) { await pembuka.click(); await tunggu(380); }
    out[kunci] = await ambil();
  }
  await browser.close();
  fs.writeFileSync(`${KELUAR}/hasil-kinerja.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
}

/** Sentuhan nyata (emulasi layar sentuh lewat CDP): tekan terlihat, penekanan yang dibatalkan tidak mengaktifkan dan tidak meninggalkan cincin, ketukan mengaktifkan tanpa cincin. */
async function sentuh() {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await konteks(browser, { akun: 'b', touch: true });
  const page = await ctx.newPage(); const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 100)));
  const cdp = await ctx.newCDPSession(page);
  const titik = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchStart' || type === 'touchMove' ? [{ x, y }] : [] });
  // UX-02: umpan bisa di lapisan (kartu, tombol), isi yang meredup (baris), halo (ikon), atau kapsul tab (turunan), jadi
  // yang diukur opasitas dan skala kontrol beserta seluruh turunannya, bukan hanya anak terakhir.
  const ambil = (el) => el.evaluate((e) => { const semua = [e, ...Array.from(e.querySelectorAll('*')).slice(0, 24)]; const c = getComputedStyle(e); return { op: semua.map((n) => +(+getComputedStyle(n).opacity).toFixed(3)), sk: semua.map((n) => { const m = getComputedStyle(n).transform; return m && m !== 'none' ? +(+m.match(/matrix\(([^,]+)/)[1]).toFixed(4) : 1; }), outline: c.outlineStyle + ' ' + c.outlineWidth, fokusTerlihat: e.matches(':focus-visible'), fokus: document.activeElement === e }; }).catch(() => null);
  const dev = (x, a) => { if (!x || !a) return null; const n = Math.min(x.op.length, a.op.length); let mo = 0; let ms = 0; for (let i = 0; i < n; i++) { mo = Math.max(mo, Math.abs(x.op[i] - a.op[i])); ms = Math.max(ms, Math.abs(x.sk[i] - a.sk[i])); } return { maksPerubahanOpasitas: +mo.toFixed(3), maksPerubahanSkala: +ms.toFixed(4), outline: x.outline, fokusTerlihat: x.fokusTerlihat, fokus: x.fokus }; };
  const sasaran = [
    { nama: 'kartu-langkah-berikutnya', rute: '/arah-saya', cari: (p) => p.getByRole('button', { name: /Langkah berikutnya/ }).first() },
    { nama: 'baris-pintasan-jelajah', rute: '/arah-saya', cari: (p) => p.getByRole('button', { name: /^Jelajah/ }).first() },
    { nama: 'tab-arah-saya', rute: '/arah-saya', cari: (p) => p.getByRole('link', { name: /^Arah Saya/ }).or(p.getByRole('button', { name: /^Arah Saya/ })).first() },
  ];
  const hasil = {};
  for (const t of sasaran) {
    await page.goto(BASE + t.rute, { waitUntil: 'domcontentloaded' }); await tunggu(3500);
    const el = t.cari(page); await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox();
    const x = b.x + b.width / 2, y = b.y + b.height / 2; const r = {};
    r.diam = await ambil(el);
    await titik('touchStart', x, y); await tunggu(150); r.ditekan = await ambil(el);
    await titik('touchMove', 2, 2); await titik('touchEnd', 2, 2); await tunggu(550);
    r.sesudahBatal = await ambil(el); r.urlSesudahBatal = page.url().replace(BASE, '');
    r.batalTidakMengaktifkan = r.urlSesudahBatal === t.rute;
    // Menyeret jari jauh dari kontrol menggulir halaman, jadi kotak kontrol diukur ulang sebelum diketuk.
    await el.scrollIntoViewIfNeeded(); await tunggu(300); const b2 = await el.boundingBox();
    await page.touchscreen.tap(b2.x + b2.width / 2, b2.y + b2.height / 2); await tunggu(1800); // pemuatan rute pertama di mode dev bisa lebih dari 400 ms
    r.urlSesudahKetuk = page.url().replace(BASE, '');
    r.ketukMengaktifkan = t.nama === 'tab-arah-saya' ? null : r.urlSesudahKetuk !== t.rute;
    r.sesudahKetuk = await ambil(el);
    r.umpan = { ditekan: dev(r.ditekan, r.diam), sesudahBatal: dev(r.sesudahBatal, r.diam), sesudahKetuk: dev(r.sesudahKetuk, r.diam) };
    for (const kunci of ['diam', 'ditekan', 'sesudahBatal', 'sesudahKetuk']) delete r[kunci];
    hasil[t.nama] = r;
  }
  hasil.pageerror = galat.length;
  await browser.close();
  fs.writeFileSync(`${KELUAR}/hasil-sentuh.json`, JSON.stringify(hasil, null, 1));
  console.log(JSON.stringify(hasil, null, 1));
}

const TAB = { '/arah-saya': 'Arah Saya', '/discover': 'Jelajah', '/langkah-saya': 'Langkah Saya', '/jejak-waktu': 'Jejak Waktu', '/jalur-tujuan': 'Jalur Saya' };
async function pindah(page, rute) {
  const nama = TAB[rute];
  if (nama) { const t = page.getByRole('link', { name: new RegExp('^' + nama) }).or(page.getByRole('button', { name: new RegExp('^' + nama) })).first(); if (await t.count()) { await t.click(); return; } }
  await page.goto(BASE + rute, { waitUntil: 'domcontentloaded' });
}
/** Teks 130% (fontScale OS tidak dibaca RN web, jadi ukuran huruf dan tinggi baris dikalikan 1,3) di 360x640 dan 390x844. */
async function font130() {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const hasil = []; const galat = [];
  for (const [w, h] of [[360, 640], [390, 844]]) for (const akun of ['a', 'b']) {
    const daftar = HALAMAN.filter((x) => x.akun === akun && (w === 360 || !['tulis-tujuan', 'akun'].includes(x.k)));
    const ctx = await konteks(browser, { w, h, akun }); const page = await ctx.newPage(); page.on('pageerror', (e) => galat.push(e.message.slice(0, 100)));
    let awal = true;
    for (const hal of daftar) {
      try {
        if (awal) { await page.goto(BASE + hal.rute, { waitUntil: 'domcontentloaded' }); awal = false; } else await pindah(page, hal.rute);
        await tunggu(2600); if (hal.aksi) await hal.aksi(page); await tunggu(800);
        const galatApi = await page.evaluate(() => /Belum bisa memuat|Terlalu banyak permintaan/i.test(document.body.innerText));
        await page.evaluate(SKALA_FONT, 1.3); await tunggu(700);
        const l = await page.evaluate(CARI_LUAPAN);
        await page.screenshot({ path: `${KELUAR}/font130-${hal.k}__${w}x${h}.png` });
        hasil.push({ halaman: hal.k, viewport: `${w}x${h}`, luapan: l.jumlah, contoh: l.luapanElemen, galatApi });
        console.log(`font130 ${hal.k} ${w}x${h} luapan=${l.jumlah}${galatApi ? ' (GALAT API)' : ''}`);
      } catch (e) { galat.push(`${hal.k} ${w}x${h}: ${e.message.split('\n')[0]}`); awal = true; }
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(`${KELUAR}/hasil-font130.json`, JSON.stringify({ hasil, galat }, null, 1));
  console.log('font130 selesai', hasil.length, 'pengukuran; luapan>0:', hasil.filter((x) => x.luapan > 0).length, '; galat', galat.length); galat.slice(0, 5).forEach((g) => console.log('  ', g));
}

({ luapan, gerak, papan, kinerja, font130, sentuh })[MODUL]().catch((e) => { console.error('FATAL', e.message.split('\n').slice(0, 3).join(' | ')); process.exit(1); });
