import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { useKurangiGerak } from '../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../lib/kurangiGerak';
import { garis, gerak, radius, ukuran } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { Ikon } from './IkonV2';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const KURVA = Easing.bezier(x1, y1, x2, y2);
/** Sisi tanda: ikon 20 + dua garis 2 pt, sama dengan kotak centang lama supaya tata letak tidak bergeser. */
export const SISI_KOTAK_CENTANG = ukuran.ikon + garis.fokus * 2;

/**
 * Kotak (atau bulatan) centang berupa tanda hidup (UX Refinement 01). Bingkai tetap; isinya mengisi dari
 * mengecil ke penuh dan tandanya muncul menyusul, 200 ms, hanya transform dan opacity (jalan di thread native).
 * Saat dilepas, isi memudar tanpa gerak berlebih. "Kurangi gerakan": berganti seketika.
 * Murni tampilan: nama, peran, dan keadaan tetap milik `Sentuh` di pemanggilnya.
 */
export function KotakCentang({
  dicentang,
  bulat = false,
  nonaktif = false,
  galat = false,
}: {
  dicentang: boolean;
  bulat?: boolean;
  nonaktif?: boolean;
  galat?: boolean;
}) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const nilai = useRef(new Animated.Value(dicentang ? 1 : 0)).current;
  useEffect(() => {
    if (!gerakBoleh(kurangiGerak)) {
      nilai.setValue(dicentang ? 1 : 0);
      return;
    }
    const anim = Animated.timing(nilai, {
      toValue: dicentang ? 1 : 0,
      duration: dicentang ? gerak.durasi.standar : gerak.durasi.cepat,
      easing: KURVA,
      useNativeDriver: NATIVE,
    });
    anim.start();
    return () => anim.stop();
  }, [dicentang, kurangiGerak, nilai]);

  const bentuk = bulat ? s.bulat : s.kotak;
  const warnaIsi = nonaktif ? warna.nonaktifLatar : warna.aksen;
  const warnaTanda = nonaktif ? warna.nonaktifTeks : warna.teksPadaAksen;
  const warnaBingkai = nonaktif ? warna.nonaktifTeks : galat && !dicentang ? warna.galat : warna.garisKontrol;
  return (
    <View style={StyleSheet.flatten([bentuk, { borderColor: warnaBingkai }])}>
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          bentuk,
          s.isi,
          {
            backgroundColor: warnaIsi,
            borderColor: nonaktif ? warna.nonaktifTeks : warna.aksen,
            opacity: nilai,
            transform: [{ scale: nilai.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
          },
        ]}
      >
        <Animated.View style={{ transform: [{ scale: nilai.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}>
          <Ikon nama="centang" ukuran={ukuran.ikonCentang} warna={warnaTanda} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  kotak: { width: SISI_KOTAK_CENTANG, height: SISI_KOTAK_CENTANG, borderRadius: radius.kecil, borderWidth: garis.fokus },
  bulat: { width: SISI_KOTAK_CENTANG, height: SISI_KOTAK_CENTANG, borderRadius: radius.pil, borderWidth: garis.fokus },
  isi: { alignItems: 'center', justifyContent: 'center' },
});
