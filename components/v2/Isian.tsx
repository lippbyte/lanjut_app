import React, { useId, useState } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { garis, radius, ruang, tipografi, tipografiPoppins, ukuran } from '../../theme/v2';
import { useHurufV1, useTemaV2 } from '../../theme/v2/konteks';
import { Ikon } from './IkonV2';
import { PesanStatus } from './PesanStatus';
import { Sentuh } from './Sentuh';
import { Teks } from './Teks';

export type JenisIsian = 'teks' | 'namaPengguna' | 'email' | 'sandi' | 'sandiBaru' | 'kode';
export type RefTeksIsian = TextInput;

const PERILAKU: Record<JenisIsian, TextInputProps> = {
  teks: {},
  namaPengguna: { autoCapitalize: 'none', autoCorrect: false, spellCheck: false, autoComplete: 'username', textContentType: 'username' },
  email: { autoCapitalize: 'none', autoCorrect: false, spellCheck: false, keyboardType: 'email-address', autoComplete: 'email', textContentType: 'emailAddress' },
  sandi: { autoCapitalize: 'none', autoCorrect: false, spellCheck: false, secureTextEntry: true, autoComplete: 'current-password', textContentType: 'password' },
  sandiBaru: { autoCapitalize: 'none', autoCorrect: false, spellCheck: false, secureTextEntry: true, autoComplete: 'new-password', textContentType: 'newPassword' },
  kode: { autoCapitalize: 'none', autoCorrect: false, spellCheck: false, keyboardType: 'number-pad', autoComplete: 'one-time-code', textContentType: 'oneTimeCode', maxLength: 6 },
};

/**
 * Kolom isian v2 (LANJUT_030, disempurnakan LANJUT_051). Label tertulis (varian "label" agar
 * tidak merusak urutan heading), asosiasi aria-describedby penuh ke petunjuk dan galat, serta
 * tombol lihat/sembunyikan kata sandi yang aksesibel >= 44×44. Tanpa placeholder.
 */
export function Isian({
  label,
  nilai,
  onUbah,
  jenis = 'teks',
  petunjuk,
  galat,
  wajib = false,
  nonaktif = false,
  fokusAwal = false,
  onKirim,
  kunciKirim = 'next',
  maksPanjang,
  barisGanda = false,
  inputRef,
}: {
  label: string;
  nilai: string;
  onUbah: (teks: string) => void;
  jenis?: JenisIsian;
  petunjuk?: string;
  galat?: string;
  wajib?: boolean;
  nonaktif?: boolean;
  fokusAwal?: boolean;
  onKirim?: () => void;
  kunciKirim?: 'next' | 'go' | 'done' | 'send';
  maksPanjang?: number;
  barisGanda?: boolean;
  inputRef?: React.RefObject<TextInput | null>;
}) {
  const { mode, warna } = useTemaV2();
  const hurufV1 = useHurufV1();
  const [fokus, setFokus] = useState(false);
  const [sandiTerlihat, setSandiTerlihat] = useState(false);
  const idDasar = useId();
  const idLabel = `${idDasar}-label`;
  const idPetunjuk = `${idDasar}-petunjuk`;
  const idGalat = `${idDasar}-galat`;
  const adalahSandi = jenis === 'sandi' || jenis === 'sandiBaru';
  const deskripsiIds = [petunjuk ? idPetunjuk : null, galat ? idGalat : null].filter(Boolean).join(' ') || undefined;
  const web = Platform.OS === 'web';

  return (
    <View style={s.wadah}>
      <Teks varian="label" nativeID={idLabel} warna={nonaktif ? 'nonaktifTeks' : 'teks'}>
        {wajib ? `${label} (wajib)` : label}
      </Teks>
      {petunjuk ? (
        <Teks varian="keterangan" nativeID={idPetunjuk} warna={nonaktif ? 'nonaktifTeks' : 'teksSekunder'}>
          {petunjuk}
        </Teks>
      ) : null}
      <View
        style={StyleSheet.flatten([
          s.kotak,
          barisGanda && s.kolomGanda,
          { borderColor: warna.garisKontrol, backgroundColor: warna.permukaan },
          nonaktif && { backgroundColor: warna.nonaktifLatar, borderColor: warna.nonaktifLatar },
          fokus && !galat ? { borderColor: warna.fokus } : null,
          galat ? { borderColor: warna.galat } : null,
        ])}
      >
        <TextInput
          ref={inputRef}
          {...PERILAKU[jenis]}
          secureTextEntry={adalahSandi ? !sandiTerlihat : PERILAKU[jenis].secureTextEntry}
          value={nilai}
          onChangeText={onUbah}
          editable={!nonaktif}
          autoFocus={fokusAwal}
          multiline={barisGanda}
          textAlignVertical={barisGanda ? 'top' : 'center'}
          returnKeyType={kunciKirim}
          onSubmitEditing={barisGanda ? undefined : onKirim}
          maxLength={maksPanjang ?? PERILAKU[jenis].maxLength}
          onFocus={() => setFokus(true)}
          onBlur={() => setFokus(false)}
          accessibilityLabel={label}
          accessibilityHint={petunjuk}
          accessibilityState={{ disabled: nonaktif }}
          aria-labelledby={web ? idLabel : undefined}
          aria-describedby={web ? deskripsiIds : undefined}
          aria-required={web && wajib ? true : undefined}
          aria-disabled={nonaktif}
          aria-invalid={!!galat}
          keyboardAppearance={mode === 'gelap' ? 'dark' : 'light'}
          selectionColor={warna.aksen}
          style={StyleSheet.flatten([
            s.kolom,
            hurufV1 && tipografiPoppins.badan,
            barisGanda && s.kolomGanda,
            { color: nonaktif ? warna.nonaktifTeks : warna.teks },
          ])}
        />
        {adalahSandi ? (
          <Sentuh
            peran="button"
            label={sandiTerlihat ? `Sembunyikan ${label.toLowerCase()}` : `Tampilkan ${label.toLowerCase()}`}
            terpilih={sandiTerlihat}
            nonaktif={nonaktif}
            onPress={() => setSandiTerlihat((v) => !v)}
            gaya={({ ditekan, hover }) => [
              s.tombolSandi,
              (ditekan || hover) && { backgroundColor: warna.permukaanLembut },
            ]}
          >
            <Ikon
              nama={sandiTerlihat ? 'sembunyi' : 'lihat'}
              ukuran={ukuran.ikon}
              warna={nonaktif ? warna.nonaktifTeks : warna.teksSekunder}
            />
          </Sentuh>
        ) : null}
      </View>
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
  kotak: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.kecil,
    borderWidth: garis.fokus,
  },
  kolom: {
    ...tipografi.badan,
    flex: 1,
    minWidth: 0,
    minHeight: ukuran.sentuhMin,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r2,
  },
  kolomGanda: {
    minHeight: ukuran.sentuhMin + ukuran.kolomGandaMin,
  },
  tombolSandi: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ruang.r1,
    borderRadius: radius.kecil,
  },
});
