import { useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useResponsifV2 } from './useResponsifV2';

// Keyboard browser dapat mengecilkan visual viewport tanpa resize layout.
const viewport = Platform.OS === 'web' && typeof window !== 'undefined' ? window.visualViewport : null;
function dengar(ubah: () => void) {
  viewport?.addEventListener('resize', ubah);
  return () => viewport?.removeEventListener('resize', ubah);
}
const tinggiTerlihat = () => viewport?.scale === 1 ? viewport.height : null;

export function useRuangMasuk() {
  const { height, width, fontScale } = useWindowDimensions();
  const { pakaiSidebar } = useResponsifV2();
  const { top, bottom, left, right } = useSafeAreaInsets();
  const terlihat = useSyncExternalStore(dengar, tinggiTerlihat, () => null);
  const batas = Math.min(height, terlihat ?? height);
  const tinggi = batas - top - bottom;
  const lebar = width - left - right;
  const pendek = tinggi > 0 && tinggi < 580;
  return {
    top, bottom, left, right, fontScale, lebar, tinggi, pendek,
    desktop: pakaiSidebar && lebar >= 720 && tinggi >= 580,
    lanskapPendek: lebar > tinggi && lebar >= 640 && pendek,
    batasKeyboard: batas < height ? { maxHeight: batas } : undefined,
  };
}
