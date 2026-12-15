import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, BackHandler, Easing, Image, Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G } from 'react-native-svg';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { TEKS_MASKOT, type PesanMaskot } from '../../../lib/maskotArah';
import { elevasi, garis, gerak, keluargaHuruf, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, PlaceholderMemuat, Sentuh, Teks, Tombol, type NamaIkonV2 } from '../../v2';

/**
 * Bagian tampilan layar Arah Saya, identitas Living Companion di atas baseline v1 (LANJUT-UI-REDESIGN-01, Fase 1):
 * kepala bergradasi dengan sapaan hero dan maskot pendamping, lembar bersudut 28, kartu isi 24, satu kartu aksi
 * utama berwarna penuh, ubin pintu, dan awan dekoratif sementara. Murni presentasi: data, teks, dan aksi tetap
 * dari ArahSayaV2 dan lib/arahSaya.ts. Semua warna dari `useTemaV2()`, tidak ada HEX di berkas ini.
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
// Dekorasi sementara (bukan ilustrasi final): ukuran kotak SVG awan.
const AWAN_LEBAR = 156;
const AWAN_TINGGI = 64;
const IKON_LABEL = ukuran.ikon - ruang.r1 / 2; // 16 pt, ikon di baris label kartu aksi utama
const EKOR = ruang.r2 - ruang.r1 / 2; // 12 pt, sisi ekor gelembung maskot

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
 * Awan dekoratif sementara di kepala (bentuk vektor dari palet tema, bukan ilustrasi final; aset ilustrasi resmi
 * belum ada). Tersembunyi dari pembaca layar, tidak menangkap sentuhan, mudah dicabut tanpa mengubah tata letak.
 */
function Awan() {
  const { mode, warna } = useTemaV2();
  const isi = mode === 'terang' ? warna.halaman : warna.garisHalus;
  return (
    <View
      style={s.awan}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden={Platform.OS === 'web' ? true : undefined}
    >
      <Svg width={AWAN_LEBAR} height={AWAN_TINGGI} viewBox="0 0 156 64">
        <G fill={isi} opacity={0.5}>
          <Ellipse cx={42} cy={46} rx={38} ry={15} />
          <Circle cx={74} cy={32} r={24} />
          <Circle cx={106} cy={38} r={19} />
          <Ellipse cx={112} cy={48} rx={36} ry={13} />
        </G>
      </Svg>
    </View>
  );
}

/**
 * Kepala bergradasi: dari warna app bar (`kepalaAtas`) ke langit pucat (`kepalaBerandaBawah`, redesain 01C) di mode
 * terang; mode gelap tidak berubah. Mobile: menyambung app bar dan ditimpa
 * `LembarBeranda`. Tablet/desktop (ada sidebar, tanpa app bar): kartu bergradasi bersudut 28.
 * `kompak` (layar pendek) merapatkan bantalan bawah supaya aksi utama tetap terlihat di atas bilah tab.
 */
