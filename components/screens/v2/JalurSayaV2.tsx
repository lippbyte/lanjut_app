import React, { useEffect, useId, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import type { DaftarTujuan, JalurMinat, PilihanJalur, Tujuan } from '../../../api/types';
import { useButirPribadi, useSimpanButirPribadi } from '../../../hooks/useButirPribadi';
import {
  useAktifkanTujuanV2,
  useAturPrioritasTujuanV2,
  useDataJalurSayaV2,
  useHentikanTujuanV2,
  useJedaJalurV2,
  usePerjalananV2,
  usePilihJalurV2,
  useRiwayatTujuanV2,
  useSimpanTujuanV2,
  useTandaiTercapaiV2,
} from '../../../hooks/useJalurSayaV2';
import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import {
  BATAS_TUJUAN,
  GALAT_ISIAN_TUJUAN,
  LABEL_STATUS_TUJUAN_V2,
  TEKS_JALUR_SAYA_V2 as T,
  badanTujuanV2,
  galatMedanServerTujuan,
  jalurDisetujuiSaja,
  jalurTujuanBelumDipilih,
  kelompokTujuanV2,
  labelJalur,
  nilaiJalurAwalFormV2,
  periksaIsianTujuan,
  pesanGalatJalurTujuan,
  ringkasLangkahTujuanV2,
  susunKartuJalurV2,
  tampilProdiImpianV2,
  teksPeristiwaAmanV2,
  teksRingkasLangkah,
  teksVersiTujuan,
  tujuanPunyaJalurDraf,
  type GalatIsianTujuan,
  type KartuJalurDisetujuiV2,
  type KeadaanData,
} from '../../../lib/jalurSayaV2';
import { formatTanggal } from '../../../lib/linimasa';
import { TEKS_PANDUAN_JALUR_V2 as TP, ambilPanduanJalur } from '../../../lib/panduanJalurV2';
import { elevasi, garis, keluargaHuruf, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import {
  HeaderLayar,
  Ikon,
  Isian,
  Kartu,
  KeadaanGalat,
  KeadaanKosong,
  PemilihTanggal,
  PesanStatus,
  PlaceholderMemuat,
  Sentuh,
  Teks,
  Tombol,
  type NamaIkonV2,
  type RefTeksIsian,
} from '../../v2';
import { DialogV2 } from './DialogV2';
import { GridResponsifV2 } from './GridResponsifV2';

const UKURAN_KOTAK_PILIH = ukuran.ikon + garis.fokus * 2;
const PERILAKU_PAPAN_KETIK = Platform.OS === 'ios' ? 'padding' : undefined;
const IKON_PER_JALUR: Readonly<Record<string, NamaIkonV2>> = {
  bekerja: 'karier',
  melanjutkan: 'pendidikan',
  wirausaha: 'usaha',
};

/**
 * Layar Jalur Saya v2 (`/jalur-tujuan`, LANJUT_033, di balik EXPO_PUBLIC_JALUR_TUJUAN & EXPO_PUBLIC_NAVIGASI_V2).
 * - Kartu besar interaktif untuk setiap jalur disetujui (boleh memilih lebih dari satu, penanda tertulis "Dipilih").
 * - Jalur yang kembali draf tampil netral ("Jalur belum tersedia") dengan tombol "Jeda", tanpa id mentah atau teks draf.
 * - Kartu "Tujuanmu" dengan tombol "Ubah", batas panjang tetap, dan riwayat versi bernomor & berjam ("Lihat perubahan").
 * - Keadaan kosong jalur menampilkan maskot kelinci di dalam lingkaran `warna.latarMaskot` di kedua mode.
 */
export function JalurSayaV2() {
  const { warna } = useTemaV2();
  const { pakaiSidebar, lebarKonten } = useResponsifV2();
  const kurangiGerak = useKurangiGerak();
  const { jalur, pilihan, tujuan, keadaan, muatUlang } = useDataJalurSayaV2();
  const butirPribadi = useButirPribadi();
  const pilihJalur = usePilihJalurV2();
  const jedaJalur = useJedaJalurV2();

  const [pesanSukses, setPesanSukses] = useState<string | null>(null);
  const [pengumumanStatus, setPengumumanStatus] = useState('');
  const [modalTujuan, setModalTujuan] = useState<{ awal?: Tujuan; jalurAwal?: string | null } | null>(null);
  const [sedangSimpanModal, setSedangSimpanModal] = useState(false);
  const [modalPanduanJalurId, setModalPanduanJalurId] = useState<string | null>(null);
  const [perjalananTerbuka, setPerjalananTerbuka] = useState(false);
  const fokusStatusBerikutnyaRef = useRef(false);

  useEffect(() => {
    if (!fokusStatusBerikutnyaRef.current || !pesanSukses) return;
    fokusStatusBerikutnyaRef.current = false;
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (document.querySelector('[role="dialog"]')) return;
    const el = document.getElementById('status-jalur-saya');
    if (el instanceof HTMLElement && typeof el.focus === 'function') {
      el.focus({ preventScroll: true });
    }
  }, [pesanSukses]);

  if (keadaan !== 'siap') {
    return <KeadaanNonSiapV2 keadaan={keadaan} onCobaLagi={muatUlang} />;
  }

  const daftarJalurSah = jalurDisetujuiSaja(jalur.data);
  const kartuJalur = susunKartuJalurV2(daftarJalurSah, pilihan.data);
  const galatMutasiJalur = pilihJalur.error ?? jedaJalur.error;

  const beriFeedback = (pesan: string, fokusKeStatus = false) => {
    fokusStatusBerikutnyaRef.current = fokusKeStatus;
    setPesanSukses(pesan);
    setPengumumanStatus(pesan);
  };

  const alihKartuJalur = (k: KartuJalurDisetujuiV2) => {
    setPesanSukses(null);
    if (k.dipilih && k.pilihanAktifId) {
      jedaJalur.mutate(k.pilihanAktifId, {
        onSuccess: () => beriFeedback(T.berhasilJedaJalur),
      });
    } else {
      pilihJalur.mutate(k.idJalur, {
        onSuccess: () => beriFeedback(T.berhasilSimpanJalur),
      });
    }
  };

  const jedaKartuDraf = (pilihanId: string) => {
    setPesanSukses(null);
    jedaJalur.mutate(pilihanId, {
      onSuccess: () => beriFeedback(T.berhasilJedaJalur, true),
    });
  };

  return (
    <View style={pakaiSidebar ? s.wadahDesktop : s.wadah}>
      {Platform.OS === 'web' ? (
        <View
          nativeID="status-jalur-saya"
          style={s.srOnlyWeb}
          accessibilityLiveRegion="polite"
          {...({ tabIndex: -1, role: 'status', 'aria-live': 'polite' } as any)}
        >
          <Teks varian="keterangan">{pengumumanStatus}</Teks>
        </View>
      ) : null}

      <HeaderLayar tanpaTepi judul={T.judul} ringkasan={T.ringkasan} />

      {pesanSukses ? (
        <PesanStatus jenis="sukses" berlatar>
          {pesanSukses}
        </PesanStatus>
      ) : null}

      {galatMutasiJalur ? (
        <PesanStatus jenis="galat" berlatar>
          {pesanGalatJalurTujuan(galatMutasiJalur.kode)}
        </PesanStatus>
      ) : null}

      <View style={s.seksi}>
        {kartuJalur.drafAktif.map((d) => (
          <View
            key={d.pilihanId}
            style={StyleSheet.flatten([
              s.kartuDraf,
              { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
            ])}
          >
            <View style={s.isiFleks}>
              <Teks varian="judulKecil">{d.judul}</Teks>
              <Teks varian="badanKecil" warna="teksSekunder">
                {d.keterangan}
              </Teks>
            </View>
            <Tombol
              varian="sekunder"
              label={T.jeda}
              petunjuk={T.labelAksiJedaDraf}
              memuat={jedaJalur.isPending && jedaJalur.variables === d.pilihanId}
              onPress={() => jedaKartuDraf(d.pilihanId)}
            />
          </View>
        ))}

        {kartuJalur.disetujui.length === 0 ? (
          <KartuMaskotKosongV2 judul={T.kosongJalurJudul} teks={T.kosongJalurTeks} />
        ) : (
          <GridResponsifV2 maksKolom={3} jarak={ruang.r2}>
            {kartuJalur.disetujui.map((k) => {
              const sibuk =
                (pilihJalur.isPending && pilihJalur.variables === k.idJalur) ||
                (jedaJalur.isPending && jedaJalur.variables === k.pilihanAktifId);
              return (
                <KartuPilihanJalurBesarV2
                  key={k.idJalur}
                  kartu={k}
                  sibuk={sibuk}
                  onTekan={() => alihKartuJalur(k)}
                  onLihatPanduan={() => setModalPanduanJalurId(k.idJalur)}
                />
              );
            })}
          </GridResponsifV2>
        )}
      </View>

      <SeksiTujuanV2
        data={tujuan.data!}
        pilihan={pilihan.data ?? []}
        daftarJalur={daftarJalurSah}
        daftarButir={butirPribadi.data ?? []}
        onTambah={() => {
          setPesanSukses(null);
          setModalTujuan({});
        }}
        onUbah={(awal) => {
          setPesanSukses(null);
          setModalTujuan({ awal });
        }}
        onFeedback={beriFeedback}
      />

      <View style={s.seksi}>
        <Sentuh
          peran="button"
          label={T.perjalananJudul}
          terbuka={perjalananTerbuka}
          kontrole="daftar-perjalanan-v2"
          onPress={() => setPerjalananTerbuka((v) => !v)}
          gaya={({ ditekan, hover }) => [
            s.lipatTombol,
            {
              backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.permukaan,
              borderColor: warna.garisKontrol,
            },
          ]}
        >
          <Teks varian="judulKecil" warna="teksSekunder" gaya={s.fleks}>
            {T.perjalananJudul}
          </Teks>
          <Ikon
            nama={perjalananTerbuka ? 'bawah' : 'panah'}
            ukuran={ukuran.ikon}
            warna={warna.teksSekunder}
          />
        </Sentuh>

        {perjalananTerbuka ? (
          <View nativeID="daftar-perjalanan-v2">
            <DaftarPerjalananV2
              daftarJalur={daftarJalurSah}
              jumlahPilihan={(pilihan.data ?? []).length}
            />
          </View>
        ) : null}
      </View>

      <DialogV2
        terbuka={modalTujuan !== null}
        label={modalTujuan?.awal ? T.formJudulUbah : T.formJudulBaru}
        animationType={kurangiGerak ? 'none' : 'slide'}
        amanTutup={!sedangSimpanModal}
        onTutup={() => {
          setSedangSimpanModal(false);
          setModalTujuan(null);
        }}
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
              {modalTujuan?.awal ? T.formJudulUbah : T.formJudulBaru}
            </Teks>
            <Tombol
              varian="teks"
              label={T.batal}
              nonaktif={sedangSimpanModal}
              onPress={() => {
                setSedangSimpanModal(false);
                setModalTujuan(null);
              }}
            />
          </View>
          <ScrollView
            contentContainerStyle={s.modalGulir}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={StyleSheet.flatten([
                s.modalKolom,
                pakaiSidebar && { maxWidth: lebarKonten('modal') },
              ])}
            >
              {modalTujuan ? (
                <FormTujuanV2
                  key={modalTujuan.awal?.id ?? modalTujuan.jalurAwal ?? 'baru'}
                  daftarJalur={daftarJalurSah}
                  awal={modalTujuan.awal}
                  jalurAwal={modalTujuan.jalurAwal}
                  onSimpanBerubah={setSedangSimpanModal}
                  onSelesai={() => {
                    setSedangSimpanModal(false);
                    setModalTujuan(null);
                    beriFeedback(T.berhasilSimpanTujuan);
                  }}
                />
              ) : null}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </DialogV2>

      <ModalPanduanJalurV2
        jalurId={modalPanduanJalurId}
        kurangiGerak={kurangiGerak}
        onTutup={() => setModalPanduanJalurId(null)}
        onTulisTujuan={(idJalur) => {
          setModalPanduanJalurId(null);
          setPesanSukses(null);
          setModalTujuan({ jalurAwal: idJalur });
        }}
      />
    </View>
  );
}

/**
 * Layar rute langsung `/jalur-tujuan-tulis` saat `EXPO_PUBLIC_NAVIGASI_V2=1`.
 * Memakai komponen formulir yang sama agar tautan langsung maupun riwayat kembali tetap konsisten.
 */
export function TujuanTulisV2() {
  const router = useRouter();
  const { pakaiSidebar } = useResponsifV2();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { jalur, tujuan, keadaan, muatUlang } = useDataJalurSayaV2();
  const gayaWadah = pakaiSidebar ? s.wadahDesktop : s.wadah;

  if (keadaan !== 'siap') {
    return <KeadaanNonSiapV2 keadaan={keadaan} onCobaLagi={muatUlang} />;
  }

  const daftarJalurSah = jalurDisetujuiSaja(jalur.data);
  const kembali = () => router.replace('/jalur-tujuan' as any);

  if (!id) {
    return (
      <KeyboardAvoidingView behavior={PERILAKU_PAPAN_KETIK} style={gayaWadah}>
        <FormTujuanV2 daftarJalur={daftarJalurSah} onSelesai={kembali} onBatal={kembali} />
      </KeyboardAvoidingView>
    );
  }

  const awal = tujuan.data!.tujuan.find((t) => t.id === id && t.status === 'aktif');
  if (!awal) {
    return (
      <KeadaanKosong
        judul={T.tidakDitemukanJudul}
        teks={T.tidakDitemukanTeks}
        aksi={{ label: T.kembaliKeJalur, onPress: kembali }}
      />
    );
  }

  return (
    <KeyboardAvoidingView behavior={PERILAKU_PAPAN_KETIK} style={gayaWadah}>
      <FormTujuanV2
        key={awal.id}
        daftarJalur={daftarJalurSah}
        awal={awal}
        onSelesai={kembali}
        onBatal={kembali}
      />
    </KeyboardAvoidingView>
  );
}

export function KeadaanNonSiapV2({ keadaan, onCobaLagi }: { keadaan: KeadaanData; onCobaLagi: () => void }) {
  const router = useRouter();
  const { pakaiSidebar } = useResponsifV2();
  const gayaWadah = pakaiSidebar ? s.wadahDesktop : s.wadah;
  if (keadaan === 'memuat') {
    return (
      <View style={gayaWadah}>
        <PlaceholderMemuat baris={2} label={T.memuatLabel} />
        <PlaceholderMemuat baris={3} label={T.memuatLabel} />
      </View>
    );
  }
  if (keadaan === 'fitur_mati') {
    return <KeadaanKosong judul={T.fiturMatiJudul} teks={T.fiturMatiTeks} />;
  }
  if (keadaan === 'perlu_kebijakan') {
    return (
      <KeadaanKosong
        judul={T.perluKebijakanJudul}
        teks={T.perluKebijakanTeks}
        aksi={{ label: T.bacaKebijakan, onPress: () => router.push('/terima-kebijakan' as any) }}
      />
    );
  }
  return <KeadaanGalat judul={T.galatJudul} pesan={T.galatPesan} onCobaLagi={onCobaLagi} />;
}

function KartuMaskotKosongV2({ judul, teks }: { judul: string; teks: string }) {
  const { warna } = useTemaV2();
  return (
    <View
      style={StyleSheet.flatten([
        s.kosongKartu,
        { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
      ])}
    >
      <View
        style={StyleSheet.flatten([s.lingkaranMaskot, { backgroundColor: warna.latarMaskot }])}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Image
          source={require('../../../assets/mascot-blue.png')}
          style={s.maskot}
          resizeMode="contain"
          accessible={false}
        />
      </View>
      <Teks varian="judulKecil" rata="center">
        {judul}
      </Teks>
      <Teks varian="badanKecil" warna="teksSekunder" rata="center">
        {teks}
      </Teks>
    </View>
  );
}

function KartuPilihanJalurBesarV2({
  kartu,
  sibuk,
  onTekan,
  onLihatPanduan,
}: {
  kartu: KartuJalurDisetujuiV2;
  sibuk: boolean;
  onTekan: () => void;
  onLihatPanduan: () => void;
}) {
  const { mode, warna } = useTemaV2();
  const bayangan = mode === 'terang' ? elevasi.angkat : elevasi.datar;
  const petunjuk = kartu.dipilih ? T.petunjukKetukJeda : T.petunjukKetukPilih;
  const ikonJalur = IKON_PER_JALUR[kartu.idJalur] ?? 'jalur';

  return (
    <View
      style={StyleSheet.flatten([
        s.kartuJalurWrapper,
        bayangan,
        {
          backgroundColor: kartu.dipilih ? warna.permukaanLembut : warna.permukaan,
          borderColor: kartu.dipilih ? warna.aksen : warna.garisKontrol,
          borderWidth: kartu.dipilih ? garis.fokus : garis.tipis,
        },
      ])}
    >
      <Sentuh
        peran="checkbox"
        label={kartu.judul}
        petunjuk={petunjuk}
        dicentang={kartu.dipilih}
        sibuk={sibuk}
        onPress={onTekan}
        gaya={({ ditekan, hover }) => [
          s.kartuJalurSentuh,
          (ditekan || hover) && { backgroundColor: warna.permukaanLembut },
        ]}
      >
        <View
          style={StyleSheet.flatten([
            s.kotakPilih,
            {
              borderColor: kartu.dipilih ? warna.aksen : warna.garisKontrol,
              backgroundColor: kartu.dipilih ? warna.aksen : warna.transparan,
            },
          ])}
        >
          {kartu.dipilih ? (
            <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.teksPadaAksen} />
          ) : null}
        </View>

        <View style={s.isiFleks}>
          <View style={s.barisJudulKartu}>
            <View style={s.barisIkonJudul}>
              <Ikon nama={ikonJalur} ukuran={ukuran.ikon} warna={kartu.dipilih ? warna.aksen : warna.teksSekunder} />
              <Teks varian="judulKecil" gaya={s.fleks}>
                {kartu.judul}
              </Teks>
            </View>
            {kartu.dipilih ? (
              <View
                style={StyleSheet.flatten([
                  s.lencanaDipilih,
                  { backgroundColor: warna.halaman, borderColor: warna.aksen },
                ])}
              >
                <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.aksen} />
                <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                  {T.penandaDipilih}
                </Teks>
              </View>
            ) : null}
          </View>
          <Teks varian="badanKecil" warna="teksSekunder">
            {kartu.ringkasan}
          </Teks>
        </View>
      </Sentuh>

      <View style={StyleSheet.flatten([s.barisPanduanKartu, { borderTopColor: warna.garisHalus }])}>
        <Tombol
          varian="teks"
          label={T.lihatPanduan}
          petunjuk={kartu.judul}
          onPress={onLihatPanduan}
        />
      </View>
    </View>
  );
}

function SeksiTujuanV2({
  data,
  pilihan,
  daftarJalur,
  daftarButir,
  onTambah,
  onUbah,
  onFeedback,
}: {
  data: DaftarTujuan;
  pilihan: readonly PilihanJalur[];
  daftarJalur: readonly JalurMinat[];
  daftarButir: readonly import('../../../api/types').ButirPribadi[];
  onTambah: () => void;
  onUbah: (awal: Tujuan) => void;
  onFeedback: (pesan: string, fokusKeStatus?: boolean) => void;
}) {
  const { warna } = useTemaV2();
  const router = useRouter();
  const [arsipTerbuka, setArsipTerbuka] = useState(false);

  const { aktif, arsip } = kelompokTujuanV2(data.tujuan);
  const tampilProdi = tampilProdiImpianV2({ prodiImpian: data.prodi_impian, pilihan });
  const namaProdiAman = data.prodi_impian?.nama?.trim() || T.prodiBelumTersedia;
  const labelLipatArsip = `${T.arsipJudul} (${arsip.length})`;

  return (
    <View style={s.seksi}>
      <View style={s.barisJudulSeksi}>
        <Teks varian="h2" gaya={s.fleks}>
          {T.tujuanJudul}
        </Teks>
        {aktif.length > 0 ? (
          <Tombol varian="teks" label={T.tambahTujuan} onPress={onTambah} />
        ) : null}
      </View>

      {tampilProdi ? (
        <Kartu
          varian="lembut"
          judul={namaProdiAman}
          keterangan={T.prodiKeterangan}
          onPress={() => router.push('/akun' as any)}
        />
      ) : null}

      {aktif.length === 0 ? (
        <View
          style={StyleSheet.flatten([
            s.kartuTujuanKosong,
            { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
          ])}
        >
          <Teks varian="badanKecil" warna="teksSekunder">
            {T.kosongTujuanTeks}
          </Teks>
          <View style={s.barisAksiKiri}>
            <Tombol varian="utama" label={T.tulisTujuan} onPress={onTambah} />
          </View>
        </View>
      ) : (
        <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
          {aktif.map((t) => (
            <KartuSatuTujuanV2
              key={t.id}
              tujuan={t as Tujuan & { jumlah_versi: number }}
              daftarJalur={daftarJalur}
              pilihan={pilihan}
              ringkasLangkah={ringkasLangkahTujuanV2(t.id, daftarButir)}
              onUbah={() => onUbah(t)}
              onFeedback={onFeedback}
            />
          ))}
        </GridResponsifV2>
      )}

      {arsip.length > 0 ? (
        <View style={s.seksi}>
          <Sentuh
            peran="button"
            label={labelLipatArsip}
            terbuka={arsipTerbuka}
            kontrole="daftar-arsip-tujuan-v2"
            onPress={() => setArsipTerbuka((v) => !v)}
            gaya={({ ditekan, hover }) => [
              s.lipatTombol,
              {
                backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.permukaan,
                borderColor: warna.garisKontrol,
              },
            ]}
          >
            <Teks varian="judulKecil" warna="teksSekunder" gaya={s.fleks}>
              {labelLipatArsip}
            </Teks>
            <Ikon
              nama={arsipTerbuka ? 'bawah' : 'panah'}
              ukuran={ukuran.ikon}
              warna={warna.teksSekunder}
            />
          </Sentuh>

          {arsipTerbuka ? (
            <View nativeID="daftar-arsip-tujuan-v2">
              <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
                {arsip.map((t) => (
                  <KartuSatuTujuanV2
                    key={t.id}
                    tujuan={t as Tujuan & { jumlah_versi: number }}
                    daftarJalur={daftarJalur}
                    pilihan={pilihan}
                    ringkasLangkah={ringkasLangkahTujuanV2(t.id, daftarButir)}
                    onUbah={() => onUbah(t)}
                    onFeedback={onFeedback}
                  />
                ))}
              </GridResponsifV2>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function KartuSatuTujuanV2({
  tujuan,
  daftarJalur,
  pilihan,
  ringkasLangkah,
  onUbah,
  onFeedback,
}: {
  tujuan: Tujuan & { jumlah_versi: number };
  daftarJalur: readonly JalurMinat[];
  pilihan: readonly PilihanJalur[];
  ringkasLangkah: { total: number; selesai: number };
  onUbah: () => void;
  onFeedback: (pesan: string, fokusKeStatus?: boolean) => void;
}) {
  const { mode, warna } = useTemaV2();
  const router = useRouter();
  const tercapai = useTandaiTercapaiV2();
  const hentikan = useHentikanTujuanV2();
  const aktifkan = useAktifkanTujuanV2();
  const aturPrioritas = useAturPrioritasTujuanV2();
  const [bukaRiwayat, setBukaRiwayat] = useState(false);
  const [konfirmasiAksi, setKonfirmasiAksi] = useState<'tercapai' | 'hentikan' | null>(null);
  const fokusTujuanRef = useRef<'batal' | 'tercapai' | 'hentikan' | null>(null);
  const idDasar = useId();
  const idRiwayat = `${idDasar}-riwayat`;
  const idTercapaiBtn = `${idDasar}-btn-tercapai`;
  const idHentikanBtn = `${idDasar}-btn-hentikan`;
  const idBatalKonf = `${idDasar}-btn-batal-konf`;

  useEffect(() => {
    const sasaran = fokusTujuanRef.current;
    if (!sasaran) return;
    fokusTujuanRef.current = null;
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (document.querySelector('[role="dialog"]')) return;
    const targetId =
      sasaran === 'batal'
        ? idBatalKonf
        : sasaran === 'tercapai'
          ? idTercapaiBtn
          : idHentikanBtn;
    const wadah = document.getElementById(targetId);
    const kontrol = (wadah?.querySelector?.('button, [role="button"]') as HTMLElement | null) ?? wadah;
    if (kontrol instanceof HTMLElement && typeof kontrol.focus === 'function') {
      kontrol.focus({ preventScroll: true });
    }
  }, [konfirmasiAksi, idBatalKonf, idTercapaiBtn, idHentikanBtn]);

  const pilihJalur = usePilihJalurV2();
  const belumDipilih = tujuan.status === 'aktif' ? jalurTujuanBelumDipilih(tujuan, pilihan, daftarJalur) : null;
  const labelJalurTerkait = labelJalur(tujuan, daftarJalur);
  const labelJalurTampil = labelJalurTerkait && belumDipilih ? `${labelJalurTerkait} (${T.jalurBelumDipilih})` : labelJalurTerkait;
  const labelTarget = tujuan.target_pada ? `${T.targetAwalan} ${formatTanggal(tujuan.target_pada)}` : null;
  const labelLangkah =
    ringkasLangkah.total > 0 ? teksRingkasLangkah(ringkasLangkah.selesai, ringkasLangkah.total) : null;
  const meta = [labelJalurTampil, labelTarget, labelLangkah].filter(Boolean).join(' · ');
  const bayangan = mode === 'terang' ? elevasi.angkat : elevasi.datar;
  const labelTombolRiwayat = bukaRiwayat ? T.tutupRiwayat : T.lihatRiwayat;
  const errorMutasi = tercapai.error ?? hentikan.error ?? aktifkan.error ?? aturPrioritas.error ?? pilihJalur.error;
  const sedangMutasiStatus = tercapai.isPending || hentikan.isPending;

  return (
    <View
      style={StyleSheet.flatten([
        s.kartuTujuan,
        bayangan,
        {
          backgroundColor: warna.permukaan,
          borderColor: tujuan.prioritas && tujuan.status === 'aktif' ? warna.aksen : warna.garisHalus,
          borderWidth: tujuan.prioritas && tujuan.status === 'aktif' ? garis.fokus : garis.tipis,
        },
      ])}
    >
      <View style={s.barisJudulKartu}>
        <Teks varian="judulKecil" gaya={s.fleks}>
          {tujuan.judul}
        </Teks>
        <View style={s.barisLencanaTujuan}>
          {tujuan.prioritas && tujuan.status === 'aktif' ? (
            <View
              style={StyleSheet.flatten([
                s.lencanaDipilih,
                { backgroundColor: warna.permukaanLembut, borderColor: warna.aksen },
              ])}
            >
              <Ikon nama="bintang" ukuran={ukuran.ikon} warna={warna.aksen} />
              <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                {T.lencanaFokus}
              </Teks>
            </View>
          ) : null}
          <View
            style={StyleSheet.flatten([
              s.lencanaStatus,
              { backgroundColor: warna.permukaanLembut, borderColor: warna.garisHalus },
            ])}
          >
            <Teks varian="keterangan" warna="teksSekunder">
              {LABEL_STATUS_TUJUAN_V2[tujuan.status]}
            </Teks>
          </View>
        </View>
      </View>

      {meta ? (
        <Teks varian="keterangan" warna="teksSekunder">
          {meta}
        </Teks>
      ) : null}

      {tujuan.uraian ? <Teks varian="badanKecil">{tujuan.uraian}</Teks> : null}

      {errorMutasi ? (
        <PesanStatus jenis="galat">{pesanGalatJalurTujuan(errorMutasi.kode)}</PesanStatus>
      ) : null}

      <View style={s.barisAksiTujuan}>
        {tujuan.status === 'aktif' ? (
          <>
            <Tombol
              varian="sekunder"
              label={T.ubahTujuan}
              petunjuk={tujuan.judul}
              onPress={onUbah}
            />
            <Tombol
              varian="teks"
              label={T.aksiLangkah}
              petunjuk={tujuan.judul}
              onPress={() => router.push({ pathname: '/langkah-saya', params: { tujuanId: tujuan.id } } as any)}
            />
            {belumDipilih ? (
              <Tombol
                varian="sekunder"
                label={T.pilihJalurIni}
                petunjuk={belumDipilih.label}
                memuat={pilihJalur.isPending}
                onPress={() => pilihJalur.mutate(belumDipilih.id, { onSuccess: () => onFeedback(T.berhasilSimpanJalur) })}
              />
            ) : null}
            <Tombol
              varian="teks"
              label={tujuan.prioritas ? T.lepasFokus : T.aksiFokus}
              petunjuk={tujuan.judul}
              memuat={aturPrioritas.isPending}
              onPress={() =>
                aturPrioritas.mutate(
                  { id: tujuan.id, prioritas: !tujuan.prioritas },
                  { onSuccess: () => onFeedback(T.berhasilFokus) }
                )
              }
            />
            {konfirmasiAksi === null ? (
              <>
                <View nativeID={idTercapaiBtn}>
                  <Tombol
                    varian="teks"
                    label={T.tandaiTercapai}
                    petunjuk={tujuan.judul}
                    onPress={() => {
                      fokusTujuanRef.current = 'batal';
                      setKonfirmasiAksi('tercapai');
                    }}
                  />
                </View>
                <View nativeID={idHentikanBtn}>
                  <Tombol
                    varian="teks"
                    label={T.hentikanTujuan}
                    petunjuk={tujuan.judul}
                    onPress={() => {
                      fokusTujuanRef.current = 'batal';
                      setKonfirmasiAksi('hentikan');
                    }}
                  />
                </View>
              </>
            ) : null}
          </>
        ) : tujuan.status === 'ditinggalkan' ? (
          <Tombol
            varian="sekunder"
            label={T.lanjutkanLagi}
            petunjuk={tujuan.judul}
            memuat={aktifkan.isPending}
            onPress={() => aktifkan.mutate(tujuan.id, { onSuccess: () => onFeedback(T.berhasilAktifkan, true) })}
          />
        ) : null}

        {tujuan.jumlah_versi > 1 ? (
          <Tombol
            varian="teks"
            label={labelTombolRiwayat}
            petunjuk={tujuan.judul}
            terbuka={bukaRiwayat}
            kontrole={idRiwayat}
            onPress={() => setBukaRiwayat((v) => !v)}
          />
        ) : null}
      </View>

      {konfirmasiAksi !== null && tujuan.status === 'aktif' ? (
        <View
          style={StyleSheet.flatten([
            s.konfirmasiBox,
            { backgroundColor: warna.permukaanLembut, borderColor: warna.garisKontrol },
          ])}
        >
          <Teks varian="badanKecil">
            {konfirmasiAksi === 'tercapai' ? T.konfirmasiSelesai : T.konfirmasiHentikan}
          </Teks>
          <View style={s.barisAksiTujuan}>
            <Tombol
              varian="sekunder"
              label={konfirmasiAksi === 'tercapai' ? T.yaSelesai : T.yaHentikan}
              petunjuk={tujuan.judul}
              memuat={sedangMutasiStatus}
              onPress={() => {
                if (konfirmasiAksi === 'tercapai') {
                  tercapai.mutate(tujuan.id, {
                    onSuccess: () => {
                      setKonfirmasiAksi(null);
                      onFeedback(T.berhasilTercapai, true);
                    },
                  });
                } else {
                  hentikan.mutate(tujuan.id, {
                    onSuccess: () => {
                      setKonfirmasiAksi(null);
                      onFeedback(T.berhasilHentikan, true);
                    },
                  });
                }
              }}
            />
            <View nativeID={idBatalKonf}>
              <Tombol
                varian="teks"
                label={T.batal}
                nonaktif={sedangMutasiStatus}
                onPress={() => {
                  fokusTujuanRef.current = konfirmasiAksi;
                  setKonfirmasiAksi(null);
                }}
              />
            </View>
          </View>
        </View>
      ) : null}

      {bukaRiwayat ? (
        <View nativeID={idRiwayat}>
          <DaftarRiwayatVersiV2 tujuanId={tujuan.id} />
        </View>
      ) : null}
    </View>
  );
}

function DaftarRiwayatVersiV2({ tujuanId }: { tujuanId: string }) {
  const { warna } = useTemaV2();
  const riwayat = useRiwayatTujuanV2(tujuanId, true);

  if (riwayat.isPending) {
    return <PlaceholderMemuat baris={2} label={T.memuatLabel} />;
  }
  if (riwayat.isError) {
    return <PesanStatus jenis="galat">{pesanGalatJalurTujuan(riwayat.error.kode)}</PesanStatus>;
  }

  const versiLama = riwayat.data.filter((v) => v.id !== tujuanId).reverse();
  return (
    <View style={StyleSheet.flatten([s.riwayatWadah, { borderTopColor: warna.garisHalus }])}>
      {versiLama.map((v) => (
        <Teks key={v.id} varian="keterangan" warna="teksSekunder">
          {teksVersiTujuan(v)}
        </Teks>
      ))}
    </View>
  );
}

function DaftarPerjalananV2({
  daftarJalur,
  jumlahPilihan,
}: {
  daftarJalur: readonly JalurMinat[];
  jumlahPilihan: number;
}) {
  const { warna } = useTemaV2();
  const perjalanan = usePerjalananV2(true);

  if (perjalanan.isPending) {
    return <PlaceholderMemuat baris={2} label={T.memuatLabel} />;
  }
  if (perjalanan.isError) {
    return <PesanStatus jenis="galat">{pesanGalatJalurTujuan(perjalanan.error.kode)}</PesanStatus>;
  }
  if (perjalanan.data.length === 0 && jumlahPilihan === 0) {
    return (
      <Teks varian="badanKecil" warna="teksSekunder">
        {T.perjalananKosong}
      </Teks>
    );
  }

  return (
    <View
      style={StyleSheet.flatten([
        s.perjalananWadah,
        { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
      ])}
    >
      {[...perjalanan.data].reverse().map((p, indeks) => (
        <View
          key={`${p.jenis}-${p.pilihan_id ?? p.tujuan_id}-${indeks}`}
          style={StyleSheet.flatten([
            s.peristiwaBaris,
            indeks > 0 && { borderTopWidth: garis.tipis, borderTopColor: warna.garisHalus },
          ])}
        >
          <Teks varian="keterangan" warna="teksSekunder">
            {formatTanggal(p.pada)}
          </Teks>
          <Teks varian="badanKecil">{teksPeristiwaAmanV2(p, daftarJalur)}</Teks>
        </View>
      ))}
    </View>
  );
}

export function FormTujuanV2({
  daftarJalur,
  awal,
  jalurAwal,
  judulAwal,
  onSelesai,
  onBatal,
  onSimpanBerubah,
}: {
  daftarJalur: readonly JalurMinat[];
  awal?: Tujuan;
  jalurAwal?: string | null;
  /** Judul terisi awal untuk tujuan baru (dari Jelajah); tetap bisa diubah sebelum disimpan. */
  judulAwal?: string;
  onSelesai: (tersimpan: Tujuan) => void;
  onBatal?: () => void;
  onSimpanBerubah?: (memuat: boolean) => void;
}) {
  const { warna } = useTemaV2();
  const simpan = useSimpanTujuanV2();
  const [judul, setJudul] = useState(awal?.judul ?? judulAwal ?? '');
  const [uraian, setUraian] = useState(awal?.uraian ?? '');
  const [target, setTarget] = useState(awal?.target_pada ?? '');
  const [prioritas, setPrioritas] = useState(Boolean(awal?.prioritas));
  const awalJalurDraf = tujuanPunyaJalurDraf(awal, daftarJalur);
  const nilaiDrafAwal = awalJalurDraf ? nilaiJalurAwalFormV2(awal, daftarJalur) : null;
  const [jalurId, setJalurId] = useState<string | null>(() =>
    awal ? nilaiJalurAwalFormV2(awal, daftarJalur) : (jalurAwal ?? null)
  );
  const [galat, setGalat] = useState<GalatIsianTujuan>({});
  const judulRef = useRef<RefTeksIsian | null>(null);
  const uraianRef = useRef<RefTeksIsian | null>(null);
  // Dua ketukan cepat bisa lolos sebelum tombol sempat nonaktif; yang kedua ditolak server (409) dan tampil sebagai galat.
  const sedangKirim = useRef(false);

  useEffect(() => {
    onSimpanBerubah?.(simpan.isPending);
  }, [simpan.isPending, onSimpanBerubah]);

  const fokusMedanGalat = (g: GalatIsianTujuan) => {
    if (g.judul) judulRef.current?.focus?.();
    else if (g.uraian) uraianRef.current?.focus?.();
  };

  const bersihkanGalatSimpan = () => {
    if (simpan.isError) simpan.reset();
  };

  const kirim = () => {
    const isian = { judul, uraian, target, jalur: jalurId, prioritas };
    const periksa = periksaIsianTujuan(isian);
    const badan = badanTujuanV2(isian, awal);
    if (!badan && !Object.keys(periksa).length) periksa._ = GALAT_ISIAN_TUJUAN.tidakBerubah;
    setGalat(periksa);
    if (Object.keys(periksa).length || !badan) {
      fokusMedanGalat(periksa);
      return;
    }

    if (sedangKirim.current) return;
    sedangKirim.current = true;
    simpan.mutate(
      { id: awal?.id, badan },
      {
        onSuccess: onSelesai,
        onError: (err) => {
          sedangKirim.current = false;
          const g = galatMedanServerTujuan(err.medan, err.kode);
          setGalat(g);
          fokusMedanGalat(g);
        },
      }
    );
  };

  const adaGalatMedan = Object.keys(galat).length > 0;

  return (
    <View style={s.formWadah}>
      {awal ? (
        <Teks varian="keterangan" warna="teksSekunder">
          {T.formCatatanVersi}
        </Teks>
      ) : null}

      <Isian
        label={T.labelJudul}
        wajib
        nilai={judul}
        onUbah={(v) => {
          setJudul(v);
          bersihkanGalatSimpan();
          setGalat((g) => ({ ...g, judul: undefined, _: undefined }));
        }}
        maksPanjang={BATAS_TUJUAN.judul}
        fokusAwal={!awal}
        inputRef={judulRef}
        kunciKirim="next"
        onKirim={() => uraianRef.current?.focus?.()}
        galat={galat.judul}
      />

      <View style={s.seksiPil}>
        <Teks varian="judulKecil">{T.labelJalur}</Teks>
        <View style={s.daftarPil} accessibilityRole="radiogroup">
          <PilihanRadioKecilV2
            label={T.tanpaJalur}
            aktif={jalurId === null}
            onPilih={() => {
              setJalurId(null);
              bersihkanGalatSimpan();
              setGalat((g) => ({ ...g, _: undefined }));
            }}
          />
          {awalJalurDraf && nilaiDrafAwal ? (
            <PilihanRadioKecilV2
              label={T.jalurBelumTersedia}
              aktif={jalurId === nilaiDrafAwal}
              onPilih={() => {
                setJalurId(nilaiDrafAwal);
                bersihkanGalatSimpan();
                setGalat((g) => ({ ...g, _: undefined }));
              }}
            />
          ) : null}
          {daftarJalur.map((j) => {
            const namaAman = labelJalur(j) ?? T.jalurBelumTersedia;
            return (
              <PilihanRadioKecilV2
                key={j.id}
                label={namaAman}
                aktif={jalurId === j.id}
                onPilih={() => {
                  setJalurId(j.id);
                  bersihkanGalatSimpan();
                  setGalat((g) => ({ ...g, _: undefined }));
                }}
              />
            );
          })}
        </View>
      </View>

      <Isian
        label={T.labelUraian}
        nilai={uraian}
        onUbah={(v) => {
          setUraian(v);
          bersihkanGalatSimpan();
          setGalat((g) => ({ ...g, uraian: undefined, _: undefined }));
        }}
        maksPanjang={BATAS_TUJUAN.uraian}
        barisGanda
        inputRef={uraianRef}
        galat={galat.uraian}
      />

      <PemilihTanggal
        label={T.labelTarget}
        petunjuk={T.petunjukTarget}
        nilai={target}
        onUbah={(v) => {
          setTarget(v);
          bersihkanGalatSimpan();
          setGalat((g) => ({ ...g, target_pada: undefined, _: undefined }));
        }}
        kosongkanLabel={T.bersihkanTarget}
        galat={galat.target_pada}
      />

      <Sentuh
        peran="checkbox"
        label={T.labelPrioritas}
        dicentang={prioritas}
        onPress={() => {
          setPrioritas((v) => !v);
          bersihkanGalatSimpan();
          setGalat((g) => ({ ...g, _: undefined }));
        }}
        gaya={({ ditekan, hover }) => [
          s.barisCheckboxForm,
          {
            backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.permukaan,
            borderColor: prioritas ? warna.aksen : warna.garisKontrol,
            borderWidth: prioritas ? garis.fokus : garis.tipis,
          },
        ]}
      >
        <View
          style={StyleSheet.flatten([
            s.kotakPilih,
            {
              borderColor: prioritas ? warna.aksen : warna.garisKontrol,
              backgroundColor: prioritas ? warna.aksen : warna.transparan,
            },
          ])}
        >
          {prioritas ? <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.teksPadaAksen} /> : null}
        </View>
        <Teks varian="badanKecil">{T.labelPrioritas}</Teks>
      </Sentuh>

      {galat._ ? <PesanStatus jenis="galat">{galat._}</PesanStatus> : null}
      {simpan.isError && !adaGalatMedan ? (
        <PesanStatus jenis="galat">{pesanGalatJalurTujuan(simpan.error.kode)}</PesanStatus>
      ) : null}

      <View
        style={StyleSheet.flatten([
          s.barisSimpanForm,
          { borderTopColor: warna.garisHalus },
        ])}
      >
        <Tombol varian="utama" label={T.simpan} memuat={simpan.isPending} onPress={kirim} />
        {onBatal ? <Tombol varian="teks" label={T.batal} onPress={onBatal} /> : null}
      </View>
    </View>
  );
}

function ModalPanduanJalurV2({
  jalurId,
  kurangiGerak,
  onTutup,
  onTulisTujuan,
}: {
  jalurId: string | null;
  kurangiGerak: boolean;
  onTutup: () => void;
  onTulisTujuan: (idJalur: string) => void;
}) {
  const { warna } = useTemaV2();
  const { pakaiSidebar, lebarKonten } = useResponsifV2();
  const butir = useButirPribadi();
  const simpan = useSimpanButirPribadi();
  const [suksesTemplat, setSuksesTemplat] = useState<string | null>(null);

  const panduan = ambilPanduanJalur(jalurId);
  const templatAda = new Set(
    (butir.data ?? []).filter((b) => Boolean(b.kode_templat)).map((b) => b.kode_templat!)
  );

  return (
    <DialogV2
      terbuka={jalurId !== null}
      label={TP.judulModal(panduan.judul)}
      animationType={kurangiGerak ? 'none' : 'slide'}
      amanTutup={!simpan.isPending}
      onTutup={() => {
        setSuksesTemplat(null);
        simpan.reset();
        onTutup();
      }}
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
            {TP.judulModal(panduan.judul)}
          </Teks>
          <Tombol
            varian="teks"
            label={TP.tutupPanduan}
            nonaktif={simpan.isPending}
            onPress={() => {
              setSuksesTemplat(null);
              simpan.reset();
              onTutup();
            }}
          />
        </View>
        <ScrollView contentContainerStyle={s.modalGulir} keyboardShouldPersistTaps="handled">
          <View style={StyleSheet.flatten([s.modalKolom, pakaiSidebar && { maxWidth: lebarKonten('modal') }])}>
            <View style={s.formWadah}>
              {suksesTemplat ? (
                <PesanStatus jenis="sukses" berlatar>
                  {TP.berhasilTambahLangkah}
                </PesanStatus>
              ) : null}

              {simpan.isError ? (
                <PesanStatus jenis="galat" berlatar>
                  {pesanGalatJalurTujuan(simpan.error.kode)}
                </PesanStatus>
              ) : null}

              <Kartu judul={TP.fokusJudul} varian="lembut">
                <Teks varian="badanKecil">{panduan.ringkasanFokus}</Teks>
              </Kartu>

              <View style={s.seksiPil}>
                <Teks varian="judulKecil">{TP.areaEksplorasiJudul}</Teks>
                <View
                  style={StyleSheet.flatten([
                    s.kartuTujuan,
                    { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
                  ])}
                >
                  {panduan.areaEksplorasi.map((area) => (
                    <Teks key={area} varian="badanKecil">
                      {area}
                    </Teks>
                  ))}
                </View>
              </View>

              <View style={s.seksiPil}>
                <Teks varian="judulKecil">{TP.langkahAwalJudul}</Teks>
                {panduan.langkahAwal.map((item) => {
                  const sudahAda = templatAda.has(item.kodeTemplat);
                  return (
                    <View
                      key={item.kodeTemplat}
                      style={StyleSheet.flatten([
                        s.kartuTujuan,
                        { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
                      ])}
                    >
                      <Teks varian="badan" gaya={s.teksTebal}>
                        {item.judul}
                      </Teks>
                      <Teks varian="badanKecil" warna="teksSekunder">
                        {item.catatan}
                      </Teks>
                      <View style={s.barisAksiKiri}>
                        {sudahAda ? (
                          <View
                            style={StyleSheet.flatten([
                              s.lencanaDipilih,
                              { backgroundColor: warna.permukaanLembut, borderColor: warna.aksen },
                            ])}
                          >
                            <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.aksen} />
                            <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                              {TP.sudahDiLangkah}
                            </Teks>
                          </View>
                        ) : (
                          <Tombol
                            varian="sekunder"
                            label={TP.tambahKeLangkah}
                            petunjuk={item.judul}
                            memuat={simpan.isPending}
                            onPress={() => {
                              setSuksesTemplat(null);
                              simpan.mutate(
                                {
                                  jenis: 'langkah_jalur',
                                  kode_templat: item.kodeTemplat,
                                  judul: item.judul,
                                  jalur_minat_id: item.jalurMinatId,
                                  catatan: item.catatan,
                                },
                                { onSuccess: () => setSuksesTemplat(item.kodeTemplat) }
                              );
                            }}
                          />
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>

              {jalurId ? (
                <View style={StyleSheet.flatten([s.barisSimpanForm, { borderTopColor: warna.garisHalus }])}>
                  <Tombol
                    varian="utama"
                    label={TP.tulisTujuanJalurIni}
                    onPress={() => onTulisTujuan(jalurId)}
                  />
                </View>
              ) : null}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </DialogV2>
  );
}

function PilihanRadioKecilV2({
  label,
  aktif,
  onPilih,
}: {
  label: string;
  aktif: boolean;
  onPilih: () => void;
}) {
  const { warna } = useTemaV2();
  return (
    <Sentuh
      peran="radio"
      label={label}
      terpilih={aktif}
      dicentang={aktif}
      onPress={onPilih}
      gaya={({ ditekan, hover }) => [
        s.pil,
        {
          backgroundColor: aktif || ditekan || hover ? warna.permukaanLembut : warna.permukaan,
          borderColor: aktif ? warna.aksen : warna.garisKontrol,
          borderWidth: aktif ? garis.fokus : garis.tipis,
        },
      ]}
    >
      {aktif ? <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.aksen} /> : null}
      <Teks varian="badanKecil" gaya={aktif ? s.teksTebal : undefined}>
        {label}
      </Teks>
    </Sentuh>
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
  seksi: {
    gap: ruang.r2,
  },
  fleks: {
    flex: 1,
    minWidth: 0,
  },
  isiFleks: {
    flex: 1,
    minWidth: 0,
    gap: ruang.r1,
  },
  teksTebal: {
    fontFamily: keluargaHuruf.badanTebal,
  },
  kartuJalurWrapper: {
    borderRadius: radius.sedang,
  },
  srOnlyWeb: {
    position: 'absolute',
    left: -9999,
    width: garis.tipis,
    height: garis.tipis,
    overflow: 'hidden',
  },
  konfirmasiBox: {
    padding: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  kartuJalurSentuh: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r2,
    padding: ruang.r2,
  },
  barisPanduanKartu: {
    borderTopWidth: garis.tipis,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  barisIkonJudul: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    flex: 1,
    minWidth: 0,
  },
  barisLencanaTujuan: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: ruang.r1,
  },
  barisCheckboxForm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    padding: ruang.r2,
    borderRadius: radius.sedang,
  },
  kotakPilih: {
    width: UKURAN_KOTAK_PILIH,
    height: UKURAN_KOTAK_PILIH,
    borderRadius: radius.kecil,
    borderWidth: garis.fokus,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barisJudulKartu: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: ruang.r1,
  },
  lencanaDipilih: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    paddingHorizontal: ruang.r1,
    borderRadius: radius.pil,
    borderWidth: garis.tipis,
  },
  kartuDraf: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    padding: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  kosongKartu: {
    alignItems: 'center',
    gap: ruang.r2,
    padding: ruang.r3,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  lingkaranMaskot: {
    width: ukuran.lingkaranIkon,
    height: ukuran.lingkaranIkon,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maskot: {
    width: ukuran.ikonBesar,
    height: ukuran.ikonBesar,
  },
  barisJudulSeksi: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ruang.r2,
  },
  kartuTujuanKosong: {
    padding: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  barisAksiKiri: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  kartuTujuan: {
    padding: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  lencanaStatus: {
    paddingHorizontal: ruang.r1,
    borderRadius: radius.pil,
    borderWidth: garis.tipis,
  },
  barisAksiTujuan: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r2,
  },
  riwayatWadah: {
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r2,
    gap: ruang.r1,
  },
  lipatTombol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  perjalananWadah: {
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    paddingHorizontal: ruang.r2,
  },
  peristiwaBaris: {
    paddingVertical: ruang.r2,
    gap: ruang.r1,
  },
  modalAkar: {
    flex: 1,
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
  modalGulir: {
    flexGrow: 1,
  },
  modalKolom: {
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r3,
  },
  formWadah: {
    gap: ruang.r2,
  },
  seksiPil: {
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
    gap: ruang.r1,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.pil,
  },
  barisSimpanForm: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r2,
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r2,
  },
});
