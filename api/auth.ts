import AsyncStorage from '@react-native-async-storage/async-storage';

import type { JenisSekolah, Kelas } from '../lib/jenjang';
import type { KesiapanUjian } from '../lib/kesiapanUjian';
import { kunciProfilLokal } from '../lib/profilLokal';
import { KUNCI_TUNDA_KEBIJAKAN, bacaToken, hapusToken, simpanToken, type TempatSimpan } from '../lib/sesiAman';
import { kunciTandaArah } from '../lib/tandaArah';
import { ApiError, apiFetch } from './client';
import { penyimpananAman } from './penyimpananAman';

export { KUNCI_TOKEN } from '../lib/sesiAman';
const KUNCI_PENGGUNA = 'auth_pengguna';

// LANJUT_030: token sesi di penyimpanan aman (lib/sesiAman.ts), dengan migrasi sekali jalan dari
// AsyncStorage. Profil (bukan rahasia) tetap di AsyncStorage seperti sebelumnya.
const penyimpananLama: TempatSimpan = {
  ambil: (k) => AsyncStorage.getItem(k),
  simpan: (k, v) => AsyncStorage.setItem(k, v),
  hapus: (k) => AsyncStorage.removeItem(k),
};
// Pesan tetap dari lib/sesiAman.ts (CATATAN); token tidak pernah ikut dicatat.
const catatSesi = (pesan: string) => console.warn(`[sesi] ${pesan}`);

/** "Tetap masuk di HP ini" mati untuk sesi yang sedang berjalan: profil juga tidak ditulis. */
let sesiSementara = false;

/** Pilihan "Tetap masuk di HP ini" (LANJUT_030). Bawaan aktif, sama dengan perilaku v1. */
export type OpsiSesi = { tetapMasuk?: boolean };

// Bentuk persis `bentukProfil` di server/src/modul/auth/auth.layanan.js.
export type Pengguna = {
  id: string;
  nama_pengguna: string;
  nama_tampilan: string;
  email: string | null;
  // LANJUT_083c: email terbukti milik pemilik akun. Opsional di tipe: sesi yang tersimpan
  // sebelum 083c belum punya medan ini (jangan dianggap false).
  email_terverifikasi?: boolean;
  // LANJUT_083d: kata sandi lama dicabut (pemilik email mengambil alih akun); layar "Buat kata
  // sandi baru" wajib sampai sandi baru dibuat. Opsional di tipe: sesi sebelum 083d.
  perlu_sandi_baru?: boolean;
  peran: string;
  status: string;
  kelas: Kelas | null;
  // Opsional di tipe: sesi yang tersimpan sebelum LANJUT_038 belum punya medan ini.
  jenis_sekolah?: JenisSekolah | null;
  prodi_impian: string | null;
  // Opsional di tipe: sesi yang tersimpan sebelum LANJUT_032 belum punya medan ini.
  gaya_belajar?: GayaBelajar | null;
  // LANJUT_075: nama rumpun (bidang minat), [] = belum memilih. Opsional di tipe:
  // sesi yang tersimpan sebelum LANJUT_075 belum punya medan ini.
  minat_rumpun?: string[];
  // LANJUT_079: id mapel pilihan (kelas 12: Pilih Mapel per rumpun; 7–11: Mapel Saya),
  // [] = belum memilih. Opsional di tipe: sesi sebelum LANJUT_079 belum punya medan ini.
  mapel_pilihan?: string[];
  // Kesiapan ujian (percakapan 15 Okt 2026), null = belum diisi. Opsional di tipe:
  // sesi yang tersimpan sebelumnya belum punya medan ini.
  kesiapan_ujian?: KesiapanUjian | null;
  dibuat_pada: string | null;
  terakhir_masuk_pada: string | null;
};

// Nilai sama persis dengan ENUM di server/src/db/migrasi/007_gaya_belajar.sql.
export type GayaBelajar = 'visual' | 'auditori' | 'kinestetik' | 'baca_tulis';
export type Sesi = { token: string; kedaluwarsa_pada: string; pengguna: Pengguna };

