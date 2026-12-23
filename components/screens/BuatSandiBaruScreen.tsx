import React, { useState } from 'react';
import Constants from 'expo-constants';
import { View } from 'react-native';

import * as authApi from '../../api/auth';
import { ApiError } from '../../api/client';
import { galatSandiBaru } from '../../lib/sandiBaru';
import { alurMasukV2Aktif } from '../../lib/fiturApp';
import { HeaderLayar, Isian, PesanStatus, Tombol as TombolV2 } from '../v2';
import { KerangkaV2 } from './v2/KerangkaV2';
import { useSesi } from '../../providers/AuthProvider';
import { AuthLayout, Field, Input, PesanGalat, TautanBawah, TombolUtama, authStyles } from './auth/AuthUI';

/**
 * LANJUT_083d — layar wajib "Buat kata sandi baru" (gerbang di app/(app)/_layout.tsx). Tampil
 * setelah pemilik email mengambil alih akun lama yang emailnya belum terverifikasi: kata sandi
 * lama sudah dicabut di server. Tidak ada tombol lewati; satu-satunya jalan lain adalah keluar.
 * Setelah tersimpan, profil di AuthProvider tidak lagi `perlu_sandi_baru` dan gerbang lepas.
 *
 * Teks DRAF (salinan teks, blok LANJUT_083d), belum disetujui PM.
 */
export function BuatSandiBaruScreen() {
  const { token, perbaruiPengguna, keluar } = useSesi();
  const [sandi, setSandi] = useState('');
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [galatMedan, setGalatMedan] = useState<string | undefined>(undefined);

  const simpan = async () => {
    const lokal = galatSandiBaru(sandi);
    setGalatMedan(lokal ?? undefined);
    setGalat(null);
    if (lokal || !token) return;
    setProses(true);
    try {
      await perbaruiPengguna(await authApi.buatSandiBaru(token, sandi));
    } catch (err) {
      setGalat(authApi.pesanUntuk(err));
      if (err instanceof ApiError && err.medan?.kata_sandi_baru) setGalatMedan(err.medan.kata_sandi_baru);
    } finally {
      setProses(false);
    }
  };

  if (alurMasukV2Aktif(Constants.expoConfig?.extra)) {
    return (
      <KerangkaV2 pose="folder" aksi={
        <>
          {galat ? <PesanStatus jenis="galat">{galat}</PesanStatus> : null}
          <TombolV2 label="Simpan kata sandi" penuh memuat={proses} onPress={simpan} />
          <TombolV2 label="Keluar" penuh varian="teks" nonaktif={proses} onPress={() => void keluar()} />
        </>
      }>
        <HeaderLayar tanpaTepi judul="Buat kata sandi baru"
          ringkasan="Emailmu sudah terverifikasi. Kata sandi lama akun ini sudah tidak berlaku, jadi buat kata sandi baru dulu sebelum lanjut." />
        <Isian jenis="sandiBaru" label="Kata sandi baru" petunjuk="Minimal 8 karakter." nilai={sandi}
          wajib galat={galatMedan} onUbah={setSandi} kunciKirim="go" onKirim={proses ? undefined : simpan} />
      </KerangkaV2>
    );
  }
  return (
    <AuthLayout
      judul="Buat kata sandi baru"
      pengantar="Emailmu sudah terverifikasi. Kata sandi lama akun ini sudah tidak berlaku, jadi buat kata sandi baru dulu sebelum lanjut."
    >
      <View style={authStyles.form}>
        <Field label="Kata sandi baru" hint="Minimal 8 karakter." galat={galatMedan}>
          <Input
            value={sandi}
            onChangeText={setSandi}
            placeholder="Minimal 8 karakter"
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            autoFocus
            returnKeyType="go"
            onSubmitEditing={simpan}
          />
        </Field>
        <PesanGalat teks={galat} />
        <TombolUtama label="Simpan kata sandi" labelProses="Menyimpan…" proses={proses} onPress={simpan} />
        <TautanBawah teks="Mau berhenti dulu?" tautan="Keluar" onPress={() => void keluar()} />
      </View>
    </AuthLayout>
  );
}
