import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { gerak, radius, ruang, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Teks } from '../../v2';
import { KELINCI, OBJEK } from '../../v2/aset';
import { tinggiAppBar } from './AppBarV2';
import { KepalaBeranda, LembarBeranda } from './ArahSayaUI';

/** Lebar kotak kelinci terhadap tingginya, sama dengan pendamping Arah Saya. */
const LEBAR_KELINCI = 0.8;
const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const KURVA = Easing.bezier(x1, y1, x2, y2);
/** Tinggi lompatan kecil saat pose berganti. */
const TINGGI_LOMPAT = ruang.r1;

/**
 * Kelinci di kepala halaman. Diam saat halaman dibuka (langit tidak boleh bergerak setiap pindah tab). Hanya bila
 * posenya berganti sesudah terpasang, yaitu momen yang relevan seperti semua langkah selesai, ia melompat kecil
 * sekali dengan pose baru: satu pendamping yang bereaksi, bukan kelinci kedua di dalam halaman. Mati bila gerak
 * dikurangi (posenya tetap berganti). Hiasan: disembunyikan dari pembaca layar oleh pembungkusnya.
 */
function KelinciKepala({ pose }: { pose: keyof typeof KELINCI }) {
  const kurangiGerak = useKurangiGerak();
  const lompat = useRef(new Animated.Value(0)).current;
  const terakhir = useRef(pose);
  useEffect(() => {
    if (pose === terakhir.current) return;
    terakhir.current = pose;
    if (!gerakBoleh(kurangiGerak)) return;
    lompat.setValue(0);
    const anim = Animated.sequence([
      Animated.timing(lompat, { toValue: 1, duration: gerak.durasi.cepat, easing: KURVA, useNativeDriver: NATIVE }),
      Animated.timing(lompat, { toValue: 0, duration: gerak.durasi.standar, easing: KURVA, useNativeDriver: NATIVE }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [pose, kurangiGerak, lompat]);
  return (
    <Animated.View
      style={[s.penuh, { transform: [{ translateY: lompat.interpolate({ inputRange: [0, 1], outputRange: [0, -TINGGI_LOMPAT] }) }] }]}
    >
      <Image source={KELINCI[pose].sumber} style={s.penuh} resizeMode="contain" fadeDuration={0} accessible={false} />
    </Animated.View>
  );
}

/** Kelinci sudah hadir di kepala halaman. Objek kecil memberi konteks pada bagian kosong. */
export function IlustrasiKosong({ objek }: { objek: keyof typeof OBJEK }) {
  const { mode } = useTemaV2();
  return (
    <Image source={OBJEK[objek].sumber} accessible={false} aria-hidden resizeMode="contain"
      fadeDuration={0} style={[s.objek, mode === 'gelap' && s.redup]} />
  );
}

/**
 * Kerangka halaman berlangit (LANJUT-REDESIGN-02, kelompok 1): pola Arah Saya 01D untuk halaman tab lain.
 * Langit bergradasi dengan sekolah, judul halaman (h1) dan satu kalimat pendek di kiri, kelinci berwarna yang
 * mengintip dari balik lembar di kanan, lalu lembar putih bersudut 28 berisi halaman. Huruf Poppins lewat
 * GayaHurufV1. Kelinci hanya hiasan (bukan tombol, tanpa gelembung): pendamping interaktif tetap satu, di Arah Saya.
 * Mobile: app bar melayang transparan di atas langit (AppShellV2 `menyatu`), jadi kepala dimulai di bawahnya.
 */
export function HalamanLangit({
  judul,
  ringkasan,
  pose,
  aksi,
  children,
}: {
  judul: string;
  ringkasan?: string;
  pose?: keyof typeof KELINCI;
  /** Satu aksi utama halaman di bawah judul. */
  aksi?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { pakaiSidebar } = useResponsifV2();
  const { top } = useSafeAreaInsets();
  const mobile = !pakaiSidebar;
  const tinggi = ukuran.maskotRingkas;
  return (
    <GayaHurufV1>
      <View style={mobile ? s.wadah : s.wadahLebar}>
        <KepalaBeranda mobile={mobile} kompak awanKanan atas={tinggiAppBar(top)}>
          <View style={s.baris}>
            <View style={[s.teks, pose ? s.teksBerkelinci : null]}>
              <Teks varian="h1">{judul}</Teks>
              {ringkasan ? (
                // Warna teks utama: abu-abu sekunder di langit terang hanya 4,51:1 (batas AA), tanpa mengubah palet.
                <Teks varian="badan" warna="teks">
                  {ringkasan}
                </Teks>
              ) : null}
              {aksi ? <View style={s.aksi}>{aksi}</View> : null}
            </View>
            {pose ? (
              <View
                style={[s.kelinci, { width: Math.round(tinggi * LEBAR_KELINCI), height: tinggi }]}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                aria-hidden={Platform.OS === 'web' ? true : undefined}
              >
                <KelinciKepala pose={pose} />
              </View>
            ) : null}
          </View>
        </KepalaBeranda>
        <LembarBeranda mobile={mobile}>{children}</LembarBeranda>
      </View>
    </GayaHurufV1>
  );
}

const s = StyleSheet.create({
  objek: { width: ukuran.lingkaranIkon + ruang.r2, height: ukuran.lingkaranIkon },
  redup: { opacity: 0.72 },
  wadah: { flexGrow: 1 },
  wadahLebar: { paddingVertical: ruang.r4, gap: ruang.r3 },
  // Tinggi minimum setinggi kelinci: kepala tanpa kelinci (Tulis Tujuan) tetap memperlihatkan sekolah.
  baris: { flexDirection: 'row', alignItems: 'flex-end', gap: ruang.r2, minHeight: ukuran.maskotRingkas },
  // Bantalan bawah setinggi radius lembar: teks tidak pernah tertutup lembar, kelinci saja yang mengintip.
  teks: { flex: 1, minWidth: 0, gap: ruang.r1, paddingTop: ruang.r1, paddingBottom: radius.hero },
  // Seperti sapaan Arah Saya: dibatasi supaya teks tidak menimpa bangunan sekolah di kanan.
  teksBerkelinci: { maxWidth: '60%' },
  aksi: { flexDirection: 'row', flexWrap: 'wrap', gap: ruang.r1, paddingTop: ruang.r1 },
  kelinci: { marginLeft: 'auto' },
  penuh: { width: '100%', height: '100%' },
});
