'use strict';
// UX Refinement 02 ("Seamless Companion"): halaman sebagai satu komposisi. Menjaga hal-hal yang tidak terlihat dari
// tangkapan layar: watak umpan tekan per bentuk, wordmark tanpa kapsul yang tetap terbaca, transisi halaman yang
// tidak memudarkan langit/app bar/bilah tab, satu pohon `Lipat`, satu pendamping, dan keputusan komposisi Jalur Saya
// serta Jejak Waktu yang tidak boleh hilang diam-diam. Pengujian perilaku nyata di peramban ada di docs/ux-refinement-02.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { muatModulApp } = require('./muat-ts-app');

const AKAR = path.join(__dirname, '..', '..');
const baca = (rel) => fs.readFileSync(path.join(AKAR, rel), 'utf8').replace(/\r\n/g, '\n');
const tanpaKomentar = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');

const { watakTekan, jedaUmpanTekan, sisaTampilUmpan, tanpaSudut } = muatModulApp('lib/umpanSentuh');
const { ragamPeristiwa, IKON_JALUR_V2 } = muatModulApp('lib/riwayatPerjalanan');
const tema = muatModulApp('theme/v2/index');

// ---------------------------------------------------------------------------------------------
// Umpan tekan mengikuti bentuk yang terlihat
test('watakTekan: permukaan lebar tidak pernah mengecil, baris tidak berkotak, ikon berbulatan halo', () => {
  assert.deepEqual(watakTekan('kartu'), { lapisan: 'kontrol', skala: 'tanpa', redam: false });
  assert.deepEqual(watakTekan('tombol'), { lapisan: 'kontrol', skala: 'tombol', redam: false });
  assert.deepEqual(watakTekan('ikon'), { lapisan: 'halo', skala: 'ikon', redam: false });
  assert.deepEqual(watakTekan('baris'), { lapisan: 'tanpa', skala: 'tanpa', redam: true });
  assert.deepEqual(watakTekan('bebas'), { lapisan: 'tanpa', skala: 'bebas', redam: false });
  assert.deepEqual(watakTekan('tanpa'), { lapisan: 'tanpa', skala: 'tanpa', redam: false });
  for (const jenis of ['kartu', 'baris']) {
    assert.equal(watakTekan(jenis).skala, 'tanpa', `${jenis}: permukaan lebar dan baris panjang tidak mengecil saat ditekan`);
  }
  assert.equal(watakTekan('baris').lapisan, 'tanpa', 'baris dan tautan tanpa permukaan tidak mendapat persegi berwarna');
});

test('jedaUmpanTekan dan sisaTampilUmpan: layar sentuh menunggu sebelum menyorot, tekan singkat tetap terlihat sekilas', () => {
  assert.equal(jedaUmpanTekan(true, true, 70), 70, 'web dengan penunjuk kasar: jeda supaya gulir tidak berkedip');
  assert.equal(jedaUmpanTekan(true, false, 70), 0, 'mouse: langsung');
  assert.equal(jedaUmpanTekan(false, true, 70), 0, 'perangkat bawaan memakai perilaku sistem');
  assert.equal(sisaTampilUmpan(1000, 1010, 80), 70);
  assert.equal(sisaTampilUmpan(1000, 1200, 80), 0);
  assert.equal(sisaTampilUmpan(1000, 1080, 80), 0);
});

test('tanpaSudut: kontrol bersudut tidak pernah dianggap baris persegi', () => {
  assert.equal(tanpaSudut({ borderRadius: 16 }), false);
  assert.equal(tanpaSudut({ borderTopLeftRadius: 8 }), false);
  assert.equal(tanpaSudut({ minHeight: 48 }), true);
});

