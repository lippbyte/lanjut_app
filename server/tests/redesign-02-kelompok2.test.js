'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const baca = (file) => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8').replace(/\r\n/g, '\n');
const layar = (nama) => baca('components/screens/v2/' + nama + '.tsx');
const akun = layar('TampilanAkunV2');
const profil = layar('ProfilEksplorasiV2');
const privasi = layar('KebijakanV2');

test('Label Poppins terbaca dan lebih kecil dari semua judul formulir', () => {
  const { tipografiPoppins: t } = muatModulApp('theme/v2/token');
  assert.ok(t.label.fontSize >= 15 && t.label.fontSize <= 16);
  assert.ok(t.label.lineHeight >= t.label.fontSize * 1.3);
  for (const judul of [t.judulKecil, t.h2, t.h1]) {
    assert.ok(t.label.fontSize < judul.fontSize);
    assert.ok(t.label.lineHeight < judul.lineHeight);
  }
});

test('Prompt memberi fokus pada bacaan sebelum tindakan dan mempertahankan versi di atas pengantar', () => {
  const prompt = privasi.slice(privasi.indexOf('export function PromptKebijakanV2'));
  assert.match(prompt, /<DialogV2[^>]*cegahGulirAwal/);
  assert.match(prompt, /<ScrollView[\s\S]*?tabIndex: 0[\s\S]*?<JudulPersetujuan \/>[\s\S]*?<BacaanPersetujuan data=\{data\} prompt \/>/);
  assert.match(privasi, /PENANDA_STATUS_SINGKAT_KEBIJAKAN\}<\/Teks>[\s\S]*?\{prompt && pengantar\}/);
  assert.match(layar('DialogV2'), /pertama\.focus\(\{ preventScroll: cegahGulirAwal \}\)/);
});

