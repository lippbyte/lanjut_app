const { buka, stateBaru, J, KARTU, BASE, BUKTI } = require('./harness');
const path = require('path');
const label = process.argv[2] || 'sesudah';
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const out = {};
  for (const [lebar, tinggi] of [[390, 844], [1280, 800]]) {
    // Jelajah dengan tiga jalur resmi
    let state = stateBaru();
    state.kartu = [KARTU('a', 'melanjutkan'), KARTU('b', 'bekerja'), KARTU('c', 'wirausaha')];
    let { browser, page, galatHalaman } = await buka({ lebar, tinggi, state });
    await page.goto(`${BASE}/discover`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.getByRole('radio').first().waitFor({ timeout: 120000 }).catch(() => {});
    await tunggu(3500);
    const chips = await page.evaluate(() => [...document.querySelectorAll('[role="radio"]')].map((e) => ({ label: e.getAttribute('aria-label'), mati: e.getAttribute('aria-disabled') === 'true' })));
    await page.screenshot({ path: path.join(BUKTI, `rev05-02-${label}-discover-${lebar}x${tinggi}.png`) });
    let terpilihSetelahKlik = null, jumlahKartu = null;
    const chipB = page.getByRole('radio', { name: 'Bekerja' });
    if (await chipB.count()) {
      await chipB.click({ trial: false }).catch(() => {});
      await tunggu(500);
      terpilihSetelahKlik = await chipB.getAttribute('aria-checked');
      jumlahKartu = await page.evaluate(() => [...document.querySelectorAll('h2,h3,[role="heading"]')].filter((e) => /Bidang [abc]/.test(e.textContent)).length);
    }
    out[`discover-${lebar}`] = { chips, terpilihSetelahKlik, jumlahKartu, galatHalaman };
    await browser.close();

    // Jelajah dengan satu jalur yang tidak tersedia (draf) dan satu tidak dikenal
    state = stateBaru();
    state.jalur = [J('bekerja', 'Bekerja'), J('wirausaha', 'Wirausaha Draf Rahasia', 'draf')];
    state.kartu = [KARTU('b', 'bekerja'), KARTU('c', 'wirausaha'), KARTU('d', 'tidak-ada')];
    ({ browser, page, galatHalaman } = await buka({ lebar, tinggi, state }));
    await page.goto(`${BASE}/discover`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await tunggu(5000);
    const chips2 = await page.evaluate(() => [...document.querySelectorAll('[role="radio"]')].map((e) => ({ label: e.getAttribute('aria-label'), mati: e.getAttribute('aria-disabled') === 'true' })));
    const bocor = await page.evaluate(() => /Rahasia/.test(document.body.innerText));
    await page.screenshot({ path: path.join(BUKTI, `rev05-02-${label}-discover-tidak-tersedia-${lebar}x${tinggi}.png`) });
    out[`discover-tidak-tersedia-${lebar}`] = { chips: chips2, teksDrafBocor: bocor, galatHalaman };
    await browser.close();

    // Profil Eksplorasi
    state = stateBaru();
    ({ browser, page, galatHalaman } = await buka({ lebar, tinggi, state }));
    await page.goto(`${BASE}/discover-profil`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await tunggu(5000);
    const teksJalur = await page.evaluate(() => (document.body.innerText.match(/Jalur:[^\n]*/g) || []));
    await page.screenshot({ path: path.join(BUKTI, `rev05-02-${label}-profil-${lebar}x${tinggi}.png`) });
    out[`profil-${lebar}`] = { teksJalur, galatHalaman };
    await browser.close();
  }
  console.log(JSON.stringify(out, null, 1));
})().catch((e) => { console.error('GAGAL', e); process.exit(1); });
