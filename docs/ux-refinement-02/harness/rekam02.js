// Rekaman interaksi pendek (webm) dengan backend dev nyata. Penunjuk disimulasikan dengan titik kecil supaya
// tekan terlihat di video. KLIP=arah|tekan|papan|tab|langkah|jalur  KELUAR=folder
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright-core');
const { tunggu, BASE } = require('./ui');
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KELUAR = path.resolve(process.env.KELUAR || 'shot/video'); fs.mkdirSync(KELUAR, { recursive: true });
const KLIP = process.env.KLIP || 'tekan';
const TITIK = () => {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:-50px;top:-50px;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;background:rgba(40,70,120,.28);border:2px solid rgba(40,70,120,.6);pointer-events:none;z-index:2147483647;transition:transform .12s,background .12s';
  addEventListener('DOMContentLoaded', () => document.body.appendChild(d));
  addEventListener('mousemove', (e) => { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; }, true);
  addEventListener('mousedown', () => { d.style.transform = 'scale(1.5)'; d.style.background = 'rgba(40,70,120,.5)'; }, true);
  addEventListener('mouseup', () => { d.style.transform = 'scale(1)'; d.style.background = 'rgba(40,70,120,.28)'; }, true);
};
async function pindahKe(page, x, y, langkah = 12) { await page.mouse.move(x, y, { steps: langkah }); }
// Elemen harus terlihat di viewport (tidak di bawah lipatan atau bilah tab) supaya penunjuk benar-benar mengenainya.
async function pusat(loc) { await loc.scrollIntoViewIfNeeded(); await tunggu(250); const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }

