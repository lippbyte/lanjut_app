import { useQuery } from '@tanstack/react-query';

import type { ApiError } from '../api/client';
import type { DaftarPeriksaResponse } from '../api/types';
import { daftarPeriksaSah, PESAN_RESPONS_TIDAK_SAH_CHECKLIST } from '../lib/responsSah';
import { ambilResponsSah } from './ambilResponsSah';

type Filter = {
  kelas?: string;
  jalur_seleksi?: string;
  /** Rumpun prodi siswa (LANJUT_007). Tanpa rumpun → hanya butir umum. */
  rumpun?: string;
};

/**
 * F5 — GET /konten/checklist?kelas=&jalur_seleksi= (konten.rute.js baris 91),
 * disaring di level query backend (konten.repo.js `FIND_IN_SET`) — bukan
 * difilter ulang di klien, sesuai kasus uji 6.2 di
 * docs/pengujian-backend-sistem-lanjut.md.
 *
 * `kelas`/`jalur_seleksi` masuk queryKey supaya React Query menyimpan cache
 * terpisah per kombinasi filter, bukan menimpa hasil filter sebelumnya.
 */
export function useButirDaftarPeriksa(filter: Filter = {}, enabled = true) {
  return useQuery<DaftarPeriksaResponse, ApiError>({
    queryKey: ['butir_daftar_periksa', filter.kelas, filter.jalur_seleksi, filter.rumpun],
    // Respons yang bentuknya tidak bisa dibaca (mis. `[]` atau `{}`) ditolak sebagai galat
    // RESPONS_TIDAK_SAH (Task 05C.1, REV05C-01), bukan diteruskan ke konsumen sebagai daftar kosong.
    queryFn: () =>
      ambilResponsSah<DaftarPeriksaResponse>(
        '/konten/checklist',
        undefined,
        daftarPeriksaSah,
        PESAN_RESPONS_TIDAK_SAH_CHECKLIST,
        { kelas: filter.kelas, jalur_seleksi: filter.jalur_seleksi, rumpun: filter.rumpun }
      ),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
