import React from 'react';
import { Main } from '@expo/html-elements';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Teks, Tombol } from '../components/v2';
import { useResponsifV2 } from '../hooks/useResponsifV2';
import { ruteAwalApp } from '../lib/navigasiV2';
import { TEKS_TIDAK_DITEMUKAN_V2 as T } from '../lib/responsifV2';
import { useSesi } from '../providers/AuthProvider';
import { elevasi, garis, radius, ruang, ukuran } from '../theme/v2';
import { useTemaV2 } from '../theme/v2/konteks';

/**
 * Halaman 404 terpadu LANJUT (LANJUT_046, Android/iOS/Web).
 * Menangani rute tidak dikenal maupun fitur yang dikeluarkan Metro saat saklar mati.
 * Mengikuti tema terang/gelap, menggunakan token v2 tanpa error teknis internal.
 */
export default function HalamanTidakDitemukan() {
  const router = useRouter();
  const { status } = useSesi();
  const { mode, warna } = useTemaV2();
  const { paddingH, lebarKonten } = useResponsifV2();
  const { top, bottom } = useSafeAreaInsets();

  const sudahMasuk = status === 'masuk';
  const tujuanUtama = sudahMasuk ? ruteAwalApp(Constants.expoConfig?.extra) : '/masuk';
  const labelUtama = sudahMasuk ? T.keBeranda : T.keMasuk;
  const bayangan = mode === 'terang' ? elevasi.angkat : elevasi.datar;

  return (
    <Main style={StyleSheet.flatten([s.main, { backgroundColor: warna.halaman }])}>
      <ScrollView
        style={s.main}
        contentContainerStyle={StyleSheet.flatten([
          s.akar,
          {
            backgroundColor: warna.halaman,
            paddingTop: top + ruang.r4,
            paddingBottom: bottom + ruang.r4,
            paddingHorizontal: paddingH,
          },
        ])}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={StyleSheet.flatten([
            s.kartu,
            bayangan,
            {
              maxWidth: lebarKonten('baca'),
              backgroundColor: warna.permukaan,
              borderColor: warna.garisHalus,
            },
          ])}
        >
          <View
            style={StyleSheet.flatten([s.lingkaranMaskot, { backgroundColor: warna.latarMaskot }])}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Image
              source={require('../assets/mascot-blue.png')}
              style={s.maskot}
              resizeMode="contain"
              accessible={false}
            />
          </View>
          <Teks varian="h1" rata="center">
            {T.judul}
          </Teks>
          <Teks varian="badan" warna="teksSekunder" rata="center">
            {T.ringkasan}
          </Teks>
          <View style={s.aksi}>
            <Tombol label={labelUtama} penuh onPress={() => router.replace(tujuanUtama as any)} />
            {router.canGoBack() ? (
              <Tombol varian="sekunder" label={T.kembali} penuh onPress={() => router.back()} />
            ) : null}
          </View>
        </View>
      </ScrollView>
    </Main>
  );
}

const s = StyleSheet.create({
  main: {
    flex: 1,
  },
  akar: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kartu: {
    width: '100%',
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    padding: ruang.r4,
    alignItems: 'center',
    gap: ruang.r2,
  },
  lingkaranMaskot: {
    width: ukuran.lingkaranIkon * 2,
    height: ukuran.lingkaranIkon * 2,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ruang.r1,
  },
  maskot: {
    width: ukuran.lingkaranIkon + ruang.r3,
    height: ukuran.lingkaranIkon + ruang.r3,
  },
  aksi: {
    width: '100%',
    marginTop: ruang.r1,
    gap: ruang.r1,
  },
});
