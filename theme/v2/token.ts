/**
 * Token tema v2 selain warna (LANJUT_029, usulan di docs/desain-token-v2.md). Modul murni.
 * Belum dipakai layar mana pun.
 *
 * Skala font sistem dihormati: ukuran di sini adalah ukuran dasar, dan komponen v2 tidak
 * mematikan allowFontScaling serta tidak memberi tinggi tetap pada wadah teks.
 */
import type { TextStyle } from 'react-native';

/**
 * Poppins untuk judul dan tombol; Source Sans 3 untuk isi (design.md §3, keputusan 20 Nov 2026).
 * Source Sans 3 Regular dan SemiBold adalah berkas lokal berlisensi SIL OFL di assets/fonts/
 * (LANJUT_030), dimuat app/_layout.tsx hanya bila alur masuk v2 atau galeri komponen menyala.
 * Bila belum termuat, React Native memakai huruf sistem.
 */
export const keluargaHuruf = {
  judulTebal: 'Poppins_600SemiBold',
  judulSedang: 'Poppins_500Medium',
  badan: 'SourceSans3_400Regular',
  badanTebal: 'SourceSans3_600SemiBold',
  // Restore v1: Poppins juga untuk isi, dipakai lewat GayaHurufV1 (theme/v2/konteks.tsx).
  poppinsBadan: 'Poppins_400Regular',
  poppinsSedang: 'Poppins_500Medium',
} as const;

/** Nama keluarga untuk badan menurut design.md §3. */
export const HURUF_BADAN_TUJUAN = 'Source Sans 3';

export type VarianTeks =
  | 'hero'
  | 'h1'
  | 'h2'
  | 'judulKecil'
  | 'label'
  | 'badan'
  | 'badanTebal'
  | 'badanKecil'
  | 'keterangan'
  | 'tombol';

/** Ukuran dasar dalam pt/dp. Rasio tinggi baris 1,3 untuk judul dan 1,45–1,55 untuk badan. */
export const tipografi: Readonly<Record<VarianTeks, TextStyle & { fontSize: number; lineHeight: number }>> = {
  hero: { fontFamily: keluargaHuruf.judulTebal, fontSize: 30, lineHeight: 38 },
  h1: { fontFamily: keluargaHuruf.judulTebal, fontSize: 28, lineHeight: 36 },
  h2: { fontFamily: keluargaHuruf.judulSedang, fontSize: 20, lineHeight: 28 },
  judulKecil: { fontFamily: keluargaHuruf.judulTebal, fontSize: 17, lineHeight: 24 },
  label: { fontFamily: keluargaHuruf.judulTebal, fontSize: 17, lineHeight: 24 },
  badan: { fontFamily: keluargaHuruf.badan, fontSize: 17, lineHeight: 26 },
  badanTebal: { fontFamily: keluargaHuruf.badanTebal, fontSize: 17, lineHeight: 26 },
  badanKecil: { fontFamily: keluargaHuruf.badan, fontSize: 15, lineHeight: 22 },
  keterangan: { fontFamily: keluargaHuruf.badan, fontSize: 14, lineHeight: 20 },
  tombol: { fontFamily: keluargaHuruf.judulTebal, fontSize: 16, lineHeight: 22 },
};

/**
 * Skala tipografi identitas v1 (Poppins untuk semua peran, restore v1 15 Des 2026). Ukuran mengikuti
 * theme/tokens.ts v1 (body 16/26, bodySm 14/22) dengan dua keputusan: teks pendukung tidak lebih kecil
 * dari 14 (v1 memakai 13), dan H1 24/30 (standar EDILAKSO). Dipakai hanya di dalam GayaHurufV1.
 */
export const tipografiPoppins: Readonly<Record<VarianTeks, TextStyle & { fontSize: number; lineHeight: number }>> = {
  // Sapaan hero Living Companion: satu-satunya teks 30 pt, khusus kepala beranda (pengecualian komposisi hero).
  hero: { fontFamily: keluargaHuruf.judulTebal, fontSize: 30, lineHeight: 38 },
  h1: { fontFamily: keluargaHuruf.judulTebal, fontSize: 24, lineHeight: 30 },
  h2: { fontFamily: keluargaHuruf.judulTebal, fontSize: 20, lineHeight: 28 },
  judulKecil: { fontFamily: keluargaHuruf.judulTebal, fontSize: 18, lineHeight: 24 },
  label: { fontFamily: keluargaHuruf.judulSedang, fontSize: 16, lineHeight: 22 },
  badan: { fontFamily: keluargaHuruf.poppinsBadan, fontSize: 16, lineHeight: 26 },
  badanTebal: { fontFamily: keluargaHuruf.poppinsSedang, fontSize: 16, lineHeight: 26 },
  badanKecil: { fontFamily: keluargaHuruf.poppinsBadan, fontSize: 14, lineHeight: 22 },
  keterangan: { fontFamily: keluargaHuruf.poppinsBadan, fontSize: 14, lineHeight: 20 },
  tombol: { fontFamily: keluargaHuruf.judulTebal, fontSize: 16, lineHeight: 22 },
};

export const gayaAngkaTabular: TextStyle = { fontVariant: ['tabular-nums'] };

/** Jarak: kelipatan 8. Tepi kiri-kanan layar 16 (360 px → kolom isi 328 px). */
export const ruang = {
  r1: 8,
  r2: 16,
  r3: 24,
  r4: 32,
  r5: 40,
  r6: 48,
  r8: 64,
  tepi: 16,
} as const;

