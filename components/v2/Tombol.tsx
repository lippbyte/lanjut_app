import React from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { useKurangiGerak } from '../../hooks/useKurangiGerak';
import { garis, radius, ruang, type PeranWarna } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { PesanStatus } from './PesanStatus';
import { Sentuh } from './Sentuh';
import { Teks, type WarnaTeks } from './Teks';

export type VarianTombol = 'utama' | 'sekunder' | 'teks' | 'destruktif';

type Rupa = { latar: PeranWarna; latarTekan: PeranWarna; garis: PeranWarna; teks: WarnaTeks };

// Pasangan kontrasnya tercatat di theme/v2/warna.ts (PASANGAN).
// LANJUT_031b §2: tombol sekunder berlatar transparan dengan garis aksen; tautan/tombol teks bergaris bawah.
const RUPA: Record<VarianTombol, Rupa> = {
  utama: { latar: 'aksen', latarTekan: 'aksenTekan', garis: 'aksen', teks: 'teksPadaAksen' },
  sekunder: { latar: 'transparan', latarTekan: 'permukaanLembut', garis: 'aksen', teks: 'aksen' },
  teks: { latar: 'transparan', latarTekan: 'permukaanLembut', garis: 'transparan', teks: 'aksen' },
  destruktif: { latar: 'bahaya', latarTekan: 'bahayaTekan', garis: 'bahaya', teks: 'teksPadaBahaya' },
};
const RUPA_NONAKTIF: Rupa = { latar: 'nonaktifLatar', latarTekan: 'nonaktifLatar', garis: 'nonaktifLatar', teks: 'nonaktifTeks' };

/**
 * Tombol v2 (LANJUT_029, dua mode LANJUT_031b, disempurnakan LANJUT_051): satu tombol "utama" per layar,
 * varian "destruktif" konsisten, tetap mempertahankan fokus saat memuat, dan menghormati "Kurangi gerakan".
 */
export function Tombol({
  label,
  onPress,
  varian = 'utama',
  memuat = false,
  nonaktif = false,
  galat,
  penuh = false,
  petunjuk,
  terbuka,
  kontrole,
  dijelaskanOleh,
}: {
  label: string;
  onPress: () => void;
  varian?: VarianTombol;
  memuat?: boolean;
  nonaktif?: boolean;
  /** Kalimat galat terakhir dari aksi ini, mis. "Belum tersimpan. Coba lagi." */
  galat?: string;
  penuh?: boolean;
  petunjuk?: string;
  terbuka?: boolean;
  kontrole?: string;
  dijelaskanOleh?: string;
}) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const rupa = nonaktif ? RUPA_NONAKTIF : RUPA[varian];
  return (
    <View style={penuh ? s.penuh : s.pas}>
      <Sentuh
        peran="button"
        label={label}
        petunjuk={petunjuk}
        terbuka={terbuka}
        kontrole={kontrole}
        dijelaskanOleh={dijelaskanOleh}
        onPress={onPress}
        nonaktif={nonaktif}
        sibuk={memuat}
        // UX Refinement 02: tombol teks (tautan) tidak punya permukaan, jadi umpannya meredupkan teksnya, bukan kapsul berwarna.
        tekan={varian === 'teks' ? 'baris' : 'tombol'}
        lapisan={varian === 'utama' || varian === 'destruktif' ? 'padaAksen' : 'aksen'}
        // Tekan dijawab lapisan keadaan + skala di Sentuh; warna latar hanya berganti saat disorot (web), dan tidak untuk tautan.
        gaya={({ hover }) => [
          s.tombol,
          varian === 'teks' && s.tombolTeks,
          { backgroundColor: warna[hover && varian !== 'teks' ? rupa.latarTekan : rupa.latar], borderColor: warna[rupa.garis] },
          !!galat && !nonaktif && varian !== 'teks' && { borderColor: warna.galat, borderWidth: garis.fokus },
        ]}
      >
        {memuat ? (
          <View
            aria-hidden={Platform.OS === 'web' ? true : undefined}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {kurangiGerak ? (
              <Teks varian="tombol" warna={rupa.teks}>
                …
              </Teks>
            ) : (
              <ActivityIndicator color={warna[rupa.teks]} />
            )}
          </View>
        ) : null}
        <Teks varian="tombol" warna={rupa.teks} rata="center" garisBawah={varian === 'teks'} gaya={s.teksTombol}>
          {label}
        </Teks>
      </Sentuh>
      {galat ? <PesanStatus jenis="galat">{galat}</PesanStatus> : null}
    </View>
  );
}

const s = StyleSheet.create({
  pas: { alignSelf: 'flex-start', gap: ruang.r1 },
  penuh: { alignSelf: 'stretch', gap: ruang.r1 },
  tombol: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ruang.r1,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r3,
    borderRadius: radius.pil,
    borderWidth: garis.tipis,
  },
  tombolTeks: { paddingHorizontal: ruang.r2 },
  teksTombol: { flexShrink: 1 },
});
