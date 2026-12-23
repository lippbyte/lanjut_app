// Core Journey 01: konsistensi jalur dan tujuan, penghitung langkah daftar, pemilih tanggal, dua pintu eksplorasi.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { muatModulApp } = require('./muat-ts-app');

const arah = muatModulApp('lib/arahSaya');
const alur = muatModulApp('lib/alurMasukV2');
const tgl = muatModulApp('lib/pemilihTanggal');
const jalurV2 = muatModulApp('lib/jalurSayaV2');
const jalurTujuan = muatModulApp('lib/jalurTujuan');

const akar = path.join(__dirname, '..', '..');
const baca = (rel) => fs.readFileSync(path.join(akar, rel), 'utf8');

const jalur = (id, lain = {}) => ({ id, nama: `Jalur ${id}`, deskripsi_singkat: '', status_teks: 'disetujui', urutan: 1, ...lain });
const pilihan = (id, jalurId, lain = {}) => ({ id, jalur_minat_id: jalurId, status: 'aktif', jalur_belum_tersedia: false, ...lain });
const tujuan = (id, lain = {}) => ({ id, judul: `Tujuan ${id}`, status: 'aktif', prioritas: false, target_pada: null, jalur_minat_id: null, jalur_belum_tersedia: false, ...lain });
const butir = (id, tujuanId, lain = {}) => ({ id, judul: id, tujuan_id: tujuanId, selesai_pada: null, ditunda_pada: null, ...lain });

// ---------- P1 Onboarding: penghitung langkah ----------

test('penghitung langkah daftar: selalu "dari 7" di semua cabang umur dan kelas, tanpa loncat', () => {
  const cabang = [
    { kelas: null, usia: null },
    { kelas: '8', usia: 'ya' },
    { kelas: '8', usia: 'belum' },
    { kelas: '11', usia: 'ya' },
    { kelas: '11', usia: 'belum' },
  ];
  for (const c of cabang) {
    const daftar = alur.langkahDaftar(c.kelas, c.usia);
    const nomor = daftar.map((l) => alur.nomorLangkahDaftar(l));
    assert.ok(nomor.every((n) => n.total === 7), `total berubah untuk ${JSON.stringify(c)}`);
    for (let i = 1; i < nomor.length; i += 1) {
      const selisih = nomor[i].ke - nomor[i - 1].ke;
      assert.ok(selisih === 0 || selisih === 1, `loncat ${nomor[i - 1].ke} -> ${nomor[i].ke}`);
    }
    assert.equal(nomor[0].ke, 1);
    assert.equal(nomor[nomor.length - 1].ke, 7, 'layar terakhir selalu langkah 7 dari 7');
  }
});

test('penghitung langkah: konfirmasi wali ikut nomor gerbang usia, jenis sekolah ikut nomor kelas', () => {
  assert.equal(alur.nomorLangkahDaftar('usia').ke, alur.nomorLangkahDaftar('orang_tua').ke);
  assert.equal(alur.nomorLangkahDaftar('kelas').ke, alur.nomorLangkahDaftar('jenis').ke);
  assert.equal(alur.nomorLangkahDaftar('siap').ke, 7);
});

test('gerbang usia, persetujuan wali, dan persetujuan kebijakan tetap utuh', () => {
  assert.ok(alur.langkahDaftar(null, 'belum').includes('orang_tua'));
  assert.ok(!alur.langkahDaftar(null, 'ya').includes('orang_tua'));
  assert.equal(alur.gerbangUsiaTerpenuhi({ usia: 'belum', orangTuaSetuju: false }), false);
  assert.equal(alur.gerbangUsiaTerpenuhi({ usia: 'belum', orangTuaSetuju: true }), true);
  assert.equal(alur.indeksLangkahAman(5, { kelas: null, usia: 'belum', orangTuaSetuju: false }), 1);
  assert.ok(alur.langkahDaftar('11', 'ya').includes('jenis'));
  assert.ok(alur.langkahDaftar('8', 'ya').indexOf('persetujuan') < alur.langkahDaftar('8', 'ya').indexOf('siap'));
});

test('layar daftar memakai nomorLangkahDaftar, bukan panjang daftar yang berubah-ubah', () => {
  const layar = baca('components/screens/v2/DaftarV2.tsx');
  assert.match(layar, /nomorLangkahDaftar\(langkah\)/);
  assert.doesNotMatch(layar, /langkahKe\(indeksAktif \+ 1, daftarLangkah\.length\)/);
});

