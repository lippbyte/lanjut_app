import React, { useEffect, useId, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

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
  jalurAwalSah,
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
import { formatTanggal, formatTanggalInstan } from '../../../lib/linimasa';
import { TEKS_PANDUAN_JALUR_V2 as TP, ambilPanduanJalur } from '../../../lib/panduanJalurV2';
import { IKON_JALUR_V2 } from '../../../lib/riwayatPerjalanan';
import { elevasi, garis, keluargaHuruf, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import {
  Ikon,
  Isian,
  Kartu,
  KeadaanGalat,
  KeadaanKosong,
  Lipat,
  PanahLipat,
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
import { GarisWaktuV2 } from './GarisWaktuV2';
import { GridResponsifV2 } from './GridResponsifV2';
import { JejakProgres } from './JejakProgres';
import { OBJEK, type AsetGambar } from '../../v2/aset';
import { HalamanLangit, IlustrasiKosong } from './HalamanLangit';

const UKURAN_KOTAK_PILIH = ukuran.ikon + garis.fokus * 2;
const PERILAKU_PAPAN_KETIK = Platform.OS === 'ios' ? 'padding' : undefined;
/** Satu ikon per jalur (sumber bersama dengan garis waktu); dipakai pada form tujuan dan baris tujuan. */
const IKON_PER_JALUR: Readonly<Record<string, NamaIkonV2>> = IKON_JALUR_V2;
/** Benda pendidikan per jalur (set Objek-B). Jalur lain jatuh ke ikon. */
const OBJEK_PER_JALUR: Readonly<Record<string, AsetGambar>> = {
  melanjutkan: OBJEK.buku,
  bekerja: OBJEK.laptopKode,
  wirausaha: OBJEK.tokoDigital,
};
/**
 * Lebar layar (dibagi skala huruf) minimum untuk tiga ubin sejajar: di bawahnya judul seperti "Melanjutkan"
 * tidak muat di sepertiga lebar, jadi ubin disusun mendatar satu per baris.
 */
const LEBAR_MIN_TIGA_UBIN = 360;

/**
 * Layar Jalur Saya v2 (`/jalur-tujuan`, LANJUT_033, di balik EXPO_PUBLIC_JALUR_TUJUAN & EXPO_PUBLIC_NAVIGASI_V2).
 * - Ubin untuk setiap jalur disetujui (boleh memilih lebih dari satu, penanda tertulis "Dipilih").
 * - Jalur yang kembali draf tampil netral ("Jalur belum tersedia") dengan tombol "Jeda", tanpa id mentah atau teks draf.
 * - Kartu "Tujuanmu" dengan tombol "Ubah", batas panjang tetap, dan riwayat versi bernomor & berjam ("Lihat perubahan").
 * - Ilustrasi keadaan kosong mendampingi satu kelinci di kepala halaman.
 */
export function JalurSayaV2() {
  const { warna } = useTemaV2();
  const { pakaiSidebar, lebarKonten } = useResponsifV2();
  const { width: lebarLayar, fontScale } = useWindowDimensions();
  const [lebarTidakMuat, setLebarTidakMuat] = useState<number | null>(null);
  const kurangiGerak = useKurangiGerak();
  const { jalur, pilihan, tujuan, keadaan, muatUlang } = useDataJalurSayaV2();
  const butirPribadi = useButirPribadi();
  const pilihJalur = usePilihJalurV2();
  const jedaJalur = useJedaJalurV2();

  const [pesanSukses, setPesanSukses] = useState<string | null>(null);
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
    return (
      <HalamanLangit judul={T.judul} ringkasan={T.ringkasan} pose="eksplorasi">
        <KeadaanNonSiapV2 keadaan={keadaan} onCobaLagi={muatUlang} dalamLembar />
      </HalamanLangit>
    );
  }

  const daftarJalurSah = jalurDisetujuiSaja(jalur.data);
  const kartuJalur = susunKartuJalurV2(daftarJalurSah, pilihan.data);
  const ubinMendatar =
    lebarLayar / fontScale < LEBAR_MIN_TIGA_UBIN ||
    kartuJalur.disetujui.length > 3 ||
    lebarTidakMuat === lebarLayar;
  const galatMutasiJalur = pilihJalur.error ?? jedaJalur.error;

  const beriFeedback = (pesan: string, fokusKeStatus = false) => {
    fokusStatusBerikutnyaRef.current = fokusKeStatus;
    setPesanSukses(pesan);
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
    <HalamanLangit judul={T.judul} ringkasan={T.ringkasan} pose="eksplorasi">
      {pesanSukses ? (
        <View nativeID="status-jalur-saya" {...(Platform.OS === 'web' ? { tabIndex: -1 as const } : {})}>
          <PesanStatus jenis="sukses" berlatar>{pesanSukses}</PesanStatus>
        </View>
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
          <KartuKosongJalur judul={T.kosongJalurJudul} teks={T.kosongJalurTeks} />
        ) : (
          // Satu pita untuk ketiga jalur (bukan tiga kotak): jalur terpilih terangkat dari pita yang sama.
          <View
            style={StyleSheet.flatten([
              ubinMendatar ? s.daftarUbinMendatar : s.barisUbin,
              s.pita,
              { backgroundColor: warna.permukaanLembut },
            ])}
          >
            {kartuJalur.disetujui.map((k) => {
              const sibuk =
                (pilihJalur.isPending && pilihJalur.variables === k.idJalur) ||
                (jedaJalur.isPending && jedaJalur.variables === k.pilihanAktifId);
              return (
                <UbinPilihanJalurV2
                  key={k.idJalur}
                  kartu={k}
                  sibuk={sibuk}
                  mendatar={ubinMendatar}
                  onTidakMuat={() => setLebarTidakMuat(lebarLayar)}
                  onTekan={() => alihKartuJalur(k)}
                  onLihatPanduan={() => setModalPanduanJalurId(k.idJalur)}
                />
              );
            })}
          </View>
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
          tekan="baris"
          gaya={() => [s.lipatTombol, { borderTopColor: warna.garisHalus }]}
        >
          <Teks varian="judulKecil" warna="teksSekunder" gaya={s.fleks}>
            {T.perjalananJudul}
          </Teks>
          <PanahLipat terbuka={perjalananTerbuka} />
        </Sentuh>

        <Lipat terbuka={perjalananTerbuka} nativeID="daftar-perjalanan-v2">
          <View>
            <DaftarPerjalananV2
              daftarJalur={daftarJalurSah}
              jumlahPilihan={(pilihan.data ?? []).length}
            />
          </View>
        </Lipat>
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
    </HalamanLangit>
  );
}

/**
 * Layar rute langsung `/jalur-tujuan-tulis` saat `EXPO_PUBLIC_NAVIGASI_V2=1`.
 * Memakai komponen formulir yang sama agar tautan langsung maupun riwayat kembali tetap konsisten.
 */
export function TujuanTulisV2() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { jalur, tujuan, keadaan, muatUlang } = useDataJalurSayaV2();
  // Redesain 02: kepala langit tanpa kelinci (acuan Tulis Tujuan); judul h1 menggantikan baris judul app bar.
  const judul = id ? T.formJudulUbah : T.formJudulBaru;

  if (keadaan !== 'siap') {
    return (
      <HalamanLangit judul={judul}>
        <KeadaanNonSiapV2 keadaan={keadaan} onCobaLagi={muatUlang} dalamLembar />
      </HalamanLangit>
    );
  }

  const daftarJalurSah = jalurDisetujuiSaja(jalur.data);
  const kembali = () => router.replace('/jalur-tujuan' as any);
  const awal = id ? tujuan.data!.tujuan.find((t) => t.id === id && t.status === 'aktif') : undefined;

  return (
    <HalamanLangit judul={judul}>
      {id && !awal ? (
        <KeadaanKosong
          judul={T.tidakDitemukanJudul}
          teks={T.tidakDitemukanTeks}
          aksi={{ label: T.kembaliKeJalur, onPress: kembali }}
        />
      ) : (
        <KeyboardAvoidingView behavior={PERILAKU_PAPAN_KETIK} style={s.isi}>
          <FormTujuanV2
            key={awal?.id ?? 'baru'}
            daftarJalur={daftarJalurSah}
            awal={awal}
            onSelesai={kembali}
            onBatal={kembali}
          />
        </KeyboardAvoidingView>
      )}
    </HalamanLangit>
  );
}

/** `dalamLembar`: di dalam `HalamanLangit`, lembar sudah memberi tepi; tanpa itu (Detail Bidang) tetap seperti semula. */
export function KeadaanNonSiapV2({
  keadaan,
  onCobaLagi,
  dalamLembar = false,
}: {
  keadaan: KeadaanData;
  onCobaLagi: () => void;
  dalamLembar?: boolean;
}) {
  const router = useRouter();
  const { pakaiSidebar } = useResponsifV2();
  const gayaWadah = dalamLembar ? s.isi : pakaiSidebar ? s.wadahDesktop : s.wadah;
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

function KartuKosongJalur({ judul, teks }: { judul: string; teks: string }) {
  return (
    <View style={s.kosongKartu}>
      <IlustrasiKosong objek="folderDokumen" />
      <Teks varian="h2" rata="center">
        {judul}
      </Teks>
      <Teks varian="badanKecil" warna="teksSekunder" rata="center">
        {teks}
      </Teks>
    </View>
  );
}

/**
 * Ubin ringkas satu jalur (Redesign 02B, acuan Living Companion "Jalur Saya"): benda pendidikan, judul, dan
 * penanda pilihan. Seluruh ubin adalah checkbox; ketuk ulang menjeda. Deskripsi panjang ada di "Panduan".
 * `mendatar` dipakai di layar sempit atau huruf besar: isi ubin menjadi satu baris penuh dan "Panduan" tetap di
 * bawahnya, supaya kolom judul cukup lebar dan kata tidak terpecah.
 */
function UbinPilihanJalurV2({
  kartu,
  sibuk,
  mendatar,
  onTidakMuat,
  onTekan,
  onLihatPanduan,
}: {
  kartu: KartuJalurDisetujuiV2;
  sibuk: boolean;
  mendatar: boolean;
  onTidakMuat: () => void;
  onTekan: () => void;
  onLihatPanduan: () => void;
}) {
  const { mode, warna } = useTemaV2();
  const petunjuk = kartu.dipilih ? T.petunjukKetukJeda : T.petunjukKetukPilih;
  const objek = OBJEK_PER_JALUR[kartu.idJalur];
  const isiRef = useRef<View>(null);
  const tinggiObjek = mendatar ? ukuran.ikonBesar + ruang.r2 : ukuran.lingkaranIkon;
  const terangkat = kartu.dipilih && mode === 'terang' ? elevasi.angkat : null;

  return (
    // Satu bentuk dengan satu bingkai: pilihan dan Panduan berbagi tepi yang sama. Lebar bingkai tetap di kedua
    // keadaan (hanya warnanya yang berganti), jadi memilih tidak menggeser isi dan tidak perlu penyeimbang padding.
    <View
      style={StyleSheet.flatten([
        s.ubin,
        mendatar ? null : s.ubinTegak,
        terangkat,
        {
          backgroundColor: kartu.dipilih ? warna.permukaan : warna.transparan,
          borderColor: kartu.dipilih ? warna.aksen : warna.transparan,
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
        tekan="kartu"
        // Belum terpilih = belum punya bentuk saat diam: tekan dan hover memperlihatkan permukaan yang akan ia jadi
        // (pratinjau), bukan bayangan gelap berbentuk kotak. Sudah terpilih: lapisan tonal di atas permukaannya.
        lapisan={kartu.dipilih ? 'aksen' : 'permukaan'}
        gaya={({ fokus }) => [mendatar ? s.ubinSentuhMendatar : s.ubinSentuhTegak, fokus && s.ubinFokus]}
      >
        {mendatar ? (
          <View
            style={StyleSheet.flatten([
              s.tandaPilih,
              {
                borderColor: kartu.dipilih ? warna.aksen : warna.garisKontrol,
                backgroundColor: kartu.dipilih ? warna.aksen : warna.transparan,
              },
            ])}
          >
            {kartu.dipilih ? <Ikon nama="centang" ukuran={ukuran.ikonCentang} warna={warna.teksPadaAksen} /> : null}
          </View>
        ) : null}

        <View
          style={{ height: tinggiObjek, width: objek ? Math.round((tinggiObjek * objek.lebar) / objek.tinggi) : tinggiObjek }}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          aria-hidden={Platform.OS === 'web' ? true : undefined}
        >
          {objek ? (
            <Image source={objek.sumber} style={s.penuh} resizeMode="contain" fadeDuration={0} accessible={false} />
          ) : (
            <View style={s.tengah}>
              <Ikon nama={IKON_PER_JALUR[kartu.idJalur] ?? 'jalur'} ukuran={ukuran.ikonBesar} warna={warna.aksen} />
            </View>
          )}
        </View>

        <View
          ref={isiRef}
          style={mendatar ? s.isiFleks : s.isiUbinTegak}
          onLayout={Platform.OS !== 'web' || mendatar ? undefined : () => {
            // Pembesaran teks saja di browser tidak selalu mengubah fontScale.
            const isi = isiRef.current as unknown as HTMLElement | null;
            if (isi && isi.scrollWidth > isi.clientWidth + 1) onTidakMuat();
          }}
        >
          <Teks
            varian="badanKecil"
            gaya={s.judulUbin}
            rata={mendatar ? undefined : 'center'}
          >
            {kartu.judul}
          </Teks>
          {kartu.dipilih ? (
            <View style={s.statusUbin}>
              {!mendatar ? <Ikon nama="centang" ukuran={ukuran.ikonCentang} warna={warna.aksen} /> : null}
              <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                {T.penandaDipilih}
              </Teks>
            </View>
          ) : (
            // Ruang baris status tetap ada saat belum dipilih: tinggi ubin sama, isi di bawahnya tidak melompat.
            <View style={s.ruangStatus} />
          )}
        </View>
      </Sentuh>

      <Sentuh
        peran="button"
        label={`${T.lihatPanduan} ${kartu.judul}`}
        onPress={onLihatPanduan}
        tekan="baris"
        gaya={({ fokus }) => [s.panduanUbin, fokus && s.ubinFokus]}
      >
        <Teks varian="keterangan" warna="aksen" garisBawah gaya={s.teksTebal}>
          {T.lihatPanduan}
        </Teks>
      </Sentuh>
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
  const prodiSetelahTujuan = aktif.length > 0 && !data.prodi_impian?.nama?.trim();
  const kartuProdi = tampilProdi ? (
    <Kartu
      varian="lembut"
      judul={namaProdiAman}
      keterangan={T.prodiKeterangan}
      onPress={() => router.push('/akun' as any)}
    />
  ) : null;
  const labelLipatArsip = `${T.arsipJudul} (${arsip.length})`;

  return (
    <View style={s.seksi}>
      <View style={s.barisJudulSeksi}>
        <Teks varian="h2">
          {T.tujuanJudul}
        </Teks>
        {aktif.length > 0 ? (
          <Tombol varian="teks" label={T.tambahTujuan} onPress={onTambah} />
        ) : (
          <Tombol varian="utama" label={T.tulisTujuan} onPress={onTambah} />
        )}
      </View>

      {!prodiSetelahTujuan ? kartuProdi : null}

      {aktif.length === 0 ? (
        // Belum ada tujuan: jalan kosong menuju bendera dan satu kalimat, tanpa kotak.
        <View style={s.kosongTujuan}>
          <JejakProgres selesai={0} total={0} />
          <Teks varian="badanKecil" warna="teksSekunder">
            {T.kosongTujuanTeks}
          </Teks>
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

      {prodiSetelahTujuan ? kartuProdi : null}

      {arsip.length > 0 ? (
        <View style={s.seksi}>
          <Sentuh
            peran="button"
            label={labelLipatArsip}
            terbuka={arsipTerbuka}
            kontrole="daftar-arsip-tujuan-v2"
            onPress={() => setArsipTerbuka((v) => !v)}
            tekan="baris"
            gaya={() => [s.lipatTombol, { borderTopColor: warna.garisHalus }]}
          >
            <Teks varian="judulKecil" warna="teksSekunder" gaya={s.fleks}>
              {labelLipatArsip}
            </Teks>
            <PanahLipat terbuka={arsipTerbuka} />
          </Sentuh>

          <Lipat terbuka={arsipTerbuka} nativeID="daftar-arsip-tujuan-v2">
            <View>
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
          </Lipat>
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
  const { warna } = useTemaV2();
  const router = useRouter();
  const tercapai = useTandaiTercapaiV2();
  const hentikan = useHentikanTujuanV2();
  const aktifkan = useAktifkanTujuanV2();
  const aturPrioritas = useAturPrioritasTujuanV2();
  const [bukaRiwayat, setBukaRiwayat] = useState(false);
  const [aksiLainTerbuka, setAksiLainTerbuka] = useState(false);
  const [konfirmasiAksi, setKonfirmasiAksi] = useState<'tercapai' | 'hentikan' | null>(null);
  const fokusTujuanRef = useRef<'batal' | 'tercapai' | 'hentikan' | null>(null);
  const idDasar = useId();
  const idRiwayat = `${idDasar}-riwayat`;
  const idAksiLain = `${idDasar}-aksi-lain`;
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
  const fokusAktif = Boolean(tujuan.prioritas) && tujuan.status === 'aktif';
  const ikonJalurTujuan =
    tujuan.jalur_minat_id && !tujuan.jalur_belum_tersedia ? IKON_PER_JALUR[tujuan.jalur_minat_id] : undefined;
  const labelTombolRiwayat = bukaRiwayat ? T.tutupRiwayat : T.lihatRiwayat;
  const labelFokus = tujuan.prioritas ? T.lepasFokus : T.aksiFokus;
  const errorMutasi = tercapai.error ?? hentikan.error ?? aktifkan.error ?? aturPrioritas.error ?? pilihJalur.error;
  const sedangMutasiStatus = tercapai.isPending || hentikan.isPending;

  return (
    // Blok terbuka, bukan kartu: satu garis tipis di atasnya memisahkan tujuan yang satu dari yang lain. Bendera di
    // depan judul memakai bahasa gambar yang sama dengan jejak langkah di bawahnya (jalan setapak menuju bendera).
    <View style={StyleSheet.flatten([s.blokTujuan, { borderTopColor: warna.garisHalus }])}>
      <View style={s.barisJudulKartu}>
        <View style={s.judulTujuanBaris}>
          <Ikon
            nama="bendera"
            ukuran={ukuran.ikon}
            warna={fokusAktif ? warna.aksen : warna.teksSekunder}
            bobot={fokusAktif ? 'fill' : 'regular'}
          />
          <Teks varian="judulKecil" gaya={s.fleks}>
            {tujuan.judul}
          </Teks>
        </View>
        <View style={s.barisLencanaTujuan}>
          {fokusAktif ? (
            <View style={s.penandaFokus}>
              <Ikon nama="bintang" ukuran={ukuran.ikonCentang} warna={warna.aksen} bobot="fill" />
              <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                {T.lencanaFokus}
              </Teks>
            </View>
          ) : null}
          <Teks varian="keterangan" warna="teksSekunder">
            {LABEL_STATUS_TUJUAN_V2[tujuan.status]}
          </Teks>
          {tujuan.status === 'aktif' ? (
            <Sentuh
              peran="button"
              label={`${labelFokus} / ${T.tandaiTercapai} / ${T.hentikanTujuan}: ${tujuan.judul}`}
              terbuka={aksiLainTerbuka || konfirmasiAksi !== null}
              kontrole={idAksiLain}
              onPress={() => setAksiLainTerbuka((v) => !v)}
              tekan="ikon"
              gaya={() => s.tombolOpsi}
            >
              <Ikon nama="lainnya" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
            </Sentuh>
          ) : null}
        </View>
      </View>

      {/* Menu aksi lain membuka tepat di bawah barisnya (dekat tombol titik tiga), bukan di dasar blok. */}
      {tujuan.status === 'aktif' ? (
        <Lipat terbuka={aksiLainTerbuka || konfirmasiAksi !== null} nativeID={idAksiLain}>
          <View style={s.barisAksiAktif}>
            <Tombol
              varian="teks"
              label={labelFokus}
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
          </View>
        </Lipat>
      ) : null}

      {konfirmasiAksi !== null && tujuan.status === 'aktif' ? (
        // Pertanyaan konfirmasi terbuka dengan satu garis tipis, bukan kotak di dalam blok.
        <View style={StyleSheet.flatten([s.konfirmasiBox, { borderTopColor: warna.garisHalus }])}>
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


      {meta ? (
        <View style={s.barisMeta}>
          {ikonJalurTujuan ? (
            <Ikon nama={ikonJalurTujuan} ukuran={ukuran.ikonCentang} warna={warna.teksSekunder} />
          ) : null}
          <Teks varian="keterangan" warna="teksSekunder" gaya={s.fleks}>
            {meta}
          </Teks>
        </View>
      ) : null}

      {ringkasLangkah.total > 0 ? (
        <JejakProgres selesai={ringkasLangkah.selesai} total={ringkasLangkah.total} />
      ) : null}

      {tujuan.uraian ? <Teks varian="badanKecil">{tujuan.uraian}</Teks> : null}

      {errorMutasi ? (
        <PesanStatus jenis="galat">{pesanGalatJalurTujuan(errorMutasi.kode)}</PesanStatus>
      ) : null}

      <View style={tujuan.status === 'aktif' ? s.barisAksiAktif : s.barisAksiTujuan}>
        {tujuan.status === 'aktif' ? (
          <>
            {/* Satu tombol berbingkai per tujuan (jalan ke langkahnya); sisanya tautan teks. */}
            <Tombol
              varian="teks"
              label={T.ubahTujuan}
              petunjuk={tujuan.judul}
              onPress={onUbah}
            />
            <Tombol
              varian="sekunder"
              label={T.aksiLangkah}
              petunjuk={tujuan.judul}
              onPress={() => router.push({ pathname: '/langkah-saya', params: { tujuanId: tujuan.id } } as any)}
            />
            {belumDipilih ? (
              <Tombol
                varian="teks"
                label={T.pilihJalurIni}
                petunjuk={belumDipilih.label}
                memuat={pilihJalur.isPending}
                onPress={() => pilihJalur.mutate(belumDipilih.id, { onSuccess: () => onFeedback(T.berhasilSimpanJalur) })}
              />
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

  // Garis waktu terpadu (sama dengan Jejak Waktu): satu rel dan satu simpul berikon per peristiwa, bukan kotak berbaris.
  const butir = [...perjalanan.data]
    .reverse()
    .map((p, indeks) => ({
      id: `${p.jenis}-${p.pilihan_id ?? p.tujuan_id}-${indeks}`,
      tanggal: formatTanggalInstan(p.pada),
      teks: teksPeristiwaAmanV2(p, daftarJalur),
      jenis: p.jenis,
      jalurId: p.jalur_minat_id,
    }))
    .filter((b) => Boolean(b.teks));
  return <GarisWaktuV2 butir={butir} />;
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
    awal ? nilaiJalurAwalFormV2(awal, daftarJalur) : jalurAwalSah(jalurAwal, daftarJalur)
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
        <Teks varian="label">{T.labelJalur}</Teks>
        <View style={s.daftarPil} accessibilityRole="radiogroup">
          <PilihanRadioKecilV2
            label={T.tanpaJalur}
            ikon="jalur"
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
              ikon="jalur"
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
                ikon={IKON_PER_JALUR[j.id] ?? 'jalur'}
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
        tekan="baris"
        gaya={() => s.barisCheckboxForm}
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

/**
 * Satu pilihan pada kelompok radio. Slot ikon di depan selalu ada: ikon jalur saat belum dipilih, centang saat dipilih,
 * jadi lebar pil tetap dan pil lain tidak berpindah baris saat pilihan berganti. Lebar bingkai juga tetap (hanya
 * warna, isian, dan tebal huruf yang berganti); centang menjadi penanda non-warna.
 */
function PilihanRadioKecilV2({
  label,
  aktif,
  onPilih,
  ikon,
}: {
  label: string;
  aktif: boolean;
  onPilih: () => void;
  ikon?: NamaIkonV2;
}) {
  const { warna } = useTemaV2();
  return (
    <Sentuh
      peran="radio"
      label={label}
      terpilih={aktif}
      dicentang={aktif}
      onPress={onPilih}
      tekan="tombol"
      gaya={() => [
        s.pil,
        {
          backgroundColor: aktif ? warna.permukaanLembut : warna.transparan,
          borderColor: aktif ? warna.aksen : warna.garisKontrol,
        },
      ]}
    >
      {aktif ? (
        <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.aksen} />
      ) : ikon ? (
        <Ikon nama={ikon} ukuran={ukuran.ikon} warna={warna.teksSekunder} />
      ) : null}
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
  /** Isi di dalam lembar HalamanLangit: lembar sudah memberi tepi dan jarak atas. */
  isi: { gap: ruang.r3 },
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
  barisUbin: {
    flexDirection: 'row',
    gap: ruang.r1 / 2,
  },
  daftarUbinMendatar: {
    gap: ruang.r1 / 2,
  },
  // Pita bersama tiga jalur: sudut hero = sudut ubin (besar) + padding pita, jadi lengkungnya sejajar.
  pita: {
    borderRadius: radius.hero,
    padding: ruang.r1 / 2,
    marginHorizontal: -ruang.r1 / 2,
  },
  // Tanpa overflow hidden: cincin fokus Sentuh digambar di luar kontrol dan tidak boleh terpotong.
  // Lebar bingkai tetap (transparan saat belum dipilih), supaya memilih tidak menggeser isi ubin.
  ubin: {
    borderRadius: radius.besar,
    borderWidth: garis.fokus,
    gap: garis.fokus * 2,
  },
  ubinFokus: { zIndex: 1 },
  ubinTegak: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
  },
  // Sentuh pilihan memenuhi seluruh ubin (lapisan tekan seluas bentuk yang terlihat); ruang bawahnya dipinjam
  // tautan Panduan yang diletakkan di atasnya.
  ubinSentuhTegak: {
    flexGrow: 1,
    alignItems: 'center',
    gap: ruang.r1,
    paddingTop: ruang.r2,
    paddingBottom: ukuran.sentuhMin,
    paddingHorizontal: ruang.r1 / 2,
    borderRadius: radius.besar - garis.fokus,
  },
  ubinSentuhMendatar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    padding: ruang.r2,
    paddingBottom: ruang.r2 + ukuran.sentuhMin,
    borderRadius: radius.besar - garis.fokus,
  },
  ruangStatus: {
    minHeight: ukuran.ikonCentang,
  },
  isiUbinTegak: {
    alignSelf: 'stretch',
    flexGrow: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: ruang.r1 / 2,
  },
  judulUbin: {
    fontFamily: keluargaHuruf.judulTebal,
  },
  tandaPilih: {
    width: UKURAN_KOTAK_PILIH,
    height: UKURAN_KOTAK_PILIH,
    borderRadius: radius.pil,
    borderWidth: garis.fokus,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusUbin: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1 / 2,
    minHeight: ukuran.ikonCentang,
  },
  // Tautan Panduan menempel di dasar ubin, di atas Sentuh pilihan; tanpa garis pemisah (satu bentuk, satu bingkai).
  panduanUbin: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: ukuran.sentuhMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  penuh: {
    width: '100%',
    height: '100%',
  },
  tengah: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  konfirmasiBox: {
    paddingTop: ruang.r2,
    borderTopWidth: garis.tipis,
    gap: ruang.r2,
  },
  // Satu tujuan = blok terbuka dengan satu garis tipis di atasnya (garis pertama dibuang oleh jarak seksi).
  blokTujuan: {
    paddingTop: ruang.r2,
    borderTopWidth: garis.tipis,
    gap: ruang.r1,
  },
  judulTujuanBaris: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: ukuran.sentuhMin * 3,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
  },
  penandaFokus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1 / 2,
  },
  barisMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
  },
  // Belum ada tujuan: jalan kosong menuju bendera, tanpa kotak.
  kosongTujuan: {
    gap: ruang.r1,
    paddingHorizontal: ruang.r1,
  },
  barisLencanaTujuan: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: ruang.r1,
  },
  // Baris pilihan terbuka: kotak centang dan kalimatnya sejajar dengan kolom isian; sorot tekan memeluk baris.
  barisCheckboxForm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r1,
    marginHorizontal: -ruang.r1,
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
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
  },
  // Keadaan kosong terbuka: ilustrasi dan kalimat langsung di halaman, tanpa kotak.
  kosongKartu: {
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r2,
  },
  barisJudulSeksi: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ruang.r2,
  },
  barisAksiKiri: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  kartuTujuan: {
    padding: ruang.r2,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  tombolOpsi: {
    width: ukuran.sentuhMin,
    height: ukuran.sentuhMin,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barisAksiTujuan: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r2,
  },
  // Aksi utama tujuan aktif: tautan teks membawa bantalan sendiri, jadi jarak antartombol kecil dan tepi kiri disejajarkan dengan judul.
  barisAksiAktif: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r1 / 2,
    marginLeft: -ruang.r2,
  },
  riwayatWadah: {
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r2,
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
    borderWidth: garis.tipis,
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
