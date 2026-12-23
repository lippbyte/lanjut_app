const { buka, stateBaru, KARTU, BASE } = require('./harness');
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const rute = ['/arah-saya', '/langkah-saya', '/jejak-waktu', '/jalur-tujuan', '/discover', '/discover-profil', '/discover-refleksi?kartu=k1', '/discover-bidang?bidang=kuliner'];
  const hasil = [];
  for (const [lebar, tinggi, mode] of [[360, 640, 'terang'], [390, 844, 'gelap'], [1280, 800, 'terang']]) {
    const state = stateBaru();
    state.kartu = [KARTU('k1', 'bekerja')];
    const { browser, page, galatHalaman } = await buka({ lebar, tinggi, mode, state });
    for (const r of rute) {
      const awalGalat = galatHalaman.length;
      await page.goto(`${BASE}${r}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
      await tunggu(3200);
      const m = await page.evaluate(() => { const d = document.documentElement; return { vw: d.clientWidth, sw: d.scrollWidth, h1: document.querySelectorAll('h1').length, teks: document.body.innerText.length }; });
      hasil.push(`${lebar}x${tinggi}-${mode} ${r}: scrollW=${m.sw}/${m.vw} h1=${m.h1} teks=${m.teks} pageerror=${galatHalaman.length - awalGalat}${m.sw > m.vw ? '  <-- OVERFLOW' : ''}`);
    }
    await browser.close();
  }
  console.log(hasil.join('\n'));
})();
