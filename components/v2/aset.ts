/**
 * Registry aset ilustrasi (LANJUT-REDESIGN-01D). Satu-satunya tempat `require` gambar ilustrasi.
 * Berkas dibuat dari master oleh `scripts/aset-ilustrasi.py`; `lebar` dan `tinggi` adalah ukuran asli berkas (px),
 * supaya ruang di layar dipesan sebelum gambar dimuat (tanpa lompatan tata letak).
 * Aset merek (wordmark, maskot garis) tetap dipakai dari `assets/` seperti sebelumnya.
 */
import type { ImageSourcePropType } from 'react-native';

export type AsetGambar = { readonly sumber: ImageSourcePropType; readonly lebar: number; readonly tinggi: number };

const gambar = (sumber: ImageSourcePropType, lebar: number, tinggi: number): AsetGambar => ({ sumber, lebar, tinggi });

/** Kelinci pendamping berwarna. `membaca` dan `folder` disiapkan untuk halaman lain (belum dipasang). */
export const KELINCI = {
  menyapa: gambar(require('../../assets/ilustrasi/kelinci/menyapa.webp'), 451, 600),
  eksplorasi: gambar(require('../../assets/ilustrasi/kelinci/eksplorasi.webp'), 454, 600),
  piala: gambar(require('../../assets/ilustrasi/kelinci/piala.webp'), 465, 600),
  membaca: gambar(require('../../assets/ilustrasi/kelinci/membaca.webp'), 376, 600),
  folder: gambar(require('../../assets/ilustrasi/kelinci/folder.webp'), 370, 600),
} as const;

/**
 * Wordmark LANJUT. Mode gelap memakai aset resmi (huruf putih di atas permukaan gelap). Mode terang memakai varian
 * TRANSPARAN turunan aset resmi, huruf biru malam, tanpa kapsul (UX Refinement 02, bagian 6). Dibuat oleh
 * `scripts/aset-wordmark-terang.py`, hanya memetakan warna piksel aset resmi.
 * [USULAN VARIAN, perlu persetujuan brand dan Product Owner]: aset putih resmi tidak dapat mencapai kontras di atas
 * permukaan terang (putih 1,07:1 di halaman, 1,41:1 di app bar; temuan VIS03-02), jadi tanpa varian ini kapsul gelap
 * diperlukan. `ringkas` = pangkasan rapat (layar pembuka).
 */
export const WORDMARK = {
  gelap: gambar(require('../../assets/lanjut-wordmark.png'), 1920, 660),
  terang: gambar(require('../../assets/lanjut-wordmark-terang.png'), 1920, 660),
  ringkasGelap: gambar(require('../../assets/logo/lanjut-wordmark-trimmed.png'), 452, 160),
  ringkasTerang: gambar(require('../../assets/logo/lanjut-wordmark-trimmed-terang.png'), 452, 160),
} as const;

/** Wordmark yang sesuai mode tampilan. */
export function wordmarkUntukMode(mode: 'terang' | 'gelap', ringkas = false): ImageSourcePropType {
  if (ringkas) return (mode === 'gelap' ? WORDMARK.ringkasGelap : WORDMARK.ringkasTerang).sumber;
  return (mode === 'gelap' ? WORDMARK.gelap : WORDMARK.terang).sumber;
}

/** Latar langit. `sekolah` sengaja tanpa kelinci; `perjalanan` memuat kelinci, jadi jangan dipasang bersama pendamping. */
export const LANGIT = {
  awan: gambar(require('../../assets/ilustrasi/langit/awan.webp'), 1080, 529),
  sekolah: gambar(require('../../assets/ilustrasi/langit/sekolah.webp'), 844, 712),
  perjalanan: gambar(require('../../assets/ilustrasi/langit/kelinci-menuju-sekolah.webp'), 1200, 611),
} as const;

/** Benda (set Objek-B) untuk kartu bidang dan keadaan kosong halaman lain; belum dipasang di Arah Saya. */
export const OBJEK = {
  laptopKode: gambar(require('../../assets/ilustrasi/objek/laptop-kode.webp'), 360, 311),
  buku: gambar(require('../../assets/ilustrasi/objek/buku.webp'), 360, 336),
  tokoDigital: gambar(require('../../assets/ilustrasi/objek/toko-digital.webp'), 360, 294),
  kuliner: gambar(require('../../assets/ilustrasi/objek/kuliner.webp'), 360, 331),
  tabletPena: gambar(require('../../assets/ilustrasi/objek/tablet-pena.webp'), 360, 315),
  sertifikatMedali: gambar(require('../../assets/ilustrasi/objek/sertifikat-medali.webp'), 360, 323),
  folderDokumen: gambar(require('../../assets/ilustrasi/objek/folder-dokumen.webp'), 360, 313),
  kalenderChecklist: gambar(require('../../assets/ilustrasi/objek/kalender-checklist.webp'), 360, 288),
} as const;
