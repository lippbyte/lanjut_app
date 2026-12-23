// Task 05C.1: rute terdampak dengan data valid (390 px). Pemakaian: node skenario-rute-05c1.js (NODE_PATH ke playwright-core).
const { buka, stateBaru, BASE } = require('./harness');
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const CL = { kategori: [{ id: 'kat-dokumen', nama: 'Dokumen Pendaftaran', urutan: 1, butir: [{ id: 'dok-ijazah', judul: 'Ijazah', urutan: 1, berlaku_untuk_kelas: ['12'], berlaku_untuk_jalur_seleksi: ['SNBP'], sumber: 'uji', pemilik: 'uji', status_verifikasi: 'terverifikasi', asal: 'uji', url_sumber: null, diperiksa_pada: null }] }], total_butir: 1 };
(async () => {
  const out = [];
  for (const rute of ['/akun', '/cek-posisi', '/daftar-periksa', '/linimasa']) {
    const state = stateBaru();
    state.override['GET /konten/checklist'] = () => ({ status: 200, body: CL });
    state.override['GET /kemajuan'] = () => ({ status: 200, body: [{ butir_id: 'dok-ijazah', selesai_pada: '2026-12-01T00:00:00.000Z' }] });
    const { browser, page, galatHalaman } = await buka({ lebar: 390, tinggi: 844, state });
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['lanjut.profil.lokal.v1:u1', JSON.stringify({ kelas: '12', jalur: 'SNBP' })]);
    await page.goto(`${BASE}${rute}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await tunggu(6000);
    const m = await page.evaluate(() => { const d = document.documentElement; const t = document.body.innerText.replace(/\s+/g, ' '); return { sw: d.scrollWidth, vw: d.clientWidth, h1: document.querySelectorAll('h1').length, cobaLagi: [...document.querySelectorAll('button,[role="button"]')].filter((b) => /coba lagi/i.test(b.getAttribute('aria-label') || b.textContent || '')).length, galat: /belum bisa dimuat|belum bisa dibaca/i.test(t) }; });
    out.push(`${rute}: scrollW=${m.sw}/${m.vw} h1=${m.h1} cobaLagi=${m.cobaLagi} galatTampil=${m.galat} pageerror=${galatHalaman.length}`);
    await browser.close();
  }
  console.log(out.join('\n'));
})().catch((e) => { console.error('GAGAL', e); process.exit(1); });
