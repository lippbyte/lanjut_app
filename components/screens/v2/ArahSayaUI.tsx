import React, { useEffect, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Easing, Image, Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { elevasi, garis, gerak, keluargaHuruf, radius, ruang, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, PlaceholderMemuat, Sentuh, Teks, Tombol, type NamaIkonV2 } from '../../v2';

/**
 * Bagian tampilan layar Arah Saya dengan identitas v1 (restore v1, 15 Des 2026): kepala bergradasi
 * yang menyambung app bar, lembar putih bersudut bulat, kartu 24 pt lembut, maskot biru, huruf Poppins.
 * Murni presentasi: data, teks, dan aksi tetap dari ArahSayaV2 dan lib/arahSaya.ts.
 * Semua warna dari `useTemaV2()`, tidak ada HEX di berkas ini.
 */

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const KURVA = Easing.bezier(x1, y1, x2, y2);
/** Naik 8 pt dan memudar masuk; hanya opacity dan transform (standar EDILAKSO), mati saat "Kurangi gerakan". */
const JARAK_NAIK = 8;
const JEDA_BERURUT = 50;
const MAKS_BERURUT = 9;
const SKALA_TEKAN = 0.97;
const GUTTER = ruang.r2 + ruang.r1 / 2; // 20 pt, sama dengan v1 (spacing.gutter)

/**
 * Muncul bertahap: tiap bagian layar memudar masuk dan naik 8 pt dengan jeda 50 ms, paling banyak
 * 10 bagian pertama. Hanya saat pertama dipasang; tanpa gerak bila "Kurangi gerakan" menyala.
 */
export function Muncul({ urutan = 0, children }: { urutan?: number; children: React.ReactNode }) {
  const kurangiGerak = useKurangiGerak();
  const boleh = gerakBoleh(kurangiGerak);
  const nilai = useRef(new Animated.Value(boleh ? 0 : 1)).current;
  useEffect(() => {
    if (!boleh) {
      nilai.setValue(1);
      return;
    }
    const anim = Animated.timing(nilai, {
      toValue: 1,
      duration: gerak.durasi.standar,
      delay: Math.min(urutan, MAKS_BERURUT) * JEDA_BERURUT,
      easing: KURVA,
      useNativeDriver: NATIVE,
    });
    anim.start();
    return () => anim.stop();
    // Hanya saat dipasang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View
      style={{
        opacity: nilai,
        transform: [{ translateY: nilai.interpolate({ inputRange: [0, 1], outputRange: [JARAK_NAIK, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

/** Umpan tekan v1: sedikit mengecil dan meredup saat ditekan. Skala mati saat "Kurangi gerakan", redup tetap. */
export function useUmpanTekan(): (ditekan: boolean) => ViewStyle {
  const kurangiGerak = useKurangiGerak();
  return (ditekan) =>
    ditekan ? { opacity: 0.9, transform: gerakBoleh(kurangiGerak) ? [{ scale: SKALA_TEKAN }] : [] } : {};
}

/**
 * Kepala bergradasi (blue200 ke blue300 di mode terang). Mobile: menyambung app bar dan ditimpa
 * `LembarBeranda`. Tablet/desktop (ada sidebar, tanpa app bar): kartu bergradasi bersudut 24.
 */
export function KepalaBeranda({ mobile, children }: { mobile: boolean; children: React.ReactNode }) {
  const { warna } = useTemaV2();
  return (
    <LinearGradient
      colors={[warna.kepalaAtas, warna.kepalaBawah]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={mobile ? s.kepalaMobile : s.kepalaLebar}
    >
      {children}
    </LinearGradient>
  );
}

/** Lembar putih yang menimpa kepala sedalam radiusnya (v1: radius.lg). Di layar lebar hanya pembungkus isi. */
export function LembarBeranda({ mobile, children }: { mobile: boolean; children: React.ReactNode }) {
  const { warna } = useTemaV2();
  return <View style={mobile ? [s.lembar, { backgroundColor: warna.halaman }] : s.isiLebar}>{children}</View>;
}

/** Label kecil berhuruf kapital berjarak, seperti .seksi__judul v1. Dipakai hanya untuk satu kata pendek. */
export function Eyebrow({ children }: { children: string }) {
  return (
    <Teks varian="keterangan" warna="teksSekunder" gaya={s.eyebrow}>
      {children}
    </Teks>
  );
}

/** Batang progres bergaya v1 (bulat, pengisi menggeser lembut saat pertama tampil). Nilai selalu dibacakan lewat label teks. */
export function BilahProgres({ selesai, total, label }: { selesai: number; total: number; label: string }) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const target = total > 0 ? Math.min(1, Math.max(0, selesai / total)) : 0;
  const boleh = gerakBoleh(kurangiGerak);
  const isi = useRef(new Animated.Value(boleh ? 0 : target)).current;
  useEffect(() => {
    if (!boleh) {
      isi.setValue(target);
      return;
    }
    const anim = Animated.timing(isi, { toValue: target, duration: gerak.durasi.lambat, easing: KURVA, useNativeDriver: false });
    anim.start();
    return () => anim.stop();
  }, [boleh, target, isi]);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: total, now: selesai }}
      style={[s.batangLatar, { backgroundColor: warna.kerangka }]}
    >
      <Animated.View
        style={[s.batangIsi, { backgroundColor: warna.aksen, width: isi.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
      />
    </View>
  );
}

/**
 * Kartu Beranda: putih berbingkai tipis (isi milik siswa) atau biru lembut (aksi utama), sudut 24,
 * umpan tekan v1. `aksi="bulat"` menaruh tombol bundar aksen di kanan (isyarat aksi utama tanpa teks baru).
 */
export function KartuBeranda({
  varian = 'putih',
  label,
  petunjuk,
  onPress,
  ikon,
  aksi = 'panah',
  children,
}: {
  varian?: 'putih' | 'lembut';
  label: string;
  petunjuk?: string;
  onPress: () => void;
  ikon?: NamaIkonV2;
  aksi?: 'panah' | 'bulat';
  children: React.ReactNode;
}) {
  const { mode, warna } = useTemaV2();
  const umpan = useUmpanTekan();
  const latar = varian === 'lembut' ? warna.permukaanLembut : warna.halaman;
  return (
    <Sentuh
      peran="button"
      label={label}
      petunjuk={petunjuk}
      onPress={onPress}
      gaya={({ ditekan, hover }) => [
        s.kartu,
        varian === 'putih' && mode === 'terang' ? elevasi.angkat : null,
        { backgroundColor: hover && varian === 'putih' ? warna.permukaan : latar, borderColor: warna.garisHalus },
        umpan(ditekan),
      ]}
    >
      {ikon ? <Ikon nama={ikon} ukuran={ukuran.ikonBesar - ruang.r1} warna={warna.aksen} /> : null}
      <View style={s.isiKartu}>{children}</View>
      {aksi === 'bulat' ? (
        <View style={[s.bulat, { backgroundColor: warna.aksen }]}>
          <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.teksPadaAksen} bobot="bold" />
        </View>
      ) : (
        <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
      )}
    </Sentuh>
  );
}

/** Chip arah: pil lembut dengan panah aksen, umpan tekan v1. */
export function ChipArah({ label, onPress }: { label: string; onPress: () => void }) {
  const { warna } = useTemaV2();
  const umpan = useUmpanTekan();
  return (
    <Sentuh
      peran="button"
      label={label}
      onPress={onPress}
      gaya={({ ditekan, hover }) => [
        s.chip,
        { backgroundColor: ditekan || hover ? warna.brand : warna.permukaanLembut, borderColor: warna.garisHalus },
        umpan(ditekan),
      ]}
    >
      <Teks varian="badanKecil" warna="teks" gaya={s.chipTeks}>
        {label}
      </Teks>
      <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.aksen} />
    </Sentuh>
  );
}

/**
 * Keadaan kosong bergaya v1: maskot biru, judul, satu kalimat, satu tombol bundar. Maskot tetap di atas
 * lingkaran latarMaskot (keputusan PO 24 Nov) dan hanya hiasan (disembunyikan dari pembaca layar).
 */
export function KosongBeranda({ judul, teks, label, onPress }: { judul: string; teks: string; label: string; onPress: () => void }) {
  const { warna } = useTemaV2();
  return (
    <View style={[s.kosong, { backgroundColor: warna.permukaan, borderColor: warna.garisHalus }]}>
      <View
        style={[s.lingkaranMaskot, { backgroundColor: warna.latarMaskot }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        aria-hidden={Platform.OS === 'web' ? true : undefined}
      >
        <Image source={require('../../../assets/mascot-blue.png')} style={s.maskot} resizeMode="contain" accessible={false} />
      </View>
      <Teks varian="judulKecil" rata="center">
        {judul}
      </Teks>
      <Teks varian="badanKecil" warna="teksSekunder" rata="center">
        {teks}
      </Teks>
      <Tombol varian="utama" label={label} onPress={onPress} />
    </View>
  );
}

/**
 * Kerangka memuat yang meniru susunan layar (kartu tujuan, kartu langkah): bentuknya sama dengan isi
 * sebenarnya, jadi tidak ada lompatan tata letak saat data tiba. Denyutnya dari PlaceholderMemuat
 * (mati bila "Kurangi gerakan" menyala); pembaca layar mendengar "Memuat".
 */
export function KerangkaArahSaya({ label }: { label: string }) {
  const { warna } = useTemaV2();
  return (
    <View style={s.seksi}>
      <View style={[s.kartu, s.kartuKerangka, { backgroundColor: warna.halaman, borderColor: warna.garisHalus }]}>
        <PlaceholderMemuat baris={3} label={label} />
      </View>
      <View style={[s.kartu, s.kartuKerangka, { backgroundColor: warna.permukaanLembut, borderColor: warna.garisHalus }]}>
        <PlaceholderMemuat baris={2} label={label} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  kepalaMobile: {
    paddingHorizontal: GUTTER,
    paddingTop: ruang.r1,
    paddingBottom: ruang.r3 + radius.besar,
  },
  kepalaLebar: {
    paddingHorizontal: ruang.r3,
    paddingVertical: ruang.r3,
    borderRadius: radius.besar,
  },
  lembar: {
    marginTop: -radius.besar,
    paddingTop: ruang.r3,
    paddingHorizontal: GUTTER,
    paddingBottom: ruang.r4,
    borderTopLeftRadius: radius.besar,
    borderTopRightRadius: radius.besar,
    gap: ruang.r3,
    flexGrow: 1,
  },
  isiLebar: { gap: ruang.r3 },
  eyebrow: {
    fontFamily: keluargaHuruf.poppinsSedang,
    fontSize: ukuran.teksKecil,
    lineHeight: ukuran.barisKecil,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  seksi: { gap: ruang.r2 },
  kartu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    padding: GUTTER,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
  },
  kartuKerangka: { alignItems: 'stretch' },
  isiKartu: { flex: 1, minWidth: 0, gap: ruang.r1 },
  bulat: {
    width: ukuran.sentuhMin - ruang.r1 / 2,
    height: ukuran.sentuhMin - ruang.r1 / 2,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.pil,
    borderWidth: garis.tipis,
  },
  chipTeks: { flexShrink: 1 },
  batangLatar: { height: ruang.r1, borderRadius: radius.pil, overflow: 'hidden' },
  batangIsi: { height: ruang.r1, borderRadius: radius.pil },
  kosong: {
    alignItems: 'center',
    gap: ruang.r2,
    padding: ruang.r3,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
  },
  lingkaranMaskot: {
    width: ukuran.lingkaranIkon + ukuran.ikonBesar,
    height: ukuran.lingkaranIkon + ukuran.ikonBesar,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maskot: { width: ukuran.lingkaranIkon, height: ukuran.lingkaranIkon },
});
