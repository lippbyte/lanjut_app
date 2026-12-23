'use strict';
// LANJUT-REDESIGN-02 kelompok 1: pola Arah Saya 01D dipakai Langkah Saya, Jalur Saya, Tulis Tujuan, dan Jejak Waktu
// lewat satu kerangka (HalamanLangit). Menjaga yang tidak terlihat dari tangkapan layar.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const AKAR = path.join(__dirname, '..', '..');
const baca = (rel) => fs.readFileSync(path.join(AKAR, rel), 'utf8').replace(/\r\n/g, '\n');
const tanpaKomentar = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');

const LAYAR = {
  'components/screens/v2/LangkahSayaV2.tsx': 'membaca',
  'components/screens/v2/JalurSayaV2.tsx': 'eksplorasi',
  'components/screens/v2/JejakWaktuV2.tsx': 'folder',
};

test('ketiga layar tab memakai HalamanLangit dengan pose sendiri dan tanpa HeaderLayar lama', () => {
  for (const [rel, pose] of Object.entries(LAYAR)) {
    const src = tanpaKomentar(baca(rel));
    assert.match(src, /import \{ HalamanLangit, IlustrasiKosong \} from '\.\/HalamanLangit'/, rel);
    // UX Refinement 02: kelinci kepala Langkah Saya memegang piala saat semua langkah selesai, jadi posenya bersyarat.
    const bersyarat = rel.endsWith('LangkahSayaV2.tsx')
      ? /pose=\{data\.progres\.status === 'selesai' \? 'piala' : 'membaca'\}/
      : new RegExp(`pose="${pose}"`);
    assert.match(src, bersyarat, rel);
    assert.doesNotMatch(src, /<HeaderLayar/, rel);
  }
});

test('Tulis Tujuan: kepala langit tanpa kelinci, judul baru atau ubah; keadaan tidak siap tetap di dalam lembar', () => {
  const shell = tanpaKomentar(baca('components/screens/v2/AppShellV2.tsx'));
  const kembali = shell.match(/pakaiSidebar && judulAnak && RUTE_LANGIT\.has\(pathname\) \? \(([\s\S]+?)\) : pakaiSidebar/);
  assert.ok(kembali);
  assert.match(kembali[1], /onPress=\{kembaliAtas\}/);
  assert.doesNotMatch(kembali[1], /\{judulAnak\}/);
  const src = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  const tulis = src.slice(src.indexOf('export function TujuanTulisV2'), src.indexOf('export function KeadaanNonSiapV2'));
  assert.match(tulis, /const judul = id \? T\.formJudulUbah : T\.formJudulBaru/);
  assert.match(tulis, /<HalamanLangit judul=\{judul\}>/);
  assert.doesNotMatch(tulis, /pose=/);
  assert.match(tulis, /dalamLembar/);
});

test('Ubin tegak menaruh centang dalam baris status dan menyediakan ruang untuk fokus Panduan', () => {
  const src = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  const status = src.match(/<View style=\{s\.statusUbin\}>([\s\S]*?)<\/View>/);
  assert.ok(status);
  assert.match(status[1], /!mendatar.*nama="centang"/);
  assert.match(status[1], /T\.penandaDipilih/);
  assert.doesNotMatch(src.match(/statusUbin: \{([^}]+)\}/)[1], /absolute/);
  assert.match(src, /ubin: \{[^}]*gap: garis\.fokus \* 2/);
  assert.match(src, /panduanUbin: \{[^}]*minHeight: ukuran\.sentuhMin/);
});

test('Detail Bidang (pekerjaan Jelajah) tidak ikut berubah: KeadaanNonSiapV2 dan FormTujuanV2 bawaan tetap', () => {
  const src = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  // `dalamLembar` opsional dengan bawaan false, jadi pemanggil tanpa prop (BidangV2) tetap memakai wadah lama.
  assert.match(src, /dalamLembar = false/);
  assert.match(src, /const gayaWadah = dalamLembar \? s\.isi : pakaiSidebar \? s\.wadahDesktop : s\.wadah;/);
  // Baris pilihan di formulir tujuan (dipakai juga di Detail Bidang) tidak dinaikkan sudutnya.
  const gaya = src.slice(src.indexOf('barisCheckboxForm: {'));
  assert.match(gaya.slice(0, gaya.indexOf('},')), /borderRadius: radius\.sedang/);
});