test('Akun pilot menjaga kerahasiaan kontak, verifikasi akun lama, dan gerbang fitur', () => {
  const v1 = baca('components/screens/AkunScreen.tsx');
  assert.match(v1, /<Tampilan\s+key=\{pengguna\.id\}/);
  assert.match(akun, /const \[lihatKontak, setLihatKontak\] = useState\(false\)/);
  assert.match(akun, /terbuka=\{lihatKontak\}/);
  assert.match(akun, /kontrole=\{lihatKontak \? 'kontak-akun-v2' : undefined\}/);
  assert.match(akun, /nativeID="kontak-akun-v2"/);
  const kontak = akun.match(/\{lihatKontak \? \([\s\S]*?\) : null\}/)?.[0];
  assert.ok(kontak);
  assert.match(kontak, /pengguna\.nama_pengguna/);
  assert.match(kontak, /pengguna\.email/);
  assert.doesNotMatch(akun.replace(kontak, ''), /pengguna\.(email|nama_pengguna)\b|\/hapus-akun|\/ekspor|useUbahIzin/);
  assert.match(akun, /<AjakanVerifikasiEmail tampilan=\{VerifikasiEmail\}/);
  assert.match(akun, /ALAT_BELAJAR && tampilPintuJalurSaya\(pengguna.kelas\)[\s\S]*?\/cek-posisi[\s\S]*?: DISCOVER \? \([\s\S]*?\/discover-profil/);
  assert.match(akun, /<DialogV2 terbuka=\{konfirmasi\} label=\{T.keluar\} amanTutup=\{!proses\}[\s\S]*?onPress=\{keluar\}/);
});

test('Editor akun berbagi validasi dan pengiriman perubahan dengan v1, termasuk saringan kelas', () => {
  const v1 = baca('components/screens/AkunScreen.tsx');
  assert.match(akun, /useFormJalur\(pengguna, onSelesai\)/);
  assert.doesNotMatch(akun, /apiFetch|useUbahProfil\(|\.mutate\(/);
  assert.match(v1, /if \(namaBersih !== pengguna\.nama_tampilan\) data\.nama_tampilan = namaBersih/);
  assert.match(v1, /if \(!Object\.keys\(data\)\.length\) return onSelesai\(false\)/);
  assert.match(v1, /if \(data\.kelas\) setSaringan\(\{ kelas: data\.kelas \}\)/);
  assert.match(akun, /amanTutup=\{!menyimpan\}/);
  assert.match(akun, /<Isian label=\{P.labelNama\}[^>]*maksPanjang=\{60\}/);
});

test('Hapus catatan hanya dari konfirmasi, dan batas panjang tetap 500 karakter', () => {
  const { BATAS_DISCOVER, periksaCatatanProfilV2 } = muatModulApp('lib/jelajahV2');
  assert.equal(BATAS_DISCOVER.catatan, 500);
  assert.equal(periksaCatatanProfilV2('a'.repeat(500)), null);
  assert.ok(periksaCatatanProfilV2('a'.repeat(501)));
  assert.match(profil, /if \(!konfirmasi \|\| sibuk\) return;[\s\S]*?hapusCatatanMut\.mutate/);
  assert.equal((profil.match(/hapusCatatanMut\.mutate\(/g) ?? []).length, 1);
  assert.match(profil, /if \(konfirmasi\) \{[\s\S]*?setKonfirmasi\(false\)[\s\S]*?varian="destruktif"[^>]*onPress=\{hapusCatatan\}/);
  assert.match(profil, /nativeID="tanya-hapus-catatan"[\s\S]*?onPress=\{\(\) => setKonfirmasi\(true\)\}/);
  assert.match(profil, /terbuka=\{bukaRiwayat\}\s*kontrole="riwayat-profil"/);
  assert.match(profil, /amanTutup=\{!sibuk\}/);
});

test('Escape membatalkan satu tahap dan tombol kembali native tetap terhubung pada kedua tata letak', () => {
  const dialog = layar('DialogV2');
  assert.match(dialog, /e\.key === 'Escape'[\s\S]*?if \(e\.repeat\) return;[\s\S]*?if \(amanTutupRef\.current\)/);
  assert.match(dialog, /mintaTutupNative = Platform\.OS === 'web' \? undefined : tanganiTutupModal/);
  assert.equal((dialog.match(/onRequestClose=\{mintaTutupNative\}/g) ?? []).length, 2);
  assert.match(profil, /if \(konfirmasi\) setKonfirmasi\(false\);\s*else setModalTerbuka\(false\)/);
});

test('Bacaan lengkap dan keputusan memakai status versi yang sama di halaman dan prompt', () => {
  const { VERSI_KEBIJAKAN: versi, keadaanKebijakan } = muatModulApp('lib/kebijakanPrivasi');
  for (const [berlaku, diterima, keadaan] of [
    [null, false, 'tidak_tersedia'], [versi, true, 'diterima'],
    [versi + 1, false, 'versi_app_berbeda'], [versi, false, 'bisa_diterima'],
  ]) {
    assert.equal(keadaanKebijakan({ versi_kebijakan_berlaku: berlaku, kebijakan_terkini: diterima }), keadaan);
  }
  assert.equal((privasi.match(/<BacaanPersetujuan /g) ?? []).length, 2);
  assert.equal((privasi.match(/<AksiPersetujuan /g) ?? []).length, 2);
  assert.match(privasi, /const boleh = keadaanKebijakan\(data\) === 'bisa_diterima'/);
  assert.match(privasi, /\{boleh \? \([\s\S]*?onPress=\{\(\) => terima\.mutate\(\)\}/);
  assert.match(privasi, /amanTutup=\{!terima\.isPending\}/);
  assert.match(privasi, /prompt \? TEKS\.nantiSaja : TEKS\.kembali[^>]*nonaktif=\{terima\.isPending\}/);
  for (const teks of ['ISI_KEBIJAKAN.map(', '(b.paragraf ?? []).map(', '(b.butir ?? []).map(', 'RINGKASAN_KEBIJAKAN.map(']) {
    assert.ok(privasi.includes(teks), teks);
  }
  assert.doesNotMatch(privasi, /numberOfLines|ellipsizeMode|\.slice\(/);
});

test('Tema memiliki penanda visual dan semantik, dengan satu jalur penyimpanan', () => {
  const mode = layar('PilihModeTampilanV2');
  assert.match(mode, /peran="radio"[\s\S]*?dicentang=\{aktif\}[\s\S]*?ubahPilihan\(o.nilai\)/);
  assert.match(mode, /aktif \? <Ikon nama="centang"/);
  assert.match(mode, /role="status" aria-live="polite"/);
  assert.doesNotMatch(mode, /localStorage|AsyncStorage|apiFetch/);
  assert.doesNotMatch(layar('AppShellV2'), /<PilihModeTampilanV2/);
  assert.equal((akun.match(/<PilihModeTampilanV2/g) ?? []).length, 1);
});

test('Kontras identitas, nilai dan aksi akun memenuhi ambang pada kedua tema', () => {
  const { warnaTerang, warnaGelap } = muatModulApp('theme/v2/warna');
  const { rasioKontras } = muatModulApp('theme/v2/kontras');
  for (const w of [warnaTerang, warnaGelap]) {
    assert.ok(rasioKontras(w.teks, w.kepalaBerandaAtas) >= 4.5);
    for (const latar of ['halaman', 'permukaan', 'permukaanLembut']) {
      for (const depan of ['teks', 'teksSekunder', 'aksen', 'bahaya']) {
        assert.ok(rasioKontras(w[depan], w[latar]) >= 4.5, depan + ' di ' + latar);
      }
      assert.ok(rasioKontras(w.fokus, w[latar]) >= 3);
    }
  }
});
