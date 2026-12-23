import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, BackHandler, Easing, Image, Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { TEKS_MASKOT, type PesanMaskot, type PoseMaskot } from '../../../lib/maskotArah';
import { elevasi, garis, gerak, keluargaHuruf, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, PlaceholderMemuat, Sentuh, Teks, Tombol, type NamaIkonV2 } from '../../v2';
import { KELINCI } from '../../v2/aset';
import { JejakProgres } from './JejakProgres';
import { LatarLangit } from './LatarLangit';
import { gayaMasuk, halamanSedangMasuk, useMasukHalaman } from './MasukHalaman';

/**
 * Bagian tampilan layar Arah Saya, identitas Living Companion di atas baseline v1 (redesain 01, Fase 1 dan 1D):
 * langit bergradasi dengan sekolah dan awan, sapaan hero dan kelinci pendamping, lembar bersudut 28.
 * UX Refinement 02 (Seamless Companion): isi lembar adalah satu alur terbuka, bukan tumpukan kartu. Tujuan dan jejak
 * progresnya duduk langsung di halaman (`BlokTujuan` + `BilahProgres bentuk="jejak"`), satu-satunya permukaan berwarna
 * penuh adalah aksi utama (langkah berikutnya), dan pintasan menjadi baris terbuka. Murni presentasi: data, teks, dan
 * aksi tetap dari ArahSayaV2 dan lib/arahSaya.ts. Semua warna dari `useTemaV2()`, tidak ada HEX di berkas ini.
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
const IKON_LABEL = ukuran.ikon - ruang.r1 / 2; // 16 pt, ikon di baris label kartu aksi utama
const EKOR = ruang.r2 - ruang.r1 / 2; // 12 pt, sisi ekor gelembung maskot
const IKON_PINTAS = ukuran.ikonBesar - ruang.r1; // 24 pt, ikon pintasan tanpa gelembung

/**
 * Kedatangan bagian layar: memudar masuk dan naik 8 pt, dengan jeda 50 ms per urutan bila pemanggil memintanya.
 * Hanya saat pertama dipasang dan hanya bila bagian itu datang BELAKANGAN (data tiba setelah kerangka). Bagian yang
 * terpasang bersamaan dengan perpindahan rute sudah ikut masuk bersama lembarnya, jadi tidak memudar kedua kali.
 * Tanpa gerak bila "Kurangi gerakan" menyala.
 */
