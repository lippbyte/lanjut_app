import React, { useEffect, useRef, useState } from 'react';
import { Main } from '@expo/html-elements';
import { Redirect, Slot, usePathname, useRouter } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';

import { LayarMemuat } from '../../components/layout/LayarMemuat';
import { OnboardingScreen } from '../../components/screens/auth/OnboardingScreen';
import { LewatiKontenAuthV2 } from '../../components/screens/v2/LewatiKontenAuthV2';
import { PengantarV2 } from '../../components/screens/v2/PengantarV2';
import { alurMasukV2Aktif } from '../../lib/fiturApp';
import { judulHalamanWebV2, ruteAwalApp } from '../../lib/navigasiV2';
import type { TujuanOnboarding } from '../../lib/onboarding';
import { useSesi } from '../../providers/AuthProvider';
import Constants from 'expo-constants';

// LANJUT_030: saklar dibaca sekali saat modul dimuat (nilai build, tidak berubah selama app jalan).
const ALUR_MASUK_V2 = alurMasukV2Aktif(Constants.expoConfig?.extra);
// LANJUT_031: alur v1 dan v2 sama-sama berujung ke navigasi yang sedang aktif menurut saklar.
const TUJUAN_MASUK = ruteAwalApp(Constants.expoConfig?.extra);

// Masuk/Daftar hanya untuk yang belum masuk; begitu sesi terbentuk (login atau daftar
// sukses), layout ini yang memindahkan pengguna ke Linimasa.
//
// Onboarding cerita (lib/onboarding.ts) tampil di sini, hanya saat app dibuka tanpa sesi
// tersimpan. Selama tampil, Masuk/Daftar belum dipasang (kolom nama pengguna Masuk ber-autoFocus
// akan membuka keyboard di balik onboarding). Begitu pengguna memilih, layar tujuan dipasang di
// bawahnya dan onboarding memudar di atasnya.
function AuthGroupLayout() {
  const { status, perluOnboarding, selesaikanOnboarding } = useSesi();
  const router = useRouter();
  const pathname = usePathname();
  const [memudar, setMemudar] = useState(false);
  if (status === 'memuat') return <LayarMemuat />;
  if (status === 'masuk' && TUJUAN_MASUK !== '/linimasa') return <Redirect href={TUJUAN_MASUK} />;
  if (status === 'masuk') return <Redirect href="/linimasa" />;

  const pilih = (tujuan: TujuanOnboarding) => {
    if (tujuan === 'daftar' && pathname !== '/daftar') router.replace('/daftar');
    if (tujuan === 'masuk' && pathname !== '/masuk') router.replace('/masuk');
    setMemudar(true);
    selesaikanOnboarding();
  };

  return (
    <View style={s.penuh}>
      {perluOnboarding ? null : <Slot />}
      {perluOnboarding || memudar ? (
        <OnboardingScreen keluar={!perluOnboarding} onPilih={pilih} onHilang={() => setMemudar(false)} />
      ) : null}
    </View>
  );
}

const KUNCI_PENGANTAR_WEB = 'lanjut_pengantar_dilihat';

function sudahLihatPengantarWeb(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(KUNCI_PENGANTAR_WEB) === '1';
  } catch {
    return false;
  }
}

function tandaiLihatPengantarWeb(): void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(KUNCI_PENGANTAR_WEB, '1');
  } catch {}
}

/**
 * Alur masuk v2 (LANJUT_030, saklar EXPO_PUBLIC_ALUR_MASUK_V2): pengantar tiga kartu menggantikan
 * onboarding cerita, dengan tujuan yang sama ('daftar', 'masuk', 'semula'). Kapan tampil juga sama
 * (perluOnboarding: app dibuka tanpa sesi tersimpan). Saat saklar mati, AuthGroupLayout v1 di atas
 * yang dipakai, tanpa perubahan.
 */
function AuthGroupLayoutV2() {
  const { status, perluOnboarding, selesaikanOnboarding } = useSesi();
  const router = useRouter();
  const pathname = usePathname();
  const [pengumumanRute, setPengumumanRute] = useState('');
  const ruteSebelumnyaRef = useRef<string | null>(null);

  useEffect(() => {
    if (status === 'masuk') tandaiLihatPengantarWeb();
  }, [status]);

  const pilih = (tujuan: TujuanOnboarding) => {
    tandaiLihatPengantarWeb();
    if (tujuan === 'daftar' && pathname !== '/daftar') router.replace('/daftar');
    if (tujuan === 'masuk' && pathname !== '/masuk') router.replace('/masuk');
    selesaikanOnboarding();
  };

  // Di Web (LANJUT_046): bila pengantar sudah dilihat di sesi tab ini atau deep-link eksplisit ke /daftar,
  // langsung tampilkan formulir tanpa menjebak muat ulang / pengalihan rute terlindungi di balik PengantarV2.
  const ruteWebBersih =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? (window.location?.pathname || '').replace(/\/+$/, '') || '/'
      : '';
  const ruteHookBersih = (pathname || '').replace(/\/+$/, '') || '/';
  const lewatiPengantarWeb =
    Platform.OS === 'web' &&
    (pathname === '/daftar' || sudahLihatPengantarWeb() || ruteHookBersih === '/daftar' || ruteWebBersih === '/daftar');
  const tampilPengantar = perluOnboarding && !lewatiPengantarWeb;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined' || status !== 'keluar') return;
    const kunciSekarang = tampilPengantar ? 'pengantar' : pathname;
    const judulWeb = tampilPengantar ? 'Selamat datang — LANJUT' : judulHalamanWebV2(pathname);
    document.title = judulWeb;
    if (ruteSebelumnyaRef.current === null) {
      ruteSebelumnyaRef.current = kunciSekarang;
      return;
    }
    if (ruteSebelumnyaRef.current === kunciSekarang) return;
    ruteSebelumnyaRef.current = kunciSekarang;
    setPengumumanRute(judulWeb);
    const idRaf = requestAnimationFrame(() => {
      if (document.querySelector('[role="dialog"]')) return;
      const utama = document.getElementById('konten-utama');
      if (!utama) return;
      const aktif = document.activeElement;
      if (aktif instanceof HTMLElement && utama.contains(aktif) && aktif !== utama) return;
      utama.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(idRaf);
  }, [pathname, status, tampilPengantar]);

  if (status === 'memuat') return <LayarMemuat />;
  if (status === 'masuk' && TUJUAN_MASUK !== '/linimasa') return <Redirect href={TUJUAN_MASUK} />;
  if (status === 'masuk') return <Redirect href="/linimasa" />;

  const fokusUtama = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const target = document.getElementById('konten-utama');
    if (target instanceof HTMLElement) {
      target.focus({ preventScroll: true });
    }
  };

  return (
    <View style={s.penuh}>
      <LewatiKontenAuthV2
        tampilLewati={!tampilPengantar}
        pengumuman={pengumumanRute}
        onFokusUtama={fokusUtama}
      />
      <Main id="konten-utama" tabIndex={-1} style={s.penuh}>
        {tampilPengantar ? <PengantarV2 onPilih={pilih} /> : <Slot />}
      </Main>
    </View>
  );
}

export default ALUR_MASUK_V2 ? AuthGroupLayoutV2 : AuthGroupLayout;

const s = StyleSheet.create({
  penuh: { flex: 1 },
});
