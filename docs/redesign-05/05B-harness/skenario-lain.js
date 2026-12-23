const { buka, stateBaru, TUJUAN, KARTU, BASE, BUKTI } = require('./harness');
const path = require('path');
const label = process.argv[2] || 'sesudah';
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const out = {};
  // REV05-04
  for (const [lebar, tinggi] of [[390, 844], [1280, 800]]) {
    const state = stateBaru();
    state.kartu = [{ ...KARTU('tkj', null), judul: 'Teknik Komputer dan Jaringan', ringkasan: 'Mengenal jaringan dasar dan dukungan teknis.' }];
    const { browser, page, galatHalaman } = await buka({ lebar, tinggi, state });
    await page.goto(`${BASE}/discover-refleksi?kartu=tkj`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await tunggu(5000);
    const r = await page.evaluate(() => ({
      h1: [...document.querySelectorAll('h1')].map((e) => ({ teks: e.textContent, ukuran: getComputedStyle(e).fontSize, tag: e.tagName })),
      heading: [...document.querySelectorAll('h1,h2,h3,[role="heading"]')].map((e) => `${e.tagName}:${e.textContent.slice(0, 40)}`),
      adaTulisRefleksiGanda: (document.body.innerText.match(/Tulis Refleksi/gi) || []).length,
    }));
    await page.screenshot({ path: path.join(BUKTI, `rev05-04-${label}-refleksi-${lebar}x${tinggi}.png`) });
    out[`refleksi-${lebar}`] = { ...r, galatHalaman };
    await browser.close();
  }
  // REV05-03 judul sangat panjang + mode gelap + keyboard
  const panjang = 'Menjadi juru masak profesional yang siap bekerja di dapur restoran hotel bintang lima dan dapat memimpin tim dapur sendiri suatu hari nanti';
  if (process.argv[3] === 'refleksi') { for (const [k, v] of Object.entries(out)) console.log(k, JSON.stringify(v)); return; }
  for (const [lebar, tinggi, mode] of [[390, 844, 'terang'], [360, 640, 'terang'], [390, 844, 'gelap']]) {
    const state = stateBaru();
    state.tujuan = { tujuan: [TUJUAN('t1', panjang)], prodi_impian: null };
    const { browser, page, galatHalaman } = await buka({ lebar, tinggi, mode, state });
    await page.goto(`${BASE}/langkah-saya`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await tunggu(4500);
    const r = await page.evaluate((p) => {
      const pil = [...document.querySelectorAll('[role="radio"]')].find((e) => (e.getAttribute('aria-label') || '').startsWith(p.slice(0, 20)));
      const b = pil.getBoundingClientRect(); const d = document.documentElement;
      return { vw: d.clientWidth, scrollW: d.scrollWidth, kiri: Math.round(b.left), kanan: Math.round(b.right), tinggi: Math.round(b.height), ariaPenuh: pil.getAttribute('aria-label') === p, teksTampil: pil.innerText.replace(/\s+/g, ' ') };
    }, panjang);
    await page.screenshot({ path: path.join(BUKTI, `rev05-03-${label}-panjang-${lebar}x${tinggi}-${mode}.png`) });
    // pilih lewat keyboard
    const pilLoc = page.getByRole('radio', { name: panjang });
    await pilLoc.focus(); await page.keyboard.press('Space'); await tunggu(400);
    r.terpilihKeyboard = await pilLoc.getAttribute('aria-checked');
    out[`panjang-${lebar}x${tinggi}-${mode}`] = { ...r, galatHalaman };
    await browser.close();
  }
  for (const [k, v] of Object.entries(out)) console.log(k, JSON.stringify(v));
})().catch((e) => { console.error('GAGAL', e); process.exit(1); });
