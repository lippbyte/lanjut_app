/**
 * Logika murni dan teks draf layar Arah Saya (Beranda v2, LANJUT_031).
 * Modul murni (tanpa React/Expo) supaya bisa diuji langsung dari server/tests.
 *
 * TEKS DRAF — docs/draf-teks-navigasi-v2.md, belum disetujui Khalifa.
 * Nada: pendek, menenangkan, tanpa janji hasil, tanpa tekanan, tanpa klaim privasi baru.
 * Batas teks tetap per layar: maksimal 40 kata (di luar data milik siswa seperti nama,
 * judul langkah, dan daftar alat belajar yang dilipat).
 */
import type {
  ButirDaftarPeriksa,
  ButirPribadi,
  EventSekolah,
  JalurMinat,
  Kemajuan,
  PilihanJalur,
  TahapanLinimasa,
  Tujuan,
} from '../api/types';
import { eventTerdekat, labelJenis, selisihHari, teksHitungMundur, untukPersiapanEvent } from './eventSekolah';
import {
  jalurDisetujuiSaja,
  jalurTujuanBelumDipilih,
  kelompokTujuanV2,
  labelJalur,
  ringkasLangkahTujuanV2,
  TEKS_JALUR_SAYA_V2,
} from './jalurSayaV2';
import { untukKelas12, type Kelas } from './jenjang';
import { formatTanggal, hariIniWib, tanggalMomen, turunkanLinimasa } from './linimasa';
import type { SaklarNavigasiV2 } from './navigasiV2';
import { daftarSaranLangkahUntukKonteks } from './panduanJalurV2';
import type { TandaArah } from './tandaArah';

/** Batas kata teks tetap per layar Arah Saya (LANJUT_031 §3). */
export const BATAS_KATA_ARAH_SAYA = 40;

// TEKS DRAF — belum disetujui Khalifa (docs/draf-teks-navigasi-v2.md).
export const TEKS_ARAH_SAYA = {
  sapaanKosong: 'Halo',
  sapaanAwal: 'Halo,',

  arahkuJudul: 'Arahku',
  pilihArahmu: 'Pilih arahmu',
  belumTahu: 'Masih eksplorasi, itu wajar.',
  // Core Journey 01: dua pintu dibedakan. Tombol ini = jalur setelah lulus (Jalur Saya); kartu Jelajah = bidang dan profesi.
  aksiEksplorasi: 'Kenali jalur',
  ubahArah: 'Ubah',
  labelTujuan: 'Tujuan',
  tanpaTujuan: 'Belum ada tujuan.',
  aksiTulisTujuan: 'Tulis tujuan',
  // Core Journey 01: menandai jalur pada tujuan tidak memilih jalur; pilihan tetap di tangan siswa.
  aksiPilihJalurIni: 'Pilih jalur ini',
  aksiSemuaLangkah: 'Semua langkah',
  // Aturan LANJUT_026: label netral untuk jalur yang masih draf/nonaktif; tidak pernah memuat id draf.
  jalurBelumTersedia: 'Belum bisa dipilih',

  langkahJudul: 'Langkah berikutnya',
  aksiTambahLangkahTujuan: 'Tambah langkah',
  aksiKenaliTigaJalur: 'Kenali 3 jalur setelah lulus',
  kosongJudul: 'Belum ada langkah',
  kosongTeks: 'Mulai pelan saja.',
  kosongTombolJelajah: 'Jelajah',
  kosongTombolLangkah: 'Langkah Saya',
  selesaiJudul: 'Semua langkah selesai',
  selesaiTeks: 'Tambah lagi bila siap.',
  ditundaJudul: 'Langkahmu sedang ditunda',
  ditundaTeks: 'Aktifkan kapan pun siap.',
  pilihJalurSeleksi: 'Pilih jalur seleksimu dulu',

  pintuRekamJejakJudul: 'Rekam Jejak',
  pintuRekamJejakKeterangan: 'Catat karya dan prosesmu.',
  pintuJelajahJudul: 'Jelajah',
  pintuJelajahKeterangan: 'Lihat bidang dan profesi.',
  pintuJalurSayaJudul: 'Jalur Saya',
  pintuJalurSayaKeterangan: 'Atur tujuanmu.',
  pintuLangkahSayaJudul: 'Langkah Saya',
  pintuLangkahSayaKeterangan: 'Daftar langkahmu.',

  alatBelajarJudul: 'Alat belajar',

  memuatLabel: 'Memuat Arah Saya',
  galatJudul: 'Belum bisa memuat',
  galatPesan: 'Periksa sambunganmu, lalu coba lagi.',
  cobaLagi: 'Coba lagi',
  tutupArah: 'Tutup',
  kembali: 'Kembali',
  bukaAkunPrivasi: 'Akun & Privasi',
  bukaLangkahSaya: 'Langkah Saya',
} as const;

