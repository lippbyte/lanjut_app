// Rekaman interaksi pendek (webm) dengan backend dev nyata. Penunjuk disimulasikan dengan titik kecil supaya
// tekan terlihat di video. KLIP=tekan|langkah|jelajah|tab  KELUAR=folder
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
  // Tekan dan lepas di luar (batal) pada kartu, baris pintasan, tombol ikon; lalu Tab menunjukkan cincin papan ketik.
  async tekan(page) {
    await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
    const langkah = page.getByRole('button', { name: /Langkah berikutnya/ }).first();
    const jelajah = page.getByRole('button', { name: /^Jelajah/ }).first();
    const akun = page.getByRole('button', { name: /Akun|Profil/ }).first();
    for (const el of [langkah, jelajah]) {
      if (!(await el.count())) continue;
      const [x, y] = await pusat(el); await pindahKe(page, x, y); await tunggu(500);
      await page.mouse.down(); await tunggu(700); await pindahKe(page, 4, 4, 6); await page.mouse.up(); await tunggu(700);
    }
    if (await akun.count()) { const [x, y] = await pusat(akun); await pindahKe(page, x, y); await tunggu(300); await page.mouse.down(); await tunggu(500); await pindahKe(page, 4, 4, 4); await page.mouse.up(); await tunggu(600); }
    await page.mouse.move(2, 2);
    for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); await tunggu(750); }
    await tunggu(400);
  },
  // Opsi langkah membuka lembut, centang langkah (percikan), progres terisi, panel selesai dengan kelinci berpiala.
  async langkah(page) {
    await page.goto(BASE + '/langkah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
    const opsi = page.getByRole('button', { name: /^Tunda \/ Hapus/ }).first();
    let [x, y] = await pusat(opsi); await pindahKe(page, x, y); await tunggu(300); await opsi.click(); await tunggu(1300); await opsi.click(); await tunggu(1100);
    const kotak = page.getByRole('checkbox');
    const n = await kotak.count();
    for (let i = 0; i < n; i++) {
      if ((await kotak.nth(i).getAttribute('aria-checked')) === 'false') { [x, y] = await pusat(kotak.nth(i)); await pindahKe(page, x, y); await tunggu(350); await kotak.nth(i).click(); await tunggu(1700); }
    }
    await tunggu(800);
  },
  async jelajah(page) {
    await page.goto(BASE + '/discover', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
    const kartu = page.getByRole('button', { name: /Kuliner/ }).first();
    let [x, y] = await pusat(kartu); await pindahKe(page, x, y); await tunggu(500); await page.mouse.down(); await tunggu(450); await page.mouse.up(); await tunggu(2200);
    const lihat = page.getByRole('button', { name: /Lihat detail/ }).first();
    const bekerja = page.getByRole('button', { name: /^Bekerja/ }).first();
    if (await bekerja.count()) { [x, y] = await pusat(bekerja); await pindahKe(page, x, y); await tunggu(400); await bekerja.click(); await tunggu(2300); }
    if (await lihat.count()) { [x, y] = await pusat(lihat); await pindahKe(page, x, y); await tunggu(400); await lihat.click(); await tunggu(1500); await lihat.click(); await tunggu(1200); }
  },
  async tab(page) {
    await page.goto(BASE + '/arah-saya', { waitUntil: 'domcontentloaded' }); await tunggu(3800);
    for (const nama of ['Jelajah', 'Langkah Saya', 'Jejak Waktu', 'Jalur Saya', 'Arah Saya']) {
      const t = page.getByRole('link', { name: new RegExp('^' + nama) }).or(page.getByRole('button', { name: new RegExp('^' + nama) })).first();
      const [x, y] = await pusat(t); await pindahKe(page, x, y, 8); await tunggu(250); await page.mouse.down(); await tunggu(300); await page.mouse.up(); await tunggu(1100);
    }
  },
};

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const akun = KLIP === 'jelajah' ? 'sesi-ux.json' : 'sesi-ux-b.json';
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
