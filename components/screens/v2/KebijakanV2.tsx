import React, { useEffect, useState } from 'react';
import { A, Main } from '@expo/html-elements';
import { useRouter } from 'expo-router';
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiError } from '../../../api/client';
import { usePersetujuan, useTerimaKebijakan } from '../../../hooks/usePersetujuan';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { useTundaKebijakan } from '../../../hooks/useTundaKebijakan';
import {
  ISI_KEBIJAKAN,
  RINGKASAN_KEBIJAKAN,
  STATUS_KEBIJAKAN,
  VERSI_KEBIJAKAN,
  PENANDA_STATUS_SINGKAT_KEBIJAKAN,
  keadaanKebijakan,
  perluTerimaUlang,
} from '../../../lib/kebijakanPrivasi';
import { TEKS_NAVIGASI_V2, judulHalamanWebV2 } from '../../../lib/navigasiV2';
import { useSesi } from '../../../providers/AuthProvider';
import { garis, radius, ruang, tataLetak } from '../../../theme/v2';
import { GayaHurufV1, useHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, KeadaanGalat, PesanStatus, PlaceholderMemuat, Sentuh, Teks, Tombol } from '../../v2';
import { DialogV2 } from './DialogV2';

const TEKS = {
  judulHalaman: 'Kebijakan Privasi',
  pengantarHalaman: 'Data apa yang disimpan LANJUT, untuk apa, dan apa hakmu.',
  kembali: 'Kembali',
  versiAwalan: 'Versi',
  butirSimbol: '•',
  judulTerima: 'Kebijakan privasi',
  pengantarBaru:
    'Baca ringkasan kebijakan privasi LANJUT di bawah, lalu terima. Semua fitur tetap bisa kamu pakai; penerimaan ini dibutuhkan untuk fitur AI nanti.',
  pengantarUlang: (n: number) =>
    `Kebijakan privasi LANJUT diperbarui ke versi ${n}. Baca ringkasannya, lalu terima versi terbaru.`,
  versiAppBerbeda: (n: number) =>
    `Versi terbaru kebijakan privasi (versi ${n}) belum ada di aplikasimu. Muat ulang atau perbarui aplikasi, lalu terima versi terbaru.`,
  sudahDiterima: (n: number) => `Kebijakan privasi versi ${n} sudah kamu terima.`,
  galatSimpan: 'Belum tersimpan. Coba lagi sebentar lagi.',
  belumTersedia: 'Kebijakan privasi belum bisa dimuat. Coba lagi sebentar lagi.',
  bacaLengkap: 'Baca kebijakan privasi lengkap',
  sembunyikanLengkap: 'Sembunyikan kebijakan lengkap',
  terima: 'Terima',
  nantiSaja: 'Nanti saja',
  menyimpan: 'Menyimpan…',
  memuat: 'Memuat kebijakan privasi',
  galatJudul: 'Belum bisa memuat kebijakan',
  galatPesan: 'Periksa sambunganmu, lalu coba lagi.',
} as const;

/**
 * Tampilan dua mode untuk isi lengkap kebijakan privasi (LANJUT_039, diperbarui LANJUT_051):
 * mempertahankan hierarki heading h1 -> h2 serta kejelasan kotak status.
 */
