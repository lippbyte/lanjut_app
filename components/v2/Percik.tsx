import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { useKurangiGerak } from '../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../lib/kurangiGerak';
import { garis, gerak, radius } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { SISI_KOTAK_CENTANG } from './KotakCentang';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const KURVA = Easing.bezier(x1, y1, x2, y2);
const DURASI = gerak.durasi.lambat + gerak.durasi.cepat; // 420
/** Cincin mengembang sampai sekitar 1,8 kali sisi tanda lalu habis. */
const SKALA_AKHIR = 1.8;
const BENING_AWAL = 0.55;

/**
 * Denyut di sekitar tanda saat sebuah langkah selesai (UX Refinement 02). Satu cincin seukuran kotak centang memancar
 * keluar dan memudar, sekali. Menggantikan enam titik berwarna dari UX Refinement 01: percikan warna-warni adalah gaya
 * permainan yang tidak serasi dengan Living Companion yang tenang, dan berdiri sendiri di samping jejak progres. Cincin
 * memakai aksen dan bentuk kotaknya sendiri, sejalan dengan simpul jejak yang tercap pada saat yang sama, jadi kotak,
 * simpul, dan bendera terbaca sebagai satu rangkaian. Nama komponen tetap `Percik` (dipakai di banyak tempat).
 *
 * `pemicu` adalah hitungan yang naik setiap kali ada penyelesaian baru; nilai awal tidak memicu apa pun, jadi daftar
 * yang baru dibuka tidak berdenyut. Hanya transform dan opacity (thread native), tidak berulang. Hiasan: disembunyikan
 * dari pembaca layar, dan tidak dipasang sama sekali bila "Kurangi gerakan" menyala (kabar penyelesaian tetap lewat
 * status, progres, dan pengumuman).
 */
export function Percik({ pemicu }: { pemicu: number }) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const nilai = useRef(new Animated.Value(0)).current;
  const awal = useRef(pemicu);
  useEffect(() => {
    if (!gerakBoleh(kurangiGerak)) return;
    if (pemicu === awal.current) return;
    nilai.setValue(0);
    const anim = Animated.timing(nilai, { toValue: 1, duration: DURASI, easing: KURVA, useNativeDriver: NATIVE });
    anim.start();
    return () => anim.stop();
  }, [pemicu, kurangiGerak, nilai]);
  if (!gerakBoleh(kurangiGerak)) return null;
  return (
    <View
      pointerEvents="none"
      style={s.wadah}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden={Platform.OS === 'web' ? true : undefined}
    >
      <Animated.View
        style={[
          s.cincin,
          {
            borderColor: warna.aksen,
            opacity: nilai.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, BENING_AWAL, 0] }),
            transform: [{ scale: nilai.interpolate({ inputRange: [0, 1], outputRange: [1, SKALA_AKHIR] }) }],
          },
        ]}
      />
    </View>
  );
}

const s = StyleSheet.create({
  // Pusat wadah = pusat tanda; cincin seukuran tanda lalu mengembang dari tengahnya.
  wadah: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  cincin: { width: SISI_KOTAK_CENTANG, height: SISI_KOTAK_CENTANG, borderRadius: radius.kecil, borderWidth: garis.fokus },
});
