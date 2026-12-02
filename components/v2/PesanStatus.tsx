import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { radius, ruang, ukuran } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { Ikon } from './IkonV2';
import { Teks } from './Teks';

/**
 * Pesan galat atau sukses di bawah kontrol (LANJUT_029, dua mode + Phosphor LANJUT_031b).
 * Status tidak pernah hanya warna: selalu ada ikon berbentuk beda (waspada / centang) dan kalimat.
 * Pesan galat dibacakan segera ("alert"); pesan sukses memakai role="status" (polite).
 */
export function PesanStatus({
  jenis,
  children,
  berlatar = false,
  nativeID,
}: {
  jenis: 'galat' | 'sukses';
  children: string;
  berlatar?: boolean;
  nativeID?: string;
}) {
  const { warna } = useTemaV2();
  const galat = jenis === 'galat';
  const web = Platform.OS === 'web';
  return (
    <View
      nativeID={nativeID}
      accessibilityRole={galat ? 'alert' : 'text'}
      role={web ? (galat ? 'alert' : 'status') : undefined}
      accessibilityLiveRegion={galat ? 'assertive' : 'polite'}
      aria-live={web ? (galat ? 'assertive' : 'polite') : undefined}
      style={StyleSheet.flatten([
        s.baris,
        berlatar ? s.berlatar : null,
        berlatar ? { backgroundColor: galat ? warna.galatLatar : warna.suksesLatar } : null,
      ])}
    >
      <Ikon nama={galat ? 'waspada' : 'centang'} ukuran={ukuran.ikon} warna={galat ? warna.galat : warna.sukses} />
      <View style={s.isi}>
        <Teks varian="badanKecil" warna={berlatar ? 'teks' : jenis}>
          {children}
        </Teks>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  baris: { flexDirection: 'row', alignItems: 'flex-start', gap: ruang.r1 },
  isi: { flex: 1, minWidth: 0 },
  berlatar: { borderRadius: radius.kecil, padding: ruang.r2 },
});
