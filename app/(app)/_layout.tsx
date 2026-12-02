import React from 'react';
import Constants from 'expo-constants';
import { Navigator, Redirect, usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppShell } from '../../components/layout/AppShell';
import { AppShellV2 } from '../../components/screens/v2/AppShellV2';
import { LayarMemuat } from '../../components/layout/LayarMemuat';
import { BuatSandiBaruScreen } from '../../components/screens/BuatSandiBaruScreen';
import { IsiJenisSekolahScreen, IsiKelasScreen } from '../../components/screens/IsiKelasScreen';
import { PromptKebijakan } from '../../components/screens/TerimaKebijakan';
import { PromptKebijakanV2 } from '../../components/screens/v2/KebijakanV2';
import { GerbangArahV2 } from '../../components/screens/v2/KecenderunganV2';
import { useTanyaArahV2 } from '../../hooks/useArahV2';
import { alatBelajarAktif, modeGelapAktif, navigasiV2Aktif } from '../../lib/fiturApp';
import { belumIsiJenisSekolah } from '../../lib/jenjang';
import { ruteAlatBelajarTertutup, tujuanPengalihanV1DiV2 } from '../../lib/navigasiV2';
import { perluBuatSandiBaru } from '../../lib/sandiBaru';
import { useSesi } from '../../providers/AuthProvider';
import { ObrolanProvider } from '../../providers/ObrolanProvider';

const EXTRA = Constants.expoConfig?.extra;
const NAVIGASI_V2 = navigasiV2Aktif(EXTRA);
const MODE_GELAP = modeGelapAktif(EXTRA);
const ALAT_BELAJAR = alatBelajarAktif(EXTRA);

// LANJUT_031: navigasi v2 (saklar EXPO_PUBLIC_NAVIGASI_V2, mati bawaan). Saat mati, AppShell v1
// berjalan persis seperti sebelumnya.
const Shell = navigasiV2Aktif(Constants.expoConfig?.extra) ? AppShellV2 : AppShell;

// Satu-satunya layar yang tetap terbuka selama gerbang isi kelas / jenis
// sekolah: Data Akun (tempat mengisi keduanya, juga tombol Keluar).
const TERBUKA_TANPA_KELAS = '/akun';

// Pelindung rute, berurutan:
//   1. auth        — hanya untuk pengguna yang sudah masuk;
//   1b. sandi baru — LANJUT_083d: kata sandi lama dicabut (pemilik email mengambil alih akun);
//      layar "Buat kata sandi baru" menutup SEMUA rute (termasuk Data Akun), tanpa tombol
//      lewati, sampai sandi baru tersimpan. Gerbang lain menunggu sesudahnya;
//   2. isi kelas   — akun tanpa kelas wajib mengisinya dulu (LANJUT_036);
//      lalu kelas 10–12 tanpa jenis sekolah memilih SMA/SMK/MA (LANJUT_038)
//      — dua langkah berurutan, tidak pernah satu layar;
//   3. layar biasa — di dalamnya gerbang kelas 12 vs placeholder (LANJUT_035);
//   4. prompt kebijakan privasi (LANJUT_048) — HANYA sesudah gerbang 2 beres
//      (tidak menggantikan atau menumpuk di atas gerbang), bila kebijakan versi
//      berlaku belum diterima. Tidak memblokir: "Nanti saja" menutupnya untuk
//      sisa sesi login. Tidak tampil di /terima-kebijakan (layar yang sama).
// Gerbang 2 dibaca dari kelas & jenis sekolah AKUN (bukan state layar), jadi menutup app di
// tengah gerbang lalu membukanya lagi kembali ke gerbang yang sama, dan
// gerbang hilang begitu keduanya tersimpan.
/**
 * Slot berpenjaga (LANJUT_049): mempertahankan navigator `(app)` tetap terpasang agar status rute
 * & pengalihan v2 tidak pernah ter-reset, sembari mencegah rute v1 pengganti atau Alat belajar
 * yang tertutup me-mount komponen dan request API latar belakang sebelum pengalihan selesai.
 */
function SlotAplikasi() {
  const { state, descriptors } = Navigator.useContext();
  const pathname = usePathname();
  const aktif = state.routes[state.index];
  if (NAVIGASI_V2) {
    const namaRute = aktif?.name ? `/${aktif.name}` : pathname;
    if (
      tujuanPengalihanV1DiV2(pathname) ||
      tujuanPengalihanV1DiV2(namaRute) ||
      ruteAlatBelajarTertutup(pathname, ALAT_BELAJAR) ||
      ruteAlatBelajarTertutup(namaRute, ALAT_BELAJAR)
    ) {
      return null;
    }
  }
  return descriptors[aktif.key]?.render() ?? null;
}

export default function AppLayout() {
  const { status, pengguna } = useSesi();
  const pathname = usePathname();
  // LANJUT_030 (alur masuk v2): pertanyaan kecenderungan arah sesudah gerbang v1. Saklar mati →
  // selalu 'tidak' (tanpa membaca penyimpanan atau memanggil API), jadi semua di bawah sama dengan v1.
  const arah = useTanyaArahV2(status === 'masuk' ? pengguna : null);
  if (status === 'memuat') return <LayarMemuat />;
  if (status === 'keluar') return <Redirect href="/masuk" />;

  const perluSandi = perluBuatSandiBaru(pengguna);
  const tanpaKelas = !!pengguna && !pengguna.kelas;
  const tanpaJenis = !!pengguna && belumIsiJenisSekolah(pengguna.kelas, pengguna.jenis_sekolah);
  const tertahan = perluSandi || ((tanpaKelas || tanpaJenis) && pathname !== TERBUKA_TANPA_KELAS);
  const bolehPromptKebijakan = !!pengguna && !perluSandi && !tanpaKelas && !tanpaJenis && pathname !== '/terima-kebijakan' && arah.keadaan === 'tidak';
  return (
    // key: riwayat obrolan (hanya di memori) tidak terbawa ke akun lain dan
    // hilang saat keluar — layout ini tidak dirender lagi saat status 'keluar'.
    <ObrolanProvider key={pengguna?.id} namaTampilan={pengguna?.nama_tampilan}>
      {/* Navigator tetap terpasang selama gerbang & pengalihan tampil agar state expo-router utuh,
          sedangkan SlotAplikasi menahan mount rute tertutup hingga redirect selesai. */}
      <View style={tertahan || arah.keadaan !== 'tidak' ? s.tersembunyi : s.penuh}>
        <Navigator initialRouteName={NAVIGASI_V2 ? 'arah-saya' : 'linimasa'}>
          <Shell>
            <SlotAplikasi />
          </Shell>
        </Navigator>
      </View>
      {perluSandi ? <BuatSandiBaruScreen /> : tertahan ? tanpaKelas ? <IsiKelasScreen /> : <IsiJenisSekolahScreen /> : null}
      {arah.keadaan === 'tanya' ? <GerbangArahV2 arah={arah} /> : arah.keadaan === 'menunggu' ? <LayarMemuat /> : null}
      {bolehPromptKebijakan ? (NAVIGASI_V2 || MODE_GELAP ? <PromptKebijakanV2 /> : <PromptKebijakan />) : null}
    </ObrolanProvider>
  );
}

const s = StyleSheet.create({
  penuh: { flex: 1 },
  tersembunyi: { display: 'none' },
});
