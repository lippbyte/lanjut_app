import React, { useId } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, ruang } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { KotakCentang } from './KotakCentang';
import { PesanStatus } from './PesanStatus';
import { Sentuh } from './Sentuh';
import { Teks } from './Teks';

/**
 * Kotak centang tunggal v2 (LANJUT_030, disempurnakan LANJUT_051), mis. "Tetap masuk di perangkat ini"
 * dan persetujuan kebijakan. Tercentang ditandai bentuk & warna, keterangan dan galat ditautkan via
 * aria-describedby agar dibacakan penuh oleh screen reader Web maupun native.
 */
export function Centang({
  label,
  keterangan,
  dicentang,
  onUbah,
  nonaktif = false,
  galat,
}: {
  label: string;
  keterangan?: string;
  dicentang: boolean;
  onUbah: (berikut: boolean) => void;
  nonaktif?: boolean;
  galat?: string;
}) {
  const { warna } = useTemaV2();
  const idDasar = useId();
  const idKet = `${idDasar}-ket`;
  const idGalat = `${idDasar}-galat`;
  const dijelaskanOleh = [keterangan ? idKet : null, galat ? idGalat : null].filter(Boolean).join(' ') || undefined;

  return (
    <View style={s.wadah}>
      <Sentuh
        peran="checkbox"
        label={label}
        petunjuk={keterangan}
        dijelaskanOleh={dijelaskanOleh}
        tidakSah={!!galat}
        dicentang={dicentang}
        nonaktif={nonaktif}
        onPress={() => onUbah(!dicentang)}
        tekan="baris"
        gaya={() => s.baris}
      >
        <KotakCentang dicentang={dicentang} nonaktif={nonaktif} galat={!!galat} />
        <View style={s.isi}>
          <Teks varian="badan" warna={nonaktif ? 'nonaktifTeks' : 'teks'}>
            {label}
          </Teks>
          {keterangan ? (
            <Teks varian="keterangan" nativeID={idKet} warna={nonaktif ? 'nonaktifTeks' : 'teksSekunder'}>
              {keterangan}
            </Teks>
          ) : null}
        </View>
      </Sentuh>
      {galat ? (
        <PesanStatus jenis="galat" nativeID={idGalat}>
          {galat}
        </PesanStatus>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wadah: { gap: ruang.r1 },
  baris: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2, paddingVertical: ruang.r1, borderRadius: radius.kecil },
  isi: { flex: 1, minWidth: 0 },
});
