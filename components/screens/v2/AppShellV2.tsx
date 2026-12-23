import React, { useEffect, useMemo, useRef, useState } from 'react';
import { A, Main } from '@expo/html-elements';
import { useFonts } from '@expo-google-fonts/poppins';
import Constants from 'expo-constants';
import { useGlobalSearchParams, usePathname, useRouter } from 'expo-router';
import { Animated, BackHandler, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { TEKS_ARAH_SAYA } from '../../../lib/arahSaya';
import { alatBelajarAktif, discoverAktif, jalurTujuanAktif, kelolaDataAkunAktif, portofolioAktif } from '../../../lib/fiturApp';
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
import { garis, radius, ruang, tataLetak, ukuran, warnaTerang } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Sentuh, Teks } from '../../v2';
import { AppBarV2, tinggiAppBar, useTransisiHalaman } from './AppBarV2';
import { MasukHalamanKonteks, gayaMasuk } from './MasukHalaman';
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
/** Redesain 01D dan 02: halaman berkepala langit; app bar mobile melayang transparan di atasnya. */
const RUTE_LANGIT = new Set(['/arah-saya', '/langkah-saya', '/jejak-waktu', '/jalur-tujuan', '/jalur-tujuan-tulis', '/discover']);

/**
 * Shell navigasi v2 (LANJUT_031, dua mode + Phosphor LANJUT_031b, saklar EXPO_PUBLIC_NAVIGASI_V2).
 * - Membaca daftar tab dari satu konfigurasi (`lib/navigasiV2.ts`).
 * - Memuat Source Sans 3 lokal untuk tipografi badan v2 bila belum dimuat oleh alur masuk v2.
 * - Transisi singkat antarlayar dan tab yang tunduk pada "Kurangi gerakan".
 * - Menangani tombol kembali Android tanpa perulangan antar-tab.
 * - Menyediakan pintu ke Akun & Privasi di Profil Saya. Pilihan tema berada di dalam halaman akun.
 */
