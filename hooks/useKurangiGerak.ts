import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

import { pantauKurangiGerak } from '../lib/kurangiGerak';

function bacaKurangiGerakAwalWeb(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * true bila "Kurangi gerakan" menyala di perangkat (Android: hapus animasi; iOS: Reduce Motion;
 * web: prefers-reduced-motion). Mengikuti perubahan selama app terbuka. LANJUT_029 / LANJUT_051.
 */
export function useKurangiGerak(): boolean {
  const [aktif, setAktif] = useState<boolean>(bacaKurangiGerakAwalWeb);
  useEffect(() => pantauKurangiGerak(AccessibilityInfo, setAktif), []);
  return aktif;
}
