import React, { useEffect, useRef } from 'react';
import { Animated, BackHandler, Easing, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useRuangMasuk } from '../../../hooks/useRuangMasuk';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { LEBAR_KARTU_AUTH_V2 } from '../../../lib/responsifV2';
import { elevasi, garis, gerak, radius, ruang, tataLetak } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { useDalamDialogV2 } from './DialogV2';
import { LangitMasukV2, type PoseMasuk } from './LangitMasukV2';

/** Biarkan navigator menangani tombol kembali ketika sudah di tahap pertama. */
export function useKembaliMasuk(kembali?: () => void, sibuk = false) {
  useEffect(() => {
    if (Platform.OS !== 'android' || !kembali) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!sibuk) kembali();
      return true;
    });
    return () => sub.remove();
  }, [kembali, sibuk]);
}

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;

/** Kolom formulir dan aksi memakai bingkai yang sama di semua gerbang pilot. */
export function KerangkaV2({
  children,
  pose = 'menyapa',
  aksi,
  kunciLangkah,
  dalamDialog = false,
  padatAksi = false,
}: {
  children: React.ReactNode;
  pose?: PoseMasuk;
  aksi?: React.ReactNode;
  kunciLangkah?: string;
  dalamDialog?: boolean;
  padatAksi?: boolean;
}) {
  const { mode, warna } = useTemaV2();
  const { desktop, tinggi, top, bottom, left, right, fontScale, batasKeyboard, lanskapPendek } = useRuangMasuk();
  const dalamKonteksDialog = useDalamDialogV2();
  const kurangiGerak = useKurangiGerak();
  const muncul = useRef(new Animated.Value(1)).current;
  const gulir = useRef<ScrollView>(null);
  const langkahSebelumnya = useRef(kunciLangkah);

  useEffect(() => {
    if (langkahSebelumnya.current !== kunciLangkah) {
      gulir.current?.scrollTo({ y: 0, animated: false });
    }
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
  }, [kunciLangkah, kurangiGerak, muncul]);

  const diDalamDialog = dalamDialog || dalamKonteksDialog;
  const kartuDesktop = desktop && !diDalamDialog;

  const layarPendek = !kartuDesktop && tinggi > 0 && tinggi < 580;
  const footerDalamGulir = layarPendek || kartuDesktop || diDalamDialog || padatAksi || fontScale > 1.15;
  const tinggiLangit = top + (tinggi < 680 ? ruang.r8 + ruang.r3 : Math.min(tinggi * 0.19, ruang.r8 * 2 + ruang.r5));
  const insetAtas = diDalamDialog ? 0 : top;
  const insetBawah = diDalamDialog ? 0 : bottom;
  const tombol = aksi ? <View style={s.aksi}>{aksi}</View> : null;

  return (
    <GayaHurufV1>
      <KeyboardAvoidingView
        style={[s.akar, !diDalamDialog && batasKeyboard, { backgroundColor: kartuDesktop ? warna.permukaan : warna.halaman, paddingLeft: left, paddingRight: right }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView ref={gulir} style={s.akar}
          contentContainerStyle={[s.gulir, kartuDesktop && s.gulirDesktop,
            kartuDesktop && { paddingTop: top + ruang.r4, paddingBottom: bottom + ruang.r4 }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={[kartuDesktop ? s.desktop : s.mobile, kartuDesktop && {
            backgroundColor: warna.halaman, borderColor: warna.garisHalus,
          }, kartuDesktop && (mode === 'terang' ? elevasi.angkat : elevasi.datar)]}>
            {!diDalamDialog && !layarPendek ? (
              <LangitMasukV2 pose={pose} samping={kartuDesktop} tinggi={tinggiLangit} atas={kartuDesktop ? 0 : top} />
            ) : null}
            <View style={[s.lembar, { backgroundColor: warna.halaman },
              kartuDesktop ? s.formDesktop : !diDalamDialog && !layarPendek && s.berlangit,
              !kartuDesktop && { paddingTop: layarPendek ? insetAtas + ruang.r1 : ruang.r2,
                paddingBottom: ruang.r2 + (footerDalamGulir ? insetBawah : 0) }]}>
              <View style={[s.kolom, tinggi < 680 && s.rapat, layarPendek && s.pendek,
                lanskapPendek && s.lanskap, (kartuDesktop || diDalamDialog) && s.lebar]}>
                <Animated.View style={[s.isi, tinggi < 680 && s.rapat, layarPendek && s.pendek, { opacity: muncul }]}>{children}</Animated.View>
                {footerDalamGulir ? tombol : null}
              </View>
            </View>
          </View>
        </ScrollView>
        {!footerDalamGulir && tombol ? (
          <View style={[s.kaki, { borderTopColor: warna.garisHalus, paddingBottom: insetBawah + ruang.r2 }]}>
            <View style={s.kolom}>{tombol}</View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </GayaHurufV1>
  );
}

const s = StyleSheet.create({
  akar: { flex: 1 },
  gulir: { flexGrow: 1 },
  gulirDesktop: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: ruang.r3 },
  desktop: { flexDirection: 'row', width: '100%', maxWidth: LEBAR_KARTU_AUTH_V2 * 2,
    borderRadius: radius.hero, borderWidth: garis.tipis, overflow: 'hidden' },
  mobile: { width: '100%', flexGrow: 1 },
  lembar: { flexGrow: 1, paddingHorizontal: ruang.r3 },
  berlangit: { marginTop: -ruang.r3, borderTopLeftRadius: radius.hero, borderTopRightRadius: radius.hero },
  formDesktop: { flexGrow: 0, width: '56%', maxWidth: LEBAR_KARTU_AUTH_V2 + ruang.r4,
    justifyContent: 'center', padding: ruang.r4, paddingHorizontal: ruang.r4 },
  kolom: { width: '100%', maxWidth: tataLetak.lebarMaks, alignSelf: 'center', gap: ruang.r3 },
  lebar: { maxWidth: LEBAR_KARTU_AUTH_V2 },
  isi: { gap: ruang.r2 },
  rapat: { gap: ruang.r1 + ruang.r1 / 2 },
  pendek: { gap: ruang.r1 },
  lanskap: { maxWidth: ruang.r8 * 10 },
  kaki: { borderTopWidth: garis.tipis, paddingTop: ruang.r2, paddingHorizontal: ruang.r3 },
  aksi: { gap: ruang.r1 },
});
