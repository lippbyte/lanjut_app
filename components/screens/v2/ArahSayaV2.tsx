import React, { useCallback, useState } from 'react';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useArahSaya } from '../../../hooks/useArahSaya';
import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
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
import { ALAT_BELAJAR_V2 } from '../../../lib/navigasiV2';
import { useSesi } from '../../../providers/AuthProvider';
import { garis, radius, ruang, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { BarisDaftar, Ikon, KeadaanGalat, Sentuh, Teks, Tombol } from '../../v2';
import {
  BilahProgres,
  ChipArah,
  Eyebrow,
  KartuBeranda,
  KepalaBeranda,
  KerangkaArahSaya,
  KosongBeranda,
  LembarBeranda,
  Muncul,
} from './ArahSayaUI';
import { DialogV2 } from './DialogV2';
import { GridResponsifV2 } from './GridResponsifV2';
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

/**
 * Layar Arah Saya (Beranda v2, LANJUT_031, dua mode + Phosphor LANJUT_031b).
 * Menjawab satu pertanyaan: "Aku sedang menuju ke mana, dan apa langkah berikutnya?"
 * - Komponen dan token hanya dari v2 (`components/v2`, `theme/v2`).
 * - Teks tetap maksimal 40 kata per layar, seluruhnya dari `lib/arahSaya.ts`.
 * - Memakai ulang layar kecenderungan `GerbangArahV2` (030) tanpa menulis ulang.
 */
export function ArahSayaV2() {
  const { warna } = useTemaV2();
  const { adalahDesktop, pakaiSidebar } = useResponsifV2();
  const router = useRouter();
  const { pengguna } = useSesi();
  const kurangiGerak = useKurangiGerak();
  const [bukaArah, setBukaArah] = useState(false);
  const [alatTerbuka, setAlatTerbuka] = useState(false);

  const tutupArah = useCallback(() => setBukaArah(false), []);
  const data = useArahSaya(tutupArah);
  const kosong = isiKosongLangkah(data.sebabKosong, SAKLAR.discover);
  const tampilJelajah = tampilkanJelajah({
    discover: SAKLAR.discover,
    arahku: data.arahku.keadaan,
    adaTujuan: !!data.tujuanFokus,
  });

  const bukaChipArah = () => {
    if (SAKLAR.jalurTujuan) router.push('/jalur-tujuan' as any);
    else setBukaArah(true);
  };

  return (
    <>
      <GayaHurufV1>
        <View style={pakaiSidebar ? s.wadahDesktop : s.wadah}>
          <KepalaBeranda mobile={!pakaiSidebar}>
            <Teks varian="h1">{teksSapaanV2(pengguna)}</Teks>
          </KepalaBeranda>

          <LembarBeranda mobile={!pakaiSidebar}>
            {data.memuat ? (
              <KerangkaArahSaya label={TEKS_ARAH_SAYA.memuatLabel} />
            ) : data.galatJaringan ? (
              <KeadaanGalat judul={TEKS_ARAH_SAYA.galatJudul} pesan={TEKS_ARAH_SAYA.galatPesan} onCobaLagi={data.muatUlang} />
            ) : (
              <>
                <View style={adalahDesktop ? s.barisRingkasDesktop : s.tumpukSeksi}>
                  {data.arahku.keadaan === 'tidak_diketahui' ? null : (
                    <Muncul urutan={0}>
                      <View style={adalahDesktop ? s.kolomSeksi : s.seksi}>
                        <Teks varian="h2">{TEKS_ARAH_SAYA.arahkuJudul}</Teks>
                        {data.tujuanFokus ? (
                          <>
                            <KartuTujuan
                              tujuan={data.tujuanFokus}
                              labelChip={data.arahku.chip.map((c) => c.label)}
                              onPress={() => router.push('/jalur-tujuan' as any)}
                            />
                            {data.tujuanFokus.jalurBelumDipilih ? (
                              <BarisPilihJalur jalur={data.tujuanFokus.jalurBelumDipilih} pilihJalur={data.pilihJalur} />
                            ) : null}
                          </>
                        ) : null}
                        {data.arahku.keadaan === 'ada_jalur' ? (
                          <View style={s.daftarChip}>
                            {data.arahku.chip.map((c) => (
                              <ChipArah key={c.id} label={c.label} onPress={bukaChipArah} />
                            ))}
                            {data.tujuanDimuat && !data.tujuanFokus ? (
                              <View style={s.barisTanpaTujuan}>
                                <Teks varian="badanKecil" warna="teksSekunder">
                                  {TEKS_ARAH_SAYA.tanpaTujuan}
                                </Teks>
                                <Tombol
                                  varian="teks"
                                  label={TEKS_ARAH_SAYA.aksiTulisTujuan}
                                  onPress={() => router.push('/jalur-tujuan-tulis' as any)}
                                />
                              </View>
                            ) : null}
                          </View>
                        ) : data.arahku.keadaan === 'belum_tahu' ? (
                          <View
                            style={StyleSheet.flatten([
                              s.barisBelumTahu,
                              { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
                            ])}
                          >
                            <Teks varian="badanKecil" warna="teksSekunder" gaya={s.barisPenuh}>
                              {TEKS_ARAH_SAYA.belumTahu}
                            </Teks>
                            {SAKLAR.jalurTujuan ? (
                              <Tombol varian="teks" label={TEKS_ARAH_SAYA.aksiEksplorasi} onPress={() => router.push('/jalur-tujuan' as any)} />
                            ) : null}
                            <Tombol varian="teks" label={TEKS_ARAH_SAYA.ubahArah} onPress={() => setBukaArah(true)} />
                          </View>
                        ) : (
                          <KartuBeranda varian="lembut" label={TEKS_ARAH_SAYA.pilihArahmu} onPress={() => setBukaArah(true)}>
                            <Teks varian="judulKecil">{TEKS_ARAH_SAYA.pilihArahmu}</Teks>
                          </KartuBeranda>
                        )}
                      </View>
                    </Muncul>
                  )}

                  <Muncul urutan={1}>
                    <View style={adalahDesktop ? s.kolomSeksi : s.seksi}>
                      <Teks varian="h2">{TEKS_ARAH_SAYA.langkahJudul}</Teks>
                      {data.langkah ? (
                        <KartuLangkahUtama
                          kartu={isiKartuLangkah(data.langkah, data.tujuanFokus)}
                          semuaLangkah={data.langkah.href === '/langkah-saya'}
                          onPress={() => router.push({ pathname: data.langkah!.href, params: data.langkah!.params } as any)}
                          onSemuaLangkah={() => router.push('/langkah-saya' as any)}
                        />
                      ) : (
                        <KosongBeranda
                          judul={kosong.judul}
                          teks={kosong.teks}
                          label={kosong.label}
                          onPress={() => router.push({ pathname: kosong.href, params: kosong.params } as any)}
                        />
                      )}
                    </View>
                  </Muncul>
                </View>

                {tampilJelajah || PINTU.length > 0 ? (
                  <Muncul urutan={2}>
                    <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
                      {tampilJelajah ? (
                        <KartuBeranda
                          ikon="jelajah"
                          label={TEKS_ARAH_SAYA.pintuJelajahJudul}
                          petunjuk={TEKS_ARAH_SAYA.pintuJelajahKeterangan}
                          onPress={() => router.push('/discover' as any)}
                        >
                          <Teks varian="judulKecil">{TEKS_ARAH_SAYA.pintuJelajahJudul}</Teks>
                          <Teks varian="badanKecil" warna="teksSekunder">
                            {TEKS_ARAH_SAYA.pintuJelajahKeterangan}
                          </Teks>
                        </KartuBeranda>
                      ) : null}
                      {PINTU.map((p) => (
                        <KartuBeranda key={p.id} ikon="rekamJejak" label={p.judul} petunjuk={p.keterangan} onPress={() => router.push(p.href as any)}>
                          <Teks varian="judulKecil">{p.judul}</Teks>
                          <Teks varian="badanKecil" warna="teksSekunder">
                            {p.keterangan}
                          </Teks>
                        </KartuBeranda>
                      ))}
                    </GridResponsifV2>
                  </Muncul>
                ) : null}

                {SAKLAR.alatBelajar ? (
                  <Muncul urutan={3}>
                    <View style={s.seksi}>
                      <Sentuh
                        peran="button"
                        label={TEKS_ARAH_SAYA.alatBelajarJudul}
                        terbuka={alatTerbuka}
                        kontrole="daftar-alat-belajar-v2"
                        onPress={() => setAlatTerbuka((v) => !v)}
                        gaya={({ ditekan, hover }) => [
                          s.lipatTombol,
                          {
                            backgroundColor: ditekan ? warna.brand : hover ? warna.permukaanLembut : warna.permukaan,
                            borderColor: warna.garisHalus,
                          },
                        ]}
                      >
                        <Teks varian="judulKecil" gaya={s.fleks}>
                          {TEKS_ARAH_SAYA.alatBelajarJudul}
                        </Teks>
                        <Ikon nama={alatTerbuka ? 'bawah' : 'panah'} ukuran={ukuran.ikon} warna={warna.teksSekunder} />
                      </Sentuh>
                      {alatTerbuka ? (
                        <View
                          nativeID="daftar-alat-belajar-v2"
                          style={StyleSheet.flatten([
                            s.daftarAlat,
                            { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
                          ])}
                        >
                          {ALAT_BELAJAR_V2.map((a, idx) => (
                            <BarisDaftar
                              key={a.id}
                              judul={a.label}
                              pemisah={idx < ALAT_BELAJAR_V2.length - 1}
                              onPress={() => router.push(a.href as any)}
                            />
                          ))}
                        </View>
                      ) : null}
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

/** Langkah berikutnya: satu-satunya kartu biru penuh di layar (aksi utama), dengan tombol bundar di kanan. */
function KartuLangkahUtama({
  kartu,
  semuaLangkah,
  onPress,
  onSemuaLangkah,
}: {
  kartu: { judul: string; keterangan?: string };
  semuaLangkah: boolean;
  onPress: () => void;
  onSemuaLangkah: () => void;
}) {
  return (
    <>
      <KartuBeranda varian="lembut" aksi="bulat" label={kartu.judul} petunjuk={kartu.keterangan} onPress={onPress}>
        <Teks varian="judulKecil">{kartu.judul}</Teks>
        {kartu.keterangan ? (
          <Teks varian="badanKecil" warna="teksSekunder">
            {kartu.keterangan}
          </Teks>
        ) : null}
      </KartuBeranda>
      {semuaLangkah ? (
        <View style={s.tautanSejajar}>
          <Tombol varian="teks" label={TEKS_ARAH_SAYA.aksiSemuaLangkah} onPress={onSemuaLangkah} />
        </View>
      ) : null}
    </>
  );
}

/**
 * Tujuan yang sedang difokuskan. Progres hanya tampil bila ada langkah aktif yang terhubung
 * (tanpa angka karangan); batang diberi label teks "x/y langkah", bukan hanya warna.
 */
function KartuTujuan({ tujuan, labelChip, onPress }: { tujuan: TujuanFokus; labelChip: readonly string[]; onPress: () => void }) {
  const ringkas = tujuan.total > 0 ? teksRingkasLangkah(tujuan.selesai, tujuan.total) : null;
  const meta = metaTujuan(tujuan, labelChip);
  const lain = tujuan.lainnya > 0 ? teksTujuanLain(tujuan.lainnya) : null;
  return (
    <KartuBeranda
      label={[`${TEKS_ARAH_SAYA.labelTujuan}: ${tujuan.judul}`, tujuan.jalur, tujuan.target, lain].filter(Boolean).join('. ')}
      onPress={onPress}
    >
      <Eyebrow>{TEKS_ARAH_SAYA.labelTujuan}</Eyebrow>
      <Teks varian="judulKecil">{tujuan.judul}</Teks>
      {meta ? (
        <Teks varian="badanKecil" warna="teksSekunder">
          {meta}
        </Teks>
      ) : null}
      {ringkas ? (
        <View style={s.progresTujuan}>
          <BilahProgres selesai={tujuan.selesai} total={tujuan.total} label={ringkas} />
          <Teks varian="keterangan" warna="teksSekunder" angkaTabular>
            {ringkas}
          </Teks>
        </View>
      ) : null}
      {lain ? (
        <Teks varian="keterangan" warna="teksSekunder">
          {lain}
        </Teks>
      ) : null}
    </KartuBeranda>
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
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState(false);
  return (
    <View style={s.barisTanpaTujuan}>
      <Teks varian="badanKecil" warna="teksSekunder">
        {teksJalurBelumDipilih(jalur.label)}
      </Teks>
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
      {galat ? <Teks varian="keterangan" warna="galat">{TEKS_ARAH_SAYA.galatPesan}</Teks> : null}
    </View>
  );
}

const s = StyleSheet.create({
  // Tombol teks punya bantalan sentuh 16 pt; ditarik ke kiri supaya hurufnya sejajar tepi isi.
  tautanSejajar: { marginLeft: -ruang.r2 },
  progresTujuan: {
    gap: ruang.r1,
    paddingTop: ruang.r1,
  },
  barisTanpaTujuan: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r1,
  },
  wadah: {
    flexGrow: 1,
  },
  wadahDesktop: {
    paddingVertical: ruang.r4,
    gap: ruang.r3,
  },
  tumpukSeksi: {
    gap: ruang.r3,
  },
  barisRingkasDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r3,
  },
  kolomSeksi: {
    flex: 1,
    minWidth: 0,
    gap: ruang.r2,
  },
  seksi: {
    gap: ruang.r2,
  },
  fleks: {
    flex: 1,
    minWidth: 0,
  },
  // teks satu baris penuh, tombol turun ke baris berikutnya
  barisPenuh: {
    width: '100%',
    paddingTop: ruang.r1,
  },
  daftarChip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ruang.r1,
  },
  barisBelumTahu: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r2,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
  },
  lipatTombol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
  },
  daftarAlat: {
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    paddingHorizontal: ruang.r2,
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
