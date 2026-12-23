/**
 * Pemeriksa bentuk respons API untuk data Jalur & Tujuan, Perjalanan, dan Prodi (Task 05B, REV05-01).
 *
 * Pola yang sama dengan 04D (`useJelajahV2`, `useJalurSayaV2`, `useButirPribadi`): respons yang
 * bentuknya tidak bisa dibaca DITOLAK sebagai galat `RESPONS_TIDAK_SAH` yang bisa dicoba ulang, tidak
 * pernah diubah diam-diam menjadi data kosong. Respons kosong yang sah (`[]`, `{ tujuan: [] }`) tetap lolos.
 *
 * Modul ini murni (tanpa React/RN) supaya bisa diuji langsung. Pelemparan `ApiError` dilakukan
 * oleh `hooks/ambilResponsSah.ts`.
 *
 * Hanya field yang benar-benar dibaca layar yang diperiksa. Kunci cache `['jalur_tujuan', ...]`
 * dipakai bersama banyak hook; karena itu SEMUA hook harus memakai pemeriksa yang sama, kalau tidak
 * hasilnya bergantung pada hook mana yang kebetulan mengisi cache lebih dulu.
 */

export const PESAN_RESPONS_TIDAK_SAH_TUJUAN = 'Data tujuan belum bisa dibaca. Coba lagi.';
export const PESAN_RESPONS_TIDAK_SAH_PRODI = 'Data program studi belum bisa dibaca. Coba lagi.';
export const PESAN_RESPONS_TIDAK_SAH_CHECKLIST = 'Data daftar periksa belum bisa dibaca. Coba lagi.';
export const PESAN_RESPONS_TIDAK_SAH_KEMAJUAN = 'Data kemajuan belum bisa dibaca. Coba lagi.';
export const KODE_RESPONS_TIDAK_SAH = 'RESPONS_TIDAK_SAH';

export const adalahObjekBiasa = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === 'object' && !Array.isArray(x);

const adalahTeks = (x: unknown): x is string => typeof x === 'string';
const teksAtauKosong = (x: unknown) => x === undefined || x === null || typeof x === 'string';

function daftarDari(data: unknown, itemSah: (item: Record<string, unknown>) => boolean): boolean {
  return Array.isArray(data) && data.every((item) => adalahObjekBiasa(item) && itemSah(item));
}

/** GET /jalur-minat — `id` dan `nama` dibaca untuk label; `status_teks` menentukan jalur boleh dipilih. */
export const daftarJalurSah = (data: unknown): boolean =>
  daftarDari(data, (j) => adalahTeks(j.id) && adalahTeks(j.nama) && teksAtauKosong(j.status_teks));

/** GET /jalur-minat/saya — `jalur_minat_id` null berarti jalur disamarkan server (K37). */
export const daftarPilihanJalurSah = (data: unknown): boolean =>
  daftarDari(data, (p) => adalahTeks(p.id) && adalahTeks(p.status) && teksAtauKosong(p.jalur_minat_id));

const tujuanSah = (t: Record<string, unknown>) =>
  adalahTeks(t.id) && adalahTeks(t.judul) && adalahTeks(t.status) && teksAtauKosong(t.jalur_minat_id);

/** GET /tujuan — `{ tujuan: [...], prodi_impian }`. `tujuan: []` adalah keadaan kosong yang sah. */
export function daftarTujuanSah(data: unknown): boolean {
  if (!adalahObjekBiasa(data)) return false;
  if (!daftarDari(data.tujuan, tujuanSah)) return false;
  const prodi = data.prodi_impian;
  return prodi === undefined || prodi === null || adalahObjekBiasa(prodi);
}

/** GET /tujuan/:id/riwayat — versi tujuan, terbaru/terlama sesuai server. */
export const riwayatTujuanSah = (data: unknown): boolean => daftarDari(data, tujuanSah);

/** GET /tujuan/perjalanan — `pada` dipotong dan diformat, jadi harus teks. */
export const perjalananSah = (data: unknown): boolean =>
  daftarDari(data, (p) => adalahTeks(p.jenis) && adalahTeks(p.pada) && teksAtauKosong(p.jalur_minat_id) && teksAtauKosong(p.judul) && teksAtauKosong(p.tujuan_judul));

/** GET /konten/prodi — `id`, `nama`, `rumpun` dipakai pencarian dan label. */
export const daftarProdiSah = (data: unknown): boolean =>
  daftarDari(data, (p) => adalahTeks(p.id) && adalahTeks(p.nama) && adalahTeks(p.rumpun));

/**
 * Subkunci cache `['jalur_tujuan', subkunci]` -> pemeriksanya. Subkunci yang tidak dikenal tidak diperiksa.
 */
export function pemeriksaJalurTujuan(subkunci: string): ((data: unknown) => boolean) | null {
  if (subkunci === 'jalur') return daftarJalurSah;
  if (subkunci === 'pilihan') return daftarPilihanJalurSah;
  if (subkunci === 'tujuan') return daftarTujuanSah;
  if (subkunci === 'perjalanan') return perjalananSah;
  if (subkunci.startsWith('riwayat:')) return riwayatTujuanSah;
  return null;
}

/**
 * GET /konten/checklist — `{ kategori: [{ id, nama, butir: [{ id, judul }] }], total_butir }`
 * (konten.rute.js). `kategori: []` dan `butir: []` adalah keadaan kosong yang sah. Kontrak yang dibaca
 * konsumen (`useArahSaya`, `useProgresDaftarPeriksa`): `kategori` berupa larik, setiap kategori punya
 * `id`, `nama`, dan larik `butir`, setiap butir punya `id` dan `judul`. `urutan` dan `total_butir`
 * tidak dibaca layar, jadi tidak diperiksa.
 */
export function daftarPeriksaSah(data: unknown): boolean {
  if (!adalahObjekBiasa(data) || !Array.isArray(data.kategori)) return false;
  return data.kategori.every(
    (k) =>
      adalahObjekBiasa(k) &&
      adalahTeks(k.id) &&
      adalahTeks(k.nama) &&
      Array.isArray(k.butir) &&
      k.butir.every((b) => adalahObjekBiasa(b) && adalahTeks(b.id) && adalahTeks(b.judul))
  );
}

/**
 * GET /kemajuan — larik `{ butir_id, selesai_pada }` (kemajuan.rute.js). `selesai_pada` selalu
 * `string` (ISO) atau `null` (keIso di server). Larik kosong adalah keadaan sah (belum ada centang).
 */
export const kemajuanSah = (data: unknown): boolean =>
  daftarDari(data, (k) => adalahTeks(k.butir_id) && (k.selesai_pada === null || adalahTeks(k.selesai_pada)));
