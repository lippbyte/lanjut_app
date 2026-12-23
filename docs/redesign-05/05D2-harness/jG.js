// 05D.2: perjalanan browser NYATA (tanpa page.route/mock), akun sintetis baru. Bukti REAL05-01/02/03.
const fs = require('fs');
const { chromium } = require('playwright-core');
const { teks, tunggu, BASE, SHOT, masuk } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const API = 'http://127.0.0.1:4000/api/v1';
const ZONA = process.env.ZONA || 'Asia/Jakarta';
const J1 = 'Latih satu resep sampai hasilnya konsisten, lalu catat takarannya';
const labelHariIni = () => new Intl.DateTimeFormat('id-ID', { timeZone: ZONA, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

(async () => {
  // Akun sintetis baru lewat API pendaftaran (seperti form asli: versi_kebijakan 1).
  let akun;
  if (fs.existsSync('akun-k.json')) akun = JSON.parse(fs.readFileSync('akun-k.json'));
  else {
    const rand = (n) => require('crypto').randomBytes(n).toString('hex');
    akun = { nama_pengguna: 'uji_05d2_' + rand(3), kata_sandi: rand(9) + 'Aa1', nama_tampilan: 'Siswa Uji 05D2' };
    const r = await fetch(API + '/auth/daftar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...akun, kelas: '12', jenis_sekolah: 'SMA', versi_kebijakan: 1 }) });
    if (r.status !== 201) throw new Error('daftar gagal ' + r.status + ' ' + JSON.stringify(await r.json()).slice(0, 200));
    fs.writeFileSync('akun-k.json', JSON.stringify(akun));
  }
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', timezoneId: ZONA, locale: 'id-ID' });
  const page = await ctx.newPage();
  const err = [], api = [], badanKirim = [];
  page.on('pageerror', (e) => err.push(e.message));
  page.on('request', (r) => { const u = new URL(r.url()); if (u.pathname.startsWith('/api/v1') && r.method() !== 'GET') badanKirim.push({ m: r.method(), p: u.pathname.replace('/api/v1', ''), b: r.postData() }); });
  page.on('response', (r) => { const u = new URL(r.url()); if (u.pathname.startsWith('/api/v1')) api.push(`${r.request().method()} ${u.pathname.replace('/api/v1', '')} ${r.status()}`); });
  const m = [];
  const shot = (n) => page.screenshot({ path: `${SHOT}/${n}.png` });
  const hitung = (t, s) => (t.match(new RegExp(s, 'g')) || []).length;
  const langkah = async (no, nama, fn) => {
    const awal = api.length;
    try { const r = (await fn()) || {}; m.push({ no, nama, hasil: 'LULUS', ...r }); console.log(`L${no} LULUS ${nama} ${JSON.stringify(r)} | ${api.slice(awal).filter((a) => !a.startsWith('GET')).join(', ')}`); }
    catch (e) { m.push({ no, nama, hasil: 'GAGAL', galat: e.message.split('\n')[0] }); console.log(`L${no} GAGAL ${nama}: ${e.message.split('\n')[0]}`); await shot(`jG-gagal-${no}`); throw e; }
  };
  const status = () => page.getByRole('checkbox', { name: J1, exact: true }).first().getAttribute('aria-checked');
  const radio = async (nama) => (await page.getByRole('radio', { name: nama }).first().getAttribute('aria-checked'));
  const bukaJejak = async (lewatNav) => {
    if (lewatNav) {
      await page.getByRole('link', { name: /Jejak Waktu/ }).or(page.getByRole('button', { name: /Jejak Waktu/ })).or(page.getByRole('tab', { name: /Jejak Waktu/ })).first().click();
      await page.waitForURL(/jejak-waktu/, { timeout: 15000 });
    } else await page.goto(BASE + '/jejak-waktu', { waitUntil: 'domcontentloaded' });
    await tunggu(3500);
    const b = page.getByRole('button', { name: /Perkembangan terbaru/ }).first();
    if (await b.count()) { const d = await b.getAttribute('aria-expanded'); if (d !== 'true') { await b.click(); await tunggu(1000); } }
    return teks(page);
  };
  let tujuanId;
  try {
    await langkah(1, 'Masuk (UI) dan onboarding', async () => {
      await masuk(page, akun);
      await page.getByText(/Belum tahu — ingin eksplorasi dulu/).first().click(); await tunggu(500);
      await page.getByRole('button', { name: /Simpan dan lanjut/ }).first().click(); await tunggu(3500);
    });
    await langkah(2, 'Jelajah -> Kuliner -> Bekerja', async () => {
      await page.goto(BASE + '/discover', { waitUntil: 'domcontentloaded' }); await tunggu(3500);
      await page.getByRole('link', { name: /Kuliner/ }).or(page.getByRole('button', { name: /Kuliner/ })).first().click();
      await page.getByText('Tiga jalur yang bisa kamu lihat').waitFor({ timeout: 20000 });
      await page.getByRole('button', { name: /^Bekerja/ }).or(page.getByRole('link', { name: /^Bekerja/ })).or(page.getByRole('tab', { name: /^Bekerja/ })).first().click(); await tunggu(1000);
      await page.getByRole('button', { name: 'Jadikan tujuan' }).first().waitFor({ timeout: 20000 });
    });
    await langkah(3, 'Jadikan tujuan: radio Bekerja terisi otomatis (REAL05-01)', async () => {
      await page.getByRole('button', { name: 'Jadikan tujuan' }).first().click(); await tunggu(1500);
      const awal = { bekerja: await radio(/^Bekerja$/), tanpaJalur: await radio(/Belum terkait jalur/), melanjutkan: await radio(/Melanjutkan Pendidikan/), wirausaha: await radio(/^Wirausaha$/) };
      await shot('jG-3-form-otomatis');
      if (awal.bekerja !== 'true' || awal.tanpaJalur !== 'false') throw new Error('Bekerja tidak terisi otomatis: ' + JSON.stringify(awal));
      // Reload di form: pilihan awal tetap benar (AC6).
      await page.reload({ waitUntil: 'domcontentloaded' }); await tunggu(5000);
      const sesudahReload = await radio(/^Bekerja$/);
      // Pengguna bebas mengosongkan lalu mengganti (AC2).
      await page.getByRole('radio', { name: /Belum terkait jalur/ }).first().click(); await tunggu(400);
      const kosong = { tanpaJalur: await radio(/Belum terkait jalur/), bekerja: await radio(/^Bekerja$/) };
      await page.getByRole('radio', { name: /^Wirausaha$/ }).first().click(); await tunggu(400);
      const ganti = await radio(/^Wirausaha$/);
      await page.getByRole('radio', { name: /^Bekerja$/ }).first().click(); await tunggu(400);
      const kembali = await radio(/^Bekerja$/);
      if (sesudahReload !== 'true' || kosong.tanpaJalur !== 'true' || kosong.bekerja !== 'false' || ganti !== 'true' || kembali !== 'true') throw new Error('perilaku radio: ' + JSON.stringify({ sesudahReload, kosong, ganti, kembali }));
      return { awal, sesudahReload, bisaDikosongkan: kosong.tanpaJalur, bisaDiganti: ganti };
    });
    await langkah(4, 'Simpan tujuan', async () => {
      await page.getByRole('button', { name: /^Simpan/ }).first().click(); await page.getByText('Langkah persiapan').first().waitFor({ timeout: 20000 });
      const kirim = badanKirim.filter((x) => x.m === 'POST' && x.p === '/tujuan').pop();
      const b = JSON.parse(kirim.b); tujuanId = null;
      if (b.jalur_minat_id !== 'bekerja') throw new Error('payload jalur: ' + kirim.b);
      return { payloadJalur: b.jalur_minat_id, payloadJudul: b.judul };
    });
    await langkah(5, 'Tambahkan dua langkah', async () => {
      const cb = page.getByRole('checkbox'); await cb.first().click(); await cb.nth(1).click(); await tunggu(500);
      await page.getByRole('button', { name: 'Tambahkan langkah terpilih' }).click();
      await page.getByText(/langkah ditambahkan/).first().waitFor({ timeout: 20000 });
      return { pesan: ((await teks(page)).match(/\d+ langkah ditambahkan/) || [''])[0] };
    });
    await langkah(6, 'Selesaikan satu langkah (Langkah Saya)', async () => {
      await page.getByRole('button', { name: 'Lihat di Arah Saya' }).or(page.getByRole('link', { name: 'Lihat di Arah Saya' })).first().click();
      await page.waitForURL(/arah-saya/, { timeout: 20000 }); await tunggu(3000);
      const arah = await teks(page); await shot('jG-6-arah-saya');
      await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4000);
      const judulSatu = await page.getByRole('checkbox').first().getAttribute('aria-label').catch(() => null);
      const sebelum = await status();
      await page.getByRole('checkbox', { name: J1, exact: true }).first().click();
      await page.waitForFunction((n) => [...document.querySelectorAll('[role="checkbox"]')].some((c) => (c.getAttribute('aria-label') || c.textContent).includes(n) && c.getAttribute('aria-checked') === 'true'), J1, { timeout: 15000 });
      await tunggu(1500);
      return { arahMenampilkanBekerja: /Bekerja/.test(arah) && /Tujuan\s+Bekerja di dapur/.test(arah), sebelum, sesudah: await status() };
    });
    const label = labelHariIni();
    const kalimat = `Menyelesaikan langkah "${J1}" untuk tujuan "Bekerja di dapur"`;
    await langkah(7, 'Buka Jejak Waktu lewat navigasi (tanpa reload): penyelesaian muncul (REAL05-02)', async () => {
      const t = await bukaJejak(true); await shot('jG-7-jejak-waktu');
      const ada = t.includes(kalimat);
      if (!ada) throw new Error('kalimat penyelesaian tidak tampil: ' + t.slice(0, 600));
      return { kalimat: ada, jumlah: hitung(t, 'Menyelesaikan langkah'), tujuanDitulis: /Menulis tujuan "Bekerja di dapur"/.test(t) };
    });
    await langkah(8, `Tanggal lokal benar (${ZONA}, REAL05-03)`, async () => {
      const t = await teks(page);
      const potong = t.slice(t.indexOf('Perkembangan terbaru'), t.indexOf('Perkembangan terbaru') + 500);
      if (!potong.includes(label)) throw new Error(`label ${label} tidak ada di: ${potong}`);
      return { labelDiharapkan: label, ditemukan: true, jumlahLabel: hitung(potong, label) };
    });
    await langkah(9, 'Reload: persistensi penyelesaian', async () => {
      await page.reload({ waitUntil: 'domcontentloaded' }); await tunggu(5000);
      const b = page.getByRole('button', { name: /Perkembangan terbaru/ }).first(); if (await b.count()) { if ((await b.getAttribute('aria-expanded')) !== 'true') { await b.click(); await tunggu(800); } }
      const t = await teks(page); await shot('jG-9-reload');
      if (!t.includes(kalimat)) throw new Error('hilang setelah reload');
      return { jumlah: hitung(t, 'Menyelesaikan langkah'), url: page.url().replace(BASE, '') };
    });
    await langkah(10, 'Batalkan penyelesaian: event hilang, event tujuan tetap', async () => {
      await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4000);
      await page.getByRole('checkbox', { name: J1, exact: true }).first().click(); await tunggu(2500);
      const dibatalkan = await status();
      const t = await bukaJejak(true); await shot('jG-10-batal');
      if (dibatalkan !== 'false' || t.includes('Menyelesaikan langkah')) throw new Error('masih ada event setelah batal: ' + dibatalkan);
      return { checkbox: dibatalkan, jumlahPenyelesaian: hitung(t, 'Menyelesaikan langkah'), tujuanTetap: /Menulis tujuan "Bekerja di dapur"/.test(t) };
    });
    await langkah(11, 'Selesaikan ulang: tepat satu entri, tanpa duplikasi', async () => {
      await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4000);
      await page.getByRole('checkbox', { name: J1, exact: true }).first().click(); await tunggu(2500);
      const t = await bukaJejak(true); await shot('jG-11-selesai-ulang');
      const n = hitung(t, 'Menyelesaikan langkah');
      if (n !== 1) throw new Error('jumlah entri penyelesaian = ' + n);
      return { jumlahPenyelesaian: n };
    });
  } catch (e) { /* tercatat */ }
  const muat = {};
  console.log('pageerror:', err.length, err.slice(0, 2));
  fs.writeFileSync(`matriks-G-${ZONA.replace('/', '_')}.json`, JSON.stringify({ zona: ZONA, matriks: m, pageerror: err, api: [...new Set(api)], mutasi: badanKirim.map((x) => `${x.m} ${x.p}`) }, null, 1));
  await ctx.storageState({ path: 'sesi-k.json' });
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