// ---------- P1 Pemilih tanggal ----------

test('pemilih tanggal: hari dalam bulan, kabisat, dan penguraian ketat', () => {
  assert.equal(tgl.hariDalamBulan(2028, 2), 29);
  assert.equal(tgl.hariDalamBulan(2027, 2), 28);
  assert.equal(tgl.hariDalamBulan(2027, 4), 30);
  assert.equal(tgl.hariDalamBulan(2027, 12), 31);
  assert.deepEqual({ ...tgl.uraiTanggalIso('2027-06-30') }, { tahun: 2027, bulan: 6, hari: 30 });
  for (const salah of ['', null, undefined, '2027-02-30', '2027-13-01', '2027-6-30', '30-06-2027', '0099-01-01', '2027-06-31']) {
    assert.equal(tgl.uraiTanggalIso(salah), null, String(salah));
  }
});

test('pemilih tanggal: hasil "YYYY-MM-DD" untuk format API, hari dijepit, sama di semua zona waktu', () => {
  assert.equal(tgl.susunTanggalIso({ tahun: 2027, bulan: 6, hari: 30 }), '2027-06-30');
  assert.equal(tgl.susunTanggalIso({ tahun: 2027, bulan: 1, hari: 5 }), '2027-01-05');
  assert.equal(tgl.susunTanggalIso({ tahun: 2027, bulan: 2, hari: 31 }), '2027-02-28');
  assert.equal(tgl.susunTanggalIso({ tahun: 2028, bulan: 2, hari: 31 }), '2028-02-29');
  // Tanggal awal/akhir tahun adalah tempat pergeseran zona waktu biasanya muncul.
  const sebelum = process.env.TZ;
  try {
    for (const tz of ['Pacific/Kiritimati', 'Asia/Jakarta', 'UTC', 'America/Los_Angeles', 'Pacific/Pago_Pago']) {
      process.env.TZ = tz;
      assert.equal(tgl.susunTanggalIso({ tahun: 2027, bulan: 1, hari: 1 }), '2027-01-01', tz);
      assert.equal(tgl.susunTanggalIso({ tahun: 2027, bulan: 12, hari: 31 }), '2027-12-31', tz);
      assert.equal(tgl.hariDalamBulan(2027, 12), 31, tz);
    }
  } finally {
    if (sebelum === undefined) delete process.env.TZ;
    else process.env.TZ = sebelum;
  }
});

test('pemilih tanggal: hasilnya lolos validasi isian tujuan dan badan API; kosong = null (opsional)', () => {
  const iso = tgl.susunTanggalIso({ tahun: 2027, bulan: 6, hari: 30 });
  const isi = { judul: 'Kuliah', uraian: '', target: iso, jalur: null };
  assert.deepEqual({ ...jalurTujuan.periksaIsianTujuan(isi) }, {});
  assert.equal(jalurTujuan.badanTujuan(isi).target_pada, '2027-06-30');
  assert.equal(jalurTujuan.badanTujuan({ ...isi, target: '' }).target_pada, null);
  // Mengosongkan target pada tujuan yang sudah punya tanggal mengirim null.
  const awal = { id: 'x', judul: 'Kuliah', uraian: null, target_pada: '2027-06-30', jalur_minat_id: null, status: 'aktif' };
  assert.deepEqual({ ...jalurTujuan.badanTujuan({ ...isi, target: '' }, awal) }, { target_pada: null });
});

test('rentang tahun selalu memuat tahun yang sudah terpilih', () => {
  assert.deepEqual({ ...tgl.rentangTahun(2026) }, { min: 2026, maks: 2036 });
  assert.deepEqual({ ...tgl.rentangTahun(2026, 2040) }, { min: 2026, maks: 2040 });
  assert.deepEqual({ ...tgl.rentangTahun(2026, 2020) }, { min: 2020, maks: 2036 });
});

test('formulir tujuan memakai PemilihTanggal dan tidak lagi meminta format ketikan', () => {
  const layar = baca('components/screens/v2/JalurSayaV2.tsx');
  assert.match(layar, /<PemilihTanggal/);
  assert.doesNotMatch(layar, /maksPanjang=\{10\}/);
  assert.doesNotMatch(jalurV2.TEKS_JALUR_SAYA_V2.petunjukTarget, /Tahun-Bulan-Tanggal|2027-06-30/);
});

