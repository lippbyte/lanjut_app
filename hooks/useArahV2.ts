import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { useCallback, useEffect, useState } from 'react';

import type { Pengguna } from '../api/auth';
import { type ApiError, apiFetch } from '../api/client';
import type { JalurMinat, PilihanJalur } from '../api/types';
import { alurMasukV2Aktif } from '../lib/fiturApp';
import { belumIsiJenisSekolah } from '../lib/jenjang';
import { perluBuatSandiBaru } from '../lib/sandiBaru';
import { keadaanTanyaArah, kunciTandaArah, opsiArah, uraiTandaArah, type KeadaanTanya, type OpsiArah, type TandaArah } from '../lib/tandaArah';
import { useSesi } from '../providers/AuthProvider';

const ALUR_V2 = alurMasukV2Aktif(Constants.expoConfig?.extra);

export type ArahV2 = {
  keadaan: KeadaanTanya;
  opsi: OpsiArah[];
  /** Daftar gagal karena jaringan atau server (bukan rute mati/kebijakan): tampilkan coba lagi. */
  galatJaringan: boolean;
  muatUlang: () => void;
  simpanTanda: (t: TandaArah) => Promise<void>;
  /** Memilih satu jalur lewat rute Jalur & Tujuan yang sudah ada (POST /jalur-minat/saya). */
  pilihJalur: (jalurMinatId: string) => Promise<void>;
  /** "Lanjut dulu" saat galat: tidak ditanya lagi di sesi ini, tanpa tanda tersimpan. */
  lewatiSesiIni: () => void;
};

// Rute mati (404) atau kebijakan belum diterima (403): tidak ada jalur yang bisa dipilih sekarang.
const galatBukanJaringan = (e: ApiError | null) => !!e && (e.status === 404 || e.status === 403);

/**
 * Tanda lokal "sudah menjawab", satu sumber untuk gerbang dan Arah Saya: keduanya terpasang
 * bersamaan, jadi salinan state masing-masing membuat Arah Saya masih menawarkan "Pilih arahmu".
 */
export function useTandaArah(id: string | null, aktif: boolean) {
  const queryClient = useQueryClient();
  const { data } = useQuery<TandaArah | null>({
    queryKey: ['tanda_arah', id],
    queryFn: () => AsyncStorage.getItem(kunciTandaArah(id!)).then(uraiTandaArah, () => null),
    enabled: aktif && !!id,
    networkMode: 'always',
    staleTime: Infinity,
  });
  const simpanTanda = useCallback(
    async (t: TandaArah) => {
      if (!id) return;
      // Jawaban yang sudah ada tidak diturunkan jadi 'kosong' hanya karena daftar jalur gagal dimuat.
      if (t === 'kosong' && queryClient.getQueryData(['tanda_arah', id]) === 'dijawab') return;
      await AsyncStorage.setItem(kunciTandaArah(id), t).catch(() => {});
      queryClient.setQueryData(['tanda_arah', id], t);
    },
    [id, queryClient]
  );
  return [aktif ? data : undefined, simpanTanda] as const;
}

/**
 * Kapan pertanyaan kecenderungan arah tampil (LANJUT_030, alur masuk v2). Saat saklar mati, hook
 * ini tidak membaca penyimpanan dan tidak memanggil API sama sekali (alur v1 tidak berubah).
 * Tampil hanya sesudah gerbang v1 (sandi baru, kelas, jenis sekolah) beres. Kunci kueri sama
 * dengan hooks/useJalurTujuan.ts, jadi ikut segar setelah memilih jalur, dan ikut dibuang
 * AuthProvider saat sesi berganti.
 */
export function useTanyaArahV2(pengguna: Pengguna | null): ArahV2 {
  const { token } = useSesi();
  const aktif =
    ALUR_V2 && !!pengguna && !perluBuatSandiBaru(pengguna) && !!pengguna.kelas && !belumIsiJenisSekolah(pengguna.kelas, pengguna.jenis_sekolah);
  const id = pengguna?.id ?? null;
  const [tanda, simpanTanda] = useTandaArah(id, aktif);
  const [lewati, setLewati] = useState(false);

  useEffect(() => setLewati(false), [aktif, id]);

  const perluData = aktif && !!token && (tanda === null || tanda === 'kosong') && !lewati;
  const daftar = useQuery<JalurMinat[], ApiError>({
    queryKey: ['jalur_tujuan', 'jalur'],
    queryFn: () => apiFetch<JalurMinat[]>('/jalur-minat', { token: token! }),
    enabled: perluData,
    retry: false,
  });
  const pilihan = useQuery<PilihanJalur[], ApiError>({
    queryKey: ['jalur_tujuan', 'pilihan'],
    queryFn: () => apiFetch<PilihanJalur[]>('/jalur-minat/saya', { token: token! }),
    enabled: perluData,
    retry: false,
  });

  // Sendiri, bukan usePilihJalur dari hooks/useJalurTujuan.ts: hook itu hanya boleh dipakai layar
  // Jalur & Tujuan (saklar EXPO_PUBLIC_JALUR_TUJUAN, tes jalur-tujuan-app). Di sini permintaan
  // jalur hanya terjangkau bila saklar alur masuk v2 menyala. Rute dan badannya sama.
  const queryClient = useQueryClient();
  const pilihJalur = useCallback(
    async (jalurMinatId: string) => {
      if (!ALUR_V2 || !token) return;
      await apiFetch<PilihanJalur>('/jalur-minat/saya', { method: 'POST', body: { jalur_minat_id: jalurMinatId }, token });
      await queryClient.invalidateQueries({ queryKey: ['jalur_tujuan'] });
    },
    [token, queryClient]
  );

  // Data yang sudah ada tetap dipakai walau pemuatan ulangnya gagal.
  const nilaiDaftar = daftar.data ?? (daftar.isError ? null : undefined);
  const nilaiPilihan = pilihan.data ?? (pilihan.isError ? null : undefined);
  // errorUpdateCount bertahan selama coba lagi; 'paused' = offline di web.
  const pilihanGagal =
    pilihan.data === undefined &&
    (pilihan.fetchStatus === 'paused' || (pilihan.errorUpdateCount > 0 && !galatBukanJaringan(pilihan.error)));
  const keadaan: KeadaanTanya = lewati ? 'tidak' : keadaanTanyaArah({ aktif, tanda, daftar: nilaiDaftar, pilihan: nilaiPilihan, pilihanGagal });

  return {
    keadaan,
    opsi: opsiArah(nilaiDaftar),
    galatJaringan: daftar.data === undefined && daftar.isError && !galatBukanJaringan(daftar.error),
    muatUlang: () => {
      void daftar.refetch();
      void pilihan.refetch();
    },
    simpanTanda,
    pilihJalur,
    lewatiSesiIni: () => setLewati(true),
  };
}
