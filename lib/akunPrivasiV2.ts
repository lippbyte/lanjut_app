/**
 * Logika murni dan teks Akun & Privasi v2 (LANJUT_037, di balik EXPO_PUBLIC_NAVIGASI_V2
 * bersama EXPO_PUBLIC_KELOLA_DATA_AKUN — keduanya mati bawaan).
 * Modul murni (tanpa React/Expo) agar dapat diuji langsung dari server/tests.
 *
 * TEKS DRAF — seluruh teks di sini tercatat di docs/draf-teks-akun-privasi-v2.md (belum disetujui).
 * Tidak menambah klaim privasi baru; mempertahankan kontrak API dan aturan konfirmasi v1.
 */
import type { DataUbahProfil, GayaBelajar } from '../api/auth';
import type { StatusPersetujuan } from '../api/types';
import {
  PENEGASAN_HAPUS_AKUN,
  badanHapusAkun,
  bisaPakaiKodeEmail,
  namaBerkasEkspor,
  siapHapus,
  type MetodeKonfirmasi,
} from './dataAkun';
import {
  LABEL_JENIS_SEKOLAH,
  adalahJenisMenengah,
  tanyaJenisSekolah,
  type JenisSekolah,
  type Kelas,
} from './jenjang';
import { TEKS_MODE_TAMPILAN } from './modeTampilan';

export {
  PENEGASAN_HAPUS_AKUN,
  TEKS_MODE_TAMPILAN,
  badanHapusAkun,
  bisaPakaiKodeEmail,
  namaBerkasEkspor,
  siapHapus,
  type MetodeKonfirmasi,
};

/** Batas maksimal kata teks tetap per keadaan layar (LANJUT_037 §3). */
export const BATAS_KATA_AKUN_PRIVASI = 40;

/** TEKS DRAF — tercatat di docs/draf-teks-akun-privasi-v2.md (belum disetujui). */
export const TEKS_AKUN_PRIVASI_V2 = {
  judul: 'Akun & Privasi',
  kartuAkunku: 'Akunku',
  labelEmail: 'Email',
  emailKosong: 'Belum ada',
  kebijakanPrivasi: 'Kebijakan privasi',
  terimaKebijakan: 'Baca dan terima',
  modeAktif: 'Aktif',
  kartuDatamu: 'Datamu',
  penjelasUnduh: 'Salinan teks (JSON) data akunmu; foto tidak ikut.',
  unduh: 'Unduh data saya',
  unduhProses: 'Menyiapkan data…',
  unduhSelesai: 'Berkas disiapkan.',
  cobaLagi: 'Coba lagi',
  tandaPermanen: 'Tindakan permanen',
  kartuHapus: 'Hapus akun',
  bukaHapus: 'Hapus akun saya',
  keluar: 'Keluar',
  keluarProses: 'Mengeluarkan…',

  // Layar konfirmasi hapus akun (/hapus-akun)
  tidakBisaBatal: 'Tidak dapat dibatalkan',
  judulHilang: 'Yang ikut terhapus:',
  paham: 'Saya paham akun dihapus permanen.',
  labelSandi: 'Kata sandi',
  alihKeKode: 'Pakai kode email',
  alihKeSandi: 'Pakai kata sandi',
  labelKode: 'Kode email',
  kirimKode: 'Kirim kode',
  kirimKodeLagi: 'Kirim ulang',
  kirimKodeProses: 'Mengirim…',
  kodeTerkirim: 'Kode dikirim.',
  belumLengkap: 'Centang dan isi konfirmasi dulu.',
  galatPaham: 'Centang pernyataan paham dulu.',
  galatSandiKosong: 'Isi kata sandi dulu.',
  galatKodeKosong: 'Isi kode email dulu.',
  statusTemaBerubah: 'Mode tampilan diperbarui.',
  tombolHapus: 'Hapus akun permanen',
  tombolHapusProses: 'Menghapus…',
  batal: 'Batal',
} as const;

/** Daftar ringkas apa yang ikut terhapus, sesuai perilaku server aktual tanpa klaim baru. */
export const YANG_IKUT_TERHAPUS_V2: readonly string[] = [
  'Profil, catatan, kemajuan, kartu, modul, dan foto.',
  'Persetujuan akunmu di server LANJUT.',
];

const GALAT_UNDUH_V2: Readonly<Record<string, string>> = {
  EKSPOR_TERLALU_BESAR: 'Datamu terlalu besar. Hubungi tim LANJUT.',
  TERLALU_SERING: 'Terlalu banyak percobaan. Coba nanti.',
  JARINGAN: 'Gagal terhubung ke server.',
  BAGIKAN_TIDAK_TERSEDIA: 'Buka lewat browser untuk mengunduh.',
};
export const GALAT_UNDUH_UMUM_V2 = 'Data belum bisa diunduh.';

