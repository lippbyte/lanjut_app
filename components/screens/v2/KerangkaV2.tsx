import React, { useEffect, useRef } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { LEBAR_KARTU_AUTH_V2 } from '../../../lib/responsifV2';
import { elevasi, garis, gerak, radius, ruang, tataLetak } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { useDalamDialogV2 } from './DialogV2';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;

/**
 * Kerangka layar alur masuk v2 (LANJUT_030, dua mode LANJUT_031b, responsif LANJUT_045):
 * - Mobile (< 768 px): kolom maksimal 420 pt dengan area aksi tetap di bawah.
 * - Tablet & Desktop (>= 768 px): kartu formulir terpusat (maks 520 px) yang tenang dengan
 *   aksi menempel rapi di dasar kartu; bila berada di dalam dialog (`dalamDialog`), tampil datar.
 * `kunciLangkah` berubah → isi memudar masuk singkat; gerak ini mati saat "Kurangi gerakan".
 */
export function KerangkaV2({
  children,
  aksi,
  kunciLangkah,
  dalamDialog = false,
  padatAksi = false,
}: {
  children: React.ReactNode;
  aksi?: React.ReactNode;
  kunciLangkah?: string;
  dalamDialog?: boolean;
  padatAksi?: boolean;
}) {
  const { mode, warna } = useTemaV2();
  const { pakaiSidebar, tinggi } = useResponsifV2();
  const dalamKonteksDialog = useDalamDialogV2();
  const { top, bottom } = useSafeAreaInsets();
  const kurangiGerak = useKurangiGerak();
  const muncul = useRef(new Animated.Value(1)).current;
  const gulir = useRef<ScrollView>(null);
  const langkahSebelumnya = useRef(kunciLangkah);

  useEffect(() => {
    gulir.current?.scrollTo({ y: 0, animated: false });
    if (!gerakBoleh(kurangiGerak)) {
      muncul.setValue(1);
      langkahSebelumnya.current = kunciLangkah;
      return;
    }
    if (langkahSebelumnya.current === kunciLangkah) return;
    langkahSebelumnya.current = kunciLangkah;
    muncul.setValue(0);
    const a = Animated.timing(muncul, { toValue: 1, duration: gerak.durasi.standar, easing: Easing.bezier(x1, y1, x2, y2), useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
    // Hanya saat langkah berganti.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunciLangkah]);

  const diDalamDialog = dalamDialog || dalamKonteksDialog;
  const kartuDesktop = pakaiSidebar && !diDalamDialog;

  if (kartuDesktop) {
    return (
      <KeyboardAvoidingView
        style={StyleSheet.flatten([s.akar, { backgroundColor: warna.halaman }])}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={gulir}
          style={StyleSheet.flatten([s.akar, { backgroundColor: warna.halaman }])}
          contentContainerStyle={StyleSheet.flatten([
            s.gulirDesktop,
            { paddingTop: top + ruang.r4, paddingBottom: bottom + ruang.r4 },
          ])}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={StyleSheet.flatten([
              s.kartuDesktop,
              mode === 'terang' ? elevasi.angkat : elevasi.datar,
              {
                backgroundColor: warna.permukaan,
                borderColor: warna.garisHalus,
              },
            ])}
          >
            <Animated.View style={StyleSheet.flatten([s.isiKartuDesktop, { opacity: muncul }])}>
              {children}
            </Animated.View>
            {aksi ? (
              <View style={StyleSheet.flatten([s.aksiKartuDesktop, { borderTopColor: warna.garisHalus }])}>
                {aksi}
              </View>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  const layarPendek = !kartuDesktop && tinggi > 0 && tinggi < 580;
  const footerDalamGulir = layarPendek || (!kartuDesktop && padatAksi && tinggi > 0 && tinggi < 680);

  return (
    <KeyboardAvoidingView style={StyleSheet.flatten([s.akar, { backgroundColor: warna.halaman }])} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        ref={gulir}
        style={StyleSheet.flatten([s.akar, { backgroundColor: warna.halaman }])}
        contentContainerStyle={StyleSheet.flatten([
          s.gulir,
          { paddingTop: top + ruang.r2, paddingBottom: footerDalamGulir ? bottom + ruang.r3 : ruang.r3 },
        ])}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          style={StyleSheet.flatten([
            s.kolom,
            diDalamDialog && s.kolomDialog,
            { opacity: muncul },
          ])}
        >
          {children}
          {aksi && footerDalamGulir ? (
            <View style={StyleSheet.flatten([s.aksiDalamGulir, { borderTopColor: warna.garisHalus }])}>
              {aksi}
            </View>
          ) : null}
        </Animated.View>
      </ScrollView>
      {aksi && !footerDalamGulir ? (
        <View
          style={StyleSheet.flatten([
            s.aksi,
            { borderTopColor: warna.garisHalus, backgroundColor: warna.halaman, paddingBottom: bottom + ruang.r2 },
          ])}
        >
          <View style={StyleSheet.flatten([s.kolomAksi, diDalamDialog && s.kolomDialog])}>{aksi}</View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  akar: { flex: 1 },
  gulir: { flexGrow: 1, paddingBottom: ruang.r3 },
  gulirDesktop: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: ruang.r3,
  },
  kartuDesktop: {
    width: '100%',
    maxWidth: LEBAR_KARTU_AUTH_V2,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    padding: ruang.r4,
    gap: ruang.r3,
  },
  isiKartuDesktop: {
    gap: ruang.r3,
  },
  aksiKartuDesktop: {
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r3,
    gap: ruang.r1,
  },
  kolom: { width: '100%', maxWidth: tataLetak.lebarMaks, alignSelf: 'center', gap: ruang.r3, paddingHorizontal: ruang.tepi },
  kolomDialog: { maxWidth: LEBAR_KARTU_AUTH_V2 },
  aksi: { borderTopWidth: garis.tipis, paddingTop: ruang.r2 },
  aksiDalamGulir: { borderTopWidth: garis.tipis, paddingTop: ruang.r3, gap: ruang.r1 },
  kolomAksi: { width: '100%', maxWidth: tataLetak.lebarMaks, alignSelf: 'center', gap: ruang.r1, paddingHorizontal: ruang.tepi },
});
