// Task 050: Inclusive Pathway Experience — uji aturan produk, kesetaraan 3 jalur, anti-bias PTN/sekolah/modal,
// multi-tujuan, prioritas, langkah pribadi & tunda, jejak waktu tujuan, dan batas kata/token.

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const AKAR_APP = path.join(__dirname, '..', '..');
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');

const alur = muatModulApp('lib/alurMasukV2');
const arahSaya = muatModulApp('lib/arahSaya');
const panduan = muatModulApp('lib/panduanJalurV2');
const jalurSaya = muatModulApp('lib/jalurSayaV2');
const langkahSaya = muatModulApp('lib/langkahSayaV2');
const daftarPeriksa = muatModulApp('lib/daftarPeriksa');
const jejak = muatModulApp('lib/jejakWaktuV2');

describe('Task 050 — Kesetaraan 3 jalur & bebas bias PTN / jenis sekolah / modal', () => {
  test('Ketiga jalur (Melanjutkan Pendidikan, Bekerja, Wirausaha) disetujui PO dengan deskripsi netral', () => {
    const konten = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data-konten', 'jalur-minat.json'), 'utf8'));
    assert.deepEqual(
      konten.data.map((j) => [j.id, j.nama, j.status_teks]),
      [
        ['melanjutkan', 'Melanjutkan Pendidikan', 'disetujui'],
        ['bekerja', 'Bekerja', 'disetujui'],
        ['wirausaha', 'Wirausaha', 'disetujui'],
      ]
    );
    for (const j of konten.data) {
      assert.doesNotMatch(j.deskripsi_singkat, /PTN|SNBP|SNBT|SMK|SMA|modal besar|bisnis keluarga/i);
    }
  });

  test('panduanJalurV2 mencakup bekerja, melanjutkan, wirausaha, dan eksplorasi awal bebas istilah terlarang', () => {
    for (const id of ['bekerja', 'melanjutkan', 'wirausaha', 'awal']) {
      const p = panduan.ambilPanduanJalur(id);
      assert.ok(p.ringkasanFokus.length > 20, id);
      assert.ok(p.areaEksplorasi.length >= 3, id);
      assert.ok(p.langkahAwal.length >= 3, id);
      for (const s of p.langkahAwal) {
        assert.ok(s.kodeTemplat && s.judul && s.catatan);
      }
    }
    const gabungan = JSON.stringify({ p: panduan.PANDUAN_JALUR_V2, t: panduan.TEKS_PANDUAN_JALUR_V2 });
    assert.doesNotMatch(gabungan, /\b(Sedang dikejar|Portofolio|Discover|Linimasa|Data Akun|Daftar Periksa)\b/i);
    assert.doesNotMatch(gabungan, /\b(bagikan|peringkat|ranking|skor|lomba|leaderboard|ortu)\b/i);
    assert.doesNotMatch(gabungan, /Jalur Saya/);
  });

  test('Onboarding v2 tidak memaksa langkah prodi_impian dan tetap lulus semua batas kata <= 60', () => {
    for (const kelas of ['7', '9', '10', '11', '12']) {
      const steps = alur.langkahDaftar(kelas, 'ya');
      assert.equal(steps.includes('prodi'), false, `kelas ${kelas} tidak wajib mengisi prodi`);
      assert.equal(steps.includes('persetujuan'), true);
      assert.equal(steps.at(-1), 'siap');
    }
    assert.deepEqual(
      alur.periksaLangkah('siap', {
        usia: 'ya',
        orangTuaSetuju: false,
        namaPengguna: 'siswa_baru',
        kataSandi: 'sandiaman123',
        email: '',
        sudahBaca: true,
        kelas: '12',
        jenis: 'SMK',
        prodi: null,
      }),
      {},
      'periksaLangkah(siap) wajib lolos saat prodi=null'
    );
    for (const [layar, kataList] of Object.entries(alur.teksPerLayar(true))) {
      assert.ok(alur.hitungKata(kataList.join(' ')) <= alur.BATAS_KATA_LAYAR, layar);
    }
  });
});

