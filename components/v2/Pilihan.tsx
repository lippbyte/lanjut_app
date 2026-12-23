import React, { useId } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { BELUM_TAHU, teksStatusPilihan, ubahPilihan, type ModePilihan } from '../../lib/pilihan';
import { garis, radius, ruang } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { KotakCentang } from './KotakCentang';
import { PesanStatus } from './PesanStatus';
import { PlaceholderMemuat } from './PlaceholderMemuat';
import { Sentuh } from './Sentuh';
import { Teks } from './Teks';

export type OpsiPilihan = { nilai: string; label: string; keterangan?: string };

/**
 * Pilihan v2 (LANJUT_029, dua mode + Phosphor LANJUT_031b, disempurnakan LANJUT_051):
 * satu (radio dengan roving tabIndex) atau banyak (checkbox dalam group), dengan status tertulis & dibacakan.
 */
export function Pilihan({
  judul,
  opsi,
  mode,
  terpilih,
  onUbah,
  belumTahu,
  memuat = false,
  nonaktif = false,
  galat,
  judulTersembunyi = false,
}: {
  /** Judul pertanyaan; selalu menjadi label kelompok untuk pembaca layar. */
  judul: string;
  /** LANJUT_030: judul sudah tertulis di HeaderLayar, jadi tidak ditulis dua kali. */
  judulTersembunyi?: boolean;
  opsi: readonly OpsiPilihan[];
  mode: ModePilihan;
  terpilih: readonly string[];
  onUbah: (berikut: string[]) => void;
  /** Label opsi "belum tahu"; kosongkan untuk menyembunyikannya. */
  belumTahu?: string;
  memuat?: boolean;
  nonaktif?: boolean;
  galat?: string;
}) {
  const { warna } = useTemaV2();
  const idDasar = useId();
  const idGalat = `${idDasar}-galat`;
  const semua = belumTahu ? [...opsi, { nilai: BELUM_TAHU, label: belumTahu }] : opsi;
  const web = Platform.OS === 'web';
  const adaRadioTerpilih = mode === 'satu' && semua.some((o) => terpilih.includes(o.nilai));

  return (
    <View
      style={s.wadah}
      role={web && mode !== 'satu' ? 'group' : undefined}
      accessibilityRole={mode === 'satu' ? 'radiogroup' : undefined}
      accessibilityLabel={judul}
      aria-describedby={web && galat ? idGalat : undefined}
    >
      {judulTersembunyi ? null : <Teks varian="label">{judul}</Teks>}
      <Teks varian="keterangan" warna="teksSekunder">
        {`${mode === 'satu' ? 'Pilih satu' : 'Boleh pilih lebih dari satu'} · ${teksStatusPilihan(terpilih.length, mode)}`}
      </Teks>
      {memuat ? (
        <PlaceholderMemuat baris={semua.length || 3} label={`Memuat pilihan ${judul}`} />
      ) : (
        semua.map((o, idx) => {
          const pilih = terpilih.includes(o.nilai);
          const idKet = `${idDasar}-ket-${idx}`;
          const dijelaskan = [o.keterangan ? idKet : null, galat ? idGalat : null].filter(Boolean).join(' ') || undefined;
          const rovingTab = mode === 'satu' ? (pilih || (!adaRadioTerpilih && idx === 0) ? 0 : -1) : undefined;
          return (
            <Sentuh
              key={o.nilai}
              peran={mode === 'satu' ? 'radio' : 'checkbox'}
              label={o.label}
              petunjuk={o.keterangan}
              dijelaskanOleh={dijelaskan}
              tidakSah={!!galat}
              tabIndexWeb={rovingTab}
              dicentang={pilih}
              terpilih={mode === 'satu' ? pilih : undefined}
              nonaktif={nonaktif}
              onPress={() => onUbah(ubahPilihan(terpilih, o.nilai, mode))}
              tekan="kartu"
              gaya={({ hover }) => [
                s.opsi,
                { borderColor: warna.garisKontrol, backgroundColor: warna.permukaan },
                o.nilai === BELUM_TAHU && s.opsiBelumTahu,
                nonaktif
                  ? { backgroundColor: warna.nonaktifLatar, borderColor: warna.nonaktifLatar }
                  : pilih
                    ? { backgroundColor: warna.permukaanLembut, borderColor: warna.aksen }
                    : hover
                      ? { backgroundColor: warna.permukaanLembut, borderColor: warna.aksen }
                      : null,
                !!galat && !nonaktif && !pilih && { borderColor: warna.galat },
              ]}
            >
              <KotakCentang dicentang={pilih} bulat={mode === 'satu'} nonaktif={nonaktif} />
              <View style={s.isi}>
                <Teks varian="badan" warna={nonaktif ? 'nonaktifTeks' : 'teks'}>
                  {o.label}
                </Teks>
                {o.keterangan ? (
                  <Teks varian="keterangan" nativeID={idKet} warna={nonaktif ? 'nonaktifTeks' : 'teksSekunder'}>
                    {o.keterangan}
                  </Teks>
                ) : null}
              </View>
            </Sentuh>
          );
        })
      )}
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
  opsi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r2,
    borderRadius: radius.kecil,
    borderWidth: garis.fokus,
  },
  // "Belum tahu" sedikit terpisah dari opsi isi supaya terbaca sebagai jawaban tersendiri.
  opsiBelumTahu: { marginTop: ruang.r1 },
  isi: { flex: 1, minWidth: 0 },
});
