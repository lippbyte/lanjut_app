#!/usr/bin/env node
// tools/audit-siap-tester.js (LANJUT_038 — Audit Siap-Tester, HANYA BACA).
// Mengukur secara dapat diulang tanpa mengubah berkas aplikasi, server, atau basis data:
//   1. Kontras token v2 diperluas (terang & gelap) termasuk pasangan nyata di layar v2 & modal kebijakan
//   2. Penggunaan animasi & kepatuhan "Kurangi gerakan" (useKurangiGerak / gerakBoleh)
//   3. Hitungan kata tetap per keadaan layar v2, kata terlarang, warna ungu EDILAKSO, dan istilah v1 bocor (AST)
//   4. Kesiapan konten di basis data pengembangan (jalur_minat, kartu_discover, tahapan_linimasa, event_sekolah)
//   5. Status gerbang rilis & seluruh berkas docs/draf-teks-*.md
//
// Cara jalankan (dari LANJUT_App/server):
//   node tools/audit-siap-tester.js
//   node tools/audit-siap-tester.js --tanpa-db    (bila hanya ingin audit statis tanpa koneksi MySQL)

const fs = require('fs');
const path = require('path');
const { muatModulApp } = require('../tests/muat-ts-app');
const gerbang = require('./periksa-gerbang-rilis');
const kontrasToken = require('./kontras-token');

const AKAR_APP = path.join(__dirname, '..', '..');
const ts = require(require.resolve('typescript', { paths: [AKAR_APP] }));
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');

const tema = muatModulApp('theme/v2/index');
const { warnaTerang, warnaGelap, PASANGAN, AMBANG, rasioTertulis, lolos } = tema;
const jejakWaktu = muatModulApp('lib/jejakWaktuV2');

function daftarBerkas(dirRel, ekst = /\.tsx?$/) {
  const hasil = [];
  const jalan = (rel) => {
    const penuh = path.join(AKAR_APP, rel);
    if (!fs.existsSync(penuh)) return;
    for (const e of fs.readdirSync(penuh, { withFileTypes: true })) {
      const anak = `${rel}/${e.name}`;
      if (e.isDirectory()) jalan(anak);
      else if (ekst.test(e.name)) hasil.push(anak);
    }
  };
  jalan(dirRel);
  return hasil.sort();
}

function kumpulkanLiteralTeks(rel) {
  const isi = baca(rel);
  const sf = ts.createSourceFile(rel, isi, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
  const hasil = [];
  const jalan = (n) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const p = n.parent;
      // Abaikan path import / require / tipe key style
      if (!ts.isImportDeclaration(p) && !ts.isExportDeclaration(p)) {
        const { line } = sf.getLineAndCharacterOfPosition(n.getStart(sf));
        hasil.push({ berkas: rel, baris: line + 1, teks: n.text });
      }
    } else if (ts.isJsxText(n)) {
      const t = n.text.trim();
      if (t) {
        const { line } = sf.getLineAndCharacterOfPosition(n.getStart(sf));
        hasil.push({ berkas: rel, baris: line + 1, teks: t });
      }
    }
    ts.forEachChild(n, jalan);
  };
  jalan(sf);
  return hasil;
}