export function IsiKebijakanV2({ varianSubjudul = 'h2' }: { varianSubjudul?: 'h2' | 'judulKecil' } = {}) {
  const { warna } = useTemaV2();
  // Pemanggil dari pendaftaran tetap memakai skala aslinya.
  const bacaan = useHurufV1();
  const ukuranIsi = bacaan ? 'badan' : 'badanKecil';
  return (
    <View style={[s.isi, bacaan && s.artikel]}>
      <View
        style={StyleSheet.flatten([
          s.kotakStatus,
          { backgroundColor: warna.permukaanLembut, borderColor: warna.garisHalus },
        ])}
        role="note"
      >
        <Teks varian="badanKecil">{STATUS_KEBIJAKAN}</Teks>
      </View>
      <Teks varian="keterangan" warna="teksSekunder">
        {`${TEKS.versiAwalan} ${VERSI_KEBIJAKAN}`}
      </Teks>
      {ISI_KEBIJAKAN.map((b) => (
        <View key={b.judul} style={[s.bagian, bacaan && s.bagianBaca]}>
          <Teks varian={varianSubjudul}>{b.judul}</Teks>
          {(b.paragraf ?? []).map((p) => (
            <Teks key={p} varian={ukuranIsi}>
              {p}
            </Teks>
          ))}
          {(b.butir ?? []).map((p) => (
            <View key={p} style={s.butir}>
              <Teks varian={ukuranIsi} warna={bacaan ? 'aksen' : 'teks'}>{TEKS.butirSimbol}</Teks>
              <Teks varian={ukuranIsi} gaya={s.flex}>
                {p}
              </Teks>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/**
 * Halaman /kebijakan-privasi versi dua mode (LANJUT_039), aktif hanya bila saklar
 * `EXPO_PUBLIC_MODE_GELAP` atau `EXPO_PUBLIC_NAVIGASI_V2` menyala.
 */
export function KebijakanPrivasiV2() {
  const router = useRouter();
  const { status } = useSesi();
  const { warna } = useTemaV2();
  const { paddingH, lebarKonten } = useResponsifV2();
  const { top, bottom } = useSafeAreaInsets();
  const [skipFokus, setSkipFokus] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = judulHalamanWebV2('/kebijakan-privasi');
    }
  }, []);

  const kembali = () => {
    // Keluar dari rute publik memasang ulang Navigator (app) di tab awal.
    // Pintu baca untuk sesi yang sudah masuk berada di halaman akun.
    if (status === 'masuk') router.replace('/akun');
    else if (router.canGoBack()) router.back();
    else router.replace('/daftar');
  };
  const fokusUtama = () => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.getElementById('konten-utama')?.focus({ preventScroll: true });
    }
  };

  return (
    <View style={StyleSheet.flatten([s.halaman, { backgroundColor: warna.halaman }])}>
      {Platform.OS === 'web' ? (
        <A
          href="#konten-utama"
          onPress={(e: any) => {
            e?.preventDefault?.();
            fokusUtama();
          }}
          {...({
            onFocus: () => setSkipFokus(true),
            onBlur: () => setSkipFokus(false),
          } as any)}
          style={StyleSheet.flatten([
            skipFokus ? s.skipTampil : s.skipTersembunyi,
            {
              backgroundColor: warna.aksen,
              color: warna.teksPadaAksen,
              borderColor: warna.halaman,
            },
          ])}
        >
          {TEKS_NAVIGASI_V2.lewatiKeKonten}
        </A>
      ) : null}
      <Main
        id="konten-utama"
        tabIndex={-1}
        style={StyleSheet.flatten([s.halaman, { backgroundColor: warna.halaman, paddingTop: top, paddingBottom: bottom }])}
      >
        <ScrollView
          contentContainerStyle={StyleSheet.flatten([
            s.gulirHalaman,
            { maxWidth: lebarKonten('baca'), paddingHorizontal: paddingH },
          ])}
          keyboardShouldPersistTaps="handled"
        >
          <GayaHurufV1>
            <Kembali onPress={kembali} />
            <View style={s.bagian}>
              <Teks varian="h1">{TEKS.judulHalaman}</Teks>
              <Teks warna="teksSekunder">{TEKS.pengantarHalaman}</Teks>
            </View>
            <IsiKebijakanV2 varianSubjudul="h2" />
            <Tombol label={TEKS.kembali} penuh onPress={kembali} />
          </GayaHurufV1>
        </ScrollView>
      </Main>
    </View>
  );
}

function Kembali({ onPress }: { onPress: () => void }) {
  const { warna } = useTemaV2();
  return (
    <Sentuh peran="button" label={TEKS.kembali} onPress={onPress}
      gaya={({ ditekan, hover }) => [s.kembali, (ditekan || hover) && { backgroundColor: warna.permukaanLembut }]}>
      <Ikon nama="kembali" />
      <Teks varian="badanTebal" warna="aksen">{TEKS.kembali}</Teks>
    </Sentuh>
  );
}

function JudulPersetujuan() {
  const { warna } = useTemaV2();
  return (
    <View style={s.judul}>
      <View style={[s.ikon, { backgroundColor: warna.permukaanLembut }]}>
        <Ikon nama="akun" ukuran={ruang.r3} />
      </View>
      <Teks varian="h1" gaya={s.flex}>{TEKS.judulTerima}</Teks>
    </View>
  );
}

type DataPersetujuan = NonNullable<ReturnType<typeof usePersetujuan>['data']>;

/** Halaman dan dialog menyajikan versi, ringkasan, dan isi lengkap dari sumber yang sama. */
function BacaanPersetujuan({ data, prompt = false }: { data: DataPersetujuan; prompt?: boolean }) {
  const { warna } = useTemaV2();
  const [lengkap, setLengkap] = useState(false);
  const keadaan = keadaanKebijakan(data);
  const berlaku = data.versi_kebijakan_berlaku ?? 0;

  if (keadaan !== 'bisa_diterima') {
    const diterima = keadaan === 'diterima';
    const pesan = diterima ? TEKS.sudahDiterima(data.kebijakan_privasi?.versi ?? berlaku)
      : keadaan === 'versi_app_berbeda' ? TEKS.versiAppBerbeda(berlaku) : TEKS.belumTersedia;
    return (
      <View style={[s.status, { backgroundColor: warna.permukaan, borderColor: warna.garisHalus }]}
        accessibilityLiveRegion="polite" role="status">
        <Ikon nama={diterima ? 'centang' : 'info'} warna={diterima ? warna.sukses : warna.aksen} />
        <Teks gaya={s.flex}>{pesan}</Teks>
      </View>
    );
  }

  const pengantar = <Teks>{perluTerimaUlang(data) ? TEKS.pengantarUlang(berlaku) : TEKS.pengantarBaru}</Teks>;
  return (
    <View style={s.isi}>
      {!prompt && pengantar}
      <View style={[s.kotakStatus, s.bagian, { backgroundColor: warna.permukaanLembut, borderColor: warna.garisHalus }]} role="note">
        <Teks varian="badanTebal" warna="aksen">{`${TEKS.versiAwalan} ${VERSI_KEBIJAKAN}`}</Teks>
        {PENANDA_STATUS_SINGKAT_KEBIJAKAN ? (
          <Teks varian="badanKecil">{PENANDA_STATUS_SINGKAT_KEBIJAKAN}</Teks>
        ) : null}
      </View>
      {prompt && pengantar}
      {RINGKASAN_KEBIJAKAN.map((t) => (
        <View key={t} style={s.butir}>
          <Teks warna="aksen">{TEKS.butirSimbol}</Teks>
          <Teks gaya={s.flex}>{t}</Teks>
        </View>
      ))}
      <Tombol
        varian="sekunder"
        penuh
        label={lengkap ? TEKS.sembunyikanLengkap : TEKS.bacaLengkap}
        terbuka={lengkap}
        kontrole="kebijakan-lengkap-v2"
        onPress={() => setLengkap((v) => !v)}
      />
      {lengkap ? (
        <View nativeID="kebijakan-lengkap-v2">
          <IsiKebijakanV2 varianSubjudul="h2" />
        </View>
      ) : null}
    </View>
  );
}

function AksiPersetujuan({ data, terima, kembali, prompt = false }: {
  data: DataPersetujuan;
  terima: ReturnType<typeof useTerimaKebijakan>;
  kembali: () => void;
  prompt?: boolean;
}) {
  const { width, height, fontScale } = useWindowDimensions();
  const boleh = keadaanKebijakan(data) === 'bisa_diterima';
  const galat = terima.isError
    ? terima.error instanceof ApiError && terima.error.kode !== 'JARINGAN' ? terima.error.message : TEKS.galatSimpan
    : null;
  const sejajar = boleh && (width / fontScale >= 350 || height < 440);

  // Di halaman bergulir, galat baru bisa mendorong tombol yang masih fokus di balik tab.
  useEffect(() => {
    if (!galat || prompt || Platform.OS !== 'web') return;
    const frame = requestAnimationFrame(() => {
      document.getElementById('aksi-persetujuan')?.scrollIntoView({ block: 'center' });
    });
    return () => cancelAnimationFrame(frame);
  }, [galat, prompt]);

  return (
    <View style={s.bagian} nativeID={prompt ? undefined : 'aksi-persetujuan'}>
      {galat ? <PesanStatus jenis="galat" berlatar>{galat}</PesanStatus> : null}
      <View style={[s.bagian, sejajar && s.sejajar]}>
        {boleh ? (
          <View style={sejajar && s.flex}>
            <Tombol
              label={terima.isPending ? TEKS.menyimpan : TEKS.terima}
              penuh
              memuat={terima.isPending}
              onPress={() => terima.mutate()}
            />
          </View>
        ) : null}
        <View style={sejajar && s.flex}>
          <Tombol varian="sekunder" label={prompt ? TEKS.nantiSaja : TEKS.kembali} penuh nonaktif={terima.isPending} onPress={kembali} />
        </View>
      </View>
    </View>
  );
}

export function TerimaKebijakanV2() {
  const router = useRouter();
  const { pakaiSidebar } = useResponsifV2();
  const persetujuan = usePersetujuan();
  const terima = useTerimaKebijakan();
  const kembali = () => (router.canGoBack() ? router.back() : router.replace('/akun'));

  return (
    <GayaHurufV1>
      <View style={pakaiSidebar ? s.wadahDalamDesktop : s.wadahDalam}>
        {pakaiSidebar && (!persetujuan.data || keadaanKebijakan(persetujuan.data) !== 'diterima') ? (
          <Kembali onPress={kembali} />
        ) : null}
        <JudulPersetujuan />
        {persetujuan.isPending ? (
          <PlaceholderMemuat baris={3} label={TEKS.memuat} />
        ) : persetujuan.isError || !persetujuan.data ? (
          <KeadaanGalat judul={TEKS.galatJudul} pesan={TEKS.galatPesan} onCobaLagi={() => void persetujuan.refetch()} />
        ) : (
          <>
            <BacaanPersetujuan data={persetujuan.data} />
            <AksiPersetujuan data={persetujuan.data} terima={terima} kembali={kembali} />
          </>
        )}
      </View>
    </GayaHurufV1>
  );
}

export function PromptKebijakanV2() {
  const { warna } = useTemaV2();
  const { data } = usePersetujuan();
  const terima = useTerimaKebijakan();
  const { siap, ditunda, tunda } = useTundaKebijakan();

  if (!data || !siap) return null;
  const keadaan = keadaanKebijakan(data);
  const tampil = !ditunda && (keadaan === 'bisa_diterima' || keadaan === 'versi_app_berbeda');

  return (
    <DialogV2 terbuka={tampil} cegahGulirAwal onTutup={tunda} label={TEKS.judulTerima} amanTutup={!terima.isPending}
      tinggiOtomatis={keadaan === 'versi_app_berbeda'}>
      <GayaHurufV1>
        {/* Fokus pertama RN Web jatuh pada bacaan agar PageDown dan panah bisa langsung menggulir. */}
        <ScrollView style={s.promptGulir} contentContainerStyle={s.promptIsi}
          {...(Platform.OS === 'web' ? { tabIndex: 0 as const, 'aria-label': TEKS.judulTerima } : {})}
          keyboardShouldPersistTaps="handled">
          <JudulPersetujuan />
          <BacaanPersetujuan data={data} prompt />
        </ScrollView>
        <View style={[s.promptKaki, { borderTopColor: warna.garisHalus, backgroundColor: warna.halaman }]}>
          <AksiPersetujuan data={data} terima={terima} kembali={tunda} prompt />
        </View>
      </GayaHurufV1>
    </DialogV2>
  );
}

const s = StyleSheet.create({
  halaman: { flex: 1 },
  skipTersembunyi: {
    position: 'absolute',
    left: -9999,
    top: -9999,
    width: garis.tipis,
    height: garis.tipis,
    overflow: 'hidden',
  },
  skipTampil: {
    position: 'fixed' as any,
    top: ruang.r2,
    left: ruang.r2,
    zIndex: 9999,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.fokus,
    fontWeight: '600',
    textDecorationLine: 'none',
  },
  gulirHalaman: {
    padding: ruang.tepi,
    gap: ruang.r2,
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  wadahDalam: {
    padding: ruang.tepi,
    gap: ruang.r2,
  },
  wadahDalamDesktop: {
    paddingVertical: ruang.r3,
    gap: ruang.r2,
  },
  isi: { gap: ruang.r2 },
  artikel: { gap: ruang.r3 },
  bagianBaca: { gap: ruang.r1 + ruang.r1 / 2 },
  kembali: { alignSelf: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: ruang.r1, borderRadius: radius.pil, paddingRight: ruang.r2 },
  judul: { flexDirection: 'row', gap: ruang.r1 + ruang.r1 / 2, alignItems: 'center' },
  ikon: { width: ruang.r6, height: ruang.r6, borderRadius: radius.sedang, alignItems: 'center', justifyContent: 'center' },
  status: { padding: ruang.r2, flexDirection: 'row', alignItems: 'center', gap: ruang.r2, borderRadius: radius.sedang, borderWidth: garis.tipis },
  sejajar: { flexDirection: 'row', alignItems: 'center' },
  kotakStatus: { padding: ruang.r2, borderRadius: radius.sedang, borderWidth: garis.tipis },
  bagian: { gap: ruang.r1 },
  butir: { flexDirection: 'row', gap: ruang.r1 },
  flex: { flex: 1, minWidth: 0 },
  promptGulir: { flexShrink: 1 },
  promptIsi: { padding: ruang.tepi, gap: ruang.r2 },
  promptKaki: {
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r2,
    gap: ruang.r1,
    borderTopWidth: garis.tipis,
  },
});
