/**
 * Logika murni pemilih tanggal v2 (Core Journey 01). Tanpa React dan tanpa objek Date lokal:
 * tanggal selalu dirakit dari angka tahun/bulan/hari menjadi "YYYY-MM-DD" (format API
 * `target_pada`), jadi zona waktu perangkat tidak pernah ikut campur.
 *
 * TEKS DRAF — docs/draf-teks-jalur-saya-v2.md, belum disetujui Khalifa.
 */

export const TEKS_PEMILIH_TANGGAL = {
  belumDipilih: 'Belum dipilih',
  tahun: 'Tahun',
  bulan: 'Bulan',
  tanggal: 'Tanggal',
  tahunSebelumnya: 'Tahun sebelumnya',
  tahunBerikutnya: 'Tahun berikutnya',
  tutup: 'Tutup',
} as const;

export const NAMA_BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export type BagianTanggal = { tahun: number; bulan: number; hari: number };

/** Jumlah hari pada bulan (1–12) di tahun itu, termasuk Februari tahun kabisat. */
export function hariDalamBulan(tahun: number, bulan: number): number {
  return new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
}

/** "2027-06-30" → bagian angka; null bila bukan tanggal kalender yang sah. */
export function uraiTanggalIso(iso: string | null | undefined): BagianTanggal | null {
  const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!cocok) return null;
  const [tahun, bulan, hari] = [Number(cocok[1]), Number(cocok[2]), Number(cocok[3])];
  // Tahun < 1000 dibuang: Date.UTC memetakan 0–99 ke 1900-an, bukan ke tahun itu.
  if (tahun < 1000 || bulan < 1 || bulan > 12 || hari < 1 || hari > hariDalamBulan(tahun, bulan)) return null;
  return { tahun, bulan, hari };
}

/** Bagian angka → "YYYY-MM-DD". Hari yang melebihi isi bulan dijepit ke hari terakhir bulan itu. */
export function susunTanggalIso({ tahun, bulan, hari }: BagianTanggal): string {
  const sah = Math.min(Math.max(hari, 1), hariDalamBulan(tahun, bulan));
  return `${String(tahun).padStart(4, '0')}-${String(bulan).padStart(2, '0')}-${String(sah).padStart(2, '0')}`;
}

/** Rentang tahun yang ditawarkan: tahun ini sampai 10 tahun lagi, selalu memuat tahun yang sudah terpilih. */
export function rentangTahun(tahunIni: number, tahunTerpilih?: number | null): { min: number; maks: number } {
  const t = tahunTerpilih ?? tahunIni;
  return { min: Math.min(tahunIni, t), maks: Math.max(tahunIni + 10, t) };
}
