import React, { useEffect, useRef } from 'react';
import { Nav } from '@expo/html-elements';
import { Animated, Easing, Image, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import {
  konfigurasiAnimasiSidebarV2,
  TEKS_SIDEBAR_V2,
  type IdSidebarV2,
  type ItemSidebarV2,
} from '../../../lib/responsifV2';
import { garis, keluargaHuruf, radius, ruang, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Sentuh, Teks } from '../../v2';
import { wordmarkUntukMode } from '../../v2/aset';

/**
 * Navigasi sidebar untuk desktop (>= 1024 px, penuh 256 px) dan tablet (768–1023 px, compact rail 88 px).
 * - Seluruh item bersumber dari `daftarSidebarV2(SAKLAR)` (0 tautan ke fitur nonaktif / Alat belajar v1).
 * - Penanda halaman aktif berlapis: bilah aksen kiri, ikon Phosphor terisi (`fill`), label tebal,
 *   permukaan lembut, dan `aria-current="page"` (tidak pernah hanya warna).
 * - Mendukung mode terang & gelap penuh, hover state, focus-visible 2 pt, dan navigasi keyboard (via Sentuh).
 */
export function SidebarV2({
  items,
  aktif,
  ringkas,
  kurangiGerak,
  onToggleRingkas,
  onPilih,
}: {
  items: readonly ItemSidebarV2[];
  aktif: IdSidebarV2 | null;
  ringkas: boolean;
  kurangiGerak?: boolean;
  onToggleRingkas: () => void;
  onPilih: (href: string) => void;
}) {
  const { mode, warna } = useTemaV2();
  const { top, bottom, left } = useSafeAreaInsets();
  const kurangiGerakHook = useKurangiGerak();
  const tanpaGerak = kurangiGerak ?? kurangiGerakHook;
  const animasi = konfigurasiAnimasiSidebarV2(ringkas, tanpaGerak, left);
  const lebarAnim = useRef(new Animated.Value(animasi.lebarTarget)).current;
  const ringkasSebelumnyaRef = useRef(ringkas);

  useEffect(() => {
    const berubah = ringkasSebelumnyaRef.current !== ringkas;
    ringkasSebelumnyaRef.current = ringkas;
    if (!berubah || !animasi.beranimasi) {
      lebarAnim.setValue(animasi.lebarTarget);
      return;
    }
    const [x1, y1, x2, y2] = animasi.kurva;
    const transisi = Animated.timing(lebarAnim, {
      toValue: animasi.lebarTarget,
      duration: animasi.durasiMs,
      easing: Easing.bezier(x1, y1, x2, y2),
      useNativeDriver: false,
    });
    transisi.start();
    return () => transisi.stop();
  }, [ringkas, animasi.lebarTarget, animasi.durasiMs, animasi.beranimasi, animasi.kurva, lebarAnim]);

  const utama = items.filter((item) => item.kelompok === 'utama');
  const pendukung = items.filter((item) => item.kelompok === 'pendukung');

  const renderItem = (item: ItemSidebarV2) => {
    const sedang = item.id === aktif;
    const warnaIkon = sedang ? warna.aksen : warna.teksSekunder;

    return (
      <Sentuh
        key={item.id}
        peran="link"
        label={item.label}
        saatIni={sedang}
        onPress={() => onPilih(item.href)}
        gaya={({ ditekan, hover }) => [
          ringkas ? s.itemRingkas : s.itemPenuh,
          sedang
            ? { backgroundColor: warna.permukaanLembut, borderColor: warna.garisHalus }
            : ditekan || hover
              ? { backgroundColor: warna.permukaanLembut, borderColor: warna.transparan }
              : { backgroundColor: warna.transparan, borderColor: warna.transparan },
        ]}
      >
        {sedang ? (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            {...(Platform.OS === 'web' ? ({ 'aria-hidden': true } as any) : null)}
            style={StyleSheet.flatten([
              ringkas ? s.penandaAktifRingkas : s.penandaAktifPenuh,
              { backgroundColor: warna.aksen },
            ])}
          />
        ) : null}
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          {...(Platform.OS === 'web' ? ({ 'aria-hidden': true } as any) : null)}
          style={s.wadahIkon}
        >
          <Ikon nama={item.ikon} ukuran={ukuran.ikon} warna={warnaIkon} bobot={sedang ? 'fill' : 'regular'} />
        </View>
        {ringkas ? (
          <Teks
            varian="keterangan"
            warna={sedang ? 'aksen' : 'teksSekunder'}
            rata="center"
            gaya={sedang ? [s.labelRingkas, s.labelAktif] : s.labelRingkas}
          >
            {item.labelSingkat}
          </Teks>
        ) : (
          <Teks
            varian="badanKecil"
            warna={sedang ? 'aksen' : 'teks'}
            gaya={sedang ? [s.labelPenuh, s.labelAktif] : s.labelPenuh}
          >
            {item.label}
          </Teks>
        )}
      </Sentuh>
    );
  };

  return (
    <GayaHurufV1>
      <Animated.View style={StyleSheet.flatten([s.wadahAnimasi, { width: lebarAnim }])}>
        <Nav
          accessibilityLabel={TEKS_SIDEBAR_V2.navigasiUtama}
          style={StyleSheet.flatten([
            s.sidebar,
            {
              paddingTop: top,
              paddingBottom: bottom,
              paddingLeft: left,
              backgroundColor: warna.permukaan,
              borderRightColor: warna.garisHalus,
            },
          ])}
        >
          <View
            style={StyleSheet.flatten([
              ringkas ? s.kepalaRingkas : s.kepalaPenuh,
              { borderBottomColor: warna.garisHalus },
            ])}
          >
            {ringkas ? (
              <View style={StyleSheet.flatten([s.maskotRingkasWadah, { backgroundColor: warna.latarMaskot }])}>
                <Image
                  source={require('../../../assets/mascot-blue.png')}
                  style={s.maskotRingkas}
                  resizeMode="contain"
                  accessibilityLabel="LANJUT"
                />
              </View>
            ) : (
              /* UX Refinement 02: wordmark transparan tanpa kapsul (varian terang turunan aset resmi, lihat WORDMARK di aset.ts). */
              <Image
                source={wordmarkUntukMode(mode)}
                style={s.wordmark}
                resizeMode="contain"
                accessibilityLabel="LANJUT"
              />
            )}
            <Sentuh
              peran="button"
              label={ringkas ? TEKS_SIDEBAR_V2.perluas : TEKS_SIDEBAR_V2.ciutkan}
              terbuka={!ringkas}
              kontrole="daftar-sidebar-v2"
              onPress={onToggleRingkas}
              gaya={({ ditekan, hover }) => [
                s.tombolToggle,
                (ditekan || hover) && { backgroundColor: warna.permukaanLembut },
              ]}
            >
              <Ikon nama="sidebar" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
            </Sentuh>
          </View>

          <ScrollView
            nativeID="daftar-sidebar-v2"
            style={s.daftarGulir}
            contentContainerStyle={ringkas ? s.daftarIsiRingkas : s.daftarIsiPenuh}
            showsVerticalScrollIndicator={false}
          >
            <View style={s.kelompok}>{utama.map(renderItem)}</View>

            {pendukung.length > 0 ? (
              <>
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  {...(Platform.OS === 'web' ? ({ 'aria-hidden': true } as any) : null)}
                  style={StyleSheet.flatten([s.pemisah, { backgroundColor: warna.garisHalus }])}
                />
                <View style={s.kelompok}>{pendukung.map(renderItem)}</View>
              </>
            ) : null}
          </ScrollView>
        </Nav>
      </Animated.View>
    </GayaHurufV1>
  );
}

const s = StyleSheet.create({
  wadahAnimasi: {
    height: '100%',
    flexShrink: 0,
    overflow: 'hidden',
  },
  sidebar: {
    width: '100%',
    height: '100%',
    borderRightWidth: garis.tipis,
  },
  kepalaPenuh: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ruang.r1,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r2,
    borderBottomWidth: garis.tipis,
  },
  kepalaRingkas: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: ruang.r1,
    paddingHorizontal: ruang.r1,
    paddingVertical: ruang.r2,
    borderBottomWidth: garis.tipis,
  },
  wordmark: {
    height: ukuran.ikonBesar + ruang.r1,
    width: ukuran.lingkaranIkon + ukuran.ikonBesar + ruang.r2,
  },
  maskotRingkasWadah: {
    width: ukuran.sentuhMin,
    height: ukuran.sentuhMin,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maskotRingkas: {
    width: ukuran.ikonBesar,
    height: ukuran.ikonBesar,
  },
  tombolToggle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.kecil,
  },
  daftarGulir: {
    flex: 1,
  },
  daftarIsiPenuh: {
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r2,
    gap: ruang.r2,
  },
  daftarIsiRingkas: {
    paddingHorizontal: garis.fokus * 2,
    paddingVertical: ruang.r2,
    gap: ruang.r2,
  },
  kelompok: {
    gap: ruang.r1,
  },
  pemisah: {
    height: garis.tipis,
    marginVertical: ruang.r1,
  },
  itemPenuh: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  itemRingkas: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ruang.r1 / 2,
    paddingVertical: ruang.r1,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  penandaAktifPenuh: {
    position: 'absolute',
    left: 0,
    top: ruang.r1,
    bottom: ruang.r1,
    width: garis.fokus + garis.tipis,
    borderRadius: radius.pil,
  },
  penandaAktifRingkas: {
    position: 'absolute',
    left: 0,
    top: ruang.r1,
    height: ukuran.ikon,
    width: garis.fokus + garis.tipis,
    borderRadius: radius.pil,
  },
  wadahIkon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelPenuh: {
    flex: 1,
    minWidth: 0,
  },
  labelRingkas: {
    // Sisakan lebar untuk “Langkah” pada 130%. Penanda aktif hanya di samping ikon.
    alignSelf: 'stretch',
    marginHorizontal: -garis.fokus,
  },
  labelAktif: {
    fontFamily: keluargaHuruf.badanTebal,
  },
});