export function AppShellV2({ children }: { children: React.ReactNode }) {
  useFonts({
    SourceSans3_400Regular: require('../../../assets/fonts/SourceSans3_400Regular.ttf'),
    SourceSans3_600SemiBold: require('../../../assets/fonts/SourceSans3_600SemiBold.ttf'),
  });

  const { mode, warna } = useTemaV2();
  const { mode: modeLayar, pakaiSidebar, paddingH, lebarKonten } = useResponsifV2();
  const pathname = usePathname();
  // Dua tahap Jelajah memakai path yang sama. Mulai dari atas saat berganti
  // tahap, tetapi jangan memindahkan fokus saat membandingkan tab jalur.
  const { jalur, tujuan } = useGlobalSearchParams();
  const tahapLanjutan = (pathname === '/discover-bidang' && !!jalur) ||
    (pathname === '/discover-rencana' && !!tujuan);
  const router = useRouter();
  const { pengguna } = useSesi();
  const { top } = useSafeAreaInsets();
  // Web: saat papan ketik memindahkan fokus ke kontrol di tepi layar, peramban menggulir secukupnya sampai kontrol
  // menempel di tepi, dan cincin fokusnya terpotong tepi itu (atau tertutup app bar). `scroll-padding` memberi ruang napas.
  const napasGulir = (Platform.OS === 'web'
    ? { scrollPaddingTop: (pakaiSidebar ? 0 : tinggiAppBar(top)) + ruang.r1, scrollPaddingBottom: ruang.r2 }
    : null) as unknown as ViewStyle | null;
  const kurangiGerak = useKurangiGerak();
  const tabs = useMemo(() => daftarTabV2(SAKLAR), []);
  const sidebarItems = useMemo(() => daftarSidebarV2(SAKLAR), []);
  const aktif = tabAktifV2(pathname, tabs);
  const diAreaAkun = adalahAreaAkunV2(pathname);
  const aktifSidebar = itemSidebarAktifV2(pathname, sidebarItems);
  const adalahUtamaSidebar = adalahRuteUtamaSidebar(pathname, sidebarItems);
  const judulAnak = judulHalamanAnakV2(pathname, pengguna?.kelas, tabs);
  const pintuTab = PINTU_TAB_V2.find((p) => p.diRute === pathname) ?? null;
  const ringkas = (pathname === '/akun' && !SAKLAR.kelolaDataAkun) ||
    pathname === '/discover-profil' || pathname === '/terima-kebijakan';
  const maksLebarKonten = lebarKonten(jenisWadahUntukRute(pathname));
  const [sidebarRingkas, setSidebarRingkas] = useState(modeLayar === 'tablet');
  const [skipFokus, setSkipFokus] = useState(false);
  const [pengumumanRute, setPengumumanRute] = useState('');
  // Redesain 01D: app bar Arah Saya transparan sampai halaman digulir. Nilai sama tidak memicu render ulang.
  const [tergulir, setTergulir] = useState(false);
  useEffect(() => setTergulir(false), [pathname]);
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
  }, [pathname, judulAnak, tahapLanjutan]);

  // Halaman berlangit menerima nilai masuk di lembarnya (langit, app bar, dan tab bar tetap diam). Halaman lain
  // dipudarkan seluruhnya di sini; app bar dan tab bar memang berada di luar pembungkus ini.
  const muncul = useTransisiHalaman(pathname);
  const masukDiLembar = RUTE_LANGIT.has(pathname);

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
            <AppBarV2
              top={top}
              judulAnak={judulAnak}
              menyatu={RUTE_LANGIT.has(pathname)}
              ringkas={ringkas}
              tergulir={tergulir}
              diAreaAkun={diAreaAkun}
              labelAkun={TEKS_NAVIGASI_V2.tombolAkunLabel}
              onAkun={() => {
                if (pathname !== '/akun') router.push('/akun' as any);
              }}
              onKembali={kembaliAtas}
            />
          ) : null}

          <Main
            id="konten-utama"
            tabIndex={-1}
            style={StyleSheet.flatten([s.main, { backgroundColor: latarIsi }])}
          >
            <MasukHalamanKonteks.Provider value={masukDiLembar ? muncul : null}>
              <Animated.View style={StyleSheet.flatten([s.isiAnimasi, pakaiSidebar && s.mainDesktop, !masukDiLembar && gayaMasuk(muncul)])}>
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
                    style={StyleSheet.flatten([s.gulirWadah, { backgroundColor: latarIsi }, napasGulir])}
                    contentContainerStyle={StyleSheet.flatten([s.gulir, { backgroundColor: latarIsi }])}
                    keyboardShouldPersistTaps="handled"
                    onScroll={(e) => setTergulir(e.nativeEvent.contentOffset.y > ruang.r1)}
                    scrollEventThrottle={32}
                  >
                    <View
                      style={StyleSheet.flatten([
                        s.kolom,
                        pakaiSidebar && { maxWidth: maksLebarKonten, paddingHorizontal: paddingH },
                      ])}
                    >
                      {pakaiSidebar && judulAnak && RUTE_LANGIT.has(pathname) ? (
                        <GayaHurufV1>
                          <Sentuh peran="button" label={TEKS_ARAH_SAYA.kembali} onPress={kembaliAtas}
                            gaya={() => s.kembaliLangit}>
                            <Ikon nama="kembali" warna={warna.aksen} />
                            <Teks varian="badanTebal" warna="aksen">{TEKS_ARAH_SAYA.kembali}</Teks>
                          </Sentuh>
                        </GayaHurufV1>
                      ) : pakaiSidebar && !adalahUtamaSidebar && judulAnak && !ringkas ? (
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
                            tekan="ikon"
                            gaya={() => s.tombolKembali}
                          >
                            <Ikon nama="kembali" ukuran={ukuran.ikon} warna={warna.teks} />
                          </Sentuh>
                          <Teks varian="label" baris={1} gaya={s.judulAnak}>
                            {judulAnak}
                          </Teks>
                        </View>
                      ) : null}
                      {children}
                      {!pakaiSidebar && pintuTab ? (
                        <GayaHurufV1>
                          <Sentuh
                            peran="link"
                            label={pintuTab.label}
                            onPress={() => router.push(pintuTab.keHref as any)}
                            tekan="baris"
                            gaya={() => [s.pintuTabWadah, { borderTopColor: warna.garisHalus }]}
                          >
                            <Ikon nama="akun" />
                            <Teks varian="badanTebal" gaya={s.judulAnak}>{pintuTab.label}</Teks>
                            <Ikon nama="panah" />
                          </Sentuh>
                        </GayaHurufV1>
                      ) : null}
                    </View>
                  </ScrollView>
                )}
              </Animated.View>
            </MasukHalamanKonteks.Provider>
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
  barisAnak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  kembaliLangit: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: ruang.r1,
    paddingRight: ruang.r2, marginTop: ruang.r2, borderRadius: radius.pil,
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
  pintuTabWadah: {
    marginHorizontal: ruang.tepi, marginBottom: ruang.r3, paddingVertical: ruang.r2,
    borderTopWidth: garis.tipis, flexDirection: 'row', alignItems: 'center', gap: ruang.r2,
  },
});
