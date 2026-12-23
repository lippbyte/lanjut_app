import type { ViewStyle } from 'react-native';

/**
 * Logika murni di balik umpan sentuh `Sentuh` (UX Refinement 01, dirombak di UX Refinement 02), dipisah supaya
 * dapat diuji tanpa React Native.
 */

/**
 * Jenis umpan tekan. Umpan mengikuti BENTUK YANG TERLIHAT, bukan kotak area sentuh (UX Refinement 02):
 *   - `kartu`: permukaan besar yang terlihat (latar atau garis). Lapisan tonal selebar permukaannya, tanpa mengecil.
 *   - `tombol`: kontrol kecil berlatar atau berbingkai (tombol, pil, ubin). Lapisan tonal dan mengecil sedikit.
 *   - `ikon`: kontrol yang hanya berisi simbol. Bulatan halus yang memeluk simbol, bukan persegi area sentuh.
 *   - `baris`: baris dan tautan tanpa permukaan sendiri. Isinya meredup; tidak ada kotak berwarna.
 *   - `bebas`: gambar bebas (maskot). Hanya mengecil sedikit.
 *   - `tanpa`: tanpa umpan (kontrol yang bentuknya sudah bereaksi sendiri).
 */
export type JenisTekan = 'kartu' | 'tombol' | 'ikon' | 'baris' | 'bebas' | 'tanpa';
export type BentukLapisan = 'kontrol' | 'halo' | 'tanpa';
export type KunciSkala = 'tombol' | 'ikon' | 'bebas' | 'tanpa';

export type WatakTekan = {
  /** Bentuk lapisan keadaan: seluas kontrol (mengikuti sudutnya), bulatan halo, atau tidak ada. */
  lapisan: BentukLapisan;
  /** Skala yang dipakai (nama token), `tanpa` = tidak mengecil. Permukaan lebar tidak pernah mengecil. */
  skala: KunciSkala;
  /** Isi meredup (opacity) sebagai umpan, untuk kontrol tanpa permukaan sendiri. */
  redam: boolean;
};

const WATAK: Readonly<Record<JenisTekan, WatakTekan>> = {
  kartu: { lapisan: 'kontrol', skala: 'tanpa', redam: false },
  tombol: { lapisan: 'kontrol', skala: 'tombol', redam: false },
  ikon: { lapisan: 'halo', skala: 'ikon', redam: false },
  baris: { lapisan: 'tanpa', skala: 'tanpa', redam: true },
  bebas: { lapisan: 'tanpa', skala: 'bebas', redam: false },
  tanpa: { lapisan: 'tanpa', skala: 'tanpa', redam: false },
};

export function watakTekan(jenis: JenisTekan): WatakTekan {
  return WATAK[jenis];
}

/**
 * Skala tekan untuk kontrol selebar `lebar`: susut mendatar (jumlah dua tepi) tidak melebihi `susutMaks`.
 * Persentase tetap memberi susut besar pada permukaan lebar (3% dari 324 pt hampir 10 pt) dan itu terbaca sebagai
 * kotak yang mengempis, bukan tombol yang ditekan. Lebar belum diketahui (0) memakai `skalaDasar` apa adanya.
 */
export function skalaTekanUntukLebar(skalaDasar: number, lebar: number, susutMaks: number): number {
  if (!Number.isFinite(lebar) || lebar <= 0) return skalaDasar;
  return Math.min(1, Math.max(skalaDasar, 1 - susutMaks / lebar));
}

/**
 * Jeda sebelum umpan tekan tampil. Di layar sentuh (web dengan penunjuk kasar) jari yang baru mulai menggulir
 * tidak boleh membuat sorotan berkedip, jadi umpan menunggu sebentar; penunjuk halus (mouse) langsung.
 * Perangkat bawaan (Android, iOS) memakai perilaku sistem sendiri, jadi tidak ada jeda tambahan.
 */
export function jedaUmpanTekan(web: boolean, penunjukKasar: boolean, jedaSentuh: number): number {
  return web && penunjukKasar ? jedaSentuh : 0;
}

/** Sisa waktu agar umpan yang sangat singkat tetap terlihat sekilas selama `tampilMin` (0 bila sudah cukup lama). */
export function sisaTampilUmpan(mulaiMs: number, kiniMs: number, tampilMin: number): number {
  return Math.max(0, tampilMin - (kiniMs - mulaiMs));
}

/**
 * Di web, fokus yang datang dari papan ketik cocok dengan `:focus-visible`, fokus dari klik atau ketukan tidak.
 * Di perangkat (`web` = false), `onFocus` hanya datang dari papan ketik atau pembaca layar, jadi selalu dianggap terlihat.
 */
export function fokusTerlihat(e: { target?: unknown; currentTarget?: unknown } | undefined, web: boolean): boolean {
  if (!web) return true;
  const el = (e?.target ?? e?.currentTarget) as { matches?: (s: string) => boolean } | undefined;
  try {
    return typeof el?.matches === 'function' ? el.matches(':focus-visible') : true;
  } catch {
    // Peramban lama tanpa `:focus-visible`: lebih baik cincin tampil daripada papan ketik kehilangan tempat.
    return true;
  }
}

/**
 * Kontrol yang di keadaan diamnya tidak punya sudut sama sekali (baris daftar selebar layar, sel bilah tab) bukan kartu:
 * ia tidak boleh mengecil saat ditekan, dan latarnya tidak boleh berganti menjadi persegi (itulah "kotak statis" yang
 * terasa pada baris Akun). Nilai yang bukan angka (persen, string) dianggap bersudut.
 */
export function tanpaSudut(gaya: ViewStyle | undefined): boolean {
  const g = (gaya ?? {}) as Record<string, unknown>;
  return Object.keys(g).every((k) => !/Radius$/.test(k) || g[k] === undefined || g[k] === 0);
}

/**
 * Sudut lapisan keadaan = sudut kontrol dikurangi tebal garisnya, supaya lapisan pas di dalam bingkai.
 * Kontrol tanpa sudut sendiri (misalnya sel bilah tab, yang pil aktifnya digambar di dalam) memakai `bawaan`,
 * supaya sorotan tekan dan hover tidak pernah berupa persegi bersudut tajam.
 */
export function sudutLapisan(gaya: ViewStyle | undefined, bawaan = 0): ViewStyle {
  const g = gaya ?? {};
  const tebal = typeof g.borderWidth === 'number' ? g.borderWidth : 0;
  const angka = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined);
  const sudut = (khusus: unknown): number => Math.max(0, (angka(khusus) ?? angka(g.borderRadius) ?? 0) - tebal);
  const hasil = {
    borderTopLeftRadius: sudut(g.borderTopLeftRadius),
    borderTopRightRadius: sudut(g.borderTopRightRadius),
    borderBottomLeftRadius: sudut(g.borderBottomLeftRadius),
    borderBottomRightRadius: sudut(g.borderBottomRightRadius),
  };
  const semuaNol = Object.values(hasil).every((v) => v === 0);
  return semuaNol && bawaan > 0
    ? { borderTopLeftRadius: bawaan, borderTopRightRadius: bawaan, borderBottomLeftRadius: bawaan, borderBottomRightRadius: bawaan }
    : hasil;
}
