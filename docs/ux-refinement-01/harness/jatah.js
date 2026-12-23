// Menunggu sampai sisa jatah batas laju API (300/15 mnt/IP) cukup. Pemakaian: node jatah.js <butuh>
const butuh = +(process.argv[2] || 60);
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  for (let i = 0; i < 40; i++) {
    const r = await fetch('http://127.0.0.1:4000/api/v1/jalur-minat').catch(() => null);
    if (!r) { console.log('API tidak terjangkau'); process.exit(2); }
    const sisa = +(r.headers.get('ratelimit-remaining') ?? 300), reset = +(r.headers.get('ratelimit-reset') ?? 0);
    if (sisa >= butuh) { console.log(`jatah cukup: sisa ${sisa} >= ${butuh}`); return; }
    console.log(`sisa ${sisa} < ${butuh}; tidur ${reset + 4} dtk`); await tidur((reset + 4) * 1000);
  }
})();
