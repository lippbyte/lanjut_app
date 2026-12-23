import React, { useEffect, useRef, useState } from 'react';
import Constants from 'expo-constants';
import { AccessibilityInfo, BackHandler, Image, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useRuangMasuk } from '../../../hooks/useRuangMasuk';
import { TEKS_PENGANTAR } from '../../../lib/alurMasukV2';
import { kelolaDataAkunAktif } from '../../../lib/fiturApp';
import type { TujuanOnboarding } from '../../../lib/onboarding';
import { LEBAR_KARTU_AUTH_V2 } from '../../../lib/responsifV2';
import { elevasi, garis, radius, ruang, tataLetak, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Sentuh, Teks, Tombol } from '../../v2';
import { KELINCI } from '../../v2/aset';
import { LangitMasukV2, type PoseMasuk } from './LangitMasukV2';

const POSE: PoseMasuk[] = ['menyapa', 'eksplorasi', 'membaca'];

// Kalimat unduh/hapus data hanya ditulis bila fiturnya menyala di build yang sama (LANJUT_030 §4.B).
const KELOLA_DATA = kelolaDataAkunAktif(Constants.expoConfig?.extra);

/** Isi tiap kartu pengantar (dipakai juga tes batas kata). */
export function isiKartuPengantar(kelolaData: boolean) {
  return TEKS_PENGANTAR.kartu.map((k, i) =>
    i === TEKS_PENGANTAR.kartu.length - 1 && kelolaData ? { ...k, isi: `${k.isi} ${TEKS_PENGANTAR.kelolaData}` } : k
  );
}

/**
 * Pengantar alur masuk v2 (LANJUT_030, dua mode LANJUT_031b): tiga kartu geser sebelum masuk.
 * Tiga tujuan yang sama dengan onboarding v1:
 * 'daftar' (Mulai), 'masuk' (Saya sudah punya akun), 'semula' (Lewati).
 */
