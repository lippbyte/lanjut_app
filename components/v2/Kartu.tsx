import React, { useId } from 'react';
import { StyleSheet, View } from 'react-native';

import { elevasi, garis, radius, ruang, ukuran, type PeranWarna } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { Ikon } from './IkonV2';
import { PesanStatus } from './PesanStatus';
import { PlaceholderMemuat } from './PlaceholderMemuat';
import { Sentuh } from './Sentuh';
import { Teks } from './Teks';

export type VarianKartu = 'biasa' | 'lembut' | 'brand';

const LATAR: Record<VarianKartu, PeranWarna> = { biasa: 'permukaan', lembut: 'permukaanLembut', brand: 'brand' };

/**
 * Kartu v2 (LANJUT_029, disempurnakan LANJUT_051): mendukung `varianJudul` agar tidak melompati H2,
 * serta menghubungkan `keterangan` dan `galat` via `aria-describedby` pada kartu yang dapat ditekan.
 */
export function Kartu({
  judul,
  keterangan,
  varian = 'biasa',
  varianJudul = 'judulKecil',
  onPress,
  labelAksi,
  memuat = false,
  nonaktif = false,
  galat,
  sorot = false,
  children,
}: {
  judul?: string;
  keterangan?: string;
  varian?: VarianKartu;
  varianJudul?: 'h2' | 'judulKecil' | 'label';
  onPress?: () => void;
  /** Label untuk pembaca layar bila berbeda dari judul. */
  labelAksi?: string;
  memuat?: boolean;
  nonaktif?: boolean;
  galat?: string;
  /** Garis aksen tebal untuk satu aksi utama di layar; berlaku di terang dan gelap (varian brand gelap hampir sama dengan permukaan). */
  sorot?: boolean;
  children?: React.ReactNode;
}) {
  const { mode, warna } = useTemaV2();
  const idDasar = useId();
  const idKet = `${idDasar}-ket`;
  const idGalat = `${idDasar}-galat`;
  const dijelaskanOleh = [keterangan ? idKet : null, galat ? idGalat : null].filter(Boolean).join(' ') || undefined;
  const warnaKeterangan = nonaktif ? 'nonaktifTeks' : varian === 'brand' ? 'teks' : 'teksSekunder';
  const isi = memuat ? (
    <PlaceholderMemuat baris={2} label={judul ? `Memuat ${judul}` : 'Memuat'} />
  ) : (
    <View style={s.isi}>
      {judul ? (
        <Teks varian={varianJudul} warna={nonaktif ? 'nonaktifTeks' : 'teks'}>
          {judul}
        </Teks>
      ) : null}
      {keterangan ? (
        <Teks varian="badanKecil" nativeID={idKet} warna={warnaKeterangan}>
          {keterangan}
        </Teks>
      ) : null}
      {children}
      {galat ? (
        <PesanStatus jenis="galat" berlatar nativeID={idGalat}>
          {galat}
        </PesanStatus>
      ) : null}
    </View>
  );
  const latar = warna[nonaktif ? 'nonaktifLatar' : LATAR[varian]];
  const bayangan = mode === 'terang' && !nonaktif ? elevasi.angkat : elevasi.datar;

  if (!onPress || memuat) {
    return (
      <View style={StyleSheet.flatten([s.kartu, bayangan, { borderColor: warna.garisHalus, backgroundColor: latar }])}>
        {isi}
      </View>
    );
  }
  return (
    <Sentuh
      peran="button"
      label={labelAksi ?? judul ?? 'Buka'}
      petunjuk={keterangan}
      dijelaskanOleh={dijelaskanOleh}
      tidakSah={!!galat}
      onPress={onPress}
      nonaktif={nonaktif}
      gaya={({ ditekan, hover }) => [
        s.kartu,
        s.baris,
        bayangan,
        sorot && !nonaktif ? { borderWidth: garis.fokus } : null,
        {
          borderColor: (hover || sorot) && !nonaktif ? warna.aksen : warna.garisHalus,
          backgroundColor: (ditekan || hover) && !nonaktif ? (varian === 'lembut' ? warna.permukaan : warna.permukaanLembut) : latar,
        },
      ]}
    >
      {isi}
      <Ikon
        nama="panah"
        ukuran={ukuran.ikon}
        warna={nonaktif ? warna.nonaktifTeks : varian === 'brand' ? warna.teks : warna.teksSekunder}
      />
    </Sentuh>
  );
}

const s = StyleSheet.create({
  kartu: {
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    padding: ruang.r2,
  },
  baris: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2 },
  isi: { flex: 1, minWidth: 0, gap: ruang.r1 },
});