// TEKS DRAF (Core Journey 01), docs/draf-teks-navigasi-v2.md. Bentuk kalimatnya menyisipkan nama jalur / angka milik data.
export const teksJalurBelumDipilih = (nama: string) => `Jalur ${nama} belum kamu pilih.`;
export const teksTujuanLain = (n: number) => `${n} tujuan lain`;

export function hitungKata(teks: string): number {
  const bersih = teks.trim();
  return bersih ? bersih.split(/\s+/).length : 0;
}

/** Sapaan dengan nama panggilan yang ada di profil; tanpa nama bila keduanya kosong. */
export function teksSapaanV2(
  pengguna: { nama_tampilan?: string | null; nama_pengguna?: string | null } | null | undefined
): string {
  const nama = pengguna?.nama_tampilan?.trim() || pengguna?.nama_pengguna?.trim() || '';
  return nama ? `${TEKS_ARAH_SAYA.sapaanAwal} ${nama}` : TEKS_ARAH_SAYA.sapaanKosong;
}

export type ChipArah = {
  id: string;
  label: string;
  tersembunyi: boolean;
};

export type HasilArahku =
  | { keadaan: 'ada_jalur'; chip: ChipArah[]; adaIdDrafTerbuang: boolean }
  | { keadaan: 'belum_tahu'; chip: []; adaIdDrafTerbuang: false }
  | { keadaan: 'belum_memilih'; chip: []; adaIdDrafTerbuang: false }
  | { keadaan: 'tidak_diketahui'; chip: []; adaIdDrafTerbuang: false };

/**
 * Keadaan Arahku (LANJUT_031 §3.2). `pilihan` null = gagal dimuat → `tidak_diketahui`, bukan
 * "belum memilih". Selain itu tiga keadaan:
 * 1. `ada_jalur`: siswa punya minimal satu babak jalur berstatus aktif.
 *    Jalur yang `jalur_belum_tersedia` atau id-nya tidak ada di daftar disetujui
 *    ditampilkan dengan label netral — id mentah dan teks draf tidak pernah tampil.
 * 2. `belum_tahu`: belum punya jalur aktif, tetapi sudah menjawab di layar kecenderungan 030
 *    (tanda lokal `'dijawab'`).
 * 3. `belum_memilih`: belum memilih jalur dan belum menjawab (`tanda` null atau `'kosong'`).
 */
