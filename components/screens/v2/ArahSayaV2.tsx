import React, { useCallback, useState } from 'react';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { useArahSaya } from '../../../hooks/useArahSaya';
import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import {
  TEKS_ARAH_SAYA,
  daftarPintuArahSaya,
  isiKartuLangkah,
  isiKosongLangkah,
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
import { useTemaV2 } from '../../../theme/v2/konteks';
import { BarisDaftar, Ikon, Kartu, KeadaanGalat, PlaceholderMemuat, Sentuh, Teks, Tombol } from '../../v2';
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
    <View style={pakaiSidebar ? s.wadahDesktop : s.wadah}>
      <Teks varian="h1">{teksSapaanV2(pengguna)}</Teks>

      {data.memuat ? (
        <View style={s.seksi}>
          <PlaceholderMemuat baris={2} label={TEKS_ARAH_SAYA.memuatLabel} />
          <PlaceholderMemuat baris={3} label={TEKS_ARAH_SAYA.memuatLabel} />
        </View>
      ) : data.galatJaringan ? (
        <KeadaanGalat
          judul={TEKS_ARAH_SAYA.galatJudul}
          pesan={TEKS_ARAH_SAYA.galatPesan}
          onCobaLagi={data.muatUlang}
        />
      ) : (
        <>
          <View style={adalahDesktop ? s.barisRingkasDesktop : s.tumpukSeksi}>
            {data.arahku.keadaan === 'tidak_diketahui' ? null : (
            <View style={adalahDesktop ? s.kolomSeksi : s.seksi}>
              <Teks varian="h2">{TEKS_ARAH_SAYA.arahkuJudul}</Teks>
              {data.tujuanFokus ? (
                <>
                  <KartuTujuan tujuan={data.tujuanFokus} onPress={() => router.push('/jalur-tujuan' as any)} />
                  {data.tujuanFokus.jalurBelumDipilih ? (
                    <BarisPilihJalur jalur={data.tujuanFokus.jalurBelumDipilih} pilihJalur={data.pilihJalur} />
                  ) : null}
                </>
              ) : null}
              {data.arahku.keadaan === 'ada_jalur' ? (
                <View style={s.daftarChip}>
                  {data.arahku.chip.map((c) => (
                    <Sentuh
                      key={c.id}
                      peran="button"
                      label={c.label}
                      onPress={bukaChipArah}
                      gaya={({ ditekan, hover }) => [
                        s.chip,
                        {
                          backgroundColor: ditekan || hover ? warna.brand : warna.permukaanLembut,
                          borderColor: warna.aksen,
                        },
                      ]}
                    >
                      <Teks varian="badanKecil" warna="teks" gaya={s.chipTeks}>
                        {c.label}
                      </Teks>
                      <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.aksen} />
                    </Sentuh>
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
                    { backgroundColor: warna.permukaan, borderColor: warna.garisKontrol },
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
                <Kartu
                  varian="lembut"
                  judul={TEKS_ARAH_SAYA.pilihArahmu}
                  onPress={() => setBukaArah(true)}
                />
              )}
            </View>
            )}

            <View style={adalahDesktop ? s.kolomSeksi : s.seksi}>
              <Teks varian="h2">{TEKS_ARAH_SAYA.langkahJudul}</Teks>
              {data.langkah ? (
                <>
                  <Kartu
                    varian="brand"
                    sorot
                    {...isiKartuLangkah(data.langkah, data.tujuanFokus)}
                    onPress={() => router.push({ pathname: data.langkah!.href, params: data.langkah!.params } as any)}
                  />
                  {data.langkah.href === '/langkah-saya' ? (
                    <Tombol varian="teks" label={TEKS_ARAH_SAYA.aksiSemuaLangkah} onPress={() => router.push('/langkah-saya' as any)} />
                  ) : null}
                </>
              ) : (
                <View
                  style={StyleSheet.flatten([
                    s.kosongKartu,
                    { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
                  ])}
                >
                  <View
                    style={StyleSheet.flatten([s.lingkaranMaskot, { backgroundColor: warna.latarMaskot }])}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                  >
                    <Image
                      source={require('../../../assets/mascot-blue.png')}
                      style={s.maskot}
                      resizeMode="contain"
                      accessible={false}
                    />
                  </View>
                  <Teks varian="judulKecil" rata="center">
                    {kosong.judul}
                  </Teks>
                  <Teks varian="badanKecil" warna="teksSekunder" rata="center">
                    {kosong.teks}
                  </Teks>
                  <Tombol
                    varian="utama"
                    label={kosong.label}
                    onPress={() => router.push({ pathname: kosong.href, params: kosong.params } as any)}
                  />
                </View>
              )}
            </View>
          </View>

          {tampilJelajah || PINTU.length > 0 ? (
            <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
              {tampilJelajah ? (
                <Kartu
                  varian="biasa"
                  judul={TEKS_ARAH_SAYA.pintuJelajahJudul}
                  keterangan={TEKS_ARAH_SAYA.pintuJelajahKeterangan}
                  onPress={() => router.push('/discover' as any)}
                />
              ) : null}
              {PINTU.map((p) => (
                <Kartu
                  varian="biasa"
                  key={p.id}
                  judul={p.judul}
                  keterangan={p.keterangan}
                  onPress={() => router.push(p.href as any)}
                />
              ))}
            </GridResponsifV2>
          ) : null}

          {SAKLAR.alatBelajar ? (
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
                    borderColor: warna.garisKontrol,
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
          ) : null}
        </>
      )}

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
    </View>
  );
}

/**
 * Tujuan yang sedang difokuskan. Progres hanya tampil bila ada langkah aktif yang terhubung
 * (tanpa angka karangan); batang diberi label teks "x/y langkah", bukan hanya warna.
 */
function KartuTujuan({ tujuan, onPress }: { tujuan: TujuanFokus; onPress: () => void }) {
  const { warna } = useTemaV2();
  const ringkas = tujuan.total > 0 ? teksRingkasLangkah(tujuan.selesai, tujuan.total) : null;
  const meta = [tujuan.jalur, tujuan.target].filter(Boolean).join(' · ');
  const lain = tujuan.lainnya > 0 ? teksTujuanLain(tujuan.lainnya) : null;
  return (
    <Kartu
      varian="biasa"
      labelAksi={[`${TEKS_ARAH_SAYA.labelTujuan}: ${tujuan.judul}`, meta, lain].filter(Boolean).join('. ')}
      onPress={onPress}
    >
      <Teks varian="keterangan" warna="teksSekunder">
        {TEKS_ARAH_SAYA.labelTujuan}
      </Teks>
      <Teks varian="judulKecil">{tujuan.judul}</Teks>
      {meta ? (
        <Teks varian="badanKecil" warna="teksSekunder">
          {meta}
        </Teks>
      ) : null}
      {ringkas ? (
        <View style={s.progresTujuan}>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel={ringkas}
            accessibilityValue={{ min: 0, max: tujuan.total, now: tujuan.selesai }}
            style={StyleSheet.flatten([s.batangLatar, { backgroundColor: warna.kerangka }])}
          >
            <View
              style={StyleSheet.flatten([
                s.batangIsi,
                { width: `${Math.round((tujuan.selesai / tujuan.total) * 100)}%`, backgroundColor: warna.aksen },
              ])}
            />
          </View>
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
    </Kartu>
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
  progresTujuan: {
    gap: ruang.r1,
    paddingTop: ruang.r1,
  },
  batangLatar: {
    height: ruang.r1,
    borderRadius: radius.pil,
    overflow: 'hidden',
  },
  batangIsi: {
    height: ruang.r1,
    borderRadius: radius.pil,
  },
  barisTanpaTujuan: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r1,
  },
  wadah: {
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r3,
    gap: ruang.r3,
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
  chip: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.pil,
    borderWidth: garis.tipis,
  },
  chipTeks: {
    flexShrink: 1,
  },
  barisBelumTahu: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r2,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  kosongKartu: {
    alignItems: 'center',
    gap: ruang.r2,
    padding: ruang.r3,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  lingkaranMaskot: {
    width: ukuran.lingkaranIkon,
    height: ukuran.lingkaranIkon,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maskot: {
    width: ukuran.ikonBesar,
    height: ukuran.ikonBesar,
  },
  lipatTombol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingHorizontal: ruang.r2,
    paddingVertical: ruang.r1,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  daftarAlat: {
    borderRadius: radius.sedang,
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
