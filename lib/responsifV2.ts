/**
 * Fondasi tata letak responsif v2 (LANJUT_045).
 * Modul murni (tanpa React/Expo) agar breakpoint, lebar konten, grid, dan konfigurasi sidebar
 * desktop/tablet dapat diuji langsung dari server/tests tanpa menyentuh business logic.
 *
 * Satu codebase, tiga ukuran layar:
 *   - mobile  : < 768 px     (Bottom TabBarV2 + Header mobile, kolom <= 420 px)
 *   - tablet  : 768–1023 px  (Sidebar compact rail 88 px + konten adaptif 2 kolom)
 *   - desktop : >= 1024 px   (Sidebar penuh 256 px, bisa diciutkan ke 88 px + konten 2–3 kolom)
 */
import { gerak } from '../theme/v2/token';
import { durasiGerak } from './kurangiGerak';
import { TEKS_AKUN_PRIVASI_V2 } from './akunPrivasiV2';
import { TEKS_ARAH_SAYA } from './arahSaya';
import { TEKS_JALUR_SAYA_V2 } from './jalurSayaV2';
import { TEKS_JEJAK_WAKTU } from './jejakWaktuV2';
import { TEKS_JELAJAH_V2 } from './jelajahV2';
import { TEKS_LANGKAH_SAYA } from './langkahSayaV2';
import { KONFIGURASI_TAB_V2, normalisasiPathnameV2, type SaklarNavigasiV2 } from './navigasiV2';
import { TEKS_REKAM_JEJAK_V2 } from './rekamJejakV2';

export const BREAKPOINT_V2 = {
  tablet: 768,
  desktop: 1024,
  lebar: 1280,
} as const;

export type ModeLayar = 'mobile' | 'tablet' | 'desktop';

/** Menentukan kategori viewport secara terpusat dari lebar jendela. */
export function modeLayarDariLebar(lebar: number): ModeLayar {
  if (!Number.isFinite(lebar) || lebar < BREAKPOINT_V2.tablet) return 'mobile';
  if (lebar < BREAKPOINT_V2.desktop) return 'tablet';
  return 'desktop';
}

export const LEBAR_SIDEBAR_V2 = {
  penuh: 256,
  ringkas: 88,
} as const;

export type KonfigurasiAnimasiSidebarV2 = {
  lebarTarget: number;
  durasiMs: number;
  kurva: readonly [number, number, number, number];
  beranimasi: boolean;
};

/**
 * Parameter animasi lebar sidebar desktop/tablet (LANJUT_116).
 * Beralih 256↔88 px (+ inset kiri) selama `gerak.durasi.standar` (200 ms) memakai
 * `gerak.kurva.standar` ([0.2, 0, 0, 1]), dan langsung tanpa animasi bila "Kurangi gerakan" aktif.
 */
export function konfigurasiAnimasiSidebarV2(
  ringkas: boolean,
  kurangiGerak: boolean,
  insetKiri = 0
): KonfigurasiAnimasiSidebarV2 {
  const insetAman = Number.isFinite(insetKiri) && insetKiri > 0 ? insetKiri : 0;
  const lebarDasar = ringkas ? LEBAR_SIDEBAR_V2.ringkas : LEBAR_SIDEBAR_V2.penuh;
  const durasiMs = durasiGerak(gerak.durasi.standar, kurangiGerak, false);
  return {
    lebarTarget: lebarDasar + insetAman,
    durasiMs,
    kurva: gerak.kurva.standar,
    beranimasi: durasiMs > 0,
  };
}

export const LEBAR_KARTU_AUTH_V2 = 520;
export const LEBAR_PENGANTAR_DESKTOP_V2 = 480;

export const TEKS_SIDEBAR_V2 = {
  navigasiUtama: 'Navigasi utama',
  perluas: 'Perluas navigasi',
  ciutkan: 'Ciutkan navigasi',
} as const;

export type JenisWadahKonten = 'mobile' | 'dashboard' | 'form' | 'baca' | 'modal';

export const LEBAR_KONTEN_V2 = {
  mobile: 420,
  tablet: {
    dashboard: 840,
    form: 640,
    baca: 680,
    modal: 540,
  },
  desktop: {
    dashboard: 1040,
    form: 680,
    baca: 720,
    modal: 580,
  },
} as const;

/** Lebar maksimum wadah konten sesuai kategori layar dan jenis halaman. */
export function lebarKontenMaks(mode: ModeLayar, jenis: JenisWadahKonten): number {
  if (mode === 'mobile' || jenis === 'mobile') return LEBAR_KONTEN_V2.mobile;
  return LEBAR_KONTEN_V2[mode][jenis];
}

