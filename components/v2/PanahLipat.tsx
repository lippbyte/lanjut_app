import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';

import { useKurangiGerak } from '../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../lib/kurangiGerak';
import { gerak, ukuran } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { Ikon } from './IkonV2';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const KURVA = Easing.bezier(x1, y1, x2, y2);

/**
 * Panah buka-tutup (UX Refinement 01): caret kanan yang berputar seperempat putaran ke bawah (atau caret bawah yang
 * berbalik) saat bagiannya terbuka, searah dengan `Lipat`. Hanya transform (driver native), 200 ms; "Kurangi gerakan": berganti seketika.
 * Hiasan: arti terbuka/tutup sudah dibawa oleh `aria-expanded` pada tombolnya.
 */
export function PanahLipat({
  terbuka,
  arah = 'kanan',
  warnaIkon = 'teksSekunder',
}: {
  terbuka: boolean;
  /** `kanan`: caret kanan yang memutar ke bawah. `bawah`: caret bawah yang membalik ke atas. */
  arah?: 'kanan' | 'bawah';
  warnaIkon?: 'teksSekunder' | 'aksen';
}) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const putar = useRef(new Animated.Value(terbuka ? 1 : 0)).current;
  useEffect(() => {
    if (!gerakBoleh(kurangiGerak)) {
      putar.setValue(terbuka ? 1 : 0);
      return;
    }
    const anim = Animated.timing(putar, { toValue: terbuka ? 1 : 0, duration: gerak.durasi.standar, easing: KURVA, useNativeDriver: NATIVE });
    anim.start();
    return () => anim.stop();
  }, [terbuka, kurangiGerak, putar]);
  return (
    <Animated.View style={{ transform: [{ rotate: putar.interpolate({ inputRange: [0, 1], outputRange: ['0deg', arah === 'bawah' ? '180deg' : '90deg'] }) }] }}>
      <Ikon nama={arah === 'bawah' ? 'bawah' : 'panah'} ukuran={ukuran.ikon} warna={warna[warnaIkon]} />
    </Animated.View>
  );
}
