/**
 * Isi bidang Kuliner. TEKS DRAF (docs/draf-teks-bidang-kuliner.md), belum disetujui untuk rilis.
 *
 * `sumber` terisi  = pernyataan faktual, wajib punya kutipan bukti di reviewKuliner.ts.
 * `sumber` kosong  = saran LANJUT, ditampilkan tanpa nomor sumber. Jangan taruh fakta di sini.
 * Tidak memuat klaim gaji, peluang diterima, biaya pendidikan, atau syarat perizinan.
 */
import type { IdSumberKuliner } from './sumberKuliner';

export type Butir = { id: string; teks: string; sumber: readonly IdSumberKuliner[] };

export type IdJalurBidang = 'melanjutkan' | 'bekerja' | 'wirausaha';

export type PilihanBidang = {
  id: string;
  judul: string;
  /** Judul awal formulir tujuan. Siswa bebas mengubahnya. */
  judulTujuan: string;
  uraian: readonly Butir[];
  /** Saran langkah persiapan. Tidak disimpan sebelum siswa memilihnya. */
  saranLangkah: readonly string[];
};

export type JalurBidang = {
  id: IdJalurBidang;
  judul: string;
  ringkas: string;
  pilihan: readonly PilihanBidang[];
  kelebihan: readonly Butir[];
  tantangan: readonly Butir[];
  persiapan: readonly Butir[];
};

export type Bidang = {
  id: string;
  judul: string;
  ringkas: string;
  gambaran: string;
  kegiatan: readonly Butir[];
  keterampilan: readonly Butir[];
  jalur: readonly JalurBidang[];
};

const saran = (id: string, teks: string): Butir => ({ id, teks, sumber: [] });
const fakta = (id: string, teks: string, ...sumber: IdSumberKuliner[]): Butir => ({ id, teks, sumber });