const GALAT_HAPUS_V2: Readonly<Record<string, string>> = {
  KREDENSIAL_SALAH: 'Kata sandi tidak cocok.',
  KODE_SALAH: 'Kode tidak cocok.',
  KODE_KEDALUWARSA: 'Kode kedaluwarsa. Minta kode baru.',
  TERLALU_SERING: 'Terlalu banyak percobaan. Coba nanti.',
  OTP_TIDAK_TERSEDIA: 'Kode email belum tersedia.',
  TIDAK_BERHAK: 'Email belum terverifikasi. Pakai sandi.',
  JARINGAN: 'Gagal terhubung. Akun belum dihapus.',
};
export const GALAT_HAPUS_UMUM_V2 = 'Akun belum bisa dihapus.';

export function pesanGalatUnduhV2(kode: string | undefined): string {
  return (kode && GALAT_UNDUH_V2[kode]) || GALAT_UNDUH_UMUM_V2;
}

export function pesanGalatHapusV2(kode: string | undefined): string {
  return (kode && GALAT_HAPUS_V2[kode]) || GALAT_HAPUS_UMUM_V2;
}

export function bisaCobaLagiUnduh(kode: string | undefined): boolean {
  return kode !== 'EKSPOR_TERLALU_BESAR' && kode !== 'BAGIKAN_TIDAK_TERSEDIA';
}

/** Menampilkan alamat email penuh tanpa pernah memotong atau memberi elipsis. */
export function emailTampilV2(email: string | null | undefined): string {
  const bersih = (email ?? '').trim();
  return bersih || TEKS_AKUN_PRIVASI_V2.emailKosong;
}

export function hitungKataAkunPrivasi(teks: string): number {
  return teks.trim().split(/\s+/).filter(Boolean).length;
}

const DASAR_AKUN_V2: readonly string[] = [
  TEKS_AKUN_PRIVASI_V2.judul,
  TEKS_AKUN_PRIVASI_V2.kartuAkunku,
  TEKS_AKUN_PRIVASI_V2.labelEmail,
  TEKS_AKUN_PRIVASI_V2.kebijakanPrivasi,
  TEKS_MODE_TAMPILAN.judul,
  ...TEKS_MODE_TAMPILAN.opsi.map((o) => o.label),
  TEKS_AKUN_PRIVASI_V2.modeAktif,
  TEKS_AKUN_PRIVASI_V2.kartuDatamu,
  TEKS_AKUN_PRIVASI_V2.penjelasUnduh,
  TEKS_AKUN_PRIVASI_V2.tandaPermanen,
  TEKS_AKUN_PRIVASI_V2.kartuHapus,
  TEKS_AKUN_PRIVASI_V2.bukaHapus,
  TEKS_AKUN_PRIVASI_V2.keluar,
];

const DASAR_HAPUS_V2: readonly string[] = [
  TEKS_AKUN_PRIVASI_V2.tidakBisaBatal,
  TEKS_AKUN_PRIVASI_V2.kartuHapus,
  TEKS_AKUN_PRIVASI_V2.judulHilang,
  ...YANG_IKUT_TERHAPUS_V2,
  TEKS_AKUN_PRIVASI_V2.paham,
  TEKS_AKUN_PRIVASI_V2.batal,
];

