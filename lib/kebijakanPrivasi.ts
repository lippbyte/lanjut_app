// Kebijakan privasi LANJUT (LANJUT_047, pemodelan status & penyaringan pra-rilis LANJUT_048).
// Sumber teks mentah tetap berada di `./kebijakan-privasi.json` tanpa perubahan agar gerbang rilis
// (`server/tools/periksa-gerbang-rilis.js`) terus memblokir build produksi sampai ahli hukum & PO
// mengesahkan seluruh isian. Modul ini memodelkan status dokumen dan menyaring penanda internal agar
// antarmuka pengguna tidak pernah menampilkan placeholder mentah maupun mengklaim draf sebagai
// kebijakan yang sudah berlaku resmi.
import type { StatusPersetujuan } from '../api/types';
import data from './kebijakan-privasi.json';

export type BagianKebijakan = {
  judul: string;
  paragraf?: string[];
  butir?: string[];
};

export type StatusDokumenKebijakan = 'draf' | 'menunggu_peninjauan' | 'disetujui' | 'berlaku';

export type SumberKebijakanJson = {
  versi: number;
  status: string;
  ringkasan: string[];
  isi: BagianKebijakan[];
};

export type ItemInventarisKebijakan = {
  id: string;
  bagian: string;
  keterangan: string;
  status: 'belum_diisi' | 'menunggu_peninjauan';
};

export const VERSI_KEBIJAKAN: number = data.versi;
export const KEBIJAKAN_MENTAH: SumberKebijakanJson = data;

const POLA_PENANDA_KOSONG = /\[ISI\b[^\]]*\]/gi;
const POLA_DETEKSI_KOSONG = /\[ISI\b/i;
const POLA_EKSTRAK_KOSONG = /\[ISI:\s*([^\]]+)\]/g;
const POLA_KALIMAT_GANTUNG = /\b(oleh|di|ke|dari|dengan|adalah|sebagai)\s*\.?$/i;

/** Mengumpulkan seluruh bagian kebijakan yang masih memiliki penanda isian internal untuk daftar peninjauan hukum. */
export function ekstrakIsianKosong(sumber: SumberKebijakanJson = data): ItemInventarisKebijakan[] {
  const hasil: ItemInventarisKebijakan[] = [];
  const kumpulkan = (teks: string, bagian: string) => {
    for (const cocok of teks.matchAll(POLA_EKSTRAK_KOSONG)) {
      const idx = hasil.length + 1;
      hasil.push({
        id: `INV-${String(idx).padStart(2, '0')}`,
        bagian,
        keterangan: cocok[1].trim(),
        status: 'belum_diisi',
      });
    }
  };
  sumber.ringkasan.forEach((t, i) => kumpulkan(t, `Ringkasan ${i + 1}`));
  for (const bagian of sumber.isi) {
    for (const teks of [...(bagian.paragraf ?? []), ...(bagian.butir ?? [])]) {
      kumpulkan(teks, bagian.judul);
    }
  }
  return hasil;
}

export const INVENTARIS_PENINJAUAN_KEBIJAKAN: readonly ItemInventarisKebijakan[] = ekstrakIsianKosong(data);

export function adaIsianKosong(sumber: SumberKebijakanJson = data): boolean {
  const semuaTeks = [
    sumber.status,
    ...sumber.ringkasan,
    ...sumber.isi.flatMap((b) => [b.judul, ...(b.paragraf ?? []), ...(b.butir ?? [])]),
  ];
  return semuaTeks.some((t) => POLA_DETEKSI_KOSONG.test(t));
}

export function statusDokumenKebijakan(sumber: SumberKebijakanJson = data): StatusDokumenKebijakan {
  if (adaIsianKosong(sumber) || /^\s*draf\b/i.test(sumber.status)) return 'draf';
  if (/menunggu[_\s-]*peninjauan|review/i.test(sumber.status)) return 'menunggu_peninjauan';
  if (/disetujui/i.test(sumber.status)) return 'disetujui';
  return 'berlaku';
}

export const STATUS_DOKUMEN_KEBIJAKAN: StatusDokumenKebijakan = statusDokumenKebijakan(data);

export const LABEL_STATUS_DOKUMEN_KEBIJAKAN: Readonly<Record<StatusDokumenKebijakan, string>> = {
  draf: 'Draf pra-rilis (belum berlaku resmi)',
  menunggu_peninjauan: 'Menunggu peninjauan hukum',
  disetujui: 'Disetujui (siap diaktifkan)',
  berlaku: 'Berlaku resmi',
};