export const KULINER: Bidang = {
  id: 'kuliner',
  judul: 'Kuliner',
  ringkas: 'Menyiapkan, menyajikan, dan menjual makanan serta minuman.',
  gambaran:
    'Bidang tentang menyiapkan, menyajikan, dan menjual makanan serta minuman. Kamu bisa mendalaminya lewat pendidikan, bekerja di dapur, atau membuka usaha sendiri.',
  kegiatan: [
    fakta('keg-siapkan', 'Menyiapkan bahan, peralatan, dan makanan.', 'skkni-jasa-boga'),
    fakta('keg-menu', 'Merancang menu sesuai kebutuhan pasar.', 'skkni-jasa-boga'),
    fakta('keg-kemas', 'Mengemas dan mengirim makanan dengan aman.', 'skkni-jasa-boga'),
    fakta('keg-layani', 'Melayani pelanggan dengan ramah.', 'skkni-jasa-boga'),
  ],
  keterampilan: [
    fakta('ter-bersih', 'Menjaga kebersihan dan keselamatan makanan.', 'skkni-jasa-boga', 'skkni-warung-makan'),
    fakta('ter-stok', 'Mengelola persediaan bahan baku.', 'skkni-jasa-boga'),
    fakta('ter-uang', 'Menyusun laporan keuangan.', 'skkni-jasa-boga', 'skkni-warung-makan'),
    fakta('ter-promosi', 'Mempromosikan makanan dan layanan.', 'skkni-warung-makan'),
  ],
  jalur: [
    {
      id: 'melanjutkan',
      judul: 'Melanjutkan',
      ringkas: 'Belajar kuliner lebih dalam lewat kuliah atau pelatihan.',
      pilihan: [
        {
          id: 'd3-seni-kuliner-nhi',
          judul: 'D3 Seni Kuliner, Poltekpar NHI Bandung',
          judulTujuan: 'Kuliah D3 Seni Kuliner di Poltekpar NHI Bandung',
          uraian: [
            saran('d3-contoh', 'Ini salah satu contoh tempat kuliah, bukan satu-satunya pilihan dan bukan rekomendasi khusus dari LANJUT.'),
            fakta('d3-program','Program Diploma 3 di Jurusan Hospitaliti, Politeknik Pariwisata NHI Bandung.', 'kurikulum-nhi'),
            fakta(
              'd3-matkul',
              'Mata kuliahnya antara lain higiene sanitasi makanan, pengolahan dasar roti dan kue, cipta kreasi menu, dan kewirausahaan.',
              'kurikulum-nhi'
            ),
          ],
          saranLangkah: [
            'Buka situs Poltekpar NHI Bandung dan catat syarat serta jadwal pendaftaran',
            'Baca daftar mata kuliah Seni Kuliner dan tandai yang paling menarik',
            'Bicarakan rencana ini dengan orang tua atau guru BK',
          ],
        },
        {
          id: 'program-dekatku',
          judul: 'Program kuliner di dekatku',
          judulTujuan: 'Menemukan program kuliner yang cocok untukku',
          uraian: [
            saran('dekat-uraian', 'Poltekpar NHI hanya satu contoh. Cari program sejenis yang lebih dekat atau lebih cocok denganmu.'),
          ],
          saranLangkah: [
            'Cari tiga kampus atau tempat pelatihan kuliner di daerahku',
            'Catat lama belajar, porsi praktik, dan biaya dari situs resmi masing-masing',
            'Pilih satu program yang ingin kutanyakan lebih lanjut',
          ],
        },
      ],
      kelebihan: [
        fakta('l-praktik', 'Di kurikulum Poltekpar NHI, 82 dari 122 SKS adalah praktik (67%).', 'kurikulum-nhi'),
        fakta('l-magang', 'Kurikulum yang sama memuat magang industri di semester 3 dan semester 5.', 'kurikulum-nhi'),
      ],
      tantangan: [
        fakta('l-lama', 'Contoh program D3 ini disusun dalam enam semester.', 'kurikulum-nhi'),
        saran('l-biaya', 'Biaya dan syarat masuk belum diperiksa LANJUT. Cek langsung di situs resmi kampus.'),
      ],
      persiapan: [
        fakta('l-awal', 'Semester pertama sudah memuat higiene sanitasi, keselamatan kerja, dan Bahasa Inggris dasar.', 'kurikulum-nhi'),
        saran('l-latih', 'Biasakan memasak di rumah dan catat apa yang berhasil dan yang belum.'),
      ],
    },
    {
      id: 'bekerja',
      judul: 'Bekerja',
      ringkas: 'Bekerja di dapur atau di usaha makanan.',
      pilihan: [
        {
          id: 'kerja-dapur',
          judul: 'Kerja di dapur',
          judulTujuan: 'Bekerja di dapur',
          uraian: [
            fakta(
              'dapur-peran',
              'Kurikulum Poltekpar NHI menyebut peran seperti kitchen hand (pembantu dapur), baker (pembuat roti), dan commis pastry untuk lulusan program sertifikatnya.',
              'kurikulum-nhi'
            ),
            fakta('dapur-tugas', 'Tugas hariannya antara lain menjaga kebersihan dapur dan menyiapkan makanan sesuai standar resep.', 'kurikulum-nhi'),
          ],
          saranLangkah: [
            'Latih satu resep sampai hasilnya konsisten, lalu catat takarannya',
            'Pelajari cara menjaga kebersihan saat mengolah makanan',
            'Tanya satu orang yang bekerja di dapur tentang kesehariannya',
          ],
        },
        {
          id: 'kerja-katering',
          judul: 'Kerja di usaha katering atau jasa boga',
          judulTujuan: 'Bekerja di usaha katering',
          uraian: [
            fakta(
              'katering-tugas',
              'Standar kompetensi jasa boga mencakup antara lain mengemas makanan, mengirimnya dengan aman, dan melayani pelanggan.',
              'skkni-jasa-boga'
            ),
          ],
          saranLangkah: [
            'Cari usaha katering di dekat rumah dan amati pekerjaan apa saja yang ada',
            'Tanyakan keterampilan apa yang paling mereka butuhkan',
            'Latih cara mengemas makanan supaya rapi dan tetap bersih',
          ],
        },
      ],
      kelebihan: [
        saran('b-nyata', 'Kamu belajar langsung dari pekerjaan sehari-hari.'),
        saran('b-cocok', 'Kamu cepat tahu apakah suasana dapur cocok untukmu.'),
      ],
      tantangan: [
        saran('b-jam', 'Tanyakan jam kerja sejak awal, termasuk malam hari dan akhir pekan.'),
        saran('b-syarat', 'Tiap tempat kerja punya syarat sendiri. Baca lowongannya dengan teliti.'),
      ],
      persiapan: [
        fakta('b-k3', 'Kebersihan, keselamatan makanan, dan keselamatan kerja termasuk standar kompetensi jasa boga.', 'skkni-jasa-boga'),
        saran('b-bukti', 'Simpan foto masakan yang pernah kamu buat sebagai contoh hasil kerjamu.'),
      ],
    },
    {
      id: 'wirausaha',
      judul: 'Wirausaha',
      ringkas: 'Membangun usaha makanan sendiri, mulai dari kecil.',
      pilihan: [
        {
          id: 'uji-jualan',
          judul: 'Uji jualan satu makanan',
          judulTujuan: 'Menguji ide jualan satu makanan',
          uraian: [
            saran('uji-uraian', 'Buat satu jenis makanan dalam jumlah kecil untuk melihat apakah orang menyukainya.'),
          ],
          saranLangkah: [
            'Pilih satu makanan dan buat sekali sebagai percobaan',
            'Hitung biaya bahan untuk satu porsi',
            'Minta tiga orang mencicipi dan catat pendapat mereka',
          ],
        },
        {
          id: 'konsep-warung',
          judul: 'Rancang konsep warung makan',
          judulTujuan: 'Merancang konsep warung makanku',
          uraian: [
            fakta(
              'warung-cakupan',
              'Standar kompetensi warung makan mencakup antara lain menyusun konsep usaha, mengurus perizinan, promosi, melayani pelanggan, dan laporan keuangan.',
              'skkni-warung-makan'
            ),
            fakta('warung-nib', 'Nomor Induk Berusaha (NIB) adalah identitas resmi untuk memulai atau menjalankan usaha di Indonesia.', 'oss'),
          ],
          saranLangkah: [
            'Tulis siapa pembeli warungku dan apa yang akan kujual',
            'Datangi dua warung makan dan amati menu serta cara melayaninya',
            'Baca penjelasan tentang NIB di situs OSS',
          ],
        },
      ],
      kelebihan: [
        saran('w-bebas', 'Kamu menentukan sendiri menu dan cara menjalankannya.'),
        saran('w-kecil', 'Idenya bisa dicoba dulu dalam skala kecil.'),
      ],
      tantangan: [
        saran('w-tak-pasti', 'Hasil jualan tidak pasti, dan kamu bisa rugi.'),
        saran('w-semua', 'Memasak, melayani, dan mencatat uang bisa jatuh ke kamu semua.'),
      ],
      persiapan: [
        fakta('w-izin', 'Mengurus perizinan usaha termasuk standar kompetensi jasa boga dan warung makan.', 'skkni-jasa-boga', 'skkni-warung-makan'),
        saran('w-cek-izin', 'Sebelum berjualan sungguhan, cek di OSS atau dinas setempat izin apa yang perlu kamu urus.'),
        saran('w-ortu', 'Bicarakan dengan orang tua sebelum memakai uang untuk percobaan.'),
      ],
    },
  ],
};