export function keadaanArahku(p: {
  pilihan: readonly PilihanJalur[] | null | undefined;
  daftarJalur: readonly JalurMinat[] | null | undefined;
  tanda: TandaArah | null | undefined;
}): HasilArahku {
  if (p.pilihan === null) return { keadaan: 'tidak_diketahui', chip: [], adaIdDrafTerbuang: false };
  const aktif = (p.pilihan ?? []).filter((x) => x.status === 'aktif');
  if (aktif.length > 0) {
    const idDisetujui = new Set(jalurDisetujuiSaja(p.daftarJalur).map((j) => j.id));
    let adaIdDrafTerbuang = false;
    const chip: ChipArah[] = aktif.map((b) => {
      const label = labelJalur(b, p.daftarJalur) ?? TEKS_ARAH_SAYA.jalurBelumTersedia;
      if (b.jalur_belum_tersedia || !b.jalur_minat_id) {
        return { id: b.id, label, tersembunyi: true };
      }
      if (!idDisetujui.has(b.jalur_minat_id)) {
        // Penjaga lapis kedua: bila id draf sempat muncul di data, jangan pernah ditampilkan.
        adaIdDrafTerbuang = true;
        return { id: b.id, label, tersembunyi: true };
      }
      return { id: b.id, label, tersembunyi: false };
    });
    return { keadaan: 'ada_jalur', chip, adaIdDrafTerbuang };
  }
  if (p.tanda === 'dijawab') {
    return { keadaan: 'belum_tahu', chip: [], adaIdDrafTerbuang: false };
  }
  return { keadaan: 'belum_memilih', chip: [], adaIdDrafTerbuang: false };
}

/**
 * Baris keterangan kartu tujuan: jalur dan tanggal target. Jalur yang sama sudah tampil sebagai chip
 * di bawah kartu, jadi tidak diulang (restore v1, 15 Des 2026). Tanpa chip, jalur tetap tampil.
 */
export function metaTujuan(t: { jalur: string | null; target: string | null }, labelChip: readonly string[]): string {
  const jalur = t.jalur && labelChip.includes(t.jalur) ? null : t.jalur;
  return [jalur, t.target].filter(Boolean).join(' · ');
}

export type TujuanFokus = {
  id: string;
  judul: string;
  /** "Target 5 Mei 2027", hanya bila siswa mengisi tanggal. */
  target: string | null;
  /** Langkah aktif yang terhubung ke tujuan ini; `total` 0 = jangan tampilkan progres. */
  selesai: number;
  total: number;
  /** Nama jalur yang ditandai pada tujuan (label netral bila jalurnya belum tersedia); null bila tanpa jalur. */
  jalur: string | null;
  /** Jalur pada tujuan yang belum dipilih siswa; hanya ditawarkan, tidak pernah dipilihkan otomatis. */
  jalurBelumDipilih: { id: string; label: string } | null;
  /** Jumlah tujuan aktif lain di luar tujuan fokus ini. */
  lainnya: number;
};

/**
 * Tujuan yang sedang difokuskan: tujuan aktif berprioritas dulu, lalu yang aktif pertama.
 * Semua isinya dari data siswa; progres dihitung dari langkah yang benar-benar terhubung.
 */
export function pilihTujuanFokus(
  tujuan: readonly (Tujuan & { jumlah_versi?: number })[] | null | undefined,
  butir: readonly ButirPribadi[] | null | undefined,
  jalur?: { daftar?: readonly JalurMinat[] | null; pilihan?: readonly PilihanJalur[] | null }
): TujuanFokus | null {
  const aktif = kelompokTujuanV2(tujuan).aktif;
  const t = aktif[0];
  if (!t) return null;
  const { selesai, total } = ringkasLangkahTujuanV2(t.id, butir);
  return {
    id: t.id,
    judul: t.judul,
    target: t.target_pada ? `${TEKS_JALUR_SAYA_V2.targetAwalan} ${formatTanggal(t.target_pada)}` : null,
    selesai,
    total,
    jalur: labelJalur(t, jalur?.daftar),
    jalurBelumDipilih: jalurTujuanBelumDipilih(t, jalur?.pilihan, jalur?.daftar),
    lainnya: aktif.length - 1,
  };
}

/**
 * Isi kartu "Langkah berikutnya". Bila tujuan yang belum punya langkah sama dengan tujuan fokus yang
 * sudah tampil di Arahku, judulnya tidak diulang: kartu cukup mengajak "Tambah langkah".
 */
