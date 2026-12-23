// Core journey: Jelajah -> bidang Kuliner -> Bekerja -> jadikan tujuan -> langkah -> Arah Saya (API sintetis in-memory)
const { buka, stateBaru, BASE, BUKTI } = require('./harness');
const path = require('path');
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const state = stateBaru();
  state.tujuan = { tujuan: [], prodi_impian: null }; state.butir = [];
  state.kartu = [];
  let idT = 0, idB = 0;
  state.override['POST /tujuan'] = (n, req) => { const b = JSON.parse(req.postData() || '{}'); const t = { id: `tj${++idT}`, jalur_minat_id: b.jalur_minat_id ?? null, jalur_belum_tersedia: false, judul: b.judul, uraian: b.uraian ?? null, target_pada: null, prioritas: false, status: 'aktif', diubah_dari_id: null, dibuat_pada: new Date().toISOString(), diubah_pada: new Date().toISOString(), jumlah_versi: 1 }; state.tujuan.tujuan.push(t); return { status: 200, body: t }; };
  state.override['POST /butir-pribadi'] = (n, req) => { const b = JSON.parse(req.postData() || '{}'); const x = { id: `bp${++idB}`, jenis: b.jenis, prodi_id: null, jalur_minat_id: b.jalur_minat_id ?? null, tujuan_id: b.tujuan_id ?? null, kode_templat: b.kode_templat ?? null, judul: b.judul, kategori_id: 'k', kategori_nama: 'Langkahku', selesai_pada: null, ditunda_pada: null, dibuat_pada: new Date().toISOString() }; state.butir.push(x); return { status: 200, body: x }; };
  const { browser, page, galatHalaman } = await buka({ state });
  const langkah = [];
  const cek = async (nama, fn) => { try { const r = await fn(); langkah.push({ nama, ok: true, ...(r || {}) }); } catch (e) { langkah.push({ nama, ok: false, galat: e.message.split('\n')[0] }); throw e; } };
  try {
    await page.goto(`${BASE}/discover`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await cek('Jelajah menampilkan Kuliner', async () => { await page.getByRole('link', { name: /Kuliner/ }).or(page.getByRole('button', { name: /Kuliner/ })).first().waitFor({ timeout: 30000 }); });
    await page.getByRole('link', { name: /Kuliner/ }).or(page.getByRole('button', { name: /Kuliner/ })).first().click();
    await cek('Bidang Kuliner terbuka dengan 3 jalur', async () => { await page.getByText('Tiga jalur yang bisa kamu lihat').waitFor({ timeout: 20000 }); const t = await page.evaluate(() => document.body.innerText); return { jalur: ['Melanjutkan', 'Bekerja', 'Wirausaha'].filter((j) => t.includes(j)) }; });
    await page.getByRole('button', { name: /^Bekerja/ }).or(page.getByRole('link', { name: /^Bekerja/ })).or(page.getByRole('tab', { name: /^Bekerja/ })).first().click();
    await tunggu(800);
    await cek('Jalur Bekerja menampilkan Jadikan tujuan', async () => { await page.getByRole('button', { name: 'Jadikan tujuan' }).first().waitFor({ timeout: 20000 }); });
    await page.getByRole('button', { name: 'Jadikan tujuan' }).first().click();
    await tunggu(800);
    await page.screenshot({ path: path.join(BUKTI, 'jurnal-1-jadikan-tujuan.png') });
    await cek('Simpan tujuan (POST /tujuan)', async () => { await page.getByRole('button', { name: /^Simpan/ }).first().click(); await page.getByText('Langkah persiapan').first().waitFor({ timeout: 20000 }); return { postTujuan: state.hitung['POST /tujuan'] }; });
    await cek('Centang saran langkah dan tambahkan', async () => {
      const cb = page.getByRole('checkbox'); const n = await cb.count(); await cb.first().check(); if (n > 1) await cb.nth(1).check();
      await page.getByRole('button', { name: 'Tambahkan langkah terpilih' }).click();
      await page.getByText(/langkah ditambahkan/).first().waitFor({ timeout: 20000 });
      return { cekbok: n, postButir: state.hitung['POST /butir-pribadi'] };
    });
    await page.screenshot({ path: path.join(BUKTI, 'jurnal-2-langkah-ditambahkan.png') });
    await cek('Lihat di Arah Saya', async () => { await page.getByRole('button', { name: 'Lihat di Arah Saya' }).or(page.getByRole('link', { name: 'Lihat di Arah Saya' })).first().click(); await page.waitForURL(/arah-saya/, { timeout: 20000 }); await tunggu(3500); const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); return { url: page.url().replace(BASE, ''), tujuanTampil: /Tujuan/.test(t), langkahBerikutnya: /Langkah berikutnya/.test(t), cuplikan: t.slice(0, 220) }; });
    await page.screenshot({ path: path.join(BUKTI, 'jurnal-3-arah-saya.png') });
  } catch (e) { await page.screenshot({ path: path.join(BUKTI, 'jurnal-gagal.png') }).catch(() => {}); }
  console.log(JSON.stringify({ langkah, galatHalaman, tidakDitangani: [...(state.tidakDitangani || [])] }, null, 1));
  await browser.close();
})();
