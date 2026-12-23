import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';

import { LABEL_JENIS_KARTU } from '../../../lib/jelajahV2';
import { TEKS_BIDANG } from '../../../lib/jelajahBidang';
import { OBJEK } from '../../v2/aset';
import type { IdJalurBidang } from '../../../lib/konten/kuliner';
import { elevasi, garis, keluargaHuruf, radius, ruang, tipografiPoppins, ukuran, type PeranWarna } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Lipat, PanahLipat, Sentuh, Teks, type NamaIkonV2 } from '../../v2';

const SETENGAH_UNIT = ruang.r1 / 2;
const JARAK_SEDANG = ruang.r1 + SETENGAH_UNIT;
const IKON_JALUR: Readonly<Record<IdJalurBidang, NamaIkonV2>> = {
  melanjutkan: 'pendidikan',
  bekerja: 'karier',
  wirausaha: 'usaha',
};

/** Memetakan tiga jalur resmi LANJUT ke ikon Phosphor baku v2 tanpa mengunggulkan satu jalur. */
export function ikonJalurBidang(id: IdJalurBidang): NamaIkonV2 {
  return IKON_JALUR[id];
}

export type RingkasJalurBidang = {
  id: IdJalurBidang;
  judul: string;
  ringkas: string;
};

const OBJEK_JALUR = {
  melanjutkan: OBJEK.buku,
  bekerja: OBJEK.folderDokumen,
  wirausaha: OBJEK.tokoDigital,
} as const;

export function GambarBidang({ id, jalur, ukuranGambar }: {
  id: string;
  jalur?: IdJalurBidang;
  ukuranGambar: number;
}) {
  const gambar = jalur ? OBJEK_JALUR[jalur] : id === 'kuliner' ? OBJEK.kuliner : null;
  const { warna } = useTemaV2();
  return gambar ? (
    <Image accessible={false} aria-hidden source={gambar.sumber} resizeMode="contain" fadeDuration={0}
      style={{ width: ukuranGambar, height: ukuranGambar * gambar.tinggi / gambar.lebar }} />
  ) : <Ikon nama="jelajah" ukuran={ukuran.ikon} warna={warna.aksen} />;
}