export function teksStatusUntukPengguna(sumber: SumberKebijakanJson = data): string {
  const status = statusDokumenKebijakan(sumber);
  if (status === 'berlaku') return sumber.status;
  if (status === 'draf') {
    const jumlah = ekstrakIsianKosong(sumber).length;
    return `Status dokumen: ${LABEL_STATUS_DOKUMEN_KEBIJAKAN.draf}. Dokumen ini disiapkan untuk tahap pengembangan (${jumlah} rincian hukum & operasional seperti identitas badan pengelola, kontak resmi, penyimpanan catatan penyedia, dan masa retensi masih menunggu pengisian serta pengesahan ahli hukum) dan belum mengikat sebagai kebijakan resmi.`;
  }
  if (status === 'menunggu_peninjauan') {
    return `Status dokumen: ${LABEL_STATUS_DOKUMEN_KEBIJAKAN.menunggu_peninjauan}. Seluruh rincian operasional telah dilengkapi dan sedang menunggu pengesahan ahli hukum sebelum diberlakukan.`;
  }
  return `Status dokumen: ${LABEL_STATUS_DOKUMEN_KEBIJAKAN.disetujui}. Dokumen telah disetujui dan siap diberlakukan.`;
}

export const STATUS_KEBIJAKAN: string = teksStatusUntukPengguna(data);

export const PENANDA_STATUS_SINGKAT_KEBIJAKAN: string =
  STATUS_DOKUMEN_KEBIJAKAN === 'berlaku'
    ? ''
    : `Catatan status: ${LABEL_STATUS_DOKUMEN_KEBIJAKAN[STATUS_DOKUMEN_KEBIJAKAN]} — belum berlaku resmi sebelum disahkan ahli hukum.`;

/** Membersihkan penanda belum-diisi pada satu kalimat/butir tanpa meninggalkan kalimat gantung. */
export function saringBarisKebijakan(baris: string): string | null {
  if (!POLA_DETEKSI_KOSONG.test(baris)) return baris;
  const bersih = baris.replace(POLA_PENANDA_KOSONG, '').replace(/\s+([.,])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  if (!bersih || bersih === '.' || POLA_KALIMAT_GANTUNG.test(bersih)) return null;
  return bersih;
}

export function susunRingkasanUntukPengguna(sumber: SumberKebijakanJson = data): string[] {
  if (statusDokumenKebijakan(sumber) === 'berlaku') return sumber.ringkasan;
  return sumber.ringkasan.map(saringBarisKebijakan).filter((t): t is string => Boolean(t));
}

export function susunIsiUntukPengguna(sumber: SumberKebijakanJson = data): BagianKebijakan[] {
  if (statusDokumenKebijakan(sumber) === 'berlaku') return sumber.isi;

  return sumber.isi.map((bagian) => {
    let adaCatatanTertunda = false;
    const bersihkanDaftar = (daftar?: string[]) =>
      (daftar ?? [])
        .map((item) => {
          const bersih = saringBarisKebijakan(item);
          if (bersih !== item) adaCatatanTertunda = true;
          return bersih;
        })
        .filter((item): item is string => Boolean(item));

    const paragraf = bersihkanDaftar(bagian.paragraf);
    const butir = bersihkanDaftar(bagian.butir);

    if (paragraf.length === 0 && butir.length === 0) {
      return {
        judul: bagian.judul,
        paragraf: [
          `Informasi pada bagian "${bagian.judul}" sedang menunggu kelengkapan rincian pengelola resmi dan pengesahan ahli hukum sebelum rilis.`,
        ],
      };
    }

    const catatanBagian =
      adaCatatanTertunda && !paragraf.some((p) => p.includes('menunggu verifikasi resmi pra-rilis'))
        ? 'Catatan peninjauan: sebagian rincian pengelola, penyedia pihak ketiga, atau kebijakan retensi pada bagian ini masih menunggu verifikasi resmi pra-rilis.'
        : null;

    return {
      judul: bagian.judul,
      ...(paragraf.length || catatanBagian ? { paragraf: catatanBagian ? [...paragraf, catatanBagian] : paragraf } : {}),
      ...(butir.length ? { butir } : {}),
    };
  });
}

export const RINGKASAN_KEBIJAKAN: string[] = susunRingkasanUntukPengguna(data);
export const ISI_KEBIJAKAN: BagianKebijakan[] = susunIsiUntukPengguna(data);

export type KeadaanKebijakan = 'tidak_tersedia' | 'diterima' | 'versi_app_berbeda' | 'bisa_diterima';

export function keadaanKebijakan(status: StatusPersetujuan): KeadaanKebijakan {
  if (status.versi_kebijakan_berlaku == null) return 'tidak_tersedia';
  if (status.kebijakan_terkini) return 'diterima';
  if (status.versi_kebijakan_berlaku > VERSI_KEBIJAKAN) return 'versi_app_berbeda';
  return 'bisa_diterima';
}

export function perluTerimaUlang(status: StatusPersetujuan): boolean {
  return Boolean(status.kebijakan_privasi && !status.kebijakan_terkini && (status.versi_kebijakan_berlaku ?? 0) <= VERSI_KEBIJAKAN);
}
