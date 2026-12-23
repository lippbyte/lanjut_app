import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import Constants from 'expo-constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import type {
  ButirDaftarPeriksa,
  ButirPribadi,
  EventSekolah,
  IsiEvent,
  JalurMinat,
  JenisEvent,
  KategoriDaftarPeriksa,
  Prodi,
  Tujuan,
} from '../../../api/types';
import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useLangkahSayaV2, type DataLangkahSayaV2 } from '../../../hooks/useLangkahSayaV2';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { CATATAN_KATEGORI, type Progres } from '../../../lib/daftarPeriksa';
import {
  MAKS_MATERI,
  TEKS_EVENT,
  labelJenis,
  periksaIsianEvent,
  pilihanJenis,
  pisahEvent,
  selisihHari,
  tampilanMateri,
  teksHitungMundur,
} from '../../../lib/eventSekolah';
import { TEKS_ARAH_SAYA } from '../../../lib/arahSaya';
import { alatBelajarAktif } from '../../../lib/fiturApp';
import {
  OPSI_JALUR_SELEKSI_LANGKAH,
  OPSI_KELAS_LANGKAH,
  TEKS_LANGKAH_SAYA,
  aksiKosongLangkahSaya,
  aksiTambahRisetProdi,
  dahulukanButir,
  kalimatProgresLangkah,
  kelompokkanProdiPerRumpun,
  labelHapusButirPribadi,
  persenProgres,
  pesanGalatRisetProdi,
  ringkasanMetaLangkahPribadiV2,
  saringDaftarProdi,
  teksRingkasanProgres,
  type FilterKonteksLangkah,
} from '../../../lib/langkahSayaV2';
import { formatTanggal } from '../../../lib/linimasa';
import { TEKS_PANDUAN_JALUR_V2 } from '../../../lib/panduanJalurV2';
import { useSesi } from '../../../providers/AuthProvider';
import { elevasi, garis, keluargaHuruf, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import {
  Ikon,
  Isian,
  Kartu,
  KeadaanGalat,
  KeadaanKosong,
  KotakCentang,
  Lipat,
  PanahLipat,
  Percik,
  PesanStatus,
  PlaceholderMemuat,
  Sentuh,
  Teks,
  Tombol,
  type RefTeksIsian,
} from '../../v2';
import { BilahProgres } from './ArahSayaUI';
import { DialogV2 } from './DialogV2';
import { GridResponsifV2 } from './GridResponsifV2';
import { HalamanLangit, IlustrasiKosong } from './HalamanLangit';
import { JejakProgres } from './JejakProgres';

const UKURAN_KOTAK_CENTANG = ukuran.ikon + garis.fokus * 2;
const ALAT_BELAJAR = alatBelajarAktif(Constants.expoConfig?.extra);
const PERILAKU_PAPAN_KETIK = Platform.OS === 'ios' ? 'padding' : undefined;

/**
 * Layar Langkah Saya v2 (`/langkah-saya`, LANJUT_032, saklar EXPO_PUBLIC_NAVIGASI_V2).
 * - Reskin daftar periksa dengan satu progres ringkas di atas ("3 dari 8 selesai" + batang progres).
 * - Kotak centang >= 44 pt dengan `accessibilityRole="checkbox"` dan `accessibilityState.checked`.
 * - Butir selesai tampil tenang (tanpa coretan agresif); kalimat hangat singkat saat semua selesai.
 * - Ilustrasi keadaan kosong mendampingi satu kelinci di kepala halaman.
 * - Mempertahankan seluruh perilaku data v1 (`kemajuan_pengguna`, `butir_pribadi`, dan `event_sekolah` SMP).
 */
export function LangkahSayaV2() {
  const { warna } = useTemaV2();
  const { adalahDesktop } = useResponsifV2();
  const kurangiGerak = useKurangiGerak();
  const router = useRouter();
  const params = useLocalSearchParams<{
    jalurId?: string;
    tujuanId?: string;
    sorot?: string;
    tambah?: string;
    saran?: string;
    ditunda?: string;
  }>();
  // Konteks dari kartu "Langkah berikutnya": butir atau jadwal yang disorot.
  const sorot = typeof params.sorot === 'string' ? params.sorot : undefined;
  const konteksParam = useMemo<FilterKonteksLangkah | undefined>(() => {
    if (typeof params.tujuanId === 'string' && params.tujuanId.trim()) {
      return { jenis: 'tujuan', id: params.tujuanId.trim() };
    }
    if (typeof params.jalurId === 'string' && params.jalurId.trim()) {
      return { jenis: 'jalur', id: params.jalurId.trim() };
    }
    return undefined;
  }, [params.tujuanId, params.jalurId]);

  const { pengguna } = useSesi();
  const data = useLangkahSayaV2(konteksParam);
  const [konfirmasiHapusId, setKonfirmasiHapusId] = useState<string | null>(null);
  const [formEventSmp, setFormEventSmp] = useState<{ event?: EventSekolah } | null>(null);
  const [modalRisetTerbuka, setModalRisetTerbuka] = useState(false);
  const [modalTambahTerbuka, setModalTambahTerbuka] = useState(false);
  const [ditundaTerbuka, setDitundaTerbuka] = useState(params.ditunda === '1');
  const [saranUtama, setSaranUtama] = useState<string | undefined>();
  const [ptnOpsionalTerbuka, setPtnOpsionalTerbuka] = useState(false);
  const [pengumumanStatus, setPengumumanStatus] = useState('');
  const fokusAksiRef = useRef<{ jenis: 'batal_hapus' | 'hapus' | 'status'; id?: string } | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const sasaran = fokusAksiRef.current;
    if (!sasaran) return;
    fokusAksiRef.current = null;
    if (document.querySelector('[role="dialog"]')) return;
    const targetId =
      sasaran.jenis === 'batal_hapus' && sasaran.id
        ? `konf-batal-${sasaran.id}`
        : sasaran.jenis === 'hapus' && sasaran.id
          ? `tombol-hapus-${sasaran.id}`
          : 'status-langkah-saya';
    const el = document.getElementById(targetId);
    const kontrol =
      sasaran.jenis === 'status'
        ? el
        : ((el?.querySelector?.('button, [role="button"]') as HTMLElement | null) ?? el);
    if (kontrol instanceof HTMLElement && typeof kontrol.focus === 'function') {
      kontrol.focus({ preventScroll: true });
    }
  }, [konfirmasiHapusId, pengumumanStatus]);

  const aksiKosong = aksiKosongLangkahSaya({
    kelas: pengguna?.kelas,
    bisaEventSmp: data.smp.bisaEvent,
    alatBelajar: ALAT_BELAJAR,
  });
  const aksiRisetProdi = aksiTambahRisetProdi(pengguna?.kelas);

  const bukaModalRiset = () => {
    data.risetProdi.resetGalatSimpan();
    setModalRisetTerbuka(true);
  };

  const bukaModalTambah = () => {
    data.resetGalatSimpanLangkah();
    setModalTambahTerbuka(true);
  };

  // `tambah=1` membuka jendela tambah sekali; param dibuang agar muat ulang tidak membukanya lagi.
  useEffect(() => {
    if (params.tambah !== '1' || data.memuat || data.galatJaringan) return;
    setSaranUtama(typeof params.saran === 'string' ? params.saran : undefined);
    bukaModalTambah();
    router.setParams({ tambah: undefined, saran: undefined } as any);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.tambah, data.memuat, data.galatJaringan]);

  const bukaJalurTujuan = () => {
    router.push('/jalur-tujuan' as any);
  };

  const labelTombolKosong =
    data.smp.bisaEvent && aksiKosong
      ? aksiKosong.label
      : TEKS_LANGKAH_SAYA.tambahLangkah;
  // Kepala halaman sudah memuat tombol "Tambah langkah". Keadaan kosong tidak mengulang tombol utama yang sama persis
  // di layar yang sama; ia hanya memakai tombolnya sendiri bila aksinya lain (mis. "Tambah jadwal" di SMP).
  const tombolKosongSendiri = labelTombolKosong !== TEKS_LANGKAH_SAYA.tambahLangkah;
  const jalankanAksiKosong = () => {
    if (data.smp.bisaEvent && aksiKosong?.jenis === 'tambah_jadwal') {
      setFormEventSmp({});
      return;
    }
    bukaModalTambah();
  };

  const tidakAdaIsiSamaSekali =
    data.kategori.length === 0 &&
    data.butirDitunda.length === 0 &&
    !data.perluPilihJalur &&
    data.tampilanPtn !== 'lipatan_opsional' &&
    (!data.smp.bisaEvent || (data.smp.daftarEvent.length === 0 && formEventSmp === null));

  const daftarKategoriTampil = dahulukanButir(
    data.tampilanPtn === 'terbuka' ? data.kategori : data.kategoriPribadi,
    sorot
  );
  // Kartu progres turun ke bawah daftar supaya butir sorotan terlihat tanpa menggulir. Tidak
  // bergantung pada status centang, agar tata letak tidak melompat saat butirnya dicentang.
  const sorotDiPuncak = !!sorot && daftarKategoriTampil[0]?.butir[0]?.id === sorot;
  const kartuProgres = <KartuProgresV2 progres={data.progres} />;
  // Jadwal SMP ada di bawah daftar; kalau itu yang diketuk, naikkan ke atas.
  const jadwalDiAtas = data.smp.daftarEvent.some((e) => e.id === sorot);
  const bagianJadwal = data.smp.bisaEvent ? (
    <BagianJadwalSmpV2
      smp={data.smp}
      kelas={pengguna?.kelas ?? null}
      form={formEventSmp}
      setForm={setFormEventSmp}
      sorot={sorot}
    />
  ) : null;

  const labelBagianDitunda = `${TEKS_LANGKAH_SAYA.bagianDitunda} (${data.butirDitunda.length})`;
  // Datang karena semua langkah ditunda: bagiannya naik ke atas, sudah terbuka.
  const ditundaDiAtas = params.ditunda === '1';
  const bagianDitunda =
    data.butirDitunda.length > 0 ? (
      <View style={s.seksi}>
        <Sentuh
          peran="button"
          label={labelBagianDitunda}
          terbuka={ditundaTerbuka}
          kontrole="daftar-langkah-ditunda-v2"
          onPress={() => setDitundaTerbuka((v) => !v)}
          tekan="baris"
          gaya={() => [s.lipatTombol, { borderTopColor: warna.garisHalus }]}
        >
          <Teks varian="judulKecil" warna="teksSekunder" gaya={s.fleks}>
            {labelBagianDitunda}
          </Teks>
          <PanahLipat terbuka={ditundaTerbuka} />
        </Sentuh>

        <Lipat terbuka={ditundaTerbuka} nativeID="daftar-langkah-ditunda-v2">
          <View>
            <BagianDitundaV2
              butir={data.butirDitunda}
              tujuanAktif={data.tujuanAktif}
              jalurDisetujui={data.jalurDisetujui}
              konfirmasiHapusId={konfirmasiHapusId}
              sedangHapus={data.sedangHapusButir}
              onAktifkan={(id) => {
                fokusAksiRef.current = { jenis: 'status' };
                data.tundaLangkah(id, false, () =>
                  setPengumumanStatus(TEKS_LANGKAH_SAYA.statusDiaktifkan)
                );
              }}
              onMintaHapus={(id) => {
                fokusAksiRef.current = { jenis: 'batal_hapus', id };
                setKonfirmasiHapusId(id);
              }}
              onBatalHapus={() => {
                fokusAksiRef.current = konfirmasiHapusId ? { jenis: 'hapus', id: konfirmasiHapusId } : null;
                setKonfirmasiHapusId(null);
              }}
              onKonfirmasiHapus={(id) => {
                fokusAksiRef.current = { jenis: 'status' };
                data.hapusButirPribadi(id, () => setPengumumanStatus(TEKS_LANGKAH_SAYA.statusDihapus));
                setKonfirmasiHapusId(null);
              }}
            />
          </View>
        </Lipat>
      </View>
    ) : null;

  return (
    <HalamanLangit
      judul={TEKS_LANGKAH_SAYA.judul}
      ringkasan={TEKS_LANGKAH_SAYA.ringkasan}
      // Satu pendamping: kelinci di kepala halaman memegang piala saat semua langkah selesai (lihat KartuProgresV2).
      pose={data.progres.status === 'selesai' ? 'piala' : 'membaca'}
      aksi={
        !data.memuat && !data.galatJaringan ? (
          <Tombol varian="utama" label={TEKS_LANGKAH_SAYA.tambahLangkah} onPress={bukaModalTambah} />
        ) : undefined
      }
    >
      {Platform.OS === 'web' ? (
        <View
          nativeID="status-langkah-saya"
          style={s.srOnlyWeb}
          accessibilityLiveRegion="polite"
          {...({ tabIndex: -1, role: 'status', 'aria-live': 'polite' } as any)}
        >
          <Teks varian="keterangan">{pengumumanStatus}</Teks>
        </View>
      ) : null}

      {!data.memuat && !data.galatJaringan && (data.jalurAktif.length > 0 || data.tujuanAktif.length > 0) ? (
        <View style={s.daftarPil} accessibilityRole="radiogroup" accessibilityLabel={TEKS_LANGKAH_SAYA.saringJalurLabel}>
          <PilFilterKonteksV2
            label={TEKS_LANGKAH_SAYA.filterSemua}
            aktif={data.filterKonteks.jenis === 'semua'}
            onPilih={() => {
              data.pilihFilterKonteks({ jenis: 'semua' });
              setPengumumanStatus(TEKS_LANGKAH_SAYA.statusFilterSemua);
            }}
          />
          {data.jalurAktif.map((j) => (
            <PilFilterKonteksV2
              key={`jalur-${j.id}`}
              label={j.nama}
              aktif={data.filterKonteks.jenis === 'jalur' && data.filterKonteks.id === j.id}
              onPilih={() => {
                data.pilihFilterKonteks({ jenis: 'jalur', id: j.id });
                setPengumumanStatus(`${TEKS_LANGKAH_SAYA.statusFilterKonteks} ${j.nama}`);
              }}
            />
          ))}
          {data.tujuanAktif.map((t) => (
            <PilFilterKonteksV2
              key={`tujuan-${t.id}`}
              label={t.judul}
              aktif={data.filterKonteks.jenis === 'tujuan' && data.filterKonteks.id === t.id}
              onPilih={() => {
                data.pilihFilterKonteks({ jenis: 'tujuan', id: t.id });
                setPengumumanStatus(`${TEKS_LANGKAH_SAYA.statusFilterKonteks} ${t.judul}`);
              }}
            />
          ))}
        </View>
      ) : null}

      {data.tampilanPtn === 'terbuka' ? (
        <KartuSaringPtnV2
          saring={data.saring}
          adalahDesktop={adalahDesktop}
        />
      ) : null}

      {data.memuat ? (
        <View style={s.seksi}>
          <PlaceholderMemuat baris={2} label={TEKS_LANGKAH_SAYA.memuatLabel} />
          <PlaceholderMemuat baris={3} label={TEKS_LANGKAH_SAYA.memuatLabel} />
        </View>
      ) : data.galatJaringan ? (
        <KeadaanGalat
          judul={TEKS_LANGKAH_SAYA.galatJudul}
          pesan={TEKS_LANGKAH_SAYA.galatPesan}
          onCobaLagi={data.muatUlang}
        />
      ) : tidakAdaIsiSamaSekali ? (
        <KartuKosongLangkah
          judul={TEKS_LANGKAH_SAYA.kosongJudul}
          teks={TEKS_LANGKAH_SAYA.kosongTeks}
          labelTombol={tombolKosongSendiri ? labelTombolKosong : undefined}
          onTekan={jalankanAksiKosong}
          labelTombolKedua={TEKS_LANGKAH_SAYA.kosongTombolTujuan}
          onTekanKedua={bukaJalurTujuan}
        />
      ) : (
        <>
          {jadwalDiAtas ? bagianJadwal : null}
          {ditundaDiAtas ? bagianDitunda : null}

          {data.perluPilihJalur && data.tampilanPtn === 'terbuka' ? (
            <KartuKosongLangkah
              judul={TEKS_LANGKAH_SAYA.pilihJalurJudul}
              teks={TEKS_LANGKAH_SAYA.pilihJalurTeks}
              labelTombol={aksiRisetProdi?.label}
              onTekan={aksiRisetProdi ? bukaModalRiset : undefined}
            />
          ) : null}

          {data.galatAksiButir ? (
            <PesanStatus jenis="galat" berlatar>
              {TEKS_LANGKAH_SAYA.galatSimpan}
            </PesanStatus>
          ) : null}

          {daftarKategoriTampil.length > 0 ? (
            <>
              {sorotDiPuncak ? null : kartuProgres}

              <GridResponsifV2 maksKolom={2} jarak={ruang.r3}>
                {daftarKategoriTampil.map((k) => (
                  <KelompokLangkahV2
                    key={k.id}
                    kategori={k}
                    sorot={sorot}
                    selesaiIds={data.selesaiIds}
                    pribadiIds={data.pribadiIds}
                    butirPribadiMap={data.butirPribadiMap}
                    tujuanAktif={data.tujuanAktif}
                    jalurDisetujui={data.jalurDisetujui}
                    konfirmasiHapusId={konfirmasiHapusId}
                    sedangHapus={data.sedangHapusButir}
                    onAlih={(butir) =>
                      data.alihButir(butir, () =>
                        setPengumumanStatus(TEKS_LANGKAH_SAYA.statusDiperbarui)
                      )
                    }
                    onTunda={(id, ditunda) => {
                      fokusAksiRef.current = { jenis: 'status' };
                      data.tundaLangkah(id, ditunda, () =>
                        setPengumumanStatus(
                          ditunda ? TEKS_LANGKAH_SAYA.statusDitunda : TEKS_LANGKAH_SAYA.statusDiaktifkan
                        )
                      );
                    }}
                    onMintaHapus={(id) => {
                      fokusAksiRef.current = { jenis: 'batal_hapus', id };
                      setKonfirmasiHapusId(id);
                    }}
                    onBatalHapus={() => {
                      fokusAksiRef.current = konfirmasiHapusId ? { jenis: 'hapus', id: konfirmasiHapusId } : null;
                      setKonfirmasiHapusId(null);
                    }}
                    onKonfirmasiHapus={(id) => {
                      fokusAksiRef.current = { jenis: 'status' };
                      data.hapusButirPribadi(id, () => setPengumumanStatus(TEKS_LANGKAH_SAYA.statusDihapus));
                      setKonfirmasiHapusId(null);
                    }}
                  />
                ))}
              </GridResponsifV2>

              {sorotDiPuncak ? kartuProgres : null}
            </>
          ) : data.filterKonteks.jenis !== 'semua' && data.butirDitunda.length === 0 ? (
            <KartuKosongLangkah
              judul={TEKS_LANGKAH_SAYA.filterKosongJudul}
              teks={TEKS_LANGKAH_SAYA.filterKosongTeks}
              labelTombol={TEKS_LANGKAH_SAYA.filterResetSemua}
              onTekan={() => {
                data.pilihFilterKonteks({ jenis: 'semua' });
                setPengumumanStatus(TEKS_LANGKAH_SAYA.statusFilterSemua);
              }}
            />
          ) : data.tampilanPtn === 'lipatan_opsional' && data.butirDitunda.length === 0 ? (
            <KartuKosongLangkah
              judul={TEKS_LANGKAH_SAYA.kosongJudul}
              teks={TEKS_LANGKAH_SAYA.kosongTeks}
              labelTombol={undefined}
              onTekan={bukaModalTambah}
              labelTombolKedua={TEKS_LANGKAH_SAYA.kosongTombolTujuan}
              onTekanKedua={bukaJalurTujuan}
            />
          ) : null}

          {ditundaDiAtas ? null : bagianDitunda}

          {data.adaCatatanSnpmb ? (
            <Teks varian="keterangan" warna="teksSekunder">
              {TEKS_LANGKAH_SAYA.catatanSnpmbRingkas}
            </Teks>
          ) : null}

          {data.tampilanPtn === 'lipatan_opsional' ? (
            <View style={s.seksi}>
              <Sentuh
                peran="button"
                label={TEKS_LANGKAH_SAYA.ptnBagianJudul}
                terbuka={ptnOpsionalTerbuka}
                kontrole="daftar-ptn-opsional-v2"
                onPress={() => setPtnOpsionalTerbuka((v) => !v)}
                tekan="baris"
                gaya={() => [s.lipatTombol, { borderTopColor: warna.garisHalus }]}
              >
                <Teks varian="judulKecil" warna="teksSekunder" gaya={s.fleks}>
                  {TEKS_LANGKAH_SAYA.ptnBagianJudul}
                </Teks>
                <Ikon
                  nama={ptnOpsionalTerbuka ? 'bawah' : 'panah'}
                  ukuran={ukuran.ikon}
                  warna={warna.teksSekunder}
                />
              </Sentuh>

              {ptnOpsionalTerbuka ? (
                <View nativeID="daftar-ptn-opsional-v2" style={s.seksi}>
                  {data.mode === 'kelas12' ? (
                    <KartuSaringPtnV2 saring={data.saring} adalahDesktop={adalahDesktop} />
                  ) : null}
                  {data.kategoriPtn.length > 0 ? (
                    <GridResponsifV2 maksKolom={2} jarak={ruang.r3}>
                      {data.kategoriPtn.map((k) => (
                        <KelompokLangkahV2
                          key={`ptn-${k.id}`}
                          kategori={k}
                          selesaiIds={data.selesaiIds}
                          pribadiIds={data.pribadiIds}
                          butirPribadiMap={data.butirPribadiMap}
                          tujuanAktif={data.tujuanAktif}
                          jalurDisetujui={data.jalurDisetujui}
                          konfirmasiHapusId={konfirmasiHapusId}
                          sedangHapus={data.sedangHapusButir}
                          onAlih={(butir) =>
                            data.alihButir(butir, () =>
                              setPengumumanStatus(TEKS_LANGKAH_SAYA.statusDiperbarui)
                            )
                          }
                          onTunda={(id, ditunda) => {
                            fokusAksiRef.current = { jenis: 'status' };
                            data.tundaLangkah(id, ditunda, () =>
                              setPengumumanStatus(
                                ditunda ? TEKS_LANGKAH_SAYA.statusDitunda : TEKS_LANGKAH_SAYA.statusDiaktifkan
                              )
                            );
                          }}
                          onMintaHapus={(id) => {
                            fokusAksiRef.current = { jenis: 'batal_hapus', id };
                            setKonfirmasiHapusId(id);
                          }}
                          onBatalHapus={() => {
                            fokusAksiRef.current = konfirmasiHapusId ? { jenis: 'hapus', id: konfirmasiHapusId } : null;
                            setKonfirmasiHapusId(null);
                          }}
                          onKonfirmasiHapus={(id) => {
                            fokusAksiRef.current = { jenis: 'status' };
                            data.hapusButirPribadi(id, () => setPengumumanStatus(TEKS_LANGKAH_SAYA.statusDihapus));
                            setKonfirmasiHapusId(null);
                          }}
                        />
                      ))}
                    </GridResponsifV2>
                  ) : null}
                  {aksiRisetProdi ? (
                    <View style={s.barisPintuBawah}>
                      <Tombol varian="sekunder" label={aksiRisetProdi.label} onPress={bukaModalRiset} />
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>
          ) : aksiRisetProdi ? (
            <View style={s.barisPintuBawah}>
              <Tombol varian="sekunder" label={aksiRisetProdi.label} onPress={bukaModalRiset} />
            </View>
          ) : null}

          {ALAT_BELAJAR ? (
            <View style={s.barisPintuBawah}>
              <Tombol
                varian="teks"
                label={TEKS_LANGKAH_SAYA.pintuTambahPribadi}
                onPress={() => router.push('/pilih-mapel' as any)}
              />
              <Tombol
                varian="teks"
                label={TEKS_LANGKAH_SAYA.pintuEksplorasi}
                onPress={() => router.push('/eksplorasi-tujuan' as any)}
              />
            </View>
          ) : null}

          {jadwalDiAtas ? null : bagianJadwal}
        </>
      )}

      {aksiRisetProdi ? (
        <ModalRisetProdiV2
          terbuka={modalRisetTerbuka}
          kurangiGerak={kurangiGerak}
          risetProdi={data.risetProdi}
          onSuksesSimpan={() => setPengumumanStatus(TEKS_LANGKAH_SAYA.statusDitambah)}
          onTutup={() => setModalRisetTerbuka(false)}
        />
      ) : null}

      <ModalTambahLangkahV2
        terbuka={modalTambahTerbuka}
        kurangiGerak={kurangiGerak}
        data={data}
        saranUtama={saranUtama}
        onSuksesSimpan={() => setPengumumanStatus(TEKS_LANGKAH_SAYA.statusDitambah)}
        onTutup={() => setModalTambahTerbuka(false)}
      />
    </HalamanLangit>
  );
}

function KartuKosongLangkah({
  judul,
  teks,
  labelTombol,
  onTekan,
  labelTombolKedua,
  onTekanKedua,
}: {
  judul: string;
  teks: string;
  labelTombol?: string;
  onTekan?: () => void;
  labelTombolKedua?: string;
  onTekanKedua?: () => void;
}) {
  return (
    <View style={s.kosongKartu}>
      <IlustrasiKosong objek="tabletPena" />
      <Teks varian="h2" rata="center">
        {judul}
      </Teks>
      <Teks varian="badanKecil" warna="teksSekunder" rata="center">
        {teks}
      </Teks>
      {/* Jalan kosong menuju bendera: belum ada langkah, jalannya sudah terbuka. */}
      <View style={s.jejakKosong}>
        <JejakProgres selesai={0} total={0} />
      </View>
      {labelTombol && onTekan ? (
        <View style={s.aksiKosong}>
          <Tombol varian="utama" label={labelTombol} onPress={onTekan} />
        </View>
      ) : null}
      {labelTombolKedua && onTekanKedua ? (
        <View style={s.aksiKosong}>
          <Tombol varian="teks" label={labelTombolKedua} onPress={onTekanKedua} />
        </View>
      ) : null}
    </View>
  );
}

/**
 * Progres ringkas (UX Refinement 02, Seamless Companion): terbuka tanpa kotak. Angka, jejak setapak bersimpul satu per
 * langkah menuju bendera, dan satu kalimat. Penyelesaian satu langkah adalah satu rangkaian: kotak terisi, simpulnya
 * ikut tercap dan garis menuju ke sana terisi, dan bila semuanya selesai bendera berubah hijau, lencana "Selesai"
 * muncul, serta kelinci di kepala halaman memegang piala (lihat `pose` di LangkahSayaV2). Dulu seluruhnya berupa
 * panel hijau dengan kelinci kedua; satu pendamping saja yang bereaksi, dan kabar yang sama tetap teks.
 */
function KartuProgresV2({ progres }: { progres: Progres }) {
  const { warna } = useTemaV2();
  const semuaSelesai = progres.status === 'selesai';
  const ringkasan = teksRingkasanProgres(progres);
  const kalimat = kalimatProgresLangkah(progres.status);

  return (
    <View style={s.progres}>
      <View style={s.barisJudulProgres}>
        <Teks varian="judulKecil" warna="teks" angkaTabular gaya={s.fleks}>
          {ringkasan}
        </Teks>
        {semuaSelesai ? (
          <View style={s.lencanaSelesai}>
            <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.sukses} />
            <Teks varian="keterangan" warna="sukses" gaya={s.teksTebal}>
              {TEKS_LANGKAH_SAYA.lencanaSelesai}
            </Teks>
          </View>
        ) : null}
      </View>
      <BilahProgres bentuk="jejak" selesai={progres.selesai} total={progres.total} label={TEKS_LANGKAH_SAYA.progresLabelAkses} />
      <Teks varian="badanKecil" warna={semuaSelesai ? 'teks' : 'teksSekunder'}>
        {kalimat}
      </Teks>
    </View>
  );
}

function BarisPilSaring<T extends string>({
  label,
  opsi,
  tampil,
  aktif,
  onPilih,
}: {
  label: string;
  opsi: readonly T[];
  tampil: (nilai: T) => string;
  aktif: string | null;
  onPilih: (nilai: T) => void;
}) {
  const { warna } = useTemaV2();
  return (
    <View style={s.barisSaring}>
      <Teks varian="badanKecil" warna="teksSekunder">
        {label}
      </Teks>
      <View style={s.daftarPil} accessibilityRole="radiogroup">
        {opsi.map((nilai) => {
          const terpilih = aktif === nilai;
          const teksPil = tampil(nilai);
          return (
            <Sentuh
              key={nilai}
              peran="radio"
              label={teksPil}
              terpilih={terpilih}
              dicentang={terpilih}
              onPress={() => onPilih(nilai)}
              tekan="tombol"
              gaya={() => [
                s.pil,
                {
                  backgroundColor: terpilih ? warna.permukaanLembut : warna.halaman,
                  borderColor: terpilih ? warna.aksen : warna.garisKontrol,
                },
              ]}
            >
              {terpilih ? <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.aksen} /> : null}
              <Teks
                varian="badanKecil"
                warna="teks"
                gaya={terpilih ? s.teksTebal : undefined}
              >
                {teksPil}
              </Teks>
            </Sentuh>
          );
        })}
      </View>
    </View>
  );
}

function KartuSaringPtnV2({
  saring,
  adalahDesktop,
}: {
  saring: DataLangkahSayaV2['saring'];
  adalahDesktop: boolean;
}) {
  const { warna } = useTemaV2();
  return (
    <View
      style={StyleSheet.flatten([
        s.kartuSaring,
        adalahDesktop && s.kartuSaringDesktop,
        { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
      ])}
    >
      <View style={adalahDesktop ? s.kolomSaring : undefined}>
        <BarisPilSaring
          label={TEKS_LANGKAH_SAYA.saringKelasLabel}
          opsi={OPSI_KELAS_LANGKAH}
          tampil={(k) => `${TEKS_LANGKAH_SAYA.awalanKelas} ${k}`}
          aktif={saring.kelas}
          onPilih={saring.pilihKelas}
        />
      </View>
      <View style={adalahDesktop ? s.kolomSaring : undefined}>
        <BarisPilSaring
          label={TEKS_LANGKAH_SAYA.saringJalurLabel}
          opsi={OPSI_JALUR_SELEKSI_LANGKAH}
          tampil={(j) => j}
          aktif={saring.jalurSeleksi}
          onPilih={saring.pilihJalur}
        />
      </View>
    </View>
  );
}

function PilFilterKonteksV2({
  label,
  aktif,
  onPilih,
  peranPil = 'radio',
  kontrole,
}: {
  label: string;
  aktif: boolean;
  onPilih: () => void;
  peranPil?: 'radio' | 'tab';
  kontrole?: string;
}) {
  const { warna } = useTemaV2();
  return (
    <Sentuh
      peran={peranPil}
      label={label}
      terpilih={aktif}
      dicentang={peranPil === 'radio' ? aktif : undefined}
      kontrole={peranPil === 'tab' ? kontrole : undefined}
      tabIndexWeb={peranPil === 'tab' ? (aktif ? 0 : -1) : undefined}
      onPress={onPilih}
      tekan="tombol"
      gaya={() => [
        s.pil,
        {
          backgroundColor: aktif ? warna.brand : warna.permukaan,
          borderColor: aktif ? warna.aksen : warna.garisKontrol,
        },
      ]}
    >
      {aktif ? <Ikon nama="centang" ukuran={ukuran.ikonCentang} warna={warna.aksen} /> : null}
      {/* Judul tujuan bisa panjang: dua baris lalu elipsis agar pil tidak melewati lebar layar (REV05-03).
          Nama lengkap tetap ada di label aksesibilitas Sentuh. */}
      <Teks
        varian="badanKecil"
        warna={aktif ? 'aksen' : 'teks'}
        baris={2}
        rata="center"
        gaya={aktif ? [s.teksPil, s.teksTebal] : s.teksPil}
      >
        {label}
      </Teks>
    </Sentuh>
  );
}

function KelompokLangkahV2({
  kategori,
  sorot,
  selesaiIds,
  pribadiIds,
  butirPribadiMap,
  tujuanAktif,
  jalurDisetujui,
  konfirmasiHapusId,
  sedangHapus,
  onAlih,
  onTunda,
  onMintaHapus,
  onBatalHapus,
  onKonfirmasiHapus,
}: {
  kategori: KategoriDaftarPeriksa;
  sorot?: string;
  selesaiIds: ReadonlySet<string>;
  pribadiIds: ReadonlySet<string>;
  butirPribadiMap: ReadonlyMap<string, ButirPribadi>;
  tujuanAktif: readonly Tujuan[];
  jalurDisetujui: readonly JalurMinat[];
  konfirmasiHapusId: string | null;
  sedangHapus: boolean;
  onAlih: (b: ButirDaftarPeriksa) => void;
  onTunda: (id: string, ditunda: boolean) => void;
  onMintaHapus: (id: string) => void;
  onBatalHapus: () => void;
  onKonfirmasiHapus: (id: string) => void;
}) {
  const catatan = CATATAN_KATEGORI[kategori.id];

  return (
    <View style={s.seksi}>
      <Teks varian="judulKecil">{kategori.nama}</Teks>
      {catatan ? (
        <Teks varian="keterangan" warna="teksSekunder">
          {catatan}
        </Teks>
      ) : null}
      <View>
        {kategori.butir.map((butir, indeks) => {
          const tercentang = selesaiIds.has(butir.id);
          const adalahPribadi = pribadiIds.has(butir.id);
          const metaAsli = adalahPribadi ? butirPribadiMap.get(butir.id) : undefined;
          const metaRingkas = metaAsli
            ? ringkasanMetaLangkahPribadiV2(metaAsli, tujuanAktif, jalurDisetujui)
            : null;
          const teksKaitan = [metaRingkas?.labelJalur, metaRingkas?.labelTujuan].filter(Boolean).join(' · ');
          return (
            <BarisLangkahV2
              key={butir.id}
              butir={butir}
              pemisah={indeks > 0}
              tercentang={tercentang}
              adalahPribadi={adalahPribadi}
              disorot={butir.id === sorot && !tercentang}
              teksKaitan={teksKaitan}
              catatan={metaRingkas?.catatan ?? undefined}
              mintaKonfirmasi={konfirmasiHapusId === butir.id}
              sedangHapus={sedangHapus}
              onAlih={onAlih}
              onTunda={onTunda}
              onMintaHapus={onMintaHapus}
              onBatalHapus={onBatalHapus}
              onKonfirmasiHapus={onKonfirmasiHapus}
            />
          );
        })}
      </View>
    </View>
  );
}

/**
 * Satu langkah (UX Refinement 01). Terbuka tanpa kotak: tanda centang hidup (`KotakCentang`) dan percikan kecil saat
 * baru selesai (`Percik`), garis tipis sebagai pemisah. Tunda dan Hapus (hanya langkah pribadi) tidak lagi
 * tampil di setiap baris: mereka berada di balik tombol tiga titik dan terbuka dengan gerak (`Lipat`). Konfirmasi
 * hapus membuka bagian itu dengan sendirinya, dan fokus kembali ke tombol Hapus setelah Batal (lihat `fokusAksiRef`).
 */
function BarisLangkahV2({
  butir,
  pemisah,
  tercentang,
  adalahPribadi,
  disorot,
  teksKaitan,
  catatan,
  mintaKonfirmasi,
  sedangHapus,
  onAlih,
  onTunda,
  onMintaHapus,
  onBatalHapus,
  onKonfirmasiHapus,
}: {
  butir: ButirDaftarPeriksa;
  pemisah: boolean;
  tercentang: boolean;
  adalahPribadi: boolean;
  disorot: boolean;
  teksKaitan: string;
  catatan?: string;
  mintaKonfirmasi: boolean;
  sedangHapus: boolean;
  onAlih: (b: ButirDaftarPeriksa) => void;
  onTunda: (id: string, ditunda: boolean) => void;
  onMintaHapus: (id: string) => void;
  onBatalHapus: () => void;
  onKonfirmasiHapus: (id: string) => void;
}) {
  const { warna } = useTemaV2();
  const [aksiTerbuka, setAksiTerbuka] = useState(false);
  const [pemicu, setPemicu] = useState(0);
  const sebelum = useRef(tercentang);
  useEffect(() => {
    // Percikan hanya untuk penyelesaian baru, bukan saat daftar baru dibuka atau langkah dibatalkan.
    if (tercentang && !sebelum.current) setPemicu((n) => n + 1);
    sebelum.current = tercentang;
  }, [tercentang]);
  const idAksi = `aksi-langkah-${butir.id}`;
  const aksiTampil = aksiTerbuka || mintaKonfirmasi;

  return (
    <View
      style={StyleSheet.flatten([
        s.pembungkusButir,
        pemisah && { borderTopWidth: garis.tipis, borderTopColor: warna.garisHalus },
        disorot && { borderWidth: garis.fokus, borderColor: warna.aksen, borderRadius: radius.besar },
      ])}
    >
      <View style={s.barisButir}>
        <Sentuh
          peran="checkbox"
          label={disorot ? `${TEKS_ARAH_SAYA.langkahJudul}: ${butir.judul}` : butir.judul}
          dicentang={tercentang}
          onPress={() => onAlih(butir)}
          tekan="baris"
          gaya={() => s.sentuhCentang}
        >
          <View style={s.wadahKotak}>
            <KotakCentang dicentang={tercentang} />
            <Percik pemicu={pemicu} />
          </View>
          <View style={s.fleks}>
            {disorot ? (
              <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                {TEKS_ARAH_SAYA.langkahJudul}
              </Teks>
            ) : null}
            <Teks varian="badan" warna={tercentang ? 'teksSekunder' : 'teks'}>
              {butir.judul}
            </Teks>
            {teksKaitan ? (
              <Teks varian="keterangan" warna="teksSekunder">
                {teksKaitan}
              </Teks>
            ) : null}
            {catatan ? (
              <Teks varian="keterangan" warna="teksSekunder">
                {catatan}
              </Teks>
            ) : null}
          </View>
        </Sentuh>

        {adalahPribadi ? (
          <Sentuh
            peran="button"
            label={`${TEKS_LANGKAH_SAYA.tunda} / ${TEKS_LANGKAH_SAYA.hapus}: ${butir.judul}`}
            terbuka={aksiTampil}
            kontrole={idAksi}
            onPress={() => setAksiTerbuka((v) => !v)}
            tekan="ikon"
            gaya={() => s.tombolOpsi}
          >
            <Ikon nama="lainnya" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
          </Sentuh>
        ) : null}
      </View>

      {adalahPribadi ? (
        <Lipat terbuka={aksiTampil} nativeID={idAksi}>
          {mintaKonfirmasi ? (
            <View style={s.konfirmasiBaris}>
              <Teks varian="keterangan" warna="teksSekunder">
                {TEKS_LANGKAH_SAYA.konfirmasiHapusButir}
              </Teks>
              <View style={s.konfirmasiTombol}>
                <Tombol
                  varian="destruktif"
                  label={TEKS_LANGKAH_SAYA.yaHapus}
                  memuat={sedangHapus}
                  onPress={() => onKonfirmasiHapus(butir.id)}
                />
                <View nativeID={`konf-batal-${butir.id}`}>
                  <Tombol varian="teks" label={TEKS_LANGKAH_SAYA.batal} onPress={onBatalHapus} />
                </View>
              </View>
            </View>
          ) : (
            <View style={s.barisAksiButir}>
              <Sentuh
                peran="button"
                label={`${TEKS_LANGKAH_SAYA.tunda}: ${butir.judul}`}
                onPress={() => onTunda(butir.id, true)}
                tekan="tombol"
                gaya={() => s.tombolHapusKecil}
              >
                <Teks varian="keterangan" warna="teksSekunder" garisBawah>
                  {TEKS_LANGKAH_SAYA.tunda}
                </Teks>
              </Sentuh>
              <View nativeID={`tombol-hapus-${butir.id}`}>
                <Sentuh
                  peran="button"
                  label={labelHapusButirPribadi(butir.judul)}
                  onPress={() => onMintaHapus(butir.id)}
                  tekan="tombol"
                  gaya={() => s.tombolHapusKecil}
                >
                  <Teks varian="keterangan" warna="aksen" garisBawah>
                    {TEKS_LANGKAH_SAYA.hapus}
                  </Teks>
                </Sentuh>
              </View>
            </View>
          )}
        </Lipat>
      ) : null}
    </View>
  );
}

function BagianDitundaV2({
  butir,
  tujuanAktif,
  jalurDisetujui,
  konfirmasiHapusId,
  sedangHapus,
  onAktifkan,
  onMintaHapus,
  onBatalHapus,
  onKonfirmasiHapus,
}: {
  butir: readonly ButirPribadi[];
  tujuanAktif: readonly Tujuan[];
  jalurDisetujui: readonly JalurMinat[];
  konfirmasiHapusId: string | null;
  sedangHapus: boolean;
  onAktifkan: (id: string) => void;
  onMintaHapus: (id: string) => void;
  onBatalHapus: () => void;
  onKonfirmasiHapus: (id: string) => void;
}) {
  const { warna } = useTemaV2();
  // Daftar terbuka (UX Refinement 02): baris dipisah garis tipis, tanpa kotak berbingkai di sekelilingnya.
  return (
    <View>
      {butir.map((b, indeks) => {
        const metaRingkas = ringkasanMetaLangkahPribadiV2(b, tujuanAktif, jalurDisetujui);
        const teksKaitan = [metaRingkas.labelJalur, metaRingkas.labelTujuan].filter(Boolean).join(' · ');
        const mintaKonfirmasi = konfirmasiHapusId === b.id;
        return (
          <View
            key={b.id}
            style={StyleSheet.flatten([
              s.pembungkusDitunda,
              indeks > 0 && { borderTopWidth: garis.tipis, borderTopColor: warna.garisHalus },
            ])}
          >
            <View style={s.barisDitunda}>
              <View style={s.isiDitunda}>
                <Teks varian="badan" warna="teksSekunder">
                  {b.judul}
                </Teks>
                {teksKaitan ? (
                  <Teks varian="keterangan" warna="teksSekunder">
                    {teksKaitan}
                  </Teks>
                ) : null}
              </View>
              {!mintaKonfirmasi ? (
                <View style={s.barisAksiButirKanan}>
                  <Tombol
                    varian="teks"
                    label={TEKS_LANGKAH_SAYA.aktifkanLagi}
                    petunjuk={b.judul}
                    onPress={() => onAktifkan(b.id)}
                  />
                  <View nativeID={`tombol-hapus-${b.id}`}>
                    <Tombol
                      varian="teks"
                      label={TEKS_LANGKAH_SAYA.hapus}
                      petunjuk={b.judul}
                      onPress={() => onMintaHapus(b.id)}
                    />
                  </View>
                </View>
              ) : null}
            </View>
            {mintaKonfirmasi ? (
              <View style={s.konfirmasiDitunda}>
                <Teks varian="keterangan" warna="teksSekunder">
                  {TEKS_LANGKAH_SAYA.konfirmasiHapusButir}
                </Teks>
                <View style={s.konfirmasiTombol}>
                  <Tombol
                    varian="destruktif"
                    label={TEKS_LANGKAH_SAYA.yaHapus}
                    memuat={sedangHapus}
                    onPress={() => onKonfirmasiHapus(b.id)}
                  />
                  <View nativeID={`konf-batal-${b.id}`}>
                    <Tombol
                      varian="teks"
                      label={TEKS_LANGKAH_SAYA.batal}
                      onPress={onBatalHapus}
                    />
                  </View>
                </View>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function BagianJadwalSmpV2({
  smp,
  kelas,
  form,
  setForm,
  sorot,
}: {
  sorot?: string;
  smp: DataLangkahSayaV2['smp'];
  kelas: '7' | '8' | '9' | '10' | '11' | '12' | null;
  form: { event?: EventSekolah } | null;
  setForm: (f: { event?: EventSekolah } | null) => void;
}) {
  const { warna } = useTemaV2();
  const [lihatLewat, setLihatLewat] = useState(false);
  const { mendatang, lewat } = pisahEvent(smp.daftarEvent);
  const mendatangTampil = [...mendatang].sort((a, b) => Number(b.id === sorot) - Number(a.id === sorot));
  const namaMapel = (id: string | null) => (id ? smp.mapel.find((m) => m.id === id)?.nama : undefined);
  const labelLipatLewat = `${TEKS_EVENT.sudahLewat} (${lewat.length})`;

  return (
    <View style={s.seksi}>
      <Teks varian="h2">{TEKS_LANGKAH_SAYA.jadwalSmpJudul}</Teks>

      {form ? (
        <FormJadwalSmpV2
          key={form.event?.id ?? 'baru'}
          awal={form.event}
          kelas={kelas}
          smp={smp}
          onSelesai={() => setForm(null)}
        />
      ) : (
        <Tombol
          varian="sekunder"
          label={TEKS_LANGKAH_SAYA.tambahJadwal}
          onPress={() => setForm({})}
        />
      )}

      <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
        {mendatangTampil.map((e) => (
          <KartuJadwalSmpV2
            key={e.id}
            event={e}
            disorot={e.id === sorot}
            namaMapel={namaMapel(e.mapel_id)}
            smp={smp}
            onUbah={() => setForm({ event: e })}
          />
        ))}
      </GridResponsifV2>

      {lewat.length > 0 ? (
        <Sentuh
          peran="button"
          label={labelLipatLewat}
          terbuka={lihatLewat}
          kontrole="daftar-jadwal-lewat-v2"
          onPress={() => setLihatLewat((v) => !v)}
          tekan="baris"
          gaya={() => [s.lipatTombol, { borderTopColor: warna.garisHalus }]}
        >
          <Teks varian="judulKecil" warna="teksSekunder" gaya={s.fleks}>
            {labelLipatLewat}
          </Teks>
          <Ikon
            nama={lihatLewat ? 'bawah' : 'panah'}
            ukuran={ukuran.ikon}
            warna={warna.teksSekunder}
          />
        </Sentuh>
      ) : null}

      {lihatLewat ? (
        <View nativeID="daftar-jadwal-lewat-v2">
          <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
            {lewat.map((e) => (
              <KartuJadwalSmpV2
                key={e.id}
                event={e}
                namaMapel={namaMapel(e.mapel_id)}
                lewat
                smp={smp}
                onUbah={() => setForm({ event: e })}
              />
            ))}
          </GridResponsifV2>
        </View>
      ) : null}
    </View>
  );
}

function KartuJadwalSmpV2({
  event,
  namaMapel,
  lewat = false,
  disorot = false,
  smp,
  onUbah,
}: {
  disorot?: boolean;
  event: EventSekolah;
  namaMapel?: string;
  lewat?: boolean;
  smp: DataLangkahSayaV2['smp'];
  onUbah: () => void;
}) {
  const { warna } = useTemaV2();
  const router = useRouter();
  const idMateri = useId();
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [panelTerbuka, setPanelTerbuka] = useState(false);
  const jenis = labelJenis(event.jenis);
  const judul = namaMapel ? `${jenis} · ${namaMapel}` : jenis;
  const jarak = lewat ? TEKS_EVENT.sudahLewat : teksHitungMundur(selisihHari(event.tanggal) ?? 0);
  const materi = tampilanMateri(event);
  const kurasi = event.materi?.tersedia && event.materi.jenis === 'kurasi' ? event.materi : null;
  const tanggalTeks = formatTanggal(event.tanggal);

  return (
    <Kartu judul={judul} keterangan={`${tanggalTeks} · ${jarak}`} varian={disorot ? 'lembut' : 'biasa'}>
      {disorot ? (
        <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
          {TEKS_ARAH_SAYA.langkahJudul}
        </Teks>
      ) : null}
      {event.materi_teks ? (
        <Teks varian="badanKecil" warna="teks">
          {event.materi_teks}
        </Teks>
      ) : null}
      {materi.keterangan ? (
        <Teks varian="keterangan" warna="teksSekunder">
          {materi.keterangan}
        </Teks>
      ) : null}
      {kurasi && panelTerbuka ? (
        <View
          nativeID={idMateri}
          style={StyleSheet.flatten([
            s.panelKurasi,
            { backgroundColor: warna.permukaanLembut, borderColor: warna.garisHalus },
          ])}
        >
          <Teks varian="judulKecil">{kurasi.judul}</Teks>
          <Teks varian="badanKecil">{kurasi.isi}</Teks>
        </View>
      ) : null}

      {konfirmasi ? (
        <View style={s.konfirmasiBaris}>
          <Teks varian="keterangan" warna="teksSekunder">
            {TEKS_EVENT.konfirmasiHapus}
          </Teks>
          <View style={s.konfirmasiTombol}>
            <Tombol
              varian="destruktif"
              label={TEKS_EVENT.yaHapus}
              memuat={smp.sedangHapusEvent}
              onPress={() => smp.hapusEvent(event.id, () => setKonfirmasi(false))}
            />
            <Tombol
              varian="teks"
              label={TEKS_EVENT.tombolBatal}
              onPress={() => setKonfirmasi(false)}
            />
          </View>
          {smp.galatHapusEvent ? <PesanStatus jenis="galat">{TEKS_EVENT.galatSimpan}</PesanStatus> : null}
        </View>
      ) : (
        <View style={s.konfirmasiTombol}>
          {ALAT_BELAJAR && materi.buka === 'arsip' ? (
            <Tombol
              varian="teks"
              label={TEKS_EVENT.bukaMateri}
              petunjuk={judul}
              onPress={() => router.push({ pathname: '/arsip-kartu', params: { id: event.kartu_id! } } as any)}
            />
          ) : null}
          {materi.buka === 'panel' ? (
            <Tombol
              varian="teks"
              label={panelTerbuka ? TEKS_EVENT.tutupMateri : TEKS_EVENT.bukaMateri}
              petunjuk={judul}
              terbuka={panelTerbuka}
              kontrole={idMateri}
              onPress={() => setPanelTerbuka((v) => !v)}
            />
          ) : null}
          <Tombol varian="teks" label={TEKS_EVENT.ubah} petunjuk={judul} onPress={onUbah} />
          <Tombol varian="teks" label={TEKS_EVENT.hapus} petunjuk={judul} onPress={() => setKonfirmasi(true)} />
        </View>
      )}
    </Kartu>
  );
}

function FormJadwalSmpV2({
  awal,
  kelas,
  smp,
  onSelesai,
}: {
  awal?: EventSekolah;
  kelas: '7' | '8' | '9' | '10' | '11' | '12' | null;
  smp: DataLangkahSayaV2['smp'];
  onSelesai: () => void;
}) {
  const { warna } = useTemaV2();
  const [jenis, setJenis] = useState<JenisEvent | null>(awal?.jenis ?? null);
  const [tanggal, setTanggal] = useState(awal?.tanggal ?? '');
  const [mapelId, setMapelId] = useState<string | null>(awal?.mapel_id ?? null);
  const [materi, setMateri] = useState(awal?.materi_teks ?? '');
  const [kartuId, setKartuId] = useState<string | null>(awal?.kartu_id ?? null);
  const [galat, setGalat] = useState<ReturnType<typeof periksaIsianEvent>>({});

  const hapusGalat = (medan: keyof typeof galat) => setGalat((g) => ({ ...g, [medan]: undefined }));
  const kartuPilihan = smp.pilihanKartu.filter((k) => !mapelId || k.mapel_id === mapelId);

  const pilihMapel = (id: string) => {
    const baru = mapelId === id ? null : id;
    setMapelId(baru);
    if (kartuId && baru && smp.pilihanKartu.find((k) => k.id === kartuId)?.mapel_id !== baru) {
      setKartuId(null);
    }
  };

  const kirim = () => {
    const periksa = periksaIsianEvent({ jenis, tanggal, materi });
    setGalat(periksa);
    if (Object.keys(periksa).length || !jenis) return;
    const isi: IsiEvent = {
      jenis,
      tanggal: tanggal.trim(),
      mapel_id: mapelId,
      materi_teks: materi.trim() || null,
    };
    if (!awal || kartuId !== awal.kartu_id) isi.kartu_id = kartuId;
    smp.simpanEvent({ id: awal?.id, isi }, onSelesai);
  };

  return (
    <View
      style={StyleSheet.flatten([
        s.kartuFormSmp,
        { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
      ])}
    >
      <View style={s.barisSaring}>
        <Teks varian="label">{TEKS_EVENT.labelJenis}</Teks>
        <View style={s.daftarPil} accessibilityRole="radiogroup">
          {pilihanJenis(kelas, awal?.jenis).map((p) => {
            const aktif = jenis !== null && labelJenis(jenis) === p.label;
            return (
              <Sentuh
                key={p.nilai}
                peran="radio"
                label={p.label}
                terpilih={aktif}
                dicentang={aktif}
                onPress={() => {
                  if (!jenis || labelJenis(jenis) !== p.label) setJenis(p.nilai);
                  hapusGalat('jenis');
                }}
                gaya={({ ditekan }) => [
                  s.pil,
                  {
                    backgroundColor: aktif || ditekan ? warna.permukaanLembut : warna.halaman,
                    borderColor: aktif ? warna.aksen : warna.garisKontrol,
                    borderWidth: aktif ? garis.fokus : garis.tipis,
                  },
                ]}
              >
                {aktif ? <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.aksen} /> : null}
                <Teks varian="badanKecil">{p.label}</Teks>
              </Sentuh>
            );
          })}
        </View>
        {galat.jenis ? <PesanStatus jenis="galat">{galat.jenis}</PesanStatus> : null}
      </View>

      <Isian
        label={TEKS_EVENT.labelTanggal}
        petunjuk={TEKS_EVENT.petunjukTanggal}
        nilai={tanggal}
        onUbah={(t) => {
          setTanggal(t);
          hapusGalat('tanggal');
        }}
        maksPanjang={10}
        galat={galat.tanggal}
      />

      {smp.mapel.length > 0 ? (
        <View style={s.barisSaring}>
          <Teks varian="label">{`${TEKS_EVENT.labelMapel} (${TEKS_EVENT.opsional})`}</Teks>
          <View style={s.daftarPil}>
            {smp.mapel.map((m) => {
              const aktif = mapelId === m.id;
              return (
                <Sentuh
                  key={m.id}
                  peran="checkbox"
                  label={m.nama}
                  dicentang={aktif}
                  onPress={() => pilihMapel(m.id)}
                  gaya={({ ditekan }) => [
                    s.pil,
                    {
                      backgroundColor: aktif || ditekan ? warna.permukaanLembut : warna.halaman,
                      borderColor: aktif ? warna.aksen : warna.garisKontrol,
                      borderWidth: aktif ? garis.fokus : garis.tipis,
                    },
                  ]}
                >
                  {aktif ? <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.aksen} /> : null}
                  <Teks varian="badanKecil">{m.nama}</Teks>
                </Sentuh>
              );
            })}
          </View>
        </View>
      ) : null}

      <Isian
        label={`${TEKS_EVENT.labelMateri} (${TEKS_EVENT.opsional})`}
        petunjuk={TEKS_EVENT.petunjukMateri}
        nilai={materi}
        onUbah={(t) => {
          setMateri(t);
          hapusGalat('materi_teks');
        }}
        maksPanjang={MAKS_MATERI}
        galat={galat.materi_teks}
      />

      {kartuPilihan.length > 0 ? (
        <View style={s.barisSaring}>
          <Teks varian="label">{`${TEKS_EVENT.labelKartu} (${TEKS_EVENT.opsional})`}</Teks>
          <View style={s.daftarPil}>
            {kartuPilihan.map((k) => {
              const aktif = kartuId === k.id;
              const labelKartu = k.sumber_nama
                ? `${k.judul} · ${TEKS_EVENT.awalanSumber} ${k.sumber_nama}`
                : k.judul;
              return (
                <Sentuh
                  key={k.id}
                  peran="checkbox"
                  label={labelKartu}
                  dicentang={aktif}
                  onPress={() => setKartuId(aktif ? null : k.id)}
                  gaya={({ ditekan }) => [
                    s.pil,
                    {
                      backgroundColor: aktif || ditekan ? warna.permukaanLembut : warna.halaman,
                      borderColor: aktif ? warna.aksen : warna.garisKontrol,
                      borderWidth: aktif ? garis.fokus : garis.tipis,
                    },
                  ]}
                >
                  {aktif ? <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.aksen} /> : null}
                  <Teks varian="badanKecil">{labelKartu}</Teks>
                </Sentuh>
              );
            })}
          </View>
          {smp.kodeGalatSimpanEvent === 'KARTU_TIDAK_SAH' ? (
            <PesanStatus jenis="galat">{TEKS_EVENT.galatKartu}</PesanStatus>
          ) : null}
        </View>
      ) : null}

      {smp.galatSimpanEvent && smp.kodeGalatSimpanEvent !== 'KARTU_TIDAK_SAH' ? (
        <PesanStatus jenis="galat">{TEKS_EVENT.galatSimpan}</PesanStatus>
      ) : null}

      <View style={s.konfirmasiTombol}>
        <Tombol varian="utama" label={TEKS_EVENT.tombolSimpan} memuat={smp.sedangSimpanEvent} onPress={kirim} />
        <Tombol varian="teks" label={TEKS_EVENT.tombolBatal} onPress={onSelesai} />
      </View>
    </View>
  );
}

function ModalRisetProdiV2({
  terbuka,
  kurangiGerak,
  risetProdi,
  onSuksesSimpan,
  onTutup,
}: {
  terbuka: boolean;
  kurangiGerak: boolean;
  risetProdi: DataLangkahSayaV2['risetProdi'];
  onSuksesSimpan?: () => void;
  onTutup: () => void;
}) {
  const { warna } = useTemaV2();
  const { pakaiSidebar, lebarKonten } = useResponsifV2();
  const [kataKunci, setKataKunci] = useState('');
  const [prodiDipilih, setProdiDipilih] = useState<Prodi | null>(null);
  const tahapSebelumnyaRef = useRef<boolean | null>(null);

  useEffect(() => {
    if (!terbuka) {
      tahapSebelumnyaRef.current = null;
      return;
    }
    const modeKonfirmasi = Boolean(prodiDipilih);
    if (tahapSebelumnyaRef.current === null) {
      tahapSebelumnyaRef.current = modeKonfirmasi;
      return;
    }
    if (tahapSebelumnyaRef.current === modeKonfirmasi) return;
    tahapSebelumnyaRef.current = modeKonfirmasi;
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const atas = document.getElementById('riset-modal-top');
      const tombol = atas?.querySelector?.('button, [role="button"], input') as HTMLElement | null;
      (tombol ?? atas)?.focus?.({ preventScroll: true });
    }
  }, [terbuka, prodiDipilih]);

  const tutupBersih = () => {
    setKataKunci('');
    setProdiDipilih(null);
    risetProdi.resetGalatSimpan();
    onTutup();
  };

  const pilihProdi = (p: Prodi) => {
    risetProdi.resetGalatSimpan();
    setProdiDipilih(p);
  };

  const kembaliKeDaftar = () => {
    risetProdi.resetGalatSimpan();
    setProdiDipilih(null);
  };

  const tersaring = saringDaftarProdi(risetProdi.daftarProdi, kataKunci);
  const perRumpun = kelompokkanProdiPerRumpun(tersaring);

  return (
    <DialogV2
      terbuka={terbuka}
      label={prodiDipilih ? TEKS_LANGKAH_SAYA.risetKonfirmasiJudul : TEKS_LANGKAH_SAYA.risetJudulPilih}
      animationType={kurangiGerak ? 'none' : 'slide'}
      amanTutup={!risetProdi.sedangSimpan}
      onTutup={tutupBersih}
    >
      <KeyboardAvoidingView
        behavior={PERILAKU_PAPAN_KETIK}
        style={StyleSheet.flatten([s.modalAkar, { backgroundColor: warna.halaman }])}
      >
        <View
          style={StyleSheet.flatten([
            s.modalBilahAtas,
            { backgroundColor: warna.permukaan, borderBottomColor: warna.garisHalus },
          ])}
        >
          <Teks varian="h1" gaya={s.fleks}>
            {prodiDipilih ? TEKS_LANGKAH_SAYA.risetKonfirmasiJudul : TEKS_LANGKAH_SAYA.risetJudulPilih}
          </Teks>
          <Tombol varian="teks" label={TEKS_LANGKAH_SAYA.tutup} nonaktif={risetProdi.sedangSimpan} onPress={tutupBersih} />
        </View>

        <ScrollView contentContainerStyle={s.modalGulir} keyboardShouldPersistTaps="handled">
          <View
            nativeID="riset-modal-top"
            {...(Platform.OS === 'web' ? ({ tabIndex: -1 } as any) : null)}
            style={StyleSheet.flatten([
              s.modalKolom,
              pakaiSidebar && { maxWidth: lebarKonten('modal') },
            ])}
          >
            {prodiDipilih ? (
              <View style={s.seksi}>
                <Kartu judul={prodiDipilih.nama} keterangan={prodiDipilih.rumpun}>
                  <Teks varian="badanKecil" warna="teksSekunder">
                    {TEKS_LANGKAH_SAYA.risetKonfirmasiTeks}
                  </Teks>
                </Kartu>

                {risetProdi.galatSimpan ? (
                  <PesanStatus jenis="galat" berlatar>
                    {pesanGalatRisetProdi(risetProdi.galatSimpan)}
                  </PesanStatus>
                ) : null}

                <View style={s.seksi}>
                  <Tombol
                    varian="utama"
                    label={TEKS_LANGKAH_SAYA.risetSimpan}
                    memuat={risetProdi.sedangSimpan}
                    onPress={() =>
                      risetProdi.simpan(prodiDipilih.id, () => {
                        onSuksesSimpan?.();
                        tutupBersih();
                      })
                    }
                  />
                  <Tombol
                    varian="teks"
                    label={TEKS_LANGKAH_SAYA.risetGantiProdi}
                    nonaktif={risetProdi.sedangSimpan}
                    onPress={kembaliKeDaftar}
                  />
                </View>
              </View>
            ) : risetProdi.memuatProdi ? (
              <View style={s.seksi}>
                <PlaceholderMemuat baris={3} label={TEKS_LANGKAH_SAYA.risetMemuatLabel} />
                <PlaceholderMemuat baris={3} label={TEKS_LANGKAH_SAYA.risetMemuatLabel} />
              </View>
            ) : risetProdi.galatProdi ? (
              <KeadaanGalat
                judul={TEKS_LANGKAH_SAYA.risetGalatMuatJudul}
                pesan={TEKS_LANGKAH_SAYA.risetGalatMuatPesan}
                onCobaLagi={risetProdi.muatUlangProdi}
              />
            ) : risetProdi.daftarProdi.length === 0 ? (
              <KeadaanKosong
                ikon="info"
                judul={TEKS_LANGKAH_SAYA.risetKosongJudul}
                teks={TEKS_LANGKAH_SAYA.risetKosongTeks}
              />
            ) : (
              <View style={s.seksi}>
                <Teks varian="badanKecil" warna="teksSekunder">
                  {TEKS_LANGKAH_SAYA.risetRingkasPilih}
                </Teks>

                <Isian
                  label={TEKS_LANGKAH_SAYA.risetCariLabel}
                  petunjuk={TEKS_LANGKAH_SAYA.risetCariPetunjuk}
                  nilai={kataKunci}
                  onUbah={setKataKunci}
                  maksPanjang={64}
                />

                {perRumpun.length === 0 ? (
                  <KeadaanKosong
                    ikon="jelajah"
                    judul={TEKS_LANGKAH_SAYA.risetCariKosongJudul}
                    teks={TEKS_LANGKAH_SAYA.risetCariKosongTeks}
                  />
                ) : (
                  perRumpun.map((grup) => (
                    <View key={grup.rumpun} style={s.seksi}>
                      <Teks varian="judulKecil" warna="teksSekunder">
                        {grup.rumpun}
                      </Teks>
                      <View
                        style={StyleSheet.flatten([
                          s.kartuKelompok,
                          { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
                        ])}
                      >
                        {grup.anggota.map((p, indeks) => {
                          const sudahAda = risetProdi.prodiSudahTersimpanIds.has(p.id);
                          const labelAkses = sudahAda
                            ? `${p.nama}, ${TEKS_LANGKAH_SAYA.risetSudahAda}`
                            : p.nama;
                          return (
                            <Sentuh
                              key={p.id}
                              peran="button"
                              label={labelAkses}
                              onPress={() => pilihProdi(p)}
                                gaya={({ ditekan, hover }) => [
                                  s.barisProdi,
                                  indeks > 0 && {
                                    borderTopWidth: garis.tipis,
                                    borderTopColor: warna.garisHalus,
                                  },
                                  (ditekan || hover) && { backgroundColor: warna.permukaanLembut },
                                ]}
                            >
                              <Teks varian="badan" gaya={s.fleks}>
                                {p.nama}
                              </Teks>
                              {sudahAda ? (
                                <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                                  {TEKS_LANGKAH_SAYA.risetSudahAda}
                                </Teks>
                              ) : null}
                              <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
                            </Sentuh>
                          );
                        })}
                      </View>
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </DialogV2>
  );
}

function ModalTambahLangkahV2({
  terbuka,
  kurangiGerak,
  data,
  saranUtama,
  onSuksesSimpan,
  onTutup,
}: {
  terbuka: boolean;
  kurangiGerak: boolean;
  data: DataLangkahSayaV2;
  saranUtama?: string;
  onSuksesSimpan?: () => void;
  onTutup: () => void;
}) {
  const { warna } = useTemaV2();
  const { pakaiSidebar, lebarKonten } = useResponsifV2();
  const [tab, setTab] = useState<'saran' | 'kustom'>('saran');
  const [judul, setJudul] = useState('');
  const [catatan, setCatatan] = useState('');
  const [jalurId, setJalurId] = useState<string | null>(() =>
    data.filterKonteks.jenis === 'jalur' ? data.filterKonteks.id : null
  );
  const [tujuanId, setTujuanId] = useState<string | null>(() =>
    data.filterKonteks.jenis === 'tujuan' ? data.filterKonteks.id : null
  );
  const [galatJudul, setGalatJudul] = useState<string | undefined>();
  const judulRef = useRef<RefTeksIsian>(null);

  useEffect(() => {
    if (!terbuka) return;
    setTab('saran');
    setJudul('');
    setCatatan('');
    setGalatJudul(undefined);
    setJalurId(data.filterKonteks.jenis === 'jalur' ? data.filterKonteks.id : null);
    setTujuanId(data.filterKonteks.jenis === 'tujuan' ? data.filterKonteks.id : null);
    data.resetGalatSimpanLangkah();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terbuka]);

  const tutupBersih = () => {
    setJudul('');
    setCatatan('');
    setGalatJudul(undefined);
    data.resetGalatSimpanLangkah();
    onTutup();
  };

  const kirimKustom = () => {
    const bersih = judul.trim();
    if (!bersih) {
      setGalatJudul(TEKS_LANGKAH_SAYA.galatJudulLangkahKosong);
      judulRef.current?.focus();
      return;
    }
    data.tambahLangkah(
      {
        jenis: 'langkah_kustom',
        judul: bersih,
        jalur_minat_id: jalurId,
        tujuan_id: tujuanId,
        catatan: catatan.trim() || null,
      },
      () => {
        onSuksesSimpan?.();
        tutupBersih();
      }
    );
  };

  return (
    <DialogV2
      terbuka={terbuka}
      label={TEKS_LANGKAH_SAYA.tambahModalJudul}
      animationType={kurangiGerak ? 'none' : 'slide'}
      amanTutup={!data.sedangMutasiLangkah}
      onTutup={tutupBersih}
    >
      <KeyboardAvoidingView
        behavior={PERILAKU_PAPAN_KETIK}
        style={StyleSheet.flatten([s.modalAkar, { backgroundColor: warna.halaman }])}
      >
        <View
          style={StyleSheet.flatten([
            s.modalBilahAtas,
            { backgroundColor: warna.permukaan, borderBottomColor: warna.garisHalus },
          ])}
        >
          <Teks varian="h1" gaya={s.fleks}>
            {TEKS_LANGKAH_SAYA.tambahModalJudul}
          </Teks>
          <Tombol varian="teks" label={TEKS_LANGKAH_SAYA.tutup} nonaktif={data.sedangMutasiLangkah} onPress={tutupBersih} />
        </View>

        <ScrollView contentContainerStyle={s.modalGulir} keyboardShouldPersistTaps="handled">
          <View style={StyleSheet.flatten([s.modalKolom, pakaiSidebar && { maxWidth: lebarKonten('modal') }])}>
            <View style={s.seksi}>
              <View style={s.daftarPil} accessibilityRole="tablist">
                <PilFilterKonteksV2
                  label={TEKS_LANGKAH_SAYA.tabSaran}
                  aktif={tab === 'saran'}
                  peranPil="tab"
                  kontrole="panel-tambah-langkah"
                  onPilih={() => {
                    setTab('saran');
                    data.resetGalatSimpanLangkah();
                  }}
                />
                <PilFilterKonteksV2
                  label={TEKS_LANGKAH_SAYA.tabKustom}
                  aktif={tab === 'kustom'}
                  peranPil="tab"
                  kontrole="panel-tambah-langkah"
                  onPilih={() => {
                    setTab('kustom');
                    data.resetGalatSimpanLangkah();
                  }}
                />
              </View>

              {data.tujuanAktif.length > 0 ? (
                <View style={s.barisSaring}>
                  <Teks varian="label">{TEKS_LANGKAH_SAYA.tambahTujuanLabel}</Teks>
                  <View style={s.daftarPil} accessibilityRole="radiogroup">
                    <PilFilterKonteksV2
                      label={TEKS_LANGKAH_SAYA.tanpaTujuan}
                      aktif={tujuanId === null}
                      onPilih={() => setTujuanId(null)}
                    />
                    {data.tujuanAktif.map((t) => (
                      <PilFilterKonteksV2
                        key={`modal-tujuan-${t.id}`}
                        label={t.judul}
                        aktif={tujuanId === t.id}
                        onPilih={() => {
                          setTujuanId(t.id);
                          if (t.jalur_minat_id) setJalurId(t.jalur_minat_id);
                        }}
                      />
                    ))}
                  </View>
                </View>
              ) : null}

              {tab === 'saran' ? (
                <View style={s.seksi}>
                  {data.galatSimpanLangkah ? (
                    <PesanStatus jenis="galat" berlatar>
                      {pesanGalatRisetProdi(data.galatSimpanLangkah)}
                    </PesanStatus>
                  ) : null}
                  {[...data.saranLangkah].sort((a, b) => Number(b.kodeTemplat === saranUtama) - Number(a.kodeTemplat === saranUtama)).map((item) => {
                    const sudahAda = data.templatTersimpanIds.has(item.kodeTemplat);
                    return (
                      <View
                        key={item.kodeTemplat}
                        style={StyleSheet.flatten([
                          s.kartuProgres,
                          { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
                        ])}
                      >
                        <Teks varian="badan" gaya={s.teksTebal}>
                          {item.judul}
                        </Teks>
                        <Teks varian="badanKecil" warna="teksSekunder">
                          {item.catatan}
                        </Teks>
                        <View style={s.barisPintuBawah}>
                          {sudahAda ? (
                            <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                              {TEKS_LANGKAH_SAYA.langkahSudahAdaDiDaftar}
                            </Teks>
                          ) : (
                            <Tombol
                              varian="sekunder"
                              label={TEKS_PANDUAN_JALUR_V2.tambahKeLangkah}
                              petunjuk={item.judul}
                              memuat={data.sedangMutasiLangkah}
                              onPress={() =>
                                data.tambahLangkah(
                                  {
                                    jenis: 'langkah_jalur',
                                    kode_templat: item.kodeTemplat,
                                    judul: item.judul,
                                    jalur_minat_id: item.jalurMinatId,
                                    tujuan_id: tujuanId,
                                    catatan: item.catatan,
                                  },
                                  () => {
                                    onSuksesSimpan?.();
                                    tutupBersih();
                                  }
                                )
                              }
                            />
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View style={s.seksi}>
                  <Isian
                    label={TEKS_LANGKAH_SAYA.tambahJudulLabel}
                    petunjuk={TEKS_LANGKAH_SAYA.tambahJudulPetunjuk}
                    nilai={judul}
                    onUbah={(v) => {
                      setJudul(v);
                      setGalatJudul(undefined);
                      data.resetGalatSimpanLangkah();
                    }}
                    inputRef={judulRef}
                    wajib
                    maksPanjang={200}
                    galat={galatJudul}
                  />

                  {data.jalurDisetujui.length > 0 ? (
                    <View style={s.barisSaring}>
                      <Teks varian="label">{TEKS_LANGKAH_SAYA.tambahJalurLabel}</Teks>
                      <View style={s.daftarPil} accessibilityRole="radiogroup">
                        <PilFilterKonteksV2
                          label={TEKS_LANGKAH_SAYA.tanpaJalur}
                          aktif={jalurId === null}
                          onPilih={() => setJalurId(null)}
                        />
                        {data.jalurDisetujui.map((j) => (
                          <PilFilterKonteksV2
                            key={`modal-jalur-${j.id}`}
                            label={j.nama}
                            aktif={jalurId === j.id}
                            onPilih={() => setJalurId(j.id)}
                          />
                        ))}
                      </View>
                    </View>
                  ) : null}

                  <Isian
                    label={TEKS_LANGKAH_SAYA.tambahCatatanLabel}
                    nilai={catatan}
                    onUbah={setCatatan}
                    maksPanjang={500}
                  />

                  {data.galatSimpanLangkah ? (
                    <PesanStatus jenis="galat" berlatar>
                      {pesanGalatRisetProdi(data.galatSimpanLangkah)}
                    </PesanStatus>
                  ) : null}

                  <View style={s.barisPintuBawah}>
                    <Tombol
                      varian="utama"
                      label={TEKS_LANGKAH_SAYA.simpanLangkahBaru}
                      memuat={data.sedangMutasiLangkah}
                      onPress={kirimKustom}
                    />
                  </View>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </DialogV2>
  );
}

const s = StyleSheet.create({
  seksi: {
    gap: ruang.r2,
  },
  fleks: {
    flex: 1,
    minWidth: 0,
  },
  teksTebal: {
    fontFamily: keluargaHuruf.badanTebal,
  },
  kartuSaring: {
    padding: ruang.r2,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  kartuSaringDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r3,
  },
  kolomSaring: {
    flex: 1,
    minWidth: 0,
  },
  barisSaring: {
    gap: ruang.r1,
  },
  daftarPil: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ruang.r1,
  },
  pil: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ruang.r1,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.pil,
    // Lebar bingkai tetap: memilih pil hanya mengganti warna, tidak menggeser isi di dalamnya.
    borderWidth: garis.tipis,
    // Pil tidak boleh lebih lebar dari kontainernya (REV05-03).
    maxWidth: '100%',
  },
  teksPil: {
    flexShrink: 1,
  },
  // Progres terbuka (tanpa kotak): angka, jejak setapak, kalimat.
  progres: {
    gap: ruang.r1,
  },
  barisJudulProgres: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ruang.r2,
  },
  lencanaSelesai: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
  },
  batangLatar: {
    height: ruang.r1,
    borderRadius: radius.pil,
    overflow: 'hidden',
  },
  batangIsi: {
    height: ruang.r1,
    borderRadius: radius.pil,
  },
  srOnlyWeb: {
    position: 'absolute',
    left: -9999,
    width: garis.tipis,
    height: garis.tipis,
    overflow: 'hidden',
  },
  // Kotak berbingkai yang masih dipakai bagian Ditunda, jadwal SMP, dan jendela riset prodi.
  kartuKelompok: {
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
  },
  kartuProgres: {
    padding: ruang.r2,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  // Bagian Ditunda: daftar terbuka, satu baris per langkah.
  pembungkusDitunda: {
    paddingVertical: ruang.r1,
    gap: ruang.r1,
  },
  barisDitunda: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r1,
  },
  konfirmasiDitunda: {
    gap: ruang.r1,
    paddingBottom: ruang.r1,
  },
  // Langkah terbuka: pemisah garis tipis, tanpa bingkai dan bayangan per kelompok.
  pembungkusButir: {
    gap: ruang.r1,
  },
  barisButir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
  },
  // Sorotan tekan membulat sedikit melebihi teks (bantalan dan margin negatif), isi tetap sejajar tepi halaman.
  sentuhCentang: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r1,
    marginHorizontal: -ruang.r1,
    borderRadius: radius.sedang,
  },
  wadahKotak: {
    width: UKURAN_KOTAK_CENTANG,
    height: UKURAN_KOTAK_CENTANG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tombolOpsi: {
    width: ukuran.sentuhMin,
    height: ukuran.sentuhMin,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Aksi sekunder sejajar dengan teks langkah (lebar kotak + jarak - bantalan tombol).
  barisAksiButir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    marginLeft: UKURAN_KOTAK_CENTANG + ruang.r2 - ruang.r1,
  },
  isiDitunda: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: ukuran.kolomGandaMin * 2,
    minWidth: 0,
    gap: ruang.r1 / 2,
  },
  kotakCentang: {
    width: UKURAN_KOTAK_CENTANG,
    height: UKURAN_KOTAK_CENTANG,
    borderRadius: radius.kecil,
    borderWidth: garis.fokus,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tombolHapusKecil: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: ukuran.sentuhMin,
    paddingHorizontal: ruang.r1,
    borderRadius: radius.kecil,
  },
  barisAksiButirKanan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    marginLeft: 'auto',
  },
  konfirmasiBaris: {
    gap: ruang.r1,
    paddingBottom: ruang.r1,
    marginLeft: UKURAN_KOTAK_CENTANG + ruang.r2,
  },
  konfirmasiTombol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r1,
  },
  barisPintuBawah: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ruang.r2,
  },
  // Keadaan kosong terbuka (UX Refinement 02): ilustrasi, teks, dan jalan kosong langsung di halaman, tanpa kotak.
  kosongKartu: {
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r2,
  },
  jejakKosong: { alignSelf: 'stretch', paddingHorizontal: ruang.r2 },
  aksiKosong: { alignItems: 'center', maxWidth: '100%' },
  kartuFormSmp: {
    padding: ruang.r2,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  panelKurasi: {
    padding: ruang.r2,
    borderRadius: radius.kecil,
    borderWidth: garis.tipis,
    gap: ruang.r1,
  },
  // Pembuka-lipat: baris terbuka dengan satu garis tipis di atasnya, bukan kotak berbingkai.
  lipatTombol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r1,
    borderTopWidth: garis.tipis,
  },
  modalAkar: {
    flex: 1,
  },
  modalBilahAtas: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r1,
    borderBottomWidth: garis.tipis,
  },
  modalGulir: {
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r3,
    alignItems: 'center',
  },
  modalKolom: {
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
  },
  barisProdi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r2,
  },
});
