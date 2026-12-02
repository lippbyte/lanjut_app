/**
 * Panduan terkurasi dan saran langkah awal untuk 3 jalur setara + eksplorasi awal (Task 050).
 * Modul murni (tanpa React/Expo) agar aturan kesetaraan, bebas bias PTN/modal/sekolah, dan
 * kepatuhan terminologi v2 dapat diuji langsung.
 *
 * TEKS DRAF — belum disetujui Khalifa (docs/draf-teks-jalur-saya-v2.md).
 * Catatan: tidak mengandung klaim fakta eksternal/tanggal seleksi, tidak memakai istilah v1,
 * dan menjaga ketiga jalur (Bekerja, Melanjutkan Pendidikan, Wirausaha) pada kedudukan setara.
 */

export type IdPanduanJalur = 'bekerja' | 'melanjutkan' | 'wirausaha' | 'awal';

export type SaranLangkahJalur = {
  kodeTemplat: string;
  judul: string;
  catatan: string;
  jalurMinatId: 'bekerja' | 'melanjutkan' | 'wirausaha' | null;
};

export type PanduanJalurItem = {
  id: IdPanduanJalur;
  judul: string;
  ringkasanFokus: string;
  areaEksplorasi: readonly string[];
  langkahAwal: readonly SaranLangkahJalur[];
};

// TEKS DRAF — belum disetujui Khalifa (docs/draf-teks-jalur-saya-v2.md).
export const TEKS_PANDUAN_JALUR_V2 = {
  lihatPanduan: 'Panduan',
  tutupPanduan: 'Tutup panduan',
  judulModal: (nama: string) => `Panduan jalur: ${nama}`,
  fokusJudul: 'Tujuan eksplorasi jalur ini',
  areaEksplorasiJudul: 'Yang bisa kamu eksplorasi',
  langkahAwalJudul: 'Contoh langkah awal',
  tambahKeLangkah: 'Tambah langkah',
  sudahDiLangkah: 'Sudah di daftarmu',
  berhasilTambahLangkah: 'Langkah awal ditambahkan ke Langkah Saya.',
  tulisTujuanJalurIni: 'Tulis tujuan di jalur ini',
} as const;