// Medan opsional mengikuti `daftarSkema` di server/src/modul/auth/auth.skema.js.
export type DataDaftar = {
  nama_pengguna: string;
  kata_sandi: string;
  email?: string;
  nama_tampilan?: string;
  kelas?: Kelas;
  // Hanya untuk kelas 10–12; kelas 7–9 diisi SMP oleh server (LANJUT_038).
  jenis_sekolah?: JenisSekolah;
  prodi_impian?: string;
  // LANJUT_047: versi kebijakan privasi yang dibaca & dicentang (lib/kebijakanPrivasi.ts).
  versi_kebijakan?: number;
};

export async function masuk(nama_pengguna: string, kata_sandi: string, opsi: OpsiSesi = {}): Promise<Sesi> {
  const sesi = await apiFetch<Sesi>('/auth/masuk', {
    method: 'POST',
    body: { nama_pengguna, kata_sandi },
  });
  await simpanSesi(sesi, opsi);
  return sesi;
}

// LANJUT_083 — masuk dengan kode email. Jawaban kirim sama untuk email terdaftar
// atau tidak; kodenya hanya terkirim ke email akun.
export async function kirimKodeEmail(email: string): Promise<{ diproses: boolean; berlaku_detik: number }> {
  return apiFetch('/auth/otp/kirim', { method: 'POST', body: { email } });
}

export async function masukDenganKode(email: string, kode: string, opsi: OpsiSesi = {}): Promise<Sesi> {
  const sesi = await apiFetch<Sesi>('/auth/otp/verifikasi', { method: 'POST', body: { email, kode } });
  await simpanSesi(sesi, opsi);
  return sesi;
}

// LANJUT_083 — masuk dengan Google (alur di lib/googleMasuk.ts).
export async function ambilNonceGoogle(): Promise<string> {
  const { nonce } = await apiFetch<{ nonce: string }>('/auth/google/nonce');
  return nonce;
}

export async function masukDenganGoogle(id_token: string, nonce: string): Promise<Sesi> {
  const sesi = await apiFetch<Sesi>('/auth/google', { method: 'POST', body: { id_token, nonce } });
  await simpanSesi(sesi);
  return sesi;
}

// LANJUT_083c — daftar dengan email: kode dulu, akun dibuat setelah kode benar. Jawaban
// kirim-kode sama untuk email terdaftar atau tidak.
export async function kirimKodeDaftar(data: DataDaftar & { email: string }): Promise<{ diproses: boolean; berlaku_detik: number }> {
  return apiFetch('/auth/daftar/kirim-kode', { method: 'POST', body: data });
}

export async function verifikasiDaftar(email: string, kode: string, opsi: OpsiSesi = {}): Promise<Sesi> {
  const sesi = await apiFetch<Sesi>('/auth/daftar/verifikasi', { method: 'POST', body: { email, kode } });
  await simpanSesi(sesi, opsi);
  return sesi;
}

// LANJUT_083c — verifikasi email akun yang sedang masuk (akun lama).
export async function kirimKodeVerifikasiEmail(
  token: string
): Promise<{ diproses?: boolean; berlaku_detik?: number; sudah_terverifikasi?: boolean }> {
  return apiFetch('/auth/email/kirim-kode', { method: 'POST', body: {}, token });
}

export async function verifikasiEmail(token: string, kode: string): Promise<Pengguna> {
  return apiFetch<Pengguna>('/auth/email/verifikasi', { method: 'POST', body: { kode }, token });
}

// LANJUT_083d — kata sandi baru setelah kata sandi lama dicabut. Mengembalikan profil terbaru.
export async function buatSandiBaru(token: string, kata_sandi_baru: string): Promise<Pengguna> {
  return apiFetch<Pengguna>('/auth/sandi/buat', { method: 'POST', body: { kata_sandi_baru }, token });
}

