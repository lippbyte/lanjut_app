import React from 'react';
import { H1, H2 } from '@expo/html-elements';
import { Platform, StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { keluargaHuruf, tipografi, tipografiPoppins, type VarianTeks } from '../../theme/v2';
import { useHurufV1, useTemaV2 } from '../../theme/v2/konteks';

/** Peran warna yang boleh dipakai teks. Semua punya pasangan kontras di theme/v2/warna.ts. */
export type WarnaTeks =
  | 'teks'
  | 'teksSekunder'
  | 'aksen'
  | 'teksPadaAksen'
  | 'teksPadaBahaya'
  | 'bahaya'
  | 'nonaktifTeks'
  | 'sukses'
  | 'galat';

/** Padanan Poppins untuk keluarga Source Sans, dipakai hanya di dalam GayaHurufV1. */
const PADANAN_POPPINS: Readonly<Record<string, string>> = {
  [keluargaHuruf.badan]: keluargaHuruf.poppinsBadan,
  [keluargaHuruf.badanTebal]: keluargaHuruf.poppinsSedang,
};

/**
 * Teks v2 (LANJUT_029, dua mode LANJUT_031b, semantik heading LANJUT_049).
 * `h1` memancarkan heading level 1 (`<h1>`) dan `h2` memancarkan heading level 2 (`<h2>` + `aria-level="2"`).
 * `label` memakai skala judul tanpa memancarkan role="header" agar form tidak merusak hierarki heading.
 * Skala font sistem dihormati: allowFontScaling tidak dimatikan dan tidak ada tinggi tetap.
 */
export function Teks({
  varian = 'badan',
  warna: w = 'teks',
  rata,
  baris,
  garisBawah = false,
  angkaTabular = false,
  nativeID,
  gaya,
  children,
}: {
  varian?: VarianTeks;
  warna?: WarnaTeks;
  rata?: 'left' | 'center';
  /** Hanya untuk label pendek; teks isi tidak boleh dipotong. */
  baris?: number;
  /** Garis bawah untuk tautan di kedua mode (LANJUT_031b §2). */
  garisBawah?: boolean;
  angkaTabular?: boolean;
  nativeID?: string;
  gaya?: StyleProp<TextStyle>;
  children: React.ReactNode;
}) {
  const { warna } = useTemaV2();
  const hurufV1 = useHurufV1();
  const web = Platform.OS === 'web';
  // `hero` (sapaan kepala beranda) adalah heading level 1 juga: satu per layar.
  const adalahH1 = varian === 'h1' || varian === 'hero';
  const judul = adalahH1 || varian === 'h2' || varian === 'judulKecil';
  // Di dalam GayaHurufV1, keluarga Source Sans yang ditulis langsung di `gaya` (mis. `teksTebal` halaman lama)
  // diganti padanan Poppins supaya satu layar tidak bercampur dua huruf. Di luar GayaHurufV1 tidak berubah.
  const hurufGaya = hurufV1 ? StyleSheet.flatten(gaya)?.fontFamily : undefined;
  const padananPoppins = hurufGaya ? PADANAN_POPPINS[hurufGaya] : undefined;
  const gayaGabung = StyleSheet.flatten([
    (hurufV1 ? tipografiPoppins : tipografi)[varian],
    { color: warna[w] },
    rata ? { textAlign: rata } : null,
    garisBawah ? s.garisBawah : null,
    angkaTabular ? s.tabular : null,
    (adalahH1 || varian === 'h2') && web ? s.resetHeadingWeb : null,
    gaya,
    padananPoppins ? { fontFamily: padananPoppins } : null,
  ]);

  if (adalahH1) {
    return (
      <H1
        nativeID={nativeID}
        accessibilityRole="header"
        aria-level={web ? 1 : undefined}
        numberOfLines={baris}
        style={gayaGabung}
      >
        {children}
      </H1>
    );
  }
  if (varian === 'h2') {
    return (
      <H2
        nativeID={nativeID}
        accessibilityRole="header"
        aria-level={web ? 2 : undefined}
        numberOfLines={baris}
        style={gayaGabung}
      >
        {children}
      </H2>
    );
  }
  return (
    <Text
      nativeID={nativeID}
      accessibilityRole={judul ? 'header' : undefined}
      aria-level={judul && web ? 3 : undefined}
      numberOfLines={baris}
      style={gayaGabung}
    >
      {children}
    </Text>
  );
}

const s = StyleSheet.create({
  garisBawah: { textDecorationLine: 'underline' },
  tabular: { fontVariant: ['tabular-nums'] },
  resetHeadingWeb: { marginTop: 0, marginBottom: 0, fontWeight: 'normal' },
});
