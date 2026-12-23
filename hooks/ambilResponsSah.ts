import { ApiError, apiFetch } from '../api/client';
import { KODE_RESPONS_TIDAK_SAH, pemeriksaJalurTujuan } from '../lib/responsSah';

/**
 * GET lalu periksa bentuk respons (Task 05B, REV05-01). Respons yang tidak sah dilempar sebagai
 * `ApiError(502, …, 'RESPONS_TIDAK_SAH')` sehingga layar menampilkan galat + Coba lagi, bukan crash
 * dan bukan data kosong palsu. Jaringan putus / 4xx / 5xx tetap lewat `apiFetch` apa adanya.
 */
export async function ambilResponsSah<T>(
  rute: string,
  token: string | undefined,
  sah: (data: unknown) => boolean,
  pesan: string,
  query?: Record<string, string | undefined>
): Promise<T> {
  const data = await apiFetch<unknown>(rute, { ...(token ? { token } : {}), ...(query ? { query } : {}) });
  if (!sah(data)) throw new ApiError(502, pesan, KODE_RESPONS_TIDAK_SAH);
  return data as T;
}

/** Pengambil tunggal untuk kunci cache `['jalur_tujuan', subkunci]` agar semua hook memvalidasi sama. */
export function ambilJalurTujuanSah<T>(subkunci: string, rute: string, token: string, pesan: string): Promise<T> {
  const sah = pemeriksaJalurTujuan(subkunci);
  return sah ? ambilResponsSah<T>(rute, token, sah, pesan) : apiFetch<T>(rute, { token });
}
