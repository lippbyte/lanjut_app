#!/usr/bin/env node
/**
 * Peluncur Expo Web development yang aman (LANJUT_044).
 *
 * Tujuan keamanan:
 * 1. Memisahkan lingkungan Expo Web dev dari berkas `.env` (yang di mesin tertentu memuat
 *    variabel Docker/produksi) dengan menyetel `EXPO_NO_DOTENV=1` pada proses Expo.
 * 2. Hanya membaca variabel klien (`EXPO_PUBLIC_*`) dari `.env.development.local` (opsional)
 *    dan override sesi shell — tidak pernah membaca atau mencetak rahasia/kredensial.
 * 3. Memaksa `NODE_ENV=development` dan menghapus `EXPO_PUBLIC_API_URL_PROD` agar tidak
 *    mungkin jatuh kembali ke API produksi.
 * 4. Memvalidasi `EXPO_PUBLIC_API_URL` wajib lokal (`http://localhost:...` atau
 *    `http://127.0.0.1:...`) dan berakhiran `/api/v1`.
 * 5. Selalu menjalankan Metro dengan `--clear` agar cache `EXPO_PUBLIC_*` lama tidak terbawa.
 *
 * Penggunaan:
 *   npm run web              -> jalankan Expo Web dev (cache bersih, target API lokal)
 *   npm run web:dev          -> alias eksplisit dari perintah di atas
 *   npm run web:cek          -> hanya memeriksa env & koneksi backend lokal tanpa menyalakan Metro
 */

'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { spawn } = require('node:child_process');

const AKAR_APP = path.resolve(__dirname, '..');
const BERKAS_ENV_DEV = path.join(AKAR_APP, '.env.development.local');
const URL_API_LOKAL_BAWAAN = 'http://localhost:4000/api/v1';

const SAKLAR_KLIEN = [
  'EXPO_PUBLIC_ALUR_MASUK_V2',
  'EXPO_PUBLIC_NAVIGASI_V2',
  'EXPO_PUBLIC_MODE_GELAP',
  'EXPO_PUBLIC_PORTOFOLIO',
  'EXPO_PUBLIC_JALUR_TUJUAN',
  'EXPO_PUBLIC_DISCOVER',
  'EXPO_PUBLIC_KELOLA_DATA_AKUN',
  'EXPO_PUBLIC_ALAT_BELAJAR',
  'EXPO_PUBLIC_MIKROFON_NGOBROL',
  'EXPO_PUBLIC_GALERI_KOMPONEN',
];

const HOST_LOKAL = new Set(['localhost', '127.0.0.1']);

/**
 * Mengurai berkas env sederhana dan HANYA mengambil kunci klien `EXPO_PUBLIC_*`
 * (mengabaikan kunci server/DB/rahasia apa pun).
 */
function uraiBerkasEnvKlien(isi) {
  const hasil = {};
  for (const barisMentah of String(isi || '').split(/\r?\n/)) {
    const baris = barisMentah.trim();
    if (!baris || baris.startsWith('#')) continue;
    const i = baris.indexOf('=');
    if (i <= 0) continue;
    const kunci = baris.slice(0, i).trim();
    if (!kunci.startsWith('EXPO_PUBLIC_')) continue;
    let nilai = baris.slice(i + 1).trim();
    if (
      (nilai.startsWith('"') && nilai.endsWith('"') && nilai.length >= 2) ||
      (nilai.startsWith("'") && nilai.endsWith("'") && nilai.length >= 2)
    ) {
      nilai = nilai.slice(1, -1);
    }
    hasil[kunci] = nilai;
  }
  return hasil;
}

/**
 * Memastikan URL API benar-benar lokal (`http://localhost|127.0.0.1:...`) dan
 * berakhiran `/api/v1` (sesuai prefix rute Express di `server/src/app.js`).
 */
