'use strict';
// UX Refinement 01 ("From Static to Living"): umpan sentuh hidup, gerak yang dapat dimatikan, dan komposisi ulang
// halaman inti. Menjaga yang tidak terlihat dari tangkapan layar: akar masalah kotak statis (cincin fokus yang menempel
// setelah ketukan, nol transisi), komponen gerak baru, dan keputusan komposisi yang tidak boleh hilang diam-diam.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const AKAR = path.join(__dirname, '..', '..');
const baca = (rel) => fs.readFileSync(path.join(AKAR, rel), 'utf8').replace(/\r\n/g, '\n');
const tanpaKomentar = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');

const { fokusTerlihat, sudutLapisan, tanpaSudut } = muatModulApp('lib/umpanSentuh');
const tema = muatModulApp('theme/v2/index');

// ---------------------------------------------------------------------------------------------
test('fokusTerlihat: di web hanya fokus papan ketik (:focus-visible) yang menampilkan cincin', () => {
  const dari = (cocok) => ({ target: { matches: (q) => (q === ':focus-visible' ? cocok : false) } });
  assert.equal(fokusTerlihat(dari(true), true), true, 'Tab ke kontrol: cincin tampil');
  assert.equal(fokusTerlihat(dari(false), true), false, 'ketukan atau klik: tidak ada cincin yang menempel');
  assert.equal(fokusTerlihat({ currentTarget: { matches: () => false } }, true), false, 'currentTarget dipakai bila target kosong');
});

test('fokusTerlihat: perangkat dan peramban tanpa :focus-visible tidak pernah kehilangan cincin', () => {
  assert.equal(fokusTerlihat(undefined, false), true, 'native: fokus datang dari papan ketik atau pembaca layar');
  assert.equal(fokusTerlihat({ target: { matches: () => false } }, false), true);
  assert.equal(fokusTerlihat({}, true), true, 'tanpa elemen: aman, cincin tampil');
  assert.equal(fokusTerlihat({ target: {} }, true), true, 'tanpa matches: aman, cincin tampil');
  assert.equal(
    fokusTerlihat({ target: { matches: () => { throw new Error('selector tidak dikenal'); } } }, true),
    true,
    'peramban lama: lebih baik cincin tampil daripada papan ketik kehilangan tempat'
  );
});

test('sudutLapisan: lapisan mengikuti sudut kontrol dikurangi tebal garis, tidak pernah persegi kaku', () => {
  assert.deepEqual(sudutLapisan({ borderRadius: 24, borderWidth: 1 }), {
    borderTopLeftRadius: 23, borderTopRightRadius: 23, borderBottomLeftRadius: 23, borderBottomRightRadius: 23,
  });
  assert.deepEqual(sudutLapisan({ borderRadius: 16 }), {
    borderTopLeftRadius: 16, borderTopRightRadius: 16, borderBottomLeftRadius: 16, borderBottomRightRadius: 16,
  });
  // Sudut khusus menang atas borderRadius umum; tidak pernah negatif.
  assert.deepEqual(sudutLapisan({ borderRadius: 8, borderTopLeftRadius: 28, borderWidth: 2 }), {
    borderTopLeftRadius: 26, borderTopRightRadius: 6, borderBottomLeftRadius: 6, borderBottomRightRadius: 6,
  });
  assert.equal(sudutLapisan({ borderRadius: 1, borderWidth: 4 }).borderTopLeftRadius, 0);
  assert.deepEqual(sudutLapisan(undefined), {
    borderTopLeftRadius: 0, borderTopRightRadius: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0,
  });
  // Nilai bukan angka (persen, string) diabaikan, bukan menghasilkan NaN.
  assert.equal(sudutLapisan({ borderRadius: '50%' }).borderTopLeftRadius, 0);
});

