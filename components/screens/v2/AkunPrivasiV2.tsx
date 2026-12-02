import React, { useEffect, useMemo, useRef, useState } from 'react';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import type { GayaBelajar } from '../../../api/auth';
import { ApiError } from '../../../api/client';
import { useUnduhDataSaya } from '../../../hooks/useDataAkun';
import { usePersetujuan } from '../../../hooks/usePersetujuan';
import { useProdi } from '../../../hooks/useProdi';
import { useSaringDaftarPeriksa } from '../../../hooks/useProgresDaftarPeriksa';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { useUbahProfil } from '../../../hooks/useUbahProfil';
import {
  TEKS_AKUN_PRIVASI_V2 as T,
  TEKS_MODE_TAMPILAN,
  TEKS_PROFIL_AKUN_V2 as P,
  bisaCobaLagiUnduh,
  buatMuatanUbahProfilV2,
  emailTampilV2,
  labelSekolahProfilV2,
  pesanGalatUnduhV2,
  statusPendampingAkun,
  validasiProfilV2,
  type GalatValidasiProfilV2,
} from '../../../lib/akunPrivasiV2';
import { kelolaDataAkunAktif } from '../../../lib/fiturApp';
import { GAYA_BELAJAR, labelGayaBelajar } from '../../../lib/gayaBelajar';
import {
  JENIS_SEKOLAH_MENENGAH,
  KELAS_OPSI,
  LABEL_JENIS_SEKOLAH,
  tanyaJenisSekolah,
  type JenisSekolah,
  type Kelas,
} from '../../../lib/jenjang';
import { keadaanKebijakan } from '../../../lib/kebijakanPrivasi';
import { useSesi } from '../../../providers/AuthProvider';
import { elevasi, garis, keluargaHuruf, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Isian, PesanStatus, Pilihan, Sentuh, Teks, Tombol, type RefTeksIsian } from '../../v2';
import { DialogV2 } from './DialogV2';
import { GridResponsifV2 } from './GridResponsifV2';

const KELOLA_DATA_AKUN = kelolaDataAkunAktif(Constants.expoConfig?.extra);

/**
 * Layar Akun & Privasi v2 (`/akun`, LANJUT_037, di balik EXPO_PUBLIC_NAVIGASI_V2 bersama
 * EXPO_PUBLIC_KELOLA_DATA_AKUN — keduanya mati bawaan).
 *
 * Susunan kartu dari atas:
 * 1. Akunku: nama tampilan, nama pengguna, dan email tampil utuh (bertumpuk penuh tanpa potongan) + tautan kebijakan privasi v1.
 * 2. Tampilan: kontrol segmen Ikuti sistem / Terang / Gelap dengan penanda tertulis ("Aktif") dan ikon centang (hanya lokal di perangkat, 031b).
 * 3. Datamu: tombol Unduh data saya dengan penjelasan jujur, memuat, berhasil, dan galat + Coba lagi.
 * 4. Hapus akun: kartu terpisah di bawah dengan penanda bahaya tertulis ("Tindakan permanen") dan gaya hati-hati yang tenang.
 * 5. Keluar: tombol sekunder jelas (memakai fungsi pembersihan AuthProvider yang sama dengan v1).
 */
