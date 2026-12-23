import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { useCallback, useMemo } from 'react';

import type { ApiError } from '../api/client';
import type { DaftarTujuan, JalurMinat, PeristiwaPerjalanan, PilihanJalur } from '../api/types';
import { untukPersiapanEvent } from '../lib/eventSekolah';
import { jalurTujuanAktif, navigasiV2Aktif } from '../lib/fiturApp';
import { teksPeristiwaAmanV2 } from '../lib/jalurSayaV2';
import { susunJejakWaktu, type HasilJejakWaktu } from '../lib/jejakWaktuV2';
import { untukKelas12, type Kelas } from '../lib/jenjang';
import { formatTanggalInstan } from '../lib/linimasa';
import { PESAN_RESPONS_TIDAK_SAH_TUJUAN } from '../lib/responsSah';
import { useSesi } from '../providers/AuthProvider';
import { ambilJalurTujuanSah } from './ambilResponsSah';
import { useEventSekolah } from './useEventSekolah';
import { useMapel } from './useMapel';
import { useTahapanLinimasa } from './useTahapanLinimasa';

const EXTRA = Constants.expoConfig?.extra;
const NAVIGASI_V2 = navigasiV2Aktif(EXTRA);
const JALUR_TUJUAN_AKTIF = jalurTujuanAktif(EXTRA);

// 403/404 menandakan saklar fitur server mati atau jenjang tidak memakai rute itu, bukan galat jaringan.
const bukanGalatJaringan = (e: ApiError | null) => !!e && (e.status === 403 || e.status === 404);

export type PerkembanganTerbaru = {
  id: string;
  teks: string;
  tanggal: string;
  /** Jenis peristiwa server, hanya untuk memilih ikon simpul garis waktu (UX Refinement 02). Kalimatnya tidak berubah. */
  jenis: string;
  jalurId: string | null;
};

export type DataJejakWaktuV2 = {
  kelas: Kelas | null;
  memuat: boolean;
  galatJaringan: boolean;
  muatUlang: () => void;
  jadwal: HasilJejakWaktu;
  jalurAktifIds?: string[];
  prodiImpian: string | null;
  perjalananTerbaru: PerkembanganTerbaru[];
};

/**
 * Mengambil data layar Jejak Waktu v2 (`/jejak-waktu`, LANJUT_032, diperluas Task 050):
 * - Target waktu tujuan aktif + perkembangan terbaru perjalanan lintas jalur (`/tujuan`, `/tujuan/perjalanan`)
 * - `GET /konten/linimasa` untuk kelas 12 (hanya bila relevan dengan Melanjutkan Pendidikan)
 * - `GET /pengguna/event` untuk SMP kelas 7–9.
 */