test('sudutLapisan: kontrol tanpa sudut sendiri (sel bilah tab) memakai sudut bawaan, bukan persegi tajam', () => {
  const bawaan = 16;
  const rata = (n) => ({ borderTopLeftRadius: n, borderTopRightRadius: n, borderBottomLeftRadius: n, borderBottomRightRadius: n });
  assert.deepEqual(sudutLapisan(undefined, bawaan), rata(bawaan));
  assert.deepEqual(sudutLapisan({ minHeight: 48 }, bawaan), rata(bawaan));
  // Sudut sendiri menang atas bawaan, termasuk sudut kecil dan sudut sebagian.
  assert.deepEqual(sudutLapisan({ borderRadius: 24 }, bawaan), rata(24));
  assert.deepEqual(sudutLapisan({ borderTopLeftRadius: 4 }, bawaan), { ...rata(0), borderTopLeftRadius: 4 });
  // Tanpa bawaan, perilaku lama (nol) tetap.
  assert.deepEqual(sudutLapisan({ minHeight: 48 }), rata(0));
});

test('Sentuh: lapisan keadaan selalu memakai sudut bawaan token (radius.sedang) bila kontrol tak punya sudut', () => {
  const src = tanpaKomentar(baca('components/v2/Sentuh.tsx'));
  assert.match(src, /import \{ garis, gerak, radius, ukuran \} from '..\/..\/theme\/v2';/);
  assert.match(src, /sudutLapisan\(diam, radius\.sedang\)/);
  // `diam` = gaya kontrol di keadaan diam (tanpa tekan, fokus, hover), satu sumber untuk sudut dan watak umpan.
  assert.match(src, /StyleSheet\.flatten\(gaya\?\.\(\{ ditekan: false, fokus: false, hover: false \}\)\) as ViewStyle \| undefined/);
});

test('tanpaSudut: hanya kontrol yang di keadaan diamnya benar-benar tanpa sudut yang disebut persegi', () => {
  assert.equal(tanpaSudut(undefined), true, 'tanpa gaya: tidak ada sudut');
  assert.equal(tanpaSudut({}), true);
  assert.equal(tanpaSudut({ minHeight: 48, borderBottomWidth: 1 }), true, 'baris daftar dengan garis bawah');
  assert.equal(tanpaSudut({ borderRadius: 0 }), true, 'nol eksplisit sama dengan tanpa sudut');
  assert.equal(tanpaSudut({ borderRadius: 0, borderTopLeftRadius: 0 }), true);
  assert.equal(tanpaSudut({ borderRadius: 16 }), false, 'kartu');
  assert.equal(tanpaSudut({ borderRadius: 999 }), false, 'pil');
  assert.equal(tanpaSudut({ borderTopLeftRadius: 4 }), false, 'satu sudut cukup untuk disebut bersudut');
  assert.equal(tanpaSudut({ borderTopStartRadius: 8 }), false, 'sudut logis (start/end) ikut dihitung');
  assert.equal(tanpaSudut({ borderRadius: '50%' }), false, 'persen bukan nol');
});