export function AkunPrivasiV2() {
  const { pengguna, keluar } = useSesi();
  const { pakaiSidebar } = useResponsifV2();
  const router = useRouter();
  const { mode, warna, pilihan, ubahPilihan, saklarAktif: modeGelapAktif } = useTemaV2();
  const persetujuan = usePersetujuan();
  const prodi = useProdi();
  const saring = useSaringDaftarPeriksa();
  const ubahProfil = useUbahProfil();
  const unduh = useUnduhDataSaya();
  const [prosesKeluar, setProsesKeluar] = useState(false);
  const [editTerbuka, setEditTerbuka] = useState(false);
  const [baruSimpanProfil, setBaruSimpanProfil] = useState(false);
  const [pengumumanStatus, setPengumumanStatus] = useState('');
  const pilihanAwalRef = useRef(pilihan);

  useEffect(() => {
    if (pilihan !== pilihanAwalRef.current) {
      pilihanAwalRef.current = pilihan;
      setPengumumanStatus(T.statusTemaBerubah);
    }
  }, [pilihan]);

  useEffect(() => {
    if (baruSimpanProfil) setPengumumanStatus(P.berhasilSimpan);
  }, [baruSimpanProfil]);

  useEffect(() => {
    if (unduh.isSuccess) setPengumumanStatus(T.unduhSelesai);
  }, [unduh.isSuccess]);

  if (!pengguna) return null;

  const bayangan = mode === 'terang' ? elevasi.angkat : elevasi.datar;
  const perluTerima =
    persetujuan.data != null && !['diterima', 'tidak_tersedia'].includes(keadaanKebijakan(persetujuan.data));
  const pendamping = statusPendampingAkun({
    memuat: persetujuan.isPending,
    galat: persetujuan.isError,
    data: persetujuan.data,
  });
  const namaProdi = pengguna.prodi_impian
    ? prodi.data?.find((item) => item.id === pengguna.prodi_impian)?.nama ??
      (prodi.isPending ? P.memuatProdi : P.prodiTersimpan)
    : P.belumDipilihOpsional;
  const namaGaya = labelGayaBelajar(pengguna.gaya_belajar) ?? P.belumDipilihOpsional;

  const bukaEditProfil = () => {
    setBaruSimpanProfil(false);
    ubahProfil.reset();
    setEditTerbuka(true);
  };

  const onKeluar = async () => {
    setProsesKeluar(true);
    await keluar();
  };

  return (
    <View style={pakaiSidebar ? s.wadahDesktop : s.wadah}>
      {Platform.OS === 'web' ? (
        <View
          nativeID="status-akun-privasi"
          style={s.srOnlyWeb}
          accessibilityLiveRegion="polite"
          {...({ tabIndex: -1, role: 'status', 'aria-live': 'polite' } as any)}
        >
          <Teks varian="keterangan">{pengumumanStatus}</Teks>
        </View>
      ) : null}

      <Teks varian="h1">{T.judul}</Teks>

      <GridResponsifV2 maksKolom={2} jarak={ruang.r3}>
        {/* 1. Akunku */}
        <View
          style={StyleSheet.flatten([
            s.kartu,
            bayangan,
            { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
          ])}
        >
          <Teks varian="h2">{T.kartuAkunku}</Teks>
          <View style={s.identitas}>
            <Teks varian="judulKecil">{pengguna.nama_tampilan}</Teks>
            <Teks varian="badanKecil" warna="teksSekunder">
              {`@${pengguna.nama_pengguna}`}
            </Teks>
          </View>

          <View style={StyleSheet.flatten([s.blokEmail, { borderTopColor: warna.garisHalus }])}>
            <Teks varian="keterangan" warna="teksSekunder">
              {T.labelEmail}
            </Teks>
            <Teks varian="badanKecil" gaya={s.emailUtuh}>
              {emailTampilV2(pengguna.email)}
            </Teks>
          </View>

          <View style={StyleSheet.flatten([s.blokEmail, { borderTopColor: warna.garisHalus }])}>
            <View style={s.barisInfoProfil}>
              <Teks varian="keterangan" warna="teksSekunder">
                {P.labelKelasSekolah}
              </Teks>
              <Teks varian="badanKecil">
                {labelSekolahProfilV2(pengguna.kelas, pengguna.jenis_sekolah)}
              </Teks>
            </View>
            <View style={s.barisInfoProfil}>
              <Teks varian="keterangan" warna="teksSekunder">
                {P.labelProdi}
              </Teks>
              <Teks varian="badanKecil" warna={pengguna.prodi_impian ? 'teks' : 'teksSekunder'}>
                {namaProdi}
              </Teks>
            </View>
            <View style={s.barisInfoProfil}>
              <Teks varian="keterangan" warna="teksSekunder">
                {P.labelGayaBelajar}
              </Teks>
              <Teks varian="badanKecil" warna={pengguna.gaya_belajar ? 'teks' : 'teksSekunder'}>
                {namaGaya}
              </Teks>
            </View>
            <View style={s.barisInfoProfil}>
              <Teks varian="keterangan" warna="teksSekunder">
                {P.labelIzinPendamping}
              </Teks>
              <View style={s.barisStatusBaca}>
                <Ikon
                  nama={pendamping.tercatat ? 'centang' : 'info'}
                  ukuran={ukuran.ikon}
                  warna={pendamping.tercatat ? warna.sukses : warna.teksSekunder}
                />
                <Teks varian="badanKecil" gaya={s.teksTebal}>
                  {pendamping.nilai}
                </Teks>
              </View>
              <Teks varian="keterangan" warna="teksSekunder">
                {pendamping.keterangan}
              </Teks>
            </View>
          </View>

          {baruSimpanProfil ? (
            <PesanStatus jenis="sukses" berlatar>
              {P.berhasilSimpan}
            </PesanStatus>
          ) : null}

          <View style={StyleSheet.flatten([s.blokTautan, { borderTopColor: warna.garisHalus }])}>
            <Tombol
              varian="sekunder"
              label={P.tombolUbah}
              penuh
              onPress={bukaEditProfil}
            />
            {perluTerima ? (
              <Tombol
                varian="sekunder"
                label={T.terimaKebijakan}
                penuh
                onPress={() => router.push('/terima-kebijakan' as any)}
              />
            ) : null}
            <Sentuh
              peran="link"
              label={T.kebijakanPrivasi}
              onPress={() => router.push('/kebijakan-privasi' as any)}
              gaya={({ ditekan, hover }) => [
                s.tautanKebijakan,
                { backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.transparan },
              ]}
            >
              <Ikon nama="info" ukuran={ukuran.ikon} warna={warna.aksen} />
              <Teks varian="badanKecil" warna="aksen" garisBawah>
                {T.kebijakanPrivasi}
              </Teks>
            </Sentuh>
          </View>
        </View>

        {/* 2. Tampilan (hanya saat EXPO_PUBLIC_MODE_GELAP=1; lokal di perangkat, tidak ke server) */}
        {modeGelapAktif ? (
          <View
            style={StyleSheet.flatten([
              s.kartu,
              bayangan,
              { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
            ])}
          >
            <Teks varian="h2">{TEKS_MODE_TAMPILAN.judul}</Teks>
            <View
              style={s.segmenWadah}
              accessibilityRole="radiogroup"
              accessibilityLabel={TEKS_MODE_TAMPILAN.judul}
            >
              {TEKS_MODE_TAMPILAN.opsi.map((o) => {
                const aktif = pilihan === o.nilai;
                return (
                  <Sentuh
                    key={o.nilai}
                    peran="radio"
                    label={aktif ? `${o.label}, ${T.modeAktif}` : o.label}
                    terpilih={aktif}
                    dicentang={aktif}
                    onPress={() => ubahPilihan(o.nilai)}
                    gaya={({ ditekan, hover }) => [
                      s.segmenItem,
                      {
                        backgroundColor: aktif || ditekan || hover ? warna.permukaanLembut : warna.halaman,
                        borderColor: aktif ? warna.aksen : warna.garisKontrol,
                        borderWidth: aktif ? garis.fokus : garis.tipis,
                      },
                    ]}
                  >
                    <Ikon
                      nama={o.ikon}
                      ukuran={ukuran.ikon}
                      warna={aktif ? warna.aksen : warna.teksSekunder}
                      bobot={aktif ? 'fill' : 'regular'}
                    />
                    <Teks
                      varian="keterangan"
                      warna={aktif ? 'aksen' : 'teks'}
                      rata="center"
                      gaya={aktif ? s.teksTebal : undefined}
                    >
                      {o.label}
                    </Teks>
                    {aktif ? (
                      <View style={s.penandaAktif}>
                        <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.aksen} />
                        <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                          {T.modeAktif}
                        </Teks>
                      </View>
                    ) : null}
                  </Sentuh>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* 3. Datamu (hanya saat EXPO_PUBLIC_KELOLA_DATA_AKUN=1) */}
        {KELOLA_DATA_AKUN ? (
          <View
            style={StyleSheet.flatten([
              s.kartu,
              bayangan,
              { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
            ])}
          >
            <Teks varian="h2">{T.kartuDatamu}</Teks>
            <Teks varian="badanKecil" warna="teksSekunder">
              {T.penjelasUnduh}
            </Teks>
            <Tombol
              varian="utama"
              label={unduh.isPending ? T.unduhProses : T.unduh}
              memuat={unduh.isPending}
              penuh
              onPress={() => unduh.mutate()}
            />
            {unduh.isSuccess ? (
              <PesanStatus jenis="sukses" berlatar>
                {T.unduhSelesai}
              </PesanStatus>
            ) : null}
            {unduh.isError ? (
              <View style={s.galatWadah}>
                <PesanStatus jenis="galat" berlatar>
                  {pesanGalatUnduhV2(unduh.error.kode)}
                </PesanStatus>
                {bisaCobaLagiUnduh(unduh.error.kode) ? (
                  <Tombol varian="sekunder" label={T.cobaLagi} onPress={() => unduh.mutate()} />
                ) : null}
              </View>
            ) : null}
          </View>
        ) : null}
      </GridResponsifV2>

      {/* 4. Hapus akun (kartu terpisah di bawah, tenang namun tegas tertulis) */}
      {KELOLA_DATA_AKUN ? (
        <View style={StyleSheet.flatten([s.pemisahBahaya, { borderTopColor: warna.garisHalus }])}>
          <View
            style={StyleSheet.flatten([
              s.kartu,
              s.kartuBahaya,
              bayangan,
              { backgroundColor: warna.permukaan, borderColor: warna.galat },
            ])}
          >
            <View style={s.barisPeringatan}>
              <Ikon nama="waspada" ukuran={ukuran.ikon} warna={warna.galat} />
              <Teks varian="keterangan" warna="galat" gaya={s.teksTebal}>
                {T.tandaPermanen}
              </Teks>
            </View>
            <Teks varian="h2">{T.kartuHapus}</Teks>
            <Sentuh
              peran="button"
              label={T.bukaHapus}
              onPress={() => router.push('/hapus-akun' as any)}
              gaya={({ ditekan, hover }) => [
                s.tombolBahaya,
                {
                  backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.galatLatar,
                  borderColor: warna.galat,
                },
              ]}
            >
              <Ikon nama="hapus" ukuran={ukuran.ikon} warna={warna.galat} />
              <Teks varian="tombol" warna="galat" rata="center">
                {T.bukaHapus}
              </Teks>
            </Sentuh>
          </View>
        </View>
      ) : null}

      {/* 5. Keluar (tombol sekunder jelas) */}
      <Tombol
        varian="sekunder"
        label={prosesKeluar ? T.keluarProses : T.keluar}
        memuat={prosesKeluar}
        penuh
        onPress={onKeluar}
      />

      <DialogUbahProfilV2
        terbuka={editTerbuka}
        pengguna={pengguna}
        prodi={prodi}
        sedangSimpan={ubahProfil.isPending}
        galatServer={
          ubahProfil.isError
            ? ubahProfil.error instanceof ApiError
              ? ubahProfil.error.message
              : P.galatSimpanUmum
            : null
        }
        onBersihkanGalatServer={() => {
          if (ubahProfil.isError) ubahProfil.reset();
        }}
        onTutup={() => setEditTerbuka(false)}
        onSimpan={(muatan, kelasSebelumnya) => {
          if (Object.keys(muatan).length === 0) {
            setEditTerbuka(false);
            return;
          }
          ubahProfil.mutate(muatan, {
            onSuccess: (profilBaru) => {
              if (profilBaru.kelas && profilBaru.kelas !== kelasSebelumnya) {
                saring.pilih({ kelas: profilBaru.kelas });
              }
              setBaruSimpanProfil(true);
              setEditTerbuka(false);
            },
          });
        }}
      />
    </View>
  );
}

function DialogUbahProfilV2({
  terbuka,
  pengguna,
  prodi,
  sedangSimpan,
  galatServer,
  onBersihkanGalatServer,
  onTutup,
  onSimpan,
}: {
  terbuka: boolean;
  pengguna: NonNullable<ReturnType<typeof useSesi>['pengguna']>;
  prodi: ReturnType<typeof useProdi>;
  sedangSimpan: boolean;
  galatServer: string | null;
  onBersihkanGalatServer: () => void;
  onTutup: () => void;
  onSimpan: (muatan: ReturnType<typeof buatMuatanUbahProfilV2>, kelasSebelumnya: Kelas | null) => void;
}) {
  const { warna } = useTemaV2();
  const [namaTampilan, setNamaTampilan] = useState(pengguna.nama_tampilan);
  const [kelas, setKelas] = useState<Kelas | null>(pengguna.kelas);
  const [jenisSekolah, setJenisSekolah] = useState<JenisSekolah | null>(pengguna.jenis_sekolah ?? null);
  const [prodiImpian, setProdiImpian] = useState<string | null>(pengguna.prodi_impian);
  const [gayaBelajar, setGayaBelajar] = useState<GayaBelajar | null>(pengguna.gaya_belajar ?? null);
  const [galat, setGalat] = useState<GalatValidasiProfilV2>({});
  const namaRef = useRef<RefTeksIsian | null>(null);

  useEffect(() => {
    if (!terbuka) return;
    setNamaTampilan(pengguna.nama_tampilan);
    setKelas(pengguna.kelas);
    setJenisSekolah(pengguna.jenis_sekolah ?? null);
    setProdiImpian(pengguna.prodi_impian);
    setGayaBelajar(pengguna.gaya_belajar ?? null);
    setGalat({});
  }, [terbuka, pengguna]);

  const opsiKelas = useMemo(
    () => KELAS_OPSI.map((k) => ({ nilai: k, label: `Kelas ${k}` })),
    []
  );
  const opsiJenis = useMemo(
    () => JENIS_SEKOLAH_MENENGAH.map((j) => ({ nilai: j, label: LABEL_JENIS_SEKOLAH[j] })),
    []
  );
  const opsiProdi = useMemo(
    () => [
      { nilai: '', label: P.tidakPilihProdi },
      ...(prodi.data ?? []).map((item) => ({ nilai: item.id, label: item.nama })),
    ],
    [prodi.data]
  );
  const opsiGaya = useMemo(
    () => [
      { nilai: '', label: P.tidakPilihGaya },
      ...GAYA_BELAJAR.map((g) => ({ nilai: g.id, label: g.label, keterangan: g.keterangan })),
    ],
    []
  );

  const perluJenis = tanyaJenisSekolah(kelas);
  const kirim = () => {
    const hasilGalat = validasiProfilV2({ namaTampilan, kelas, jenisSekolah });
    setGalat(hasilGalat);
    if (Object.keys(hasilGalat).length > 0 || !kelas) {
      if (hasilGalat.nama) namaRef.current?.focus?.();
      return;
    }
    const muatan = buatMuatanUbahProfilV2({
      saatIni: pengguna,
      namaTampilan,
      kelas,
      jenisSekolah,
      prodiImpian,
      gayaBelajar,
      prodiSiap: !prodi.isError && !!prodi.data,
    });
    onSimpan(muatan, pengguna.kelas);
  };

  return (
    <DialogV2 terbuka={terbuka} label={P.judulModal} amanTutup={!sedangSimpan} onTutup={onTutup}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={StyleSheet.flatten([s.wadahModal, { backgroundColor: warna.halaman }])}
      >
        <View
          style={StyleSheet.flatten([
            s.modalBilahAtas,
            { backgroundColor: warna.permukaan, borderBottomColor: warna.garisHalus },
          ])}
        >
          <Teks varian="h1" gaya={s.fleks}>
            {P.judulModal}
          </Teks>
          <Tombol varian="teks" label={P.batal} nonaktif={sedangSimpan} onPress={onTutup} />
        </View>
        <ScrollView contentContainerStyle={s.gulirModal} keyboardShouldPersistTaps="handled">
          <Teks varian="badanKecil" warna="teksSekunder">
            {P.ringkasanModal}
          </Teks>

          <Isian
            label={P.labelNama}
            wajib
            petunjuk={P.petunjukNama}
            nilai={namaTampilan}
            onUbah={(v) => {
              setNamaTampilan(v);
              onBersihkanGalatServer();
              if (galat.nama) setGalat((g) => ({ ...g, nama: undefined }));
            }}
            galat={galat.nama}
            inputRef={namaRef}
            fokusAwal
          />

          <Pilihan
            judul={P.modalKelas}
            mode="satu"
            opsi={opsiKelas}
            terpilih={kelas ? [kelas] : []}
            galat={galat.kelas}
            onUbah={([k]) => {
              const kelasBaru = k as Kelas;
              setKelas(kelasBaru);
              onBersihkanGalatServer();
              if (!tanyaJenisSekolah(kelasBaru)) setJenisSekolah('SMP');
              else if (jenisSekolah === 'SMP') setJenisSekolah(null);
              setGalat((g) => ({ ...g, kelas: undefined, jenis: undefined }));
            }}
          />

          {perluJenis ? (
            <Pilihan
              judul={P.modalJenisSekolah}
              mode="satu"
              opsi={opsiJenis}
              terpilih={jenisSekolah && jenisSekolah !== 'SMP' ? [jenisSekolah] : []}
              galat={galat.jenis}
              onUbah={([j]) => {
                setJenisSekolah(j as JenisSekolah);
                onBersihkanGalatServer();
                setGalat((g) => ({ ...g, jenis: undefined }));
              }}
            />
          ) : kelas ? (
            <Teks varian="keterangan" warna="teksSekunder">
              {P.catatanSmp}
            </Teks>
          ) : null}

          <View style={s.seksiModal}>
            <Teks varian="keterangan" warna="teksSekunder">
              {P.petunjukProdi}
            </Teks>
            {prodi.isError ? (
              <Teks varian="keterangan" warna="galat">
                {P.galatMuatProdi}
              </Teks>
            ) : null}
            <Pilihan
              judul={P.modalProdi}
              mode="satu"
              opsi={opsiProdi}
              terpilih={[prodiImpian ?? '']}
              memuat={prodi.isPending}
              onUbah={([v]) => {
                onBersihkanGalatServer();
                setProdiImpian(v ? v : null);
              }}
            />
          </View>

          <Pilihan
            judul={P.modalGayaBelajar}
            mode="satu"
            opsi={opsiGaya}
            terpilih={[gayaBelajar ?? '']}
            onUbah={([v]) => {
              onBersihkanGalatServer();
              setGayaBelajar((v ? v : null) as GayaBelajar | null);
            }}
          />

          {galatServer ? (
            <PesanStatus jenis="galat" berlatar>
              {galatServer}
            </PesanStatus>
          ) : null}
        </ScrollView>

        <View
          style={StyleSheet.flatten([
            s.kakiModal,
            { borderTopColor: warna.garisHalus, backgroundColor: warna.halaman },
          ])}
        >
          <Tombol
            varian="utama"
            label={sedangSimpan ? P.menyimpan : P.simpan}
            memuat={sedangSimpan}
            penuh
            onPress={kirim}
          />
          <Tombol varian="sekunder" label={P.batal} penuh nonaktif={sedangSimpan} onPress={onTutup} />
        </View>
      </KeyboardAvoidingView>
    </DialogV2>
  );
}

const s = StyleSheet.create({
  wadah: {
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r3,
    gap: ruang.r3,
  },
  wadahDesktop: {
    paddingVertical: ruang.r4,
    gap: ruang.r3,
  },
  kartu: {
    padding: ruang.r3,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    gap: ruang.r2,
    minWidth: 0,
  },
  srOnlyWeb: {
    position: 'absolute',
    left: -9999,
    width: garis.tipis,
    height: garis.tipis,
    overflow: 'hidden',
  },
  fleks: {
    flex: 1,
    minWidth: 0,
  },
  identitas: {
    gap: ruang.r1,
    minWidth: 0,
  },
  blokEmail: {
    paddingTop: ruang.r2,
    borderTopWidth: garis.tipis,
    gap: ruang.r1,
    width: '100%',
    minWidth: 0,
  },
  emailUtuh: {
    width: '100%',
    flexShrink: 1,
  },
  blokTautan: {
    paddingTop: ruang.r2,
    borderTopWidth: garis.tipis,
    gap: ruang.r2,
  },
  tautanKebijakan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r1,
    borderRadius: radius.kecil,
    alignSelf: 'flex-start',
  },
  barisInfoProfil: {
    gap: ruang.r1,
    minWidth: 0,
  },
  barisStatusBaca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
  },
  wadahModal: {
    flex: 1,
    minHeight: 0,
  },
  modalBilahAtas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ruang.r2,
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r1,
    borderBottomWidth: garis.tipis,
  },
  gulirModal: {
    padding: ruang.tepi,
    gap: ruang.r2,
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  seksiModal: {
    gap: ruang.r1,
  },
  kakiModal: {
    padding: ruang.tepi,
    gap: ruang.r2,
    borderTopWidth: garis.tipis,
  },
  segmenWadah: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ruang.r1,
  },
  segmenItem: {
    flex: 1,
    minWidth: ukuran.pilMin,
    alignItems: 'center',
    justifyContent: 'center',
    gap: ruang.r1,
    paddingVertical: ruang.r2,
    paddingHorizontal: ruang.r1,
    borderRadius: radius.kecil,
  },
  penandaAktif: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
  },
  teksTebal: {
    fontFamily: keluargaHuruf.badanTebal,
  },
  galatWadah: {
    gap: ruang.r2,
  },
  pemisahBahaya: {
    marginTop: ruang.r2,
    paddingTop: ruang.r3,
    borderTopWidth: garis.tipis,
  },
  kartuBahaya: {
    borderWidth: garis.tipis,
  },
  barisPeringatan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
  },
  tombolBahaya: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ruang.r1,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r3,
    borderRadius: radius.pil,
    borderWidth: garis.tipis,
  },
});