test('skalaTekanUntukLebar: tombol selebar layar nyaris tidak mengecil, tombol kecil tetap sebesar skala dasar, lebar tak dikenal aman', () => {
  const { skalaTekanUntukLebar } = muatModulApp('lib/umpanSentuh');
  const { skalaTombol, susutMaks } = tema.gerak.tekan;
  assert.ok(susutMaks > 0 && susutMaks <= 6, 'batas susut kecil dalam pt');
  const lebarPenuh = 324;
  const skalaPenuh = skalaTekanUntukLebar(skalaTombol, lebarPenuh, susutMaks);
  assert.ok(lebarPenuh * (1 - skalaPenuh) <= susutMaks + 1e-9, 'susut mendatar total tidak melebihi batas');
  assert.ok(skalaPenuh > skalaTombol, 'lebih sedikit mengecil daripada persentase tetap');
  assert.equal(skalaTekanUntukLebar(skalaTombol, 100, susutMaks), skalaTombol, 'tombol kecil memakai skala dasar');
  assert.equal(skalaTekanUntukLebar(skalaTombol, 0, susutMaks), skalaTombol, 'lebar belum diketahui');
  assert.equal(skalaTekanUntukLebar(skalaTombol, Number.NaN, susutMaks), skalaTombol);
  let sebelum = 0;
  for (const w of [48, 96, 132, 190, 324, 358, 1000]) {
    const v = skalaTekanUntukLebar(skalaTombol, w, susutMaks);
    assert.ok(v >= sebelum && v <= 1, `monoton dan tidak melebihi 1 (lebar ${w})`);
    sebelum = v;
  }
});

