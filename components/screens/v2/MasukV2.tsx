import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import * as authApi from '../../../api/auth';
import { PESAN_SESI_BERAKHIR } from '../../../api/auth';
import { ApiError } from '../../../api/client';
import { useRuangMasuk } from '../../../hooks/useRuangMasuk';
import { ruang } from '../../../theme/v2';
import { useAuth } from '../../../hooks/useAuth';
import { TEKS_MASUK } from '../../../lib/alurMasukV2';
import { TEKS_DATA_AKUN } from '../../../lib/dataAkun';
import { useSesi } from '../../../providers/AuthProvider';
import { Centang, HeaderLayar, Isian, Kartu, PesanStatus, Tombol, type RefTeksIsian } from '../../v2';
import { TombolGoogle } from '../auth/TombolGoogle';
import { KerangkaV2, useKembaliMasuk } from './KerangkaV2';

/**
 * Masuk v2 (LANJUT_030). Kolom, rute, dan alur sama dengan v1 (LoginScreen dan MasukKodeEmail):
 * kata sandi, atau kode email (juga dipakai bila lupa kata sandi). Yang berubah hanya tampilan, dan
 * pilihan "Tetap masuk di HP ini" (bawaan aktif). Kata sandi hanya di state layar, tidak disimpan.
 * Sesudah berhasil, app/(auth)/_layout.tsx memindahkan siswa ke app (sama dengan v1).
 */
