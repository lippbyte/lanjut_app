import React, { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Platform, View } from 'react-native';

import { AuthLayout, Keterangan, PesanGalat, TombolUtama, authStyles } from '../components/screens/auth/AuthUI';
import { useAuth } from '../hooks/useAuth';
import { alurMasukV2Aktif } from '../lib/fiturApp';
import { KerangkaV2 } from '../components/screens/v2/KerangkaV2';
import { HeaderLayar, PesanStatus, PlaceholderMemuat, Teks, Tombol } from '../components/v2';
import { KUNCI_NONCE_GOOGLE, hasilDariFragmen, hasilDariParam, hasilSah } from '../lib/googleMasuk';
import { ruteAwalApp } from '../lib/navigasiV2';
import { useSesi } from '../providers/AuthProvider';
import { color } from '../theme/tokens';

// DRAF (docs/salinan-teks-lanjut.md §4.21), belum disetujui PM.
const PESAN_GAGAL = 'Masuk dengan Google belum berhasil. Coba lagi dari layar Masuk.';

type JendelaGoogle = Window & { ambilHasilGoogleSekali?: () => Record<string, unknown> };

function bacaHasil(param: Record<string, unknown>) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return hasilDariParam(param);
  // Ekspor web mengambil callback sebelum hidrasi (public/callback-google.js).
  const awal = (window as JendelaGoogle).ambilHasilGoogleSekali?.();
  const { hash, search, pathname } = window.location;
  // Jalur cadangan untuk host tanpa template HTML dan navigasi dalam aplikasi.
  if (hash || search) window.history.replaceState(window.history.state, '', pathname);
  if (awal) return hasilDariParam(awal);
  return hasilDariFragmen(hash || search);
}

/**
 * LANJUT_083 — tujuan kembali dari Google (alur lengkap di lib/googleMasuk.ts).
 * Di luar grup (auth) supaya tetap terpasang walau onboarding sedang tampil saat
 * app dibuka lewat tautan `lanjut://masuk-google?...`.
 */
export default function MasukGoogle() {
  const param = useLocalSearchParams();
  const router = useRouter();
  const { status } = useSesi();
  const { loginGoogle, error } = useAuth();
  const [galat, setGalat] = useState<string | null>(null);
  const [selesai, setSelesai] = useState(false);
  const sudahJalan = useRef(false);
  const memeriksa = useRef(false);

  useEffect(() => {
    const periksa = async () => {
      const hasil = bacaHasil(param);
      if (memeriksa.current) return;
      memeriksa.current = true;
      setSelesai(false);
      setGalat(null);
      try {
        const nonce = await AsyncStorage.getItem(KUNCI_NONCE_GOOGLE).catch(() => null);
        await AsyncStorage.removeItem(KUNCI_NONCE_GOOGLE).catch(() => {});
        if (!nonce || !hasilSah(hasil, nonce)) {
          setGalat(PESAN_GAGAL);
          return;
        }
        await loginGoogle(hasil.idToken, nonce);
      } finally {
        memeriksa.current = false;
        setSelesai(true);
      }
    };
    if (!sudahJalan.current) {
      sudahJalan.current = true;
      void periksa();
    }
    if (Platform.OS !== 'web') return;
    // Host tanpa skrip awal dapat menulis ulang URL dari state saat hidrasi.
    const frame = requestAnimationFrame(() => {
      const { pathname, hash, search } = window.location;
      if (/^\/masuk-google\/?$/.test(pathname) && (hash || search)) {
        window.history.replaceState(window.history.state, '', pathname);
      }
    });
    // Kembali/maju atau fragmen kedua dapat memakai dokumen yang sama.
    const saatBerubah = () => {
      const { pathname, hash, search } = window.location;
      if (/^\/masuk-google\/?$/.test(pathname) && ((window as JendelaGoogle).ambilHasilGoogleSekali || hash || search)) {
        void periksa();
      }
    };
    window.addEventListener('popstate', saatBerubah, true);
    window.addEventListener('hashchange', saatBerubah, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('popstate', saatBerubah, true);
      window.removeEventListener('hashchange', saatBerubah, true);
    };
  }, [loginGoogle, param]);

  if (status === 'masuk') return <Redirect href={ruteAwalApp(Constants.expoConfig?.extra)} />;

  const pesan = galat ?? error;
  if (alurMasukV2Aktif(Constants.expoConfig?.extra)) {
    return (
      <KerangkaV2 pose="folder" aksi={selesai ? (
        <Tombol label="Kembali ke Masuk" penuh onPress={() => router.replace('/masuk')} />
      ) : null}>
        <HeaderLayar tanpaTepi judul="Masuk dengan Google" />
        {!selesai ? <PlaceholderMemuat baris={2} label="Sebentar, kami memeriksa akun Google-mu." /> : (
          <>
            {pesan ? <PesanStatus jenis="galat">{pesan}</PesanStatus> : null}
            <Teks>Kamu juga bisa masuk dengan kata sandi atau kode email.</Teks>
          </>
        )}
      </KerangkaV2>
    );
  }
  return (
    <AuthLayout judul="Masuk dengan Google" pengantar="Sebentar, kami memeriksa akun Google-mu.">
      <View style={authStyles.form}>
        {!selesai ? <ActivityIndicator color={color.blue500} /> : null}
        {selesai && pesan ? <PesanGalat teks={pesan} /> : null}
        {selesai ? (
          <>
            <Keterangan>Kamu juga bisa masuk dengan kata sandi atau kode email.</Keterangan>
            <TombolUtama label="Kembali ke Masuk" labelProses="" proses={false} onPress={() => router.replace('/masuk')} />
          </>
        ) : null}
      </View>
    </AuthLayout>
  );
}
