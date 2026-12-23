/**
 * Daftar sumber bidang Kuliner. Urutan di sini menentukan nomor sumber di layar.
 * Hanya sumber resmi yang sudah dibuka dan dibaca (lihat reviewKuliner.ts untuk kutipannya).
 * Ringkasan di halaman web JDIH dibuat AI menurut situsnya sendiri, jadi yang dikutip adalah PDF keputusannya.
 */
export type IdSumberKuliner = 'kurikulum-nhi' | 'skkni-jasa-boga' | 'skkni-warung-makan' | 'oss';

export type SumberBidang = {
  id: IdSumberKuliner;
  judul: string;
  penerbit: string;
  url: string;
};

export const SUMBER_KULINER: readonly SumberBidang[] = [
  {
    id: 'skkni-jasa-boga',
    judul: 'Keputusan Menteri Ketenagakerjaan No. 107 Tahun 2024: standar kompetensi bidang Jasa Boga',
    penerbit: 'JDIH Kementerian Ketenagakerjaan',
    url: 'https://jdih.kemnaker.go.id/peraturan/detail/2496/keputusan-menaker-nomor-107-tahun-2024',
  },
  {
    id: 'skkni-warung-makan',
    judul: 'Keputusan Menteri Ketenagakerjaan No. 104 Tahun 2024: standar kompetensi bidang Rumah/Warung Makan',
    penerbit: 'JDIH Kementerian Ketenagakerjaan',
    url: 'https://jdih.kemnaker.go.id/peraturan/detail/2493/keputusan-menaker-nomor-104-tahun-2024',
  },
  {
    id: 'kurikulum-nhi',
    judul: 'Kurikulum Program Studi Seni Kuliner 2023 (SK Direktur No. 436/SK/DIR/PTP.1/VI/2023)',
    penerbit: 'Politeknik Pariwisata NHI Bandung',
    url: 'https://poltekpar-nhi.ac.id/wp-content/uploads/2026/07/SKU-Kurikulum-2023.pdf',
  },
  {
    id: 'oss',
    judul: 'OSS: sistem perizinan berusaha',
    penerbit: 'Pemerintah Republik Indonesia',
    url: 'https://oss.go.id/',
  },
];
