#!/usr/bin/env node
/**
 * Uji internal Jelajah di HP Android lewat Expo Go. Berdiri sendiri: tidak memakai peluncur web,
 * tidak membaca berkas .env aplikasi, dan tidak menyentuh eas.json atau profil rilis.
 *
 *   npm run android:jelajah:server    API development, terbuka di Wi-Fi yang sama
 *   npm run android:jelajah           Metro untuk Expo Go
 *   npm run android:jelajah -- --cek  hanya memeriksa alamat dan server, tanpa menyalakan Metro
 *
 * Alamat API dibuat dari IP komputer. Bila salah pilih, atau memakai kabel USB (adb reverse),
 * isi REACT_NATIVE_PACKAGER_HOSTNAME dengan IP yang benar atau 127.0.0.1.
 * Panduan: docs/jelajah-02/ANDROID-EXPO-GO.md
 */

'use strict';

const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const AKAR_APP = path.resolve(__dirname, '..');
const PORT_API = 4000;

const SAKLAR_APP = {
  EXPO_PUBLIC_NAVIGASI_V2: '1',
  EXPO_PUBLIC_ALUR_MASUK_V2: '1',
  EXPO_PUBLIC_MODE_GELAP: '1',
  EXPO_PUBLIC_JALUR_TUJUAN: '1',
  EXPO_PUBLIC_DISCOVER: '1',
  EXPO_PUBLIC_PORTOFOLIO: '0',
  EXPO_PUBLIC_KELOLA_DATA_AKUN: '0',
  EXPO_PUBLIC_ALAT_BELAJAR: '0',
  EXPO_PUBLIC_MIKROFON_NGOBROL: '0',
  EXPO_PUBLIC_GALERI_KOMPONEN: '0',
};

// Server menolak DEV_DENGAN_JARINGAN_LOKAL di produksi atau di luar basis data lanjut_dev lokal.
const SAKLAR_SERVER = {
  JALUR_TUJUAN_AKTIF: '1',
  DISCOVER_AKTIF: '1',
  DEV_DENGAN_JARINGAN_LOKAL: '1',
};

const IP_PRIVAT = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)\d{1,3}(\.\d{1,3}){1,2}$/;
const BUKAN_WIFI = /vethernet|wsl|hyper-v|virtualbox|vmware|vpn|tailscale|zerotier|docker|loopback|bluetooth/i;

/** IP jaringan lokal yang bisa dijangkau HP; Wi-Fi didahulukan. null bila tidak ada. */
function pilihIpLan(antarmuka) {
  const calon = Object.entries(antarmuka)
    .filter(([nama]) => !BUKAN_WIFI.test(nama))
    .flatMap(([nama, daftar]) =>
      (daftar || []).filter((a) => a.family === 'IPv4' && !a.internal && IP_PRIVAT.test(a.address)).map((a) => ({ nama, ip: a.address }))
    );
  const wifi = calon.find((c) => /wi-?fi|wlan|wireless/i.test(c.nama));
  return (wifi || calon[0])?.ip ?? null;
}

/** Environment Metro. Alamat API selalu lokal; nilai API dari sesi shell atau .env diabaikan. */
function susunEnvApp({ envSesi = process.env, antarmuka = os.networkInterfaces() } = {}) {
  const paksa = (envSesi.REACT_NATIVE_PACKAGER_HOSTNAME || '').trim();
  const ip = paksa || pilihIpLan(antarmuka);
  if (!ip) {
    return { sah: false, alasan: 'IP Wi-Fi tidak ditemukan. Sambungkan komputer ke Wi-Fi, atau isi REACT_NATIVE_PACKAGER_HOSTNAME.' };
  }
  if (ip !== '127.0.0.1' && !IP_PRIVAT.test(ip)) {
    return { sah: false, alasan: `"${ip}" bukan alamat jaringan lokal. Uji ini tidak boleh mengarah ke server lain.` };
  }
  const urlApi = `http://${ip}:${PORT_API}/api/v1`;
  const env = { ...envSesi };
  for (const kunci of ['EXPO_PUBLIC_API_URL_PROD', 'EXPO_PUBLIC_API_URL_DEV_WEB', 'EXPO_PUBLIC_GOOGLE_CLIENT_ID', 'EAS_BUILD', 'EAS_BUILD_PROFILE']) {
    delete env[kunci];
  }
  Object.assign(env, SAKLAR_APP, {
    EXPO_NO_DOTENV: '1',
    NODE_ENV: 'development',
    REACT_NATIVE_PACKAGER_HOSTNAME: ip,
    EXPO_PUBLIC_API_URL: urlApi,
    EXPO_PUBLIC_API_URL_DEV_ANDROID: urlApi,
  });
  return { sah: true, env, ip, urlApi };
}