test('Sentuh: kontrol tanpa sudut = baris (tidak mengecil, tidak berganti latar menjadi persegi), kontrol bersudut = kartu', () => {
  const src = tanpaKomentar(baca('components/v2/Sentuh.tsx'));
  // UX Refinement 02 menambah pembantu watak dan jeda di berkas yang sama, jadi impor menjadi beberapa baris (tiga nama asli tetap diimpor).
  assert.match(src, /import \{[^}]*\bfokusTerlihat\b[^}]*\bsudutLapisan\b[^}]*\btanpaSudut\b[^}]*\} from '..\/..\/lib\/umpanSentuh';/);
  // Watak bawaan ditentukan dari gaya diam; `tekan` eksplisit selalu menang.
  assert.match(src, /const persegi = tanpaSudut\(diam\);/);
  assert.match(src, /const jenis: JenisTekan = tekan \?\? \(persegi \? 'baris' : 'kartu'\);/);
  assert.doesNotMatch(src, /tekan = 'kartu'/, 'bawaan tetap kartu bagi semua kontrol akan kembali mengecilkan baris selebar layar');
  // UX-02: skala mengikuti watak umpan (kartu dan baris tidak mengecil sama sekali), bukan langsung dari jenis.
  assert.match(src, /SKALA\[watak\.skala\]/);
  // Latar diam dipertahankan saat tekan/hover, sesudah gaya layar (menang atas sisa pola pergantian latar lama).
  assert.match(src, /const tahanLatar = adaUmpan && persegi && \(ditekan \|\| hover\);/);
  assert.match(src, /tahanLatar \? \{ backgroundColor: diam\?\.backgroundColor \?\? warna\.transparan \} : null/);
  assert.ok(
    src.indexOf('StyleSheet.flatten([gaya?.({ ditekan, fokus, hover }), s.dasar, fokus && s.fokus])') < src.indexOf('tahanLatar ?'),
    'penahan latar harus datang sesudah gaya layar di susunan gaya'
  );
  // Tidak ada kontrol yang kehilangan label atau peran karena aturan ini: Sentuh tetap satu-satunya pemakai Pressable.
  assert.match(src, /accessibilityRole=\{peran\}/);
});

