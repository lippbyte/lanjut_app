import React from 'react';
import Constants from 'expo-constants';
import { Redirect } from 'expo-router';

import { RencanaBidangV2 } from '../../components/screens/v2/BidangV2';
import { discoverAktif, jalurTujuanAktif, navigasiV2Aktif } from '../../lib/fiturApp';
import { useSesi } from '../../providers/AuthProvider';

export default function Rute() {
  const { pengguna } = useSesi();
  const extra = Constants.expoConfig?.extra;
  // LANJUT_024: saat saklar mati berkas ini tidak masuk bundel (metro.config.js). Ini lapis kedua.
  if (!discoverAktif(Constants.expoConfig?.extra)) return <Redirect href="/linimasa" />;
  // Menyimpan rencana butuh tampilan v2 dan fitur Jalur & Tujuan.
  if (!navigasiV2Aktif(extra) || !jalurTujuanAktif(extra)) return <Redirect href={'/discover' as any} />;
  return <RencanaBidangV2 key={pengguna?.id} />;
}