export const PANDUAN_JALUR_V2: Readonly<Record<IdPanduanJalur, PanduanJalurItem>> = {
  bekerja: {
    id: 'bekerja',
    judul: 'Bekerja',
    ringkasanFokus:
      'Menyiapkan keterampilan, bukti kerja nyata, dan kesiapan memasuki dunia kerja tanpa bergantung pada satu latar sekolah.',
    areaEksplorasi: [
      'Pilihan kerja penuh waktu, paruh waktu, atau magang pemula yang sesuai minatmu',
      'Keterampilan teknis dan non-teknis yang sudah bisa ditunjukkan dari tugas atau proyek',
      'Cara menyusun profil diri ringkas dan jujur meski belum punya pengalaman kerja panjang',
      'Kesiapan komunikasi dasar, wawancara singkat, dan etika kerja sehari-hari',
    ],
    langkahAwal: [
      {
        kodeTemplat: 'bekerja-skill-utama',
        judul: 'Catat 3 keterampilan atau hal yang paling kamu kuasai saat ini',
        catatan: 'Boleh berasal dari tugas sekolah, kegiatan ekstrakurikuler, atau bantuan di rumah.',
        jalurMinatId: 'bekerja',
      },
      {
        kodeTemplat: 'bekerja-cv-ringkas',
        judul: 'Susun profil diri ringkas 1 halaman tanpa perlu pengalaman panjang',
        catatan: 'Cantumkan keterampilan, kegiatan belajar, dan hal yang ingin dipelajari.',
        jalurMinatId: 'bekerja',
      },
      {
        kodeTemplat: 'bekerja-amati-lowongan',
        judul: 'Amati 2–3 info lowongan, magang, atau pelatihan kerja resmi',
        catatan: 'Perhatikan syarat dasar yang paling sering muncul sebagai bahan persiapan.',
        jalurMinatId: 'bekerja',
      },
      {
        kodeTemplat: 'bekerja-latih-wawancara',
        judul: 'Latih perkenalan singkat tentang minat dan kesiapan belajarmu',
        catatan: 'Coba tulis poin jawaban sekitar 2 menit di catatan pribadi.',
        jalurMinatId: 'bekerja',
      },
    ],
  },
  melanjutkan: {
    id: 'melanjutkan',
    judul: 'Melanjutkan Pendidikan',
    ringkasanFokus:
      'Mengeksplorasi pendidikan lanjutan seperti kuliah, politeknik, kedinasan, diploma, atau pelatihan kejuruan secara terukur.',
    areaEksplorasi: [
      'Perbedaan bentuk studi: sarjana, sarjana terapan/politeknik, diploma, kedinasan, atau kursus bersertifikat',
      'Kecocokan bidang belajar dengan minat, rasa ingin tahu, dan kesanggupan saat ini',
      'Opsi biaya, program beasiswa, dan pilihan lokasi belajar yang realistis untuk keluargamu',
      'Alur masuk masing-masing lembaga (jalur PTN seperti SNBP/SNBT/TKA hanya relevan bila memilih PTN)',
    ],
    langkahAwal: [
      {
        kodeTemplat: 'lanjut-banding-program',
        judul: 'Bandingkan 2–3 bentuk pendidikan lanjutan (kuliah, politeknik, kedinasan, atau kursus)',
        catatan: 'Fokus pada praktik belajar, durasi, dan kebutuhan setelah lulus.',
        jalurMinatId: 'melanjutkan',
      },
      {
        kodeTemplat: 'lanjut-cek-syarat',
        judul: 'Catat syarat masuk, berkas dasar, dan perkiraan tahap pendaftaran yang diminati',
        catatan: 'Cek langsung pengumuman resmi lembaga pendidikan yang dituju.',
        jalurMinatId: 'melanjutkan',
      },
      {
        kodeTemplat: 'lanjut-cari-beasiswa',
        judul: 'Cari tahu opsi beasiswa atau bantuan biaya pendidikan yang relevan',
        catatan: 'Catat syarat dokumen dan jadwal perkiraannya dari sumber resmi.',
        jalurMinatId: 'melanjutkan',
      },
      {
        kodeTemplat: 'lanjut-obrol-alumni',
        judul: 'Tanyakan pengalaman belajar kepada kakak kelas, alumni, atau guru BK',
        catatan: 'Tanyakan keseharian belajar dan tantangan awal yang mereka hadapi.',
        jalurMinatId: 'melanjutkan',
      },
    ],
  },
  wirausaha: {
    id: 'wirausaha',
    judul: 'Wirausaha',
    ringkasanFokus:
      'Mengamati kebutuhan di sekitar, menguji ide produk atau jasa skala kecil, dan belajar bertahap tanpa harus bermodal besar di awal.',
    areaEksplorasi: [
      'Kebutuhan atau masalah sehari-hari di sekolah, rumah, atau lingkungan terdekat',
      'Cara merancang uji coba kecil berupa jasa keterampilan atau produk sederhana bermodal ringan',
      'Menghitung perkiraan modal sederhana, harga jual wajar, dan catatan keluar-masuk terpisah',
      'Belajar langsung dari pelaku usaha mikro di sekitar tentang konsistensi dan pelayanan',
    ],
    langkahAwal: [
      {
        kodeTemplat: 'usaha-amati-masalah',
        judul: 'Catat 3 kebutuhan atau keluhan sederhana yang sering muncul di sekitarmu',
        catatan: 'Lihat apa yang sering membuat teman atau warga sekitar butuh bantuan.',
        jalurMinatId: 'wirausaha',
      },
      {
        kodeTemplat: 'usaha-ide-uji-kecil',
        judul: 'Pilih 1 ide produk atau jasa kecil yang bisa diuji dengan modal ringan',
        catatan: 'Mulai dari skala teman dekat atau sistem pesan dulu (pre-order).',
        jalurMinatId: 'wirausaha',
      },
      {
        kodeTemplat: 'usaha-obrol-pelaku',
        judul: 'Tanya 1 pelaku usaha kecil sekitar tentang tantangan harian usahanya',
        catatan: 'Simak cara mereka menjaga kualitas dan mengatur waktu.',
        jalurMinatId: 'wirausaha',
      },
      {
        kodeTemplat: 'usaha-hitung-dasar',
        judul: 'Buat catatan sederhana perkiraan bahan, waktu, dan harga jual uji coba',
        catatan: 'Pisahkan catatan uang uji coba dengan uang jajan pribadi.',
        jalurMinatId: 'wirausaha',
      },
    ],
  },
  awal: {
    id: 'awal',
    judul: 'Eksplorasi Awal',
    ringkasanFokus:
      'Belum menentukan pilihan itu wajar. Mulai dari mengenali kebiasaan belajar, hal yang membuatmu betah, lalu bandingkan ketiga jalur pelan-pelan.',
    areaEksplorasi: [
      'Aktivitas yang membuatmu betah belajar atau langsung mencoba di keseharian',
      'Hal yang lebih nyaman bagimu saat ini: praktik kerja, mendalami studi, atau mencoba ide usaha',
      'Membuka lebih dari satu kemungkinan sekaligus sambil mengumpulkan informasi nyata',
    ],
    langkahAwal: [
      {
        kodeTemplat: 'awal-kenali-minat',
        judul: 'Tulis 2 aktivitas yang paling membuatmu bersemangat atau betah mengerjakannya',
        catatan: 'Bisa dari kegiatan sekolah, hobi, atau membantu pekerjaan sehari-hari.',
        jalurMinatId: null,
      },
      {
        kodeTemplat: 'awal-tanya-pengalaman',
        judul: 'Ngobrol dengan 1 alumni yang bekerja, melanjutkan studi, atau merintis usaha',
        catatan: 'Dengarkan alasan memilih jalurnya dan hal yang baru terasa setelah dijalani.',
        jalurMinatId: null,
      },
      {
        kodeTemplat: 'awal-banding-jalur',
        judul: 'Buka panduan Bekerja, Melanjutkan Pendidikan, dan Wirausaha lalu catat mana yang paling menarik',
        catatan: 'Kamu bebas mencoba memilih lebih dari satu jalur kapan saja.',
        jalurMinatId: null,
      },
    ],
  },
};