// ---------- P0 Konsistensi jalur dan tujuan ----------

test('jalur pada tujuan yang belum dipilih: hanya ditawarkan, id disetujui saja, null bila data belum terbaca', () => {
  const daftar = [jalur('bekerja'), jalur('melanjutkan')];
  const t = tujuan('t1', { jalur_minat_id: 'bekerja' });
  assert.deepEqual({ ...jalurV2.jalurTujuanBelumDipilih(t, [], daftar) }, { id: 'bekerja', label: 'Jalur bekerja' });
  assert.equal(jalurV2.jalurTujuanBelumDipilih(t, [pilihan('p1', 'bekerja')], daftar), null, 'sudah dipilih');
  assert.deepEqual(
    { ...jalurV2.jalurTujuanBelumDipilih(t, [pilihan('p1', 'bekerja', { status: 'dijeda' })], daftar) },
    { id: 'bekerja', label: 'Jalur bekerja' },
    'babak dijeda bukan pilihan aktif',
  );
  assert.equal(jalurV2.jalurTujuanBelumDipilih(t, null, daftar), null, 'pilihan gagal dimuat: jangan menuduh');
  assert.equal(jalurV2.jalurTujuanBelumDipilih(tujuan('t2'), [], daftar), null, 'tujuan tanpa jalur');
  assert.equal(jalurV2.jalurTujuanBelumDipilih(tujuan('t3', { jalur_minat_id: 'draf' }), [], daftar), null, 'jalur tidak disetujui tidak ditawarkan');
  assert.equal(
    jalurV2.jalurTujuanBelumDipilih(tujuan('t4', { jalur_minat_id: null, jalur_belum_tersedia: true }), [], daftar),
    null,
  );
  assert.equal(jalurV2.jalurTujuanBelumDipilih(tujuan('t5', { jalur_minat_id: 'bekerja', status: 'tercapai' }), [], daftar), null);
  assert.equal(
    jalurV2.jalurTujuanBelumDipilih(t, [], [jalur('bekerja', { status_teks: 'draf' })]),
    null,
    'jalur yang kembali draf tidak pernah ditampilkan',
  );
});

test('tujuan fokus membawa jalur, tawaran jalur, dan jumlah tujuan lain', () => {
  const daftar = [jalur('bekerja'), jalur('melanjutkan')];
  const fokus = arah.pilihTujuanFokus(
    [tujuan('a', { jalur_minat_id: 'bekerja' }), tujuan('b'), tujuan('c', { status: 'tercapai' })],
    [],
    { daftar, pilihan: [pilihan('p1', 'melanjutkan')] },
  );
  assert.equal(fokus.jalur, 'Jalur bekerja');
  assert.deepEqual({ ...fokus.jalurBelumDipilih }, { id: 'bekerja', label: 'Jalur bekerja' });
  assert.equal(fokus.lainnya, 1, 'hanya tujuan aktif lain yang dihitung');

  const tanpaJalur = arah.pilihTujuanFokus([tujuan('a')], [], { daftar, pilihan: [] });
  assert.equal(tanpaJalur.jalur, null);
  assert.equal(tanpaJalur.jalurBelumDipilih, null);
  assert.equal(tanpaJalur.lainnya, 0);

  const sudah = arah.pilihTujuanFokus([tujuan('a', { jalur_minat_id: 'bekerja' })], [], { daftar, pilihan: [pilihan('p1', 'bekerja')] });
  assert.equal(sudah.jalurBelumDipilih, null);
  // Tanpa konteks jalur (pemanggil lama): perilaku lama tetap jalan.
  assert.equal(arah.pilihTujuanFokus([tujuan('a')], []).jalurBelumDipilih, null);
});

test('jalur draf pada tujuan tampil netral di kartu fokus, tidak pernah id mentah', () => {
  const daftar = [jalur('bekerja')];
  const fokus = arah.pilihTujuanFokus([tujuan('a', { jalur_minat_id: null, jalur_belum_tersedia: true })], [], { daftar, pilihan: [] });
  assert.equal(fokus.jalur, 'Belum bisa dipilih');
  const mentah = arah.pilihTujuanFokus([tujuan('a', { jalur_minat_id: 'rahasia-draf' })], [], { daftar, pilihan: [] });
  assert.equal(mentah.jalur, 'Belum bisa dipilih');
  assert.doesNotMatch(JSON.stringify(mentah), /rahasia-draf/);
});

