import React, { useEffect, useMemo, useRef, useState } from 'react';
import { A, Main } from '@expo/html-elements';
import { useFonts } from '@expo-google-fonts/poppins';
import Constants from 'expo-constants';
import { usePathname, useRouter } from 'expo-router';
import { Animated, BackHandler, Easing, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { TEKS_ARAH_SAYA } from '../../../lib/arahSaya';
import { alatBelajarAktif, discoverAktif, jalurTujuanAktif, kelolaDataAkunAktif, portofolioAktif } from '../../../lib/fiturApp';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import {
  PINTU_TAB_V2,
  TEKS_NAVIGASI_V2,
  adalahAreaAkunV2,
  butuhWadahTerangV1,
  daftarTabV2,
  judulHalamanAnakV2,
  judulHalamanWebV2,
  ruteAlatBelajarTertutup,
  tabAktifV2,
  tujuanKembaliV2,
  tujuanPengalihanV1DiV2,
} from '../../../lib/navigasiV2';
import {
  adalahRuteUtamaSidebar,
  daftarSidebarV2,
  itemSidebarAktifV2,
  jenisWadahUntukRute,
} from '../../../lib/responsifV2';
import { useSesi } from '../../../providers/AuthProvider';
import { garis, gerak, radius, ruang, tataLetak, ukuran, warnaTerang } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Kartu, Sentuh, Teks } from '../../v2';
import { PilihModeTampilanV2 } from './PilihModeTampilanV2';
import { SidebarV2 } from './SidebarV2';
import { TabBarV2 } from './TabBarV2';

const EXTRA = Constants.expoConfig?.extra;
const SAKLAR = {
  discover: discoverAktif(EXTRA),
  jalurTujuan: jalurTujuanAktif(EXTRA),
  portofolio: portofolioAktif(EXTRA),
  kelolaDataAkun: kelolaDataAkunAktif(EXTRA),
  alatBelajar: alatBelajarAktif(EXTRA),
};

const TANPA_GULIR_HALAMAN = new Set(['/ngobrol']);
const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;

/**
 * Shell navigasi v2 (LANJUT_031, dua mode + Phosphor LANJUT_031b, saklar EXPO_PUBLIC_NAVIGASI_V2).
 * - Membaca daftar tab dari satu konfigurasi (`lib/navigasiV2.ts`).
 * - Memuat Source Sans 3 lokal untuk tipografi badan v2 bila belum dimuat oleh alur masuk v2.
 * - Transisi singkat antarlayar dan tab yang tunduk pada "Kurangi gerakan".
 * - Menangani tombol kembali Android tanpa perulangan antar-tab.
 * - Menyediakan pintu ke Langkah Saya di Jejak Waktu (/linimasa), pintu ke Akun & Privasi di
 *   Profil Saya (/discover-profil), dan pilihan mode tampilan di Akun & Privasi (/akun, hanya saat
 *   EXPO_PUBLIC_MODE_GELAP=1) tanpa menyentuh berkas layar v1.
 */