describe('Task 050 — Persona A–D di Arah Saya, Langkah Saya, dan Jejak Waktu', () => {
  const BUTIR_PTN_CONTOH = [
    { id: 'ptn-1', judul: 'Pelajari syarat SNBP', urutan: 1 },
  ];
  const LINIMASA_CONTOH = [
    {
      id: 'utbk-snbt',
      judul: 'Pendaftaran UTBK SNBT',
      tanggal_mulai: '2026-12-10',
      tanggal_selesai: '2026-12-20',
      jalur_seleksi: 'SNBT',
      status_verifikasi: 'terverifikasi',
      diperiksa_pada: '2026-12-01',
      url_sumber: 'https://snpmb.id',
    },
  ];
  const NOW_MS = Date.UTC(2026, 11, 1); // 2026-12-01 UTC

  test('Persona B (Kelas 12 SMK memilih Bekerja) dan Persona C (Wirausaha) tidak dipaksa checklist/jadwal PTN', () => {
    const langkahKerja = arahSaya.pilihLangkahBerikutnya({
      kelas: '12',
      jalurAktifIds: ['bekerja'],
      butirPribadi: [],
      butirUmum: BUTIR_PTN_CONTOH,
      kemajuan: [],
      tahapanLinimasa: LINIMASA_CONTOH,
      hariIniMs: NOW_MS,
      prodiImpian: null,
      jalurTujuanAktif: true,
    });
    assert.ok(langkahKerja);
    assert.equal(langkahKerja.sumber, 'saran_jalur');
    assert.doesNotMatch(langkahKerja.judul, /SNBP|SNBT|PTN/i);

    assert.equal(
      langkahSaya.tampilanBagianSeleksiPtnV2({
        kelas: '12',
        jalurAktifIds: ['bekerja'],
        prodiImpian: null,
        sudahAdaProgresPtn: false,
      }),
      'lipatan_opsional'
    );

    const jejakKerja = jejak.susunJejakWaktu({
      kelas: '12',
      jalurAktifIds: ['wirausaha'],
      tahapanLinimasa: LINIMASA_CONTOH,
      tujuanAktif: [
        {
          id: 't1',
          jalur_minat_id: 'wirausaha',
          judul: 'Uji coba jualan kopi literan',
          uraian: 'Mulai dari 5 botol',
          target_pada: '2026-12-15',
          prioritas: true,
          status: 'aktif',
          diubah_dari_id: null,
          dibuat_pada: '2026-12-01T00:00:00Z',
          diubah_pada: '2026-12-01T00:00:00Z',
        },
      ],
      daftarJalur: [{ id: 'wirausaha', nama: 'Wirausaha', deskripsi_singkat: 'W.', status_teks: 'disetujui', urutan: 3 }],
      sekarangMs: NOW_MS,
    });
    assert.equal(jejakKerja.segera.length, 1);
    assert.equal(jejakKerja.segera[0].jenis, 'tujuan');
    assert.equal(jejakKerja.segera[0].jenisLabel, 'Target tujuan');
    assert.equal(jejakKerja.segera[0].sumberTeks, 'Wirausaha');
    assert.equal(jejakKerja.segera.some((b) => b.id.startsWith('linimasa:')), false, 'jadwal SNBT tidak dipaksakan ke wirausaha');

    const kosongKerja = jejak.keadaanKosongJejakWaktu('12', undefined, ['bekerja'], null);
    assert.equal(kosongKerja.judul, 'Belum ada target waktu');
    assert.doesNotMatch(kosongKerja.teks, /SNPMB/i);
  });

  test('Persona A ("Belum tahu") diarahkan ke Eksplorasi 3 jalur, bebas bias kuliah', () => {
    const saranAwal = panduan.daftarSaranLangkahUntukKonteks({ jalurAktifIds: [] });
    assert.ok(saranAwal.length >= 3);
    assert.ok(saranAwal.every((s) => s.jalurMinatId === null));

    const nextAwal = arahSaya.pilihLangkahBerikutnya({
      kelas: '12',
      jalurAktifIds: [],
      butirPribadi: [],
      butirUmum: BUTIR_PTN_CONTOH,
      tahapanLinimasa: LINIMASA_CONTOH,
      jalurTujuanAktif: true,
    });
    assert.equal(nextAwal.sumber, 'eksplorasi_awal');
    assert.equal(nextAwal.href, '/jalur-tujuan');
  });

  test('Persona D (Multi-jalur & multi-tujuan): prioritas, langkah tertunda, prodi opsional, dan duplikasi 409', () => {
    const daftar = [
      { id: 't-biasa', status: 'aktif', prioritas: false, judul: 'Biasa', jalur_minat_id: 'bekerja' },
      { id: 't-fokus', status: 'aktif', prioritas: true, judul: 'Fokus Kerja', jalur_minat_id: 'bekerja' },
      { id: 't-henti', status: 'ditinggalkan', prioritas: false, judul: 'Arsip', jalur_minat_id: 'wirausaha' },
      { id: 't-capai', status: 'tercapai', prioritas: false, judul: 'Lulus', jalur_minat_id: 'melanjutkan' },
    ];
    const { aktif, arsip } = jalurSaya.kelompokTujuanV2(daftar);
    assert.deepEqual(aktif.map((t) => t.id), ['t-fokus', 't-biasa'], 'tujuan prioritas tampil lebih dulu');
    assert.deepEqual(arsip.map((t) => t.id), ['t-henti', 't-capai']);

    assert.equal(
      jalurSaya.tampilProdiImpianV2({
        prodiImpian: null,
        pilihan: [{ id: 'p1', jalur_minat_id: 'bekerja', jalur_belum_tersedia: false, status: 'aktif' }],
      }),
      false
    );
    assert.equal(
      jalurSaya.tampilProdiImpianV2({
        prodiImpian: null,
        pilihan: [{ id: 'p1', jalur_minat_id: 'melanjutkan', jalur_belum_tersedia: false, status: 'aktif' }],
      }),
      true
    );

    const butirCampur = [
      { id: 'b1', jenis: 'langkah_kustom', prodi_id: null, jalur_minat_id: 'bekerja', tujuan_id: 't-fokus', judul: 'A', kategori_id: 'jalur-bekerja', kategori_nama: 'Bekerja', selesai_pada: '2026-12-01T00:00:00Z', ditunda_pada: null, dibuat_pada: '2026-12-01T00:00:00Z' },
      { id: 'b2', jenis: 'langkah_kustom', prodi_id: null, jalur_minat_id: 'bekerja', tujuan_id: 't-fokus', judul: 'B', kategori_id: 'jalur-bekerja', kategori_nama: 'Bekerja', selesai_pada: null, ditunda_pada: null, dibuat_pada: '2026-12-01T00:00:00Z' },
      { id: 'b3', jenis: 'langkah_kustom', prodi_id: null, jalur_minat_id: 'bekerja', tujuan_id: 't-fokus', judul: 'C', kategori_id: 'jalur-bekerja', kategori_nama: 'Bekerja', selesai_pada: null, ditunda_pada: '2026-12-01T00:00:00Z', dibuat_pada: '2026-12-01T00:00:00Z' },
    ];
    assert.deepEqual(jalurSaya.ringkasLangkahTujuanV2('t-fokus', butirCampur), { total: 2, selesai: 1 }, 'langkah ditunda tidak ikut hitungan aktif');
    const gabung = daftarPeriksa.gabungButirPribadi([], butirCampur);
    assert.equal(gabung[0].butir.length, 2, 'langkah ditunda tidak masuk daftar langkah aktif');

    assert.equal(langkahSaya.saringButirPribadiKonteksV2(butirCampur, { jenis: 'tujuan', id: 't-fokus' }, daftar).length, 3);
    assert.equal(langkahSaya.saringButirPribadiKonteksV2(butirCampur, { jenis: 'tujuan', id: 't-biasa' }, daftar).length, 0);

    const errDup = jalurSaya.galatMedanServerTujuan({ judul: 'sudah ada' }, 'TUJUAN_SUDAH_ADA');
    assert.equal(errDup.judul, 'Tujuan aktif dengan judul dan jalur yang sama sudah ada.');

    // Batas kata setiap keadaan baru di Langkah Saya <= 40 dan 0 HEX langsung.
    for (const keadaan of ['tambah_saran', 'tambah_kustom']) {
      const kata = langkahSaya.hitungKata(langkahSaya.teksTetapLangkahSaya({ keadaan }).join(' '));
      assert.ok(kata <= langkahSaya.BATAS_KATA_LANGKAH_SAYA, `${keadaan}: ${kata} kata`);
    }
    assert.doesNotMatch(baca('lib/panduanJalurV2.ts'), /#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
});
