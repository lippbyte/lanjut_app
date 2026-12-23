import React, { useId } from 'react';
import { StyleSheet, View } from 'react-native';

import { garis, ruang, ukuran } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { Ikon } from './IkonV2';
import { PesanStatus } from './PesanStatus';
import { PlaceholderMemuat } from './PlaceholderMemuat';
import { Sentuh } from './Sentuh';
import { Teks } from './Teks';

/**
 * Baris daftar v2 (LANJUT_029, disempurnakan LANJUT_051): keterangan & galat terhubung
 * lewat aria-describedby agar terbaca oleh screen reader dan teks panjang tidak meluber.
 */
export function BarisDaftar({
  judul,
  keterangan,
  nilai,
  onPress,
  peran = 'link',
  memuat = false,
  nonaktif = false,
  galat,
  pemisah = true,
}: {
  judul: string;
  keterangan?: string;
  nilai?: string;
  onPress: () => void;
  peran?: 'link' | 'button';
  memuat?: boolean;
  nonaktif?: boolean;
  galat?: string;
  pemisah?: boolean;
}) {
  const { warna } = useTemaV2();
  const idDasar = useId();
  const idKet = `${idDasar}-ket`;
  const idGalat = `${idDasar}-galat`;
  const dijelaskanOleh = [keterangan ? idKet : null, galat ? idGalat : null].filter(Boolean).join(' ') || undefined;
  const gayaPemisah = { borderBottomWidth: garis.tipis, borderBottomColor: warna.garisHalus };

  if (memuat) {
    return (
      <View style={StyleSheet.flatten([s.baris, pemisah && gayaPemisah])}>
        <View style={s.isi}>
          <PlaceholderMemuat baris={1} label={`Memuat ${judul}`} />
        </View>
      </View>
    );
  }
  const warnaUtama = nonaktif ? 'nonaktifTeks' : 'teks';
  const warnaKedua = nonaktif ? 'nonaktifTeks' : 'teksSekunder';
  return (
    <View style={pemisah ? gayaPemisah : undefined}>
      <Sentuh
        peran={peran}
        label={nilai ? `${judul}, ${nilai}` : judul}
        petunjuk={keterangan}
        dijelaskanOleh={dijelaskanOleh}
        tidakSah={!!galat}
        onPress={onPress}
        nonaktif={nonaktif}
        tekan="baris"
        gaya={() => s.baris}
      >
        <View style={s.isi}>
          <Teks varian="badan" warna={warnaUtama}>
            {judul}
          </Teks>
          {keterangan ? (
            <Teks varian="keterangan" nativeID={idKet} warna={warnaKedua}>
              {keterangan}
            </Teks>
          ) : null}
        </View>
        {nilai ? (
          <Teks varian="badanKecil" warna={warnaKedua} gaya={s.nilai}>
            {nilai}
          </Teks>
        ) : null}
        <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna[warnaKedua]} />
      </Sentuh>
      {galat ? (
        <View style={s.galat}>
          <PesanStatus jenis="galat" nativeID={idGalat}>
            {galat}
          </PesanStatus>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  // UX Refinement 02: baris tidak punya permukaan, jadi umpannya meredupkan isi (Sentuh `baris`), bukan kapsul
  // berwarna yang menjorok dari tepi. Isi sejajar tepi 16 pt.
  baris: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.tepi,
  },
  isi: { flex: 1, minWidth: 0 },
  nilai: { flexShrink: 1 },
  galat: { paddingHorizontal: ruang.tepi, paddingBottom: ruang.r1 },
});