test('Langkah berikutnya mengikuti tujuan fokus yang tampil di Arahku', () => {
  const t = [tujuan('a'), tujuan('b')];
  const lanjut = (butirPribadi, tujuanAktif = t) =>
    arah.pilihLangkahBerikutnya({ kelas: '11', butirPribadi, tujuanAktif, jalurAktifIds: [], jalurTujuanAktif: false });
  // Langkah milik tujuan kedua dibuat lebih dulu, tetapi tujuan fokus = 'a'.
  assert.equal(lanjut([butir('dari-b', 'b'), butir('dari-a', 'a')]).judul, 'dari-a');
  // Tujuan prioritas menjadi fokus (sama dengan pilihTujuanFokus).
  const prioritasB = [tujuan('a'), tujuan('b', { prioritas: true })];
  assert.equal(arah.pilihTujuanFokus(prioritasB, []).id, 'b');
  assert.equal(lanjut([butir('dari-a', 'a'), butir('dari-b', 'b')], prioritasB).judul, 'dari-b');
  // Tujuan fokus belum punya langkah: jatuh ke langkah lain, bukan kosong.
  assert.equal(lanjut([butir('dari-b', 'b')]).judul, 'dari-b');
  // Langkah tanpa tujuan tetap bisa muncul.
  assert.equal(lanjut([butir('lepas', null)]).judul, 'lepas');
});

test('pilihan jalur eksplisit tidak diubah otomatis: tidak ada pemilihan di jalur simpan tujuan', () => {
  const hook = baca('hooks/useJalurSayaV2.ts');
  const simpanTujuan = hook.slice(hook.indexOf('export function useSimpanTujuanV2'));
  const badanSimpan = simpanTujuan.slice(0, simpanTujuan.indexOf('\nexport function', 10) > 0 ? simpanTujuan.indexOf('\nexport function', 10) : undefined);
  assert.doesNotMatch(badanSimpan, /jalur-minat\/saya/, 'menyimpan tujuan tidak boleh memilih jalur');
  const layar = baca('components/screens/v2/ArahSayaV2.tsx');
  // Satu-satunya pemanggil pilihJalur di Arah Saya adalah tombol yang diketuk siswa.
  assert.equal((layar.match(/pilihJalur\(/g) ?? []).length, 1);
});

// ---------- P1 Eksplorasi: dua pintu dibedakan ----------

test('dua pintu eksplorasi punya label berbeda dan tujuan berbeda', () => {
  const t = arah.TEKS_ARAH_SAYA;
  assert.notEqual(t.aksiEksplorasi, t.pintuJelajahJudul);
  assert.doesNotMatch(t.aksiEksplorasi, /eksplorasi/i);
  assert.match(t.pintuJelajahKeterangan, /bidang/i);
  assert.doesNotMatch(t.pintuJelajahKeterangan, /jalur/i);
  const layar = baca('components/screens/v2/ArahSayaV2.tsx');
  assert.match(layar, /aksiEksplorasi[\s\S]{0,120}\/jalur-tujuan/);
  assert.match(layar, /router\.push\('\/discover'/);
});

test('kartu Jelajah tetap hanya saat saklar Discover menyala (fitur nonaktif tidak dibuka)', () => {
  assert.equal(arah.tampilkanJelajah({ discover: false, arahku: 'belum_tahu', adaTujuan: false }), false);
  assert.equal(arah.tampilkanJelajah({ discover: true, arahku: 'belum_tahu', adaTujuan: false }), true);
});

test('teks tetap Arah Saya tetap ≤ 40 kata di keadaan terpadat, termasuk teks baru', () => {
  const t = arah.TEKS_ARAH_SAYA;
  const saklar = { discover: true, jalurTujuan: true, portofolio: true, kelolaDataAkun: true, alatBelajar: true };
  // Keadaan terpadat yang bisa terjadi: "Belum tahu" + tujuan fokus + jalur tujuan belum dipilih + tujuan lain.
  const semua = arah
    .teksTetapArahSaya({ saklar, arahku: 'belum_tahu', langkahKosong: false, tujuan: true, jalurBelumDipilih: true, tujuanLain: true })
    .join(' ');
  assert.ok(arah.hitungKata(semua) <= arah.BATAS_KATA_ARAH_SAYA, `${arah.hitungKata(semua)} kata: ${semua}`);
  assert.equal(arah.teksJalurBelumDipilih('X'), 'Jalur X belum kamu pilih.');
});
