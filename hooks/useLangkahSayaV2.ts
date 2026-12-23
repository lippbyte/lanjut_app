import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ApiError } from '../api/client';
import type {
  ButirDaftarPeriksa,
  ButirPribadi,
  DaftarTujuan,
  EventSekolah,
  IsiEvent,
  JalurMinat,
  KategoriDaftarPeriksa,
  Mapel,
  PilihanJalur,
  PilihanKartuEvent,
  Prodi,
  SimpanButirPribadi,
  Tujuan,
  UbahButirPribadi,
} from '../api/types';
import { gabungButirPribadi, hitungProgres, perluCatatanSnpmb, type Progres } from '../lib/daftarPeriksa';
import { untukPersiapanEvent } from '../lib/eventSekolah';
import { jalurTujuanAktif, navigasiV2Aktif } from '../lib/fiturApp';
import {
  bentukKirimanRisetProdi,
  modeLangkahSaya,
  rencanakanAlihButir,
  saringButirPribadiKonteksV2,
  tampilanBagianSeleksiPtnV2,
  type FilterKonteksLangkah,
  type TampilanBagianPtn,
} from '../lib/langkahSayaV2';
import { daftarSaranLangkahUntukKonteks, type SaranLangkahJalur } from '../lib/panduanJalurV2';
import { PESAN_RESPONS_TIDAK_SAH_TUJUAN } from '../lib/responsSah';
import { useSesi } from '../providers/AuthProvider';
import { ambilJalurTujuanSah } from './ambilResponsSah';
import {
  useButirPribadi,
  useHapusButirPribadi,
  useSimpanButirPribadi,
  useTandaiButirPribadi,
  useTundaButirPribadi,
  useUbahButirPribadi,
} from './useButirPribadi';
import { useEventSekolah, useHapusEvent, usePilihanKartuEvent, useSimpanEvent } from './useEventSekolah';
import { useKemajuan, useTandaiKemajuan } from './useKemajuan';
import { useMapel } from './useMapel';
import { useProdi } from './useProdi';
import { useProgresDaftarPeriksa, useSaringDaftarPeriksa } from './useProgresDaftarPeriksa';

const EXTRA = Constants.expoConfig?.extra;
const NAVIGASI_V2 = navigasiV2Aktif(EXTRA);
const JALUR_TUJUAN_AKTIF = jalurTujuanAktif(EXTRA);

const bukanGalatJaringan = (e: unknown) => e instanceof ApiError && (e.status === 403 || e.status === 404);

export type DataLangkahSayaV2 = {
  mode: 'kelas12' | 'smp' | 'sma1011';
  tampilanPtn: TampilanBagianPtn;
  memuat: boolean;
  galatJaringan: boolean;
  muatUlang: () => void;
  saring: {
    kelas: string | null;
    jalurSeleksi: string | null;
    pilihKelas: (k: string) => void;
    pilihJalur: (j: string) => void;
  };
  perluPilihJalur: boolean;
  filterKonteks: FilterKonteksLangkah;
  pilihFilterKonteks: (f: FilterKonteksLangkah) => void;
  jalurDisetujui: JalurMinat[];
  jalurAktif: JalurMinat[];
  tujuanAktif: Tujuan[];
  kategori: KategoriDaftarPeriksa[];
  kategoriPribadi: KategoriDaftarPeriksa[];
  kategoriPtn: KategoriDaftarPeriksa[];
  butirPribadiMap: ReadonlyMap<string, ButirPribadi>;
  butirDitunda: ButirPribadi[];
  templatTersimpanIds: ReadonlySet<string>;
  saranLangkah: SaranLangkahJalur[];
  selesaiIds: ReadonlySet<string>;
  pribadiIds: ReadonlySet<string>;
  progres: Progres;
  adaCatatanSnpmb: boolean;
  alihButir: (butir: ButirDaftarPeriksa, onSukses?: () => void) => void;
  hapusButirPribadi: (id: string, onSukses?: () => void) => void;
  tundaLangkah: (id: string, ditunda: boolean, onSukses?: () => void) => void;
  ubahLangkah: (p: { id: string; perubahan: UbahButirPribadi }, onSukses?: () => void) => void;
  tambahLangkah: (masukan: SimpanButirPribadi, onSukses?: () => void) => void;
  sedangMutasiLangkah: boolean;
  galatSimpanLangkah: { status?: number; kode?: string } | null;
  resetGalatSimpanLangkah: () => void;
  sedangHapusButir: boolean;
  galatAksiButir: boolean;
  risetProdi: {
    daftarProdi: Prodi[];
    memuatProdi: boolean;
    galatProdi: boolean;
    muatUlangProdi: () => void;
    prodiSudahTersimpanIds: ReadonlySet<string>;
    simpan: (prodiId: string, onSukses: () => void) => void;
    sedangSimpan: boolean;
    galatSimpan: { status?: number; kode?: string } | null;
    resetGalatSimpan: () => void;
  };
  smp: {
    bisaEvent: boolean;
    daftarEvent: EventSekolah[];
    mapel: Mapel[];
    pilihanKartu: PilihanKartuEvent[];
    simpanEvent: (p: { id?: string; isi: IsiEvent }, onSukses: () => void) => void;
    sedangSimpanEvent: boolean;
    kodeGalatSimpanEvent?: string;
    galatSimpanEvent: boolean;
    hapusEvent: (id: string, onSukses?: () => void) => void;
    sedangHapusEvent: boolean;
    galatHapusEvent: boolean;
  };
};

