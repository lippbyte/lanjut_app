import React from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, ruang, ukuran } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { Ikon } from './IkonV2';
import { PesanStatus } from './PesanStatus';
import { PlaceholderMemuat } from './PlaceholderMemuat';
import { Sentuh } from './Sentuh';
import { Teks } from './Teks';

/**
 * Header layar v2 (LANJUT_029, disempurnakan LANJUT_051): tombol kembali opsional dengan state
 * hover/tekan, judul H1 tetap ada saat memuat agar landmark heading tidak hilang.
 */
export function HeaderLayar({
  judul,
  ringkasan,
  onKembali,
  kembaliNonaktif = false,
  memuat = false,
  galat,
  tanpaTepi = false,
}: {
  /** LANJUT_030: di dalam kerangka yang sudah bertepi (KerangkaV2), tepi kiri-kanan tidak diulang. */
  tanpaTepi?: boolean;
  judul: string;
  ringkasan?: string;
  onKembali?: () => void;
  kembaliNonaktif?: boolean;
  memuat?: boolean;
  galat?: string;
}) {
  const { warna } = useTemaV2();
  return (
    <View
      style={StyleSheet.flatten([
        s.wadah,
        { backgroundColor: tanpaTepi ? warna.transparan : warna.halaman },
        tanpaTepi && s.tanpaTepi,
      ])}
    >
      {onKembali ? (
        <Sentuh
          peran="button"
          label="Kembali"
          onPress={onKembali}
          nonaktif={kembaliNonaktif}
          gaya={({ ditekan, hover }) => [
            s.kembali,
            (ditekan || hover) && { backgroundColor: warna.permukaanLembut },
          ]}
        >
          <Ikon nama="kembali" ukuran={ukuran.ikon} warna={kembaliNonaktif ? warna.nonaktifTeks : warna.teks} />
        </Sentuh>
      ) : null}
      <Teks varian="h1">{judul}</Teks>
      {memuat ? (
        <PlaceholderMemuat baris={1} label="Memuat ringkasan" />
      ) : ringkasan ? (
        <Teks varian="badan" warna="teksSekunder">
          {ringkasan}
        </Teks>
      ) : null}
      {galat ? <PesanStatus jenis="galat">{galat}</PesanStatus> : null}
    </View>
  );
}

const s = StyleSheet.create({
  wadah: { gap: ruang.r1, paddingHorizontal: ruang.tepi, paddingTop: ruang.r2, paddingBottom: ruang.r3 },
  tanpaTepi: { paddingHorizontal: 0, paddingTop: 0, paddingBottom: ruang.r1 },
  kembali: { alignSelf: 'flex-start', alignItems: 'center', justifyContent: 'center', borderRadius: radius.pil },
});