export function isiKartuLangkah(
  langkah: Pick<LangkahBerikutnya, 'judul' | 'keterangan' | 'sumber' | 'params'>,
  tujuanFokus: Pick<TujuanFokus, 'id'> | null | undefined
): { judul: string; keterangan?: string } {
  if (langkah.sumber === 'tujuan_tanpa_langkah' && tujuanFokus && langkah.params?.tujuanId === tujuanFokus.id) {
    return { judul: TEKS_ARAH_SAYA.aksiTambahLangkahTujuan };
  }
  return { judul: langkah.judul, keterangan: langkah.keterangan };
}

export type SumberLangkah =
  | 'butir_pribadi'
  | 'tujuan_tanpa_langkah'
  | 'butir_daftar_periksa'
  | 'event_sekolah'
  | 'tahapan_linimasa'
  | 'saran_jalur'
  | 'eksplorasi_awal';

export type LangkahBerikutnya = {
  judul: string;
  keterangan?: string;
  href: '/langkah-saya' | '/jejak-waktu' | '/jalur-tujuan';
  /** Konteks untuk layar tujuan: butir yang disorot, atau jendela tambah yang dibuka. */
  params?: Record<string, string>;
  sumber: SumberLangkah;
};

/**
 * Memilih tepat satu "Langkah berikutnya" secara adil lintas jalur dan bebas bias PTN (Task 050):
 *   1. `butir_pribadi` aktif (`!selesai_pada && !ditunda_pada`), mendahulukan langkah milik tujuan `prioritas`;
 *   2. `tujuan_tanpa_langkah`: tujuan aktif yang belum punya langkah pribadi;
 *   3. `butir_daftar_periksa` (kelas 12): HANYA bila jalur `'melanjutkan'` aktif, `prodiImpian` terisi, atau konteks jalur belum ditentukan;
 *   4. `event_sekolah` (kelas 7–9): event sekolah terdekat (≤ 7 hari);
 *   5. `tahapan_linimasa` (kelas 12): jadwal resmi hanya jika `'melanjutkan'` relevan;
 *   6. `saran_jalur` / `eksplorasi_awal`: contoh langkah awal terkurasi sesuai jalur aktif atau pengenalan 3 jalur.
 */
