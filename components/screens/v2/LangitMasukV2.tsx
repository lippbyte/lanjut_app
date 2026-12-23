import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, View } from 'react-native';

import { ruang } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { KELINCI, LANGIT, wordmarkUntukMode } from '../../v2/aset';

export type PoseMasuk = 'menyapa' | 'eksplorasi' | 'membaca' | 'folder';

/** Satu pose per tahap. Semua gambar dekoratif, tidak menerima sentuhan atau fokus. */
export function LangitMasukV2({ pose, samping = false, tinggi, atas = 0 }: {
  pose: PoseMasuk;
  samping?: boolean;
  tinggi?: number;
  atas?: number;
}) {
  const { warna, mode } = useTemaV2();
  const gelap = mode === 'gelap';
  const kecil = !samping && tinggi !== undefined && tinggi < 180;
  const kelinci = KELINCI[pose];
  return (
    <LinearGradient
      colors={[warna.kepalaBerandaAtas, warna.kepalaBerandaBawah]}
      style={[s.langit, samping ? s.samping : { height: tinggi }]}
      pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
    >
      <View style={[s.sekolah, kecil && s.sekolahKecil, kecil && { top: atas + ruang.r1 }, samping && s.sekolahLebar, gelap && s.redup]}>
        <Image style={s.penuh} source={LANGIT.sekolah.sumber} resizeMode="contain" fadeDuration={0} />
      </View>
      <View style={[s.awan, kecil && s.awanKecil, gelap && s.malam]}>
        <Image style={s.penuh} source={LANGIT.awan.sumber} resizeMode="contain" fadeDuration={0} />
      </View>
      <View style={[s.kelinci, samping && s.kelinciLebar, kecil && s.kelinciKecil,
        kecil && { top: atas + ruang.r1, bottom: 'auto', height: (tinggi ?? 0) - atas - ruang.r1 }]}>
        <Image style={s.penuh} source={kelinci.sumber} resizeMode="contain" fadeDuration={0} />
      </View>
      <View style={[s.logo, { top: atas + (samping ? ruang.r4 : ruang.r2) }, samping && s.logoLebar, kecil && s.logoKecil]}>
        <Image style={s.penuh} source={wordmarkUntukMode(mode)} resizeMode="contain" fadeDuration={0} />
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  langit: { overflow: 'hidden' },
  samping: { flex: 1, minWidth: 0, alignSelf: 'stretch', minHeight: ruang.r8 * 8 },
  penuh: { width: '100%', height: '100%' },
  // Tanpa kapsul: wordmark tampil langsung di atas langit, jadi tidak perlu bantalan.
  logo: { position: 'absolute', left: ruang.r3, width: ruang.r8 * 2, height: ruang.r6 },
  logoLebar: { left: ruang.r4, width: ruang.r8 * 2 + ruang.r4, height: ruang.r6 + ruang.r1 },
  logoKecil: { width: ruang.r8 + ruang.r6, height: ruang.r5 },
  sekolah: { position: 'absolute', right: '-5%', bottom: '-9%', width: '70%', aspectRatio: LANGIT.sekolah.lebar / LANGIT.sekolah.tinggi },
  sekolahLebar: { width: '97%', bottom: '12%', right: '-12%' },
  sekolahKecil: { width: '42%', right: '-2%', bottom: 'auto' },
  awan: { position: 'absolute', width: '114%', left: '-9%', bottom: '-37%', aspectRatio: LANGIT.awan.lebar / LANGIT.awan.tinggi },
  awanKecil: { width: '58%', left: '32%', bottom: '-55%' },
  kelinci: { position: 'absolute', bottom: '-5%', left: '6%', height: '75%', width: '45%' },
  kelinciLebar: { height: '56%', width: '58%', bottom: '-2%', left: '3%' },
  kelinciKecil: { width: '27%', left: '44%' },
  redup: { opacity: 0.5 },
  malam: { opacity: 0.14 },
});
