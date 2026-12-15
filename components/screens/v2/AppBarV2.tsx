import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, View } from 'react-native';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { TEKS_ARAH_SAYA } from '../../../lib/arahSaya';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { elevasi, garis, gerak, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Sentuh, Teks } from '../../v2';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const GUTTER = ruang.r2 + ruang.r1 / 2; // 20 pt, sama dengan v1
const SKALA_TEKAN = 0.97;

/**
 * App bar mobile bergaya v1 (restore v1, 15 Des 2026): maskot kiri, wordmark tengah, profil kanan di atas
 * biru muda; halaman anak mendapat baris judul putih dengan tombol kembali di bawahnya (.pagebar v1).
 * `menyatu`: tanpa garis dan bayangan bawah, supaya menyambung kepala bergradasi Arah Saya.
 * Wordmark putih di atas biru muda adalah apa adanya v1; logo dikecualikan dari ambang kontras teks.
 */
export function AppBarV2({
  top,
  judulAnak,
  menyatu,
  diAreaAkun,
  labelAkun,
  onAkun,
  onKembali,
}: {
  top: number;
  judulAnak: string | null | undefined;
  menyatu: boolean;
  diAreaAkun: boolean;
  labelAkun: string;
  onAkun: () => void;
  onKembali: () => void;
}) {
  const { mode, warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const boleh = gerakBoleh(kurangiGerak);
  return (
    <GayaHurufV1>
      <View
        role={Platform.OS === 'web' ? ('banner' as any) : undefined}
        style={[
          s.bar,
          { backgroundColor: warna.kepalaAtas, paddingTop: top + ruang.r1 },
          !menyatu && [s.barGaris, { borderBottomColor: warna.garisHalus }],
        ]}
      >
        <View style={s.baris}>
          <View
            style={s.sisi}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            aria-hidden={Platform.OS === 'web' ? true : undefined}
          >
            <Image
              source={mode === 'gelap' ? require('../../../assets/mascot-white.png') : require('../../../assets/mascot-blue.png')}
              style={s.maskot}
              resizeMode="contain"
              accessible={false}
            />
          </View>
          {/* [PERLU DIKONFIRMASI]: aset resmi hanya punya wordmark putih (tidak ada varian gelap), jadi diberi bidang navy badgeLogo (opsi D PO). Mode gelap: bidang transparan karena bar sudah navy. */}
          <View style={[s.wordmarkBidang, { backgroundColor: warna.badgeLogo }]}>
            <Image
              source={require('../../../assets/lanjut-wordmark.png')}
              style={s.wordmark}
              resizeMode="contain"
              accessibilityLabel="LANJUT"
            />
          </View>
          <Sentuh
            peran="link"
            label={labelAkun}
            saatIni={diAreaAkun}
            onPress={onAkun}
            gaya={({ ditekan, hover }) => [
              s.profil,
              {
                backgroundColor: diAreaAkun ? warna.aksen : ditekan || hover ? warna.permukaanLembut : warna.halaman,
              },
              ditekan ? { opacity: 0.9, transform: boleh ? [{ scale: SKALA_TEKAN }] : [] } : null,
            ]}
          >
            <Ikon
              nama="profil"
              ukuran={ukuran.ikon}
              warna={diAreaAkun ? warna.teksPadaAksen : warna.aksen}
              bobot={diAreaAkun ? 'fill' : 'regular'}
            />
          </Sentuh>
        </View>
      </View>

      {judulAnak ? (
        <View style={[s.barHalaman, { backgroundColor: warna.halaman, borderBottomColor: warna.garisHalus }]}>
          <View style={s.barisHalaman}>
            <Sentuh
              peran="button"
              label={TEKS_ARAH_SAYA.kembali}
              onPress={onKembali}
              gaya={({ ditekan, hover }) => [s.kembali, (ditekan || hover) && { backgroundColor: warna.permukaanLembut }]}
            >
              <Ikon nama="kembali" ukuran={ukuran.ikon} warna={warna.teks} />
            </Sentuh>
            <Teks varian="label" baris={1} gaya={s.judulHalaman}>
              {judulAnak}
            </Teks>
          </View>
        </View>
      ) : null}
    </GayaHurufV1>
  );
}

/** Menaikkan dan memudarkan isi halaman setiap rute berganti; nilai 0 ke 1, mati lewat pemanggil bila gerak dikurangi. */
export function useTransisiHalaman(kunci: string): Animated.Value {
  const kurangiGerak = useKurangiGerak();
  const nilai = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!gerakBoleh(kurangiGerak)) {
      nilai.setValue(1);
      return;
    }
    nilai.setValue(0);
    const anim = Animated.timing(nilai, {
      toValue: 1,
      duration: gerak.durasi.standar,
      easing: Easing.bezier(x1, y1, x2, y2),
      useNativeDriver: NATIVE,
    });
    anim.start();
    return () => anim.stop();
    // Hanya saat layar atau tab berganti.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);
  return nilai;
}

const s = StyleSheet.create({
  bar: { paddingBottom: ruang.r1, paddingHorizontal: GUTTER },
  barGaris: { borderBottomWidth: garis.tipis, ...elevasi.angkat, zIndex: 2 },
  baris: {
    minHeight: ukuran.sentuhMin,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  sisi: { width: ukuran.sentuhMin, height: ukuran.sentuhMin, alignItems: 'center', justifyContent: 'center' },
  maskot: { width: ukuran.ikonBesar, height: ukuran.ikonBesar },
  wordmarkBidang: {
    borderRadius: radius.sedang,
    paddingHorizontal: ruang.r1 + ruang.r1 / 2,
    paddingVertical: ruang.r1 / 2,
  },
  // 96 x 32 pt, mendekati wordmark app bar v1 (93 x 32).
  wordmark: { height: ukuran.ikonBesar, width: ukuran.lingkaranIkon + ukuran.ikonBesar },
  profil: {
    width: ukuran.sentuhMin,
    height: ukuran.sentuhMin,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barHalaman: { borderBottomWidth: garis.tipis, paddingHorizontal: GUTTER, paddingVertical: ruang.r1 / 2 },
  barisHalaman: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  kembali: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pil,
    marginLeft: -ruang.r1 - ruang.r1 / 2,
  },
  judulHalaman: { flex: 1 },
});