/** Daftar tanpa email (langsung). Dengan email memakai kirimKodeDaftar + verifikasiDaftar. */
export async function daftar(data: DataDaftar, opsi: OpsiSesi = {}): Promise<Sesi> {
  const sesi = await apiFetch<Sesi>('/auth/daftar', { method: 'POST', body: data });
  await simpanSesi(sesi, opsi);
  return sesi;
}

export async function keluar(token: string): Promise<void> {
  try {
    await apiFetch('/auth/keluar', { method: 'POST', token });
  } catch {
    // Sesi di server tetap kedaluwarsa sendiri; logout lokal tidak boleh
    // gagal hanya karena server tak terjangkau.
  }
  await hapusSesiLokal();
}

export async function saya(token: string): Promise<Pengguna> {
  return apiFetch<Pengguna>('/auth/saya', { token });
}

// Medan mengikuti `ubahProfilSkema` di server/src/modul/pengguna/pengguna.skema.js.
// Medan yang tidak dikirim tidak diubah; `null` mengosongkannya.
export type DataUbahProfil = {
  nama_tampilan?: string;
  kelas?: Kelas | null;
  jenis_sekolah?: JenisSekolah | null;
  prodi_impian?: string | null;
  gaya_belajar?: GayaBelajar | null;
  // LANJUT_075: [] mengosongkan. Server menolak nilai di luar daftar rumpun
  // (RUMPUN_TIDAK_SAH) dan akun yang belum menerima kebijakan (AI_BELUM_DIIZINKAN).
  minat_rumpun?: string[];
  // LANJUT_079: [] mengosongkan. Maks. 5; kelas 12 hanya mapel dari rumpun favoritnya
  // (400 VALIDASI_GAGAL, medan mapel_pilihan).
  mapel_pilihan?: string[];
  // null mengosongkan. Server menolak akun yang belum menerima kebijakan (AI_BELUM_DIIZINKAN).
  kesiapan_ujian?: KesiapanUjian | null;
};

/** PATCH /pengguna/saya — mengembalikan profil terbaru (bentuk sama dengan /auth/saya). */
export async function ubahProfil(token: string, data: DataUbahProfil): Promise<Pengguna> {
  return apiFetch<Pengguna>('/pengguna/saya', { method: 'PATCH', body: data, token });
}

/** GET /pengguna/saya/ekspor — salinan seluruh data akun sendiri (LANJUT_009). */
export async function eksporDataSaya(token: string): Promise<unknown> {
  return apiFetch<unknown>('/pengguna/saya/ekspor', { token });
}

/** POST /pengguna/saya/hapus/kirim-kode — untuk akun tanpa kata sandi (LANJUT_009). */
export async function kirimKodeHapusAkun(token: string): Promise<{ diproses: boolean; berlaku_detik: number }> {
  return apiFetch('/pengguna/saya/hapus/kirim-kode', { method: 'POST', token });
}

export type DataHapusAkun = { penegasan: string; kata_sandi?: string; kode_email?: string };

/** DELETE /pengguna/saya — menghapus akun sendiri secara permanen (LANJUT_009). */
export async function hapusAkunSaya(token: string, data: DataHapusAkun): Promise<{ dihapus: boolean }> {
  return apiFetch('/pengguna/saya', { method: 'DELETE', body: data, token });
}

async function simpanSesi(sesi: Sesi, { tetapMasuk = true }: OpsiSesi = {}) {
  await simpanToken(penyimpananAman, penyimpananLama, sesi.token, tetapMasuk, catatSesi);
  sesiSementara = !tetapMasuk;
  if (tetapMasuk) await AsyncStorage.setItem(KUNCI_PENGGUNA, JSON.stringify(sesi.pengguna));
  else await AsyncStorage.removeItem(KUNCI_PENGGUNA);
}

export async function bacaSesiTersimpan(): Promise<{ token: string; pengguna: Pengguna | null } | null> {
  const { token } = await bacaToken(penyimpananAman, penyimpananLama, catatSesi);
  if (!token) return null;
  const pengguna = await AsyncStorage.getItem(KUNCI_PENGGUNA);
  return { token, pengguna: pengguna ? (JSON.parse(pengguna) as Pengguna) : null };
}

