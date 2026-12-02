import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import {
  kolomGridV2,
  lebarKontenMaks,
  modeLayarDariLebar,
  paddingHorizontalKonten,
  type JenisWadahKonten,
  type ModeLayar,
} from '../lib/responsifV2';

export type InfoResponsifV2 = {
  lebar: number;
  tinggi: number;
  mode: ModeLayar;
  adalahMobile: boolean;
  adalahTablet: boolean;
  adalahDesktop: boolean;
  /** True pada tablet & desktop (>= 768 px): memakai sidebar alih-alih bottom tab bar. */
  pakaiSidebar: boolean;
  paddingH: number;
  lebarKonten: (jenis: JenisWadahKonten) => number;
  kolom: (maksKolom?: 2 | 3) => 1 | 2 | 3;
};

/**
 * Hook responsif terpusat untuk seluruh shell dan layar v2 (LANJUT_045).
 * Memakai `useWindowDimensions()` bawaan React Native (bersih dari kebocoran listener resize).
 */
export function useResponsifV2(): InfoResponsifV2 {
  const { width, height } = useWindowDimensions();
  return useMemo(() => {
    const mode = modeLayarDariLebar(width);
    return {
      lebar: width,
      tinggi: height,
      mode,
      adalahMobile: mode === 'mobile',
      adalahTablet: mode === 'tablet',
      adalahDesktop: mode === 'desktop',
      pakaiSidebar: mode !== 'mobile',
      paddingH: paddingHorizontalKonten(mode),
      lebarKonten: (jenis: JenisWadahKonten) => lebarKontenMaks(mode, jenis),
      kolom: (maksKolom: 2 | 3 = 2) => kolomGridV2(mode, maksKolom),
    };
  }, [width, height]);
}