export function AppShellV2({ children }: { children: React.ReactNode }) {
  useFonts({
    SourceSans3_400Regular: require('../../../assets/fonts/SourceSans3_400Regular.ttf'),
    SourceSans3_600SemiBold: require('../../../assets/fonts/SourceSans3_600SemiBold.ttf'),
  });

  const { mode, warna, saklarAktif: modeGelap } = useTemaV2();
  const { mode: modeLayar, pakaiSidebar, paddingH, lebarKonten } = useResponsifV2();
  const pathname = usePathname();
  const router = useRouter();
  const { pengguna } = useSesi();
  const { top } = useSafeAreaInsets();
  const kurangiGerak = useKurangiGerak();
  const tabs = useMemo(() => daftarTabV2(SAKLAR), []);
  const sidebarItems = useMemo(() => daftarSidebarV2(SAKLAR), []);
  const aktif = tabAktifV2(pathname, tabs);
  const diAreaAkun = adalahAreaAkunV2(pathname);
  const aktifSidebar = itemSidebarAktifV2(pathname, sidebarItems);
  const adalahUtamaSidebar = adalahRuteUtamaSidebar(pathname, sidebarItems);
  const judulAnak = judulHalamanAnakV2(pathname, pengguna?.kelas, tabs);
  const pintuTab = PINTU_TAB_V2.find((p) => p.diRute === pathname) ?? null;
  const tampilPilihMode = modeGelap && pathname === '/akun';
  const maksLebarKonten = lebarKonten(jenisWadahUntukRute(pathname));
  const [sidebarRingkas, setSidebarRingkas] = useState(modeLayar === 'tablet');
  const [skipFokus, setSkipFokus] = useState(false);
  const [pengumumanRute, setPengumumanRute] = useState('');
  const gulirUtamaRef = useRef<ScrollView>(null);
  const pathnameAwalRef = useRef(true);

  useEffect(() => {
    if (modeLayar === 'tablet') setSidebarRingkas(true);
    else if (modeLayar === 'desktop') setSidebarRingkas(false);
  }, [modeLayar]);

  const fokusKontenUtama = () => {
    gulirUtamaRef.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const target = document.getElementById('konten-utama');
      if (target) {
        if (!gulirUtamaRef.current && typeof target.scrollIntoView === 'function') {
          target.scrollIntoView({ block: 'start', behavior: 'auto' });
        }
        if (typeof (target as HTMLElement).focus === 'function') {
          (target as HTMLElement).focus({ preventScroll: true });
        }
      }
    }
  };

  useEffect(() => {
    const judulWeb = judulHalamanWebV2(pathname, judulAnak);
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = judulWeb;
    }
    if (pathnameAwalRef.current) {
      pathnameAwalRef.current = false;
      return;
    }
    setPengumumanRute(judulWeb);
    gulirUtamaRef.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const idRaf = requestAnimationFrame(() => {
        if (!document.querySelector('[role="dialog"]')) {
          const target = document.getElementById('konten-utama');
          if (target && typeof (target as HTMLElement).focus === 'function') {
            (target as HTMLElement).focus({ preventScroll: true });
          }
        }
      });
      return () => cancelAnimationFrame(idRaf);
    }
  }, [pathname, judulAnak]);

  const muncul = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!gerakBoleh(kurangiGerak)) {
      muncul.setValue(1);
      return;
    }
    muncul.setValue(0);
    const anim = Animated.timing(muncul, {
      toValue: 1,
      duration: gerak.durasi.cepat,
      easing: Easing.bezier(x1, y1, x2, y2),
      useNativeDriver: NATIVE,
    });
    anim.start();
    return () => anim.stop();
    // Hanya saat layar/tab berganti.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const langganan = BackHandler.addEventListener('hardwareBackPress', () => {
      const aksi = tujuanKembaliV2({ pathname, canGoBack: router.canGoBack(), tabs });
      if (aksi.aksi === 'keluar') return false;
      if (aksi.aksi === 'kembali') router.back();
      else router.replace(aksi.href as any);
      return true;
    });
    return () => langganan.remove();
  }, [pathname, router, tabs]);

  const pilihTab = (href: string) => {
    if (href === pathname) return;
    // replace mencegah perulangan bolak-balik antar-tab pada riwayat kembali.
    router.replace(href as any);
  };

  const pilihSidebar = (href: string) => {
    if (href === pathname) return;
    // push di desktop/tablet agar tombol Back & Forward browser bekerja alami.
    router.push(href as any);
  };

  const kembaliAtas = () => {
    const aksi = tujuanKembaliV2({ pathname, canGoBack: router.canGoBack(), tabs, dariBilahAtas: true });
    if (aksi.aksi === 'kembali') router.back();
    else if (aksi.aksi === 'ganti') router.replace(aksi.href as any);
  };

  const tujuanLama = tujuanPengalihanV1DiV2(pathname);
  const ruteTertutup = ruteAlatBelajarTertutup(pathname, SAKLAR.alatBelajar);
  const tujuanAlih = tujuanLama ?? (ruteTertutup ? '/arah-saya' : null);
  useEffect(() => {
    if (tujuanAlih) {
      router.replace(tujuanAlih as any);
    }
  }, [tujuanAlih, router]);

  // Di mode gelap wordmark tampil langsung di atas `bg` (warna.halaman); di mode terang di dalam badge biru LANJUT.
  const latarAppbar = mode === 'gelap' ? warna.halaman : warna.permukaan;
  // LANJUT_039: rute anak v1 di dalam shell gelap dibungkus permukaan terang (`warnaTerang.halaman`)
  // agar teks v1 tidak kehilangan kontras, sementara bilah atas dan tab bawah tetap serasi v2.
  const ruteV1Terang = mode === 'gelap' && butuhWadahTerangV1(pathname, SAKLAR);
  const latarIsi = ruteV1Terang ? warnaTerang.halaman : warna.halaman;
  const latarPenuh = ruteV1Terang ? warnaTerang.halaman : warna.permukaan;
  const perilakuKeyboard = Platform.OS === 'ios' ? 'padding' : undefined;

  return (
    <KeyboardAvoidingView
      behavior={perilakuKeyboard}
      style={StyleSheet.flatten([
        s.akar,
        pakaiSidebar && s.akarDesktop,
        { backgroundColor: warna.halaman },
      ])}
    >
      {tujuanAlih ? (
        // LANJUT_049: hindari me-mount {children} v1 tersembunyi agar tidak memicu request API atau kebocoran UI sebelum redirect.
        <View style={s.akar} />
      ) : (
        <>
          {Platform.OS === 'web' ? (
            <>
              <View
                style={s.srOnlyWeb}
                accessibilityLiveRegion="polite"
                {...({ role: 'status', 'aria-live': 'polite' } as any)}
              >
                <Teks varian="keterangan">{pengumumanRute}</Teks>
              </View>
              <A
                href="#konten-utama"
                onPress={(e: any) => {
                  e?.preventDefault?.();
                  fokusKontenUtama();
                }}
                {...({
                  onFocus: () => setSkipFokus(true),
                  onBlur: () => setSkipFokus(false),
                } as any)}
                style={StyleSheet.flatten([
                  skipFokus ? s.skipTampil : s.skipTersembunyi,
                  {
                    backgroundColor: warna.aksen,
                    color: warna.teksPadaAksen,
                    borderColor: warna.halaman,
                  },
                ])}
              >
                {TEKS_NAVIGASI_V2.lewatiKeKonten}
              </A>
            </>
          ) : null}

          {pakaiSidebar ? (
            <SidebarV2
              items={sidebarItems}
              aktif={aktifSidebar}
              ringkas={sidebarRingkas}
              kurangiGerak={kurangiGerak}
              onToggleRingkas={() => setSidebarRingkas((v) => !v)}
              onPilih={pilihSidebar}
            />
          ) : null}

          {!pakaiSidebar ? (
            <View
              role={Platform.OS === 'web' ? ('banner' as any) : undefined}
              style={StyleSheet.flatten([
                s.appbar,
                { backgroundColor: latarAppbar, borderBottomColor: warna.garisHalus, paddingTop: top + ruang.r1 },
              ])}
            >
              {judulAnak ? (
                <View style={s.barisAnak}>
                  <Sentuh
                    peran="button"
                    label={TEKS_ARAH_SAYA.kembali}
                    onPress={kembaliAtas}
                    gaya={({ ditekan, hover }) => [
                      s.tombolKembali,
                      (ditekan || hover) && { backgroundColor: warna.permukaanLembut },
                    ]}
                  >
                    <Ikon nama="kembali" ukuran={ukuran.ikon} warna={warna.teks} />
                  </Sentuh>
                  <Teks varian="label" baris={1} gaya={s.judulAnak}>
                    {judulAnak}
                  </Teks>
                </View>
              ) : (
                <View style={s.barisMerek}>
                  {/* [PERLU DIKONFIRMASI]: penampung sementara wordmark putih di mode terang (#2F5273, opsi D, token badgeLogo). */}
                  <View
                    style={StyleSheet.flatten([
                      s.wordmarkBadge,
                      mode === 'terang' ? { backgroundColor: warna.badgeLogo } : null,
                    ])}
                  >
                    <Image
                      source={require('../../../assets/lanjut-wordmark.png')}
                      style={s.wordmark}
                      resizeMode="contain"
                      accessibilityLabel="LANJUT"
                    />
                  </View>
                  <Sentuh
                    peran="link"
                    label={TEKS_NAVIGASI_V2.tombolAkunLabel}
                    saatIni={diAreaAkun}
                    onPress={() => {
                      if (pathname !== '/akun') router.push('/akun' as any);
                    }}
                      gaya={({ ditekan, hover }) => [
                        s.tombolAkunMobile,
                        {
                          borderColor: diAreaAkun ? warna.aksen : warna.garisKontrol,
                          backgroundColor:
                            diAreaAkun || ditekan || hover ? warna.permukaanLembut : warna.halaman,
                        },
                      ]}
                    >
                      <Ikon
                        nama="akun"
                        ukuran={ukuran.ikon}
                        warna={diAreaAkun ? warna.aksen : warna.teksSekunder}
                        bobot={diAreaAkun ? 'fill' : 'regular'}
                      />
                      <Teks varian="badanKecil" warna={diAreaAkun ? 'aksen' : 'teks'}>
                        {TEKS_NAVIGASI_V2.tombolAkunSingkat}
                      </Teks>
                    </Sentuh>
                  </View>
                )}
              </View>
            ) : null}

          <Main
            id="konten-utama"
            tabIndex={-1}
            style={StyleSheet.flatten([s.main, { backgroundColor: latarIsi }])}
          >
            <Animated.View style={StyleSheet.flatten([s.isiAnimasi, pakaiSidebar && s.mainDesktop, { opacity: muncul }])}>
              {TANPA_GULIR_HALAMAN.has(pathname) ? (
                <View
                  style={StyleSheet.flatten([
                    s.kolomPenuh,
                    pakaiSidebar && { maxWidth: maksLebarKonten, paddingHorizontal: paddingH },
                    { backgroundColor: latarPenuh },
                  ])}
                >
                  {children}
                </View>
              ) : (
                <ScrollView
                  ref={gulirUtamaRef}
                  style={StyleSheet.flatten([s.gulirWadah, { backgroundColor: latarIsi }])}
                  contentContainerStyle={StyleSheet.flatten([s.gulir, { backgroundColor: latarIsi }])}
                  keyboardShouldPersistTaps="handled"
                >
                  <View
                    style={StyleSheet.flatten([
                      s.kolom,
                      pakaiSidebar && { maxWidth: maksLebarKonten, paddingHorizontal: paddingH },
                    ])}
                  >
                    {pakaiSidebar && !adalahUtamaSidebar && judulAnak ? (
                      <View
                        style={StyleSheet.flatten([
                          s.kepalaAnakDesktop,
                          { borderBottomColor: warna.garisHalus },
                        ])}
                      >
                        <Sentuh
                          peran="button"
                          label={TEKS_ARAH_SAYA.kembali}
                          onPress={kembaliAtas}
                          gaya={({ ditekan, hover }) => [
                            s.tombolKembali,
                            (ditekan || hover) && { backgroundColor: warna.permukaanLembut },
                          ]}
                        >
                          <Ikon nama="kembali" ukuran={ukuran.ikon} warna={warna.teks} />
                        </Sentuh>
                        <Teks varian="label" baris={1} gaya={s.judulAnak}>
                          {judulAnak}
                        </Teks>
                      </View>
                    ) : null}
                    {!pakaiSidebar && pintuTab ? (
                      <View style={s.pintuTabWadah}>
                        <Kartu
                          varian="lembut"
                          judul={pintuTab.label}
                          onPress={() => router.push(pintuTab.keHref as any)}
                        />
                      </View>
                    ) : null}
                    {tampilPilihMode && !SAKLAR.kelolaDataAkun ? (
                      <View style={pakaiSidebar ? s.pintuTabDesktop : s.pintuTabWadah}>
                        <PilihModeTampilanV2 />
                      </View>
                    ) : null}
                    {children}
                  </View>
                </ScrollView>
              )}
            </Animated.View>
          </Main>

          {!pakaiSidebar ? <TabBarV2 tabs={tabs} aktif={aktif} onPilih={pilihTab} /> : null}
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  akar: { flex: 1 },
  akarDesktop: { flexDirection: 'row', overflow: 'hidden' },
  skipTersembunyi: {
    position: 'absolute',
    left: -9999,
    top: -9999,
    width: garis.tipis,
    height: garis.tipis,
    overflow: 'hidden',
  },
  skipTampil: {
    position: 'fixed' as any,
    top: ruang.r2,
    left: ruang.r2,
    zIndex: 9999,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.fokus,
    fontWeight: '600',
    textDecorationLine: 'none',
  },
  appbar: {
    borderBottomWidth: garis.tipis,
    paddingBottom: ruang.r1,
    paddingHorizontal: ruang.tepi,
  },
  barisMerek: {
    minHeight: ukuran.sentuhMin,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: ruang.r2,
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  tombolAkunMobile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.pil,
    borderWidth: garis.tipis,
  },
  wordmarkBadge: {
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.kecil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: { height: ukuran.ikonBesar, width: ukuran.lingkaranIkon + ukuran.ikonBesar },
  barisAnak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  kepalaAnakDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    paddingTop: ruang.r3,
    paddingBottom: ruang.r2,
    borderBottomWidth: garis.tipis,
  },
  tombolKembali: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pil,
  },
  judulAnak: { flex: 1 },
  main: { flex: 1, minWidth: 0 },
  srOnlyWeb: {
    position: 'absolute',
    left: -9999,
    width: garis.tipis,
    height: garis.tipis,
    overflow: 'hidden',
  },
  mainDesktop: { minWidth: 0 },
  isiAnimasi: { flex: 1 },
  gulirWadah: { flex: 1 },
  gulir: { flexGrow: 1 },
  kolom: { width: '100%', maxWidth: tataLetak.lebarMaks, alignSelf: 'center', flexGrow: 1 },
  kolomPenuh: { flex: 1, width: '100%', maxWidth: tataLetak.lebarMaks, alignSelf: 'center' },
  pintuTabWadah: { paddingHorizontal: ruang.tepi, paddingTop: ruang.r2 },
  pintuTabDesktop: { paddingTop: ruang.r3 },
});
