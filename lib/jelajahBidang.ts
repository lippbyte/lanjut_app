/**
 * Logika murni dan teks draf bidang Jelajah (`/discover-bidang`, `/discover-rencana`).
 * Isi, sumber, dan metadata review ada di lib/konten/. Layar hanya membaca lewat modul ini.
 *
 * TEKS DRAF (docs/draf-teks-bidang-kuliner.md), belum disetujui untuk rilis.
 */
import type { ButirPribadi, SimpanButirPribadi, Tujuan } from '../api/types';
import { KULINER, type Bidang, type Butir, type JalurBidang, type PilihanBidang } from './konten/kuliner';
import { REVIEW_KULINER, type ReviewBidang } from './konten/reviewKuliner';
import { TEKS_JALUR_SAYA_V2 } from './jalurSayaV2';
import { SUMBER_KULINER, type SumberBidang } from './konten/sumberKuliner';

export type EntriBidang = { bidang: Bidang; review: ReviewBidang; sumber: readonly SumberBidang[] };

export const KATALOG_BIDANG: readonly EntriBidang[] = [{ bidang: KULINER, review: REVIEW_KULINER, sumber: SUMBER_KULINER }];

export function semuaButir(bidang: Bidang): Butir[] {
  return [
    ...bidang.kegiatan,
    ...bidang.keterampilan,
    ...bidang.jalur.flatMap((j) => [...j.pilihan.flatMap((p) => p.uraian), ...j.kelebihan, ...j.tantangan, ...j.persiapan]),
  ];
}

/**
 * Bidang hanya boleh tampil bila review menyatakan siap DAN setiap pernyataan faktual punya
 * sumber ber-URL https beserta kutipan buktinya. Satu saja bolong, seluruh bidang disembunyikan.
 */
export function bidangSiapTampil({ bidang, review, sumber }: EntriBidang): boolean {
  if (review.status !== 'siap_tampil' || !/^\d{4}-\d{2}-\d{2}$/.test(review.diperiksaPada)) return false;
  const idSumber = new Set(sumber.filter((s) => s.url.startsWith('https://')).map((s) => s.id));
  return semuaButir(bidang).every((b) =>
    b.sumber.every((id) => idSumber.has(id) && (review.bukti[b.id] ?? []).some((x) => x.sumber === id && x.kutipan.length > 0))
  );
}

export function daftarBidangTampil(katalog: readonly EntriBidang[] = KATALOG_BIDANG): EntriBidang[] {
  return katalog.filter(bidangSiapTampil);
}

export function ambilBidang(id: unknown, katalog: readonly EntriBidang[] = KATALOG_BIDANG): EntriBidang | null {
  return daftarBidangTampil(katalog).find((e) => e.bidang.id === id) ?? null;
}

export function cariPilihan(
  id: unknown,
  katalog: readonly EntriBidang[] = KATALOG_BIDANG
): { entri: EntriBidang; jalur: JalurBidang; pilihan: PilihanBidang } | null {
  for (const entri of daftarBidangTampil(katalog)) {
    for (const jalur of entri.bidang.jalur) {
      const pilihan = jalur.pilihan.find((p) => p.id === id);
      if (pilihan) return { entri, jalur, pilihan };
    }
  }
  return null;
}

/** Nomor sumber seperti di daftar sumber (mulai 1), urut. */
export function nomorSumber(entri: EntriBidang, butir: Butir): number[] {
  return butir.sumber.map((id) => entri.sumber.findIndex((s) => s.id === id) + 1).filter((n) => n > 0).sort((a, b) => a - b);
}

const rapikan = (teks: string) => teks.trim().toLowerCase();

/**
 * Tujuan aktif dengan judul yang sama, supaya "Jadikan tujuan" kedua kali tidak menggandakan.
 * shortcut: judul yang sudah diubah siswa tidak dikenali; butuh kolom asal di tabel tujuan (migrasi) kalau perlu.
 */
export function tujuanSerupa<T extends Tujuan>(daftar: readonly T[], judul: string): T | undefined {
  return daftar.find((t) => t.status === 'aktif' && rapikan(t.judul) === rapikan(judul));
}

export const BATAS_JUDUL_LANGKAH = 200;

/** Judul langkah kustom yang sudah ada pada tujuan ini (huruf kecil, tanpa spasi tepi), seperti aturan server. */
export function judulLangkahTujuan(butir: readonly ButirPribadi[], tujuanId: string): Set<string> {
  return new Set(butir.filter((b) => b.jenis === 'langkah_kustom' && b.tujuan_id === tujuanId).map((b) => rapikan(b.judul)));
}

export type SaranDipilih = { teks: string; dipilih: boolean };

export function sudahAdaLangkah(judulAda: ReadonlySet<string>, teks: string): boolean {
  return judulAda.has(rapikan(teks));
}