export function ambilPanduanJalur(jalurId: string | null | undefined): PanduanJalurItem {
  if (jalurId === 'bekerja' || jalurId === 'melanjutkan' || jalurId === 'wirausaha') {
    return PANDUAN_JALUR_V2[jalurId];
  }
  return PANDUAN_JALUR_V2.awal;
}

/**
 * Mengembalikan saran langkah awal terkurasi sesuai jalur aktif siswa.
 * Bila siswa belum mengaktifkan jalur apa pun (`jalurAktifIds` kosong), dikembalikan langkah
 * Eksplorasi Awal (`awal`) yang netral dan bebas bias kuliah/PTN.
 */
export function daftarSaranLangkahUntukKonteks(p: {
  jalurAktifIds?: readonly string[] | null;
}): SaranLangkahJalur[] {
  const unik = new Set<IdPanduanJalur>();
  for (const id of p.jalurAktifIds ?? []) {
    if (id === 'bekerja' || id === 'melanjutkan' || id === 'wirausaha') {
      unik.add(id);
    }
  }
  if (unik.size === 0) {
    return [...PANDUAN_JALUR_V2.awal.langkahAwal];
  }
  const hasil: SaranLangkahJalur[] = [];
  for (const id of ['melanjutkan', 'bekerja', 'wirausaha'] as const) {
    if (unik.has(id)) {
      hasil.push(...PANDUAN_JALUR_V2[id].langkahAwal);
    }
  }
  return hasil;
}