export async function simpanPengguna(pengguna: Pengguna) {
  if (sesiSementara) return;
  await AsyncStorage.setItem(KUNCI_PENGGUNA, JSON.stringify(pengguna));
}

export async function hapusSesiLokal() {
  sesiSementara = false;
  await hapusToken(penyimpananAman, penyimpananLama);
  await AsyncStorage.multiRemove([KUNCI_PENGGUNA, KUNCI_TUNDA_KEBIJAKAN]);
}

/** Dipanggil saat akun dihapus (LANJUT_009): profil lokal akun itu ikut dibuang dari perangkat. */
export async function hapusProfilLokalAkun(penggunaId: string) {
  await AsyncStorage.multiRemove([kunciProfilLokal(penggunaId), kunciTandaArah(penggunaId)]);
}

// Kalimat disalin dari PESAN_GALAT di MVP-PWA/assets/api.js supaya kedua
// klien bicara dengan suara yang sama; `pesan` mentah dari server tidak
// ditampilkan (SDD §4.2).
const PESAN_GALAT: Record<string, string> = {
  VALIDASI_GAGAL: 'Ada isian yang belum sesuai. Coba periksa lagi.',
  KREDENSIAL_SALAH: 'Nama pengguna atau kata sandi belum cocok.',
  NAMA_PENGGUNA_DIPAKAI: 'Nama pengguna ini sudah dipakai. Coba nama lain.',
  EMAIL_DIPAKAI: 'Email ini sudah dipakai akun lain. Coba email lain, atau masuk dengan akunmu.',
  TERLALU_SERING: 'Terlalu banyak percobaan gagal. Tunggu beberapa menit, lalu coba lagi.',
  TIDAK_MASUK: 'Kamu perlu masuk dulu untuk membuka ini.',
  SESI_KEDALUWARSA: 'Sesi kamu sudah berakhir. Masuk lagi untuk melanjutkan.',
  TIDAK_DITEMUKAN: 'Tidak ditemukan.',
  TIDAK_BERHAK: 'Kamu tidak punya akses ke ini.',
  GALAT_SERVER: 'Sedang ada gangguan di server. Coba lagi sebentar lagi.',
  JARINGAN: 'Tidak bisa menghubungi server. Periksa koneksimu.',
  // LANJUT_083 — DRAF (docs/salinan-teks-lanjut.md §4.21), belum disetujui PM.
  KODE_SALAH: 'Kodenya belum cocok. Periksa lagi kode di emailmu.',
  KODE_KEDALUWARSA: 'Kode ini sudah tidak berlaku. Minta kode baru.',
  OTP_TIDAK_TERSEDIA: 'Masuk dengan kode email belum bisa dipakai sekarang. Masuk dengan kata sandi dulu, ya.',
  GOOGLE_TIDAK_SAH: 'Masuk dengan Google belum berhasil. Coba lagi.',
  GOOGLE_TIDAK_TERSEDIA: 'Masuk dengan Google belum bisa dipakai sekarang. Coba cara masuk lain.',
  EMAIL_BELUM_TERVERIFIKASI: 'Email akun Google ini belum terverifikasi. Coba akun Google lain atau cara masuk lain.',
  // LANJUT_083d — DRAF dari task, belum disetujui PM.
  SANDI_PERLU_DIBUAT: 'Masuk dengan kode email dulu, lalu buat kata sandi baru.',
  // LANJUT_084 — DRAF dari task, belum disetujui PM.
  EMAIL_BELUM_DIVERIFIKASI: 'Akun ini perlu diverifikasi dulu. Masuk dengan kode email untuk melanjutkan.',
};

/** Ditampilkan di layar Masuk setelah sesi ditolak server (401) kapan pun. */
export const PESAN_SESI_BERAKHIR = PESAN_GALAT.SESI_KEDALUWARSA;

export function pesanUntuk(err: unknown): string {
  const kode = err instanceof ApiError ? err.kode : undefined;
  return (kode && PESAN_GALAT[kode]) || PESAN_GALAT.GALAT_SERVER;
}