export function KepalaBeranda({ mobile, kompak = false, children }: { mobile: boolean; kompak?: boolean; children: React.ReactNode }) {
  const { warna } = useTemaV2();
  return (
    <LinearGradient
      colors={[warna.kepalaAtas, warna.kepalaBerandaBawah]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={mobile ? [s.kepalaMobile, kompak ? s.kepalaKompak : null] : s.kepalaLebar}
    >
      <Awan />
      {children}
    </LinearGradient>
  );
}

/** Lembar putih yang menimpa kepala sedalam radiusnya (radius.hero). Di layar lebar hanya pembungkus isi. */
export function LembarBeranda({ mobile, kompak = false, children }: { mobile: boolean; kompak?: boolean; children: React.ReactNode }) {
  const { warna } = useTemaV2();
  return (
    <View style={mobile ? [s.lembar, kompak ? s.lembarKompak : null, { backgroundColor: warna.halaman }] : s.isiLebar}>{children}</View>
  );
}

/** Label kecil di atas isi kartu atau seksi: huruf biasa seperti acuan Living Companion. Dipakai hanya untuk satu kata pendek. */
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
 * Kartu Beranda: putih berbingkai tipis (isi milik siswa), biru lembut, atau `utama` (satu-satunya kartu berwarna
 * penuh di layar: gradasi aksen, teks `teksPadaAksen`, tombol bundar di kanan). Sudut isi 24, hero 28, umpan tekan v1.
 * `aksi="bulat"` pada varian non-utama menaruh tombol bundar aksen di kanan.
 */
export function KartuBeranda({
  varian = 'putih',
  label,
  petunjuk,
  onPress,
  ikon,
  aksi = 'panah',
  kompak = false,
  bawah,
  children,
}: {
  varian?: 'putih' | 'lembut' | 'utama';
  label: string;
  petunjuk?: string;
  onPress: () => void;
  ikon?: NamaIkonV2;
  aksi?: 'panah' | 'bulat';
  /** Layar pendek: bantalan vertikal kartu utama dirapatkan supaya seluruh kartu tetap di atas bilah tab. */
  kompak?: boolean;
  /** Baris selebar kartu di bawah ikon, isi, dan panah (varian non-utama), mis. batang progres tujuan. */
  bawah?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { mode, warna } = useTemaV2();
  const umpan = useUmpanTekan();
  if (varian === 'utama') {
    return (
      <Sentuh
        peran="button"
        label={label}
        petunjuk={petunjuk}
        onPress={onPress}
        gaya={({ ditekan }) => [s.kartuUtama, mode === 'terang' ? elevasi.angkat : null, umpan(ditekan)]}
      >
        <LinearGradient
          colors={[warna.aksen, warna.aksenTekan]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[s.kartuUtamaIsi, kompak ? s.kartuUtamaKompak : null]}
        >
          <View style={s.isiKartu}>{children}</View>
          <View style={[s.bulat, { backgroundColor: warna.teksPadaAksen }]}>
            <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.aksen} bobot="bold" />
          </View>
        </LinearGradient>
      </Sentuh>
    );
  }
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
      <View style={s.barisKartu}>
        {ikon ? <Ikon nama={ikon} ukuran={ukuran.ikonBesar - ruang.r1} warna={warna.aksen} /> : null}
        <View style={s.isiKartu}>{children}</View>
        {aksi === 'bulat' ? (
          <View style={[s.bulat, { backgroundColor: warna.aksen }]}>
            <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.teksPadaAksen} bobot="bold" />
          </View>
        ) : (
          <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
        )}
      </View>
      {bawah}
    </Sentuh>
  );
}

/** Baris label di dalam kartu utama: ikon kecil dan satu frasa pendek, huruf biasa (bukan kapital). */
export function LabelKartuUtama({ ikon, children }: { ikon: NamaIkonV2; children: string }) {
  const { warna } = useTemaV2();
  return (
    <View style={s.labelUtama}>
      <Ikon nama={ikon} ukuran={IKON_LABEL} warna={warna.teksPadaAksen} />
      <Teks varian="keterangan" warna="teksPadaAksen">
        {children}
      </Teks>
    </View>
  );
}

/** Ubin pintu: ikon di lingkaran lembut, judul, satu baris keterangan. Satu ketukan, target di atas 48 pt. */
export function UbinPintas({ ikon, judul, keterangan, onPress }: { ikon: NamaIkonV2; judul: string; keterangan: string; onPress: () => void }) {
  const { mode, warna } = useTemaV2();
  const umpan = useUmpanTekan();
  return (
    <Sentuh
      peran="button"
      label={judul}
      petunjuk={keterangan}
      onPress={onPress}
      gaya={({ ditekan, hover }) => [
        s.ubin,
        mode === 'terang' ? elevasi.angkat : null,
        { backgroundColor: hover ? warna.permukaan : warna.halaman, borderColor: warna.garisHalus },
        umpan(ditekan),
      ]}
    >
      <View style={[s.ubinIkon, { backgroundColor: warna.permukaanLembut }]}>
        <Ikon nama={ikon} ukuran={ukuran.ikonBesar - ruang.r1} warna={warna.aksen} />
      </View>
      <Teks varian="judulKecil" rata="center">
        {judul}
      </Teks>
      <Teks varian="keterangan" warna="teksSekunder" rata="center">
        {keterangan}
      </Teks>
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

// Satu denyut cincin sekali per sesi aplikasi: isyarat bahwa maskot bisa diketuk. Tidak berulang.
let SUDAH_BERDENYUT = false;
function useDenyutSekali(aktif: boolean, boleh: boolean): Animated.Value {
  const nilai = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!aktif || !boleh || SUDAH_BERDENYUT) return;
    SUDAH_BERDENYUT = true;
    const anim = Animated.timing(nilai, { toValue: 1, duration: gerak.durasi.lambat * 2, easing: KURVA, useNativeDriver: NATIVE });
    anim.start();
    return () => anim.stop();
  }, [aktif, boleh, nilai]);
  return nilai;
}

