// LANJUT_048: Regresi Perbaikan Temuan Kritis (UX-047-001 s.d. UX-047-004).
// Menguji integritas kebijakan privasi + pelestarian gerbang rilis, header keamanan Web +
// siklus hidup token, pemulihan manajemen profil + status persetujuan read-only di AkunPrivasiV2,
// serta aktivasi papan ketik Space, navigasi panah radiogroup, anti-double-toggle, dan validitas ARIA.

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');
const layaniWeb = require('../tools/layani-web');
const gerbang = require('../tools/periksa-gerbang-rilis');

const AKAR_APP = path.join(__dirname, '..', '..');
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');
const ts = require(require.resolve('typescript', { paths: [AKAR_APP] }));

const kebijakanMod = muatModulApp('lib/kebijakanPrivasi');
const akunV2 = muatModulApp('lib/akunPrivasiV2');
const kbV2 = muatModulApp('lib/aksesibilitasKeyboardV2');
const sesiAmanMod = muatModulApp('lib/sesiAman');

const ast = (rel) => ts.createSourceFile(rel, baca(rel), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
function jelajah(n, fn) {
  fn(n);
  ts.forEachChild(n, (c) => jelajah(c, fn));
}

// ---------------------------------------------------------------------------------------------
describe('UX-047-001 — Integritas Kebijakan Privasi & Pelestarian Gerbang Rilis', () => {
  test('Dokumen terdeteksi sebagai draf dengan 19 inventaris peninjauan, tanpa membocorkan [ISI ke UI', () => {
    assert.equal(kebijakanMod.STATUS_DOKUMEN_KEBIJAKAN, 'draf');
    assert.equal(kebijakanMod.adaIsianKosong(kebijakanMod.KEBIJAKAN_MENTAH), true);
    assert.equal(kebijakanMod.INVENTARIS_PENINJAUAN_KEBIJAKAN.length, 19);

    const gabunganTampil = JSON.stringify([
      kebijakanMod.STATUS_KEBIJAKAN,
      kebijakanMod.PENANDA_STATUS_SINGKAT_KEBIJAKAN,
      kebijakanMod.RINGKASAN_KEBIJAKAN,
      kebijakanMod.ISI_KEBIJAKAN,
    ]);
    assert.doesNotMatch(gabunganTampil, /\[ISI/i, 'Penanda [ISI tidak boleh lolos ke output tampilan');
    assert.ok(
      !gabunganTampil.includes('Wajib direview ahli hukum sebelum dipakai.'),
      'Status instruksi pengembang tidak boleh tampil mentah'
    );
    assert.ok(kebijakanMod.STATUS_KEBIJAKAN.includes('belum berlaku resmi'));

    // Tidak ada paragraf atau butir kosong / kalimat gantung berakhir preposisi "oleh ."
    for (const bag of kebijakanMod.ISI_KEBIJAKAN) {
      for (const teks of [...(bag.paragraf ?? []), ...(bag.butir ?? [])]) {
        assert.ok(teks.trim().length > 0, `Teks kosong pada ${bag.judul}`);
        assert.doesNotMatch(teks, /\b(oleh|di|ke|dari|dengan)\s*\.$/i, `Kalimat gantung di ${bag.judul}: ${teks}`);
      }
    }
  });

  test('Transisi statusDokumenKebijakan & saringBarisKebijakan bekerja akurat', () => {
    assert.equal(
      kebijakanMod.statusDokumenKebijakan({ versi: 2, status: 'Menunggu peninjauan hukum.', ringkasan: ['A'], isi: [] }),
      'menunggu_peninjauan'
    );
    assert.equal(
      kebijakanMod.statusDokumenKebijakan({ versi: 2, status: 'Disetujui.', ringkasan: ['A'], isi: [] }),
      'disetujui'
    );
    assert.equal(
      kebijakanMod.statusDokumenKebijakan({ versi: 2, status: 'Berlaku sejak 1 Jan 2027.', ringkasan: ['A'], isi: [] }),
      'berlaku'
    );
    // Meskipun status tertulis "Berlaku", keberadaan [ISI memaksa status tetap 'draf'.
    assert.equal(
      kebijakanMod.statusDokumenKebijakan({
        versi: 2,
        status: 'Berlaku.',
        ringkasan: ['Kontak: [ISI: email].'],
        isi: [],
      }),
      'draf'
    );
    assert.equal(kebijakanMod.saringBarisKebijakan('LANJUT dikelola oleh [ISI: nama pengelola].'), null);
    assert.equal(
      kebijakanMod.saringBarisKebijakan('Data dienkripsi HTTPS. [ISI: tambahan server.]'),
      'Data dienkripsi HTTPS.'
    );
  });

  test('Layar persetujuan v2 menampilkan penanda status & JSON sumber tetap menembakkan gerbang rilis', () => {
    assert.match(baca('components/screens/v2/DaftarV2.tsx'), /PENANDA_STATUS_SINGKAT_KEBIJAKAN/);
    assert.match(baca('components/screens/v2/KebijakanV2.tsx'), /PENANDA_STATUS_SINGKAT_KEBIJAKAN/);

    const jsonMentah = JSON.parse(baca('lib/kebijakan-privasi.json'));
    assert.match(JSON.stringify(jsonMentah), /\[ISI:/);

    const akar = fs.mkdtempSync(path.join(os.tmpdir(), 'gerbang-048-'));
    try {
      fs.mkdirSync(path.join(akar, 'lib'), { recursive: true });
      fs.writeFileSync(path.join(akar, 'lib', 'kebijakan-privasi.json'), JSON.stringify(jsonMentah));
      fs.writeFileSync(path.join(akar, 'eas.json'), JSON.stringify({ build: {} }));
      const temuan = gerbang.periksa(akar);
      assert.equal(temuan.filter((x) => x.jenis === 'isian').length, 19, 'Gerbang rilis wajib tetap menangkap 19 [ISI');
    } finally {
      fs.rmSync(akar, { recursive: true, force: true });
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('UX-047-002 — Penguatan Keamanan Web & Siklus Hidup Token', () => {
  test('serve.json, Dockerfile, nginx.conf.example, dan layani-web.js memasang header keamanan konsisten', () => {
    const serveCfg = JSON.parse(baca('serve.json'));
    const ruleGlobal = serveCfg.headers.find((r) => r.source === '**');
    assert.ok(ruleGlobal, 'serve.json wajib punya aturan header global');
    const petaServe = Object.fromEntries(ruleGlobal.headers.map((h) => [h.key, h.value]));
    assert.match(petaServe['Content-Security-Policy'], /script-src 'self'/);
    assert.match(petaServe['Content-Security-Policy'], /frame-ancestors 'none'/);
    assert.match(petaServe['Content-Security-Policy'], /object-src 'none'/);
    assert.equal(petaServe['X-Frame-Options'], 'DENY');
    assert.equal(petaServe['X-Content-Type-Options'], 'nosniff');
    assert.ok(petaServe['Referrer-Policy']);
    assert.ok(petaServe['Permissions-Policy']);

    const docker = baca('Dockerfile');
    assert.match(docker, /COPY serve\.json \.\/serve\.json/);
    assert.match(docker, /serve -s dist -c \/app\/serve\.json/);

    const nginx = baca('server/config/nginx.conf.example');
    assert.equal((nginx.match(/add_header Content-Security-Policy/g) || []).length, 3, 'CSP dipasang di server, aset, dan index.html');
    assert.equal((nginx.match(/add_header Referrer-Policy/g) || []).length, 3);
    assert.equal((nginx.match(/add_header Permissions-Policy/g) || []).length, 3);
  });

  test('layani-web.js mengirim header keamanan pada respons 200/SPA dan menolak path traversal', async () => {
    const srv = layaniWeb.buatServerStatis(layaniWeb.DIST_DIR);
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    try {
      const { port } = srv.address();
      const baseUrl = `http://127.0.0.1:${port}`;
      const resRoot = await fetch(`${baseUrl}/`);
      assert.equal(resRoot.status, 200);
      assert.match(resRoot.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);
      assert.equal(resRoot.headers.get('x-frame-options'), 'DENY');
      assert.equal(resRoot.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(resRoot.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
      assert.ok(resRoot.headers.get('permissions-policy')?.includes('camera=()'));

      // Jalur SPA fallback tetap membawa header keamanan
      const resSpa = await fetch(`${baseUrl}/akun`);
      assert.equal(resSpa.status, 200);
      assert.match(resSpa.headers.get('content-security-policy') || '', /script-src 'self'/);

      // Uji path traversal ditolak (403) dan tidak membaca berkas di luar dist/
      assert.equal(layaniWeb.selesaikanJalurAman(layaniWeb.DIST_DIR, '/../package.json'), false);
      const resTrav = await fetch(`${baseUrl}/..%2f..%2fpackage.json`);
      assert.equal(resTrav.status, 403);
    } finally {
      await new Promise((r) => srv.close(r));
    }
  });

  test('useTundaKebijakan tidak menyimpan fragmen token asli dan dibersihkan saat hapusSesiLokal()', () => {
    const tokenContoh = 'tok_rahasia_0123456789abcdef_bagian_akhir';
    const fp = sesiAmanMod.tandaSesiNonReversibel(tokenContoh);
    assert.match(fp, /^fp_[0-9a-f]{16}$/);
    assert.equal(fp, sesiAmanMod.tandaSesiNonReversibel(tokenContoh));
    assert.notEqual(fp, sesiAmanMod.tandaSesiNonReversibel(tokenContoh + 'x'));
    assert.ok(!fp.includes(tokenContoh.slice(-8)), 'Sidik jari tidak boleh memuat fragmen token mentah');

    assert.equal(sesiAmanMod.KUNCI_TUNDA_KEBIJAKAN, 'lanjut.kebijakan.ditunda.v1');
    const tundaSrc = baca('hooks/useTundaKebijakan.ts');
    assert.match(tundaSrc, /tandaSesiNonReversibel/);
    assert.doesNotMatch(tundaSrc, /token\.slice\(-16\)/);

    const authSrc = baca('api/auth.ts');
    assert.match(authSrc, /KUNCI_TUNDA_KEBIJAKAN/);
    assert.match(authSrc, /multiRemove\(\[KUNCI_PENGGUNA,\s*KUNCI_TUNDA_KEBIJAKAN\]\)/);
  });
});

// ---------------------------------------------------------------------------------------------
describe('UX-047-003 — Manajemen Profil Akun & Privasi dan Status Persetujuan Read-Only', () => {
  test('Status persetujuan pendamping bersifat read-only jujur dan label sekolah tepat', () => {
    assert.deepEqual(akunV2.statusPendampingAkun({ memuat: true, galat: false }).nilai, 'Memeriksa…');
    assert.deepEqual(akunV2.statusPendampingAkun({ memuat: false, galat: true }).nilai, 'Belum tersedia');
    assert.equal(
      akunV2.statusPendampingAkun({ memuat: false, galat: false, data: { ortu_wali_aktif: false } }).tercatat,
      false
    );
    assert.equal(
      akunV2.statusPendampingAkun({ memuat: false, galat: false, data: { ortu_wali_aktif: true } }).tercatat,
      true
    );

    assert.equal(akunV2.labelSekolahProfilV2('8', 'SMP'), 'Kelas 8 · SMP');
    assert.equal(akunV2.labelSekolahProfilV2('12', 'SMA'), 'Kelas 12 · SMA');
    assert.equal(akunV2.labelSekolahProfilV2(null, null), 'Belum diisi');
  });

  test('Validasi & payload parsial membolehkan prodi_impian dan gaya_belajar kosong (jalur non-kuliah)', () => {
    assert.deepEqual(
      akunV2.validasiProfilV2({ namaTampilan: 'Siti', kelas: '12', jenisSekolah: 'SMK' }),
      {},
      'Kelas 12 SMK tanpa prodi harus tetap lolos'
    );
    assert.ok(
      akunV2.validasiProfilV2({ namaTampilan: '   ', kelas: '12', jenisSekolah: 'SMK' }).nama,
      'Nama kosong ditolak'
    );
    assert.ok(
      akunV2.validasiProfilV2({ namaTampilan: 'Budi', kelas: '11', jenisSekolah: 'SMP' }).jenis,
      'Kelas 11 dengan jenis SMP harus ditolak sampai memilih SMA/SMK/MA'
    );

    const muatan = akunV2.buatMuatanUbahProfilV2({
      saatIni: { nama_tampilan: 'Budi', kelas: '12', jenis_sekolah: 'SMK', prodi_impian: 'teknik_informatika', gaya_belajar: 'visual' },
      namaTampilan: 'Budi Santoso',
      kelas: '12',
      jenisSekolah: 'SMK',
      prodiImpian: null,
      gayaBelajar: null,
      prodiSiap: true,
    });
    assert.deepEqual(muatan, {
      nama_tampilan: 'Budi Santoso',
      prodi_impian: null,
      gaya_belajar: null,
    });
    // Memastikan tidak pernah menyentuh medan fitur lain
    assert.equal('minat_rumpun' in muatan, false);
    assert.equal('mapel_pilihan' in muatan, false);
  });

  test('AkunPrivasiV2 memakai komponen v2 murni, 0 HEX, dan tidak memicu aturan persetujuan v2', () => {
    const src = baca('components/screens/v2/AkunPrivasiV2.tsx');
    assert.match(src, /useUbahProfil/);
    assert.match(src, /useProdi/);
    assert.match(src, /useSaringDaftarPeriksa/);
    assert.match(src, /<DialogUbahProfilV2/);
    assert.doesNotMatch(src, /\/persetujuan|ortu|bolehPakaiAi/i);
    assert.doesNotMatch(src, /\b(Pressable|Touchable\w*|TextInput)\b/);

    // 0 HEX / warna tertulis langsung di berkas profil yang disentuh
    const POLA_WARNA = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\(.*)$/i;
    for (const rel of ['components/screens/v2/AkunPrivasiV2.tsx', 'lib/akunPrivasiV2.ts']) {
      jelajah(ast(rel), (n) => {
        if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && POLA_WARNA.test(n.text)) {
          assert.fail(`Warna tertulis langsung di ${rel}: "${n.text}"`);
        }
      });
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe('UX-047-004 — Aksesibilitas Papan Ketik (Space, Panah Radiogroup, Anti-Double-Toggle, ARIA)', () => {
  test('Aktivasi Space hanya aktif untuk peran non-button tertentu dan Enter dibiarkan ke PressResponder', () => {
    for (const peran of ['radio', 'checkbox', 'switch', 'tab']) {
      assert.equal(kbV2.perluAktivasiSpasiKustom({ peran, kunci: ' ' }), true, `${peran} Space`);
      assert.equal(kbV2.perluAktivasiSpasiKustom({ peran, kunci: 'Spacebar' }), true, `${peran} Spacebar`);
      assert.equal(kbV2.perluAktivasiSpasiKustom({ peran, kunci: 'Enter' }), false, `${peran} Enter (cegah double-toggle)`);
      assert.equal(kbV2.perluAktivasiSpasiKustom({ peran, kunci: ' ', mati: true }), false, `${peran} disabled`);
      assert.equal(kbV2.perluAktivasiSpasiKustom({ peran, kunci: ' ', berulang: true }), false, `${peran} repeat`);
    }
    for (const peran of ['button', 'link']) {
      assert.equal(kbV2.perluAktivasiSpasiKustom({ peran, kunci: ' ' }), false, `${peran} tidak ditangani ganda`);
    }
  });

  test('Navigasi tombol panah pada radiogroup melingkar serta mendukung Home/End', () => {
    assert.equal(kbV2.indeksSasaranPanahRadio(0, 3, 'ArrowDown'), 1);
    assert.equal(kbV2.indeksSasaranPanahRadio(2, 3, 'ArrowRight'), 0);
    assert.equal(kbV2.indeksSasaranPanahRadio(0, 3, 'ArrowUp'), 2);
    assert.equal(kbV2.indeksSasaranPanahRadio(1, 3, 'ArrowLeft'), 0);
    assert.equal(kbV2.indeksSasaranPanahRadio(1, 3, 'Home'), 0);
    assert.equal(kbV2.indeksSasaranPanahRadio(0, 3, 'End'), 2);
    assert.equal(kbV2.indeksSasaranPanahRadio(0, 3, 'Tab'), null);
  });

  test('Konsistensi ARIA: aria-selected hanya pada tab, aria-checked pada radio/checkbox/switch', () => {
    assert.equal(kbV2.nilaiAriaSelectedV2('tab', true), true);
    assert.equal(kbV2.nilaiAriaSelectedV2('radio', true), undefined);
    assert.equal(kbV2.nilaiAriaSelectedV2('link', true), undefined);

    assert.equal(kbV2.nilaiAriaCheckedV2('radio', undefined, true), true);
    assert.equal(kbV2.nilaiAriaCheckedV2('checkbox', false, undefined), false);
    assert.equal(kbV2.nilaiAriaCheckedV2('tab', true, true), undefined);
    assert.equal(kbV2.nilaiAriaCheckedV2('button', true, true), undefined);
  });
});