// 1. KONTRAS DIPERLUAS (semua pasangan PASANGAN + pasangan nyata tambahan di layar v2)
function auditKontras() {
  const pasanganTambahan = [
    { depan: 'teksSekunder', latar: 'brand', jenis: 'teks', dipakai: 'pemeriksaan larangan muted di atas bagianBiru (terang gagal, maka Kartu brand wajib pakai teks)' },
    { depan: 'aksen', latar: 'permukaanLembut', jenis: 'teks', dipakai: 'pilihan aktif Tampilan, tombol ditekan, chip aktif' },
    { depan: 'garisKontrol', latar: 'permukaanLembut', jenis: 'kontrol', dipakai: 'tepi kontrol di atas permukaanLembut' },
    { depan: 'galat', latar: 'halaman', jenis: 'kontrol', dipakai: 'tepi kartu/tombol galat di atas halaman' },
    { depan: 'aksen', latar: 'halaman', jenis: 'kontrol', dipakai: 'garis fokus & tombol sekunder di atas halaman' },
    { depan: 'aksen', latar: 'permukaan', jenis: 'kontrol', dipakai: 'garis tombol sekunder & radio aktif di atas kartu' },
    { depan: 'teks', latar: 'latarMaskot', jenis: 'teks', dipakai: 'kontras tinta gelap di lingkaran maskot #B4E1EB' },
  ];

  const gagalKomponen = [];
  for (const [namaMode, setWarna] of [['terang', warnaTerang], ['gelap', warnaGelap]]) {
    for (const p of PASANGAN) {
      const a = setWarna[p.depan];
      const b = setWarna[p.latar];
      const r = rasioTertulis(a, b);
      if (!lolos(a, b, p.jenis)) gagalKomponen.push({ mode: namaMode, ...p, hexDepan: a, hexLatar: b, rasio: r });
    }
  }

  const hasilTambahan = [];
  for (const p of pasanganTambahan) {
    const rt = rasioTertulis(warnaTerang[p.depan], warnaTerang[p.latar]);
    const rg = rasioTertulis(warnaGelap[p.depan], warnaGelap[p.latar]);
    hasilTambahan.push({
      pasangan: `${p.depan} / ${p.latar}`,
      jenis: p.jenis,
      ambang: AMBANG[p.jenis],
      terang: { hex: `${warnaTerang[p.depan]} / ${warnaTerang[p.latar]}`, rasio: rt, lolos: lolos(warnaTerang[p.depan], warnaTerang[p.latar], p.jenis) },
      gelap: { hex: `${warnaGelap[p.depan]} / ${warnaGelap[p.latar]}`, rasio: rg, lolos: lolos(warnaGelap[p.depan], warnaGelap[p.latar], p.jenis) },
      dipakai: p.dipakai,
    });
  }

  // Pemeriksaan nyata perbaikan LANJUT_039 pada modal kebijakan, /kebijakan-privasi, dan 18 rute v1 di shell gelap
  const navV2 = muatModulApp('lib/navigasiV2');
  const daftarSrc = baca('components/screens/v2/DaftarV2.tsx');
  const shellSrc = baca('components/screens/v2/AppShellV2.tsx');
  const pengantarSrc = baca('components/screens/v2/PengantarV2.tsx');
  const tabBarSrc = baca('components/screens/v2/TabBarV2.tsx');
  const kebRuteSrc = baca('app/kebijakan-privasi.tsx');
  const terimaRuteSrc = baca('app/(app)/terima-kebijakan.tsx');

  // Di pilot, modal memakai isi v2 langsung untuk kedua tema.
  const modalPakaiV2Gelap = /function ModalKebijakanV2\b[\s\S]*?\n\s*<IsiKebijakanV2\s*\/>/.test(daftarSrc)
    && !/<IsiKebijakan\s*\/>/.test(daftarSrc);
  const latarModalGelap = warnaGelap.halaman;
  const tintaModalGelap = modalPakaiV2Gelap
    ? [
        { nama: 'warnaGelap.teks di halaman', depan: warnaGelap.teks, latar: latarModalGelap },
        { nama: 'warnaGelap.teks di permukaan', depan: warnaGelap.teks, latar: warnaGelap.permukaan },
        { nama: 'warnaGelap.teksSekunder di halaman', depan: warnaGelap.teksSekunder, latar: latarModalGelap },
      ]
    : [
        { nama: 'color.textBody (#1A1A1A) di halaman gelap', depan: '#1A1A1A', latar: latarModalGelap },
        { nama: 'color.ink700 (#3D4450) di halaman gelap', depan: '#3D4450', latar: latarModalGelap },
        { nama: 'color.textMuted (#6B7480) di halaman gelap', depan: '#6B7480', latar: latarModalGelap },
      ];
  const modalKebijakanGelap = tintaModalGelap.map((t) => ({
    komponen: modalPakaiV2Gelap
      ? 'DaftarV2 -> ModalKebijakanV2 -> IsiKebijakanV2 (gelap)'
      : 'DaftarV2 -> ModalKebijakanV2 -> IsiKebijakan (v1)',
    pasangan: `${t.nama} (${t.depan} / ${t.latar})`,
    rasio: rasioTertulis(t.depan, t.latar),
    lolos: lolos(t.depan, t.latar, 'teks'),
  }));

  const saklarPenuh = { discover: true, jalurTujuan: true, portofolio: true, kelolaDataAkun: true };
  const shellBungkusV1 =
    /butuhWadahTerangV1\(pathname,\s*SAKLAR\)/.test(shellSrc) &&
    /ruteV1Terang\s*\?\s*warnaTerang\.halaman\s*:\s*warna\.halaman/.test(shellSrc);
  const ruteV1Diukur = (navV2.RUTE_V1_DI_SHELL_V2 ?? []).map((rute) => {
    if (rute === '/terima-kebijakan' && /TerimaKebijakanV2/.test(terimaRuteSrc)) {
      const rasio = rasioTertulis(warnaGelap.teks, warnaGelap.permukaan);
      return { rute, modeGelap: 'token-v2', latarGelap: warnaGelap.permukaan, rasioMinTeks: rasio, lolos: lolos(warnaGelap.teks, warnaGelap.permukaan, 'teks') };
    }
    const dibungkusTerang = shellBungkusV1 && navV2.butuhWadahTerangV1(rute, saklarPenuh);
    const latar = dibungkusTerang ? warnaTerang.halaman : warnaGelap.halaman;
    const rasioTerendah = Math.min(
      rasioTertulis('#1A1A1A', latar),
      rasioTertulis('#3D4450', latar),
      rasioTertulis('#6B7480', latar),
      rasioTertulis('#456A8C', latar)
    );
    return {
      rute,
      modeGelap: dibungkusTerang ? 'wadah-terang-v1' : 'gelap-tanpa-wadah',
      latarGelap: latar,
      rasioMinTeks: rasioTerendah,
      lolos: rasioTerendah >= AMBANG.teks,
    };
  });

  const ringkas = kontrasToken.tabelRingkasDuaMode();
  return {
    ringkas031bGagal: ringkas.gagal,
    pasanganKomponenTotal: PASANGAN.length,
    pasanganKomponenGagal: gagalKomponen,
    pasanganTambahan: hasilTambahan,
    kebocoranV1DiModalGelap: modalKebijakanGelap,
    ruteV1DalamShellGelap: {
      total: ruteV1Diukur.length,
      gagal: ruteV1Diukur.filter((r) => !r.lolos).length,
      rincian: ruteV1Diukur,
    },
    kebijakanPrivasiDuaMode: /KebijakanPrivasiV2/.test(kebRuteSrc),
    maskotPengantarPakaiLatarMaskot: /backgroundColor:\s*warna\.latarMaskot/.test(pengantarSrc),
    tabBarDuaBaris: /baris=\{2\}/.test(tabBarSrc) && !/baris=\{1\}/.test(tabBarSrc),
  };
}

