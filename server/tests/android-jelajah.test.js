// Peluncur uji Jelajah di Expo Go: alamat API selalu lokal, saklar lengkap, profil rilis tidak tersentuh.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const A = require('../../scripts/android-jelajah');

const v4 = (address, internal = false) => [{ family: 'IPv4', address, internal }];

test('Memilih IP Wi-Fi, melewati VPN dan adaptor virtual', () => {
  assert.equal(
    A.pilihIpLan({
      'Radmin VPN': v4('26.1.2.3'),
      'vEthernet (WSL)': v4('172.31.192.1'),
      'VMware Network Adapter VMnet8': v4('192.168.80.1'),
      Ethernet: v4('192.168.1.10'),
      'Wi-Fi': v4('10.20.30.40'),
    }),
    '10.20.30.40'
  );
  assert.equal(A.pilihIpLan({ Ethernet: v4('192.168.1.10') }), '192.168.1.10');
  assert.equal(A.pilihIpLan({ 'Wi-Fi': v4('8.8.8.8'), Loopback: v4('127.0.0.1', true) }), null);
});

test('Environment Metro mengabaikan URL produksi dari sesi shell dan mematikan .env', () => {
  const { sah, env, urlApi } = A.susunEnvApp({
    envSesi: {
      EXPO_PUBLIC_API_URL: 'https://api.contoh-produksi.id/api/v1',
      EXPO_PUBLIC_API_URL_PROD: 'https://api.contoh-produksi.id/api/v1',
      EXPO_PUBLIC_PORTOFOLIO: '1',
      EAS_BUILD_PROFILE: 'production',
    },
    antarmuka: { 'Wi-Fi': v4('192.168.1.10') },
  });
  assert.equal(sah, true);
  assert.equal(urlApi, 'http://192.168.1.10:4000/api/v1');
  assert.equal(env.EXPO_PUBLIC_API_URL, urlApi);
  assert.equal(env.EXPO_NO_DOTENV, '1');
  assert.equal(env.EXPO_PUBLIC_API_URL_PROD, undefined);
  assert.equal(env.EAS_BUILD_PROFILE, undefined);
  assert.equal(env.EXPO_PUBLIC_PORTOFOLIO, '0');
  for (const k of ['NAVIGASI_V2', 'ALUR_MASUK_V2', 'MODE_GELAP', 'JALUR_TUJUAN', 'DISCOVER']) assert.equal(env[`EXPO_PUBLIC_${k}`], '1', k);
});

test('IP paksa hanya boleh lokal', () => {
  const dengan = (ip) => A.susunEnvApp({ envSesi: { REACT_NATIVE_PACKAGER_HOSTNAME: ip }, antarmuka: {} });
  assert.equal(dengan('127.0.0.1').urlApi, 'http://127.0.0.1:4000/api/v1');
  assert.equal(dengan('8.8.8.8').sah, false);
  assert.equal(dengan('api.contoh-produksi.id').sah, false);
  assert.equal(dengan('').sah, false);
});

test('Pemeriksaan server menyebut apa yang kurang', async () => {
  const jawab = (peta) => async (url) => peta[new URL(url).pathname];
  const siap = { '/health': 200, '/api/v1/tujuan': 401, '/api/v1/discover/kartu': 401 };
  assert.equal(await A.masalahServer('127.0.0.1', jawab(siap)), null);
  assert.match(await A.masalahServer('127.0.0.1', jawab({ '/health': 'ECONNREFUSED' })), /tidak menjawab/);
  assert.match(await A.masalahServer('127.0.0.1', jawab({ '/health': 503 })), /basis data/);
  assert.match(await A.masalahServer('127.0.0.1', jawab({ ...siap, '/api/v1/discover/kartu': 404 })), /tanpa saklar/);
});

test('eas.json tidak menyalakan saklar uji ini', () => {
  const eas = fs.readFileSync(path.resolve(__dirname, '..', '..', 'eas.json'), 'utf8');
  for (const [kunci, nilai] of Object.entries(A.SAKLAR_APP)) {
    if (nilai === '1') assert.ok(!eas.includes(kunci), kunci);
  }
});