export function Muncul({ urutan = 0, children }: { urutan?: number; children: React.ReactNode }) {
  const kurangiGerak = useKurangiGerak();
  const boleh = gerakBoleh(kurangiGerak);
  const nilai = useRef(new Animated.Value(boleh ? 0 : 1)).current;
  useEffect(() => {
    if (!boleh || halamanSedangMasuk()) {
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

/** Bagian kaki kelinci yang tersembunyi di balik lembar putih, sehingga ia tampak mengintip (perbandingan tingginya). */
const TERSEMBUNYI = 0.12;
/** Lebar kotak kelinci terhadap tingginya; sama untuk semua pose supaya gelembung tidak berpindah saat pose berganti. */
const LEBAR_KELINCI = 0.8;

function tinggiKelinci(kompak: boolean, lebar: boolean): number {
  return lebar ? ukuran.maskotLebar : kompak ? ukuran.maskotRingkas : ukuran.maskotHero;
}

/**
 * Kepala berlangit: gradasi pucat (`kepalaBerandaAtas` ke `kepalaBerandaBawah`), sekolah di bukit, dan awan di
 * belakang isi. Mobile: app bar transparan berada di atasnya (`atas` = tinggi app bar) dan kakinya ditimpa
 * `LembarBeranda`. Tablet/desktop (ada sidebar, tanpa app bar): kartu langit bersudut 28.
 */
export function KepalaBeranda({
  mobile,
  kompak = false,
  atas = 0,
  awanKanan = false,
  children,
}: {
  mobile: boolean;
  kompak?: boolean;
  atas?: number;
  /** Kepala pendek halaman lain: awan di kanan saja (lihat LatarLangit). */
  awanKanan?: boolean;
  children: React.ReactNode;
}) {
  const { warna } = useTemaV2();
  const tutup = Math.round(tinggiKelinci(kompak, false) * TERSEMBUNYI);
  return (
    <LinearGradient
      colors={[warna.kepalaBerandaAtas, warna.kepalaBerandaBawah]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={mobile ? [s.kepalaMobile, { paddingTop: atas, paddingBottom: radius.hero - tutup }] : s.kepalaLebar}
    >
      <LatarLangit lebar={!mobile} atas={mobile ? atas : ruang.r2} awanKanan={awanKanan} />
      {children}
    </LinearGradient>
  );
}

/**
 * Lembar putih yang menimpa kepala sedalam radiusnya (radius.hero). Di layar lebar hanya pembungkus isi. Lembarlah
 * yang masuk saat rute berganti (naik sedikit sambil memudar, nilai dari shell lewat `MasukHalaman`); kepala langit,
 * app bar, dan tab bar tetap diam sehingga halaman terasa berganti isi, bukan berkedip.
 */
export function LembarBeranda({ mobile, kompak = false, children }: { mobile: boolean; kompak?: boolean; children: React.ReactNode }) {
  const { warna } = useTemaV2();
  const masuk = useMasukHalaman();
  const gaya = mobile ? [s.lembar, kompak ? s.lembarKompak : null, { backgroundColor: warna.halaman }] : s.isiLebar;
  if (!masuk) return <View style={gaya}>{children}</View>;
  return <Animated.View style={[gaya, gayaMasuk(masuk)]}>{children}</Animated.View>;
}

/** Label kecil di atas isi kartu atau seksi: huruf biasa seperti acuan Living Companion. Dipakai hanya untuk satu kata pendek. */
export function Eyebrow({ children, warna = 'teksSekunder' }: { children: string; warna?: 'teksSekunder' | 'teksPadaAksen' }) {
  return (
    <Teks varian="keterangan" warna={warna} gaya={s.eyebrow}>
      {children}
    </Teks>
  );
}

/**
 * Progres dengan label teks (nilai tidak pernah hanya gambar). `bentuk="batang"`: batang bulat bergaya v1 yang
 * pengisinya bergeser lembut saat pertama tampil dan saat angkanya berubah. `bentuk="jejak"` (UX Refinement 02):
 * jalan setapak bersimpul menuju bendera tujuan (`JejakProgres`); `rayakan` memunculkan simpul terbaru sekali.
 */
export function BilahProgres({
  selesai,
  total,
  label,
  bentuk = 'batang',
  rayakan = false,
}: {
  selesai: number;
  total: number;
  label: string;
  bentuk?: 'batang' | 'jejak';
  rayakan?: boolean;
}) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const target = total > 0 ? Math.min(1, Math.max(0, selesai / total)) : 0;
  const boleh = gerakBoleh(kurangiGerak);
  const isi = useRef(new Animated.Value(boleh ? 0 : target)).current;
  useEffect(() => {
    if (bentuk === 'jejak') return;
    if (!boleh) {
      isi.setValue(target);
      return;
    }
    const anim = Animated.timing(isi, { toValue: target, duration: gerak.durasi.lambat, easing: KURVA, useNativeDriver: false });
    anim.start();
    return () => anim.stop();
  }, [bentuk, boleh, target, isi]);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: total, now: selesai }}
      style={bentuk === 'jejak' ? s.jejak : s.batangLatar}
    >
      {bentuk === 'jejak' ? (
        <JejakProgres selesai={selesai} total={total} rayakan={rayakan} />
      ) : (
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: warna.kerangka }]} />
          <Animated.View
            style={[s.batangIsi, { backgroundColor: warna.aksen, width: isi.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
          />
        </>
      )}
    </View>
  );
}

/**
 * Kartu Beranda: putih berbingkai tipis (isi milik siswa), biru lembut tanpa bingkai, atau `utama` (satu-satunya
 * permukaan berwarna penuh di layar: gradasi aksen, teks `teksPadaAksen`, tombol bundar di kanan, aksi utama halaman).
 * Sudut isi 24, hero 28. Umpan tekan mengikuti bentuk kartu (lapisan keadaan), tanpa mengecil.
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
  if (varian === 'utama') {
    return (
      <Sentuh
        peran="button"
        label={label}
        petunjuk={petunjuk}
        onPress={onPress}
        tekan="kartu"
        lapisan="padaAksen"
        gaya={() => [s.kartuUtama, mode === 'terang' ? elevasi.angkat : null]}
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
      tekan="kartu"
      gaya={() => [
        s.kartu,
        varian === 'putih' && mode === 'terang' ? elevasi.angkat : null,
        varian === 'putih' ? { borderWidth: garis.tipis, borderColor: warna.garisHalus } : null,
        { backgroundColor: latar },
      ]}
    >
      <View style={s.barisKartu}>
        {ikon ? <Ikon nama={ikon} ukuran={ukuran.ikonBesar} warna={warna.aksen} /> : null}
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

/**
 * Blok tujuan (UX Refinement 02, menggantikan `PanelFokus` UX Refinement 01): tujuan yang sedang ditekuni duduk
 * langsung di halaman, tanpa kotak berwarna. Isinya judul, keterangan, dan jejak progres (`bawah`) sebagai satu
 * daerah sentuh. Umpan tekan = isinya meredup (tidak ada permukaan untuk diwarnai, tidak ada skala pada blok selebar
 * halaman); cincin fokus mengikuti sudut kontrol.
 */
export function BlokTujuan({
  label,
  onPress,
  bawah,
  children,
}: {
  label: string;
  onPress: () => void;
  /** Baris selebar blok di bawah judul, mis. jejak progres. */
  bawah?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Sentuh peran="button" label={label} onPress={onPress} tekan="baris" gaya={() => s.blokTujuan}>
      <View style={s.isiKartu}>{children}</View>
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

/**
 * Daftar pintasan (UX Refinement 02): baris-baris terbuka di atas halaman, dipisah garis tipis, tanpa kartu, bingkai,
 * atau bayangan. Setiap baris berisi ikon bermakna (tanpa gelembung), judul, satu baris keterangan, dan panah.
 */
export function DaftarPintas({ children }: { children: React.ReactNode }) {
  const { warna } = useTemaV2();
  return <View style={[s.daftarPintas, { borderTopColor: warna.garisHalus }]}>{children}</View>;
}

/** Satu baris pintasan di dalam `DaftarPintas`. Satu ketukan, target di atas 48 pt, umpan tekan = isi meredup. */
export function BarisPintas({
  ikon,
  judul,
  keterangan,
  onPress,
  pemisah = true,
}: {
  ikon: NamaIkonV2;
  judul: string;
  keterangan: string;
  onPress: () => void;
  pemisah?: boolean;
}) {
  const { warna } = useTemaV2();
  return (
    <View style={pemisah ? [s.pemisahPintas, { borderBottomColor: warna.garisHalus }] : null}>
      <Sentuh peran="button" label={judul} petunjuk={keterangan} onPress={onPress} tekan="baris" gaya={() => s.barisPintas}>
        <Ikon nama={ikon} ukuran={IKON_PINTAS} warna={warna.aksen} />
        <View style={s.isiKartu}>
          <Teks varian="label">{judul}</Teks>
          <Teks varian="keterangan" warna="teksSekunder">
            {keterangan}
          </Teks>
        </View>
        <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
      </Sentuh>
    </View>
  );
}

/** Chip arah: pil lembut tanpa bingkai dengan panah aksen; umpan tekan = lapisan keadaan membulat mengikuti pil. */
export function ChipArah({ label, onPress }: { label: string; onPress: () => void }) {
  const { warna } = useTemaV2();
  return (
    <Sentuh
      peran="button"
      label={label}
      onPress={onPress}
      tekan="tombol"
      gaya={() => [s.chip, { backgroundColor: warna.permukaanLembut }]}
    >
      <Teks varian="badanKecil" warna="teks" gaya={s.chipTeks}>
        {label}
      </Teks>
      <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.aksen} />
    </Sentuh>
  );
}

// Kelinci melambai sekali per sesi aplikasi: isyarat bahwa ia bisa diketuk. Tidak berulang.
let SUDAH_MELAMBAI = false;
const JARAK_MUNCUL = 28;
const TINGGI_LOMPAT = 10;

/**
 * Gerak kelinci, hanya transform dan opacity: muncul dari balik lembar saat dipasang, melambai sekali per sesi,
 * melompat kecil saat diketuk atau saat pose berganti menjadi piala. Semua mati saat "Kurangi gerakan" menyala.
 */
function useGerakKelinci(boleh: boolean, pose: PoseMaskot) {
  const masuk = useRef(new Animated.Value(boleh ? 0 : 1)).current;
  const lompat = useRef(new Animated.Value(0)).current;
  const lambai = useRef(new Animated.Value(0)).current;
  const lompatkan = useCallback(() => {
    if (!boleh) return;
    lompat.setValue(0);
    Animated.sequence([
      Animated.timing(lompat, { toValue: 1, duration: gerak.durasi.cepat, easing: KURVA, useNativeDriver: NATIVE }),
      Animated.timing(lompat, { toValue: 0, duration: gerak.durasi.standar, easing: KURVA, useNativeDriver: NATIVE }),
    ]).start();
  }, [boleh, lompat]);

  useEffect(() => {
    if (!boleh) {
      masuk.setValue(1);
      lambai.setValue(0);
      return;
    }
    const goyang = (ke: number) => Animated.timing(lambai, { toValue: ke, duration: gerak.durasi.cepat, easing: KURVA, useNativeDriver: NATIVE });
    const muncul = Animated.timing(masuk, { toValue: 1, duration: gerak.durasi.lambat, easing: KURVA, useNativeDriver: NATIVE });
    const anim = SUDAH_MELAMBAI ? muncul : Animated.sequence([muncul, goyang(1), goyang(-1), goyang(0)]);
    SUDAH_MELAMBAI = true;
    anim.start();
    return () => anim.stop();
  }, [boleh, masuk, lambai]);

  useEffect(() => {
    if (pose === 'piala') lompatkan();
  }, [pose, lompatkan]);

  const gaya = {
    opacity: masuk,
    transform: [
      { translateY: masuk.interpolate({ inputRange: [0, 1], outputRange: [JARAK_MUNCUL, 0] }) },
      { translateY: lompat.interpolate({ inputRange: [0, 1], outputRange: [0, -TINGGI_LOMPAT] }) },
      { rotate: lambai.interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] }) },
    ],
  };
  return { gaya, lompatkan };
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
 * Kelinci pendamping: kelinci berwarna yang posenya mengikuti data (`pilihPose`), dengan satu gelembung petunjuk di
 * sebelahnya. Bukan obrolan: tidak ada kolom ketik, tidak ada balasan. Kelinci adalah tombol: ketukan membuatnya
 * melompat kecil dan membuka `PanelMaskot` (pengaturan petunjuk); gelembung punya tombol tutup. Tinggi baris tetap,
 * jadi gelembung dan panel tidak menggeser kartu di bawahnya. Gambar disembunyikan dari pembaca layar; tombol dan
 * gelembung punya nama sendiri.
 */