/** Tinggi dialog modal terpusat pada tablet & desktop agar konten flex/ScrollView tidak kempis di Web. */
export function tinggiDialogDesktop(tinggiLayar: number): number {
  if (!Number.isFinite(tinggiLayar) || tinggiLayar <= 0) return 600;
  return Math.max(360, Math.min(Math.round(tinggiLayar * 0.84), 680));
}

/** Padding horizontal utama di luar/tepi wadah konten sesuai ukuran layar. */
export function paddingHorizontalKonten(mode: ModeLayar): number {
  if (mode === 'desktop') return 40;
  if (mode === 'tablet') return 24;
  return 16;
}

/** Jumlah kolom grid responsif (tidak pernah memaksa lebih dari 1 kolom di mobile). */
export function kolomGridV2(mode: ModeLayar, maksKolom: 2 | 3 = 2): 1 | 2 | 3 {
  if (mode === 'mobile') return 1;
  if (mode === 'tablet') return 2;
  return maksKolom;
}

const RUTE_DASHBOARD = new Set([
  '/arah-saya',
  '/discover',
  '/discover-bidang',
  '/jejak-waktu',
  '/langkah-saya',
  '/jalur-tujuan',
  '/portofolio',
  '/discover-profil',
  '/akun',
]);

const RUTE_BACA = new Set(['/terima-kebijakan', '/kebijakan-privasi']);

/** Menentukan jenis lebar wadah konten untuk setiap rute dalam sesi. */
export function jenisWadahUntukRute(pathname: string): JenisWadahKonten {
  const bersih = normalisasiPathnameV2(pathname);
  if (RUTE_DASHBOARD.has(bersih)) return 'dashboard';
  if (RUTE_BACA.has(bersih)) return 'baca';
  return 'form';
}

// ---------------------------------------------------------------------------------------------
// Konfigurasi Sidebar Desktop & Tablet (100% mengikuti rute aktual Expo Router & saklar aktif)
// ---------------------------------------------------------------------------------------------

export type KelompokSidebarV2 = 'utama' | 'pendukung';

export type IdSidebarV2 =
  | 'arah_saya'
  | 'jelajah'
  | 'jejak_waktu'
  | 'langkah_saya'
  | 'jalur_saya'
  | 'rekam_jejak'
  | 'profil_saya'
  | 'akun';

export type NamaIkonSidebarV2 =
  | 'arah'
  | 'jelajah'
  | 'waktu'
  | 'langkah'
  | 'jalur'
  | 'rekamJejak'
  | 'profil'
  | 'akun';

export type ItemSidebarV2 = {
  id: IdSidebarV2;
  href: string;
  label: string;
  labelSingkat: string;
  ikon: NamaIkonSidebarV2;
  kelompok: KelompokSidebarV2;
};

type DefinisiSidebarV2 = ItemSidebarV2 & {
  saklar?: 'discover' | 'jalurTujuan' | 'portofolio';
};

const labelTab = (id: string, cadangan: string): string =>
  KONFIGURASI_TAB_V2.find((t) => t.id === id)?.label ?? cadangan;

/**
 * Daftar sumber tunggal item sidebar desktop/tablet v2.
 * Seluruh rute adalah rute Expo Router aktual; label & urutan utama selaras dengan `KONFIGURASI_TAB_V2` (K47 / LANJUT_049).
 * Tidak pernah memuat tautan ke fitur yang dinonaktifkan atau 17 rute Alat belajar v1.
 */