// 2. GERAK / REDUCE MOTION
function auditGerak() {
  const berkasV2 = [...daftarBerkas('components/v2'), ...daftarBerkas('components/screens/v2')];
  const temuan = [];
  for (const rel of berkasV2) {
    const isi = baca(rel);
    const pakaiAnimasi = /\b(Animated\.|LayoutAnimation|animationType|animated\s*:)/.test(isi);
    const pakaiInterval = /\bsetInterval\s*\(/.test(isi);
    if (!pakaiAnimasi && !pakaiInterval) continue;
    const hormatiKurangiGerak = /useKurangiGerak|gerakBoleh|kurangiGerak/.test(isi);
    temuan.push({ berkas: rel, pakaiAnimasi, pakaiInterval, hormatiKurangiGerak });
  }
  return temuan;
}

// 3. BAHASA, BATAS KATA, KATA TERLARANG, DAN ISTILAH V1 BOCOR
function auditBahasaDanTeks() {
  const hitungKata = (teks) => teks.trim().split(/\s+/).filter(Boolean).length;
  const arahSaya = muatModulApp('lib/arahSaya');
  const langkahSaya = muatModulApp('lib/langkahSayaV2');
  const jalurSaya = muatModulApp('lib/jalurSayaV2');
  const jelajah = muatModulApp('lib/jelajahV2');
  const rekamJejak = muatModulApp('lib/rekamJejakV2');
  const akunPrivasi = muatModulApp('lib/akunPrivasiV2');
  const alurMasuk = muatModulApp('lib/alurMasukV2');

  const laporanKata = [];
  const catat = (layar, keadaan, daftar, batas = 40) => {
    const jml = hitungKata(Array.isArray(daftar) ? daftar.join(' ') : String(daftar));
    laporanKata.push({ layar, keadaan, kata: jml, batas, lolos: jml <= batas });
  };

  for (const [k, v] of Object.entries(jejakWaktu.teksTetapJejakWaktu ?? {})) catat('Jejak Waktu', k, v, 40);
  for (const [k, v] of Object.entries(langkahSaya.teksTetapLangkahSaya ?? {})) catat('Langkah Saya', k, v, 40);
  for (const [k, v] of Object.entries(jalurSaya.teksTetapJalurSaya ?? {})) catat('Jalur Saya', k, v, 40);
  for (const [k, v] of Object.entries(jelajah.teksTetapJelajahV2 ?? {})) catat('Jelajah & Profil', k, v, 40);
  for (const [k, v] of Object.entries(rekamJejak.teksTetapRekamJejakV2 ?? {})) catat('Rekam Jejak', k, v, 40);
  for (const [k, v] of Object.entries(akunPrivasi.teksTetapAkunPrivasiV2 ?? {})) catat('Akun & Privasi', k, v, 40);
  if (typeof alurMasuk.teksPerLayar === 'function') {
    for (const [k, v] of Object.entries(alurMasuk.teksPerLayar(true))) catat('Alur Masuk v2 (batas 60)', k, v, 60);
  }
  if (typeof arahSaya.kataTetapArahSaya === 'function') {
    const contohArah = arahSaya.kataTetapArahSaya({
      punyaJalur: true,
      belumTahu: false,
      adaLangkah: true,
      saklar: { portofolio: true, discover: true, jalurTujuan: true },
    });
    laporanKata.push({ layar: 'Arah Saya', keadaan: 'saklarPenuh', kata: contohArah, batas: 40, lolos: contohArah <= 40 });
  }

  // Scan istilah v1 yang bocor ke berkas v2 (hanya literal string yang tampil, bukan komentar)
  const berkasTeksV2 = [
    'lib/alurMasukV2.ts',
    'lib/arahSaya.ts',
    'lib/navigasiV2.ts',
    'lib/modeTampilan.ts',
    'lib/jejakWaktuV2.ts',
    'lib/langkahSayaV2.ts',
    'lib/jalurSayaV2.ts',
    'lib/jelajahV2.ts',
    'lib/rekamJejakV2.ts',
    'lib/akunPrivasiV2.ts',
    ...daftarBerkas('components/screens/v2'),
    ...daftarBerkas('components/v2'),
  ];

  const POLA_V1_BOCOR = /\b(Sedang dikejar|Portofolio|Discover|Linimasa|Data Akun|Daftar Periksa)\b/i;
  const POLA_TERLARANG = /\b(bagikan|peringkat|ranking|skor|lomba|leaderboard|enkripsi end-to-end|hanya kamu yang bisa melihat)\b/i;
  const POLA_UNGU = new RegExp('#' + '6a3dff', 'i');

  const istilahV1Bocor = [];
  const kataTerlarang = [];
  const unguDitemukan = [];

  for (const rel of berkasTeksV2) {
    if (POLA_UNGU.test(baca(rel))) unguDitemukan.push(rel);
    for (const lit of kumpulkanLiteralTeks(rel)) {
      // Abaikan path rute URL (mis. '/portofolio', '/discover', '/linimasa', '/daftar-periksa') dan kunci cache
      if (/^\/[a-z0-9-]+$/i.test(lit.teks) || /^[a-z_]+$/i.test(lit.teks)) continue;
      if (POLA_V1_BOCOR.test(lit.teks)) {
        istilahV1Bocor.push({ berkas: lit.berkas, baris: lit.baris, cocok: lit.teks.match(POLA_V1_BOCOR)[0], teks: lit.teks });
      }
      if (POLA_TERLARANG.test(lit.teks)) {
        kataTerlarang.push({ berkas: lit.berkas, baris: lit.baris, cocok: lit.teks.match(POLA_TERLARANG)[0], teks: lit.teks });
      }
    }
  }

  return {
    batasKataGagal: laporanKata.filter((x) => !x.lolos),
    totalKeadaanDiukur: laporanKata.length,
    ringkasKataTertinggi: [...laporanKata].sort((a, b) => b.kata - a.kata).slice(0, 8),
    istilahV1Bocor,
    kataTerlarang,
    unguDitemukan,
  };
}

// 4. PETA SELURUH RUTE DI app/
function auditRute() {
  const semua = daftarBerkas('app', /\.tsx$/).filter((r) => !/\/(_layout|\+html)\.tsx$/.test(r) && !/^app\/(_layout|\+html)\.tsx$/.test(r));
  return semua.map((rel) => {
    const isi = baca(rel);
    const rute =
      '/' +
      rel
        .replace(/^app\//, '')
        .replace(/^\((app|auth)\)\//, '')
        .replace(/\.tsx$/, '')
        .replace(/^index$/, '');
    const pakaiV2 = /components\/screens\/v2\/|navigasiV2Aktif|alurMasukV2Aktif|galeriKomponen/.test(isi);
    return { rute: rute === '/' ? '/' : rute, berkas: rel, punyaCabangV2: pakaiV2 };
  });
}

// 4b. KETERJANGKAUAN ALAT BELAJAR V1 DI V2 (LANJUT_040)
function auditAlatBelajar() {
  const navV2 = muatModulApp('lib/navigasiV2');
  const arahSaya = muatModulApp('lib/arahSaya');
  const dasar = { discover: true, jalurTujuan: true, portofolio: true, kelolaDataAkun: true };
  const saatMati = navV2.ruteTerjangkauV2({ ...dasar, alatBelajar: false }, arahSaya.daftarPintuArahSaya(dasar));
  const saatMenyala = navV2.ruteTerjangkauV2({ ...dasar, alatBelajar: true }, arahSaya.daftarPintuArahSaya(dasar));
  const daftarAlat = navV2.RUTE_ALAT_BELAJAR_TERTUTUP ?? [];
  const ruteSiswaV2 = [
    '/arah-saya',
    '/jejak-waktu',
    '/langkah-saya',
    '/jalur-tujuan',
    '/jalur-tujuan-tulis',
    '/discover',
    '/discover-refleksi',
    '/discover-profil',
    '/portofolio',
    '/portofolio-tulis',
    '/portofolio-butir',
    '/akun',
    '/hapus-akun',
    '/terima-kebijakan',
    '/kebijakan-privasi',
  ];
  const ruteV1TerjangkauSaatMati = daftarAlat.filter((r) => saatMati.has(r));
  const ruteV1TerjangkauSaatMenyala = daftarAlat.filter((r) => saatMenyala.has(r));
  const pengecualianTerbuka = ['/terima-kebijakan', '/kebijakan-privasi', '/linimasa', '/daftar-periksa'].every(
    (r) => !navV2.ruteAlatBelajarTertutup(r, false)
  );
  const semuaAlatDialihkan = daftarAlat.every((r) => navV2.ruteAlatBelajarTertutup(r, false));
  return {
    totalRuteAlatBelajarV1: daftarAlat.length,
    ruteV1TerjangkauSaatMati: ruteV1TerjangkauSaatMati.length,
    ruteV1TerjangkauSaatMenyala: ruteV1TerjangkauSaatMenyala.length,
    ruteSiswaV2TerjangkauSaatMati: ruteSiswaV2.filter((r) => saatMati.has(r)).length,
    totalRuteSiswaV2: ruteSiswaV2.length,
    semuaAlatDialihkanSaatMati: semuaAlatDialihkan,
    pengecualianTetapTerbuka: pengecualianTerbuka,
  };
}

// 5. GERBANG RILIS & DOKUMEN DRAF
function auditGerbangRilis() {
  const masalah = gerbang.periksa(AKAR_APP);
  const lain = gerbang.teksDrafLain(AKAR_APP);
  const persetujuan = JSON.parse(baca('docs/persetujuan-teks-rilis.json'));
  const dokDraf = fs
    .readdirSync(path.join(AKAR_APP, 'docs'))
    .filter((f) => /^draf-teks-.*\.md$/.test(f))
    .sort();
  return {
    totalMasalah: masalah.length,
    isianKebijakanKosong: masalah.filter((m) => m.jenis === 'isian').length,
    teksBelumDisetujui: masalah.filter((m) => m.jenis === 'draf').map((m) => m.pesan),
    berkasDrafLainJumlah: lain.length,
    tandaDrafLainJumlah: lain.reduce((n, b) => n + b.jumlah, 0),
    disetujuiDiJson: (persetujuan.disetujui ?? []).length,
    daftarDokumenDraf: dokDraf,
  };
}

// 5b. KESEGARAN PEMERIKSAAN JADWAL SELEKSI BERIKUTNYA (LANJUT_042 — PERINGATAN NON-GAGAL)
function auditKesegaranJadwal(sekarangMs = Date.now(), dataLinimasa) {
  const linimasaMod = muatModulApp('lib/linimasa');
  const sumberData =
    dataLinimasa ?? JSON.parse(baca('server/data-konten/linimasa.json')).status_jadwal_berikutnya;
  const hasil = linimasaMod.periksaKesegaranJadwal(sumberData, sekarangMs);
  return {
    judul: sumberData?.judul ?? null,
    status: sumberData?.status ?? null,
    ...hasil,
  };
}

// 6. KESIAPAN KONTEN DI BASIS DATA DEV (HANYA SELECT)
async function auditKontenDb() {
  process.chdir(path.join(AKAR_APP, 'server'));
  const pool = require('../src/db/koneksi');
  try {
    const [[{ db }]] = await pool.query('SELECT DATABASE() AS db');
    const [jalur] = await pool.query('SELECT id, nama, status_teks, urutan FROM jalur_minat ORDER BY urutan');
    const [kartu] = await pool.query('SELECT id, jenis, judul, status_teks, status_verifikasi, url_sumber, asal FROM kartu_discover ORDER BY urutan');
    const [tahapan] = await pool.query(
      'SELECT id, judul, DATE_FORMAT(tanggal_mulai, "%Y-%m-%d") AS tanggal_mulai, DATE_FORMAT(tanggal_selesai, "%Y-%m-%d") AS tanggal_selesai, jalur_seleksi, status_verifikasi, asal, url_sumber, DATE_FORMAT(diperiksa_pada, "%Y-%m-%d") AS diperiksa_pada FROM tahapan_linimasa ORDER BY tanggal_mulai'
    );
    const [konfig] = await pool.query("SELECT kunci, nilai FROM konfigurasi_levelin WHERE kunci IN ('ai_aktif', 'event_sekolah_aktif')");
    const [[evCount]] = await pool.query('SELECT COUNT(*) AS n FROM event_sekolah');

    const tahapanTerverifikasi = tahapan.filter((t) => t.status_verifikasi === 'terverifikasi');
    const sekarang = new Date();
    const simulasiKelas = {};
    for (const kelas of ['12', '11', '10', '9']) {
      const hasil = jejakWaktu.susunJejakWaktu({
        kelas,
        tahapanLinimasa: kelas === '12' ? tahapanTerverifikasi : [],
        eventSekolah: [],
        sekarangMs: sekarang.getTime(),
      });
      simulasiKelas[`kelas_${kelas}`] = {
        segera: hasil.segera.length,
        berikutnya: hasil.berikutnya.length,
        sudahLewat: hasil.sudahLewat.length,
        total: hasil.total,
        butirSegera: hasil.segera.map((b) => `${b.judul} (${b.jarakTeks}${b.catatanRincian ? ', ' + b.catatanRincian : ''})`),
        butirSudahLewat: hasil.sudahLewat.map((b) => b.judul),
      };
    }

    return {
      database: db,
      tanggalAudit: sekarang.toISOString().slice(0, 10),
      konfigurasi: Object.fromEntries(konfig.map((k) => [k.kunci, k.nilai])),
      jalurMinat: {
        total: jalur.length,
        disetujui: jalur.filter((j) => j.status_teks === 'disetujui').length,
        draf: jalur.filter((j) => j.status_teks === 'draf').length,
        rincian: jalur,
      },
      kartuDiscover: {
        total: kartu.length,
        disetujui: kartu.filter((k) => k.status_teks === 'disetujui').length,
        terverifikasi: kartu.filter((k) => k.status_verifikasi === 'terverifikasi').length,
        bersumberUrl: kartu.filter((k) => Boolean(k.url_sumber)).length,
        draf: kartu.filter((k) => k.status_teks === 'draf').length,
      },
      tahapanLinimasa: {
        total: tahapan.length,
        terverifikasi: tahapanTerverifikasi.length,
        belumDiverifikasi: tahapan.length - tahapanTerverifikasi.length,
        rincian: tahapan,
      },
      eventSekolahTotal: evCount.n,
      simulasiJejakWaktuHariIni: simulasiKelas,
    };
  } finally {
    await pool.end();
  }
}

async function main() {
  const tanpaDb = process.argv.includes('--tanpa-db');
  const kesegaranJadwal = auditKesegaranJadwal();
  if (!kesegaranJadwal.segar && kesegaranJadwal.peringatan) {
    console.warn(
      `[audit-siap-tester] PERINGATAN: ${kesegaranJadwal.peringatan} (diperiksa ${kesegaranJadwal.diperiksaPada}, umur ${kesegaranJadwal.umurHari} hari > ${kesegaranJadwal.batasHari} hari).`
    );
  }
  const hasil = {
    kontras: auditKontras(),
    gerak: auditGerak(),
    bahasaDanTeks: auditBahasaDanTeks(),
    rute: auditRute(),
    alatBelajar: auditAlatBelajar(),
    gerbangRilis: auditGerbangRilis(),
    kesegaranJadwal,
    kontenDb: tanpaDb ? null : await auditKontenDb(),
  };
  console.log(JSON.stringify(hasil, null, 2));
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = {
  auditKontras,
  auditGerak,
  auditBahasaDanTeks,
  auditRute,
  auditAlatBelajar,
  auditGerbangRilis,
  auditKesegaranJadwal,
  auditKontenDb,
};
