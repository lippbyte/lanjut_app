/**
 * Metadata review bidang Kuliner: bukti untuk setiap pernyataan faktual di kuliner.ts.
 *
 * `status: 'siap_tampil'` berarti sumbernya sudah dibuka dan setiap kutipan cocok dengan teks sumber.
 * Itu BUKAN persetujuan teks untuk rilis. Semua teks tetap DRAF.
 * Mengubah teks faktual berarti memeriksa ulang kutipannya, lalu memperbarui `diperiksaPada`.
 */
import type { IdSumberKuliner } from './sumberKuliner';

export type Bukti = { sumber: IdSumberKuliner; letak: string; kutipan: readonly string[] };

export type ReviewBidang = {
  status: 'siap_tampil' | 'belum_siap';
  /** Tanggal pemeriksaan sumber, YYYY-MM-DD. */
  diperiksaPada: string;
  diperiksaOleh: string;
  bukti: Readonly<Record<string, readonly Bukti[]>>;
};

const nhi = (letak: string, ...kutipan: string[]): Bukti => ({ sumber: 'kurikulum-nhi', letak, kutipan });
const boga = (letak: string, ...kutipan: string[]): Bukti => ({ sumber: 'skkni-jasa-boga', letak, kutipan });
const warung = (letak: string, ...kutipan: string[]): Bukti => ({ sumber: 'skkni-warung-makan', letak, kutipan });

export const REVIEW_KULINER: ReviewBidang = {
  status: 'siap_tampil',
  diperiksaPada: '2026-12-10',
  diperiksaOleh: 'Claude (pemeriksaan sumber otomatis; belum ditinjau manusia)',
  bukti: {
    'keg-siapkan': [
      boga('PDF hal. 14, unit 11 dan 12', 'Menyiapkan Bahan Baku, Peralatan, dan Perlengkapan', 'Menyiapkan Makanan Sesuai dengan Hidangan Tertentu'),
    ],
    'keg-menu': [boga('PDF hal. 13, unit 2', 'Merancang Menu untuk Memenuhi Kebutuhan Pasar')],
    'keg-kemas': [
      boga('PDF hal. 14, unit 20 dan 21', 'Mengirimkan Makanan dengan Cara yang Aman, Cepat, dan Tepat', 'Mengemas Makanan pada Usaha Jasa Boga'),
    ],
    'keg-layani': [boga('PDF hal. 14, unit 25', 'Melayani Pelanggan dengan Ramah dan Aman')],
    'ter-bersih': [
      boga('PDF hal. 14, unit 34 dan 35', 'Mengikuti Prosedur Kebersihan di Area Kerja', 'Melaksanakan Prosedur Keselamatan Makanan'),
      warung('PDF hal. 12, unit 7', 'Memperhatikan Sanitasi, Higiene, dan Keselamatan Kerja'),
    ],
    'ter-stok': [boga('PDF hal. 14, unit 37', 'Mengelola Persediaan Bahan Baku')],
    'ter-uang': [
      boga('PDF hal. 13, unit 7', 'Mengelola Administrasi dan Laporan Keuangan'),
      warung('PDF hal. 12, unit 11', 'Memproses Penyusunan Laporan Keuangan'),
    ],
    'ter-promosi': [warung('PDF hal. 12, unit 8', 'Mempromosikan Produk Makanan dan Layanan')],

    'd3-program': [nhi('PDF hal. 7', 'Jurusan : Hospitaliti', 'Program : Diploma 3', 'Program Studi : Seni Kuliner')],
    'd3-matkul': [
      nhi('PDF hal. 19 (semester 1)', 'Higiene Sanitasi makanan dan Keselamatan Kerja', 'Pengolahan Dasar Roti dan Kue'),
      nhi('PDF hal. 23 (semester 4)', 'Cipta Kreasi Menu', 'Kewirausahaan'),
    ],
    'l-praktik': [nhi('PDF hal. 26', 'TOTAL SKS PRAKTEK 82', 'TOTAL SKS 122', 'PERSENTASE SKS PRAKTEK 67')],
    'l-magang': [
      nhi('PDF hal. 22 (semester 3)', 'Semester : 3 (tiga)', 'Magang Industri 20'),
      nhi('PDF hal. 24 (semester 5)', 'Semester : 5 (lima)', 'Magang Industri 20'),
    ],
    'l-lama': [nhi('PDF hal. 25 (semester terakhir)', 'Semester : 6 (enam)', 'Nama Kualifikasi : Diploma', 'Tugas Akhir Terapan')],
    'l-awal': [nhi('PDF hal. 19 (semester 1)', 'Semester : 1 (satu)', 'Bahasa Inggris Dasar', 'Higiene Sanitasi makanan dan Keselamatan Kerja')],

    'dapur-peran': [nhi('PDF hal. 10', 'Sertifkat II / Jenjang 1 Kitchen Hand; Butcher; Baker; Commis Pastry')],
    'dapur-tugas': [
      nhi('PDF hal. 10', 'melaksanakan aktivitas dapur komersil sehari-hari', 'menjaga higiene, sanitasi dan keselamatan kerja dapur komersial', 'sesuai rujukan standar resep'),
    ],
    'katering-tugas': [
      boga(
        'PDF hal. 14, unit 20, 21, dan 25',
        'Mengirimkan Makanan dengan Cara yang Aman',
        'Mengemas Makanan pada Usaha Jasa Boga',
        'Melayani Pelanggan dengan Ramah dan Aman'
      ),
    ],
    'b-k3': [
      boga(
        'PDF hal. 14, unit 13, 34, dan 35',
        'Menerapkan Keselamatan dan Kesehatan Kerja (K3)',
        'Mengikuti Prosedur Kebersihan di Area Kerja',
        'Melaksanakan Prosedur Keselamatan Makanan'
      ),
    ],

    'warung-cakupan': [
      warung(
        'PDF hal. 12, unit 1, 2, 8, 10, dan 11',
        'Menyusun Rancangan Konsep Usaha Rumah/Warung Makan',
        'Melakukan Pengurusan Perizinan Usaha',
        'Mempromosikan Produk Makanan dan Layanan',
        'Melayani Pelanggan dengan Menerapkan Prinsip Pelayanan Prima',
        'Memproses Penyusunan Laporan Keuangan'
      ),
    ],
    'warung-nib': [
      {
        sumber: 'oss',
        letak: 'Halaman depan oss.go.id',
        kutipan: ['Nomor Induk Berusaha (NIB) adalah identitas resmi untuk memulai atau menjalankan usaha di Indonesia.'],
      },
    ],
    'w-izin': [
      boga('PDF hal. 13, unit 5', 'Mengurus Perizinan Usaha Jasa Boga'),
      warung('PDF hal. 12, unit 2', 'Melakukan Pengurusan Perizinan Usaha'),
    ],
  },
};
