// Helper browser nyata 05D: TANPA page.route (tidak ada mock/intercept). Hanya mencatat request /api/v1.
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:8081';
const CHROME = 'C:/Users/ADVAN AI GEN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const SHOT = path.join(__dirname, 'shot');
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

// Indikator Fast Refresh milik Expo (kotak hitam berikon petir, `.__expo_fast_refresh`, fixed kiri bawah) hanya ada di mode
// dev dan muncul setiap Metro mendorong pembaruan; ia bisa menimpa kiri bawah tangkapan (mis. tab "Arah Saya") dan klip video.
// Itu bukan bagian aplikasi, jadi harness menyembunyikannya lewat CSS yang disuntikkan ke setiap konteks. Tidak ada perubahan
// pada kode produk. Semua skrip memuat ui.js, jadi satu tambalan di sini berlaku untuk semuanya.
const SEMBUNYIKAN_INDIKATOR_DEV = () => {
  const pasang = () => { const st = document.createElement('style'); st.textContent = '.__expo_fast_refresh{display:none!important}'; (document.head || document.documentElement).appendChild(st); };
  if (document.documentElement) pasang(); else document.addEventListener('DOMContentLoaded', pasang);
};
if (!chromium.__tanpaIndikatorDev) {
  const asliLuncur = chromium.launch.bind(chromium);
  chromium.launch = async (...a) => {
    const browser = await asliLuncur(...a);
    const asliKonteks = browser.newContext.bind(browser);
    browser.newContext = async (...c) => { const ctx = await asliKonteks(...c); await ctx.addInitScript(SEMBUNYIKAN_INDIKATOR_DEV); return ctx; };
    return browser;
  };
  chromium.__tanpaIndikatorDev = true;
}

async function buka({ lebar = 390, tinggi = 844, mode = 'light' } = {}) {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: lebar, height: tinggi }, colorScheme: mode });
  const page = await ctx.newPage();
  const galatHalaman = [], api = [];
  page.on('pageerror', (e) => galatHalaman.push(String(e.message || e)));
  const rekaman = {};
  page.on('response', async (r) => {
    const u = new URL(r.url());
    if (!u.pathname.startsWith('/api/v1')) return;
    const rute = u.pathname.replace('/api/v1', '');
    api.push(`${r.request().method()} ${rute} ${r.status()}`);
    if (r.request().method() === 'GET' && r.status() === 200) { try { const j = await r.json(); if (j && j.ok) rekaman[rute] = j.data; } catch {} }
  });
  return { browser, ctx, page, galatHalaman, api, rekaman };
}
async function teks(page) { return page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); }
async function lapor(page, nama, ukuran = 350) {
  await page.screenshot({ path: path.join(SHOT, nama + '.png') });
  const t = await teks(page);
  console.log(`[${nama}] url=${page.url().replace(BASE, '')} :: ${t.slice(0, ukuran)}`);
  return t;
}
module.exports = { buka, teks, lapor, tunggu, BASE, SHOT };
/** Masuk lewat UI (pengantar -> Masuk). */
async function masuk(page, akun, { tetap = true } = {}) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await page.waitForFunction(() => document.body.innerText.length > 30, null, { timeout: 300000 });
  await tunggu(1500);
  const sudah = page.getByRole('button', { name: /sudah punya akun/i }).first();
  if (await sudah.count()) { await sudah.click(); await tunggu(1200); }
  await page.getByLabel(/nama pengguna/i).first().waitFor({ timeout: 60000 });
  await page.getByLabel(/nama pengguna/i).first().fill(akun.nama_pengguna);
  await page.getByLabel(/kata sandi/i).first().fill(akun.kata_sandi);
  if (!tetap) { const c = page.getByRole('checkbox', { name: /tetap masuk/i }).first(); if (await c.count() && await c.isChecked()) await c.click(); }
  await page.getByRole('button', { name: /^Masuk$/ }).first().click();
  await page.waitForURL((u) => !/\/masuk/.test(u.pathname), { timeout: 30000 });
  await tunggu(2500);
}
module.exports.masuk = masuk;