export function MaskotPendamping({
  pesan,
  pose,
  mati,
  siap,
  sudahDitutup,
  onTutup,
  kompak,
  lebar,
  panelTerbuka,
  onUbahPanel,
}: {
  pesan: PesanMaskot | null;
  pose: PoseMaskot;
  mati: boolean;
  siap: boolean;
  sudahDitutup: boolean;
  onTutup: () => void;
  kompak: boolean;
  /** Tablet/desktop: kelinci lebih besar. */
  lebar: boolean;
  panelTerbuka: boolean;
  onUbahPanel: (buka: boolean) => void;
}) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const boleh = gerakBoleh(kurangiGerak);
  const tinggi = tinggiKelinci(kompak, lebar);
  const kotak = Math.round(tinggi * LEBAR_KELINCI);
  // Kaki kelinci di balik lembar bukan bagian tombol: tombol berakhir sedikit di atas lembar, supaya cincin fokus papan
  // ketik terlihat di empat sisi (bagian bawahnya tidak tertutup lembar). Gambarnya tetap utuh dan dipotong lembar.
  const tinggiTombol = tinggi - Math.round(tinggi * TERSEMBUNYI) - garis.fokus * 2;
  const tampilPesan = siap && !mati && !!pesan && !sudahDitutup && !panelTerbuka;
  const { gaya, lompatkan } = useGerakKelinci(boleh, pose);
  // Gelembung ucapan melayang di langit: putih, bayangan tipis, tanpa bingkai (bentuknya sudah jelas dari ekornya).
  const gayaBingkai = { backgroundColor: warna.halaman };

  return (
    <View style={[s.maskotBaris, { minHeight: tinggi }]}>
      <Animated.View style={[gaya, s.maskotAtas]}>
        <Sentuh
          peran="button"
          nativeID={ID_TOMBOL_MASKOT}
          label={TEKS_MASKOT.labelMaskot}
          petunjuk={TEKS_MASKOT.petunjukMaskot}
          terbuka={panelTerbuka}
          onPress={() => {
            lompatkan();
            onUbahPanel(!panelTerbuka);
          }}
          tekan="bebas"
          gaya={() => ({ width: kotak, height: tinggiTombol, borderRadius: radius.besar })}
        >
          <Image
            source={KELINCI[pose].sumber}
            style={{ width: kotak, height: tinggi }}
            resizeMode="contain"
            fadeDuration={0}
            accessible={false}
          />
        </Sentuh>
      </Animated.View>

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
              tekan="ikon"
              gaya={() => s.tutupPesan}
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
 * hanya menimpa bagian atas lembar, tepat di bawah kelinci. Tanpa animasi masuk, sehingga "Kurangi gerakan"
 * otomatis terhormat.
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
  const sisi = Math.round(tinggiKelinci(kompak, !mobile) * LEBAR_KELINCI);
  const bingkai = { backgroundColor: warna.halaman, borderColor: warna.garisHalus };
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[s.panel, mobile ? s.panelMobile : s.panelLebar, bingkai, elevasi.melayang]}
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
 * Keadaan kosong (UX Refinement 02, terbuka tanpa kartu): maskot biru di lingkaran latarMaskot (keputusan PO 24 Nov)
 * di kiri, judul dan satu kalimat di sampingnya, lalu satu tombol utama. Maskot hanya hiasan (disembunyikan dari
 * pembaca layar). Kelinci besar di langit sudah menemani; blok ini tidak menambah permukaan.
 */