/**
 * Badan POST /butir-pribadi untuk saran yang dicentang. Yang sudah ada dan yang kembar dilewati.
 * `galat` terisi bila tidak ada yang dicentang atau ada teks kosong; saat itu `badan` kosong.
 */
export function langkahUntukDisimpan(
  saran: readonly SaranDipilih[],
  tujuanId: string,
  judulAda: ReadonlySet<string>
): { badan: SimpanButirPribadi[]; galat: 'belum_pilih' | 'teks_kosong' | null } {
  const dipilih = saran.filter((s) => s.dipilih);
  if (dipilih.length === 0) return { badan: [], galat: 'belum_pilih' };
  if (dipilih.some((s) => !s.teks.trim())) return { badan: [], galat: 'teks_kosong' };
  const terlihat = new Set(judulAda);
  const badan: SimpanButirPribadi[] = [];
  for (const { teks } of dipilih) {
    if (terlihat.has(rapikan(teks))) continue;
    terlihat.add(rapikan(teks));
    badan.push({ jenis: 'langkah_kustom', judul: teks.trim(), tujuan_id: tujuanId });
  }
  return { badan, galat: null };
}

export const TEKS_BIDANG = {
  lihatBidang: 'Lihat bidang ini',
  tentangJudul: 'Tentang bidang ini',
  kegiatanJudul: 'Contoh kegiatan',
  keterampilanJudul: 'Keterampilan yang dipakai',
  jalurJudul: 'Tiga jalur yang bisa kamu lihat',
  jalurPetunjuk: 'Buka mana pun untuk membaca. Belum ada yang tersimpan.',
  pilihanJudul: 'Contoh pilihan',
  kelebihanJudul: 'Kelebihan',
  tantanganJudul: 'Tantangan',
  persiapanJudul: 'Yang perlu disiapkan',
  jadikanTujuan: 'Jadikan tujuan',
  sumberJudul: 'Sumber',
  diperiksaAwalan: 'Diperiksa',
  legendaSumber: 'Angka dalam kurung merujuk ke daftar Sumber. Tanpa angka berarti saran dari LANJUT.',
  catatanDraf: 'Konten draf untuk uji internal.',
  gagalBukaSumber: 'Sumber tidak bisa dibuka di perangkat ini.',
  belumTersediaJudul: 'Konten belum tersedia',
  belumTersediaTeks: 'Bagian ini belum siap ditampilkan.',
  keJelajah: 'Ke Jelajah',

  // Jadikan tujuan
  asalPilihanAwalan: 'Dari pilihan',
  saranJalur: 'Pilihan ini ada di jalur',
  saranJalurAkhiran: 'Kalau mau, pilih jalur itu di bawah.',
  belumTersimpan: 'Ubah isiannya sesukamu. Belum tersimpan sampai kamu menekan Simpan.',
  sudahAdaJudul: 'Kamu sudah punya tujuan ini',
  pilihLangkah: 'Pilih langkah untuk tujuan itu',
  buatTujuanBaru: 'Buat tujuan baru',

  // Langkah persiapan
  tujuanTersimpan: 'Tujuan tersimpan.',
  langkahJudul: 'Langkah persiapan',
  langkahPengantar: 'Centang yang mau kamu kerjakan. Teksnya boleh kamu ubah. Yang tidak dicentang tidak disimpan.',
  untukTujuan: 'Untuk tujuan',
  pakaiAwalan: 'Pakai saran',
  teksAwalan: 'Teks langkah',
  sudahDitambahkan: 'Sudah ada di tujuan ini',
  tambahTerpilih: 'Tambahkan langkah terpilih',
  belumPilih: 'Centang dulu minimal satu langkah.',
  teksKosong: 'Teks langkah yang dicentang tidak boleh kosong.',
  gagalMuatLangkah: 'Langkah belum bisa dimuat',
  gagalSimpan: 'Sebagian langkah belum tersimpan. Coba lagi.',
  berhasilAkhiran: 'langkah ditambahkan.',
  tanpaLangkahBaru: 'Langkah itu sudah ada di tujuan ini.',
  fokusLain: 'Arah Saya masih menampilkan tujuan fokusmu:',
  fokusLainCara: `Untuk menggantinya, ubah tujuan baru di ${TEKS_JALUR_SAYA_V2.judul} lalu centang "${TEKS_JALUR_SAYA_V2.labelPrioritas}".`,
  lihatArahSaya: 'Lihat di Arah Saya',
  bukaLangkahSaya: 'Buka Langkah Saya',
  kembaliAwalan: 'Kembali ke',
  tujuanHilangJudul: 'Tujuan tidak ditemukan',
  tujuanHilangTeks: 'Tujuan ini sudah selesai, dihentikan, atau bukan milik akunmu.',
} as const;