export function pilihLangkahBerikutnya(p: {
  kelas: Kelas | null | undefined;
  butirPribadi?: readonly ButirPribadi[] | null;
  butirUmum?: readonly ButirDaftarPeriksa[] | null;
  kemajuan?: readonly Kemajuan[] | null;
  eventSekolah?: readonly EventSekolah[] | null;
  namaMapel?: Readonly<Record<string, string>>;
  tahapanLinimasa?: readonly TahapanLinimasa[] | null;
  hariIniMs?: number;
  jalurAktifIds?: readonly string[] | null;
  tujuanAktif?: readonly Pick<Tujuan, 'id' | 'judul' | 'jalur_minat_id' | 'prioritas' | 'status'>[] | null;
  prodiImpian?: string | null;
  jalurTujuanAktif?: boolean;
  /** false = daftar seleksi di Langkah Saya masih tersembunyi sampai jalur seleksi dipilih. */
  jalurSeleksiDipilih?: boolean;
}): LangkahBerikutnya | null {
  const pribadiAktif = (p.butirPribadi ?? []).filter((b) => !b.selesai_pada && !b.ditunda_pada);
  const tujuanList = (p.tujuanAktif ?? []).filter((t) => t.status === 'aktif');
  const tujuanTerurut = [
    ...tujuanList.filter((t) => Boolean(t.prioritas)),
    ...tujuanList.filter((t) => !t.prioritas),
  ];
  // Tujuan pertama di sini = tujuan fokus yang tampil di Arahku (urutannya sama dengan `pilihTujuanFokus`),
  // jadi "Langkah berikutnya" tidak menunjuk ke tujuan lain.
  const idFokus = tujuanTerurut[0]?.id;
  const tujuanPrioritasIds = new Set(tujuanList.filter((t) => Boolean(t.prioritas)).map((t) => t.id));

  const pribadiPrioritas =
    pribadiAktif.find((b) => idFokus !== undefined && b.tujuan_id === idFokus) ??
    pribadiAktif.find((b) => Boolean(b.tujuan_id) && tujuanPrioritasIds.has(b.tujuan_id!)) ??
    pribadiAktif[0];
  if (pribadiPrioritas) {
    return {
      judul: pribadiPrioritas.judul,
      href: '/langkah-saya',
      params: { sorot: pribadiPrioritas.id },
      sumber: 'butir_pribadi',
    };
  }

  const tujuanDenganLangkah = new Set((p.butirPribadi ?? []).filter((b) => !b.ditunda_pada && b.tujuan_id).map((b) => b.tujuan_id!));
  const tujuanKosong = tujuanTerurut.find((t) => !tujuanDenganLangkah.has(t.id));
  if (tujuanKosong) {
    return {
      judul: tujuanKosong.judul,
      keterangan: TEKS_ARAH_SAYA.aksiTambahLangkahTujuan,
      href: '/langkah-saya',
      params: { tujuanId: tujuanKosong.id, tambah: '1' },
      sumber: 'tujuan_tanpa_langkah',
    };
  }

  const jalurDiketahui = p.jalurAktifIds !== undefined && p.jalurAktifIds !== null;
  const jalurSet = new Set(p.jalurAktifIds ?? []);
  const bolehSaranPtn = !jalurDiketahui || jalurSet.has('melanjutkan') || Boolean(p.prodiImpian);

  if (untukKelas12(p.kelas) && bolehSaranPtn) {
    const selesai = new Set((p.kemajuan ?? []).filter((k) => Boolean(k.selesai_pada)).map((k) => k.butir_id));
    const umumBelum = (p.butirUmum ?? [])
      .slice()
      .sort((a, b) => a.urutan - b.urutan)
      .find((b) => !selesai.has(b.id));
    if (umumBelum) {
      return {
        judul: umumBelum.judul,
        ...(p.jalurSeleksiDipilih === false ? { keterangan: TEKS_ARAH_SAYA.pilihJalurSeleksi } : {}),
        href: '/langkah-saya',
        params: { sorot: umumBelum.id },
        sumber: 'butir_daftar_periksa',
      };
    }
  }

  const hariIni = p.hariIniMs ?? hariIniWib();

  if (untukPersiapanEvent(p.kelas)) {
    const terdekat = eventTerdekat(p.eventSekolah ?? [], hariIni);
    if (terdekat) {
      const jenis = labelJenis(terdekat.jenis);
      const mapel = terdekat.mapel_id ? p.namaMapel?.[terdekat.mapel_id] : undefined;
      const judul = mapel ? `${jenis} · ${mapel}` : jenis;
      const sisa = selisihHari(terdekat.tanggal, hariIni) ?? 0;
      return {
        judul,
        keterangan: teksHitungMundur(sisa),
        href: '/langkah-saya',
        params: { sorot: terdekat.id },
        sumber: 'event_sekolah',
      };
    }
  }

  if (untukKelas12(p.kelas) && bolehSaranPtn && (p.tahapanLinimasa?.length ?? 0) > 0) {
    const { terdekat, momen } = turunkanLinimasa([...p.tahapanLinimasa!], hariIni);
    if (terdekat && momen) {
      return {
        judul: terdekat.judul,
        keterangan: formatTanggal(tanggalMomen(terdekat, momen)),
        href: '/jejak-waktu',
        params: { buka: `linimasa:${terdekat.id}` },
        sumber: 'tahapan_linimasa',
      };
    }
  }

  if (jalurDiketahui && jalurSet.size > 0) {
    // Templat yang sudah pernah disimpan (aktif, selesai, atau ditunda) tidak disarankan lagi.
    const dipakai = new Set((p.butirPribadi ?? []).map((b) => b.kode_templat));
    const saran = daftarSaranLangkahUntukKonteks({ jalurAktifIds: [...jalurSet] }).find((x) => !dipakai.has(x.kodeTemplat));
    if (saran) {
      return {
        judul: saran.judul,
        keterangan: TEKS_ARAH_SAYA.aksiTambahLangkahTujuan,
        href: '/langkah-saya',
        params: { tambah: '1', saran: saran.kodeTemplat },
        sumber: 'saran_jalur',
      };
    }
  }

  if (jalurDiketahui && jalurSet.size === 0 && p.jalurTujuanAktif) {
    return {
      judul: TEKS_ARAH_SAYA.aksiKenaliTigaJalur,
      href: '/jalur-tujuan',
      sumber: 'eksplorasi_awal',
    };
  }

  return null;
}

