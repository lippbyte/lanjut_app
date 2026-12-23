import React from 'react';
import { Platform, View } from 'react-native';
import {
  Briefcase,
  CalendarBlank,
  Camera,
  CaretDown,
  CaretLeft,
  CaretRight,
  Check,
  Compass,
  DeviceMobile,
  DotsThree,
  DownloadSimple,
  Eye,
  EyeSlash,
  Flag,
  FolderSimple,
  GraduationCap,
  ImageSquare,
  Info,
  LinkSimple,
  ListChecks,
  MagnifyingGlass,
  Moon,
  Pause,
  PawPrint,
  Play,
  Plus,
  ShieldCheck,
  SidebarSimple,
  SignOut,
  Signpost,
  Star,
  Storefront,
  Sun,
  Target,
  Trash,
  Trophy,
  User,
  Warning,
  X,
  type Icon,
  type IconWeight,
} from 'phosphor-react-native';

import { ukuran as ukuranToken } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';

const IKON_V2 = {
  panah: CaretRight,
  kembali: CaretLeft,
  bawah: CaretDown,
  centang: Check,
  waspada: Warning,
  info: Info,
  lihat: Eye,
  sembunyi: EyeSlash,
  arah: Compass,
  tujuan: Target,
  jelajah: MagnifyingGlass,
  waktu: CalendarBlank,
  langkah: ListChecks,
  jalur: Signpost,
  karier: Briefcase,
  pendidikan: GraduationCap,
  usaha: Storefront,
  bintang: Star,
  jeda: Pause,
  putar: Play,
  rekamJejak: FolderSimple,
  profil: User,
  akun: ShieldCheck,
  sidebar: SidebarSimple,
  tutup: X,
  sistem: DeviceMobile,
  terang: Sun,
  gelap: Moon,
  tambah: Plus,
  foto: ImageSquare,
  kamera: Camera,
  tautan: LinkSimple,
  hapus: Trash,
  lainnya: DotsThree,
  unduh: DownloadSimple,
  keluar: SignOut,
  // UX Refinement 02: jejak progres (jejak kaki kelinci menuju bendera tujuan) dan pencapaian.
  jejak: PawPrint,
  bendera: Flag,
  piala: Trophy,
} as const satisfies Record<string, Icon>;

export type NamaIkonV2 = keyof typeof IKON_V2;
export type BobotIkonV2 = Extract<IconWeight, 'regular' | 'bold' | 'fill'>;

/**
 * Pembungkus Phosphor Icons untuk seluruh komponen dan layar v2 (LANJUT_031b).
 * Ukuran baku dari `ukuran.ikon` / `ukuran.ikonBesar`; bobot konsisten (`regular` bawaan,
 * `bold` untuk centang, `fill` untuk tab aktif).
 */
export function Ikon({
  nama,
  ukuran: u = ukuranToken.ikon,
  warna: w,
  bobot,
  dekoratif = true,
  label,
}: {
  nama: NamaIkonV2;
  ukuran?: number;
  warna?: string;
  bobot?: BobotIkonV2;
  dekoratif?: boolean;
  label?: string;
}) {
  const { warna: warnaTema } = useTemaV2();
  const Komponen = IKON_V2[nama];
  const bobotAktif: IconWeight = bobot ?? (nama === 'centang' ? 'bold' : 'regular');
  const elemen = <Komponen size={u} color={w ?? warnaTema.aksen} weight={bobotAktif} />;
  if (!dekoratif) {
    if (!label) return elemen;
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        role={Platform.OS === 'web' ? 'img' : undefined}
      >
        {elemen}
      </View>
    );
  }
  return (
    <View
      aria-hidden={Platform.OS === 'web' ? true : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {elemen}
    </View>
  );
}