/** Daftar teks tetap per keadaan layar untuk verifikasi batas 40 kata (LANJUT_037 §3). */
export const teksTetapAkunPrivasiV2: Readonly<Record<string, readonly string[]>> = {
  akunBawaan: [...DASAR_AKUN_V2, TEKS_AKUN_PRIVASI_V2.unduh],
  akunUnduhMemuat: [...DASAR_AKUN_V2, TEKS_AKUN_PRIVASI_V2.unduhProses],
  akunUnduhBerhasil: [...DASAR_AKUN_V2, TEKS_AKUN_PRIVASI_V2.unduh, TEKS_AKUN_PRIVASI_V2.unduhSelesai],
  akunUnduhGalatJaringan: [
    ...DASAR_AKUN_V2,
    TEKS_AKUN_PRIVASI_V2.unduh,
    GALAT_UNDUH_V2.JARINGAN,
    TEKS_AKUN_PRIVASI_V2.cobaLagi,
  ],
  akunUnduhGalatUmum: [
    ...DASAR_AKUN_V2,
    TEKS_AKUN_PRIVASI_V2.unduh,
    GALAT_UNDUH_UMUM_V2,
    TEKS_AKUN_PRIVASI_V2.cobaLagi,
  ],
  akunUnduhTerlaluBesar: [
    ...DASAR_AKUN_V2,
    TEKS_AKUN_PRIVASI_V2.unduh,
    GALAT_UNDUH_V2.EKSPOR_TERLALU_BESAR,
  ],
  akunPerluKebijakan: [...DASAR_AKUN_V2, TEKS_AKUN_PRIVASI_V2.unduh, TEKS_AKUN_PRIVASI_V2.terimaKebijakan],
  hapusSandiBawaan: [
    ...DASAR_HAPUS_V2,
    TEKS_AKUN_PRIVASI_V2.labelSandi,
    TEKS_AKUN_PRIVASI_V2.alihKeKode,
    TEKS_AKUN_PRIVASI_V2.tombolHapus,
  ],
  hapusMemuat: [
    ...DASAR_HAPUS_V2,
    TEKS_AKUN_PRIVASI_V2.labelSandi,
    TEKS_AKUN_PRIVASI_V2.alihKeKode,
    TEKS_AKUN_PRIVASI_V2.tombolHapusProses,
  ],
  hapusSandiSalah: [
    ...DASAR_HAPUS_V2,
    TEKS_AKUN_PRIVASI_V2.labelSandi,
    TEKS_AKUN_PRIVASI_V2.alihKeKode,
    GALAT_HAPUS_V2.KREDENSIAL_SALAH,
    TEKS_AKUN_PRIVASI_V2.tombolHapus,
  ],
  hapusGalatJaringan: [
    ...DASAR_HAPUS_V2,
    TEKS_AKUN_PRIVASI_V2.labelSandi,
    TEKS_AKUN_PRIVASI_V2.alihKeKode,
    GALAT_HAPUS_V2.JARINGAN,
    TEKS_AKUN_PRIVASI_V2.tombolHapus,
  ],
  hapusBelumLengkap: [
    ...DASAR_HAPUS_V2,
    TEKS_AKUN_PRIVASI_V2.labelSandi,
    TEKS_AKUN_PRIVASI_V2.alihKeKode,
    TEKS_AKUN_PRIVASI_V2.belumLengkap,
    TEKS_AKUN_PRIVASI_V2.tombolHapus,
  ],
  hapusKodeEmail: [
    ...DASAR_HAPUS_V2,
    TEKS_AKUN_PRIVASI_V2.labelKode,
    TEKS_AKUN_PRIVASI_V2.kirimKode,
    TEKS_AKUN_PRIVASI_V2.kodeTerkirim,
    TEKS_AKUN_PRIVASI_V2.alihKeSandi,
    TEKS_AKUN_PRIVASI_V2.tombolHapus,
  ],
};

/** Teks manajemen profil pada Akun & Privasi v2 (LANJUT_048 — menjaga kontrak <= 40 kata pada layar utama). */
export const TEKS_PROFIL_AKUN_V2 = {
  labelKelasSekolah: 'Kelas & Sekolah',
  labelProdi: 'Prodi impian',
  labelGayaBelajar: 'Gaya belajar',
  labelIzinPendamping: 'Persetujuan orang tua/wali',
  belumDiisi: 'Belum diisi',
  belumDipilihOpsional: 'Belum dipilih (opsional)',
  memuatProdi: 'Memuat daftar prodi…',
  prodiTersimpan: 'Prodi tersimpan',
  tombolUbah: 'Ubah profil',
  judulModal: 'Ubah profil',
  ringkasanModal: 'Perbarui data profilmu sesuai jenjang atau rencana setelah lulus. Prodi impian dan gaya belajar bersifat opsional.',
  labelNama: 'Nama tampilan',
  petunjukNama: 'Nama panggilan yang muncul di aplikasi.',
  modalKelas: 'Kelas',
  modalJenisSekolah: 'Jenis sekolah',
  catatanSmp: 'Untuk kelas 7–9, jenis sekolah otomatis tercatat sebagai SMP.',
  modalProdi: 'Prodi impian (opsional)',
  petunjukProdi: 'Boleh dikosongkan bila kamu belum menentukan atau memilih jalur kerja maupun wirausaha.',
  tidakPilihProdi: 'Belum memilih / Jalur non-kuliah (opsional)',
  galatMuatProdi: 'Daftar prodi belum bisa dimuat sekarang; profil lain tetap dapat disimpan.',
  modalGayaBelajar: 'Gaya belajar (opsional)',
  tidakPilihGaya: 'Belum dipilih (opsional)',
  simpan: 'Simpan perubahan',
  menyimpan: 'Menyimpan…',
  batal: 'Batal',
  berhasilSimpan: 'Profil diperbarui.',
  galatNamaKosong: 'Isi nama tampilan dulu.',
  galatNamaPanjang: 'Nama tampilan maksimal 100 karakter.',
  galatKelas: 'Pilih kelasmu.',
  galatJenisSekolah: 'Pilih jenis sekolah (SMA, SMK, atau MA).',
  galatSimpanUmum: 'Profil belum tersimpan. Coba lagi sebentar lagi.',
} as const;

