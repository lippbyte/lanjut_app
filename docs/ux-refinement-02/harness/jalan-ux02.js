// UX Refinement 02: perjalanan utama dengan backend dev NYATA (tanpa mock/intercept), akun sintetis BARU (D), dijalankan sesudah patch final.
// Jelajah -> Detail Bidang -> Pilih Jalur -> Tulis Tujuan -> Tambah Langkah -> Arah Saya -> Selesaikan Langkah -> Jejak Waktu,
// lalu Jalur Saya, muat ulang, batalkan, selesaikan ulang, dan masuk lagi di konteks peramban baru. Keluaran: KELUAR/*.png, hasil-jalan-ux02.json.
const fs = require('fs');
const { chromium } = require('playwright-core');
const { teks, tunggu, BASE, masuk } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const API = 'http://127.0.0.1:4000/api/v1';
const ZONA = process.env.ZONA || 'Asia/Jakarta';
const KELUAR = process.env.KELUAR || 'shot/jalan2'; fs.mkdirSync(KELUAR, { recursive: true });
// Judul langkah tidak boleh diubah: itu teks saran dari aplikasi (langkah persiapan Kuliner, Bekerja), dipilih lewat kotak centang.
const J1 = 'Latih satu resep sampai hasilnya konsisten, lalu catat takarannya';
const labelHariIni = () => new Intl.DateTimeFormat('id-ID', { timeZone: ZONA, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

(async () => {
  let akun;
  if (fs.existsSync('akun-ux02.json')) akun = JSON.parse(fs.readFileSync('akun-ux02.json'));
  else {
    const rand = (n) => require('crypto').randomBytes(n).toString('hex');
    akun = { nama_pengguna: 'uji_ux02_' + rand(3), kata_sandi: rand(9) + 'Aa1', nama_tampilan: 'Siswa Uji UX D' };
    const r = await fetch(API + '/auth/daftar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...akun, kelas: '12', jenis_sekolah: 'SMA', versi_kebijakan: 1 }) });
    if (r.status !== 201) throw new Error('daftar gagal ' + r.status);
    fs.writeFileSync('akun-ux02.json', JSON.stringify(akun));
  }
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', timezoneId: ZONA, locale: 'id-ID' });
  const page = await ctx.newPage();
  const err = [], api = [], kirim = [];
  page.on('pageerror', (e) => err.push(e.message));
  page.on('request', (r) => { const u = new URL(r.url()); if (u.pathname.startsWith('/api/v1') && r.method() !== 'GET') kirim.push({ m: r.method(), p: u.pathname.replace('/api/v1', ''), b: r.postData() }); });
  page.on('response', (r) => { const u = new URL(r.url()); if (u.pathname.startsWith('/api/v1')) api.push(`${r.request().method()} ${u.pathname.replace('/api/v1', '')} ${r.status()}`); });
  const m = [];
  const shot = (n) => page.screenshot({ path: `${KELUAR}/${n}.png` });
  const hitung = (t, s) => (t.match(new RegExp(s, 'g')) || []).length;
  // DARI=<n>: lanjutkan dari langkah n dengan akun yang sama (hanya untuk menguji satu langkah skrip; bukti akhir selalu satu putaran penuh).
  const DARI = +(process.env.DARI || 1);
  const langkah = async (no, nama, fn) => {
    if (no < DARI) return;
    const awal = api.length;
    try { const r = (await fn()) || {}; m.push({ no, nama, hasil: 'LULUS', ...r }); console.log(`L${no} LULUS ${nama} ${JSON.stringify(r)} | ${api.slice(awal).filter((a) => !a.startsWith('GET')).join(', ')}`); }
    catch (e) { m.push({ no, nama, hasil: 'GAGAL', galat: e.message.split('\n')[0] }); console.log(`L${no} GAGAL ${nama}: ${e.message.split('\n')[0]}`); await shot(`gagal-${no}`); throw e; }
  };
  const kotakJ1 = () => page.getByRole('checkbox', { name: J1, exact: true }).first();
  const status = () => kotakJ1().getAttribute('aria-checked');
  const radio = async (nama) => (await page.getByRole('radio', { name: nama }).first().getAttribute('aria-checked'));
  const bukaJejak = async (lewatNav) => {
    if (lewatNav) {
      await page.getByRole('link', { name: /Jejak Waktu/ }).or(page.getByRole('button', { name: /Jejak Waktu/ })).first().click();
      await page.waitForURL(/jejak-waktu/, { timeout: 15000 });
    } else await page.goto(BASE + '/jejak-waktu', { waitUntil: 'domcontentloaded' });
    await tunggu(3200);
    const b = page.getByRole('button', { name: /Perkembangan terbaru/ }).first();
    if (await b.count()) { if ((await b.getAttribute('aria-expanded')) !== 'true') { await b.click(); await tunggu(900); } }
    return teks(page);
  };
  const label = labelHariIni();
  const kalimat = `Menyelesaikan langkah "${J1}" untuk tujuan "Bekerja di dapur"`;
  try {
    if (DARI > 1) { await masuk(page, akun); await tunggu(3500); }
    await langkah(1, 'Masuk (UI) dan onboarding', async () => {
      await masuk(page, akun);
      await page.getByText(/Belum tahu — ingin eksplorasi dulu/).first().click(); await tunggu(500);
      await page.getByRole('button', { name: /Simpan dan lanjut/ }).first().click(); await tunggu(3500);
      await shot('01-arah-saya-awal');
      return { url: page.url().replace(BASE, ''), langkahBerikutnya: /Langkah berikutnya/.test(await teks(page)) };
    });
    await langkah(2, 'Jelajah: kartu bidang (sampul) -> Detail Bidang: tiga jalur setara', async () => {
      await page.getByRole('link', { name: /^Jelajah/ }).or(page.getByRole('button', { name: /^Jelajah/ })).first().click(); await tunggu(3500);
      await shot('02-jelajah');
      await page.getByRole('button', { name: /Kuliner/ }).first().click(); await tunggu(2800);
      const t = await teks(page); await shot('03-detail-bidang');
      const tiga = ['Melanjutkan', 'Bekerja', 'Wirausaha'].every((x) => t.includes(x));
      if (!tiga) throw new Error('tiga jalur tidak tampil: ' + t.slice(0, 300));
      return { tigaJalurTampil: tiga };
    });
    await langkah(3, 'Pilih jalur Bekerja -> "Jadikan tujuan" -> radio Bekerja terisi otomatis', async () => {
      await page.getByRole('button', { name: /^Bekerja/ }).first().click(); await tunggu(2500);
      await shot('04-pilih-jalur-bekerja');
      await page.getByRole('button', { name: 'Jadikan tujuan' }).first().click(); await tunggu(1800);
      const awal = { bekerja: await radio(/^Bekerja$/), tanpaJalur: await radio(/Belum terkait jalur/) };
      await shot('05-tulis-tujuan');
      if (awal.bekerja !== 'true' || awal.tanpaJalur !== 'false') throw new Error('Bekerja tidak terisi otomatis: ' + JSON.stringify(awal));
      return { awal };
    });
    await langkah(4, 'Simpan tujuan (payload jalur = bekerja)', async () => {
      await page.getByRole('button', { name: /^Simpan/ }).first().click(); await page.getByText('Langkah persiapan').first().waitFor({ timeout: 20000 });
      const k = kirim.filter((x) => x.m === 'POST' && x.p === '/tujuan').pop(); const b = JSON.parse(k.b);
      if (b.jalur_minat_id !== 'bekerja') throw new Error('payload jalur: ' + k.b);
      await shot('06-langkah-persiapan');
      return { payloadJalur: b.jalur_minat_id, payloadJudul: b.judul };
    });
    await langkah(5, 'Tambahkan dua langkah', async () => {
      const cb = page.getByRole('checkbox'); await cb.first().click(); await cb.nth(1).click(); await tunggu(600);
      await shot('07-dua-langkah-dipilih');
      await page.getByRole('button', { name: 'Tambahkan langkah terpilih' }).click();
      await page.getByText(/langkah ditambahkan/).first().waitFor({ timeout: 20000 });
      await tunggu(600); await shot('08-langkah-ditambahkan');
      return { pesan: ((await teks(page)).match(/\d+ langkah ditambahkan/) || [''])[0] };
    });
    await langkah(6, 'Arah Saya: tujuan dan langkah berikutnya dalam satu panel', async () => {
      await page.getByRole('button', { name: 'Lihat di Arah Saya' }).or(page.getByRole('link', { name: 'Lihat di Arah Saya' })).first().click();
      await page.waitForURL(/arah-saya/, { timeout: 20000 }); await tunggu(3200);
      const t = await teks(page); await shot('09-arah-saya-dengan-tujuan');
      const ok = /Tujuan\s+Bekerja di dapur/.test(t) && /Langkah berikutnya/.test(t);
      if (!ok) throw new Error('panel fokus tidak lengkap: ' + t.slice(0, 400));
      return { tujuanDanLangkahBerikutnya: ok, jumlahLangkah: (t.match(/\d+\/\d+ langkah/) || [''])[0] };
    });
    await langkah(7, 'Langkah Saya: opsi lipat, lalu selesaikan satu langkah (umpan penyelesaian)', async () => {
      await page.getByRole('link', { name: /^Langkah Saya/ }).or(page.getByRole('button', { name: /^Langkah Saya/ })).first().click(); await tunggu(3500);
      await shot('10-langkah-saya-awal');
      const opsi = page.getByRole('button', { name: /^Tunda \/ Hapus/ }).first();
      await opsi.click(); await tunggu(500); const tAksi = await teks(page); await shot('11-langkah-opsi-terbuka');
      const aksiTampil = /Tunda/.test(tAksi) && /Hapus/.test(tAksi);
      await opsi.click(); await tunggu(500);
      const sebelum = await status();
      const kotak = await kotakJ1().boundingBox();
      const klip = { x: 0, y: Math.max(0, kotak.y - 40), width: 390, height: 150 };
      await page.screenshot({ path: `${KELUAR}/12a-selesai-t0.png`, clip: klip });
      await kotakJ1().click(); const t0 = Date.now();
      for (const [nama, ms] of [['t1', 70], ['t2', 160], ['t3', 300], ['t4', 600], ['t5', 1400]]) {
        const sisa = ms - (Date.now() - t0); if (sisa > 0) await tunggu(sisa);
        await page.screenshot({ path: `${KELUAR}/12b-selesai-${nama}.png`, clip: klip });
      }
      await page.waitForFunction((n) => [...document.querySelectorAll('[role="checkbox"]')].some((c) => (c.getAttribute('aria-label') || c.textContent).includes(n) && c.getAttribute('aria-checked') === 'true'), J1, { timeout: 15000 });
      await tunggu(800); await shot('13-langkah-saya-1-selesai');
      const t = await teks(page);
      return { aksiTampilSaatDibuka: aksiTampil, sebelum, sesudah: await status(), progres: (t.match(/\d+ dari \d+ selesai/) || [''])[0] };
    });
    await langkah(8, 'Jejak Waktu: penyelesaian tampil dengan tanggal lokal yang benar', async () => {
      const t = await bukaJejak(true); await shot('14-jejak-waktu');
      if (!t.includes(kalimat)) throw new Error('kalimat penyelesaian tidak tampil: ' + t.slice(0, 500));
      const potong = t.slice(t.indexOf('Perkembangan terbaru'), t.indexOf('Perkembangan terbaru') + 600);
      if (!potong.includes(label)) throw new Error(`label ${label} tidak ada di: ${potong}`);
      return { kalimat: true, labelTanggalLokal: label, jumlah: hitung(t, 'Menyelesaikan langkah'), tujuanDitulis: /Menulis tujuan "Bekerja di dapur"/.test(t) };
    });
    await langkah(9, 'Muat ulang: penyelesaian dan Jejak Waktu tetap', async () => {
      await page.reload({ waitUntil: 'domcontentloaded' }); await tunggu(5000);
      const b = page.getByRole('button', { name: /Perkembangan terbaru/ }).first(); if (await b.count()) { if ((await b.getAttribute('aria-expanded')) !== 'true') { await b.click(); await tunggu(900); } }
      const t = await teks(page); await shot('15-jejak-waktu-setelah-reload');
      if (!t.includes(kalimat)) throw new Error('hilang setelah reload');
      return { jumlah: hitung(t, 'Menyelesaikan langkah') };
    });
    await langkah(10, 'Batalkan penyelesaian: peristiwa hilang; selesaikan ulang: tepat satu entri', async () => {
      await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4000);
      await kotakJ1().click(); await tunggu(2500);
      const batal = await status();
      let t = await bukaJejak(true); await shot('16-jejak-waktu-setelah-batal');
      if (batal !== 'false' || t.includes('Menyelesaikan langkah')) throw new Error('masih ada peristiwa setelah batal: ' + batal);
      await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4000);
      await kotakJ1().click(); await tunggu(2500);
      t = await bukaJejak(true); await shot('17-jejak-waktu-selesai-ulang');
      const n = hitung(t, 'Menyelesaikan langkah');
      if (n !== 1) throw new Error('jumlah entri penyelesaian = ' + n);
      return { setelahBatal: { checkbox: batal, penyelesaian: 0 }, setelahUlang: { penyelesaian: n } };
    });
    await langkah(11, 'Jalur Saya: tujuan bertanda Bekerja tetap "belum dipilih" (memilih jalur = ketukan siswa), lalu "Pilih jalur ini" menandai Bekerja; tanpa luapan', async () => {
      await page.getByRole('link', { name: /^Jalur Saya/ }).or(page.getByRole('button', { name: /^Jalur Saya/ })).first().click(); await tunggu(3500);
      await shot('18-jalur-saya');
      const tandai = async () => ({
        melanjutkan: await page.getByRole('checkbox', { name: /^Melanjutkan/ }).first().getAttribute('aria-checked'),
        bekerja: await page.getByRole('checkbox', { name: /^Bekerja/ }).first().getAttribute('aria-checked'),
        wirausaha: await page.getByRole('checkbox', { name: /^Wirausaha/ }).first().getAttribute('aria-checked'),
      });
      const lebar = () => page.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, cw: document.scrollingElement.clientWidth }));
      // 1) Perilaku bisnis Core Journey 01: tujuan menyimpan jalur Bekerja, tetapi jalur belum dipilih siswa.
      const sebelum = await tandai(); const t0 = await teks(page);
      if (!/Bekerja di dapur/.test(t0)) throw new Error('tujuan tidak tampil di Jalur Saya');
      if (!/Bekerja \(belum dipilih\)/.test(t0)) throw new Error('tujuan tidak menandai jalur Bekerja yang belum dipilih: ' + t0.slice(0, 400));
      if (Object.values(sebelum).some((v) => v === 'true')) throw new Error('jalur terpilih sendiri tanpa ketukan siswa: ' + JSON.stringify(sebelum));
      const lu0 = await lebar(); if (lu0.sw > lu0.cw) throw new Error('luapan mendatar ' + JSON.stringify(lu0));
      // 2) Ketukan siswa: "Pilih jalur ini" benar-benar memilih jalur tujuan.
      await page.getByRole('button', { name: /^Pilih jalur ini/ }).or(page.getByRole('link', { name: /^Pilih jalur ini/ })).first().click(); await tunggu(3000);
      await shot('18b-jalur-dipilih');
      const sesudah = await tandai(); const t1 = await teks(page); const lu1 = await lebar();
      if (sesudah.bekerja !== 'true' || sesudah.melanjutkan === 'true' || sesudah.wirausaha === 'true') throw new Error('Bekerja tidak tampil terpilih setelah dipilih: ' + JSON.stringify(sesudah));
      if (/Bekerja \(belum dipilih\)/.test(t1)) throw new Error('tujuan masih bertanda belum dipilih setelah memilih jalur');
      if (lu1.sw > lu1.cw) throw new Error('luapan mendatar setelah memilih ' + JSON.stringify(lu1));
      return { sebelumDipilih: sebelum, setelahDipilih: sesudah, tujuanBertandaBelumDipilihLaluTidak: true, luapan: { sebelum: lu0, sesudah: lu1 } };
    });
    await langkah(12, 'Jejak Waktu: garis waktu berikon, simpul tidak dibacakan, penyelesaian satu entri', async () => {
      const t = await bukaJejak(true); await shot('19-jejak-waktu-garis-waktu');
      const info = await page.evaluate(() => {
        const daftar = [...document.querySelectorAll('[role="list"]')].find((l) => l.querySelector('[role="listitem"] svg'));
        if (!daftar) return null;
        const butir = [...daftar.querySelectorAll('[role="listitem"]')];
        const penyelesaian = butir.find((b) => /Menyelesaikan langkah/.test(b.innerText));
        const simpul = penyelesaian ? penyelesaian.querySelector('svg') : null;
        const bungkus = simpul ? simpul.closest('[aria-hidden="true"]') : null;
        return { butir: butir.length, penyelesaianAda: !!penyelesaian, simpulBerikon: !!simpul, simpulDisembunyikan: !!bungkus, teks: penyelesaian ? penyelesaian.innerText.replace(/\s+/g, ' ').slice(0, 160) : null };
      });
      if (!info || !info.penyelesaianAda || !info.simpulBerikon || !info.simpulDisembunyikan) throw new Error('garis waktu tidak sesuai: ' + JSON.stringify(info));
      return info;
    });
    await langkah(13, 'Masuk lagi di konteks peramban baru: tujuan, jalur, langkah, dan penyelesaian tetap', async () => {
      const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', timezoneId: ZONA, locale: 'id-ID' });
      const p2 = await ctx2.newPage(); const e2 = []; p2.on('pageerror', (e) => e2.push(e.message));
      await masuk(p2, akun); await tunggu(2500);
      await p2.goto(BASE + '/jalur-tujuan', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
      const bekerja = await p2.getByRole('checkbox', { name: /^Bekerja/ }).first().getAttribute('aria-checked');
      await p2.screenshot({ path: `${KELUAR}/20-masuk-lagi-jalur-saya.png` });
      await p2.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
      const st = []; const cb = p2.getByRole('checkbox'); for (let i = 0; i < await cb.count(); i++) { const nm = (await cb.nth(i).getAttribute('aria-label')) || ''; if (nm) st.push([nm.slice(0, 24), await cb.nth(i).getAttribute('aria-checked')]); }
      await p2.screenshot({ path: `${KELUAR}/21-masuk-lagi-langkah-saya.png` });
      await p2.goto(BASE + '/jejak-waktu', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
      const tt = await p2.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
      await p2.screenshot({ path: `${KELUAR}/22-masuk-lagi-jejak-waktu.png` });
      await ctx2.close();
      if (bekerja !== 'true') throw new Error('jalur tidak tetap setelah masuk lagi: ' + bekerja);
      if (!tt.includes(kalimat)) throw new Error('penyelesaian hilang setelah masuk lagi');
      return { jalurBekerja: bekerja, langkah: st, penyelesaianDiJejakWaktu: true, pageerror: e2.length };
    });
    await langkah(14, 'Konten panjang: langkah buatan sendiri berjudul panjang tidak meluap di Langkah Saya, Arah Saya, dan Jejak Waktu', async () => {
      const PANJANG = 'Menyusun daftar belanja bahan, menghitung modal awal, dan menanyakan jadwal pelatihan ke dinas tenaga kerja setempat bulan depan';
      const tanpaLuapan = () => page.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, cw: document.scrollingElement.clientWidth }));
      await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4000);
      await page.getByRole('button', { name: /^Tambah langkah$/ }).first().click(); await tunggu(1000);
      // Lembar "Tambah Langkah" terbuka pada mode "Saran jalur"; isian bebas hanya ada pada mode "Tulis sendiri".
      await page.getByRole('tab', { name: /^Tulis sendiri/ }).first().click(); await tunggu(700);   // chip mode berperan "tab" (aria-selected)
      const isian = page.getByRole('textbox', { name: /Langkah yang ingin dilakukan/ }).first();
      await isian.fill(PANJANG); await tunggu(300);
      // Kaitkan ke tujuan agar kalimat Jejak Waktu memuat judul panjang dan nama tujuan (kasus terpanjang).
      await page.getByRole('radio', { name: /^Bekerja di dapur/ }).or(page.getByRole('tab', { name: /^Bekerja di dapur/ })).or(page.getByRole('button', { name: /^Bekerja di dapur/ })).last().click(); await tunggu(300);
      await shot('23-tambah-langkah-panjang-form');
      await page.getByRole('button', { name: 'Simpan langkah' }).first().click(); await tunggu(3000);
      const baris = page.getByRole('checkbox', { name: PANJANG, exact: true }).first();
      await baris.waitFor({ timeout: 15000 });
      const lu1 = await tanpaLuapan(); await shot('24-langkah-saya-judul-panjang');
      if (lu1.sw > lu1.cw) throw new Error('luapan di Langkah Saya ' + JSON.stringify(lu1));
      // Selesaikan langkah saran yang lain supaya langkah panjang menjadi "Langkah berikutnya" di Arah Saya.
      const semua = page.getByRole('checkbox'); const n = await semua.count();
      for (let i = 0; i < n; i++) { const nm = (await semua.nth(i).getAttribute('aria-label')) || ''; if (nm && nm !== PANJANG && (await semua.nth(i).getAttribute('aria-checked')) === 'false') { await semua.nth(i).click(); await tunggu(2500); break; } }
      await page.getByRole('link', { name: /^Arah Saya/ }).or(page.getByRole('button', { name: /^Arah Saya/ })).first().click(); await tunggu(3500);
      const tA = await teks(page); const lu2 = await tanpaLuapan(); await shot('25-arah-saya-judul-panjang');
      if (!tA.includes('Menyusun daftar belanja bahan')) throw new Error('langkah panjang bukan langkah berikutnya: ' + tA.slice(0, 300));
      if (lu2.sw > lu2.cw) throw new Error('luapan di Arah Saya ' + JSON.stringify(lu2));
      await page.getByRole('link', { name: /^Langkah Saya/ }).or(page.getByRole('button', { name: /^Langkah Saya/ })).first().click(); await tunggu(3500);
      await page.getByRole('checkbox', { name: PANJANG, exact: true }).first().click(); await tunggu(2500);
      const tJ = await bukaJejak(true); const lu3 = await tanpaLuapan(); await shot('26-jejak-waktu-judul-panjang');
      if (!tJ.includes(`Menyelesaikan langkah "${PANJANG}"`)) throw new Error('kalimat panjang tidak tampil di Jejak Waktu');
      if (lu3.sw > lu3.cw) throw new Error('luapan di Jejak Waktu ' + JSON.stringify(lu3));
      return { judulPanjangKarakter: PANJANG.length, luapan: { langkahSaya: lu1, arahSaya: lu2, jejakWaktu: lu3 }, tampilDiArahSaya: true, tampilDiJejakWaktu: true };
    });
  } catch (e) { /* tercatat di matriks */ }
  console.log('pageerror:', err.length, err.slice(0, 2));
  fs.writeFileSync('hasil-jalan-ux02.json', JSON.stringify({ zona: ZONA, matriks: m, pageerror: err, api: [...new Set(api)], mutasi: kirim.map((x) => `${x.m} ${x.p}`) }, null, 1));
  await ctx.storageState({ path: 'sesi-ux02.json' });
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n')[0]); process.exit(1); });
