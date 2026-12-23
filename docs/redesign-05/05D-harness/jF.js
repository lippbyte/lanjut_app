// Perjalanan nyata formal 05D (langkah 1-15) di backend dev NYATA. Tanpa page.route / mock.
const fs = require('fs');
const { buka, lapor, tunggu, masuk, BASE } = require('./ui');
const akun = require('./akun-j.json');
const J1 = 'Latih satu resep sampai hasilnya konsisten, lalu catat takarannya';
const matriks = [];
(async () => {
  const { browser, ctx, page, galatHalaman, api, rekaman } = await buka();
  const langkah = async (no, nama, fn) => {
    const awal = api.length;
    try { const r = (await fn()) || {}; matriks.push({ no, nama, hasil: 'LULUS', mutasi: api.slice(awal).filter((a) => /^(POST|PUT|PATCH|DELETE)/.test(a)), ...r }); console.log(`LANGKAH ${no} LULUS: ${nama} ${JSON.stringify(r)} | mutasi: ${api.slice(awal).filter((a) => /^(POST|PUT|PATCH|DELETE)/.test(a)).join(', ')}`); }
    catch (e) { matriks.push({ no, nama, hasil: 'GAGAL', galat: e.message.split('\n')[0] }); console.log(`LANGKAH ${no} GAGAL: ${nama}: ${e.message.split('\n')[0]}`); await lapor(page, `jF-gagal-${no}`, 500); throw e; }
  };
  const status = async (judul) => page.getByRole('checkbox', { name: judul, exact: true }).first().getAttribute('aria-checked');
  try {
    await langkah(1, 'Masuk lewat UI', async () => { await masuk(page, akun); });
    await langkah(2, 'Onboarding: pengantar, "Ke mana setelah lulus?" -> Belum tahu', async () => {
      await page.getByText(/Belum tahu — ingin eksplorasi dulu/).first().click(); await tunggu(500);
      await page.getByRole('button', { name: /Simpan dan lanjut/ }).first().click(); await tunggu(3500);
    });
    await langkah(3, 'Buka Arah Saya', async () => { await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3500); const t = await lapor(page, 'jF-3-arah-saya', 150); if (!/Halo,/.test(t)) throw new Error('Arah Saya tidak tampil'); });
    await langkah(4, 'Buka Jelajah', async () => { await page.goto(BASE + '/discover', { waitUntil: 'domcontentloaded' }); await tunggu(3500); });
    await langkah(5, 'Pilih bidang Kuliner', async () => {
      await page.getByRole('link', { name: /Kuliner/ }).or(page.getByRole('button', { name: /Kuliner/ })).first().click();
      await page.getByText('Tiga jalur yang bisa kamu lihat').waitFor({ timeout: 20000 });
      const t = await teksHalaman(page); return { jalurTampil: ['Melanjutkan', 'Bekerja', 'Wirausaha'].filter((j) => t.includes(j)), labelDraf: /Konten draf untuk uji internal/.test(t) };
    });
    await langkah(6, 'Pilih jalur Bekerja', async () => {
      await page.getByRole('button', { name: /^Bekerja/ }).or(page.getByRole('link', { name: /^Bekerja/ })).or(page.getByRole('tab', { name: /^Bekerja/ })).first().click(); await tunggu(1000);
      await page.getByRole('button', { name: 'Jadikan tujuan' }).first().waitFor({ timeout: 20000 });
    });
    await langkah(7, 'Jadikan bidang sebagai tujuan (form, jalur Bekerja dipilih)', async () => {
      await page.getByRole('button', { name: 'Jadikan tujuan' }).first().click(); await tunggu(1200);
      await page.getByRole('radio', { name: /^Bekerja$/ }).first().click(); await tunggu(500);
      await lapor(page, 'jF-7-form', 100);
    });
    await langkah(8, 'Simpan tujuan', async () => { await page.getByRole('button', { name: /^Simpan/ }).first().click(); await page.getByText('Langkah persiapan').first().waitFor({ timeout: 20000 }); });
    await langkah(9, 'Tambahkan dua langkah', async () => {
      const cb = page.getByRole('checkbox'); await cb.first().click(); await cb.nth(1).click(); await tunggu(500);
      await page.getByRole('button', { name: 'Tambahkan langkah terpilih' }).click();
      await page.getByText(/langkah ditambahkan/).first().waitFor({ timeout: 20000 });
      return { pesan: ((await teksHalaman(page)).match(/\d+ langkah ditambahkan/) || [''])[0] };
    });
    await langkah(10, 'Buka Arah Saya (Lihat di Arah Saya)', async () => {
      await page.getByRole('button', { name: 'Lihat di Arah Saya' }).or(page.getByRole('link', { name: 'Lihat di Arah Saya' })).first().click();
      await page.waitForURL(/arah-saya/, { timeout: 20000 }); await tunggu(3500);
      const t = await lapor(page, 'jF-10-arah-saya', 150); return { tujuan: /Tujuan\s+Bekerja di dapur/.test(t), progres: (t.match(/\d+\/\d+ langkah/) || [''])[0] };
    });
    await langkah(11, 'Selesaikan satu langkah (Langkah Saya)', async () => {
      await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4000);
      const sebelum = await status(J1);
      await page.getByRole('checkbox', { name: J1, exact: true }).first().click();
      await page.waitForFunction((n) => [...document.querySelectorAll('[role="checkbox"]')].some((c) => (c.getAttribute('aria-label') || c.textContent).includes(n) && c.getAttribute('aria-checked') === 'true'), J1, { timeout: 15000 });
      await tunggu(1500); await lapor(page, 'jF-11-selesai', 150);
      return { sebelum, sesudah: await status(J1) };
    });
    await langkah(12, 'Verifikasi kemajuan (Langkah Saya, Arah Saya) dan Jejak Waktu', async () => {
      const ls = await teksHalaman(page);
      await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3500); const ar = await lapor(page, 'jF-12-arah-saya', 150);
      await page.goto(BASE + '/jejak-waktu', { waitUntil: 'domcontentloaded' }); await tunggu(3500);
      const b = page.getByRole('button', { name: /Perkembangan terbaru/ }).first(); if (await b.count()) { await b.click(); await tunggu(1200); }
      const jw = await lapor(page, 'jF-12-jejak-waktu', 400);
      return { langkahSaya: (ls.match(/\d+ dari \d+ selesai/) || [''])[0], arahSaya: (ar.match(/\d+\/\d+ langkah/) || [''])[0], jejakWaktu: (jw.match(/Perkembangan terbaru.*?(Arah Saya|$)/) || [''])[0].slice(0, 200) };
    });
    await langkah(13, 'Reload aplikasi (sesi dan data bertahan)', async () => {
      await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(2500);
      await page.reload({ waitUntil: 'domcontentloaded' }); await tunggu(5000);
      const t = await lapor(page, 'jF-13-reload', 150);
      return { urlSetelahReload: page.url().replace(BASE, ''), langkahSaya: (t.match(/\d+ dari \d+ selesai/) || [''])[0], langkah1: await status(J1) };
    });
    await langkah(14, 'Logout lalu login kembali (UI)', async () => {
      await page.goto(BASE + '/akun', { waitUntil: 'domcontentloaded' }); await tunggu(3000);
      await page.getByRole('button', { name: 'Keluar' }).first().click(); await tunggu(800);
      await lapor(page, 'jF-14-konfirmasi-keluar', 150);
      await page.getByRole('button', { name: 'Keluar' }).last().click(); await tunggu(3000);
      const setelahKeluar = page.url().replace(BASE, ''); await lapor(page, 'jF-14-setelah-keluar', 150);
      const tokenAda = await page.evaluate(() => Object.keys(localStorage).some((k) => /token/i.test(k) && !!localStorage.getItem(k)));
      await masuk(page, akun);
      return { urlSetelahKeluar: setelahKeluar, tokenMasihAdaSetelahKeluar: tokenAda, urlSetelahMasukLagi: page.url().replace(BASE, '') };
    });
    await langkah(15, 'Verifikasi tujuan, langkah, dan status selesai tetap tersimpan', async () => {
      const ar = (await (async () => { await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3500); return lapor(page, 'jF-15-arah-saya', 150); })());
      await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4000);
      const ls = await lapor(page, 'jF-15-langkah-saya', 150);
      return { tujuan: /Tujuan\s+Bekerja di dapur/.test(ar), arahSaya: (ar.match(/\d+\/\d+ langkah/) || [''])[0], langkahSaya: (ls.match(/\d+ dari \d+ selesai/) || [''])[0], langkah1: await status(J1) };
    });
  } catch (e) { /* tercatat */ }
  await ctx.storageState({ path: 'sesi-j.json' });
  fs.writeFileSync('matriks-formal.json', JSON.stringify({ matriks, pageerror: galatHalaman, mutasi: api.filter((a) => /^(POST|PUT|PATCH|DELETE)/.test(a)) }, null, 1));
  fs.writeFileSync('rekaman-J.json', JSON.stringify(rekaman));
  console.log('pageerror:', galatHalaman.length, galatHalaman.slice(0, 2));
  console.log('MUTASI:', api.filter((a) => /^(POST|PUT|PATCH|DELETE)/.test(a)).join(' | '));
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
async function teksHalaman(page) { return page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); }