export type PintuArahSaya = {
  id: 'rekam_jejak';
  judul: string;
  keterangan: string;
  href: '/portofolio';
};

/**
 * Kartu pintu di Arah Saya (Sprint 01B). Jelajah, Jalur Saya, dan Langkah Saya sudah ada di
 * bilah tab, jadi tidak diulang sebagai kartu: aksinya muncul di tempat yang relevan (lihat
 * `tampilkanJelajah`, tombol "Tulis tujuan", dan "Semua langkah").
 * Rekam Jejak bukan tab, jadi tetap menjadi kartu, hanya bila `EXPO_PUBLIC_PORTOFOLIO` menyala.
 */
export function daftarPintuArahSaya(saklar: SaklarNavigasiV2): PintuArahSaya[] {
  return saklar.portofolio
    ? [
        {
          id: 'rekam_jejak',
          judul: TEKS_ARAH_SAYA.pintuRekamJejakJudul,
          keterangan: TEKS_ARAH_SAYA.pintuRekamJejakKeterangan,
          href: '/portofolio',
        },
      ]
    : [];
}

/**
 * Kartu Jelajah hanya saat siswa memang perlu mengeksplorasi: belum memilih jalur, "Belum tahu",
 * atau sudah punya jalur tetapi belum punya tujuan. Saklar `discover` mati = tidak pernah tampil.
 */
export function tampilkanJelajah(p: { discover: boolean; arahku: HasilArahku['keadaan']; adaTujuan: boolean }): boolean {
  return p.discover && (p.arahku !== 'ada_jalur' || !p.adaTujuan);
}

type AksiKosong = { label: string; href: '/discover' | '/langkah-saya'; params?: Record<string, string> };

/** Tombol saat belum ada langkah sama sekali: Jelajah bila menyala, else langsung tambah di Langkah Saya. */
export function aksiKosongLangkah(discoverAktif: boolean): AksiKosong {
  return discoverAktif
    ? { label: TEKS_ARAH_SAYA.kosongTombolJelajah, href: '/discover' }
    : { label: TEKS_ARAH_SAYA.aksiTambahLangkahTujuan, href: '/langkah-saya', params: { tambah: '1' } };
}

export type SebabKosong = 'belum_ada' | 'selesai' | 'ditunda';

/** Kenapa tidak ada "Langkah berikutnya"? Dipanggil hanya saat tidak ada rekomendasi. */
export function sebabKosongLangkah(butirPribadi: readonly ButirPribadi[] | null | undefined): SebabKosong {
  const semua = butirPribadi ?? [];
  return semua.some((b) => b.ditunda_pada) ? 'ditunda' : semua.length > 0 ? 'selesai' : 'belum_ada';
}

export function isiKosongLangkah(sebab: SebabKosong, discoverAktif: boolean): AksiKosong & { judul: string; teks: string } {
  const t = TEKS_ARAH_SAYA;
  if (sebab === 'ditunda') {
    return { judul: t.ditundaJudul, teks: t.ditundaTeks, label: t.kosongTombolLangkah, href: '/langkah-saya', params: { ditunda: '1' } };
  }
  if (sebab === 'selesai') return { judul: t.selesaiJudul, teks: t.selesaiTeks, ...aksiKosongLangkah(false) };
  return { judul: t.kosongJudul, teks: t.kosongTeks, ...aksiKosongLangkah(discoverAktif) };
}

