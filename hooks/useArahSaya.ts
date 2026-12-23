import { useQuery, useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { useCallback, useMemo } from 'react';

import { type ApiError, apiFetch } from '../api/client';
import type { DaftarTujuan, JalurMinat, PilihanJalur } from '../api/types';
import {
  keadaanArahku,
  pilihLangkahBerikutnya,
  pilihTujuanFokus,
  sebabKosongLangkah,
  type HasilArahku,
  type LangkahBerikutnya,
  type SebabKosong,
  type TujuanFokus,
} from '../lib/arahSaya';
import { untukPersiapanEvent } from '../lib/eventSekolah';
import { jalurTujuanAktif, navigasiV2Aktif } from '../lib/fiturApp';
import { untukKelas12 } from '../lib/jenjang';
import { PESAN_RESPONS_TIDAK_SAH_TUJUAN } from '../lib/responsSah';
import { opsiArah, type TandaArah } from '../lib/tandaArah';
import { useSesi } from '../providers/AuthProvider';
import { ambilJalurTujuanSah } from './ambilResponsSah';
import { useTandaArah, type ArahV2 } from './useArahV2';
import { useButirDaftarPeriksa } from './useButirDaftarPeriksa';
import { useButirPribadi } from './useButirPribadi';
import { useEventSekolah } from './useEventSekolah';
import { useKemajuan } from './useKemajuan';
import { useMapel } from './useMapel';
import { useProfilLokal } from './useProfilLokal';
import { useTahapanLinimasa } from './useTahapanLinimasa';

const EXTRA = Constants.expoConfig?.extra;
const NAVIGASI_V2 = navigasiV2Aktif(EXTRA);
const JALUR_TUJUAN_AKTIF = jalurTujuanAktif(EXTRA);

// 404 (saklar server mati) dan 403 (kebijakan belum diterima / jenjang lain) bukan galat jaringan.
const bukanGalatJaringan = (e: ApiError | null) => !!e && (e.status === 404 || e.status === 403);

export type DataArahSaya = {
  memuat: boolean;
  galatJaringan: boolean;
  muatUlang: () => void;
  arahku: HasilArahku;
  jumlahTujuanAktif: number;
  /** Tujuan yang difokuskan, dari data siswa; null bila belum ada. */
  tujuanFokus: TujuanFokus | null;
  /** true hanya bila daftar tujuan sungguh berhasil dimuat (404 saklar server mati = false). */
  tujuanDimuat: boolean;
  langkah: LangkahBerikutnya | null;
  sebabKosong: SebabKosong;
  /** Objek siap pakai untuk membuka ulang layar kecenderungan 030 (`GerbangArahV2`). */
  arahModal: ArahV2;
  /** Memilih satu jalur atas ketukan siswa (POST /jalur-minat/saya); tidak pernah dipanggil otomatis. */
  pilihJalur: (jalurMinatId: string) => Promise<void>;
};

/**
 * Mengambil data layar Arah Saya (LANJUT_031) hanya dari rute API dan tabel yang sudah ada.
 * Tidak mengimpor `hooks/useJalurTujuan.ts` agar isolasi saklar LANJUT_023 tetap utuh.
 */
export function useArahSaya(onTutupModal: () => void): DataArahSaya {
  const { token, pengguna } = useSesi();
  const queryClient = useQueryClient();
  const kelas = pengguna?.kelas ?? null;
  const id = pengguna?.id ?? null;
  const aktif = NAVIGASI_V2 && !!token && !!id;

  const [tanda, simpanTandaArah] = useTandaArah(id, aktif);

  const daftarJalur = useQuery<JalurMinat[], ApiError>({
    queryKey: ['jalur_tujuan', 'jalur'],
    queryFn: () => ambilJalurTujuanSah<JalurMinat[]>('jalur', '/jalur-minat', token!, PESAN_RESPONS_TIDAK_SAH_TUJUAN),
    enabled: aktif,
    retry: false,
  });

  const pilihanJalur = useQuery<PilihanJalur[], ApiError>({
    queryKey: ['jalur_tujuan', 'pilihan'],
    queryFn: () => ambilJalurTujuanSah<PilihanJalur[]>('pilihan', '/jalur-minat/saya', token!, PESAN_RESPONS_TIDAK_SAH_TUJUAN),
    enabled: aktif,
    retry: false,
  });

  const tujuanQuery = useQuery<DaftarTujuan, ApiError>({
    queryKey: ['jalur_tujuan', 'tujuan'],
    queryFn: () => ambilJalurTujuanSah<DaftarTujuan>('tujuan', '/tujuan', token!, PESAN_RESPONS_TIDAK_SAH_TUJUAN),
    enabled: aktif && JALUR_TUJUAN_AKTIF,
    retry: false,
  });

  const kelas12 = untukKelas12(kelas);
  const untukSmp = untukPersiapanEvent(kelas);

  const butirPribadi = useButirPribadi();
  // Saringan sama dengan Langkah Saya, supaya butir yang disarankan memang tampil di sana.
  const profil = useProfilLokal();
  const jalurSeleksi = profil.data?.jalur_seleksi ?? undefined;
  const butirUmum = useButirDaftarPeriksa(
    { kelas: profil.data?.kelas ?? '12', jalur_seleksi: jalurSeleksi },
    aktif && kelas12 && !profil.isPending
  );
  const kemajuan = useKemajuan();
  const eventSekolah = useEventSekolah(aktif && untukSmp);
  const tahapanLinimasa = useTahapanLinimasa(aktif && kelas12);
  const mapelQuery = useMapel(aktif && untukSmp);

  const simpanTanda = useCallback(
    async (t: TandaArah) => {
      await simpanTandaArah(t);
      onTutupModal();
    },
    [simpanTandaArah, onTutupModal]
  );

  const pilihJalur = useCallback(
    async (jalurMinatId: string) => {
      if (!NAVIGASI_V2 || !token) return;
      await apiFetch<PilihanJalur>('/jalur-minat/saya', { method: 'POST', body: { jalur_minat_id: jalurMinatId }, token });
      await queryClient.invalidateQueries({ queryKey: ['jalur_tujuan'] });
    },
    [token, queryClient]
  );

  const muatUlang = useCallback(() => {
    void daftarJalur.refetch();
    void pilihanJalur.refetch();
    if (JALUR_TUJUAN_AKTIF) void tujuanQuery.refetch();
    void butirPribadi.refetch();
    if (kelas12) {
      void butirUmum.refetch();
      void tahapanLinimasa.refetch();
    }
    void kemajuan.refetch();
    if (untukSmp) void eventSekolah.refetch();
  }, [daftarJalur, pilihanJalur, tujuanQuery, butirPribadi, butirUmum, kemajuan, eventSekolah, tahapanLinimasa, kelas12, untukSmp]);

  // Web yang offline menjeda kueri tanpa galat: tanpa ini kerangka memuat tampil tanpa akhir.
  const terjeda = [daftarJalur, pilihanJalur, tujuanQuery, butirPribadi, kemajuan, butirUmum, eventSekolah, tahapanLinimasa].some(
    (q) => q.fetchStatus === 'paused' && q.data === undefined
  );

  const memuat =
    !terjeda &&
    (tanda === undefined ||
      butirPribadi.isPending ||
      kemajuan.isPending ||
      (kelas12 && (butirUmum.isPending || tahapanLinimasa.isPending)) ||
      (untukSmp && eventSekolah.isPending) ||
      daftarJalur.isPending ||
      pilihanJalur.isPending ||
      (JALUR_TUJUAN_AKTIF && tujuanQuery.isPending));

  const galatJaringan =
    terjeda ||
    (butirPribadi.isError && !bukanGalatJaringan(butirPribadi.error as ApiError | null)) ||
    (kemajuan.isError && !bukanGalatJaringan(kemajuan.error as ApiError | null)) ||
    (kelas12 && butirUmum.isError && !bukanGalatJaringan(butirUmum.error as ApiError | null)) ||
    (daftarJalur.isError && !bukanGalatJaringan(daftarJalur.error)) ||
    (pilihanJalur.isError && !bukanGalatJaringan(pilihanJalur.error)) ||
    (JALUR_TUJUAN_AKTIF && tujuanQuery.isError && !bukanGalatJaringan(tujuanQuery.error));

  const namaMapel = useMemo(() => {
    const peta: Record<string, string> = {};
    for (const m of mapelQuery.data ?? []) peta[m.id] = m.nama;
    return peta;
  }, [mapelQuery.data]);

  const arahku = useMemo(
    () =>
      keadaanArahku({
        pilihan: pilihanJalur.data ?? (pilihanJalur.isError ? null : undefined),
        daftarJalur: daftarJalur.data,
        tanda,
      }),
    [pilihanJalur.isError, pilihanJalur.data, daftarJalur.data, tanda]
  );

  const jalurAktifIds = useMemo(() => {
    if (pilihanJalur.isError || !pilihanJalur.data) return undefined;
    return pilihanJalur.data
      .filter((p) => p.status === 'aktif' && !p.jalur_belum_tersedia && Boolean(p.jalur_minat_id))
      .map((p) => p.jalur_minat_id!);
  }, [pilihanJalur.isError, pilihanJalur.data]);

  const tujuanAktif = useMemo(
    () => (tujuanQuery.isError ? [] : (tujuanQuery.data?.tujuan ?? []).filter((t) => t.status === 'aktif')),
    [tujuanQuery.isError, tujuanQuery.data]
  );

  const tujuanDimuat = JALUR_TUJUAN_AKTIF && tujuanQuery.isSuccess;
  const tujuanFokus = useMemo(
    () =>
      tujuanDimuat && !butirPribadi.isError
        ? pilihTujuanFokus(tujuanQuery.data?.tujuan, butirPribadi.data, {
            daftar: daftarJalur.data,
            pilihan: pilihanJalur.isError ? null : pilihanJalur.data,
          })
        : null,
    [tujuanDimuat, tujuanQuery.data, butirPribadi.isError, butirPribadi.data, daftarJalur.data, pilihanJalur.isError, pilihanJalur.data]
  );

  const langkah = useMemo(
    () =>
      pilihLangkahBerikutnya({
        kelas,
        butirPribadi: butirPribadi.isError ? null : butirPribadi.data,
        butirUmum: butirUmum.isError ? null : butirUmum.data?.kategori.flatMap((k) => k.butir),
        kemajuan: kemajuan.isError ? null : kemajuan.data,
        eventSekolah: eventSekolah.isError ? null : eventSekolah.data,
        namaMapel,
        tahapanLinimasa: tahapanLinimasa.isError ? null : tahapanLinimasa.data,
        jalurAktifIds,
        tujuanAktif,
        prodiImpian: tujuanQuery.data?.prodi_impian?.prodi_id ?? pengguna?.prodi_impian ?? null,
        jalurTujuanAktif: JALUR_TUJUAN_AKTIF,
        jalurSeleksiDipilih: !!jalurSeleksi,
      }),
    [
      kelas,
      butirPribadi.isError,
      butirPribadi.data,
      butirUmum.isError,
      butirUmum.data,
      kemajuan.isError,
      kemajuan.data,
      eventSekolah.isError,
      eventSekolah.data,
      namaMapel,
      tahapanLinimasa.isError,
      tahapanLinimasa.data,
      jalurAktifIds,
      tujuanAktif,
      tujuanQuery.data,
      pengguna?.prodi_impian,
      jalurSeleksi,
    ]
  );

  const arahModal: ArahV2 = useMemo(
    () => ({
      keadaan: 'tanya',
      opsi: opsiArah(daftarJalur.isError ? null : daftarJalur.data),
      galatJaringan: daftarJalur.isError && !bukanGalatJaringan(daftarJalur.error),
      muatUlang: () => {
        void daftarJalur.refetch();
        void pilihanJalur.refetch();
      },
      simpanTanda,
      pilihJalur,
      lewatiSesiIni: onTutupModal,
    }),
    [daftarJalur, pilihanJalur, simpanTanda, pilihJalur, onTutupModal]
  );

  return {
    memuat,
    galatJaringan,
    muatUlang,
    arahku,
    jumlahTujuanAktif: tujuanAktif.length,
    tujuanFokus,
    tujuanDimuat,
    langkah,
    sebabKosong: sebabKosongLangkah(butirPribadi.data),
    arahModal,
    pilihJalur,
  };
}
