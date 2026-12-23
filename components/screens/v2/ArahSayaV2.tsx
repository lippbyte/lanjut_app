import React, { useCallback, useState } from 'react';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useArahSaya } from '../../../hooks/useArahSaya';
import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useLangkahBaruSelesai, usePetunjukMaskot } from '../../../hooks/usePetunjukMaskot';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import {
  TEKS_ARAH_SAYA,
  daftarPintuArahSaya,
  isiKartuLangkah,
  isiKosongLangkah,
  metaTujuan,
  tampilkanJelajah,
  teksJalurBelumDipilih,
  teksSapaanV2,
  teksTujuanLain,
  type TujuanFokus,
} from '../../../lib/arahSaya';
import { teksRingkasLangkah } from '../../../lib/jalurSayaV2';
import { alatBelajarAktif, discoverAktif, jalurTujuanAktif, kelolaDataAkunAktif, portofolioAktif } from '../../../lib/fiturApp';
import { pilihPesanMaskot, pilihPose } from '../../../lib/maskotArah';
import { ALAT_BELAJAR_V2 } from '../../../lib/navigasiV2';
import { useSesi } from '../../../providers/AuthProvider';
import { garis, ruang, tipografiPoppins, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { BarisDaftar, Ikon, KeadaanGalat, Lipat, PanahLipat, Sentuh, Teks, Tombol } from '../../v2';
import {
  BarisPintas,
  BilahProgres,
  BlokTujuan,
  ChipArah,
  DaftarPintas,
  Eyebrow,
  KartuBeranda,
  KepalaBeranda,
  KerangkaArahSaya,
  KosongBeranda,
  LabelKartuUtama,
  LembarBeranda,
  MaskotPendamping,
  Muncul,
  PanelMaskot,
  usePanelMaskot,
} from './ArahSayaUI';
import { tinggiAppBar } from './AppBarV2';
import { DialogV2 } from './DialogV2';
import { JejakProgres } from './JejakProgres';
import { GerbangArahV2 } from './KecenderunganV2';

const EXTRA = Constants.expoConfig?.extra;
const SAKLAR = {
  discover: discoverAktif(EXTRA),
  jalurTujuan: jalurTujuanAktif(EXTRA),
  portofolio: portofolioAktif(EXTRA),
  kelolaDataAkun: kelolaDataAkunAktif(EXTRA),
  alatBelajar: alatBelajarAktif(EXTRA),
};

const PINTU = daftarPintuArahSaya(SAKLAR);
/** Tinggi layar (pt) di bawah ini dianggap pendek: kepala dirapatkan supaya aksi utama tetap di atas bilah tab. */
const TINGGI_PENDEK = 760;
/** Sapaan lebih panjang dari ini (huruf) memakai ukuran H1 supaya nama panjang tidak menjadi empat baris. */
const SAPAAN_PANJANG = 18;

/**
 * Layar Arah Saya (Beranda v2, LANJUT_031, dua mode + Phosphor LANJUT_031b; Living Companion Fase 1).
 * Menjawab satu pertanyaan: "Aku sedang menuju ke mana, dan apa langkah berikutnya?"
 * - Komponen dan token hanya dari v2 (`components/v2`, `theme/v2`).
 * - Teks tetap maksimal 40 kata per layar, seluruhnya dari `lib/arahSaya.ts`. Petunjuk maskot (opsional, dapat
 *   ditutup atau dimatikan) dari `lib/maskotArah.ts`; maskot tidak mengobrol dan tidak menilai.
 * - Memakai ulang layar kecenderungan `GerbangArahV2` (030) tanpa menulis ulang.
 */
export function ArahSayaV2() {
  const { warna } = useTemaV2();
  const { adalahDesktop, pakaiSidebar, tinggi } = useResponsifV2();
  const router = useRouter();
  const { pengguna } = useSesi();
  const kurangiGerak = useKurangiGerak();
  const [bukaArah, setBukaArah] = useState(false);
  const [alatTerbuka, setAlatTerbuka] = useState(false);
  const kompak = !pakaiSidebar && tinggi < TINGGI_PENDEK;
  const { top } = useSafeAreaInsets();

  const tutupArah = useCallback(() => setBukaArah(false), []);
  const data = useArahSaya(tutupArah);
  const kosong = isiKosongLangkah(data.sebabKosong, SAKLAR.discover);
  const tampilJelajah = tampilkanJelajah({
    discover: SAKLAR.discover,
    arahku: data.arahku.keadaan,
    adaTujuan: !!data.tujuanFokus,
  });

  const petunjuk = usePetunjukMaskot(pengguna?.id ?? null);
  const panelMaskot = usePanelMaskot();
  const selesai = data.tujuanFokus?.selesai ?? 0;
  const baruSelesai = useLangkahBaruSelesai(data.tujuanFokus?.id ?? null, selesai);
  const konteksMaskot = {
    memuat: data.memuat,
    galat: data.galatJaringan,
    adaTujuan: !!data.tujuanFokus,
    sumberLangkah: data.langkah?.sumber ?? null,
    sebabKosong: data.sebabKosong,
    discover: SAKLAR.discover,
    selesai,
    baruSelesai,
  };
  const pesan = pilihPesanMaskot(konteksMaskot);
  const sapaan = teksSapaanV2(pengguna);

  const bukaChipArah = () => {
    if (SAKLAR.jalurTujuan) router.push('/jalur-tujuan' as any);
    else setBukaArah(true);
  };

  // Tujuan hanya tampil bila arah siswa diketahui (perilaku lama: arah tidak diketahui menyembunyikan kartu tujuan).
  const tujuanTampil = data.arahku.keadaan === 'tidak_diketahui' ? null : data.tujuanFokus;
  const labelChip = data.arahku.chip.map((c) => c.label);
  const jumlahPintas = (tampilJelajah ? 1 : 0) + PINTU.length;

  /**
   * Fokus layar (UX Refinement 02): satu alur terbuka. Tujuan dengan jejak progresnya duduk langsung di halaman, lalu
   * langkah berikutnya sebagai satu-satunya permukaan berwarna penuh (aksi utama). Tanpa langkah, tujuan (bila ada)
   * diikuti keadaan kosong.
   */
  const hintJalur = tujuanTampil?.jalurBelumDipilih ? (
    <BarisPilihJalur jalur={tujuanTampil.jalurBelumDipilih} pilihJalur={data.pilihJalur} />
  ) : null;
  const blokFokus = (
    <Muncul>
      <View style={s.seksi}>
        {data.langkah ? (
          <KartuLangkahUtama
            kartu={isiKartuLangkah(data.langkah, data.tujuanFokus)}
            tujuan={tujuanTampil ? { data: tujuanTampil, labelChip, rayakan: baruSelesai, onPress: () => router.push('/jalur-tujuan' as any) } : undefined}
            hintJalur={hintJalur}
            kompak={kompak}
            semuaLangkah={data.langkah.href === '/langkah-saya'}
            onPress={() => router.push({ pathname: data.langkah!.href, params: data.langkah!.params } as any)}
            onSemuaLangkah={() => router.push('/langkah-saya' as any)}
          />
        ) : (
          <>
            {tujuanTampil ? (
              <KartuTujuan tujuan={tujuanTampil} labelChip={labelChip} rayakan={baruSelesai} onPress={() => router.push('/jalur-tujuan' as any)} />
            ) : null}
            {hintJalur}
            <KosongBeranda
              judul={kosong.judul}
              teks={kosong.teks}
              label={kosong.label}
              onPress={() => router.push({ pathname: kosong.href, params: kosong.params } as any)}
            />
          </>
        )}
      </View>
    </Muncul>
  );

  /** Arahku: kalimat dan chip tanpa kotak; kartu hanya saat siswa memang perlu memilih arah. */
  const blokArahku =
    data.arahku.keadaan === 'tidak_diketahui' ? null : (
      <Muncul>
        {data.arahku.keadaan === 'ada_jalur' ? (
          <View style={s.seksiChip}>
            {kompak ? null : <Eyebrow>{TEKS_ARAH_SAYA.arahkuJudul}</Eyebrow>}
            <View style={s.daftarChip}>
              {data.arahku.chip.map((c) => (
                <ChipArah key={c.id} label={c.label} onPress={bukaChipArah} />
              ))}
            </View>
            {data.tujuanDimuat && !data.tujuanFokus ? <TanpaTujuan onTulis={() => router.push('/jalur-tujuan-tulis' as any)} /> : null}
          </View>
        ) : data.arahku.keadaan === 'belum_tahu' ? (
          <View style={s.seksiChip}>
            <Teks varian="badanKecil" warna="teksSekunder">
              {TEKS_ARAH_SAYA.belumTahu}
            </Teks>
            {/* Jalan kosong menuju bendera: jalannya terbuka, tujuannya belum dipilih. */}
            <JejakProgres selesai={0} total={0} />
            <View style={s.tautanSejajar}>
              <View style={s.daftarTautan}>
                {SAKLAR.jalurTujuan ? (
                  <Tombol varian="teks" label={TEKS_ARAH_SAYA.aksiEksplorasi} onPress={() => router.push('/jalur-tujuan' as any)} />
                ) : null}
                <Tombol varian="teks" label={TEKS_ARAH_SAYA.ubahArah} onPress={() => setBukaArah(true)} />
              </View>
            </View>
          </View>
        ) : (
          <KartuBeranda varian="lembut" label={TEKS_ARAH_SAYA.pilihArahmu} onPress={() => setBukaArah(true)}>
            <Teks varian="judulKecil">{TEKS_ARAH_SAYA.pilihArahmu}</Teks>
          </KartuBeranda>
        )}
      </Muncul>
    );

  /** Pintasan: satu daftar berkelompok (bukan ubin persegi yang mengulang tab bawah). */
  const blokPintas =
    tampilJelajah || PINTU.length > 0 ? (
      <Muncul>
        <DaftarPintas>
          {tampilJelajah ? (
            <BarisPintas
              ikon="jelajah"
              judul={TEKS_ARAH_SAYA.pintuJelajahJudul}
              keterangan={TEKS_ARAH_SAYA.pintuJelajahKeterangan}
              pemisah={jumlahPintas > 1}
              onPress={() => router.push('/discover' as any)}
            />
          ) : null}
          {PINTU.map((p, i) => (
            <BarisPintas
              key={p.id}
              ikon="rekamJejak"
              judul={p.judul}
              keterangan={p.keterangan}
              pemisah={i < PINTU.length - 1}
              onPress={() => router.push(p.href as any)}
            />
          ))}
        </DaftarPintas>
      </Muncul>
    ) : null;

  return (
    <>
      <GayaHurufV1>
        <View style={pakaiSidebar ? s.wadahDesktop : s.wadah}>
          <KepalaBeranda mobile={!pakaiSidebar} kompak={kompak} atas={tinggiAppBar(top)}>
            {/* Lebar sapaan dibatasi supaya tidak menimpa bangunan sekolah di kanan. */}
            <Teks varian="hero" gaya={[s.sapaan, sapaan.length > SAPAAN_PANJANG ? s.sapaanPanjang : null, kompak ? null : s.sapaanLega]}>
              {sapaan}
            </Teks>
            <MaskotPendamping
              pesan={pesan}
              pose={pilihPose(konteksMaskot)}
              lebar={pakaiSidebar}
              mati={petunjuk.mati}
              siap={petunjuk.siap}
              sudahDitutup={!!pesan && petunjuk.sudahDitutup(pesan.id)}
              onTutup={() => pesan && petunjuk.tutup(pesan.id)}
              kompak={kompak}
              panelTerbuka={panelMaskot.terbuka}
              onUbahPanel={panelMaskot.ubah}
            />
          </KepalaBeranda>

          <LembarBeranda mobile={!pakaiSidebar} kompak={kompak}>
            {panelMaskot.terbuka ? (
              <PanelMaskot
                mati={petunjuk.mati}
                mobile={!pakaiSidebar}
                kompak={kompak}
                onMati={petunjuk.aturMati}
                onTutup={panelMaskot.tutup}
              />
            ) : null}
            {data.memuat ? (
              <KerangkaArahSaya label={TEKS_ARAH_SAYA.memuatLabel} />
            ) : data.galatJaringan ? (
              <KeadaanGalat judul={TEKS_ARAH_SAYA.galatJudul} pesan={TEKS_ARAH_SAYA.galatPesan} onCobaLagi={data.muatUlang} />
            ) : (
              <>
                {adalahDesktop ? (
                  <View style={s.barisRingkasDesktop}>
                    <View style={s.kolomUtama}>{blokFokus}</View>
                    <View style={s.kolomSamping}>
                      {blokArahku}
                      {blokPintas}
                    </View>
                  </View>
                ) : (
                  <View style={[s.tumpukSeksi, kompak ? s.tumpukKompak : null]}>
                    {blokFokus}
                    {blokArahku}
                    {blokPintas}
                  </View>
                )}
                {SAKLAR.alatBelajar ? (
                <Muncul>
                  <View style={s.seksiAlat}>
                    <Sentuh
                      peran="button"
                      label={TEKS_ARAH_SAYA.alatBelajarJudul}
                      terbuka={alatTerbuka}
                      kontrole="daftar-alat-belajar-v2"
                      onPress={() => setAlatTerbuka((v) => !v)}
                      tekan="baris"
                      gaya={() => s.lipatTombol}
                    >
                      <Teks varian="label" gaya={s.fleks}>
                        {TEKS_ARAH_SAYA.alatBelajarJudul}
                      </Teks>
                      <PanahLipat terbuka={alatTerbuka} />
                    </Sentuh>
                    <Lipat terbuka={alatTerbuka} nativeID="daftar-alat-belajar-v2">
                      <View style={StyleSheet.flatten([s.daftarAlat, { borderTopColor: warna.garisHalus }])}>
                        {ALAT_BELAJAR_V2.map((a, idx) => (
                          <BarisDaftar key={a.id} judul={a.label} pemisah={idx < ALAT_BELAJAR_V2.length - 1} onPress={() => router.push(a.href as any)} />
                        ))}
                      </View>
                    </Lipat>
                  </View>
                </Muncul>
                ) : null}
              </>
            )}
          </LembarBeranda>
        </View>
      </GayaHurufV1>

      <DialogV2
        terbuka={bukaArah}
        label={TEKS_ARAH_SAYA.pilihArahmu}
        animationType={kurangiGerak ? 'none' : 'slide'}
        onTutup={tutupArah}
      >
        <View style={StyleSheet.flatten([s.modalWadah, { backgroundColor: warna.halaman }])}>
          <View style={StyleSheet.flatten([s.modalBar, { backgroundColor: warna.halaman }])}>
            <Tombol varian="teks" label={TEKS_ARAH_SAYA.tutupArah} onPress={tutupArah} />
          </View>
          <View style={s.fleks}>
            <GerbangArahV2 arah={data.arahModal} />
          </View>
        </View>
      </DialogV2>
    </>
  );
}

/**
 * Aksi utama halaman: langkah berikutnya, satu-satunya permukaan berwarna penuh di layar. Bila ada tujuan fokus, blok
 * tujuan (terbuka) mendahuluinya, lalu petunjuk jalur yang belum dipilih; "Semua langkah" menutup kelompok.
 */
function KartuLangkahUtama({
  kartu,
  tujuan,
  hintJalur,
  kompak,
  semuaLangkah,
  onPress,
  onSemuaLangkah,
}: {
  kartu: { judul: string; keterangan?: string };
  tujuan?: { data: TujuanFokus; labelChip: readonly string[]; rayakan: boolean; onPress: () => void };
  hintJalur: React.ReactNode;
  kompak: boolean;
  semuaLangkah: boolean;
  onPress: () => void;
  onSemuaLangkah: () => void;
}) {
  const label = `${TEKS_ARAH_SAYA.langkahJudul}: ${kartu.judul}`;
  return (
    <>
      {tujuan ? <KartuTujuan tujuan={tujuan.data} labelChip={tujuan.labelChip} rayakan={tujuan.rayakan} onPress={tujuan.onPress} /> : null}
      {hintJalur}
      <KartuBeranda varian="utama" kompak={kompak} label={label} petunjuk={kartu.keterangan} onPress={onPress}>
        <LabelKartuUtama ikon="jejak">{TEKS_ARAH_SAYA.langkahJudul}</LabelKartuUtama>
        <Teks varian="judulKecil" warna="teksPadaAksen">
          {kartu.judul}
        </Teks>
        {kartu.keterangan ? (
          <Teks varian="badanKecil" warna="teksPadaAksen">
            {kartu.keterangan}
          </Teks>
        ) : null}
      </KartuBeranda>
      {semuaLangkah ? (
        <View style={s.tautanKanan}>
          <Tombol varian="teks" label={TEKS_ARAH_SAYA.aksiSemuaLangkah} onPress={onSemuaLangkah} />
        </View>
      ) : null}
    </>
  );
}

/**
 * Tujuan yang sedang difokuskan, terbuka di halaman. Progres hanya tampil bila ada langkah aktif yang terhubung
 * (tanpa angka karangan): jejak simpul per langkah menuju bendera, diberi label teks "x/y langkah" (bukan hanya
 * gambar). `rayakan`: langkah baru selesai sejak layar ini terakhir dilihat, simpul terbaru muncul sekali.
 */
function KartuTujuan({
  tujuan,
  labelChip,
  rayakan,
  onPress,
}: {
  tujuan: TujuanFokus;
  labelChip: readonly string[];
  rayakan: boolean;
  onPress: () => void;
}) {
  const { warna } = useTemaV2();
  const ringkas = tujuan.total > 0 ? teksRingkasLangkah(tujuan.selesai, tujuan.total) : null;
  const meta = metaTujuan(tujuan, labelChip);
  const lain = tujuan.lainnya > 0 ? teksTujuanLain(tujuan.lainnya) : null;
  return (
    <BlokTujuan
      label={[`${TEKS_ARAH_SAYA.labelTujuan}: ${tujuan.judul}`, tujuan.jalur, tujuan.target, lain].filter(Boolean).join('. ')}
      onPress={onPress}
      bawah={
        ringkas ? (
          <View style={s.progresTujuan}>
            <View style={s.fleks}>
              <BilahProgres bentuk="jejak" rayakan={rayakan} selesai={tujuan.selesai} total={tujuan.total} label={ringkas} />
            </View>
            <Teks varian="keterangan" warna="teksSekunder" angkaTabular>
              {ringkas}
            </Teks>
          </View>
        ) : undefined
      }
    >
      <View style={s.barisEyebrow}>
        <Ikon nama="bendera" ukuran={ukuran.ikon} warna={warna.aksen} />
        <Eyebrow>{TEKS_ARAH_SAYA.labelTujuan}</Eyebrow>
        <View style={s.fleks} />
        {lain ? (
          <Teks varian="keterangan" warna="teksSekunder">
            {lain}
          </Teks>
        ) : null}
        <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
      </View>
      <Teks varian="h2">{tujuan.judul}</Teks>
      {meta ? (
        <Teks varian="badanKecil" warna="teksSekunder">
          {meta}
        </Teks>
      ) : null}
    </BlokTujuan>
  );
}

/**
 * Belum ada tujuan: jalan kosong menuju bendera (jejak tanpa simpul) mengisyaratkan bahwa jalannya menunggu
 * tujuan, lalu satu tautan untuk menulisnya.
 */
function TanpaTujuan({ onTulis }: { onTulis: () => void }) {
  return (
    <View style={s.tanpaTujuan}>
      <Teks varian="badanKecil" warna="teksSekunder">
        {TEKS_ARAH_SAYA.tanpaTujuan}
      </Teks>
      <JejakProgres selesai={0} total={0} />
      <View style={s.tautanSejajar}>
        <Tombol varian="teks" label={TEKS_ARAH_SAYA.aksiTulisTujuan} onPress={onTulis} />
      </View>
    </View>
  );
}

/**
 * Tujuan ditandai jalur yang belum dipilih siswa. Hanya menawarkan; jalur baru terpilih
 * saat siswa mengetuk tombolnya (Core Journey 01: pilihan eksplisit tidak diubah otomatis).
 */
function BarisPilihJalur({
  jalur,
  pilihJalur,
}: {
  jalur: { id: string; label: string };
  pilihJalur: (id: string) => Promise<void>;
}) {
  const { warna } = useTemaV2();
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState(false);
  return (
    <View style={s.barisTanpaTujuan}>
      <Ikon nama="jalur" ukuran={ukuran.ikon} warna={warna.aksen} />
      <Teks varian="badanKecil" warna="teksSekunder" gaya={s.fleks}>
        {teksJalurBelumDipilih(jalur.label)}
      </Teks>
      <View style={s.tautanSejajar}>
        <Tombol
          varian="teks"
          label={TEKS_ARAH_SAYA.aksiPilihJalurIni}
          petunjuk={jalur.label}
          memuat={sibuk}
          onPress={() => {
            setSibuk(true);
            setGalat(false);
            pilihJalur(jalur.id)
              .catch(() => setGalat(true))
              .finally(() => setSibuk(false));
          }}
        />
      </View>
      {galat ? <Teks varian="keterangan" warna="galat">{TEKS_ARAH_SAYA.galatPesan}</Teks> : null}
    </View>
  );
}

const s = StyleSheet.create({
  // Tombol teks punya bantalan sentuh 16 pt; ditarik ke kiri supaya hurufnya sejajar tepi isi.
  tautanSejajar: { marginLeft: -ruang.r2 },
  // batang dan "x/y langkah" sebaris, seperti baris progres pada acuan
  progresTujuan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingTop: ruang.r1,
  },
  barisTanpaTujuan: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r1,
  },
  barisEyebrow: { flexDirection: 'row', alignItems: 'center', gap: ruang.r1 },
  // "Semua langkah" menutup kelompok aksi utama di sisi kanan, sejajar dengan tombol bundar di atasnya.
  tautanKanan: { alignSelf: 'flex-end', marginRight: -ruang.r2 },
  tanpaTujuan: { gap: ruang.r1, paddingTop: ruang.r1 },
  wadah: {
    flexGrow: 1,
  },
  sapaan: { maxWidth: '62%' },
  sapaanLega: { marginBottom: ruang.r2 },
  sapaanPanjang: {
    maxWidth: '74%',
    fontSize: tipografiPoppins.h1.fontSize,
    lineHeight: tipografiPoppins.h1.lineHeight,
  },
  wadahDesktop: {
    paddingVertical: ruang.r4,
    gap: ruang.r3,
  },
  tumpukSeksi: {
    gap: ruang.r3,
  },
  tumpukKompak: { gap: ruang.r2 },
  progresKompak: { paddingTop: 0 },
  barisRingkasDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r3,
  },
  kolomUtama: {
    flex: 3,
    minWidth: 0,
  },
  kolomSamping: {
    flex: 2,
    minWidth: 0,
    gap: ruang.r2,
  },
  seksi: {
    gap: ruang.r2,
  },
  seksiChip: {
    gap: ruang.r2,
  },
  fleks: {
    flex: 1,
    minWidth: 0,
  },
  daftarChip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ruang.r1,
  },
  seksiAlat: { gap: ruang.r1 },
  daftarTautan: { flexDirection: 'row', flexWrap: 'wrap' },
  // Baris judul bagian terbuka: umpan tekan = isi meredup, tanpa permukaan.
  lipatTombol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
  },
  // Isi daftar yang dibuka: baris dipisah garis tipis, tanpa kartu.
  daftarAlat: {
    borderTopWidth: garis.tipis,
  },
  modalWadah: {
    flex: 1,
  },
  modalBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: ruang.tepi,
    paddingTop: ruang.r2,
  },
});