/**
 * Daftar teks tetap yang tampil di layar Arah Saya untuk pemeriksaan batas 40 kata (di luar
 * data milik siswa seperti nama, judul langkah, dan isi Alat belajar yang terlipat).
 */
export function teksTetapArahSaya(p: {
  saklar: SaklarNavigasiV2;
  arahku: 'ada_jalur' | 'ada_jalur_draf' | 'belum_tahu' | 'belum_memilih';
  langkahKosong: boolean;
  sebabKosong?: SebabKosong;
  /** Ada tujuan fokus (butuh saklar Jalur & Tujuan): tampil judul dan progres milik siswa. */
  tujuan?: boolean;
  /** Core Journey 01: tujuan bertanda jalur yang belum dipilih, dan/atau ada tujuan aktif lain. */
  jalurBelumDipilih?: boolean;
  tujuanLain?: boolean;
}): string[] {
  const hasil: string[] = [TEKS_ARAH_SAYA.sapaanKosong, TEKS_ARAH_SAYA.arahkuJudul];
  const berjalur = p.arahku === 'ada_jalur' || p.arahku === 'ada_jalur_draf';
  // Kartu tujuan fokus tampil di semua keadaan Arahku (bila ada), bukan hanya saat jalur terpilih.
  if (p.tujuan && p.saklar.jalurTujuan) {
    hasil.push(TEKS_ARAH_SAYA.labelTujuan, '0/0 langkah');
    if (p.tujuanLain) hasil.push(teksTujuanLain(2));
    // 'X' = nama jalur milik data server, di luar hitungan.
    if (p.jalurBelumDipilih) hasil.push(teksJalurBelumDipilih('X'), TEKS_ARAH_SAYA.aksiPilihJalurIni);
  } else if (berjalur && p.saklar.jalurTujuan) {
    hasil.push(TEKS_ARAH_SAYA.tanpaTujuan, TEKS_ARAH_SAYA.aksiTulisTujuan);
  }
  if (p.arahku === 'ada_jalur_draf') hasil.push(TEKS_ARAH_SAYA.jalurBelumTersedia);
  if (p.arahku === 'belum_memilih') hasil.push(TEKS_ARAH_SAYA.pilihArahmu);
  if (p.arahku === 'belum_tahu') {
    hasil.push(TEKS_ARAH_SAYA.belumTahu, TEKS_ARAH_SAYA.ubahArah);
    if (p.saklar.jalurTujuan) hasil.push(TEKS_ARAH_SAYA.aksiEksplorasi);
  }

  hasil.push(TEKS_ARAH_SAYA.langkahJudul);
  if (p.langkahKosong) {
    const kosong = isiKosongLangkah(p.sebabKosong ?? 'belum_ada', p.saklar.discover);
    hasil.push(kosong.judul, kosong.teks, kosong.label);
  } else {
    hasil.push(TEKS_ARAH_SAYA.aksiSemuaLangkah);
  }
  if (tampilkanJelajah({ discover: p.saklar.discover, arahku: berjalur ? 'ada_jalur' : 'belum_memilih', adaTujuan: !!p.tujuan })) {
    hasil.push(TEKS_ARAH_SAYA.pintuJelajahJudul, TEKS_ARAH_SAYA.pintuJelajahKeterangan);
  }
  for (const pintu of daftarPintuArahSaya(p.saklar)) {
    hasil.push(pintu.judul, pintu.keterangan);
  }
  if (p.saklar.alatBelajar) {
    hasil.push(TEKS_ARAH_SAYA.alatBelajarJudul);
  }
  return hasil;
}