export function MasukV2() {
  const { pendek, lanskapPendek, tinggi } = useRuangMasuk();
  const router = useRouter();
  const { login, loginKode, resetGalat, loading, error, medan } = useAuth();
  const { alasanKeluar } = useSesi();
  const [cara, setCara] = useState<'sandi' | 'kode'>('sandi');
  const [tetapMasuk, setTetapMasuk] = useState(true);
  const [namaPengguna, setNamaPengguna] = useState('');
  const [kataSandi, setKataSandi] = useState('');
  const [galatLokal, setGalatLokal] = useState<string | null>(null);
  const [galatNama, setGalatNama] = useState<string | undefined>(undefined);
  const [galatSandi, setGalatSandi] = useState<string | undefined>(undefined);
  // Mode kode email (logika MasukKodeEmail v1).
  const [tahapKode, setTahapKode] = useState<'email' | 'kode'>('email');
  const [email, setEmail] = useState('');
  const [kode, setKode] = useState('');
  const [mengirim, setMengirim] = useState(false);
  const [galatKirim, setGalatKirim] = useState<string | null>(null);
  const [galatEmail, setGalatEmail] = useState<string | undefined>(undefined);
  const namaRef = useRef<RefTeksIsian>(null);
  const sandiRef = useRef<RefTeksIsian>(null);
  const emailRef = useRef<RefTeksIsian>(null);
  const kodeRef = useRef<RefTeksIsian>(null);

  useEffect(() => {
    if (cara === 'sandi') {
      if (medan.nama_pengguna) namaRef.current?.focus();
      else if (medan.kata_sandi) sandiRef.current?.focus();
    } else if (tahapKode === 'kode' && medan.kode) {
      kodeRef.current?.focus();
    }
  }, [cara, tahapKode, medan]);

  const masukSandi = () => {
    if (loading || mengirim) return;
    const namaKosong = !namaPengguna.trim();
    const sandiKosong = !kataSandi;
    if (namaKosong || sandiKosong) {
      setGalatNama(namaKosong ? TEKS_MASUK.isiNama : undefined);
      setGalatSandi(sandiKosong ? TEKS_MASUK.isiSandi : undefined);
      if (namaKosong) namaRef.current?.focus();
      else sandiRef.current?.focus();
      return;
    }
    setGalatNama(undefined);
    setGalatSandi(undefined);
    setGalatLokal(null);
    login(namaPengguna.trim(), kataSandi, { tetapMasuk });
  };

  const kirimKode = async () => {
    if (loading || mengirim) return;
    if (!email.trim()) {
      setGalatEmail(TEKS_MASUK.isiEmail);
      emailRef.current?.focus();
      return;
    }
    setMengirim(true);
    setGalatKirim(null);
    setGalatEmail(undefined);
    try {
      await authApi.kirimKodeEmail(email.trim());
      setKode('');
      setTahapKode('kode');
    } catch (err) {
      setGalatKirim(authApi.pesanUntuk(err));
      if (err instanceof ApiError && err.medan?.email && err.kode === 'VALIDASI_GAGAL') setGalatEmail(TEKS_MASUK.emailSalah);
      emailRef.current?.focus();
    } finally {
      setMengirim(false);
    }
  };

  const masukKode = () => {
    if (loading || mengirim) return;
    if (!/^\d{6}$/.test(kode.trim())) {
      setGalatLokal(TEKS_MASUK.kodeEnamAngka);
      kodeRef.current?.focus();
      return;
    }
    setGalatLokal(null);
    loginKode(email.trim(), kode.trim(), { tetapMasuk });
  };

  const gantiCara = (baru: 'sandi' | 'kode') => {
    resetGalat();
    setCara(baru);
    setGalatLokal(null);
    setGalatNama(undefined);
    setGalatSandi(undefined);
    setGalatEmail(undefined);
    setGalatKirim(null);
  };

  const gantiEmail = () => {
    resetGalat();
    setGalatLokal(null);
    setGalatKirim(null);
    setTahapKode('email');
  };
  const sibuk = loading || mengirim;
  const kembaliDariKode = tahapKode === 'kode' ? gantiEmail : () => gantiCara('sandi');
  useKembaliMasuk(cara === 'kode' ? kembaliDariKode : undefined, sibuk);

  const pilihanTetapMasuk = (
    <Centang label={TEKS_MASUK.tetapMasuk} keterangan={TEKS_MASUK.tetapMasukKet} dicentang={tetapMasuk} onUbah={setTetapMasuk} />
  );

  let isi: React.ReactNode;
  let aksi: React.ReactNode;
  if (cara === 'sandi') {
    isi = (
      <>
        <View style={[s.isian, tinggi < 680 && s.rapat, pendek && s.pendek, lanskapPendek && s.lanskap]}>
          <View style={lanskapPendek && s.kolom}>
            <Isian
              key="nama"
              label={TEKS_MASUK.namaPengguna}
              nilai={namaPengguna}
              onUbah={(t) => {
                setNamaPengguna(t);
                setGalatNama(undefined);
                setGalatLokal(null);
                if (error || medan.nama_pengguna) resetGalat();
              }}
              jenis="namaPengguna"
              galat={medan.nama_pengguna ?? galatNama}
              inputRef={namaRef}
              kunciKirim="next"
              onKirim={() => sandiRef.current?.focus()}
              wajib
              fokusAwal
            />
          </View>
          <View style={lanskapPendek && s.kolom}>
            <Isian
              label={TEKS_MASUK.kataSandi}
              nilai={kataSandi}
              onUbah={(t) => {
                setKataSandi(t);
                setGalatSandi(undefined);
                setGalatLokal(null);
                if (error || medan.kata_sandi) resetGalat();
              }}
              jenis="sandi"
              galat={medan.kata_sandi ?? galatSandi}
              inputRef={sandiRef}
              kunciKirim="go"
              onKirim={masukSandi}
              wajib
            />
          </View>
        </View>
        {pilihanTetapMasuk}
      </>
    );
    aksi = (
      <>
        {error && !medan.nama_pengguna && !medan.kata_sandi ? <PesanStatus jenis="galat">{error}</PesanStatus> : null}
        <Tombol label={TEKS_MASUK.masuk} penuh memuat={loading} onPress={masukSandi} />
        <Tombol varian="teks" label={TEKS_MASUK.denganKode} nonaktif={sibuk} penuh onPress={() => gantiCara('kode')} />
      </>
    );
  } else if (tahapKode === 'email') {
    isi = (
      <>
        <Isian
          key="email"
          label={TEKS_MASUK.email}
          petunjuk={TEKS_MASUK.emailKet}
          nilai={email}
          onUbah={(t) => {
            setEmail(t);
            setGalatEmail(undefined);
            setGalatKirim(null);
          }}
          jenis="email"
          galat={galatEmail}
          inputRef={emailRef}
          kunciKirim="send"
          onKirim={kirimKode}
          wajib
          fokusAwal
        />
        {pilihanTetapMasuk}
      </>
    );
    aksi = (
      <>
        {galatKirim && !galatEmail ? <PesanStatus jenis="galat">{galatKirim}</PesanStatus> : null}
        <Tombol label={TEKS_MASUK.kirimKode} penuh memuat={mengirim} onPress={kirimKode} />
        <Tombol varian="teks" label={TEKS_MASUK.denganSandi} nonaktif={sibuk} penuh onPress={() => gantiCara('sandi')} />
      </>
    );
  } else {
    isi = (
      <>
        <Kartu varian="lembut" keterangan={TEKS_MASUK.kodeTerkirim(email.trim())} />
        <Isian
          label={TEKS_MASUK.kodeMasuk}
          nilai={kode}
          onUbah={(t) => {
            setKode(t.replace(/\D/g, '').slice(0, 6));
            setGalatLokal(null);
            if (error || medan.kode) resetGalat();
          }}
          jenis="kode"
          galat={medan.kode ? TEKS_MASUK.periksaKode : galatLokal ?? undefined}
          inputRef={kodeRef}
          kunciKirim="go"
          onKirim={masukKode}
          wajib
          fokusAwal
        />
        {pilihanTetapMasuk}
      </>
    );
    const pesanKode = error || galatKirim;
    aksi = (
      <>
        {!medan.kode && pesanKode ? <PesanStatus jenis="galat">{pesanKode}</PesanStatus> : null}
        <Tombol label={TEKS_MASUK.masuk} penuh memuat={loading} nonaktif={mengirim} onPress={masukKode} />
        <Tombol varian="sekunder" label={TEKS_MASUK.kirimUlang} nonaktif={loading} penuh memuat={mengirim} onPress={kirimKode} />
        <Tombol
          varian="teks"
          label={TEKS_MASUK.gantiEmail}
          penuh
          nonaktif={sibuk}
          onPress={gantiEmail}
        />
      </>
    );
  }

  return (
    <KerangkaV2
      pose={cara === 'sandi' ? 'menyapa' : 'folder'}
      kunciLangkah={`${cara}-${tahapKode}`}
      padatAksi
      aksi={
        <>
          {aksi}
          <Tombol varian="teks" label={TEKS_MASUK.belumPunya} nonaktif={sibuk} penuh onPress={() => router.replace('/daftar')} />
        </>
      }
    >
      <HeaderLayar tanpaTepi judul={TEKS_MASUK.judul} ringkasan={cara === 'kode' ? TEKS_MASUK.ringkasanKode : pendek ? undefined : TEKS_MASUK.ringkasanSandi} />
      {alasanKeluar === 'sesi_berakhir' ? <Kartu varian="lembut" keterangan={PESAN_SESI_BERAKHIR} /> : null}
      {alasanKeluar === 'akun_dihapus' ? <Kartu varian="lembut" keterangan={TEKS_DATA_AKUN.akunDihapus} /> : null}
      {isi}
      <TombolGoogle v2 />
    </KerangkaV2>
  );
}

const s = StyleSheet.create({
  isian: { gap: ruang.r2 },
  rapat: { gap: ruang.r1 + ruang.r1 / 2 },
  pendek: { gap: ruang.r1 },
  lanskap: { flexDirection: 'row', gap: ruang.r3 },
  kolom: { flex: 1 },
});