const ID_TOMBOL_MASKOT = 'tombol-maskot-pendamping';

/**
 * Keadaan buka-tutup panel pengaturan maskot. Panel menutup lewat tombolnya, Escape (web), atau tombol kembali
 * Android; setelah ditutup fokus papan ketik kembali ke maskot supaya pengguna tidak kehilangan tempat.
 */
export function usePanelMaskot() {
  const [terbuka, setTerbuka] = useState(false);
  const tutup = useCallback(() => {
    setTerbuka(false);
    if (Platform.OS === 'web') (globalThis as any).document?.getElementById(ID_TOMBOL_MASKOT)?.focus?.();
  }, []);
  useEffect(() => {
    if (!terbuka) return;
    if (Platform.OS === 'web') {
      const doc = (globalThis as any).document;
      const saatTombol = (e: { key?: string }) => {
        if (e.key === 'Escape') tutup();
      };
      doc?.addEventListener('keydown', saatTombol);
      return () => doc?.removeEventListener('keydown', saatTombol);
    }
    const langganan = BackHandler.addEventListener('hardwareBackPress', () => {
      tutup();
      return true;
    });
    return () => langganan.remove();
  }, [terbuka, tutup]);
  return { terbuka, tutup, ubah: (buka: boolean) => (buka ? setTerbuka(true) : tutup()) };
}

/**
 * Maskot pendamping: maskot resmi (garis putih) di lingkaran navy, dengan satu gelembung petunjuk di
 * sebelahnya. Bukan obrolan: tidak ada kolom ketik, tidak ada balasan. Maskot adalah tombol: ketukan membuka
 * `PanelMaskot` (pengaturan petunjuk, lapisan mengambang di bawahnya); gelembung punya tombol tutup. Tinggi baris
 * tetap, jadi gelembung dan panel tidak menggeser kartu di bawahnya. Gerak hanya satu denyut cincin, dan mati saat
 * "Kurangi gerakan" menyala. Gambar disembunyikan dari pembaca layar; tombol dan gelembung punya nama sendiri.
 */
export function MaskotPendamping({
  pesan,
  mati,
  siap,
  sudahDitutup,
  onTutup,
  kompak,
  panelTerbuka,
  onUbahPanel,
}: {
  pesan: PesanMaskot | null;
  mati: boolean;
  siap: boolean;
  sudahDitutup: boolean;
  onTutup: () => void;
  kompak: boolean;
  panelTerbuka: boolean;
  onUbahPanel: (buka: boolean) => void;
}) {
  const { mode, warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const sisi = kompak ? ukuran.maskotRingkas : ukuran.maskotHero;
  // Garis maskot putih resmi di lingkaran navy: kontras jelas di atas gradasi (garis biru di latarMaskot terlalu pucat di ukuran ini).
  const latarLingkaran = mode === 'gelap' ? warna.permukaan : warna.aksen;
  const tampilPesan = siap && !mati && !!pesan && !sudahDitutup && !panelTerbuka;
  const denyut = useDenyutSekali(tampilPesan, gerakBoleh(kurangiGerak));
  const gayaBingkai = { backgroundColor: warna.halaman, borderColor: warna.garisHalus };

  return (
    <View style={[s.maskotBaris, { minHeight: sisi }]}>
      <View style={{ width: sisi, height: sisi }}>
        <Animated.View
          style={[
            s.cincinDenyut,
            { borderColor: warna.aksen, borderRadius: radius.pil },
            {
              opacity: denyut.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.6, 0] }),
              transform: [{ scale: denyut.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] }) }],
            },
          ]}
        />
        <Sentuh
          peran="button"
          nativeID={ID_TOMBOL_MASKOT}
          label={TEKS_MASKOT.labelMaskot}
          petunjuk={TEKS_MASKOT.petunjukMaskot}
          terbuka={panelTerbuka}
          onPress={() => onUbahPanel(!panelTerbuka)}
          gaya={({ ditekan }) => [
            s.maskotLingkaran,
            { width: sisi, height: sisi, backgroundColor: latarLingkaran, borderColor: warna.halaman },
            ditekan ? { opacity: 0.9 } : null,
          ]}
        >
          <Image source={require('../../../assets/mascot-white.png')} style={{ width: sisi * 0.9, height: sisi * 0.9 }} resizeMode="contain" accessible={false} />
        </Sentuh>
      </View>

      {tampilPesan ? (
        <View style={[s.gelembung, gayaBingkai, elevasi.angkat]}>
          <View style={[s.ekor, gayaBingkai]} />
          <View style={s.isiPesan}>
            <View style={s.teksPesan}>
              <Teks varian="badanKecil">{pesan!.teks}</Teks>
            </View>
            <Sentuh
              peran="button"
              label={TEKS_MASKOT.tutupPetunjuk}
              onPress={onTutup}
              gaya={({ ditekan, hover }) => [s.tutupPesan, (ditekan || hover) && { backgroundColor: warna.permukaanLembut }]}
            >
              <Ikon nama="tutup" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
            </Sentuh>
          </View>
        </View>
      ) : null}
    </View>
  );
}

