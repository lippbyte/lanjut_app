import React, { useEffect, useRef, useState } from 'react';
import Constants from 'expo-constants';
import { Image, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { TEKS_PENGANTAR } from '../../../lib/alurMasukV2';
import { kelolaDataAkunAktif } from '../../../lib/fiturApp';
import type { TujuanOnboarding } from '../../../lib/onboarding';
import { LEBAR_PENGANTAR_DESKTOP_V2 } from '../../../lib/responsifV2';
import { elevasi, garis, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { IndikatorLangkah, Teks, Tombol } from '../../v2';

// Kalimat unduh/hapus data hanya ditulis bila fiturnya menyala di build yang sama (LANJUT_030 §4.B).
const KELOLA_DATA = kelolaDataAkunAktif(Constants.expoConfig?.extra);

/** Isi tiap kartu pengantar (dipakai juga tes batas kata). */
export function isiKartuPengantar(kelolaData: boolean) {
  return TEKS_PENGANTAR.kartu.map((k, i) =>
    i === TEKS_PENGANTAR.kartu.length - 1 && kelolaData ? { ...k, isi: `${k.isi} ${TEKS_PENGANTAR.kelolaData}` } : k
  );
}

/**
 * Pengantar alur masuk v2 (LANJUT_030, dua mode LANJUT_031b): tiga kartu geser sebelum masuk.
 * Maskot kelinci dipakai apa adanya (design.md §5: onboarding). Tujuan sama dengan onboarding v1:
 * 'daftar' (Mulai), 'masuk' (Saya sudah punya akun), 'semula' (Lewati).
 */
export function PengantarV2({ onPilih }: { onPilih: (tujuan: TujuanOnboarding) => void }) {
  const { mode, warna } = useTemaV2();
  const { pakaiSidebar } = useResponsifV2();
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const lebar = pakaiSidebar
    ? Math.min(Math.max(width - ruang.r4 * 2, tataLetak.lebarMaks), LEBAR_PENGANTAR_DESKTOP_V2)
    : Math.min(width, tataLetak.lebarMaks);
  const kurangiGerak = useKurangiGerak();
  const [indeks, setIndeks] = useState(0);
  const geser = useRef<ScrollView>(null);
  const mulaiRef = useRef<View>(null);
  const pindahKeAkhirRef = useRef(false);
  const kartu = isiKartuPengantar(KELOLA_DATA);

  const keKartu = (i: number) => {
    const target = Math.max(0, Math.min(kartu.length - 1, i));
    if (target === kartu.length - 1 && indeks < kartu.length - 1) {
      pindahKeAkhirRef.current = true;
    }
    setIndeks(target);
    geser.current?.scrollTo({ x: target * lebar, animated: !kurangiGerak });
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || !pindahKeAkhirRef.current || indeks !== kartu.length - 1) return;
    pindahKeAkhirRef.current = false;
    const wadah = mulaiRef.current as unknown as HTMLElement | null;
    const tombol = wadah?.querySelector?.('[role="button"], button') as HTMLElement | null;
    if (tombol && typeof tombol.focus === 'function') {
      requestAnimationFrame(() => tombol.focus());
    }
  }, [indeks, kartu.length]);

  const keKartuRef = useRef(keKartu);
  keKartuRef.current = keKartu;
  const indeksRef = useRef(indeks);
  indeksRef.current = indeks;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      if (typeof document !== 'undefined' && document.querySelector('[role="dialog"]')) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        keKartuRef.current(indeksRef.current + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        keKartuRef.current(indeksRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <View style={StyleSheet.flatten([s.akar, { backgroundColor: warna.halaman }])}>
      <ScrollView
        style={s.gulir}
        contentContainerStyle={StyleSheet.flatten([
          s.gulirIsi,
          pakaiSidebar && s.akarDesktop,
          { paddingTop: top + ruang.r1, paddingBottom: bottom + ruang.r2 },
        ])}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={StyleSheet.flatten([
            pakaiSidebar ? s.bingkaiDesktop : s.bingkaiMobile,
            pakaiSidebar && (mode === 'terang' ? elevasi.angkat : elevasi.datar),
            pakaiSidebar && { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
            { width: lebar },
          ])}
        >
          <View style={StyleSheet.flatten([s.atas, { width: lebar }])}>
            <Tombol varian="teks" label={TEKS_PENGANTAR.lewati} onPress={() => onPilih('semula')} />
          </View>
          <ScrollView
            ref={geser}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={StyleSheet.flatten([s.geser, { width: lebar }])}
            onMomentumScrollEnd={(e) => setIndeks(Math.max(0, Math.min(kartu.length - 1, Math.round(e.nativeEvent.contentOffset.x / lebar))))}
            scrollEventThrottle={16}
          >
            {kartu.map((k, i) => {
              const aktif = i === indeks;
              return (
                <View
                  key={k.judul}
                  style={StyleSheet.flatten([s.kartu, { width: lebar }])}
                  accessible={aktif}
                  accessibilityLabel={aktif ? `${k.judul}. ${k.isi}` : undefined}
                  accessibilityElementsHidden={!aktif}
                  importantForAccessibility={aktif ? 'yes' : 'no-hide-descendants'}
                  {...(Platform.OS === 'web' && !aktif ? ({ 'aria-hidden': true, inert: true } as any) : null)}
                >
                  <View
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    {...(Platform.OS === 'web' ? ({ 'aria-hidden': true } as any) : null)}
                    style={StyleSheet.flatten([s.maskotWadah, { backgroundColor: warna.latarMaskot }])}
                  >
                    <Image source={require('../../../assets/mascot-blue.png')} style={s.maskot} resizeMode="contain" accessible={false} />
                  </View>
                  <Teks varian={aktif ? 'h1' : 'judulKecil'}>{k.judul}</Teks>
                  <Teks varian="badan" warna="teksSekunder">
                    {k.isi}
                  </Teks>
                </View>
              );
            })}
          </ScrollView>
          <View style={StyleSheet.flatten([s.bawah, { width: lebar }])}>
            <IndikatorLangkah ke={indeks + 1} total={kartu.length} teks={TEKS_PENGANTAR.kartuKe(indeks + 1, kartu.length)} />
            {indeks > 0 ? (
              <Tombol varian="sekunder" label={TEKS_PENGANTAR.sebelumnya} penuh onPress={() => keKartu(indeks - 1)} />
            ) : null}
            {indeks < kartu.length - 1 ? (
              <Tombol varian="sekunder" label={TEKS_PENGANTAR.berikutnya} penuh onPress={() => keKartu(indeks + 1)} />
            ) : null}
            <View ref={mulaiRef}>
              <Tombol label={TEKS_PENGANTAR.mulai} penuh onPress={() => onPilih('daftar')} />
            </View>
            <Tombol varian="teks" label={TEKS_PENGANTAR.sudahPunyaAkun} penuh onPress={() => onPilih('masuk')} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  akar: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  gulir: { flex: 1 },
  gulirIsi: { flexGrow: 1, alignItems: 'center' },
  akarDesktop: { justifyContent: 'center', paddingHorizontal: ruang.r3 },
  bingkaiMobile: { flexGrow: 1, justifyContent: 'space-between' },
  bingkaiDesktop: {
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    paddingVertical: ruang.r3,
  },
  atas: { alignItems: 'flex-end', paddingHorizontal: ruang.r1 },
  geser: { flexGrow: 1, overflow: 'hidden' },
  kartu: { paddingHorizontal: ruang.tepi, paddingTop: ruang.r3, gap: ruang.r2 },
  maskotWadah: {
    width: ukuran.lingkaranIkon * 2,
    height: ukuran.lingkaranIkon * 2,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maskot: { width: ukuran.lingkaranIkon * 1.5, height: ukuran.lingkaranIkon * 1.5 },
  bawah: { gap: ruang.r1, paddingHorizontal: ruang.tepi, paddingTop: ruang.r2 },
});