export function useLangkahSayaV2(konteksAwal?: FilterKonteksLangkah): DataLangkahSayaV2 {
  const { token, pengguna } = useSesi();
  const kelasAkun = pengguna?.kelas ?? null;
  const mode = modeLangkahSaya(kelasAkun);
  const aktif = NAVIGASI_V2 && !!token;
  const untukSmp = untukPersiapanEvent(kelasAkun);

  const [filterKonteks, setFilterKonteks] = useState<FilterKonteksLangkah>(
    konteksAwal ?? { jenis: 'semua' }
  );

  useEffect(() => {
    if (konteksAwal) setFilterKonteks(konteksAwal);
  }, [konteksAwal?.jenis, konteksAwal && 'id' in konteksAwal ? konteksAwal.id : undefined]);

  const saring = useSaringDaftarPeriksa();
  const hasilKelas12 = useProgresDaftarPeriksa(
    mode === 'kelas12' ? saring : { kelas: null, jalur_seleksi: null, rumpun: null, isPending: false }
  );
  const pribadiQuery = useButirPribadi();
  const kemajuanQuery = useKemajuan();
  const prodiQuery = useProdi();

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

  const tandaiKemajuan = useTandaiKemajuan();
  const tandaiPribadi = useTandaiButirPribadi();
  const hapusPribadi = useHapusButirPribadi();
  const simpanPribadi = useSimpanButirPribadi();
  const ubahPribadi = useUbahButirPribadi();
  const tundaPribadi = useTundaButirPribadi();

  const eventQuery = useEventSekolah(aktif && untukSmp);
  const mapelQuery = useMapel();
  const pilihanKartuQuery = usePilihanKartuEvent(aktif && untukSmp && Boolean(eventQuery.data));
  const simpanEventMut = useSimpanEvent();
  const hapusEventMut = useHapusEvent();

  const jalurDisetujui = useMemo(
    () => (jalurQuery.data ?? []).filter((j) => j.status_teks === 'disetujui'),
    [jalurQuery.data]
  );

  const jalurAktifIds = useMemo(() => {
    if (!JALUR_TUJUAN_AKTIF || pilihanQuery.isError || !pilihanQuery.data) return undefined;
    return pilihanQuery.data
      .filter((p) => p.status === 'aktif' && !p.jalur_belum_tersedia && Boolean(p.jalur_minat_id))
      .map((p) => p.jalur_minat_id!);
  }, [pilihanQuery.isError, pilihanQuery.data]);

  const jalurAktif = useMemo(() => {
    const idSet = new Set(jalurAktifIds ?? []);
    return jalurDisetujui.filter((j) => idSet.has(j.id));
  }, [jalurDisetujui, jalurAktifIds]);

  const tujuanAktif = useMemo(
    () => (tujuanQuery.data?.tujuan ?? []).filter((t) => t.status === 'aktif'),
    [tujuanQuery.data]
  );

  const semuaPribadi = pribadiQuery.data ?? [];
  const butirPribadiMap = useMemo(() => {
    const peta = new Map<string, ButirPribadi>();
    for (const b of semuaPribadi) peta.set(b.id, b);
    return peta;
  }, [semuaPribadi]);

  const sudahAdaProgresPtn = useMemo(() => {
    const adaKemajuan = (kemajuanQuery.data ?? []).some((k) => Boolean(k.selesai_pada));
    const adaButirPtn = semuaPribadi.some((b) => b.jenis === 'mapel_tka' || b.jenis === 'riset_kampus');
    return adaKemajuan || adaButirPtn;
  }, [kemajuanQuery.data, semuaPribadi]);

  const tampilanPtn = useMemo(
    () =>
      tampilanBagianSeleksiPtnV2({
        kelas: kelasAkun,
        jalurAktifIds,
        prodiImpian: tujuanQuery.data?.prodi_impian?.prodi_id ?? pengguna?.prodi_impian ?? null,
        sudahAdaProgresPtn,
      }),
    [kelasAkun, jalurAktifIds, tujuanQuery.data, pengguna?.prodi_impian, sudahAdaProgresPtn]
  );

  const butuhJalurSeleksi =
    mode === 'kelas12' && tampilanPtn === 'terbuka' && !saring.isPending && (!saring.kelas || !saring.jalur_seleksi);

  const pribadiTersaring = useMemo(
    () => saringButirPribadiKonteksV2(semuaPribadi, filterKonteks, tujuanAktif),
    [semuaPribadi, filterKonteks, tujuanAktif]
  );

  const butirDitunda = useMemo(() => pribadiTersaring.filter((b) => Boolean(b.ditunda_pada)), [pribadiTersaring]);
  const pribadiAktif = useMemo(() => pribadiTersaring.filter((b) => !b.ditunda_pada), [pribadiTersaring]);

  const kategoriPribadi = useMemo(
    () => gabungButirPribadi([], pribadiAktif).filter((k) => k.butir.length > 0),
    [pribadiAktif]
  );

  const kategoriPtn = useMemo(() => {
    if (mode !== 'kelas12' || !hasilKelas12.data || butuhJalurSeleksi) return [];
    // Pisahkan butir umum seleksi PTN dari butir pribadi agar langkah Bekerja/Wirausaha tetap utama.
    const pribadiSet = new Set(semuaPribadi.map((b) => b.id));
    return hasilKelas12.data.kategori
      .map((k) => ({ ...k, butir: k.butir.filter((b) => !pribadiSet.has(b.id)) }))
      .filter((k) => k.butir.length > 0);
  }, [mode, hasilKelas12.data, butuhJalurSeleksi, semuaPribadi]);

  const ikutPtnDalamDaftar = filterKonteks.jenis === 'semua' && tampilanPtn === 'terbuka';

  const kategori = useMemo(
    () => [...kategoriPribadi, ...(ikutPtnDalamDaftar ? kategoriPtn : [])],
    [kategoriPribadi, ikutPtnDalamDaftar, kategoriPtn]
  );

  const pribadiIds = useMemo(() => new Set(semuaPribadi.map((b) => b.id)), [semuaPribadi]);

  const selesaiIds = useMemo(() => {
    const set = new Set<string>();
    for (const k of kemajuanQuery.data ?? []) {
      if (k.selesai_pada) set.add(k.butir_id);
    }
    for (const b of semuaPribadi) {
      if (b.selesai_pada && !b.ditunda_pada) set.add(b.id);
    }
    return set;
  }, [kemajuanQuery.data, semuaPribadi]);

  const progres = useMemo(() => hitungProgres(kategori, selesaiIds), [kategori, selesaiIds]);

  useEffect(() => {
    if (!JALUR_TUJUAN_AKTIF || jalurQuery.isPending || pilihanQuery.isPending || tujuanQuery.isPending) return;
    if (filterKonteks.jenis === 'jalur' && !jalurAktif.some((j) => j.id === filterKonteks.id)) {
      setFilterKonteks({ jenis: 'semua' });
    } else if (filterKonteks.jenis === 'tujuan' && !tujuanAktif.some((t) => t.id === filterKonteks.id)) {
      setFilterKonteks({ jenis: 'semua' });
    }
  }, [filterKonteks, jalurAktif, tujuanAktif, jalurQuery.isPending, pilihanQuery.isPending, tujuanQuery.isPending]);

  const alihTertundaRef = useRef<{ sasaran: 'kemajuan' | 'butir_pribadi'; mulai: boolean; cb?: () => void } | null>(null);
  const hapusTertundaRef = useRef<{ mulai: boolean; cb?: () => void } | null>(null);

  useEffect(() => {
    const tertunda = alihTertundaRef.current;
    if (!tertunda) return;
    const mutasi = tertunda.sasaran === 'butir_pribadi' ? tandaiPribadi : tandaiKemajuan;
    if (mutasi.isPending) {
      tertunda.mulai = true;
      return;
    }
    if (tertunda.mulai || mutasi.isSuccess || mutasi.isError) {
      const { cb } = tertunda;
      alihTertundaRef.current = null;
      if (mutasi.isSuccess) cb?.();
    }
  }, [
    tandaiKemajuan.isPending,
    tandaiKemajuan.isSuccess,
    tandaiKemajuan.isError,
    tandaiPribadi.isPending,
    tandaiPribadi.isSuccess,
    tandaiPribadi.isError,
  ]);

  useEffect(() => {
    const tertunda = hapusTertundaRef.current;
    if (!tertunda) return;
    if (hapusPribadi.isPending) {
      tertunda.mulai = true;
      return;
    }
    if (tertunda.mulai || hapusPribadi.isSuccess || hapusPribadi.isError) {
      const { cb } = tertunda;
      hapusTertundaRef.current = null;
      if (hapusPribadi.isSuccess) cb?.();
    }
  }, [hapusPribadi.isPending, hapusPribadi.isSuccess, hapusPribadi.isError]);

  const alihButir = useCallback(
    (butir: ButirDaftarPeriksa, onSukses?: () => void) => {
      const rencana = rencanakanAlihButir({
        butirId: butir.id,
        pribadiIds,
        selesaiIds,
      });
      alihTertundaRef.current = onSukses ? { sasaran: rencana.sasaran, mulai: false, cb: onSukses } : null;
      if (rencana.sasaran === 'butir_pribadi') {
        tandaiPribadi.mutate({ id: rencana.id, selesai: rencana.selesai });
      } else {
        tandaiKemajuan.mutate({ butirId: rencana.butirId, selesai: rencana.selesai });
      }
    },
    [pribadiIds, selesaiIds, tandaiPribadi, tandaiKemajuan]
  );

  const hapusButirPribadi = useCallback(
    (id: string, onSukses?: () => void) => {
      hapusTertundaRef.current = onSukses ? { mulai: false, cb: onSukses } : null;
      hapusPribadi.mutate(id);
    },
    [hapusPribadi]
  );

  const tundaLangkah = useCallback(
    (id: string, ditunda: boolean, onSukses?: () => void) => {
      tundaPribadi.mutate({ id, ditunda }, { onSuccess: () => onSukses?.() });
    },
    [tundaPribadi]
  );

  const ubahLangkah = useCallback(
    (p: { id: string; perubahan: UbahButirPribadi }, onSukses?: () => void) => {
      ubahPribadi.mutate(p, { onSuccess: () => onSukses?.() });
    },
    [ubahPribadi]
  );

  const tambahLangkah = useCallback(
    (masukan: SimpanButirPribadi, onSukses?: () => void) => {
      simpanPribadi.mutate(masukan, { onSuccess: () => onSukses?.() });
    },
    [simpanPribadi]
  );

  const muatUlang = useCallback(() => {
    void pribadiQuery.refetch();
    void kemajuanQuery.refetch();
    // Checklist kelas 12 (GET /konten/checklist) ikut diulang; tanpa ini galatnya tidak pernah pulih (Task 05C.1).
    if (mode === 'kelas12') hasilKelas12.muatUlang();
    if (JALUR_TUJUAN_AKTIF) {
      void jalurQuery.refetch();
      void pilihanQuery.refetch();
      void tujuanQuery.refetch();
    }
    if (mode === 'kelas12' || mode === 'sma1011') void prodiQuery.refetch();
    if (untukSmp) {
      void eventQuery.refetch();
      void mapelQuery.refetch();
    }
  }, [pribadiQuery, kemajuanQuery, hasilKelas12, jalurQuery, pilihanQuery, tujuanQuery, prodiQuery, eventQuery, mapelQuery, mode, untukSmp]);

  const prodiSudahTersimpanIds = useMemo(
    () =>
      new Set(
        semuaPribadi
          .filter((b) => b.jenis === 'riset_kampus' && Boolean(b.prodi_id))
          .map((b) => b.prodi_id!)
      ),
    [semuaPribadi]
  );

  const templatTersimpanIds = useMemo(
    () =>
      new Set(
        semuaPribadi
          .filter((b) => b.jenis === 'langkah_jalur' && Boolean(b.kode_templat))
          .map((b) => b.kode_templat!)
      ),
    [semuaPribadi]
  );

  const saranLangkah = useMemo(() => {
    const konteksJalur =
      filterKonteks.jenis === 'jalur'
        ? [filterKonteks.id]
        : filterKonteks.jenis === 'tujuan'
          ? tujuanAktif.find((t) => t.id === filterKonteks.id)?.jalur_minat_id
            ? [tujuanAktif.find((t) => t.id === filterKonteks.id)!.jalur_minat_id!]
            : jalurAktifIds
          : jalurAktifIds;
    return daftarSaranLangkahUntukKonteks({ jalurAktifIds: konteksJalur });
  }, [filterKonteks, tujuanAktif, jalurAktifIds]);

  const simpanRisetProdi = useCallback(
    (prodiId: string, onSukses: () => void) => {
      const kiriman = bentukKirimanRisetProdi(prodiId);
      if (!kiriman) return;
      simpanPribadi.mutate(kiriman, { onSuccess: onSukses });
    },
    [simpanPribadi]
  );

  const galatSimpanLangkah = useMemo(() => {
    const err = simpanPribadi.error ?? ubahPribadi.error;
    if (!err) return null;
    return err instanceof ApiError ? { status: err.status, kode: err.kode } : {};
  }, [simpanPribadi.error, ubahPribadi.error]);

  // Centang (/kemajuan) ikut menentukan status tiap langkah: selama memuat atau bila gagal, daftar
  // tidak boleh tampil seolah belum ada yang dicentang (Task 05C.1, REV05C-02).
  const memuat =
    mode === 'kelas12'
      ? Boolean(saring.isPending) || (tampilanPtn === 'terbuka' && !butuhJalurSeleksi && hasilKelas12.isPending) || pribadiQuery.isPending || kemajuanQuery.isPending
      : pribadiQuery.isPending || kemajuanQuery.isPending || (untukSmp && eventQuery.isPending);

  const galatJaringan =
    (mode === 'kelas12' && !butuhJalurSeleksi && hasilKelas12.isError) ||
    (pribadiQuery.isError && !bukanGalatJaringan(pribadiQuery.error)) ||
    kemajuanQuery.isError ||
    (untukSmp && eventQuery.isError && !bukanGalatJaringan(eventQuery.error));

  const adaCatatanSnpmb =
    mode === 'kelas12' && ikutPtnDalamDaftar && !butuhJalurSeleksi ? perluCatatanSnpmb(kategoriPtn, pribadiIds) : false;

  const kodeGalatSimpanEvent = simpanEventMut.error instanceof ApiError ? simpanEventMut.error.kode : undefined;

  return {
    mode,
    tampilanPtn,
    memuat,
    galatJaringan,
    muatUlang,
    saring: {
      kelas: saring.kelas,
      jalurSeleksi: saring.jalur_seleksi,
      pilihKelas: (k: string) => saring.pilih({ kelas: k }),
      pilihJalur: (j: string) => saring.pilih({ jalur_seleksi: j }),
    },
    perluPilihJalur: butuhJalurSeleksi,
    filterKonteks,
    pilihFilterKonteks: setFilterKonteks,
    jalurDisetujui,
    jalurAktif,
    tujuanAktif,
    kategori,
    kategoriPribadi,
    kategoriPtn,
    butirPribadiMap,
    butirDitunda,
    templatTersimpanIds,
    saranLangkah,
    selesaiIds,
    pribadiIds,
    progres,
    adaCatatanSnpmb,
    alihButir,
    hapusButirPribadi,
    tundaLangkah,
    ubahLangkah,
    tambahLangkah,
    sedangMutasiLangkah: simpanPribadi.isPending || ubahPribadi.isPending,
    galatSimpanLangkah,
    resetGalatSimpanLangkah: () => {
      simpanPribadi.reset();
      ubahPribadi.reset();
    },
    sedangHapusButir: hapusPribadi.isPending,
    galatAksiButir: tandaiKemajuan.isError || tandaiPribadi.isError || hapusPribadi.isError || tundaPribadi.isError,
    risetProdi: {
      daftarProdi: prodiQuery.data ?? [],
      memuatProdi: prodiQuery.isPending,
      galatProdi: prodiQuery.isError,
      muatUlangProdi: () => {
        void prodiQuery.refetch();
      },
      prodiSudahTersimpanIds,
      simpan: simpanRisetProdi,
      sedangSimpan: simpanPribadi.isPending,
      galatSimpan: galatSimpanLangkah,
      resetGalatSimpan: () => simpanPribadi.reset(),
    },
    smp: {
      bisaEvent: untukSmp && !eventQuery.isError && Boolean(eventQuery.data),
      daftarEvent: eventQuery.data ?? [],
      mapel: mapelQuery.data ?? [],
      pilihanKartu: pilihanKartuQuery.data ?? [],
      simpanEvent: ({ id, isi }, onSukses) => simpanEventMut.mutate({ id, isi }, { onSuccess: onSukses }),
      sedangSimpanEvent: simpanEventMut.isPending,
      kodeGalatSimpanEvent,
      galatSimpanEvent: simpanEventMut.isError,
      hapusEvent: (id, onSukses) => hapusEventMut.mutate(id, { onSuccess: onSukses }),
      sedangHapusEvent: hapusEventMut.isPending,
      galatHapusEvent: hapusEventMut.isError,
    },
  };
}