export const radius = {
  kecil: 8,
  sedang: 16,
  besar: 24,
  /** Kartu hero, lembar atas, dan bilah tab melayang (standar EDILAKSO: hero 28, kartu isi 24). */
  hero: 28,
  pil: 999,
} as const;

export const garis = {
  tipis: 1,
  fokus: 2,
} as const;

/** Elevasi minimal: datar (garis tipis saja) atau satu bayangan halus tanpa blur besar. */
export const elevasi = {
  datar: {},
  angkat: { boxShadow: '0px 1px 3px rgba(26, 26, 26, 0.08)' },
  /** Hanya untuk elemen yang benar-benar terangkat dari halaman: bilah tab melayang dan panel pengaturan maskot. */
  melayang: { boxShadow: '0px 4px 16px rgba(26, 26, 26, 0.12)' },
} as const;

/**
 * Ukuran (pt/dp). sentuhMin 48 = batas sentuh minimal (standar EDILAKSO dan Android 48 dp;
 * dinaikkan dari 44 di LANJUT-UI-REDESIGN-01). Ikon dan lingkaran ikon kelipatan 4 atau 8.
 */
export const ukuran = {
  sentuhMin: 48,
  /** Tinggi kelinci pendamping di kepala beranda: biasa, layar pendek (tinggi di bawah 760), dan layar lebar (dirapatkan di UX Refinement 01: 156/108/188 menjadi 136/96/168). */
  maskotHero: 136,
  maskotRingkas: 96,
  maskotLebar: 168,
  /** Lebar maksimal gelembung petunjuk di samping kelinci. */
  gelembungMaks: 320,
  ikonCentang: 16,
  ikon: 20,
  ikonBesar: 32,
  /** Label kecil bilah tab dan eyebrow (hanya huruf kapital pendek, bukan teks bacaan). */
  teksKecil: 12,
  barisKecil: 16,
  lingkaranIkon: 64,
  /** Garis tengah sorotan tekan ikon (UX Refinement 02): bulatan yang memeluk ikon di dalam area sentuh 48, bukan persegi 48. */
  halo: 40,
  kolomGandaMin: 96,
  pilMin: 96,
  fokusNeg: -2,
  kerangkaBaris: 16,
  kerangkaPendek: '60%',
} as const;

/**
 * Gerak: singkat dan tenang. Gerak non-esensial mati bila "Kurangi gerakan" di perangkat
 * menyala (lib/kurangiGerak.ts, hooks/useKurangiGerak.ts). Kurva = titik kontrol bezier.
 */
export const gerak = {
  durasi: { cepat: 120, standar: 200, lambat: 300 },
  kurva: { standar: [0.2, 0, 0, 1], keluar: [0.4, 0, 1, 1] },
  /** Opasitas terendah denyut placeholder memuat. */
  denyutRedup: 0.55,
  /**
   * Umpan sentuh (UX Refinement 01). Masuk cepat supaya terasa langsung, keluar lebih pelan supaya tidak
   * tersentak. Skala hanya transform; lapisan keadaan hanya opacity, jadi keduanya jalan di thread native.
   * Semuanya mati (skala) atau seketika (lapisan) saat "Kurangi gerakan" menyala.
   */
  tekan: {
    masuk: 90,
    keluar: 220,
    skalaKartu: 0.975,
    skalaTombol: 0.97,
    skalaIkon: 0.9,
    lapisanTekan: 0.12,
    lapisanHover: 0.06,
    /**
     * Ubin pilihan yang belum terpilih tidak punya bentuk saat diam. Lapisan tonal gelap di atasnya terbaca sebagai
     * kotak yang muncul entah dari mana, jadi lapisannya adalah permukaan yang akan ia jadi saat terpilih (pratinjau):
     * warna permukaan, bukan bayangan. Lebih pekat dari lapisan tonal karena permukaan hampir sewarna dengan latarnya.
     */
    lapisanPermukaanTekan: 0.85,
    lapisanPermukaanHover: 0.5,
    /**
     * Batas susut mendatar tombol saat ditekan (jumlah dua tepi, dalam pt). Persentase saja membuat tombol selebar
     * layar menciut hampir 10 pt (terbaca sebagai kotak yang mengempis); dengan batas ini tombol lebar hanya bergeser
     * ~2 pt per tepi, tombol kecil tetap mengecil sebesar skalaTombol.
     */
    susutMaks: 4,
    /**
     * UX Refinement 02 (umpan mengikuti bentuk yang terlihat). Baris dan tautan tidak punya permukaan, jadi
     * isinya yang meredup (bukan kotak berwarna di belakangnya); benda bebas seperti maskot mengecil sedikit.
     */
    redamTekan: 0.6,
    redamHover: 0.86,
    skalaBebas: 0.95,
    /** Tekan yang lebih singkat dari ini tetap terlihat sekilas; di layar sentuh umpan baru tampil sesudah jeda ini supaya gulir tidak berkedip. */
    tampilMin: 80,
    jedaSentuh: 70,
  },
} as const;

export const tataLetak = {
  /** Kolom isi maksimal di layar lebar, sama dengan v1 (theme/tokens.ts layout.lebarMaks). */
  lebarMaks: 420,
} as const;