/**
 * Pengaturan petunjuk maskot sebagai lapisan mengambang di bawah maskot. Ditaruh sebagai anak pertama
 * `LembarBeranda` dengan posisi mutlak, jadi membukanya tidak menggeser satu kartu pun (sebelumnya baris
 * maskot memanjang dan mendorong kartu sekitar 75 pt). Tidak menutupi kartu aksi utama: panelnya pendek dan
 * hanya menimpa bagian atas lembar. Tanpa animasi masuk, sehingga "Kurangi gerakan" otomatis terhormat.
 * `top` bergantung pada bantalan bawah kepala (lihat `s.kepalaMobile` dan `s.kepalaKompak`): jarak 12 pt dari maskot.
 */
export function PanelMaskot({
  mati,
  mobile,
  kompak,
  onMati,
  onTutup,
}: {
  mati: boolean;
  mobile: boolean;
  kompak: boolean;
  onMati: (nilai: boolean) => void;
  onTutup: () => void;
}) {
  const { warna } = useTemaV2();
  const sisi = kompak ? ukuran.maskotRingkas : ukuran.maskotHero;
  const bingkai = { backgroundColor: warna.halaman, borderColor: warna.garisHalus };
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[s.panel, mobile ? (kompak ? s.panelKompak : s.panelMobile) : s.panelLebar, bingkai, elevasi.melayang]}
    >
      {mobile ? <View style={[s.ekorPanel, bingkai, { left: sisi / 2 - EKOR / 2 }]} /> : null}
      <Teks varian="badanKecil">{TEKS_MASKOT.jujur}</Teks>
      <View style={s.aksiPanel}>
        <Tombol
          varian="teks"
          label={mati ? TEKS_MASKOT.nyalakan : TEKS_MASKOT.matikan}
          onPress={() => {
            onMati(!mati);
            onTutup();
          }}
        />
        <Tombol varian="teks" label={TEKS_MASKOT.tutupPanel} onPress={onTutup} />
      </View>
    </View>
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
      <View style={[s.kartuUtama, s.kartuKerangka, { backgroundColor: warna.permukaanLembut, borderColor: warna.garisHalus }]}>
        <PlaceholderMemuat baris={2} label={label} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  kepalaMobile: {
    paddingHorizontal: GUTTER,
    paddingTop: ruang.r1,
    paddingBottom: radius.hero + ruang.r1,
    gap: ruang.r1,
    overflow: 'hidden',
  },
  kepalaKompak: { paddingBottom: radius.hero, gap: 0 },
  kepalaLebar: {
    paddingHorizontal: ruang.r3,
    paddingVertical: ruang.r3,
    borderRadius: radius.hero,
    gap: ruang.r2,
    overflow: 'hidden',
  },
  awan: { position: 'absolute', top: ruang.r1, right: -ruang.r2, pointerEvents: 'none' },
  lembar: {
    marginTop: -radius.hero,
    paddingTop: ruang.r3,
    paddingHorizontal: GUTTER,
    paddingBottom: ruang.r4,
    borderTopLeftRadius: radius.hero,
    borderTopRightRadius: radius.hero,
    gap: ruang.r3,
    flexGrow: 1,
  },
  lembarKompak: { paddingTop: ruang.r1, gap: ruang.r2 },
  isiLebar: { gap: ruang.r3 },
  eyebrow: {
    fontFamily: keluargaHuruf.poppinsSedang,
    fontSize: ukuran.teksKecil,
    lineHeight: ukuran.barisKecil,
  },
  seksi: { gap: ruang.r2 },
  kartu: {
    gap: ruang.r1,
    padding: GUTTER,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
  },
  barisKartu: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2 },
  kartuUtama: { borderRadius: radius.hero, overflow: 'hidden' },
  kartuUtamaIsi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    padding: GUTTER,
    minHeight: ukuran.sentuhMin + ruang.r4,
  },
  kartuUtamaKompak: { paddingVertical: ruang.r1 + ruang.r1 / 2, minHeight: ukuran.sentuhMin + ruang.r2 },
  kartuKerangka: { alignItems: 'stretch', padding: GUTTER, borderWidth: garis.tipis },
  isiKartu: { flex: 1, minWidth: 0, gap: ruang.r1 },
  labelUtama: { flexDirection: 'row', alignItems: 'center', gap: ruang.r1 },
  bulat: {
    width: ukuran.sentuhMin,
    height: ukuran.sentuhMin,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ubin: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: ruang.r1,
    padding: ruang.r2,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
  },
  ubinIkon: {
    width: ukuran.sentuhMin + ruang.r1,
    height: ukuran.sentuhMin + ruang.r1,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    maxWidth: '100%',
    minHeight: ukuran.sentuhMin,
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
  maskotBaris: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2 },
  maskotLingkaran: {
    borderRadius: radius.pil,
    borderWidth: ruang.r1 / 2 - 1, // 3 pt: cincin putih memisahkan lingkaran dari gradasi kepala
    alignItems: 'center',
    justifyContent: 'center',
  },
  cincinDenyut: { ...StyleSheet.absoluteFill, borderWidth: garis.fokus, pointerEvents: 'none' },
  gelembung: {
    flex: 1,
    minWidth: 0,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    paddingLeft: ruang.r2,
    // Tanpa bantalan vertikal: tombol tutup 48 + garis 2 = 50 pt, di bawah baris maskot terpendek (56), jadi gelembung
    // yang muncul atau hilang tidak mengubah tinggi baris (tidak ada pergeseran kartu di layar pendek).
  },
  ekor: {
    position: 'absolute',
    left: -(EKOR / 2 + garis.tipis),
    top: '50%',
    marginTop: -EKOR / 2,
    width: EKOR,
    height: EKOR,
    borderLeftWidth: garis.tipis,
    borderBottomWidth: garis.tipis,
    borderBottomLeftRadius: ruang.r1 / 2,
    transform: [{ rotate: '45deg' }],
  },
  isiPesan: { flexDirection: 'row', alignItems: 'center' },
  teksPesan: { flex: 1, minWidth: 0, paddingVertical: ruang.r1 / 2 },
  tutupPesan: {
    width: ukuran.sentuhMin,
    height: ukuran.sentuhMin,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Lapisan mengambang di bawah maskot, anak pertama lembar (posisi mutlak, tidak ikut `gap` dan tidak menggeser kartu).
  panel: {
    position: 'absolute',
    zIndex: 20,
    maxWidth: tataLetak.lebarMaks,
    paddingTop: ruang.r2,
    paddingHorizontal: ruang.r2,
    paddingBottom: ruang.r1 / 2,
    gap: ruang.r1 / 2,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
  },
  // Jarak 12 pt dari dasar baris maskot: kepala normal berakhir 8 pt di atas tepi lembar, kepala kompak tepat di tepinya.
  panelMobile: { top: ruang.r1 / 2, left: GUTTER, right: GUTTER },
  panelKompak: { top: ruang.r1 + ruang.r1 / 2, left: GUTTER, right: GUTTER },
  panelLebar: { top: 0, left: 0, width: '100%' },
  ekorPanel: {
    position: 'absolute',
    top: -(EKOR / 2 + garis.tipis),
    width: EKOR,
    height: EKOR,
    borderTopWidth: garis.tipis,
    borderLeftWidth: garis.tipis,
    borderTopLeftRadius: ruang.r1 / 2,
    transform: [{ rotate: '45deg' }],
  },
  aksiPanel: { flexDirection: 'row', flexWrap: 'wrap', marginLeft: -ruang.r2 },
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
