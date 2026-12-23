/**
 * Petunjuk maskot di Arah Saya (LANJUT-UI-REDESIGN-01, Fase 1). Modul murni (tanpa React/Expo),
 * supaya bisa diuji langsung dari server/tests.
 *
 * Aturan: maskot hanya memberi petunjuk. Bukan obrolan, bukan penilaian atas siswa, tanpa klaim AI,
 * tanpa angka karangan, tanpa data pribadi di dalam teks. Satu petunjuk pada satu waktu, bisa ditutup,
 * dan bisa dimatikan seluruhnya.
 *
 * TEKS DRAF, belum disetujui Khalifa. Maksimal 6 kata per petunjuk; teks ini berada di luar anggaran
 * 40 kata teks tetap (`BATAS_KATA_ARAH_SAYA`) karena opsional dan dapat ditutup.
 */
import type { SebabKosong, SumberLangkah } from './arahSaya';

export const BATAS_KATA_MASKOT = 6;

export const TEKS_MASKOT = {
  tanpaTujuanJelajah: 'Belum ada tujuan? Jelajah dulu.',
  tanpaTujuanTulis: 'Mulai dengan menulis satu tujuan.',
  tanpaLangkah: 'Tambah satu langkah kecil dulu.',
  langkahSiap: 'Satu langkah kecil dulu.',
  baruSelesai: 'Satu langkah selesai.',
  semuaSelesai: 'Semua langkah selesai.',
  // Bagian pengaturan (muncul saat maskot diketuk).
  jujur: 'Aku hanya memberi petunjuk, belum bisa menjawab.',
  labelMaskot: 'Petunjuk dari maskot',
  petunjukMaskot: 'Buka pengaturan petunjuk',
  tutupPetunjuk: 'Tutup petunjuk',
  matikan: 'Matikan petunjuk',
  nyalakan: 'Nyalakan petunjuk',
  tutupPanel: 'Tutup',
} as const;

export type PesanMaskot = { id: string; teks: string };

export type KonteksMaskot = {
  memuat: boolean;
  galat: boolean;
  /** Ada tujuan aktif yang difokuskan (butuh saklar Jalur & Tujuan). */
  adaTujuan: boolean;
  /** Sumber "Langkah berikutnya" bila ada. */
  sumberLangkah: SumberLangkah | null;
  /** Dipakai hanya saat tidak ada langkah berikutnya. */
  sebabKosong: SebabKosong;
  /** Saklar Jelajah menyala: tawaran eksplorasi hanya bila fitur itu memang ada. */
  discover: boolean;
  /** Jumlah langkah selesai pada tujuan fokus sekarang, untuk id petunjuk "baru selesai". */
  selesai: number;
  /** Jumlah langkah selesai bertambah sejak terakhir layar ini dilihat (dari data, bukan karangan). */
  baruSelesai: boolean;
};

/** Langkah selesai bertambah dibanding terakhir dilihat. `lalu` undefined = belum pernah dilihat di sesi ini. */
export function adaLangkahBaruSelesai(lalu: number | undefined, kini: number): boolean {
  return lalu !== undefined && kini > lalu;
}

/**
 * Memilih paling banyak satu petunjuk. Urutan: respons atas langkah yang baru selesai, tujuan tanpa langkah,
 * ajakan saat belum ada tujuan, langkah siap, semua selesai. Memuat dan galat tidak pernah diberi petunjuk
 * (kartu galat sudah punya "Coba lagi"). Ditunda dan keadaan lain tidak diberi petunjuk supaya tidak mengulang kartu.
 */
export function pilihPesanMaskot(k: KonteksMaskot): PesanMaskot | null {
  if (k.memuat || k.galat) return null;
  if (k.baruSelesai) return { id: `baru-selesai:${k.selesai}`, teks: TEKS_MASKOT.baruSelesai };
  if (k.sumberLangkah === 'tujuan_tanpa_langkah') return { id: 'tanpa-langkah', teks: TEKS_MASKOT.tanpaLangkah };
  if (k.sumberLangkah === null) {
    if (k.sebabKosong === 'selesai') return { id: 'semua-selesai', teks: TEKS_MASKOT.semuaSelesai };
    if (k.sebabKosong === 'belum_ada') {
      if (k.adaTujuan) return { id: 'tanpa-langkah', teks: TEKS_MASKOT.tanpaLangkah };
      return k.discover
        ? { id: 'tanpa-tujuan', teks: TEKS_MASKOT.tanpaTujuanJelajah }
        : { id: 'tanpa-tujuan-tulis', teks: TEKS_MASKOT.tanpaTujuanTulis };
    }
    return null;
  }
  return { id: 'langkah-siap', teks: TEKS_MASKOT.langkahSiap };
}

/** Pose kelinci pendamping (redesain 01D). Dipilih dari data, bukan acak, supaya posenya punya arti. */
export type PoseMaskot = 'menyapa' | 'eksplorasi' | 'piala';

/**
 * `piala`: langkah baru saja selesai atau semuanya selesai. `eksplorasi`: belum ada tujuan dan belum ada langkah.
 * Selain itu (termasuk memuat dan galat) `menyapa`.
 */
export function pilihPose(k: KonteksMaskot): PoseMaskot {
  if (k.memuat || k.galat) return 'menyapa';
  if (k.baruSelesai || (k.sumberLangkah === null && k.sebabKosong === 'selesai')) return 'piala';
  if (!k.adaTujuan && k.sumberLangkah === null) return 'eksplorasi';
  return 'menyapa';
}

export const kunciPetunjukMaskot = (penggunaId: string) => `lanjut.maskot.v2:${penggunaId}`;

/** Nilai tersimpan: 'mati' bila siswa mematikan petunjuk; apa pun selain itu berarti menyala. */
export function petunjukDimatikan(mentah: string | null | undefined): boolean {
  return mentah === 'mati';
}