export function useJejakWaktuV2(): DataJejakWaktuV2 {
  const { token, pengguna } = useSesi();
  const kelas = pengguna?.kelas ?? null;
  const aktif = NAVIGASI_V2 && !!token;
  const kelas12 = untukKelas12(kelas);
  const untukSmp = untukPersiapanEvent(kelas);

  const tahapanQuery = useTahapanLinimasa();
  const eventQuery = useEventSekolah(aktif && untukSmp);
  const mapelQuery = useMapel();

  const jalurQuery = useQuery<JalurMinat[], ApiError>({
    queryKey: ['jalur_tujuan', 'jalur'],
    queryFn: () => ambilJalurTujuanSah<JalurMinat[]>('jalur', '/jalur-minat', token!, PESAN_RESPONS_TIDAK_SAH_TUJUAN),
    enabled: aktif && JALUR_TUJUAN_AKTIF,
    retry: false,
  });
  const pilihanQuery = useQuery<PilihanJalur[], ApiError>({
    queryKey: ['jalur_tujuan', 'pilihan'],
    queryFn: () => ambilJalurTujuanSah<PilihanJalur[]>('pilihan', '/jalur-minat/saya', token!, PESAN_RESPONS_TIDAK_SAH_TUJUAN),
    enabled: aktif && JALUR_TUJUAN_AKTIF,
    retry: false,
  });
  const tujuanQuery = useQuery<DaftarTujuan, ApiError>({
    queryKey: ['jalur_tujuan', 'tujuan'],
    queryFn: () => ambilJalurTujuanSah<DaftarTujuan>('tujuan', '/tujuan', token!, PESAN_RESPONS_TIDAK_SAH_TUJUAN),
    enabled: aktif && JALUR_TUJUAN_AKTIF,
    retry: false,
  });
  const perjalananQuery = useQuery<PeristiwaPerjalanan[], ApiError>({
    queryKey: ['jalur_tujuan', 'perjalanan'],
    queryFn: () => ambilJalurTujuanSah<PeristiwaPerjalanan[]>('perjalanan', '/tujuan/perjalanan', token!, PESAN_RESPONS_TIDAK_SAH_TUJUAN),
    enabled: aktif && JALUR_TUJUAN_AKTIF,
    retry: false,
  });

  const muatUlang = useCallback(() => {
    void tahapanQuery.refetch();
    if (JALUR_TUJUAN_AKTIF) {
      void jalurQuery.refetch();
      void pilihanQuery.refetch();
      void tujuanQuery.refetch();
      void perjalananQuery.refetch();
    }
    if (untukSmp) {
      void eventQuery.refetch();
      void mapelQuery.refetch();
    }
  }, [tahapanQuery, jalurQuery, pilihanQuery, tujuanQuery, perjalananQuery, eventQuery, mapelQuery, untukSmp]);

  const memuat =
    (kelas12 && tahapanQuery.isPending) ||
    (untukSmp && eventQuery.isPending) ||
    (JALUR_TUJUAN_AKTIF && (jalurQuery.isPending || pilihanQuery.isPending || tujuanQuery.isPending));

  const galatJaringan =
    (tahapanQuery.isError && !bukanGalatJaringan(tahapanQuery.error as ApiError | null)) ||
    (untukSmp && eventQuery.isError && !bukanGalatJaringan(eventQuery.error as ApiError | null)) ||
    (JALUR_TUJUAN_AKTIF &&
      ((jalurQuery.isError && !bukanGalatJaringan(jalurQuery.error)) ||
        (pilihanQuery.isError && !bukanGalatJaringan(pilihanQuery.error)) ||
        (tujuanQuery.isError && !bukanGalatJaringan(tujuanQuery.error)) ||
        (perjalananQuery.isError && !bukanGalatJaringan(perjalananQuery.error))));

  const namaMapel = useMemo(() => {
    const peta: Record<string, string> = {};
    for (const m of mapelQuery.data ?? []) peta[m.id] = m.nama;
    return peta;
  }, [mapelQuery.data]);

  const jalurAktifIds = useMemo(() => {
    if (!JALUR_TUJUAN_AKTIF || pilihanQuery.isError || !pilihanQuery.data) return undefined;
    return pilihanQuery.data
      .filter((p) => p.status === 'aktif' && !p.jalur_belum_tersedia && Boolean(p.jalur_minat_id))
      .map((p) => p.jalur_minat_id!);
  }, [pilihanQuery.isError, pilihanQuery.data]);

  const prodiImpian = tujuanQuery.data?.prodi_impian?.prodi_id ?? pengguna?.prodi_impian ?? null;

  const jadwal = useMemo(
    () =>
      susunJejakWaktu({
        kelas,
        tahapanLinimasa: tahapanQuery.isError ? null : tahapanQuery.data,
        eventSekolah: eventQuery.isError ? null : eventQuery.data,
        namaMapel,
        tujuanAktif: tujuanQuery.isError ? null : tujuanQuery.data?.tujuan,
        daftarJalur: jalurQuery.isError ? null : jalurQuery.data,
        jalurAktifIds,
        prodiImpian,
      }),
    [
      kelas,
      tahapanQuery.isError,
      tahapanQuery.data,
      eventQuery.isError,
      eventQuery.data,
      namaMapel,
      tujuanQuery.isError,
      tujuanQuery.data,
      jalurQuery.isError,
      jalurQuery.data,
      jalurAktifIds,
      prodiImpian,
    ]
  );

  const perjalananTerbaru = useMemo(() => {
    if (perjalananQuery.isError || !perjalananQuery.data) return [];
    const daftarJalur = jalurQuery.isError ? [] : jalurQuery.data ?? [];
    return [...perjalananQuery.data]
      .reverse()
      .slice(0, 5)
      .map((p, idx) => ({
        id: `${p.jenis}-${p.pada}-${idx}`,
        teks: teksPeristiwaAmanV2(p, daftarJalur),
        tanggal: formatTanggalInstan(p.pada),
        jenis: p.jenis,
        jalurId: p.jalur_minat_id,
      }))
      .filter((x) => Boolean(x.teks));
  }, [perjalananQuery.isError, perjalananQuery.data, jalurQuery.isError, jalurQuery.data]);

  return { kelas, memuat, galatJaringan, muatUlang, jadwal, jalurAktifIds, prodiImpian, perjalananTerbaru };
}
