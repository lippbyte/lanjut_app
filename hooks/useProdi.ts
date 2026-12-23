import { useQuery } from '@tanstack/react-query';

import type { ApiError } from '../api/client';
import type { Prodi } from '../api/types';
import { daftarProdiSah, PESAN_RESPONS_TIDAK_SAH_PRODI } from '../lib/responsSah';
import { ambilResponsSah } from './ambilResponsSah';

// F3 — GET /konten/prodi (konten.rute.js baris 40).
// Respons yang bukan daftar prodi ditolak (galat + Coba lagi), bukan dianggap daftar kosong (REV05-01).
export function useProdi() {
  return useQuery<Prodi[], ApiError>({
    queryKey: ['prodi'],
    queryFn: () => ambilResponsSah<Prodi[]>('/konten/prodi', undefined, daftarProdiSah, PESAN_RESPONS_TIDAK_SAH_PRODI),
    staleTime: 5 * 60 * 1000,
  });
}
