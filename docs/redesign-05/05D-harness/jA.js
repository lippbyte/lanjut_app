// Perjalanan nyata, bagian A (langkah 1-10). Backend dev nyata, tanpa mock. Hasil per langkah ke matriks-A.json.
const fs = require('fs');
const { buka, lapor, tunggu, masuk, BASE } = require('./ui');
const akun = require('./akun-ui.json');
const matriks = [];
const daftarTombol = (page) => page.evaluate(() => [...document.querySelectorAll('button,[role="button"],[role="checkbox"],[role="radio"],[role="tab"],a')].map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 70)).filter(Boolean));
(async () => {
  const { browser, ctx, page, galatHalaman, api, rekaman } = await buka();
  const langkah = async (no, nama, fn) => {
    const awal = api.length;
    try { const r = (await fn()) || {}; matriks.push({ no, nama, hasil: 'LULUS', api: api.slice(awal), ...r }); console.log(`LANGKAH ${no} LULUS: ${nama} | api: ${api.slice(awal).join(', ')}`); }
    catch (e) { matriks.push({ no, nama, hasil: 'GAGAL', galat: e.message.split('\n')[0], api: api.slice(awal) }); console.log(`LANGKAH ${no} GAGAL: ${nama}: ${e.message.split('\n')[0]}`); await lapor(page, `jA-gagal-${no}`, 400); throw e; }
  };
  try {
    await langkah(1, 'Masuk lewat UI (pengantar -> Masuk)', async () => { await masuk(page, akun); await lapor(page, 'jA-1-masuk', 200); });
    await langkah(2, 'Onboarding "Ke mana setelah lulus?" -> Belum tahu -> Simpan dan lanjut', async () => {
      const belum = page.getByText(/Belum tahu — ingin eksplorasi dulu/).first();
      await belum.waitFor({ timeout: 20000 });
      await belum.click(); await tunggu(500);
      await page.getByRole('button', { name: /Simpan dan lanjut/ }).first().click(); await tunggu(3500);
      await lapor(page, 'jA-2-onboarding', 300);
    });
    await langkah(3, 'Buka Arah Saya', async () => { await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3500); const t = await lapor(page, 'jA-3-arah-saya', 400); if (!/Halo,/.test(t)) throw new Error('Arah Saya tidak tampil'); });
    await langkah(4, 'Buka Jelajah', async () => { await page.goto(BASE + '/discover', { waitUntil: 'domcontentloaded' }); await tunggu(3500); await lapor(page, 'jA-4-jelajah', 400); });
    await langkah(5, 'Pilih bidang Kuliner', async () => {
      const k = page.getByRole('link', { name: /Kuliner/ }).or(page.getByRole('button', { name: /Kuliner/ })).first();
      await k.waitFor({ timeout: 30000 }); await k.click();
      await page.getByText('Tiga jalur yang bisa kamu lihat').waitFor({ timeout: 20000 });
      const t = await lapor(page, 'jA-5-kuliner', 300);
      return { jalurTampil: ['Melanjutkan', 'Bekerja', 'Wirausaha'].filter((j) => t.includes(j)) };
    });
    await langkah(6, 'Pilih jalur Bekerja', async () => {
      await page.getByRole('button', { name: /^Bekerja/ }).or(page.getByRole('link', { name: /^Bekerja/ })).or(page.getByRole('tab', { name: /^Bekerja/ })).first().click(); await tunggu(1000);
      await page.getByRole('button', { name: 'Jadikan tujuan' }).first().waitFor({ timeout: 20000 }); await lapor(page, 'jA-6-bekerja', 300);
    });
    await langkah(7, 'Jadikan bidang sebagai tujuan', async () => { await page.getByRole('button', { name: 'Jadikan tujuan' }).first().click(); await tunggu(1200); await lapor(page, 'jA-7-form-tujuan', 400); console.log('TOMBOL form:', JSON.stringify(await daftarTombol(page))); });
    await langkah(8, 'Simpan tujuan', async () => { await page.getByRole('button', { name: /^Simpan/ }).first().click(); await page.getByText('Langkah persiapan').first().waitFor({ timeout: 20000 }); await lapor(page, 'jA-8-tujuan-tersimpan', 300); });
    await langkah(9, 'Tambahkan dua langkah', async () => {
      const cb = page.getByRole('checkbox'); const n = await cb.count();
      await cb.first().check(); await cb.nth(1).check();
      await page.getByRole('button', { name: 'Tambahkan langkah terpilih' }).click();
      await page.getByText(/langkah ditambahkan/).first().waitFor({ timeout: 20000 });
      const t = await lapor(page, 'jA-9-langkah-ditambahkan', 300); return { cekbokTersedia: n, pesan: (t.match(/\d+ langkah ditambahkan/) || [''])[0] };
    });
    await langkah(10, 'Lihat di Arah Saya', async () => {
      await page.getByRole('button', { name: 'Lihat di Arah Saya' }).or(page.getByRole('link', { name: 'Lihat di Arah Saya' })).first().click();
      await page.waitForURL(/arah-saya/, { timeout: 20000 }); await tunggu(3500);
      const t = await lapor(page, 'jA-10-arah-saya', 500);
      console.log('TOMBOL arah-saya:', JSON.stringify(await daftarTombol(page)));
      return { tujuanTampil: /Tujuan/.test(t) };
    });
  } catch (e) { /* sudah dicatat */ }
  await ctx.storageState({ path: 'sesi-ui.json' });
  fs.writeFileSync('matriks-A.json', JSON.stringify({ matriks, pageerror: galatHalaman, apiPenting: api.filter((a) => /^(POST|PUT|PATCH|DELETE)/.test(a)) }, null, 1));
  fs.writeFileSync('rekaman-A.json', JSON.stringify(rekaman));
  console.log('pageerror:', galatHalaman.length, galatHalaman.slice(0, 2));
  console.log('Mutasi API:', api.filter((a) => /^(POST|PUT|PATCH|DELETE)/.test(a)).join(' | '));
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
