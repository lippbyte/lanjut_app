// Tes antarmuka. Data sintetis hanya ada selama tes. Jangan mencetak argumen URL.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { muatModulApp } = require('./muat-ts-app');

const baca = (nama) => fs.readFileSync(path.resolve(__dirname, '../..', nama), 'utf8');
const google = muatModulApp('lib/googleMasuk');

function buka(pathname, search, hash) {
  const location = { pathname, search, hash };
  const state = {};
  let jumlah = 0;
  let saatPergi;
  let saatHabis;
  let saatNavigasi;
  const window = {
    addEventListener: (nama, fn) => {
      if (nama === 'pagehide') saatPergi = fn;
      if (nama === 'popstate') saatNavigasi = fn;
    },
    removeEventListener: () => {},
  };
  const history = {
    state,
    replaceState(data, _, tujuan) {
      jumlah++;
      assert.ok(data === state && tujuan === pathname);
      location.search = location.hash = '';
    },
  };
  vm.runInNewContext(baca('public/callback-google.js'), {
    location, history, window, URLSearchParams,
    setTimeout: (fn) => { saatHabis = fn; }, clearTimeout: () => {},
  });
  return { window, jumlah, saatPergi, saatHabis, saatNavigasi, location };
}

test('03B · skrip eksternal membersihkan callback sebelum aset dan inisialisasi router', () => {
  const html = baca('public/index.html');
  const posisi = html.indexOf('<script src="/callback-google.js" referrerpolicy="no-referrer"></script>');
  assert.ok(posisi > 0 && posisi < html.indexOf('<link'));
  assert.match(html.slice(0, posisi), /name="referrer" content="strict-origin"/);
  assert.doesNotMatch(baca('public/callback-google.js'), /console\.|sessionStorage|localStorage|fetch\(/);
});

test('03B · fragmen mengungguli query, state tetap wajib dan hasil hanya dapat dibaca sekali', () => {
  const nonce = randomUUID();
  const id = randomUUID();
  const { window, jumlah } = buka('/masuk-google', '?code=' + randomUUID(),
    '#id_token=' + id + '&state=' + nonce + '&access_token=' + randomUUID());
  assert.equal(jumlah, 1);
  const ambil = window.ambilHasilGoogleSekali;
  const data = ambil();
  assert.deepEqual(Object.keys(data).sort(), ['error', 'id_token', 'state']);
  const hasil = google.hasilDariParam(data);
  assert.ok(hasil.idToken === id && google.hasilSah(hasil, nonce));
  assert.ok(!google.hasilSah(hasil, randomUUID()) && !google.hasilSah(hasil, null));
  assert.ok(!window.ambilHasilGoogleSekali && !ambil());
});

test('03B · query sah, penolakan penyedia, kode saja dan hasil tidak lengkap', () => {
  const nonce = randomUUID();
  const data = '?state=' + nonce + '&id_token=' + randomUUID();
  for (const [query, sah] of [[data, true], [data + '&error=access_denied', false],
    ['?code=' + randomUUID(), false], ['?state=' + nonce, false]]) {
    const { jumlah, window } = buka('/masuk-google/', query, '');
    assert.equal(jumlah, 1);
    assert.equal(google.hasilSah(google.hasilDariParam(window.ambilHasilGoogleSekali()), nonce), sah);
  }
});

test('03B · halaman ditinggalkan atau belum siap, data kedaluwarsa dan rute lain tidak tersentuh', () => {
  for (const aksi of ['saatPergi', 'saatHabis']) {
    const uji = buka('/masuk-google', '', '#id_token=' + randomUUID());
    const ambil = uji.window.ambilHasilGoogleSekali;
    uji[aksi]();
    assert.ok(!uji.window.ambilHasilGoogleSekali && !ambil());
  }
  assert.equal(buka('/masuk', '?asal=awal', '#konten-utama').jumlah, 0);
  assert.equal(buka('/masuk-google', '', '').jumlah, 0);
});

test('03B · wordmark splash tanpa kapsul: terang memakai varian transparan, gelap aset resmi (UX Refinement 02)', () => {
  // Menggantikan versi 03B yang menuntut kapsul navy (`!gelap && s.kapsul` + `warnaTerang.badgeLogo`). Kontras varian terang
  // diuji per piksel di ux-refinement-02.test.js; di sini hanya jalur pemilihan aset dan tidak adanya kapsul.
  const splash = baca('components/layout/PembukaKelinci.tsx');
  assert.doesNotMatch(splash, /s\.kapsul|badgeLogo/);
  assert.match(splash, /wordmarkUntukMode\(gelap \? 'gelap' : 'terang', true\)/);
  const aset = baca('components/v2/aset.ts');
  assert.match(aset, /assets\/logo\/lanjut-wordmark-trimmed\.png/);
  assert.match(aset, /assets\/logo\/lanjut-wordmark-trimmed-terang\.png/);
});

test('03B · fragmen lanjutan pada dokumen yang sama dibersihkan sebelum dibaca router', () => {
  const uji = buka('/masuk-google', '', '');
  const nonce = randomUUID();
  uji.location.hash = '#state=' + nonce + '&id_token=' + randomUUID();
  uji.saatNavigasi();
  assert.ok(!uji.location.hash && !uji.location.search);
  assert.ok(google.hasilSah(google.hasilDariParam(uji.window.ambilHasilGoogleSekali()), nonce));
  uji.saatNavigasi();
  assert.ok(!uji.window.ambilHasilGoogleSekali);
});

test('03B · pengantar memakai teks hidup dan mengarahkan fokus di kedua ujung', () => {
  const src = baca('components/screens/v2/PengantarV2.tsx');
  assert.match(src, /kartuKe\(indeks \+ 1, kartu\.length\).*kartu\[indeks\]\.judul/);
  assert.match(src, /role="status"[\s\S]*?\{pengumuman\}<\/Teks>/);
  assert.match(src, /indeks === 0 \? berikutRef : indeks === kartu\.length - 1 \? mulaiRef/);
  assert.match(src, /announceForAccessibility\(pengumuman\)/);
});