function validasiUrlApiLokal(urlMentah) {
  const nilai = String(urlMentah || '').trim();
  if (!nilai) {
    return {
      sah: false,
      alasan: 'EXPO_PUBLIC_API_URL kosong. Isi dengan http://localhost:4000/api/v1.',
    };
  }

  let parsed;
  try {
    parsed = new URL(nilai);
  } catch {
    return {
      sah: false,
      alasan: 'Format EXPO_PUBLIC_API_URL tidak valid. Gunakan format seperti http://localhost:4000/api/v1.',
    };
  }

  if (parsed.protocol !== 'http:') {
    return {
      sah: false,
      alasan:
        `EXPO_PUBLIC_API_URL memakai protokol "${parsed.protocol}" (bukan http:). ` +
        'Pengembangan Web lokal hanya mengizinkan http://localhost atau http://127.0.0.1 agar tidak menyentuh produksi.',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (!HOST_LOKAL.has(host)) {
    return {
      sah: false,
      alasan:
        `Host API "${host}" bukan host lokal (localhost / 127.0.0.1). ` +
        'Diblokir untuk mencegah browser development terhubung ke server non-lokal/produksi.',
    };
  }

  const jalurBersih = parsed.pathname.replace(/\/+$/, '');
  if (jalurBersih !== '/api/v1') {
    return {
      sah: false,
      alasan:
        `Path EXPO_PUBLIC_API_URL adalah "${parsed.pathname || '/'}", padahal Express memakai prefix "/api/v1". ` +
        `Gunakan "${parsed.origin}/api/v1".`,
    };
  }

  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    return {
      sah: false,
      alasan: 'EXPO_PUBLIC_API_URL tidak boleh memuat kredensial, query, atau fragmen.',
    };
  }

  return {
    sah: true,
    url: `${parsed.origin}/api/v1`,
    origin: parsed.origin,
  };
}

// `--jelajah` (npm run web:jelajah): uji internal Jelajah di mesin pengembang saja. Hanya berlaku untuk
// proses ini; berkas env, eas.json, dan bawaan aplikasi tidak berubah.
const SAKLAR_JELAJAH_INTERNAL = {
  EXPO_PUBLIC_NAVIGASI_V2: '1',
  EXPO_PUBLIC_ALUR_MASUK_V2: '1',
  EXPO_PUBLIC_MODE_GELAP: '1',
  EXPO_PUBLIC_JALUR_TUJUAN: '1',
  EXPO_PUBLIC_DISCOVER: '1',
};

/**
 * Menyusun environment anak yang terisolasi untuk proses Expo Web dev.
 * Prioritas: override sesi shell > `.env.development.local` > bawaan aman.
 * Berkas `.env` TIDAK pernah dimuat (`EXPO_NO_DOTENV=1`).
 */
function susunEnvWebDev({ envSesi = process.env, isiBerkasDev = null, jelajah = false } = {}) {
  const dariBerkas = isiBerkasDev !== null ? uraiBerkasEnvKlien(isiBerkasDev) : {};

  // Salin env proses kecuali kunci produksi / API override yang bisa menimbulkan fallback diam-diam.
  const envAnak = { ...envSesi };
  delete envAnak.EXPO_PUBLIC_API_URL_PROD;
  delete envAnak.EAS_BUILD;
  delete envAnak.EAS_BUILD_PROFILE;

  // Kunci paling penting: cegah Expo CLI memuat `LANJUT - App/.env` (yang mungkin berisi config produksi).
  envAnak.EXPO_NO_DOTENV = '1';
  envAnak.NODE_ENV = 'development';

  // Terapkan variabel klien dari `.env.development.local` hanya bila belum disetel eksplisit di sesi shell.
  for (const [kunci, nilai] of Object.entries(dariBerkas)) {
    if (kunci === 'EXPO_PUBLIC_API_URL_PROD') continue;
    if (envSesi[kunci] === undefined || envSesi[kunci] === '') {
      envAnak[kunci] = nilai;
    }
  }

  if (jelajah) Object.assign(envAnak, SAKLAR_JELAJAH_INTERNAL);

  // Pastikan saklar Alat belajar bawaan tetap mati (0) bila tidak ditentukan eksplisit.
  if (envAnak.EXPO_PUBLIC_ALAT_BELAJAR === undefined || envAnak.EXPO_PUBLIC_ALAT_BELAJAR === '') {
    envAnak.EXPO_PUBLIC_ALAT_BELAJAR = '0';
  }

  const kandidatUrl =
    (envSesi.EXPO_PUBLIC_API_URL && envSesi.EXPO_PUBLIC_API_URL.trim()) ||
    (dariBerkas.EXPO_PUBLIC_API_URL && dariBerkas.EXPO_PUBLIC_API_URL.trim()) ||
    URL_API_LOKAL_BAWAAN;

  const cekUrl = validasiUrlApiLokal(kandidatUrl);
  if (!cekUrl.sah) {
    return { sah: false, alasan: cekUrl.alasan };
  }

  envAnak.EXPO_PUBLIC_API_URL = cekUrl.url;
  envAnak.EXPO_PUBLIC_API_URL_DEV_WEB = cekUrl.url;

  return {
    sah: true,
    env: envAnak,
    urlApi: cekUrl.url,
    originApi: cekUrl.origin,
    sumberUrl:
      envSesi.EXPO_PUBLIC_API_URL && envSesi.EXPO_PUBLIC_API_URL.trim()
        ? 'sesi shell'
        : dariBerkas.EXPO_PUBLIC_API_URL && dariBerkas.EXPO_PUBLIC_API_URL.trim()
          ? '.env.development.local'
          : 'bawaan aman',
  };
}

/** Ping HTTP GET ringan ke server lokal tanpa mengubah data (timeout 1,5 detik). */
function pingLokal(urlLengkap, timeoutMs = 1500) {
  return new Promise((selesai) => {
    const req = http.get(urlLengkap, { timeout: timeoutMs }, (res) => {
      res.resume();
      selesai({ terhubung: true, status: res.statusCode ?? 0 });
    });
    req.on('timeout', () => {
      req.destroy();
      selesai({ terhubung: false, kode: 'TIMEOUT' });
    });
    req.on('error', (err) => {
      selesai({ terhubung: false, kode: err.code || 'GALAT' });
    });
  });
}

async function periksaBackendLokal(originApi) {
  const sehat = await pingLokal(`${originApi}/api/v1/sehat`);
  if (!sehat.terhubung) {
    return {
      status: 'mati',
      pesan: `Backend lokal belum berjalan di ${originApi} (${sehat.kode}). Jalankan "cd server && npm start" bila ingin terhubung ke API dev.`,
    };
  }
  const db = await pingLokal(`${originApi}/health`);
  if (db.terhubung && db.status === 200) {
    return {
      status: 'siap',
      pesan: `Backend lokal aktif di ${originApi} dan basis data dev terhubung (GET /health -> 200).`,
    };
  }
  return {
    status: 'tanpa_db',
    pesan: `Backend lokal aktif di ${originApi} (/api/v1/sehat -> ${sehat.status}), tetapi basis data dev belum siap (/health -> ${db.status || db.kode}).`,
  };
}

async function utama() {
  const args = process.argv.slice(2);
  const hanyaCek = args.includes('--cek') || args.includes('--dry-run');
  const jelajah = args.includes('--jelajah');
  const argsExpo = args.filter((a) => a !== '--cek' && a !== '--dry-run' && a !== '--jelajah');

  const adaBerkasDev = fs.existsSync(BERKAS_ENV_DEV);
  const isiBerkasDev = adaBerkasDev ? fs.readFileSync(BERKAS_ENV_DEV, 'utf8') : '';
  const hasil = susunEnvWebDev({ envSesi: process.env, isiBerkasDev, jelajah });

  if (!hasil.sah) {
    console.error(`[web-dev] DIHENTIKAN: ${hasil.alasan}`);
    console.error('[web-dev] Periksa variabel sesi atau .env.development.local sebelum menjalankan Expo Web.');
    process.exit(1);
  }

  const saklarAktif = SAKLAR_KLIEN.filter((k) => hasil.env[k] === '1');
  const statusApi = await periksaBackendLokal(hasil.originApi);

  console.log('[web-dev] Mode          : development (NODE_ENV=development)');
  console.log(`[web-dev] Isolasi .env  : aktif (EXPO_NO_DOTENV=1; .env tidak dimuat)`);
  console.log(`[web-dev] Berkas dev    : ${adaBerkasDev ? '.env.development.local (ditemukan)' : 'tidak ada (memakai bawaan aman)'}`);
  console.log(`[web-dev] Target API    : ${hasil.urlApi} (sumber: ${hasil.sumberUrl})`);
  console.log(`[web-dev] Status API    : ${statusApi.pesan}`);
  console.log(`[web-dev] Saklar aktif  : ${saklarAktif.length ? saklarAktif.join(', ') : '(semua mati bawaan / mode v1)'}`);
  if (jelajah) console.log('[web-dev] Uji internal  : Jelajah menyala. Server juga perlu DISCOVER_AKTIF=1 dan JALUR_TUJUAN_AKTIF=1.');

  if (hanyaCek) {
    process.exit(0);
  }

  // Selalu bersihkan cache Metro kecuali pemanggil sudah menyertakan --clear / -c.
  const argStart = ['start', '--web'];
  if (!argsExpo.includes('--clear') && !argsExpo.includes('-c')) {
    argStart.push('--clear');
  }
  argStart.push(...argsExpo);

  let jalurExpoCli;
  try {
    jalurExpoCli = require.resolve('expo/bin/cli', { paths: [AKAR_APP] });
  } catch {
    console.error('[web-dev] DIHENTIKAN: expo/bin/cli tidak ditemukan. Pastikan dependensi sudah terpasang.');
    process.exit(1);
  }

  console.log(`[web-dev] Menjalankan   : expo ${argStart.join(' ')}`);

  const anak = spawn(process.execPath, [jalurExpoCli, ...argStart], {
    cwd: AKAR_APP,
    env: hasil.env,
    stdio: 'inherit',
  });

  const teruskanSinyal = (sinyal) => {
    if (!anak.killed) {
      anak.kill(sinyal);
    }
  };
  process.on('SIGINT', () => teruskanSinyal('SIGINT'));
  process.on('SIGTERM', () => teruskanSinyal('SIGTERM'));

  anak.on('exit', (kode, sinyal) => {
    if (sinyal) process.exit(1);
    process.exit(kode ?? 0);
  });
}

module.exports = {
  URL_API_LOKAL_BAWAAN,
  uraiBerkasEnvKlien,
  validasiUrlApiLokal,
  susunEnvWebDev,
  periksaBackendLokal,
};

if (require.main === module) {
  void utama();
}