const KLIPS = {
  // Arah Saya sebagai pendamping: halaman masuk (hanya lembar yang bergerak), gelembung petunjuk ditutup lalu dibuka lagi
  // dari tombol kelinci. Tidak mengubah data.
  async arah(page) {
    await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(4200);
    const tutup = page.getByRole('button', { name: /Tutup petunjuk/ }).first();
    if (await tutup.count()) { const [x, y] = await pusat(tutup); await pindahKe(page, x, y); await tunggu(500); await tutup.click(); await tunggu(1700); }
    const buka = page.getByRole('button', { name: /Petunjuk dari maskot/ }).first();
    if (await buka.count()) { const [x, y] = await pusat(buka); await pindahKe(page, x, y); await tunggu(500); await buka.click(); await tunggu(2000); }
    await page.mouse.move(2, 2); await tunggu(600);
  },
  // Tekan-tahan lalu geser keluar dan lepas (batal) pada empat bentuk umpan: blok tujuan (isi meredup), kartu aksi utama
  // (lapisan tonal, tidak mengecil), baris pintasan (isi meredup), tautan, dan tombol ikon (cakram halo).
  async tekan(page) {
    await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
    const sasaran = [
      page.getByRole('button', { name: /^Tujuan:/ }).first(),
      page.getByRole('button', { name: /^Langkah berikutnya/ }).first(),
      page.getByRole('button', { name: /^Jelajah/ }).first(),
      page.getByRole('button', { name: /Pilih jalur ini|Semua langkah/ }).first(),
      page.getByRole('button', { name: /Akun|Profil/ }).first(),
    ];
    for (const el of sasaran) {
      if (!(await el.count())) continue;
      const [x, y] = await pusat(el); await pindahKe(page, x, y); await tunggu(450);
      await page.mouse.down(); await tunggu(850); await pindahKe(page, 4, 4, 6); await page.mouse.up(); await tunggu(750);
    }
    await page.mouse.move(2, 2); await tunggu(400);
  },
  // Papan ketik: Escape menyalakan modalitas papan ketik, lalu Tab menelusuri kelinci, blok tujuan, aksi utama, pintasan,
  // dan bilah tab; cincin fokus terlihat utuh di empat sisi.
  async papan(page) {
    await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
    await page.keyboard.press('Escape'); await tunggu(300);
    for (let i = 0; i < 13; i++) { await page.keyboard.press('Tab'); await tunggu(780); }
    await tunggu(400);
  },
  // Pindah antar tab: app bar, bilah tab, dan langit tetap; hanya lembar isi yang masuk.
  async tab(page) {
    await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
    for (const nama of ['Jelajah', 'Langkah Saya', 'Jejak Waktu', 'Jalur Saya', 'Arah Saya', 'Langkah Saya', 'Arah Saya']) {
      const t = page.getByRole('link', { name: new RegExp('^' + nama) }).or(page.getByRole('button', { name: new RegExp('^' + nama) })).first();
      const [x, y] = await pusat(t); await pindahKe(page, x, y, 8); await tunggu(250); await page.mouse.down(); await tunggu(260); await page.mouse.up(); await tunggu(1300);
    }
  },
  // Satu rangkaian penyelesaian: "..." membuka lembut, centang langkah terakhir (kotak terisi, cincin, simpul dan garis
  // terisi, bendera hijau, lencana, kelinci berpiala), lalu dibatalkan lagi (akun B kembali ke keadaan semula).
  async langkah(page) {
    await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
    const opsi = page.getByRole('button', { name: /^Tunda \/ Hapus/ }).first();
    let [x, y] = await pusat(opsi); await pindahKe(page, x, y); await tunggu(350); await opsi.click(); await tunggu(1300); await opsi.click(); await tunggu(1100);
    const kotak = page.getByRole('checkbox'); const n = await kotak.count();
    let sasaran = null;
    for (let i = 0; i < n; i++) { if ((await kotak.nth(i).getAttribute('aria-checked')) === 'false') { sasaran = kotak.nth(i); break; } }
    if (sasaran) {
      await page.evaluate(() => window.scrollTo(0, 0)); await tunggu(500);
      [x, y] = await pusat(sasaran); await pindahKe(page, x, y); await tunggu(500);
      await sasaran.click(); await tunggu(3200);
      await page.evaluate(() => { const e = document.scrollingElement; if (e) e.scrollTo(0, 0); }); await tunggu(600);
      [x, y] = await pusat(sasaran); await pindahKe(page, x, y); await tunggu(500);
      await sasaran.click(); await tunggu(2000);
    }
  },
  // Jalur Saya (akun C, belum memilih jalur): hover lalu tekan-tahan-batal pada tiga ubin (pratinjau permukaan, bukan
  // bayangan kotak), lalu buka dan tutup "Perjalananmu".
  async jalur(page) {
    await page.goto(BASE + '/jalur-tujuan', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
    for (const nama of [/^Melanjutkan/, /^Bekerja/, /^Wirausaha/]) {
      const ubin = page.getByRole('checkbox', { name: nama }).first();
      if (!(await ubin.count())) continue;
      const [x, y] = await pusat(ubin); await pindahKe(page, x, y); await tunggu(600);
      await page.mouse.down(); await tunggu(900); await pindahKe(page, 4, 4, 6); await page.mouse.up(); await tunggu(700);
    }
    const jejak = page.getByRole('button', { name: /^Perjalananmu/ }).first();
    if (await jejak.count()) { const [x, y] = await pusat(jejak); await pindahKe(page, x, y); await tunggu(400); await jejak.click(); await tunggu(1700); await jejak.click(); await tunggu(1300); }
  },
};

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const akun = KLIP === 'jalur' ? 'sesi-ux-c.json' : 'sesi-ux-b.json';
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', locale: 'id-ID', storageState: akun, recordVideo: { dir: KELUAR, size: { width: 390, height: 844 } } });
  await ctx.addInitScript(TITIK);
  const page = await ctx.newPage(); const galat = []; page.on('pageerror', (e) => galat.push(e.message.slice(0, 100)));
  const video = page.video();
  await KLIPS[KLIP](page);
  await ctx.close();
  const sumber = await video.path();
  const tujuan = path.join(KELUAR, `klip-${KLIP}.webm`);
  fs.renameSync(sumber, tujuan);
  console.log('klip', KLIP, '->', tujuan, 'pageerror', galat.length);
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message.split('\n').slice(0, 3).join(' | ')); process.exit(1); });