export function KosongBeranda({ judul, teks, label, onPress }: { judul: string; teks: string; label: string; onPress: () => void }) {
  const { warna } = useTemaV2();
  return (
    <View style={s.kosong}>
      <View style={s.kosongBaris}>
        <View
          style={[s.lingkaranMaskot, { backgroundColor: warna.latarMaskot }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          aria-hidden={Platform.OS === 'web' ? true : undefined}
        >
          <Image source={require('../../../assets/mascot-blue.png')} style={s.maskot} resizeMode="contain" accessible={false} />
        </View>
        <View style={s.isiKartu}>
          <Teks varian="judulKecil">{judul}</Teks>
          <Teks varian="badanKecil" warna="teksSekunder">
            {teks}
          </Teks>
        </View>
      </View>
      <Tombol varian="utama" label={label} onPress={onPress} />
    </View>
  );
}

/**
 * Kerangka memuat yang meniru susunan layar (blok tujuan terbuka, aksi utama berwarna): bentuknya sama dengan isi
 * sebenarnya, jadi tidak ada lompatan tata letak saat data tiba. Denyutnya dari PlaceholderMemuat
 * (mati bila "Kurangi gerakan" menyala); pembaca layar mendengar "Memuat".
 */
export function KerangkaArahSaya({ label }: { label: string }) {
  const { warna } = useTemaV2();
  return (
    <View style={s.seksi}>
      <View style={s.kerangkaTujuan}>
        <PlaceholderMemuat baris={3} label={label} />
      </View>
      <View style={[s.kartuUtama, s.kartuKerangka, { backgroundColor: warna.permukaanLembut }]}>
        <PlaceholderMemuat baris={2} label={label} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  // Bantalan atas (tinggi app bar) dan bawah (kaki kelinci di balik lembar) dihitung di KepalaBeranda.
  kepalaMobile: { paddingHorizontal: GUTTER, overflow: 'hidden' },
  kepalaLebar: {
    paddingHorizontal: ruang.r3,
    paddingTop: ruang.r3,
    paddingBottom: 0,
    borderRadius: radius.hero,
    gap: ruang.r2,
    overflow: 'hidden',
  },
  lembar: {
    marginTop: -radius.hero,
    paddingTop: ruang.r2,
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
  kartuKerangka: { alignItems: 'stretch', padding: GUTTER },
  kerangkaTujuan: { paddingVertical: ruang.r1 },
  // Blok tujuan terbuka: tanpa latar dan bingkai, hanya jarak antar isinya.
  blokTujuan: { gap: ruang.r2, paddingVertical: ruang.r1 },
  jejak: { minHeight: ruang.r3 },
  // Daftar pintasan terbuka: satu garis tipis di atas, baris dipisah garis tipis, tanpa kartu.
  daftarPintas: { borderTopWidth: garis.tipis },
  pemisahPintas: { borderBottomWidth: garis.tipis },
  barisPintas: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2, paddingVertical: ruang.r1, minHeight: ukuran.sentuhMin + ruang.r1 },
  isiKartu: { flex: 1, minWidth: 0, gap: ruang.r1 },
  labelUtama: { flexDirection: 'row', alignItems: 'center', gap: ruang.r1 },
  bulat: {
    width: ukuran.sentuhMin,
    height: ukuran.sentuhMin,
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
  },
  chipTeks: { flexShrink: 1 },
  batangLatar: { height: ruang.r1, borderRadius: radius.pil, overflow: 'hidden' },
  batangIsi: { height: ruang.r1, borderRadius: radius.pil },
  maskotBaris: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2 },
  // Tombol kelinci lebih pendek dari gambarnya (kaki di balik lembar): tetap rata atas supaya kelinci tidak bergeser.
  maskotAtas: { alignSelf: 'flex-start' },
  gelembung: {
    flex: 1,
    minWidth: 0,
    maxWidth: ukuran.gelembungMaks, // tablet/desktop: gelembung tidak memanjang selebar kolom
    borderRadius: radius.besar,
    paddingLeft: ruang.r2,
    // Tanpa bantalan vertikal: tombol tutup 48 + garis 2 = 50 pt, jauh di bawah tinggi baris kelinci, jadi gelembung
    // yang muncul atau hilang tidak mengubah tinggi baris (tidak ada pergeseran kartu).
  },
  ekor: {
    position: 'absolute',
    left: -(EKOR / 2 + garis.tipis),
    top: '50%',
    marginTop: -EKOR / 2,
    width: EKOR,
    height: EKOR,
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
  // Tepat di bawah tepi lembar, tempat kaki kelinci menghilang.
  panelMobile: { top: ruang.r1 + ruang.r1 / 2, left: GUTTER, right: GUTTER },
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
  kosong: { gap: ruang.r2, paddingVertical: ruang.r1 },
  kosongBaris: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2 },
  lingkaranMaskot: {
    width: ukuran.lingkaranIkon,
    height: ukuran.lingkaranIkon,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maskot: { width: ukuran.lingkaranIkon - ruang.r1, height: ukuran.lingkaranIkon - ruang.r1 },
});