test('Ubin jalur belum terpilih: tekan dan hover memperlihatkan permukaan yang akan ia jadi, bukan bayangan gelap berbentuk kotak', () => {
  const t = tema.gerak.tekan;
  assert.ok(t.lapisanPermukaanTekan > t.lapisanPermukaanHover && t.lapisanPermukaanHover > t.lapisanTekan, 'permukaan hampir sewarna latar, jadi lebih pekat dari lapisan tonal');
  assert.ok(t.lapisanPermukaanTekan <= 1);
  const sentuh = tanpaKomentar(baca('components/v2/Sentuh.tsx'));
  assert.match(sentuh, /lapisan === 'permukaan' \? warna\.permukaan/);
  assert.match(sentuh, /skalaTekanUntukLebar\(SKALA\.tombol, lebarKontrol\.current, gerak\.tekan\.susutMaks\)/);
  assert.match(sentuh, /onLayout=\{/);
  const jalur = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  assert.match(jalur, /lapisan=\{kartu\.dipilih \? 'aksen' : 'permukaan'\}/);
});

test('Sentuh: teks tidak terseleksi saat tekan-seret, sorotan ketuk milik peramban dimatikan, jeda layar sentuh ada', () => {
  const src = tanpaKomentar(baca('components/v2/Sentuh.tsx'));
  assert.match(src, /userSelect: 'none'/);
  assert.match(src, /WebkitTapHighlightColor: warna\.transparan/);
  // Nilainya harus persis `jeda` (diikuti koma atau kurung kurawal). Pernyataan lama `/delayPressIn: jeda/` juga cocok dengan
  // `delayPressIn: jeda > 0 ? jeda : undefined`, yang untuk mouse (jeda 0) menghasilkan `undefined`, lalu RNW memakai 50 ms.
  // Celah itu ditemukan saat memeriksa mutasi (UX Refinement 02) dan ditutup di sini.
  assert.match(src, /delayPressIn: jeda\s*[,}]/);
  // react-native-web memakai 50 ms bila `delayPressIn` tidak diisi (PressResponder.DEFAULT_PRESS_DELAY_MS): umpan tekan
  // mouse baru terlihat ~90 ms sesudah klik. Prop harus selalu diisi (0 untuk mouse), tidak boleh bersyarat.
  assert.doesNotMatch(src, /jeda > 0 \? \{ delayPressIn/);
  assert.doesNotMatch(src, /\.\.\.\(jeda/);
  assert.doesNotMatch(src, /delayPressIn: jeda\s*[>?|&]/);
  assert.doesNotMatch(src, /Pressable\s+as/);
  // Semua `<Sentuh>` di layar dan komponen v2 tetap berlabel dan berperan (aturan lama, dijaga lagi).
  for (const rel of ['components/screens/v2/JalurSayaV2.tsx', 'components/screens/v2/JejakWaktuV2.tsx', 'components/screens/v2/GarisWaktuV2.tsx']) {
    const kode = tanpaKomentar(baca(rel));
    for (const m of kode.matchAll(/<Sentuh\b([\s\S]*?)>/g)) {
      assert.match(m[1], /peran=/, `${rel}: <Sentuh> tanpa peran`);
      assert.match(m[1], /label=/, `${rel}: <Sentuh> tanpa label`);
    }
  }
});

// ---------------------------------------------------------------------------------------------
// Wordmark: transparan di mode terang, tanpa kapsul, tetap terbaca (VIS03-02 tidak kembali)
function dekodePng(buf) {
  let pos = 8;
  let w = 0;
  let h = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const tipe = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (tipe === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      assert.equal(data[8], 8, 'kedalaman 8 bit');
      assert.equal(data[9], 6, 'RGBA');
      assert.equal(data[12], 0, 'tanpa interlace');
    } else if (tipe === 'IDAT') idat.push(data);
    pos += 12 + len;
  }
  const mentah = zlib.inflateSync(Buffer.concat(idat));
  const bpp = 4;
  const stride = w * bpp;
  const keluar = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = mentah[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? keluar[y * stride + x - bpp] : 0;
      const b = y > 0 ? keluar[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? keluar[(y - 1) * stride + x - bpp] : 0;
      let v = mentah[y * (stride + 1) + 1 + x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      keluar[y * stride + x] = v & 255;
    }
  }
  return { w, h, px: keluar };
}
const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminans = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const hexKeRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const kontras = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
function kontrasPiksel(png, latarHex) {
  const [lr, lg, lb] = hexKeRgb(latarHex);
  const lLatar = luminans(lr, lg, lb);
  const nilai = [];
  for (let i = 0; i < png.px.length; i += 4) {
    if (png.px[i + 3] < 230) continue; // tepi anti-alias bukan huruf utuh
    nilai.push(kontras(luminans(png.px[i], png.px[i + 1], png.px[i + 2]), lLatar));
  }
  nilai.sort((a, b) => a - b);
  return { n: nilai.length, median: nilai[Math.floor(nilai.length / 2)], p10: nilai[Math.floor(nilai.length * 0.1)] };
}
const hitungOpak = (png) => {
  let n = 0;
  for (let i = 3; i < png.px.length; i += 4) if (png.px[i] >= 230) n++;
  return n;
};

test('Wordmark mode terang: varian transparan terbaca di app bar, kepala beranda, dan halaman (>= 4,5:1 untuk huruf)', () => {
  const terang = dekodePng(fs.readFileSync(path.join(AKAR, 'assets/logo/lanjut-wordmark-trimmed-terang.png')));
  const latar = {
    'app bar': tema.warnaTerang.kepalaAtas,
    'kepala beranda atas': tema.warnaTerang.kepalaBerandaAtas,
    'kepala beranda bawah': tema.warnaTerang.kepalaBerandaBawah,
    halaman: tema.warnaTerang.halaman,
  };
  for (const [nama, hex] of Object.entries(latar)) {
    const k = kontrasPiksel(terang, hex);
    assert.ok(k.n > 1000, `${nama}: ada cukup piksel huruf`);
    assert.ok(k.median >= 4.5, `${nama}: kontras huruf ${k.median.toFixed(2)}:1 harus >= 4,5:1`);
    assert.ok(k.p10 >= 3, `${nama}: bahkan huruf "L" paling terang tetap >= 3:1 (teks besar), dapat ${k.p10.toFixed(2)}`);
  }
});

test('Wordmark: aset putih resmi memang tidak terbaca di terang (alasan varian), dan bentuknya sama persis dengan varian', () => {
  const putih = dekodePng(fs.readFileSync(path.join(AKAR, 'assets/logo/lanjut-wordmark-trimmed.png')));
  const terang = dekodePng(fs.readFileSync(path.join(AKAR, 'assets/logo/lanjut-wordmark-trimmed-terang.png')));
  assert.equal(putih.w, terang.w);
  assert.equal(putih.h, terang.h);
  const k = kontrasPiksel(putih, tema.warnaTerang.kepalaAtas);
  assert.ok(k.median < 3, `aset putih di app bar terang hanya ${k.median.toFixed(2)}:1; itu sebabnya varian ini diusulkan`);
  const a = hitungOpak(putih);
  const b = hitungOpak(terang);
  assert.ok(Math.abs(a - b) / a < 0.01, `siluet sama: ${a} vs ${b} piksel opak`);
});

test('Wordmark: tidak ada kapsul warna tua di mana pun; mode gelap tetap memakai aset resmi putih', () => {
  const warna = baca('theme/v2/warna.ts');
  assert.doesNotMatch(warna, /badgeLogo/);
  for (const rel of [
    'components/screens/v2/AppBarV2.tsx',
    'components/screens/v2/SidebarV2.tsx',
    'components/screens/v2/AppShellV2.tsx',
    'components/screens/v2/LangitMasukV2.tsx',
    'components/layout/PembukaKelinci.tsx',
  ]) {
    assert.doesNotMatch(tanpaKomentar(baca(rel)), /badgeLogo|s\.kapsul|kapsulWordmark/, `${rel}: kapsul wordmark kembali`);
  }
  const aset = tanpaKomentar(baca('components/v2/aset.ts'));
  assert.match(aset, /gelap: gambar\(require\('\.\.\/\.\.\/assets\/lanjut-wordmark\.png'\)/);
  assert.match(aset, /terang: gambar\(require\('\.\.\/\.\.\/assets\/lanjut-wordmark-terang\.png'\)/);
  assert.match(aset, /export function wordmarkUntukMode\(mode: 'terang' \| 'gelap', ringkas = false\)/);
  assert.match(tanpaKomentar(baca('components/screens/v2/AppBarV2.tsx')), /source=\{wordmarkUntukMode\(mode\)\}/);
});

// ---------------------------------------------------------------------------------------------
// Transisi halaman: hanya yang berganti yang bergerak
test('Transisi halaman: lembar masuk, langit/app bar/bilah tab diam, mulai setelah bingkai berat, kurangi gerakan seketika', () => {
  const masuk = tanpaKomentar(baca('components/screens/v2/MasukHalaman.tsx'));
  assert.match(masuk, /export const MasukHalamanKonteks = createContext<Animated\.Value \| null>\(null\)/);
  assert.match(masuk, /const JARAK_MASUK = 6;/);
  assert.match(masuk, /export function gayaMasuk\(/);
  assert.match(masuk, /export function useMasukHalaman\(/);
  for (const nama of ['tandaiPindahHalaman', 'tandaiMasukSelesai', 'halamanSedangMasuk']) {
    assert.match(masuk, new RegExp(`export function ${nama}\\(`));
  }

  const bar = tanpaKomentar(baca('components/screens/v2/AppBarV2.tsx'));
  const hook = bar.slice(bar.indexOf('function useTransisiHalaman'));
  assert.match(hook, /useLayoutEffect\(/, 'nilai awal 0 harus terpasang sebelum cat pertama, bukan sesudahnya');
  assert.match(hook, /if \(!gerakBoleh\(kurangiGerak\)\) \{\s*nilai\.setValue\(1\);\s*tandaiMasukSelesai\(\);\s*return;\s*\}/);
  assert.match(bar, /const BINGKAI_SEHAT = 26;/);
  assert.match(bar, /const MAKS_TUNGGU_BINGKAI = 8;/);
  assert.match(hook, /requestAnimationFrame/);
  assert.match(hook, /cancelAnimationFrame/);

  const shell = tanpaKomentar(baca('components/screens/v2/AppShellV2.tsx'));
  assert.match(shell, /const masukDiLembar = RUTE_LANGIT\.has\(pathname\);/);
  assert.match(shell, /<MasukHalamanKonteks\.Provider value=\{masukDiLembar \? muncul : null\}>/);
  assert.match(shell, /!masukDiLembar && gayaMasuk\(muncul\)/);

  const ui = tanpaKomentar(baca('components/screens/v2/ArahSayaUI.tsx'));
  assert.match(ui, /const masuk = useMasukHalaman\(\);/);
  assert.match(ui, /if \(!boleh \|\| halamanSedangMasuk\(\)\) \{\s*nilai\.setValue\(1\);\s*return;\s*\}/, 'Muncul tidak menumpuk pada transisi halaman');
});

test('Lipat: satu pohon elemen di semua fase (tidak ada pemasangan ulang di ujung animasi), tanpa loop', () => {
  const src = tanpaKomentar(baca('components/v2/Lipat.tsx'));
  assert.equal((src.match(/<Animated\.View/g) ?? []).length, 1, 'satu pembungkus, bukan Animated.View untuk gerak dan View untuk diam');
  assert.equal((src.match(/onLayout=\{ukur\}/g) ?? []).length, 1);
  assert.match(src, /if \(fase === 'tutup'\) return null;/);
  assert.doesNotMatch(src, /Animated\.loop/);
  assert.match(src, /if \(!gerakBoleh\(kurangiGerak\)\) \{\s*progres\.setValue\(terbuka \? 1 : 0\);/);
});

test('Percik: satu cincin pada kotak centang (bukan enam titik warna-warni), tanpa loop, tidak berjalan saat kurangi gerakan', () => {
  const src = tanpaKomentar(baca('components/v2/Percik.tsx'));
  assert.equal((src.match(/<Animated\.View/g) ?? []).length, 1);
  assert.match(src, /borderColor: warna\.aksen/);
  assert.match(src, /if \(!gerakBoleh\(kurangiGerak\)\) return null;/);
  assert.match(src, /if \(pemicu === awal\.current\) return;/);
  assert.doesNotMatch(src, /Animated\.loop|\.map\(/);
});

test('Satu pendamping: panel kelinci kedua dihapus; kelinci di kepala yang melompat sekali dan memegang piala', () => {
  assert.equal(fs.existsSync(path.join(AKAR, 'components/v2/KelinciReaksi.tsx')), false);
  assert.doesNotMatch(tanpaKomentar(baca('components/v2/index.ts')), /KelinciReaksi/);
  const lembar = tanpaKomentar(baca('components/screens/v2/HalamanLangit.tsx'));
  assert.match(lembar, /function KelinciKepala\(/);
  assert.match(lembar, /if \(!gerakBoleh\(kurangiGerak\)\)/);
  assert.doesNotMatch(lembar, /Animated\.loop/);
});

// ---------------------------------------------------------------------------------------------
// Jalur Saya: satu pita, tiga jalur setara, lebar bingkai tetap
test('Jalur Saya: tiga jalur berbagi satu pita dan satu komponen ubin, tanpa percabangan per id jalur', () => {
  const src = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  assert.match(src, /s\.pita,\s*\{ backgroundColor: warna\.permukaanLembut \}/);
  assert.match(src, /pita: \{\s*borderRadius: radius\.hero,/);
  const ubin = src.match(/function UbinPilihanJalurV2\([\s\S]*?\n\}\n/)[0];
  assert.doesNotMatch(ubin, /idJalur === ['"]/, 'tidak ada gaya khusus per jalur');
  assert.doesNotMatch(src, /kartu\.idJalur === ['"]/);
  // Ketiganya memakai satu peta objek dan satu peta ikon yang sama (kesetaraan Melanjutkan, Bekerja, Wirausaha).
  assert.deepEqual(IKON_JALUR_V2, { bekerja: 'karier', melanjutkan: 'pendidikan', wirausaha: 'usaha' });
  assert.equal(new Set(Object.values(IKON_JALUR_V2)).size, 3, 'tiga ikon berbeda, satu per jalur');
});

test('Jalur Saya: lebar bingkai ubin dan pil tetap di semua keadaan (memilih tidak menggeser isi), tanpa padding penyeimbang', () => {
  const src = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  const ubin = src.match(/function UbinPilihanJalurV2\([\s\S]*?\n\}\n/)[0];
  assert.doesNotMatch(ubin, /borderWidth:/, 'lebar bingkai ubin tidak berganti menurut pilihan');
  assert.doesNotMatch(ubin, /padding: kartu\.dipilih/);
  assert.match(ubin, /borderColor: kartu\.dipilih \? warna\.aksen : warna\.transparan/);
  assert.match(src, /\n  ubin: \{\s*borderRadius: radius\.besar,\s*borderWidth: garis\.fokus,/);
  // Ruang baris "Dipilih" tetap ada saat belum dipilih, jadi tinggi ubin sama.
  assert.match(ubin, /<View style=\{s\.ruangStatus\} \/>/);
  const pil = src.match(/function PilihanRadioKecilV2\([\s\S]*?\n\}\n/)[0];
  assert.doesNotMatch(pil, /borderWidth:/);
  assert.match(src, /\n  pil: \{[^}]*borderWidth: garis\.tipis/);
  assert.match(pil, /tekan="tombol"/);
});

test('Jalur Saya: Panduan satu bentuk dengan ubin (tanpa garis pemisah), umpan tekan memeluk bentuk, bukan persegi', () => {
  const src = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  const ubin = src.match(/function UbinPilihanJalurV2\([\s\S]*?\n\}\n/)[0];
  assert.match(ubin, /tekan="kartu"/);
  assert.match(ubin, /tekan="baris"/);
  assert.doesNotMatch(ubin, /ditekan|hover/, 'tidak ada pergantian latar buatan tangan; Sentuh yang menyorot');
  const panduan = src.match(/\n  panduanUbin: \{([^}]*)\}/)[1];
  assert.doesNotMatch(panduan, /borderTopWidth/);
  assert.match(panduan, /position: 'absolute'/);
  assert.match(panduan, /minHeight: ukuran\.sentuhMin/);
});

test('Jalur Saya: tujuan dan pembuka-lipat terbuka (bukan kotak), jejak langkah di tujuan, riwayat memakai garis waktu', () => {
  const src = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  assert.match(src, /<JejakProgres selesai=\{ringkasLangkah\.selesai\} total=\{ringkasLangkah\.total\} \/>/);
  assert.match(src, /<JejakProgres selesai=\{0\} total=\{0\} \/>/, 'belum ada tujuan: jalan kosong menuju bendera');
  assert.match(src, /<Lipat terbuka=\{perjalananTerbuka\} nativeID="daftar-perjalanan-v2">/);
  assert.match(src, /<Lipat terbuka=\{arsipTerbuka\} nativeID="daftar-arsip-tujuan-v2">/);
  assert.match(src, /kontrole="daftar-perjalanan-v2"/);
  assert.match(src, /kontrole="daftar-arsip-tujuan-v2"/);
  assert.match(src, /return <GarisWaktuV2 butir=\{butir\} \/>;/);
  assert.doesNotMatch(src, /perjalananWadah|peristiwaBaris|lencanaStatus|kartuTujuanKosong/);
  // Satu tombol berbingkai per tujuan: Langkah. Ubah dan Pilih jalur ini menjadi tautan.
  assert.match(src, /varian="teks"\s+label=\{T\.ubahTujuan\}/);
  assert.match(src, /varian="sekunder"\s+label=\{T\.aksiLangkah\}/);
  // Menu aksi lain membuka tepat di bawah barisnya, dan semua id fokus lama tetap ada.
  for (const id of ['idAksiLain', 'idTercapaiBtn', 'idHentikanBtn', 'idBatalKonf', 'idRiwayat']) {
    assert.match(src, new RegExp(`\\b${id}\\b`));
  }
});

test('Tulis Tujuan: pilihan jalur memakai ikon jalur yang sama dengan ubin, jalurAwal tetap lewat mekanisme yang ada', () => {
  const src = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  assert.match(src, /ikon=\{IKON_PER_JALUR\[j\.id\] \?\? 'jalur'\}/);
  assert.match(src, /jalurAwalSah\(jalurAwal, daftarJalur\)/);
  const form = src.slice(src.indexOf('export function FormTujuanV2'), src.indexOf('function ModalPanduanJalurV2'));
  assert.match(form, /tekan="baris"/, 'baris prioritas tanpa kotak berbingkai');
  assert.doesNotMatch(form, /ditekan|hover/);
  assert.match(src, /barisCheckboxForm: \{[^}]*borderRadius: radius\.sedang/);
});

// ---------------------------------------------------------------------------------------------
// Garis waktu terpadu dan Jejak Waktu
test('ragamPeristiwa: setiap jenis peristiwa punya ikon dan nada; jenis tak dikenal tetap tampil sebagai simpul netral', () => {
  assert.deepEqual(ragamPeristiwa('langkah_selesai'), { ikon: 'centang', nada: 'sukses' });
  assert.deepEqual(ragamPeristiwa('tujuan_tercapai'), { ikon: 'piala', nada: 'sukses' });
  assert.deepEqual(ragamPeristiwa('tujuan_dibuat'), { ikon: 'bendera', nada: 'aksen' });
  assert.deepEqual(ragamPeristiwa('tujuan_diperbarui'), { ikon: 'bendera', nada: 'aksen' });
  assert.deepEqual(ragamPeristiwa('tujuan_ditinggalkan'), { ikon: 'bendera', nada: 'netral' });
  assert.deepEqual(ragamPeristiwa('jalur_dijeda'), { ikon: 'jeda', nada: 'netral' });
  assert.deepEqual(ragamPeristiwa('jalur_ditinggalkan'), { ikon: 'jeda', nada: 'netral' });
  assert.deepEqual(ragamPeristiwa('jalur_selesai'), { ikon: 'centang', nada: 'sukses' });
  // Memilih jalur: ikon jalurnya sendiri, setara untuk ketiganya.
  assert.deepEqual(ragamPeristiwa('jalur_dipilih', 'melanjutkan'), { ikon: 'pendidikan', nada: 'aksen' });
  assert.deepEqual(ragamPeristiwa('jalur_dipilih', 'bekerja'), { ikon: 'karier', nada: 'aksen' });
  assert.deepEqual(ragamPeristiwa('jalur_dipilih', 'wirausaha'), { ikon: 'usaha', nada: 'aksen' });
  assert.deepEqual(ragamPeristiwa('jalur_dipilih', 'jalur-asing'), { ikon: 'jalur', nada: 'aksen' });
  assert.deepEqual(ragamPeristiwa('jalur_dipilih', null), { ikon: 'jalur', nada: 'aksen' });
  // Jenis baru dari server tidak boleh menghilangkan baris.
  for (const asing of ['jenis_baru', '', null, undefined]) {
    assert.deepEqual(ragamPeristiwa(asing), { ikon: 'jejak', nada: 'netral' });
  }
});

test('ragamPeristiwa: setiap jenis yang punya kalimat di teksPeristiwa juga punya ragam khusus (tidak jatuh ke netral diam-diam)', () => {
  const kalimat = baca('lib/jalurTujuan.ts');
  const jenis = [...kalimat.matchAll(/case '([a-z_]+)':/g)].map((m) => m[1]).filter((j) => /^(jalur|tujuan|langkah)_/.test(j));
  assert.ok(jenis.length >= 9, `jenis terbaca: ${jenis.join(', ')}`);
  for (const j of new Set(jenis)) {
    assert.notDeepEqual(ragamPeristiwa(j, 'bekerja'), { ikon: 'jejak', nada: 'netral' }, `${j} jatuh ke ragam bawaan`);
  }
});

test('GarisWaktuV2: satu rel, simpul berikon disembunyikan dari pembaca layar, daftar semantik, tanpa HEX dan kotak', () => {
  const asli = baca('components/screens/v2/GarisWaktuV2.tsx');
  const src = tanpaKomentar(asli);
  assert.match(src, /role="list"/);
  assert.match(src, /role="listitem"/);
  assert.match(src, /accessibilityElementsHidden/);
  assert.match(src, /importantForAccessibility="no-hide-descendants"/);
  assert.match(src, /aria-hidden/);
  assert.match(src, /ragamPeristiwa\(item\.jenis, item\.jalurId\)/);
  assert.doesNotMatch(asli, /#[0-9a-fA-F]{3,8}\b/);
  assert.ok(!asli.includes('\u2014'), 'tanpa em dash');
  assert.doesNotMatch(src, /borderWidth|Pressable|<Sentuh/, 'garis waktu bukan kotak dan bukan kontrol');
});

test('Jejak Waktu: perkembangan terbaru terbuka dan memakai garis waktu terpadu; jadwal lewat tetap terlipat; semua peristiwa tetap', () => {
  const src = tanpaKomentar(baca('components/screens/v2/JejakWaktuV2.tsx'));
  assert.match(src, /const \[perjalananTerbuka, setPerjalananTerbuka\] = useState\(true\);/);
  assert.match(src, /const \[lewatTerbuka, setLewatTerbuka\] = useState\(false\);/);
  assert.match(src, /<GarisWaktuV2 butir=\{data\.perjalananTerbaru\} \/>/);
  assert.match(src, /<Lipat terbuka=\{perjalananTerbuka\} nativeID="daftar-perjalanan-waktu-v2">/);
  assert.match(src, /<Lipat terbuka=\{terbuka\} nativeID=\{idRincian\}>/, 'rincian butir jadwal membuka lewat Lipat, bukan melompat');
  assert.match(src, /TEKS_JEJAK_WAKTU\.lencanaSegera/);
  assert.doesNotMatch(src, /kartuButir|lencanaSegera:|elevasi/, 'butir jadwal bukan kartu berbayangan');
  const hook = tanpaKomentar(baca('hooks/useJejakWaktuV2.ts'));
  assert.match(hook, /jenis: p\.jenis,\s*jalurId: p\.jalur_minat_id,/);
  assert.match(hook, /teks: teksPeristiwaAmanV2\(p, daftarJalur\)/, 'kalimat peristiwa tidak berubah');
  assert.match(hook, /\.slice\(0, 5\)/, 'tetap lima peristiwa terbaru');
});

// ---------------------------------------------------------------------------------------------
// Langkah Saya: keadaan kosong tidak mengulang tombol utama yang sudah ada di kepala
test('Langkah Saya: keadaan kosong tidak mengulang tombol utama yang sama dengan kepala, dan jalan kosong digambar', () => {
  const src = tanpaKomentar(baca('components/screens/v2/LangkahSayaV2.tsx'));
  assert.match(src, /const tombolKosongSendiri = labelTombolKosong !== TEKS_LANGKAH_SAYA\.tambahLangkah;/);
  assert.match(src, /<JejakProgres selesai=\{0\} total=\{0\} \/>/);
  assert.match(src, /pose=\{data\.progres\.status === 'selesai' \? 'piala' : 'membaca'\}/);
});

test('Tidak ada sisa pola lama: warna.badgeLogo, KelinciReaksi, dan pergantian latar buatan tangan pada baris tanpa sudut', () => {
  const dipindai = [];
  const telusur = (dir) => {
    for (const e of fs.readdirSync(path.join(AKAR, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) telusur(rel);
      else if (/\.(tsx?|ts)$/.test(e.name)) dipindai.push(rel);
    }
  };
  telusur('components');
  telusur('theme');
  for (const rel of dipindai) {
    const kode = tanpaKomentar(baca(rel));
    assert.doesNotMatch(kode, /KelinciReaksi|badgeLogo/, rel);
  }
  // Tema tetap lengkap: token baru UX-02 ada.
  assert.equal(tema.ukuran.halo, 40);
  assert.ok(tema.gerak.tekan.lapisanTekan > tema.gerak.tekan.lapisanHover);
  assert.ok(tema.ukuran.sentuhMin >= 44);
});
