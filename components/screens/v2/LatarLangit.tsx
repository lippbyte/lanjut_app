import React from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';

import { useTemaV2 } from '../../../theme/v2/konteks';
import { LANGIT } from '../../v2/aset';

/**
 * Langit kepala halaman (LANJUT-REDESIGN-01D): sekolah di bukit kanan atas dan awan di kaki kepala, di belakang isi.
 * Hiasan murni: disembunyikan dari pembaca layar, tidak menangkap sentuhan, tidak memakan tinggi tata letak.
 * Induk wajib `overflow: 'hidden'`. Di mode gelap dibuat redup supaya terbaca sebagai malam, bukan siang.
 * `lebar` (layar tablet/desktop) membatasi ukuran supaya ilustrasi tidak melebar mengikuti kolom.
 */
export function LatarLangit({ lebar = false, atas, awanKanan = false }: { lebar?: boolean; atas: number; awanKanan?: boolean }) {
  const { mode } = useTemaV2();
  const gelap = mode === 'gelap';
  return (
    <View
      style={[StyleSheet.absoluteFill, s.diam]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden={Platform.OS === 'web' ? true : undefined}
    >
      {/* Ukuran dipasang pada pembungkus: gambar dari `require` membawa ukuran asli yang mengalahkan `aspectRatio`. */}
      <View
        style={[
          s.sekolah,
          lebar ? s.sekolahLebar : null,
          { top: atas, aspectRatio: LANGIT.sekolah.lebar / LANGIT.sekolah.tinggi, opacity: gelap ? 0.5 : 1 },
        ]}
      >
        <Image source={LANGIT.sekolah.sumber} style={s.penuh} resizeMode="contain" fadeDuration={0} accessible={false} />
      </View>
      <View
        style={[
          s.awan,
          awanKanan ? (lebar ? s.awanKananLebar : s.awanKanan) : lebar ? s.awanLebar : null,
          { aspectRatio: LANGIT.awan.lebar / LANGIT.awan.tinggi, opacity: gelap ? 0.12 : 0.95 },
        ]}
      >
        <Image source={LANGIT.awan.sumber} style={s.penuh} resizeMode="contain" fadeDuration={0} accessible={false} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  diam: { pointerEvents: 'none' },
  penuh: { width: '100%', height: '100%' },
  sekolah: { position: 'absolute', right: -24, width: '62%' },
  sekolahLebar: { right: 0, width: '44%', maxWidth: 400 },
  // Awan menutup kaki bukit seperti acuan; sebagian besar tingginya berada di balik lembar putih.
  awan: { position: 'absolute', left: -24, right: -24, bottom: -108 },
  // Halaman berlangit lain (redesain 02): kepala lebih pendek, jadi awan dan bintangnya ditaruh di kanan, di belakang
  // kelinci, supaya tidak menimpa judul dan ringkasan di kiri.
  // `left: 'auto'` wajib: `undefined` tidak menimpa `left` dari `s.awan` di web, awan akan tetap menempel kiri.
  awanKanan: { left: 'auto', right: -40, width: '72%', bottom: -96 },
  awanKananLebar: { left: 'auto', right: -32, width: 420, bottom: -120 },
  awanLebar: { left: undefined, right: -32, bottom: -128, width: 520 },
});