export const KONFIGURASI_SIDEBAR_V2: readonly DefinisiSidebarV2[] = [
  // Navigasi utama (urutan identik dengan TabBarV2 mobile)
  {
    id: 'arah_saya',
    href: '/arah-saya',
    label: labelTab('arah_saya', 'Arah Saya'),
    labelSingkat: 'Arah',
    ikon: 'arah',
    kelompok: 'utama',
  },
  {
    id: 'jelajah',
    href: '/discover',
    label: TEKS_JELAJAH_V2.judul,
    labelSingkat: TEKS_JELAJAH_V2.judul,
    ikon: 'jelajah',
    kelompok: 'utama',
    saklar: 'discover',
  },
  {
    id: 'langkah_saya',
    href: '/langkah-saya',
    label: labelTab('langkah_saya', TEKS_LANGKAH_SAYA.judul),
    labelSingkat: 'Langkah',
    ikon: 'langkah',
    kelompok: 'utama',
  },
  {
    id: 'jejak_waktu',
    href: '/jejak-waktu',
    label: labelTab('jejak_waktu', TEKS_JEJAK_WAKTU.judul),
    labelSingkat: 'Waktu',
    ikon: 'waktu',
    kelompok: 'utama',
  },
  {
    id: 'jalur_saya',
    href: '/jalur-tujuan',
    label: labelTab('jalur_saya', TEKS_JALUR_SAYA_V2.judul || TEKS_ARAH_SAYA.pintuJalurSayaJudul),
    labelSingkat: 'Jalur',
    ikon: 'jalur',
    kelompok: 'utama',
    saklar: 'jalurTujuan',
  },
  // Area pendukung
  {
    id: 'rekam_jejak',
    href: '/portofolio',
    label: TEKS_REKAM_JEJAK_V2.judul,
    labelSingkat: 'Rekam',
    ikon: 'rekamJejak',
    kelompok: 'pendukung',
    saklar: 'portofolio',
  },
  {
    id: 'profil_saya',
    href: '/discover-profil',
    label: 'Profil Saya',
    labelSingkat: 'Profil',
    ikon: 'profil',
    kelompok: 'pendukung',
    saklar: 'discover',
  },
  {
    id: 'akun',
    href: '/akun',
    label: TEKS_AKUN_PRIVASI_V2.judul,
    labelSingkat: 'Akun',
    ikon: 'akun',
    kelompok: 'pendukung',
  },
];

/** Menyaring item sidebar berdasarkan saklar fitur aktif (0 tautan ke fitur mati). */
export function daftarSidebarV2(saklar: SaklarNavigasiV2): ItemSidebarV2[] {
  const hasil: ItemSidebarV2[] = [];
  for (const item of KONFIGURASI_SIDEBAR_V2) {
    if (item.saklar && !saklar[item.saklar]) continue;
    hasil.push({
      id: item.id,
      href: item.href,
      label: item.label,
      labelSingkat: item.labelSingkat,
      ikon: item.ikon,
      kelompok: item.kelompok,
    });
  }
  return hasil;
}

/** Pemetaan rute anak ke item induknya di sidebar agar active state selalu tepat. */
const INDUK_SIDEBAR_V2: Readonly<Record<string, IdSidebarV2>> = {
  '/arah-saya': 'arah_saya',
  '/discover': 'jelajah',
  '/discover-refleksi': 'jelajah',
  '/discover-bidang': 'jelajah',
  '/discover-rencana': 'jelajah',
  '/jejak-waktu': 'jejak_waktu',
  '/linimasa': 'jejak_waktu',
  '/langkah-saya': 'langkah_saya',
  '/daftar-periksa': 'langkah_saya',
  '/jalur-tujuan': 'jalur_saya',
  '/jalur-tujuan-tulis': 'jalur_saya',
  '/portofolio': 'rekam_jejak',
  '/portofolio-tulis': 'rekam_jejak',
  '/portofolio-butir': 'rekam_jejak',
  '/discover-profil': 'profil_saya',
  '/akun': 'akun',
  '/hapus-akun': 'akun',
  '/terima-kebijakan': 'akun',
};

/** Menentukan item sidebar aktif dari `pathname` aktual (termasuk rute anak). */
export function itemSidebarAktifV2(pathname: string, items: readonly ItemSidebarV2[]): IdSidebarV2 | null {
  const bersih = normalisasiPathnameV2(pathname);
  const langsung = items.find((item) => item.href === bersih);
  if (langsung) return langsung.id;
  const induk = INDUK_SIDEBAR_V2[bersih];
  if (induk && items.some((item) => item.id === induk)) return induk;
  return items[0]?.id ?? null;
}

/** Teks halaman 404 v2 (LANJUT_046) — bebas istilah teknis, Bahasa Indonesia, sesuai nada produk. */
export const TEKS_TIDAK_DITEMUKAN_V2 = {
  judul: 'Halaman tidak ditemukan',
  ringkasan: 'Alamat yang kamu buka tidak tersedia atau fiturnya belum diaktifkan.',
  keBeranda: 'Kembali ke beranda',
  keMasuk: 'Ke halaman Masuk',
  kembali: 'Kembali ke halaman sebelumnya',
} as const;


/** True bila `pathname` adalah halaman utama yang langsung ditautkan di sidebar. */
export function adalahRuteUtamaSidebar(pathname: string, items: readonly ItemSidebarV2[]): boolean {
  const bersih = normalisasiPathnameV2(pathname);
  return items.some((item) => item.href === bersih);
}