function ambil(url) {
  return new Promise((selesai) => {
    const req = http.get(url, { timeout: 3000 }, (res) => {
      res.resume();
      selesai(res.statusCode);
    });
    req.on('timeout', () => req.destroy(new Error('TIMEOUT')));
    req.on('error', (err) => selesai(err.code || err.message));
  });
}

/** null bila API siap dipakai HP; selain itu, kalimat yang menyebut apa yang kurang. */
async function masalahServer(ip, minta = ambil) {
  const asal = `http://${ip}:${PORT_API}`;
  const sehat = await minta(`${asal}/health`);
  if (sehat === 503) return 'Server menyala tetapi basis data dev tidak terjangkau. Nyalakan Docker dan basis datanya.';
  if (sehat !== 200) {
    return `Server tidak menjawab di ${asal} (${sehat}). Jalankan "npm run android:jelajah:server" di jendela lain.`;
  }
  // Rute yang saklarnya mati menjawab 404; yang menyala menjawab 401 karena belum masuk.
  for (const rute of ['/api/v1/tujuan', '/api/v1/discover/kartu']) {
    if ((await minta(asal + rute)) === 404) {
      return `Server menyala tanpa saklar Jelajah (${rute} 404). Matikan, lalu jalankan "npm run android:jelajah:server".`;
    }
  }
  return null;
}

function jalankan(argumen, opsi) {
  const anak = spawn(process.execPath, argumen, { stdio: 'inherit', ...opsi });
  for (const sinyal of ['SIGINT', 'SIGTERM']) process.on(sinyal, () => anak.kill(sinyal));
  anak.on('exit', (kode) => process.exit(kode ?? 1));
}

async function utama() {
  const args = process.argv.slice(2);

  if (args[0] === 'server') {
    console.log(`[android] Saklar server: ${Object.keys(SAKLAR_SERVER).join(', ')}`);
    jalankan(['src/index.js'], { cwd: path.join(AKAR_APP, 'server'), env: { ...process.env, ...SAKLAR_SERVER } });
    return;
  }

  const hasil = susunEnvApp();
  if (!hasil.sah) {
    console.error(`[android] DIHENTIKAN: ${hasil.alasan}`);
    process.exit(1);
  }
  console.log(`[android] Alamat API   : ${hasil.urlApi}`);
  console.log(`[android] Saklar aktif : ${Object.keys(SAKLAR_APP).filter((k) => SAKLAR_APP[k] === '1').join(', ')}`);

  const masalah = await masalahServer(hasil.ip);
  if (masalah) {
    console.error(`[android] DIHENTIKAN: ${masalah}`);
    process.exit(1);
  }
  console.log('[android] Server siap.');
  if (hasil.ip !== '127.0.0.1') {
    console.log(`[android] Sebelum memindai QR, buka di peramban HP: http://${hasil.ip}:${PORT_API}/health (harus {"ok":true})`);
  }
  if (args.includes('--cek')) return;

  jalankan([require.resolve('expo/bin/cli', { paths: [AKAR_APP] }), 'start', '--go', '--lan', '--clear', ...args], {
    cwd: AKAR_APP,
    env: hasil.env,
  });
}

module.exports = { SAKLAR_APP, SAKLAR_SERVER, pilihIpLan, susunEnvApp, masalahServer };

if (require.main === module) {
  void utama();
}
