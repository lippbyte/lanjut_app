import React from 'react';
import Constants from 'expo-constants';
import { Redirect } from 'expo-router';

import { BidangV2 } from '../../components/screens/v2/BidangV2';
import { discoverAktif, navigasiV2Aktif } from '../../lib/fiturApp';

export default function Rute() {
  // LANJUT_024: saat saklar mati berkas ini tidak masuk bundel (metro.config.js). Ini lapis kedua.
  if (!discoverAktif(Constants.expoConfig?.extra)) return <Redirect href="/linimasa" />;
  // Bidang hanya ada di tampilan v2.
  if (!navigasiV2Aktif(Constants.expoConfig?.extra)) return <Redirect href={'/discover' as any} />;
  return <BidangV2 />;
}
