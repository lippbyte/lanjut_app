import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { ruang } from '../../../theme/v2';

/**
 * Grid responsif ringan untuk kumpulan kartu v2 (LANJUT_045).
 * - Mobile (< 768 px): 1 kolom vertikal biasa (identik dengan baseline mobile).
 * - Tablet (768–1023 px): hingga 2 kolom sejajar.
 * - Desktop (>= 1024 px): hingga `maksKolom` (2 atau 3 kolom) sejajar.
 * Tinggi tiap baris mengikuti konten alaminya (tidak memaksa tinggi seragam).
 */
export function GridResponsifV2({
  children,
  maksKolom = 2,
  jarak = ruang.r2,
  rataTinggi = false,
}: {
  children: React.ReactNode;
  maksKolom?: 2 | 3;
  jarak?: number;
  /** Regangkan kartu pada satu baris agar tingginya seragam di tablet/desktop. */
  rataTinggi?: boolean;
}) {
  const { kolom } = useResponsifV2();
  const jumlahKolom = kolom(maksKolom);
  const butir = React.Children.toArray(children).filter(Boolean);

  if (jumlahKolom <= 1 || butir.length <= 1) {
    return <View style={StyleSheet.flatten([s.tumpuk, { gap: jarak }])}>{butir}</View>;
  }

  const baris: React.ReactNode[][] = [];
  for (let i = 0; i < butir.length; i += jumlahKolom) {
    baris.push(butir.slice(i, i + jumlahKolom));
  }

  return (
    <View style={StyleSheet.flatten([s.tumpuk, { gap: jarak }])}>
      {baris.map((isiBaris, indeksBaris) => (
        <View
          key={indeksBaris}
          style={StyleSheet.flatten([s.baris, rataTinggi && s.barisRegang, { gap: jarak }])}
        >
          {isiBaris.map((anak, indeksKolom) => (
            <View key={indeksKolom} style={rataTinggi ? s.selRegang : s.sel}>
              {anak}
            </View>
          ))}
          {isiBaris.length < jumlahKolom
            ? Array.from({ length: jumlahKolom - isiBaris.length }).map((_, sisa) => (
                <View key={`kosong-${sisa}`} style={s.sel} />
              ))
            : null}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  tumpuk: {
    width: '100%',
  },
  baris: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  barisRegang: {
    alignItems: 'stretch',
  },
  sel: {
    flex: 1,
    minWidth: 0,
  },
  selRegang: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
  },
});