/** Satu target sentuh. Tiga jalur adalah pratinjau, pilihan ada di halaman bidang. */
export function KartuBidangJelajah({
  id, judul, ringkas, jalur, labelAksi, adalahDesktop, onPress,
}: {
  id: string;
  judul: string;
  ringkas: string;
  jalur: readonly RingkasJalurBidang[];
  labelAksi: string;
  adalahDesktop: boolean;
  onPress: () => void;
}) {
  const { mode, warna } = useTemaV2();
  const { width, height, fontScale } = useWindowDimensions();
  const lebar = adalahDesktop && width / fontScale >= 980;
  const desktopKecil = lebar && width < 1180;
  const sempit = width / fontScale < 360;
  const pendek = !lebar && height < 730;
  if (!lebar) {
    // Seluler (UX Refinement 01): sampul bidang. Satu kartu berlatar langit dengan judul, satu kalimat, gambar,
    // dan tiga jalur setara di satu baris; tombol lebar diganti tombol bundar di ujung baris itu.
    return (
      <Sentuh peran="button" label={judul} petunjuk={`${ringkas} ${TEKS_BIDANG.catatanDraf} ${labelAksi}`}
        onPress={onPress}
        tekan="kartu"
        lapisan="aksen"
        gaya={({ hover }) => [
          s.kartuBidang,
          s.sampul,
          mode === 'terang' && elevasi.angkat,
          { borderColor: hover ? warna.aksen : warna.garisHalus },
        ]}>
        <LinearGradient colors={[warna.kepalaBerandaBawah, warna.kepalaBerandaAtas]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[s.isiSampul, pendek && s.pendek]}>
          <View style={s.bidangAtas}>
            <View style={s.bidangTeks}>
              <Teks varian="h2" gaya={s.judulBidang}>{judul}</Teks>
              {!sempit ? <Teks varian="badanKecil">{ringkas}</Teks> : null}
              <Teks varian="keterangan" warna="aksen">{TEKS_BIDANG.catatanDraf}</Teks>
            </View>
            <GambarBidang id={id} ukuranGambar={width >= 600 ? 132 : width < 380 || sempit ? 80 : 96} />
          </View>
          {sempit ? <Teks varian="badanKecil">{ringkas}</Teks> : null}
          <View style={s.barisPratinjauSampul}>
            <View style={s.jalurSampul}>
              {jalur.map((j) => (
                <View key={j.id} style={s.kolomJalur}>
                  <View style={[s.lencanaIkonSedang, { backgroundColor: warna.permukaan }]}>
                    <Ikon nama={ikonJalurBidang(j.id)} ukuran={ukuran.ikon} warna={warna.aksen} />
                  </View>
                  <Teks varian="keterangan" rata="center" gaya={s.teksPratinjau}>{j.judul}</Teks>
                </View>
              ))}
            </View>
            <View style={[s.bulatAksi, { backgroundColor: warna.aksen }]}>
              <Ikon nama="panah" ukuran={ukuran.ikon} warna={warna.teksPadaAksen} bobot="bold" />
            </View>
          </View>
        </LinearGradient>
      </Sentuh>
    );
  }
  const aksi = (
    <View style={[s.aksi, { backgroundColor: warna.aksen }]}>
      <Teks varian="tombol" warna="teksPadaAksen" rata="center" gaya={s.susut}>{labelAksi}</Teks>
      <Ikon nama="panah" ukuran={ukuran.ikonCentang} warna={warna.teksPadaAksen} />
    </View>
  );
  return (
    <Sentuh peran="button" label={judul} petunjuk={`${ringkas} ${TEKS_BIDANG.catatanDraf} ${labelAksi}`}
      onPress={onPress}
      gaya={({ ditekan, hover }) => [
        s.kartuBidang,
        pendek && s.pendek,
        lebar && s.kartuBidangDesktop,
        desktopKecil && s.desktopKecil,
        mode === 'terang' && elevasi.angkat,
        { backgroundColor: warna.permukaan, borderColor: ditekan || hover ? warna.aksen : warna.garisHalus },
      ]}>
      <View style={[s.bidangUtama, pendek && s.pendek, lebar && s.fleks]}>
        <View style={s.bidangAtas}>
          <View style={s.bidangTeks}>
            <Teks varian="badanKecil" warna="aksen" gaya={s.teksTebal}>{LABEL_JENIS_KARTU.bidang}</Teks>
            <Teks varian="h2" gaya={s.judulBidang}>{judul}</Teks>
            {!sempit && !desktopKecil ? <Teks varian={width >= 600 ? 'badan' : 'badanKecil'}>{ringkas}</Teks> : null}
          </View>
          <GambarBidang id={id} ukuranGambar={desktopKecil ? 108 : width >= 600 ? 148 : width < 380 || sempit ? 88 : 108} />
        </View>
        {sempit || desktopKecil ? <Teks varian="badanKecil">{ringkas}</Teks> : null}
        <Teks varian="keterangan" warna="teksSekunder">{TEKS_BIDANG.catatanDraf}</Teks>
        {lebar ? <View style={s.rataKiri}>{aksi}</View> : null}
      </View>

      <View style={[s.pratinjau, lebar ? s.pratinjauLebar : s.pratinjauRingkas, pendek && s.pratinjauPendek, desktopKecil && s.pratinjauDesktopKecil, { borderColor: warna.garisHalus }]}>
        {jalur.map((j) => (
          <View key={j.id} style={lebar ? s.barisJalur : s.kolomJalur}>
            <View style={[s.lencanaIkonSedang, { backgroundColor: warna.permukaanLembut }]}>
              <Ikon nama={ikonJalurBidang(j.id)} ukuran={ukuran.ikon} warna={warna.aksen} />
            </View>
            <View style={lebar ? s.fleks : undefined}>
              <Teks varian={lebar ? 'badanTebal' : 'keterangan'} rata={lebar ? 'left' : 'center'}
                gaya={!lebar ? s.teksPratinjau : undefined}>{j.judul}</Teks>
              {lebar ? <Teks varian="badanKecil" warna="teksSekunder">{j.ringkas}</Teks> : null}
            </View>
          </View>
        ))}
      </View>
      {!lebar ? aksi : null}
    </Sentuh>
  );
}

/**
 * Pengalih tiga jalur sejajar di layar rincian jalur agar siswa dapat membandingkan
 * Melanjutkan, Bekerja, dan Wirausaha langsung dalam satu ketukan tanpa mengunggulkan satu jalur.
 */
