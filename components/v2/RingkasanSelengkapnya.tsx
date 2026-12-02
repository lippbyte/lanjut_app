import React, { useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, ruang } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { PesanStatus } from './PesanStatus';
import { PlaceholderMemuat } from './PlaceholderMemuat';
import { Sentuh } from './Sentuh';
import { Teks } from './Teks';

/**
 * Teks bertahap v2 (LANJUT_029, disempurnakan LANJUT_051): konten terbuka muncul setelah
 * tombol pemicu agar urutan fokus & pembaca layar logis, dengan aria-controls & hover feedback.
 */
export function RingkasanSelengkapnya({
  ringkasan,
  isi,
  labelBuka = 'Selengkapnya',
  labelTutup = 'Ringkas lagi',
  awalTerbuka = false,
  memuat = false,
  nonaktif = false,
  galat,
}: {
  ringkasan: string;
  isi: React.ReactNode;
  labelBuka?: string;
  labelTutup?: string;
  awalTerbuka?: boolean;
  memuat?: boolean;
  nonaktif?: boolean;
  galat?: string;
}) {
  const { warna } = useTemaV2();
  const [terbuka, setTerbuka] = useState(awalTerbuka);
  const idIsi = useId();
  if (memuat) return <PlaceholderMemuat baris={2} label="Memuat ringkasan" />;
  return (
    <View style={s.wadah}>
      <Teks varian="badan">{ringkasan}</Teks>
      {galat ? (
        <PesanStatus jenis="galat">{galat}</PesanStatus>
      ) : (
        <Sentuh
          peran="button"
          label={terbuka ? labelTutup : labelBuka}
          terbuka={terbuka}
          kontrole={idIsi}
          nonaktif={nonaktif}
          onPress={() => setTerbuka((t) => !t)}
          gaya={({ ditekan, hover }) => [
            s.tombol,
            (ditekan || hover) && { backgroundColor: warna.permukaanLembut },
          ]}
        >
          <Teks varian="tombol" warna={nonaktif ? 'nonaktifTeks' : 'aksen'} garisBawah>
            {terbuka ? labelTutup : labelBuka}
          </Teks>
        </Sentuh>
      )}
      {terbuka ? (
        <View nativeID={idIsi} style={s.isi}>
          {typeof isi === 'string' ? <Teks varian="badan">{isi}</Teks> : isi}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wadah: { gap: ruang.r1 },
  isi: { gap: ruang.r1 },
  tombol: { alignSelf: 'flex-start', justifyContent: 'center', borderRadius: radius.kecil, paddingHorizontal: ruang.r1 },
});
