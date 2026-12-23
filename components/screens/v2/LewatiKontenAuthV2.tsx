import React, { useState } from 'react';
import { A } from '@expo/html-elements';
import { Platform, StyleSheet, View } from 'react-native';

import { TEKS_NAVIGASI_V2 } from '../../../lib/navigasiV2';
import { garis, radius, ruang, tipografiPoppins, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Teks } from '../../v2';

/**
 * Pengumuman rute Web + tautan "Lewati ke konten utama" khusus AuthGroupLayoutV2 (LANJUT_051),
 * ditempatkan di `components/screens/v2/` agar isolasi v1 di `app/` tetap terjaga.
 */
export function LewatiKontenAuthV2({
  tampilLewati,
  pengumuman,
  onFokusUtama,
}: {
  tampilLewati: boolean;
  pengumuman: string;
  onFokusUtama: () => void;
}) {
  const { warna } = useTemaV2();
  const [skipFokus, setSkipFokus] = useState(false);

  if (Platform.OS !== 'web') return null;

  return (
    <>
      <View
        style={s.srOnlyWeb}
        accessibilityLiveRegion="polite"
        {...(pengumuman ? { role: 'status' as const } : {})}
        aria-live="polite"
      >
        <Teks varian="keterangan" gaya={tipografiPoppins.keterangan}>{pengumuman}</Teks>
      </View>
      {tampilLewati ? (
        <A
          href="#konten-utama"
          onPress={(e: any) => {
            e?.preventDefault?.();
            onFokusUtama();
          }}
          {...({
            onFocus: () => setSkipFokus(true),
            onBlur: () => setSkipFokus(false),
          } as any)}
          style={StyleSheet.flatten([
            skipFokus ? s.skipTampil : s.skipTersembunyi,
            {
              backgroundColor: warna.aksen,
              color: warna.teksPadaAksen,
              borderColor: warna.halaman,
            },
          ])}
        >
          {TEKS_NAVIGASI_V2.lewatiKeKonten}
        </A>
      ) : null}
    </>
  );
}

const s = StyleSheet.create({
  srOnlyWeb: {
    position: 'absolute',
    left: -9999,
    width: garis.tipis,
    height: garis.tipis,
    overflow: 'hidden',
  },
  skipTersembunyi: {
    position: 'absolute',
    left: -9999,
    top: -9999,
    width: garis.tipis,
    height: garis.tipis,
    overflow: 'hidden',
  },
  skipTampil: {
    position: 'fixed' as any,
    top: ruang.r2,
    left: ruang.r2,
    zIndex: 9999,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.fokus,
    minHeight: ukuran.sentuhMin,
    ...tipografiPoppins.tombol,
    textDecorationLine: 'none',
  },
});