export function PengantarV2({ onPilih }: { onPilih: (tujuan: TujuanOnboarding) => void }) {
  const { mode, warna } = useTemaV2();
  const { top, bottom, left, right, tinggi: height, lebar: width, fontScale, desktop, pendek, batasKeyboard } = useRuangMasuk();
  const [lebar, setLebar] = useState(Math.min(width, tataLetak.lebarMaks));
  const kurangiGerak = useKurangiGerak();
  const [indeks, setIndeks] = useState(0);
  const geser = useRef<ScrollView>(null);
  const mulaiRef = useRef<View>(null);
  const berikutRef = useRef<View>(null);
  const sebelumnya = useRef(indeks);
  const kartu = isiKartuPengantar(KELOLA_DATA);

  const keKartu = (i: number) => {
    const target = Math.max(0, Math.min(kartu.length - 1, i));
    setIndeks(target);
    geser.current?.scrollTo({ x: target * lebar, animated: !kurangiGerak });
  };

  const pengumuman = `${TEKS_PENGANTAR.kartuKe(indeks + 1, kartu.length)}. ${kartu[indeks].judul}`;
  useEffect(() => {
    if (sebelumnya.current === indeks) return;
    sebelumnya.current = indeks;
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(pengumuman);
    if (Platform.OS !== 'web') return;
    // Kontrol tepi yang baru saja dipakai sudah tidak ada di pohon aksesibilitas.
    const tujuan = indeks === 0 ? berikutRef : indeks === kartu.length - 1 ? mulaiRef : null;
    const wadah = tujuan?.current as unknown as HTMLElement | null;
    wadah?.querySelector<HTMLElement>('[role="button"], button')?.focus();
  }, [indeks, kartu.length, pengumuman]);

  const keKartuRef = useRef(keKartu);
  keKartuRef.current = keKartu;
  const indeksRef = useRef(indeks);
  indeksRef.current = indeks;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      if (typeof document !== 'undefined' && document.querySelector('[role="dialog"]')) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        keKartuRef.current(indeksRef.current + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        keKartuRef.current(indeksRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    geser.current?.scrollTo({ x: indeksRef.current * lebar, animated: false });
  }, [lebar]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (indeksRef.current === 0) return false;
      keKartuRef.current(indeksRef.current - 1);
      return true;
    });
    return () => sub.remove();
  }, []);

  const tinggi = top + Math.max(ruang.r8 * 3, Math.min(height * (fontScale > 1.15 ? 0.32 : 0.46), width, tataLetak.lebarMaks));
  const lewati = <Tombol varian="teks" label={TEKS_PENGANTAR.lewati} onPress={() => onPilih('semula')} />;
  const panah = (mundur: boolean) => {
    const target = indeks + (mundur ? -1 : 1);
    if (target < 0 || target >= kartu.length) return null;
    const denganTeks = !mundur && fontScale <= 1.15 && lebar >= 300;
    return (
      <Sentuh peran="button" label={mundur ? TEKS_PENGANTAR.sebelumnya : TEKS_PENGANTAR.berikutnya}
        onPress={() => keKartu(target)}
        gaya={({ ditekan, hover }) => [s.panah, denganTeks && s.berikutnya, {
          backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.permukaan,
          borderColor: warna.garisHalus,
        }]}>
        {denganTeks ? <Teks varian="badanKecil" warna="aksen">{TEKS_PENGANTAR.berikutnya}</Teks> : null}
        <Ikon nama={mundur ? 'kembali' : 'panah'} warna={warna.aksen} />
      </Sentuh>
    );
  };

  return (
    <GayaHurufV1>
      <ScrollView style={[s.akar, batasKeyboard, { backgroundColor: desktop ? warna.permukaan : warna.halaman }]}
        contentContainerStyle={[s.gulir, desktop && s.gulirDesktop,
          { paddingLeft: left + (desktop ? ruang.r3 : 0), paddingRight: right + (desktop ? ruang.r3 : 0) },
          desktop && { paddingTop: top + ruang.r4, paddingBottom: bottom + ruang.r4 }]}>
        <View style={[desktop ? s.desktop : s.mobile,
          desktop && { backgroundColor: warna.halaman, borderColor: warna.garisHalus },
          desktop && (mode === 'terang' ? elevasi.angkat : elevasi.datar)]}>
          {!pendek ? <LangitMasukV2 pose={POSE[indeks]} tinggi={tinggi} samping={desktop} atas={desktop ? 0 : top} /> : null}
          {!desktop && !pendek ? (
            <View style={[s.lewati, { top: top + ruang.r2, backgroundColor: warna.halaman }]}>{lewati}</View>
          ) : null}
          <View style={[s.lembar, { backgroundColor: warna.halaman },
            desktop ? s.kanan : pendek ? [s.ringkas, { paddingTop: top + ruang.r1, paddingBottom: bottom + ruang.r1 }]
              : [s.bawah, { paddingBottom: bottom + ruang.r2 }]]}>
            {desktop ? <View style={s.lewatiDesktop}>{lewati}</View> : null}
            <View style={[s.isi, pendek && s.rapat]}>
              {pendek ? (
                <View style={s.navigasi}>
                  <Image source={KELINCI[POSE[indeks]].sumber} style={s.pendamping} resizeMode="contain"
                    accessible={false} aria-hidden fadeDuration={0} />
                  {lewati}
                </View>
              ) : null}
              <View style={s.cerita} onLayout={(e) => setLebar(e.nativeEvent.layout.width)}>
                <ScrollView ref={geser} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
                  style={s.geser} scrollEventThrottle={16}
                  onScroll={Platform.OS !== 'web' ? undefined : (e) => {
                    const halaman = e.nativeEvent.contentOffset.x / lebar;
                    const i = Math.round(halaman);
                    if (i >= 0 && i < kartu.length && i !== indeksRef.current && Math.abs(halaman - i) < 0.005) setIndeks(i);
                  }}
                  onMomentumScrollEnd={(e) => setIndeks(Math.max(0, Math.min(kartu.length - 1, Math.round(e.nativeEvent.contentOffset.x / lebar))))}>
                  {kartu.map((k, i) => {
                    const aktif = i === indeks;
                    return (
                      <View key={k.judul} style={[s.kartu, { width: lebar }]}
                        accessible={aktif} accessibilityLabel={aktif ? `${k.judul}. ${k.isi}` : undefined}
                        accessibilityElementsHidden={!aktif}
                        importantForAccessibility={aktif ? 'yes' : 'no-hide-descendants'}
                        {...(Platform.OS === 'web' && !aktif ? ({ 'aria-hidden': true, inert: true } as const) : null)}>
                        <Teks varian={aktif ? 'h1' : 'judulKecil'} gaya={pendek ? undefined : s.judul}>{k.judul}</Teks>
                        <Teks warna="teksSekunder">{k.isi}</Teks>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
              <View style={s.navigasi}>
                {panah(true)}
                <View style={s.titik} accessible role="status" accessibilityLiveRegion="polite"
                  aria-atomic aria-live="polite" accessibilityLabel={Platform.OS === 'web' ? undefined : pengumuman}>
                  <View style={s.pembaca}><Teks varian="keterangan">{pengumuman}</Teks></View>
                  {kartu.map((k, i) => <View key={k.judul} style={[s.bulat,
                    { backgroundColor: i === indeks ? warna.aksen : warna.garisKontrol },
                    i === indeks && s.aktif]} />)}
                </View>
                {indeks < kartu.length - 1 ? <View ref={berikutRef}>{panah(false)}</View> : null}
              </View>
              <View style={s.aksi}>
                <View ref={mulaiRef}>
                  <Tombol label={TEKS_PENGANTAR.mulai} penuh onPress={() => onPilih('daftar')} />
                </View>
                <Tombol varian="teks" label={TEKS_PENGANTAR.sudahPunyaAkun} penuh onPress={() => onPilih('masuk')} />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </GayaHurufV1>
  );
}

const s = StyleSheet.create({
  akar: { flex: 1 },
  gulir: { flexGrow: 1 },
  gulirDesktop: { alignItems: 'center', justifyContent: 'center' },
  mobile: { flexGrow: 1 },
  desktop: { width: '100%', maxWidth: LEBAR_KARTU_AUTH_V2 * 2, minHeight: ruang.r8 * 9,
    flexDirection: 'row', borderRadius: radius.hero, borderWidth: garis.tipis, overflow: 'hidden' },
  lewati: { position: 'absolute', right: ruang.r2, borderRadius: radius.pil },
  ringkas: { flexGrow: 1 },
  rapat: { gap: ruang.r1 },
  pendamping: { width: ruang.r6, height: ruang.r6 },
  pembaca: { position: 'absolute', width: garis.tipis, height: garis.tipis, overflow: 'hidden', opacity: 0 },
  lewatiDesktop: { alignSelf: 'flex-end' },
  lembar: { paddingHorizontal: ruang.r3 },
  bawah: { marginTop: -ruang.r3, borderTopLeftRadius: radius.hero, borderTopRightRadius: radius.hero,
    paddingTop: ruang.r3, flexGrow: 1 },
  kanan: { width: '52%', paddingHorizontal: ruang.r4, paddingVertical: ruang.r3 },
  isi: { width: '100%', maxWidth: tataLetak.lebarMaks, alignSelf: 'center', flexGrow: 1, justifyContent: 'center', gap: ruang.r2 },
  cerita: { width: '100%' },
  geser: { flexGrow: 0 },
  kartu: { gap: ruang.r1 },
  judul: { fontSize: ruang.r4 - ruang.r1 / 2, lineHeight: ruang.r4 + ruang.r1 / 2 },
  navigasi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  berikutnya: { paddingHorizontal: ruang.r2, gap: ruang.r1 },
  panah: { minHeight: ukuran.sentuhMin, flexDirection: 'row', borderRadius: radius.pil, borderWidth: garis.tipis,
    alignItems: 'center', justifyContent: 'center' },
  titik: { flexDirection: 'row', gap: ruang.r1 },
  bulat: { width: ruang.r1, height: ruang.r1, borderRadius: radius.pil },
  aktif: { width: ruang.r3 },
  aksi: { gap: ruang.r1 },
});
