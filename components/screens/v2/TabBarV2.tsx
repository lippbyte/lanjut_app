import React, { useEffect, useRef } from 'react';
import { Nav } from '@expo/html-elements';
import { Animated, Easing, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { TEKS_NAVIGASI_V2, type IdTabV2, type NamaIkonTabV2, type TabV2Aktif } from '../../../lib/navigasiV2';
import { elevasi, garis, gerak, keluargaHuruf, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Sentuh, Teks } from '../../v2';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const KURVA = Easing.bezier(x1, y1, x2, y2);
const IKON_TAB = ukuran.ikon + ruang.r1 / 2; // 24 pt, sama dengan ikon tab v1

/**
 * Kapsul lembut di belakang ikon tab (blue100 di v1) dan satu-satunya tempat umpan tab hidup (UX Refinement 02).
 * Tab aktif: kapsul memudar masuk dan melebar sebentar; langsung pindah bila "Kurangi gerakan" menyala. Status aktif
 * tetap terbaca dari ikon terisi dan label tebal. Tekan dan hover: kapsul yang sama diwarnai tipis dan ikonnya
 * mengecil sedikit, jadi umpan duduk di bentuk yang terlihat, bukan di sel 71 x 76 pt (sel penuh dulu membuat
 * bulatan halo terpusat di antara ikon dan label).
 */
function PilIkon({
  aktif,
  ditekan,
  hover,
  children,
}: {
  aktif: boolean;
  ditekan: boolean;
  hover: boolean;
  children: React.ReactNode;
}) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const nilai = useRef(new Animated.Value(aktif ? 1 : 0)).current;
  const lapis = useRef(new Animated.Value(0)).current;
  const skala = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!gerakBoleh(kurangiGerak)) {
      nilai.setValue(aktif ? 1 : 0);
      return;
    }
    const anim = Animated.timing(nilai, {
      toValue: aktif ? 1 : 0,
      duration: gerak.durasi.standar,
      easing: KURVA,
      useNativeDriver: NATIVE,
    });
    anim.start();
    return () => anim.stop();
  }, [aktif, kurangiGerak, nilai]);
  useEffect(() => {
    const targetLapis = ditekan ? gerak.tekan.lapisanTekan : hover ? gerak.tekan.lapisanHover : 0;
    const targetSkala = ditekan ? gerak.tekan.skalaIkon : 1;
    if (!gerakBoleh(kurangiGerak)) {
      lapis.setValue(targetLapis);
      skala.setValue(1);
      return;
    }
    const durasi = ditekan ? gerak.tekan.masuk : gerak.tekan.keluar;
    const anim = Animated.parallel([
      Animated.timing(lapis, { toValue: targetLapis, duration: durasi, easing: KURVA, useNativeDriver: NATIVE }),
      Animated.timing(skala, { toValue: targetSkala, duration: durasi, easing: KURVA, useNativeDriver: NATIVE }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [ditekan, hover, kurangiGerak, lapis, skala]);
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
      <Animated.View pointerEvents="none" style={[s.pilLatar, { backgroundColor: warna.aksen, opacity: lapis }]} />
      <Animated.View style={{ transform: [{ scale: skala }] }}>{children}</Animated.View>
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
 * Bilah tab bawah v2 (LANJUT_031, diperbarui LANJUT_049, identitas v1 15 Des 2026, melayang di Fase 1 redesain).
 * Membaca daftar tab sepenuhnya dari `tabs` (`daftarTabV2` di `lib/navigasiV2.ts`).
 * Setiap item memakai landmark `<nav>` dan peran semantik `link` + `aria-current="page"` (tanpa `tablist`),
 * target sentuh minimal 48 pt (lewat `Sentuh`), ikon terisi + label tebal + pil lembut saat aktif.
 * Bilah melayang: kapsul bersudut 28 bergaris tipis dan satu bayangan (`elevasi.melayang`), terpisah dari tepi layar,
 * tetap berada di alur tata letak (tidak menimpa isi). Huruf Poppins, label dua baris bila panjang, umpan tekan.
 * Tidak ada tombol tengah "Ngobrol": mockup konsep, belum ada rute yang selalu tersedia.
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
  const { mode, warna } = useTemaV2();
  const { bottom } = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const kurangiGerak = useKurangiGerak();
  return (
    <GayaHurufV1>
      <Nav
        accessibilityLabel={TEKS_NAVIGASI_V2.navigasiBawah}
        style={StyleSheet.flatten([s.wadah, { backgroundColor: warna.halaman, paddingBottom: bottom + ruang.r1 }])}
      >
        <View
          style={StyleSheet.flatten([
            s.baris,
            elevasi.melayang,
            // Mode gelap: kapsul satu tingkat lebih terang dari halaman supaya tepinya terbaca.
            { backgroundColor: mode === 'gelap' ? warna.permukaan : warna.halaman, borderColor: warna.garisHalus },
          ])}
        >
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
                tekan="tanpa"
                gaya={() => [s.tab, width / fontScale < 390 && t.id === 'langkah_saya' && s.tabPanjang]}
              >
                {({ ditekan, hover }) => (
                  <>
                    <PilIkon aktif={sedang} ditekan={ditekan} hover={hover}>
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
                  </>
                )}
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
    paddingTop: ruang.r1 / 2,
    paddingHorizontal: ruang.r2 - ruang.r1 / 2, // 12 pt dari tepi layar
  },
  baris: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
    borderRadius: radius.hero,
    borderWidth: garis.tipis,
    paddingHorizontal: ruang.r1 / 2,
    paddingVertical: ruang.r1 / 2,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: ruang.r1 / 2,
    paddingVertical: ruang.r1 / 2,
  },
  tabPanjang: { flex: 1.23 },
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