export function TabJalurBidang({
  jalur,
  aktifId,
  ringkas,
  onPilih,
}: {
  jalur: readonly { id: IdJalurBidang; judul: string }[];
  aktifId: IdJalurBidang;
  ringkas: boolean;
  onPilih: (id: IdJalurBidang) => void;
}) {
  const { mode, warna } = useTemaV2();
  const { width, fontScale } = useWindowDimensions();
  const tumpuk = ringkas && width / fontScale < 355;
  const latarAktif = warna.aksen;
  const bayanganAktif = mode === 'terang' ? elevasi.angkat : elevasi.datar;

  return (
    <View
      accessibilityRole="tablist"
      style={StyleSheet.flatten([
        s.tabWadah, tumpuk && s.tumpuk,
        { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
      ])}
    >
      {jalur.map((j) => {
        const aktif = j.id === aktifId;
        return (
          <Sentuh
            key={j.id}
            peran="tab"
            label={j.judul}
            terpilih={aktif}
            tabIndexWeb={aktif ? 0 : -1}
            onPress={() => {
              if (!aktif) onPilih(j.id);
            }}
            gaya={({ ditekan, hover }) => [
              s.tabButir,
              tumpuk ? s.tabTumpuk : ringkas ? s.tabButirRingkas : s.tabButirLebar,
              ringkas && !tumpuk && j.id === 'melanjutkan' && s.tabPanjang,
              aktif && bayanganAktif,
              {
                backgroundColor: aktif ? latarAktif : ditekan || hover ? warna.permukaanLembut : warna.transparan,
                borderColor: aktif ? warna.aksen : warna.transparan,
                borderWidth: aktif ? garis.fokus : garis.tipis,
              },
            ]}
          >
            <Ikon
              nama={ikonJalurBidang(j.id)}
              ukuran={ukuran.ikon}
              warna={aktif ? warna.teksPadaAksen : warna.teksSekunder}
              bobot={aktif ? 'fill' : 'regular'}
            />
            <Teks
              varian={ringkas ? 'keterangan' : 'badanKecil'}
              warna={aktif ? 'teksPadaAksen' : 'teksSekunder'}
              rata="center"
              gaya={ringkas ? s.teksPratinjau : aktif ? s.teksTebal : undefined}
            >
              {j.judul}
            </Teks>
          </Sentuh>
        );
      })}
    </View>
  );
}

export type NadaPanelBidang = 'netral' | 'sukses' | 'peringatan' | 'info';

const WARNA_NADA: Readonly<Record<NadaPanelBidang, { latar: PeranWarna; ikon: PeranWarna }>> = {
  netral: { latar: 'permukaanLembut', ikon: 'aksen' },
  sukses: { latar: 'suksesLatar', ikon: 'sukses' },
  peringatan: { latar: 'peringatanLatar', ikon: 'peringatan' },
  info: { latar: 'infoLatar', ikon: 'info' },
};

/**
 * Panel permukaan tenang untuk mengelompokkan informasi (Kegiatan, Keterampilan,
 * Kelebihan, Tantangan, Persiapan) dengan ikon semantik yang konsisten di dua mode.
 */
export function PanelSeksiBidang({
  judul,
  ikon,
  nada = 'netral',
  children,
}: {
  judul: string;
  ikon: NamaIkonV2;
  nada?: NadaPanelBidang;
  children: React.ReactNode;
}) {
  const { warna } = useTemaV2();
  const rupa = WARNA_NADA[nada];
  const [terbuka, setTerbuka] = React.useState(false);
  const idIsi = `panel-bidang-${React.useId()}`;
  return (
    <View
      style={StyleSheet.flatten([
        s.panelSeksi,
        { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
      ])}
    >
      <Sentuh peran="button" label={judul} terbuka={terbuka} kontrole={idIsi} onPress={() => setTerbuka((lama) => !lama)}
        tekan="baris"
        gaya={() => s.panelKepala}>
        <View style={StyleSheet.flatten([s.lencanaIkonSedang, { backgroundColor: warna[rupa.latar] }])}>
          <Ikon nama={ikon} ukuran={ukuran.ikon} warna={warna[rupa.ikon]} />
        </View>
        <Teks varian="badanTebal" gaya={s.fleks}>{judul}</Teks>
        <PanahLipat terbuka={terbuka} arah="bawah" warnaIkon="aksen" />
      </Sentuh>
      <Lipat terbuka={terbuka} nativeID={idIsi}>
        <View style={s.panelIsi}>{children}</View>
      </Lipat>
    </View>
  );
}

/**
 * Baris tautan sumber rujukan dengan lencana nomor tabular-nums, judul bergaris bawah,
 * nama penerbit, serta ikon tautan luar yang jelas di mode terang maupun gelap.
 */
export function BarisSumberBidang({
  nomor,
  judul,
  penerbit,
  labelAkses,
  onPress,
}: {
  nomor: number;
  judul: string;
  penerbit: string;
  labelAkses: string;
  onPress: () => void;
}) {
  const { warna } = useTemaV2();
  return (
    <Sentuh
      peran="link"
      label={labelAkses}
      onPress={onPress}
      gaya={({ ditekan, hover }) => [
        s.barisSumber,
        {
          backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.halaman,
          borderColor: ditekan || hover ? warna.aksen : warna.garisHalus,
        },
      ]}
    >
      <View style={StyleSheet.flatten([s.lencanaNomor, { backgroundColor: warna.permukaanLembut }])}>
        <Teks varian="keterangan" warna="aksen" angkaTabular gaya={s.teksTebal}>
          {String(nomor)}
        </Teks>
      </View>
      <View style={s.fleks}>
        <Teks varian="badanKecil" warna="aksen" garisBawah>
          {judul}
        </Teks>
        <Teks varian="keterangan" warna="teksSekunder">
          {penerbit}
        </Teks>
      </View>
      <Ikon nama="tautan" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
    </Sentuh>
  );
}

const s = StyleSheet.create({
  fleks: {
    flex: 1,
    minWidth: 0,
  },
  teksTebal: {
    fontFamily: keluargaHuruf.badanTebal,
  },
  kartuBidang: {
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    padding: ruang.r2,
    gap: ruang.r2,
  },
  pendek: { gap: ruang.r1 },
  // Sampul bidang seluler: isi berlatar gradasi dipotong mengikuti sudut kartu.
  sampul: { padding: 0, gap: 0, overflow: 'hidden' },
  isiSampul: { padding: ruang.r2, gap: ruang.r2 },
  barisPratinjauSampul: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2 },
  jalurSampul: { flex: 1, minWidth: 0, flexDirection: 'row', justifyContent: 'space-between', gap: ruang.r1 },
  bulatAksi: { width: ukuran.sentuhMin, height: ukuran.sentuhMin, borderRadius: radius.pil, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  kartuBidangDesktop: { flexDirection: 'row', gap: ruang.r4, padding: ruang.r4 },
  desktopKecil: { padding: ruang.r3, gap: ruang.r3 },
  pratinjauDesktopKecil: { paddingLeft: ruang.r3 },
  bidangUtama: { gap: ruang.r2, justifyContent: 'center' },
  bidangAtas: { flexDirection: 'row', gap: ruang.r1, alignItems: 'center' },
  bidangTeks: { flex: 1, minWidth: 0, gap: SETENGAH_UNIT },
  judulBidang: tipografiPoppins.h1,
  aksi: {
    minHeight: ukuran.sentuhMin, flexDirection: 'row', gap: ruang.r1, alignItems: 'center',
    justifyContent: 'center', borderRadius: radius.pil, paddingHorizontal: ruang.r3, paddingVertical: ruang.r1,
  },
  susut: { flexShrink: 1 },
  rataKiri: { alignSelf: 'flex-start' },
  pratinjau: { justifyContent: 'center' },
  pratinjauLebar: { flex: 1, borderLeftWidth: garis.tipis, paddingLeft: ruang.r4, gap: ruang.r2 },
  pratinjauRingkas: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: garis.tipis, paddingTop: ruang.r2, gap: ruang.r1 },
  pratinjauPendek: { paddingTop: ruang.r1 },
  barisJalur: { flexDirection: 'row', gap: ruang.r2, alignItems: 'center' },
  kolomJalur: { alignItems: 'center', flexGrow: 1, gap: SETENGAH_UNIT },
  teksPratinjau: { fontFamily: keluargaHuruf.poppinsSedang, fontSize: (ukuran.teksKecil + tipografiPoppins.keterangan.fontSize) / 2, lineHeight: tipografiPoppins.keterangan.lineHeight },
  lencanaIkonSedang: {
    width: ukuran.ikon + ruang.r2, height: ukuran.ikon + ruang.r2, borderRadius: radius.sedang,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  tabWadah: {
    flexDirection: 'row',
    alignItems: 'stretch',
    padding: SETENGAH_UNIT,
    gap: SETENGAH_UNIT,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  tabButir: {
    flex: 1,
    minWidth: 0,
    minHeight: ukuran.sentuhMin,
    borderRadius: radius.sedang - SETENGAH_UNIT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r1,
  },
  tabPanjang: { flex: 1.2 },
  tumpuk: { flexDirection: 'column' },
  tabTumpuk: { flex: 0, flexDirection: 'row', gap: ruang.r1 },
  tabButirRingkas: {
    paddingHorizontal: 0,
    flexDirection: 'column',
    gap: SETENGAH_UNIT,
  },
  tabButirLebar: {
    flexDirection: 'row',
    gap: ruang.r1,
    paddingHorizontal: ruang.r2,
  },
  panelSeksi: { borderRadius: radius.sedang, borderWidth: garis.tipis },
  panelKepala: {
    flexDirection: 'row', alignItems: 'center', gap: JARAK_SEDANG, borderRadius: radius.sedang,
    paddingHorizontal: ruang.r2, paddingVertical: JARAK_SEDANG,
  },
  terbuka: { transform: [{ rotate: '180deg' }] },
  panelIsi: { paddingHorizontal: ruang.r2, paddingBottom: ruang.r2, gap: ruang.r2 },
  barisSumber: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: JARAK_SEDANG,
    paddingHorizontal: ruang.r2,
    borderRadius: radius.sedang - SETENGAH_UNIT,
    borderWidth: garis.tipis,
    minHeight: ukuran.sentuhMin,
  },
  lencanaNomor: {
    width: ukuran.ikon + ruang.r1,
    height: ukuran.ikon + ruang.r1,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
