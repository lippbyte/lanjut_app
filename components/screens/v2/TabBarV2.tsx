import React, { useEffect, useRef } from 'react';
import { Nav } from '@expo/html-elements';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { TEKS_NAVIGASI_V2, type IdTabV2, type NamaIkonTabV2, type TabV2Aktif } from '../../../lib/navigasiV2';
import { garis, gerak, keluargaHuruf, radius, ruang, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Sentuh, Teks } from '../../v2';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const IKON_TAB = ukuran.ikon + ruang.r1 / 2; // 24 pt, sama dengan ikon tab v1
const SKALA_TEKAN = 0.97;

/**
 * Pil lembut di belakang ikon tab aktif (blue100 di v1). Berpindah dengan memudar dan melebar sebentar;
 * langsung pindah bila "Kurangi gerakan" menyala. Status aktif tetap terbaca dari ikon terisi dan label tebal.
 */
function PilIkon({ aktif, children }: { aktif: boolean; children: React.ReactNode }) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const nilai = useRef(new Animated.Value(aktif ? 1 : 0)).current;
  useEffect(() => {
    if (!gerakBoleh(kurangiGerak)) {
      nilai.setValue(aktif ? 1 : 0);
      return;
    }
    const anim = Animated.timing(nilai, {
      toValue: aktif ? 1 : 0,
      duration: gerak.durasi.standar,
      easing: Easing.bezier(x1, y1, x2, y2),
      useNativeDriver: NATIVE,
    });
    anim.start();
    return () => anim.stop();
  }, [aktif, kurangiGerak, nilai]);
  return (
    <View style={s.pilIkon}>
      <Animated.View
        pointerEvents="none"
        style={[
          s.pilLatar,
          {
            backgroundColor: warna.permukaanLembut,
            opacity: nilai,
            transform: [{ scaleX: nilai.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
          },
        ]}
      />
      {children}
    </View>
  );
}

/**
 * Ikon tab v2 dengan Phosphor Icons (LANJUT_031b): bobot `regular` saat tidak aktif,
 * bobot `fill` saat terpilih (status terpilih tidak pernah hanya lewat warna).
 */
function IkonTab({ nama, terisi, warnaIkon }: { nama: NamaIkonTabV2; terisi: boolean; warnaIkon: string }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...(Platform.OS === 'web' ? ({ 'aria-hidden': true } as any) : null)}
    >
      <Ikon nama={nama} ukuran={IKON_TAB} warna={warnaIkon} bobot={terisi ? 'fill' : 'regular'} />
    </View>
  );
}

/**
 * Bilah tab bawah v2 (LANJUT_031, diperbarui LANJUT_049, identitas v1 15 Des 2026).
 * Membaca daftar tab sepenuhnya dari `tabs` (`daftarTabV2` di `lib/navigasiV2.ts`).
 * Setiap item memakai landmark `<nav>` dan peran semantik `link` + `aria-current="page"` (tanpa `tablist`),
 * target sentuh minimal 44 pt (lewat `Sentuh`), ikon terisi + label tebal + pil lembut saat aktif.
 * Bergaya v1: bilah putih bergaris tipis, huruf Poppins, label dua baris bila panjang, umpan tekan.
 */
export function TabBarV2({
  tabs,
  aktif,
  onPilih,
}: {
  tabs: readonly TabV2Aktif[];
  aktif: IdTabV2 | null;
  onPilih: (href: string) => void;
}) {
  const { warna } = useTemaV2();
  const { bottom } = useSafeAreaInsets();
  const kurangiGerak = useKurangiGerak();
  return (
    <GayaHurufV1>
      <Nav
        accessibilityLabel={TEKS_NAVIGASI_V2.navigasiBawah}
        style={StyleSheet.flatten([
          s.wadah,
          { backgroundColor: warna.halaman, borderTopColor: warna.garisHalus, paddingBottom: bottom + ruang.r1 },
        ])}
      >
        <View style={s.baris}>
          {tabs.map((t) => {
            const sedang = t.id === aktif;
            const warnaIkon = sedang ? warna.aksen : warna.teksSekunder;
            return (
              <Sentuh
                key={t.id}
                peran="link"
                label={t.label}
                saatIni={sedang}
                onPress={() => onPilih(t.href)}
                gaya={({ ditekan }) => [
                  s.tab,
                  ditekan && { opacity: 0.9, transform: gerakBoleh(kurangiGerak) ? [{ scale: SKALA_TEKAN }] : [] },
                ]}
              >
                <PilIkon aktif={sedang}>
                  <IkonTab nama={t.ikon} terisi={sedang} warnaIkon={warnaIkon} />
                </PilIkon>
                <Teks
                  varian="keterangan"
                  warna={sedang ? 'aksen' : 'teksSekunder'}
                  rata="center"
                  baris={2}
                  gaya={sedang ? [s.labelTab, s.labelAktif] : s.labelTab}
                >
                  {t.label}
                </Teks>
              </Sentuh>
            );
          })}
        </View>
      </Nav>
    </GayaHurufV1>
  );
}

const s = StyleSheet.create({
  wadah: {
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r1,
    paddingHorizontal: ruang.r1,
  },
  baris: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: ruang.r1 / 2,
    paddingVertical: ruang.r1 / 2,
  },
  pilIkon: {
    width: ukuran.lingkaranIkon - ruang.r1,
    height: ukuran.ikonBesar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pilLatar: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.pil,
  },
  labelTab: {
    width: '100%',
    fontSize: ukuran.teksKecil,
    lineHeight: ukuran.barisKecil,
  },
  labelAktif: {
    fontFamily: keluargaHuruf.judulTebal,
  },
});