export type StatusPendampingAkun = {
  tercatat: boolean;
  nilai: string;
  keterangan: string;
};

/** Status persetujuan orang tua/wali bersifat read-only dari server; tidak dapat dimanipulasi klien. */
export function statusPendampingAkun(opsi: {
  memuat: boolean;
  galat: boolean;
  data?: StatusPersetujuan;
}): StatusPendampingAkun {
  if (opsi.memuat) {
    return {
      tercatat: false,
      nilai: 'Memeriksa…',
      keterangan: 'Memeriksa catatan persetujuan orang tua/wali dari server.',
    };
  }
  if (opsi.galat || !opsi.data) {
    return {
      tercatat: false,
      nilai: 'Belum tersedia',
      keterangan: 'Catatan persetujuan orang tua/wali hanya bersumber dari server dan sedang tidak tersedia.',
    };
  }
  if (opsi.data.ortu_wali_aktif) {
    return {
      tercatat: true,
      nilai: 'Sudah tercatat',
      keterangan: 'Tercatat terverifikasi di server (hanya-baca).',
    };
  }
  return {
    tercatat: false,
    nilai: 'Belum tercatat',
    keterangan: 'Belum ada persetujuan orang tua/wali terverifikasi di server (hanya-baca).',
  };
}

export function labelSekolahProfilV2(
  kelas: Kelas | null | undefined,
  jenis: JenisSekolah | null | undefined
): string {
  if (!kelas) return TEKS_PROFIL_AKUN_V2.belumDiisi;
  const labelKelas = `Kelas ${kelas}`;
  const efekJenis: JenisSekolah | null = tanyaJenisSekolah(kelas) ? (jenis ?? null) : 'SMP';
  if (!efekJenis) return `${labelKelas} · Jenis sekolah belum diisi`;
  const namaJenis = LABEL_JENIS_SEKOLAH[efekJenis] ?? efekJenis;
  return `${labelKelas} · ${namaJenis}`;
}

export type GalatValidasiProfilV2 = {
  nama?: string;
  kelas?: string;
  jenis?: string;
};

export function validasiProfilV2(isian: {
  namaTampilan: string;
  kelas: Kelas | null;
  jenisSekolah: JenisSekolah | null;
}): GalatValidasiProfilV2 {
  const galat: GalatValidasiProfilV2 = {};
  const namaBersih = isian.namaTampilan.trim();
  if (!namaBersih) galat.nama = TEKS_PROFIL_AKUN_V2.galatNamaKosong;
  else if (namaBersih.length > 100) galat.nama = TEKS_PROFIL_AKUN_V2.galatNamaPanjang;
  if (!isian.kelas) galat.kelas = TEKS_PROFIL_AKUN_V2.galatKelas;
  else if (tanyaJenisSekolah(isian.kelas) && !adalahJenisMenengah(isian.jenisSekolah)) {
    galat.jenis = TEKS_PROFIL_AKUN_V2.galatJenisSekolah;
  }
  return galat;
}

export function buatMuatanUbahProfilV2(opsi: {
  saatIni: {
    nama_tampilan: string;
    kelas: Kelas | null;
    jenis_sekolah?: JenisSekolah | null;
    prodi_impian: string | null;
    gaya_belajar?: GayaBelajar | null;
  };
  namaTampilan: string;
  kelas: Kelas;
  jenisSekolah: JenisSekolah | null;
  prodiImpian: string | null;
  gayaBelajar: GayaBelajar | null;
  prodiSiap: boolean;
}): DataUbahProfil {
  const muatan: DataUbahProfil = {};
  const namaBersih = opsi.namaTampilan.trim();
  if (namaBersih !== opsi.saatIni.nama_tampilan) muatan.nama_tampilan = namaBersih;
  if (opsi.kelas !== opsi.saatIni.kelas) muatan.kelas = opsi.kelas;
  if (tanyaJenisSekolah(opsi.kelas) && adalahJenisMenengah(opsi.jenisSekolah) && opsi.jenisSekolah !== opsi.saatIni.jenis_sekolah) {
    muatan.jenis_sekolah = opsi.jenisSekolah;
  }
  if (opsi.prodiSiap && opsi.prodiImpian !== opsi.saatIni.prodi_impian) {
    muatan.prodi_impian = opsi.prodiImpian;
  }
  if (opsi.gayaBelajar !== (opsi.saatIni.gaya_belajar ?? null)) {
    muatan.gaya_belajar = opsi.gayaBelajar;
  }
  return muatan;
}
