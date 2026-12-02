import React, { useId } from 'react';
import { StyleSheet, View } from 'react-native';

import { garis, radius, ruang, ukuran } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { Ikon } from './IkonV2';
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
        gaya={({ ditekan, hover }) => [s.baris, (ditekan || hover) && { backgroundColor: warna.permukaanLembut }]}
      >
        <View
          style={StyleSheet.flatten([
            s.kotak,
            { borderColor: nonaktif ? warna.nonaktifTeks : warna.garisKontrol },
            dicentang && !nonaktif && { backgroundColor: warna.aksen, borderColor: warna.aksen },
            dicentang && nonaktif && { backgroundColor: warna.nonaktifLatar, borderColor: warna.nonaktifTeks },
            !!galat && !dicentang && { borderColor: warna.galat },
          ])}
        >
          {dicentang ? <Ikon nama="centang" ukuran={ukuran.ikonCentang} warna={nonaktif ? warna.nonaktifTeks : warna.teksPadaAksen} /> : null}
        </View>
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

const TANDA = ukuran.ikon + garis.fokus * 2;

const s = StyleSheet.create({
  wadah: { gap: ruang.r1 },
  baris: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2, paddingVertical: ruang.r1, borderRadius: radius.kecil },
  kotak: {
    width: TANDA,
    height: TANDA,
    borderRadius: radius.kecil,
    borderWidth: garis.fokus,
    alignItems: 'center',
    justifyContent: 'center',
  },
  isi: { flex: 1, minWidth: 0 },
});
