import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { ApiError, apiFetch } from '../api/client';
import type { ButirPribadi, SimpanButirPribadi, UbahButirPribadi } from '../api/types';
import { useSesi } from '../providers/AuthProvider';

// Data milik akun: AuthProvider membuang kunci ini saat keluar/ganti akun,
// sama seperti ['kemajuan'] — butir akun A tidak boleh terlihat di akun B.
export const KUNCI_BUTIR_PRIBADI = ['butir_pribadi'] as const;

// Jejak Waktu memuat penyelesaian langkah dari GET /tujuan/perjalanan (REAL05-02, dihitung dari status langkah saat ini):
// setiap perubahan yang memengaruhi "selesai" (centang, batal, tunda, hapus, ubah judul) menyegarkan kunci ini juga.
export const KUNCI_PERJALANAN = ['jalur_tujuan', 'perjalanan'] as const;
const segarkanButirDanPerjalanan = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: KUNCI_BUTIR_PRIBADI }),
    queryClient.invalidateQueries({ queryKey: KUNCI_PERJALANAN }),
  ]);

// LANJUT_034 — butir Daftar Periksa milik akun (butir-pribadi.rute.js, wajibLogin).
export function useButirPribadi() {
  const { token } = useSesi();
  return useQuery<ButirPribadi[], ApiError>({
    queryKey: KUNCI_BUTIR_PRIBADI,
    queryFn: async () => {
      const data = await apiFetch<ButirPribadi[]>('/butir-pribadi', { token: token! });
      if (!Array.isArray(data) || data.some((item) => !item || typeof item !== 'object' || Array.isArray(item) || typeof item.id !== 'string' || typeof item.judul !== 'string')) {
        throw new ApiError(502, 'Data langkah belum bisa dibaca. Coba lagi.', 'RESPONS_TIDAK_SAH');
      }
      return data;
    },
    enabled: !!token,
  });
}

/** POST /butir-pribadi — "Simpan ke Daftar Periksa" di F3 dan F10. */
export function useSimpanButirPribadi() {
  const { token } = useSesi();
  const queryClient = useQueryClient();
  return useMutation<ButirPribadi, ApiError, SimpanButirPribadi>({
    mutationFn: (masukan: SimpanButirPribadi) =>
      apiFetch<ButirPribadi>('/butir-pribadi', { method: 'POST', body: masukan, token: token! }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KUNCI_BUTIR_PRIBADI }),
  });
}

/** PUT/DELETE /butir-pribadi/:id/selesai, optimistis seperti useTandaiKemajuan. */
export function useTandaiButirPribadi() {
  const { token } = useSesi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, selesai }: { id: string; selesai: boolean }) =>
      apiFetch<ButirPribadi>(`/butir-pribadi/${encodeURIComponent(id)}/selesai`, {
        method: selesai ? 'PUT' : 'DELETE',
        token: token!,
      }),
    onMutate: async ({ id, selesai }) => {
      await queryClient.cancelQueries({ queryKey: KUNCI_BUTIR_PRIBADI });
      const sebelum = queryClient.getQueryData<ButirPribadi[]>(KUNCI_BUTIR_PRIBADI) ?? [];
      queryClient.setQueryData<ButirPribadi[]>(
        KUNCI_BUTIR_PRIBADI,
        sebelum.map((b) =>
          b.id === id
            ? {
                ...b,
                selesai_pada: selesai ? new Date().toISOString() : null,
                ditunda_pada: selesai ? null : b.ditunda_pada,
              }
            : b
        )
      );
      return { sebelum };
    },
    onError: (_err, _var, konteks) => {
      if (konteks) queryClient.setQueryData(KUNCI_BUTIR_PRIBADI, konteks.sebelum);
    },
    onSettled: () => segarkanButirDanPerjalanan(queryClient),
  });
}

/** PATCH /butir-pribadi/:id — ubah catatan, kaitan jalur/tujuan, atau judul langkah kustom. */
export function useUbahButirPribadi() {
  const { token } = useSesi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, perubahan }: { id: string; perubahan: UbahButirPribadi }) =>
      apiFetch<ButirPribadi>(`/butir-pribadi/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: perubahan,
        token: token!,
      }),
    onSuccess: () => segarkanButirDanPerjalanan(queryClient),
  });
}

/** PUT/DELETE /butir-pribadi/:id/tunda — tunda atau aktifkan kembali langkah tanpa menghapusnya. */
export function useTundaButirPribadi() {
  const { token } = useSesi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ditunda }: { id: string; ditunda: boolean }) =>
      apiFetch<ButirPribadi>(`/butir-pribadi/${encodeURIComponent(id)}/tunda`, {
        method: ditunda ? 'PUT' : 'DELETE',
        token: token!,
      }),
    onMutate: async ({ id, ditunda }) => {
      await queryClient.cancelQueries({ queryKey: KUNCI_BUTIR_PRIBADI });
      const sebelum = queryClient.getQueryData<ButirPribadi[]>(KUNCI_BUTIR_PRIBADI) ?? [];
      queryClient.setQueryData<ButirPribadi[]>(
        KUNCI_BUTIR_PRIBADI,
        sebelum.map((b) =>
          b.id === id
            ? {
                ...b,
                ditunda_pada: ditunda ? new Date().toISOString() : null,
                selesai_pada: ditunda ? null : b.selesai_pada,
              }
            : b
        )
      );
      return { sebelum };
    },
    onError: (_err, _var, konteks) => {
      if (konteks) queryClient.setQueryData(KUNCI_BUTIR_PRIBADI, konteks.sebelum);
    },
    onSettled: () => segarkanButirDanPerjalanan(queryClient),
  });
}

/** DELETE /butir-pribadi/:id — hapus butir dari Daftar Periksa. */
export function useHapusButirPribadi() {
  const { token } = useSesi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ dihapus: true }>(`/butir-pribadi/${encodeURIComponent(id)}`, { method: 'DELETE', token: token! }),
    onSettled: () => segarkanButirDanPerjalanan(queryClient),
  });
}