test('baris Akun: umpan hanya dari lapisan keadaan, tanpa pergantian latar persegi', () => {
  const src = tanpaKomentar(baca('components/screens/v2/TampilanAkunV2.tsx'));
  const mulai = src.indexOf('function BarisAksi');
  assert.ok(mulai > 0, 'BarisAksi ada');
  const blok = src.slice(mulai, src.indexOf('\n}\n', mulai));
  assert.doesNotMatch(blok, /\(ditekan \|\| hover\) && \{ backgroundColor/, 'sisa pergantian latar persegi pada baris');
  assert.match(blok, /tekan="baris"/);
});

// ---------------------------------------------------------------------------------------------
test('token gerak: umpan tekan cepat masuk, lembut keluar, dalam rentang 120 sampai 300 ms bila terlihat', () => {
  const { tekan, durasi } = tema.gerak;
  assert.ok(tekan.masuk < durasi.cepat, 'respons ketukan lebih cepat dari 120 ms');
  assert.ok(tekan.keluar >= durasi.cepat && tekan.keluar <= durasi.lambat, `keluar ${tekan.keluar} ms di dalam 120 sampai 300`);
  for (const k of ['skalaKartu', 'skalaTombol', 'skalaIkon']) {
    assert.ok(tekan[k] < 1 && tekan[k] >= 0.85, `${k} mengecil sedikit, bukan menciut`);
  }
  assert.ok(tekan.skalaIkon < tekan.skalaTombol && tekan.skalaTombol < tekan.skalaKartu, 'kontrol lebih kecil mengecil lebih dalam');
  assert.ok(tekan.lapisanTekan > tekan.lapisanHover && tekan.lapisanHover > 0, 'tekan lebih terlihat dari hover');
  assert.equal(durasi.standar, 200);
  assert.deepEqual([...tema.gerak.kurva.standar], [0.2, 0, 0, 1]);
});

test('token ukuran: maskot di kepala halaman lebih ringkas, tetap terbaca (>= 48) dan hero lebih besar dari ringkas', () => {
  const { ukuran } = tema;
  assert.ok(ukuran.maskotRingkas >= 48 && ukuran.maskotHero > ukuran.maskotRingkas);
  assert.ok(ukuran.maskotHero <= 140, 'kepala Arah Saya tidak lagi memakan sepertiga layar 844 pt');
  assert.equal(ukuran.sentuhMin, 48, 'target sentuh tidak dikecilkan demi kepadatan');
});

// ---------------------------------------------------------------------------------------------
test('Sentuh: sumber umpan tunggal. Cincin fokus hanya dari papan ketik, transisi web, skala dan lapisan lewat native driver', () => {
  const src = tanpaKomentar(baca('components/v2/Sentuh.tsx'));
  assert.match(src, /onFocus=\{\(e: unknown\) => setFokus\(fokusTerlihat\(e as \{ target\?: unknown; currentTarget\?: unknown \}, Platform\.OS === 'web'\)\)\}/);
  assert.match(src, /onBlur=\{\(\) => setFokus\(false\)\}/);
  assert.doesNotMatch(src, /onFocus=\{\(\) => setFokus\(true\)\}/, 'fokus tidak boleh menyala karena ketukan (akar kotak statis)');
  assert.match(src, /transitionProperty: 'background-color, border-color, box-shadow, color'/);
  assert.match(src, /if \(!gerakBoleh\(kurangiGerak\)\)/);
  assert.match(src, /useNativeDriver: NATIVE/);
  // Lapisan keadaan tidak menangkap sentuhan dan disembunyikan dari pembaca layar.
  assert.match(src, /pointerEvents="none"/);
  assert.match(src, /aria-hidden=\{Platform\.OS === 'web' \? true : undefined\}/);
  // Lapisan di atas isi, supaya tetap terlihat pada gradasi dan gambar.
  assert.ok(src.indexOf("typeof children === 'function'") < src.indexOf('pointerEvents="none"'));
});

test('komponen gerak baru: tunduk pada Kurangi gerakan, tanpa putaran tanpa henti, tanpa angka gaya mentah', () => {
  // UX Refinement 02: KelinciReaksi dihapus (kelinci di kepala halaman yang bereaksi, bukan kelinci kedua di isi).
  for (const rel of ['Lipat', 'KotakCentang', 'Percik', 'PanahLipat']) {
    const src = baca(`components/v2/${rel}.tsx`);
    assert.match(src, /useKurangiGerak\(\)/, rel);
    assert.match(src, /gerakBoleh\(kurangiGerak\)/, rel);
    assert.doesNotMatch(src, /Animated\.loop/, `${rel}: gerak tanpa henti`);
    assert.doesNotMatch(tanpaKomentar(src), /#[0-9a-fA-F]{3,8}\b|rgba?\(/, `${rel}: warna mentah`);
  }
  // Lipat dan KotakCentang punya cabang tegas untuk Kurangi gerakan (berganti seketika).
  assert.match(baca('components/v2/Lipat.tsx'), /if \(!gerakBoleh\(kurangiGerak\)\) \{\s*progres\.setValue/);
  assert.match(baca('components/v2/KotakCentang.tsx'), /if \(!gerakBoleh\(kurangiGerak\)\)/);
  // Percik tidak dipasang sama sekali bila gerak dikurangi, dan nilai awal tidak memicu percikan.
  const percik = baca('components/v2/Percik.tsx');
  assert.match(percik, /if \(!gerakBoleh\(kurangiGerak\)\) return null;/);
  assert.match(percik, /if \(pemicu === awal\.current\) return;/);
  assert.match(baca('components/v2/index.ts'), /export \{ Lipat \}[\s\S]*export \{ PanahLipat \}[\s\S]*export \{ Percik \}/);
});

test('Lipat: isi yang tertutup tidak dipasang (tidak terjangkau papan ketik dan pembaca layar)', () => {
  const src = tanpaKomentar(baca('components/v2/Lipat.tsx'));
  assert.match(src, /if \(fase === 'tutup'\) return null;/);
});

// ---------------------------------------------------------------------------------------------
test('Arah Saya: tujuan terbuka di halaman, langkah berikutnya satu-satunya permukaan berwarna; ubin persegi diganti daftar pintasan', () => {
  // UX Refinement 02 menggantikan `PanelFokus` (panel gelap berisi tujuan dan langkah) dengan `BlokTujuan` terbuka
  // dan jejak progres; satu-satunya permukaan berwarna penuh tetap aksi utama. Jalur dan isi batang `padaAksen`
  // ikut hilang karena tidak ada lagi batang di atas latar aksen.
  const ui = tanpaKomentar(baca('components/screens/v2/ArahSayaUI.tsx'));
  const layar = tanpaKomentar(baca('components/screens/v2/ArahSayaV2.tsx'));
  assert.match(ui, /export function BlokTujuan\(/);
  assert.doesNotMatch(ui, /export function PanelFokus\(/);
  assert.match(ui, /export function DaftarPintas\(/);
  assert.match(ui, /export function BarisPintas\(/);
  assert.doesNotMatch(ui, /export function UbinPintas/);
  assert.doesNotMatch(layar, /UbinPintas|barisUbin/);
  assert.match(layar, /<BlokTujuan\b/);
  assert.match(layar, /<BilahProgres bentuk="jejak"/);
  assert.match(layar, /<DaftarPintas>/);
  // Langkah berikutnya tetap satu-satunya kartu berwarna penuh.
  assert.equal((layar.match(/varian="utama"/g) || []).length, 1);
  // "Alat belajar" membuka dengan gerak dan tetap berada di balik saklarnya.
  assert.match(layar, /\{SAKLAR\.alatBelajar \? \([\s\S]*<Lipat terbuka=\{alatTerbuka\}[\s\S]*ALAT_BELAJAR_V2\.map/);
});

test('Arah Saya: sapaan tetap satu h1, kepala hero lebih ringkas daripada sebelumnya', () => {
  const layar = baca('components/screens/v2/ArahSayaV2.tsx');
  assert.equal((layar.match(/varian="hero"/g) || []).length, 1);
  assert.ok(tema.ukuran.maskotHero <= 136);
});

test('Langkah Saya: aksi sekunder di balik tombol opsi, tanpa teks baru; percikan hanya untuk penyelesaian baru', () => {
  const src = baca('components/screens/v2/LangkahSayaV2.tsx');
  const baris = src.slice(src.indexOf('function BarisLangkahV2'), src.indexOf('function BagianDitundaV2'));
  // Nama tombol opsi disusun dari teks yang sudah ada ("Tunda / Hapus: <judul>"): tidak ada salinan baru yang perlu disetujui.
  assert.match(baris, /label=\{`\$\{TEKS_LANGKAH_SAYA\.tunda\} \/ \$\{TEKS_LANGKAH_SAYA\.hapus\}: \$\{butir\.judul\}`\}/);
  assert.match(baris, /<Lipat terbuka=\{aksiTampil\} nativeID=\{idAksi\}>/);
  // Konfirmasi hapus membuka bagian itu sendiri, dan pengelolaan fokus lama tetap punya sasarannya.
  assert.match(baris, /const aksiTampil = aksiTerbuka \|\| mintaKonfirmasi;/);
  assert.match(baris, /nativeID=\{`tombol-hapus-\$\{butir\.id\}`\}/);
  assert.match(baris, /nativeID=\{`konf-batal-\$\{butir\.id\}`\}/);
  assert.match(baris, /label=\{labelHapusButirPribadi\(butir\.judul\)\}/);
  // Percikan: hanya saat berubah dari belum menjadi sudah selesai.
  assert.match(baris, /if \(tercentang && !sebelum\.current\) setPemicu\(\(n\) => n \+ 1\);/);
  assert.match(baris, /<KotakCentang dicentang=\{tercentang\} \/>/);
  assert.match(baris, /<Percik pemicu=\{pemicu\} \/>/);
  // Semua selesai: kelinci di kepala halaman memegang piala (UX Refinement 02, satu pendamping), dan kabarnya tetap teks.
  assert.match(src, /pose=\{data\.progres\.status === 'selesai' \? 'piala' : 'membaca'\}/);
  assert.doesNotMatch(src, /KelinciReaksi/);
  assert.match(src, /TEKS_LANGKAH_SAYA\.lencanaSelesai/);
  assert.doesNotMatch(src, /line-through/);
});

test('Jejak Waktu dan Detail Bidang: bagian yang dapat dilipat bergerak lewat Lipat, id aria-controls tetap ada', () => {
  const jejak = baca('components/screens/v2/JejakWaktuV2.tsx');
  assert.match(jejak, /<Lipat terbuka=\{lewatTerbuka\} nativeID="daftar-sudah-lewat-v2">/);
  assert.match(jejak, /<Lipat terbuka=\{perjalananTerbuka\} nativeID="daftar-perjalanan-waktu-v2">/);
  assert.match(jejak, /kontrole="daftar-perjalanan-waktu-v2"/);
  const bidang = baca('components/screens/v2/BidangV2.tsx');
  assert.match(bidang, /<Lipat terbuka=\{terbuka\} nativeID=\{idRincian\}>/);
  assert.match(bidang, /kontrole=\{idRincian\}/);
  const ui = baca('components/screens/v2/JelajahUI.tsx');
  assert.match(ui, /<Lipat terbuka=\{terbuka\} nativeID=\{idIsi\}>/);
  assert.match(ui, /kontrole=\{idIsi\}/);
});

test('Jelajah dan Detail Bidang: tiga jalur tetap setara (satu gaya baris yang sama untuk ketiganya)', () => {
  const bidang = baca('components/screens/v2/BidangV2.tsx');
  assert.match(bidang, /bidang\.jalur\.map\(\(j, indeks\) =>/);
  // Tidak ada percabangan gaya per id jalur di daftar jalur.
  const daftar = bidang.slice(bidang.indexOf('bidang.jalur.map((j, indeks)'), bidang.indexOf('T.tentangJudul'));
  assert.doesNotMatch(daftar, /j\.id === '/);
  const ui = baca('components/screens/v2/JelajahUI.tsx');
  const sampul = ui.slice(ui.indexOf('if (!lebar) {'), ui.indexOf('const aksi = ('));
  assert.match(sampul, /jalur\.map\(\(j\) => \(/);
  assert.doesNotMatch(sampul, /j\.id === '/);
});

test('bar tab dan app bar memakai umpan Sentuh, bukan salinan skala dan redup sendiri', () => {
  for (const rel of ['components/screens/v2/TabBarV2.tsx', 'components/screens/v2/AppBarV2.tsx']) {
    const src = tanpaKomentar(baca(rel));
    assert.doesNotMatch(src, /opacity: 0\.9, transform: .*SKALA_TEKAN/, `${rel}: umpan tekan ganda`);
  }
  // App bar: tombol ikon memakai halo `ikon` milik Sentuh.
  assert.match(tanpaKomentar(baca('components/screens/v2/AppBarV2.tsx')), /tekan="ikon"/);
  // UX Refinement 02: item tab berisi ikon dan label, jadi halo terpusat di sel akan jatuh di antara keduanya. Sentuh
  // dimatikan umpannya (`tanpa`) dan kapsul ikon (PilIkon) yang menerima keadaan tekan/hover memakai angka token yang sama.
  const tab = tanpaKomentar(baca('components/screens/v2/TabBarV2.tsx'));
  assert.match(tab, /tekan="tanpa"/);
  assert.match(tab, /gerak\.tekan\.lapisanTekan/);
  assert.match(tab, /gerak\.tekan\.skalaIkon/);
});

test('berkas baru UX Refinement 01 tanpa HEX, warna mentah, dan em dash', () => {
  for (const rel of [
    'components/v2/Lipat.tsx', 'components/v2/KotakCentang.tsx', 'components/v2/Percik.tsx', 'components/v2/PanahLipat.tsx',
    'lib/umpanSentuh.ts',
  ]) {
    const kode = tanpaKomentar(baca(rel));
    assert.doesNotMatch(kode, /#[0-9a-fA-F]{3,8}\b/, `${rel}: HEX`);
    assert.doesNotMatch(kode, /rgba?\(/, `${rel}: warna mentah`);
    assert.doesNotMatch(kode, /\u2014/, `${rel}: em dash`);
  }
});
