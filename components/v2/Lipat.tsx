import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { useKurangiGerak } from '../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../lib/kurangiGerak';
import { gerak } from '../../theme/v2';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const KURVA = Easing.bezier(x1, y1, x2, y2);

type Fase = 'tutup' | 'membuka' | 'buka' | 'menutup';

/**
 * Lipat (UX Refinement 01, disempurnakan di 02): buka-tutup bagian halaman dengan tinggi yang bergerak dan isi yang
 * memudar, supaya bagian di bawahnya bergeser lembut, bukan melompat. Hanya yang terbuka (atau sedang bergerak)
 * yang dipasang, jadi isi yang tertutup tidak bisa dijangkau papan ketik maupun pembaca layar. Tombol pemicunya
 * tetap milik pemanggil (`Sentuh` dengan `terbuka` dan `kontrole`); `nativeID` di sini yang dirujuk `aria-controls`.
 *
 * Satu pohon elemen untuk semua fase (UX Refinement 02): dulu pembungkus berganti dari `Animated.View` ke `View` saat
 * gerak selesai, sehingga seluruh isi dipasang ulang dan tampak berkedip di ujung animasi. Sekarang hanya gaya yang
 * berganti: saat bergerak pembungkus memotong dan tingginya dianimasikan, saat diam tingginya otomatis.
 *
 * Gerak 200 ms di kurva standar, sama dengan transisi halaman. "Kurangi gerakan": berganti seketika.
 * Tinggi dianimasikan lewat thread JS (properti tata letak tidak bisa native); sebentar dan hanya satu bagian.
 */
export function Lipat({ terbuka, nativeID, children }: { terbuka: boolean; nativeID?: string; children: React.ReactNode }) {
  const kurangiGerak = useKurangiGerak();
  const [fase, setFase] = useState<Fase>(terbuka ? 'buka' : 'tutup');
  const [tinggi, setTinggi] = useState(0);
  const progres = useRef(new Animated.Value(terbuka ? 1 : 0)).current;
  const sudahAda = useRef(false);

  // Perintah dari luar: buka atau tutup.
  useEffect(() => {
    if (!sudahAda.current) {
      sudahAda.current = true;
      return;
    }
    if (!gerakBoleh(kurangiGerak)) {
      progres.setValue(terbuka ? 1 : 0);
      setFase(terbuka ? 'buka' : 'tutup');
      return;
    }
    setFase((f) => (terbuka ? (f === 'buka' ? f : 'membuka') : f === 'tutup' ? f : 'menutup'));
  }, [terbuka, kurangiGerak, progres]);

  // Menutup: tinggi terakhir sudah diketahui, langsung bergerak.
  useEffect(() => {
    if (fase !== 'menutup') return;
    const anim = Animated.timing(progres, { toValue: 0, duration: gerak.durasi.standar, easing: KURVA, useNativeDriver: false });
    anim.start(({ finished }) => {
      if (finished) setFase('tutup');
    });
    return () => anim.stop();
  }, [fase, progres]);

  // Membuka: tunggu isi terukur (onLayout), lalu bergerak.
  useEffect(() => {
    if (fase !== 'membuka' || tinggi <= 0) return;
    progres.setValue(0);
    const anim = Animated.timing(progres, { toValue: 1, duration: gerak.durasi.standar, easing: KURVA, useNativeDriver: false });
    anim.start(({ finished }) => {
      if (finished) setFase('buka');
    });
    return () => anim.stop();
  }, [fase, tinggi, progres]);

  if (fase === 'tutup') return null;
  const ukur = (e: { nativeEvent: { layout: { height: number } } }) => setTinggi(Math.round(e.nativeEvent.layout.height));
  const bergerak = fase === 'membuka' || fase === 'menutup';
  return (
    <Animated.View
      nativeID={nativeID}
      style={
        bergerak
          ? [
              s.potong,
              {
                height: tinggi > 0 ? progres.interpolate({ inputRange: [0, 1], outputRange: [0, tinggi] }) : 0,
                opacity: progres,
              },
            ]
          : undefined
      }
    >
      <View onLayout={ukur} style={bergerak ? s.isiMengukur : undefined}>
        {children}
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  potong: { overflow: 'hidden' },
  // Isi diletakkan mutlak supaya tinggi alaminya terukur walau pembungkusnya sedang 0.
  isiMengukur: { position: 'absolute', left: 0, right: 0, top: 0 },
});