test('HalamanLangit: h1, kelinci hiasan saja (bukan tombol), Poppins, awan di kanan, tanpa HEX dan em dash', () => {
  const src = baca('components/screens/v2/HalamanLangit.tsx');
  const kode = tanpaKomentar(src);
  assert.match(kode, /<GayaHurufV1>/);
  assert.match(kode, /<Teks varian="h1">\{judul\}<\/Teks>/);
  assert.match(kode, /accessibilityElementsHidden/);
  assert.match(kode, /importantForAccessibility="no-hide-descendants"/);
  assert.doesNotMatch(kode, /<Sentuh|onPress/);
  assert.match(kode, /<KepalaBeranda mobile=\{mobile\} kompak awanKanan/);
  assert.doesNotMatch(src, /#[0-9a-fA-F]{3,8}\b/);
  assert.ok(!src.includes('\u2014'));
});

test('ubin jalur menampilkan aset resmi, dengan aksi Panduan terpisah dan bernama per jalur', () => {
  const kode = tanpaKomentar(baca('components/screens/v2/JalurSayaV2.tsx'));
  for (const [id, aset] of Object.entries({ melanjutkan: 'buku', bekerja: 'laptopKode', wirausaha: 'tokoDigital' })) {
    assert.ok(kode.includes(id + ': OBJEK.' + aset + ','));
  }
  const ubin = kode.match(/function UbinPilihanJalurV2\([\s\S]*?\n\}\n/)?.[0];
  assert.ok(ubin);
  assert.match(ubin, /OBJEK_PER_JALUR\[kartu.idJalur\][\s\S]*source=\{objek.sumber\}/);
  assert.match(ubin, /peran="checkbox"[\s\S]*onPress=\{onTekan\}[\s\S]*<\/Sentuh>\s*<Sentuh\s+peran="button"[\s\S]*T\.lihatPanduan.*kartu\.judul[\s\S]*onPress=\{onLihatPanduan\}/);
});

test('awan di kanan memakai left auto (undefined tidak menimpa left di web)', () => {
  const latar = baca('components/screens/v2/LatarLangit.tsx');
  assert.match(latar, /awanKanan: \{ left: 'auto'/);
  assert.match(latar, /awanKananLebar: \{ left: 'auto'/);
  // Arah Saya (01D, sudah diterima PO) tetap memakai gaya awan lamanya.
  assert.match(latar, /awanKanan \? \(lebar \? s\.awanKananLebar : s\.awanKanan\) : lebar \? s\.awanLebar : null/);
});

test('Teks: padanan Poppins untuk Source Sans di gaya hanya berlaku di dalam GayaHurufV1', () => {
  const teks = baca('components/v2/Teks.tsx');
  assert.match(teks, /const hurufGaya = hurufV1 \? StyleSheet\.flatten\(gaya\)\?\.fontFamily : undefined;/);
  assert.match(teks, /\[keluargaHuruf\.badanTebal\]: keluargaHuruf\.poppinsSedang/);
  assert.match(teks, /\[keluargaHuruf\.badan\]: keluargaHuruf\.poppinsBadan/);
});

test('Hanya /discover (HalamanLangit sejak 04B) memakai app bar melayang; halaman anak Jelajah tidak', () => {
  const shell = tanpaKomentar(baca('components/screens/v2/AppShellV2.tsx'));
  const rute = shell.match(/const RUTE_LANGIT = new Set\(\[([^\]]*)\]\)/)[1]
    .split(',').map((x) => x.trim().replace(/'/g, '')).filter(Boolean);
  assert.ok(rute.includes('/discover'));
  assert.deepEqual(rute.filter((r) => r.startsWith('/discover') && r !== '/discover'), []);
  for (const anak of ['components/screens/v2/BidangV2.tsx', 'components/screens/v2/ProfilEksplorasiV2.tsx']) {
    assert.doesNotMatch(baca(anak), /<HalamanLangit\b/, `${anak}: halaman anak tidak berkepala langit`);
  }
});
