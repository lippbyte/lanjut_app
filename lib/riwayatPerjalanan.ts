/**
 * Ragam visual peristiwa perjalanan (UX Refinement 02): ikon dan nada simpul garis waktu menurut jenis peristiwa.
 * Murni tampilan. Kalimat peristiwanya tetap dari `teksPeristiwa` (DRAF, tidak diubah di sini), dan jenis yang
 * belum dikenal jatuh ke simpul netral supaya peristiwa baru dari server tidak pernah menghilang dari garis waktu.
 */
export type NadaPeristiwa = 'aksen' | 'sukses' | 'netral';

export type IkonPeristiwa =
  | 'centang'
  | 'piala'
  | 'bendera'
  | 'jalur'
  | 'jeda'
  | 'jejak'
  | 'karier'
  | 'pendidikan'
  | 'usaha';

/** Satu ikon per jalur resmi; ketiganya diperlakukan setara. Jalur lain jatuh ke penunjuk jalan. */
export const IKON_JALUR_V2: Readonly<Record<string, 'karier' | 'pendidikan' | 'usaha'>> = {
  bekerja: 'karier',
  melanjutkan: 'pendidikan',
  wirausaha: 'usaha',
};

export function ragamPeristiwa(
  jenis: string | null | undefined,
  jalurId?: string | null
): { ikon: IkonPeristiwa; nada: NadaPeristiwa } {
  switch (jenis) {
    case 'langkah_selesai':
    case 'jalur_selesai':
      return { ikon: 'centang', nada: 'sukses' };
    case 'tujuan_tercapai':
      return { ikon: 'piala', nada: 'sukses' };
    case 'tujuan_dibuat':
    case 'tujuan_diperbarui':
      return { ikon: 'bendera', nada: 'aksen' };
    case 'tujuan_ditinggalkan':
      return { ikon: 'bendera', nada: 'netral' };
    case 'jalur_dipilih':
      return { ikon: (jalurId ? IKON_JALUR_V2[jalurId] : undefined) ?? 'jalur', nada: 'aksen' };
    case 'jalur_dijeda':
    case 'jalur_ditinggalkan':
      return { ikon: 'jeda', nada: 'netral' };
    default:
      return { ikon: 'jejak', nada: 'netral' };
  }
}
