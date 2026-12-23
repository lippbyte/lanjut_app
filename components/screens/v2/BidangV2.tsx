import React, { useRef, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import Constants from 'expo-constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardAvoidingView, Linking, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { ApiError } from '../../../api/client';
import type { Tujuan } from '../../../api/types';
import { useButirPribadi, useSimpanButirPribadi } from '../../../hooks/useButirPribadi';
import { useDataJalurSayaV2 } from '../../../hooks/useJalurSayaV2';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { pilihTujuanFokus } from '../../../lib/arahSaya';
import { jalurTujuanAktif } from '../../../lib/fiturApp';
import { jalurDisetujuiSaja, labelJalur } from '../../../lib/jalurSayaV2';
import {
  BATAS_JUDUL_LANGKAH,
  TEKS_BIDANG as T,
  ambilBidang,
  cariPilihan,
  judulLangkahTujuan,
  langkahUntukDisimpan,
  nomorSumber,
  sudahAdaLangkah,
  tujuanSerupa,
  type EntriBidang,
} from '../../../lib/jelajahBidang';
import { TEKS_JELAJAH_V2 } from '../../../lib/jelajahV2';
import type { Butir, JalurBidang, PilihanBidang } from '../../../lib/konten/kuliner';
import { formatTanggal } from '../../../lib/linimasa';
import { elevasi, garis, keluargaHuruf, radius, ruang, tipografiPoppins, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Isian, KeadaanGalat, KeadaanKosong, Lipat, PanahLipat, PesanStatus, PlaceholderMemuat, Sentuh, Teks, Tombol } from '../../v2';
import { GridResponsifV2 } from './GridResponsifV2';
import { FormTujuanV2, KeadaanNonSiapV2 } from './JalurSayaV2';
import { BarisSumberBidang, GambarBidang, PanelSeksiBidang, TabJalurBidang, ikonJalurBidang } from './JelajahUI';

const PERILAKU_PAPAN_KETIK = Platform.OS === 'ios' ? 'padding' : undefined;
const SETENGAH_UNIT = ruang.r1 / 2;
const JARAK_SEDANG = ruang.r1 + SETENGAH_UNIT;
const DIAMETER_BUTIR = ruang.r1 - garis.fokus;
const UKURAN_CENTANG = ukuran.ikon + garis.fokus * 2;

const keBidang = (bidang: string, jalur?: string) => ({
  pathname: '/discover-bidang' as any,
  params: jalur ? { bidang, jalur } : { bidang },
});

function useWadah() {
  return useResponsifV2().pakaiSidebar ? s.wadahDesktop : s.wadah;
}

/** `/discover-bidang?bidang=<id>[&jalur=<id>]`: gambaran bidang, atau rincian satu jalur. */
export function BidangV2() {
  const { bidang: idBidang, jalur: idJalur } = useLocalSearchParams<{ bidang?: string; jalur?: string }>();
  const entri = ambilBidang(idBidang);
  const jalur = entri?.bidang.jalur.find((j) => j.id === idJalur);
  if (!entri || (idJalur && !jalur)) return <BelumTersedia />;
  return (
    <GayaHurufV1>
      {jalur ? <RincianJalur entri={entri} jalur={jalur} /> : <GambaranBidang entri={entri} />}
    </GayaHurufV1>
  );
}

function BelumTersedia() {
  const router = useRouter();
  return (
    <View style={useWadah()}>
      <View style={s.batasKartuStatus}>
        <KeadaanKosong
          judul={T.belumTersediaJudul}
          teks={T.belumTersediaTeks}
          aksi={{ label: T.keJelajah, onPress: () => router.replace('/discover' as any) }}
        />
      </View>
    </View>
  );
}

function KepalaBidang({ entri, jalur }: { entri: EntriBidang; jalur?: JalurBidang }) {
  const { bidang } = entri;
  const { pakaiSidebar } = useResponsifV2();
  const { warna } = useTemaV2();
  const keterangan = (
    <Teks varian={pakaiSidebar ? 'badan' : 'badanKecil'} gaya={s.ukurBaca}>
      {jalur ? jalur.ringkas : pakaiSidebar ? bidang.gambaran : bidang.ringkas}
    </Teks>
  );
  return (
    <LinearGradient colors={[warna.kepalaBerandaBawah, warna.kepalaBerandaAtas]}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.kartuHero, pakaiSidebar && s.kartuHeroDesktop]}>
      <View style={s.barisKepalaHero}>
        <View style={s.kepalaTeksHero}>
          <Teks varian="h1">{jalur ? `${bidang.judul}: ${jalur.judul}` : bidang.judul}</Teks>
          {pakaiSidebar ? keterangan : null}
          <Teks varian="keterangan" warna="aksen">{T.catatanDraf}</Teks>
        </View>
        <GambarBidang id={bidang.id} jalur={jalur?.id} ukuranGambar={pakaiSidebar ? 132 : 76} />
      </View>
      {!pakaiSidebar ? keterangan : null}
    </LinearGradient>
  );
}

function GambaranBidang({ entri }: { entri: EntriBidang }) {
  const router = useRouter();
  const { mode, warna } = useTemaV2();
  const { lebar, pakaiSidebar } = useResponsifV2();
  const { fontScale } = useWindowDimensions();
  const sejajar = lebar >= 1024 && lebar / fontScale >= 900;
  const { bidang } = entri;

  return (
    <View style={useWadah()}>
      <KepalaBidang entri={entri} />
      <View style={s.bagian}>
        <View style={s.rapat}>
          <Teks varian="h2">{T.jalurJudul}</Teks>
          <Teks varian="badanKecil" warna="teksSekunder">{T.jalurPetunjuk}</Teks>
        </View>
        <View
          style={[
            s.daftarJalur,
            sejajar && s.sejajar,
            !sejajar && s.kelompokJalur,
            !sejajar && mode === 'terang' && elevasi.angkat,
            !sejajar && { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
          ]}
        >
          {bidang.jalur.map((j, indeks) => (
            <View key={j.id} style={sejajar ? s.jalurLebar : !sejajar && indeks > 0 ? [s.pemisahJalur, { borderTopColor: warna.garisHalus }] : undefined}>
              <Sentuh peran="button" label={j.judul} petunjuk={j.ringkas}
                onPress={() => router.push(keBidang(bidang.id, j.id))}
                tekan={sejajar ? 'kartu' : 'baris'}
                gaya={({ hover }) => [
                  s.kartuJalur,
                  sejajar ? s.jalurLebarIsi : s.jalurRingkas,
                  sejajar && mode === 'terang' && elevasi.angkat,
                  sejajar
                    ? { backgroundColor: hover ? warna.permukaanLembut : warna.permukaan, borderColor: hover ? warna.aksen : warna.garisHalus }
                    : s.barisJalurKelompok,
                ]}>
                <View style={sejajar ? s.gambarSejajar : undefined}>
                  <GambarBidang id={bidang.id} jalur={j.id} ukuranGambar={sejajar ? 88 : 48} />
                </View>
                <View style={[s.isiJalur, !sejajar && s.isi]}>
                  <Teks varian="judulKecil">{j.judul}</Teks>
                  <Teks varian="badanKecil" warna="teksSekunder">{j.ringkas}</Teks>
                </View>
                <View style={[s.panah, sejajar && s.panahLebar, { backgroundColor: warna.permukaanLembut }]}>
                  <Ikon nama="panah" ukuran={ukuran.ikonCentang} warna={warna.aksen} />
                </View>
              </Sentuh>
            </View>
          ))}
        </View>
      </View>

      <View style={s.bagian}>
        <Teks varian="h2">{T.tentangJudul}</Teks>
        {!pakaiSidebar ? <Teks varian="badan">{bidang.gambaran}</Teks> : null}
        <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
          <PanelSeksiBidang judul={T.kegiatanJudul} ikon="langkah">
            <DaftarButir entri={entri} butir={bidang.kegiatan} />
          </PanelSeksiBidang>
          <PanelSeksiBidang judul={T.keterampilanJudul} ikon="bintang" nada="info">
            <DaftarButir entri={entri} butir={bidang.keterampilan} />
          </PanelSeksiBidang>
        </GridResponsifV2>
        <DaftarSumber entri={entri} butir={[...bidang.kegiatan, ...bidang.keterampilan]} />
      </View>
    </View>
  );
}

function RincianJalur({ entri, jalur }: { entri: EntriBidang; jalur: JalurBidang }) {
  const router = useRouter();
  const { mode, warna } = useTemaV2();
  const { pakaiSidebar } = useResponsifV2();
  const bisaJadiTujuan = jalurTujuanAktif(Constants.expoConfig?.extra);
  const bayangan = mode === 'terang' ? elevasi.angkat : elevasi.datar;

  return (
    <View style={useWadah()}>
      <View style={s.bagian}>
        <KepalaBidang entri={entri} jalur={jalur} />
        <TabJalurBidang
          jalur={entri.bidang.jalur}
          aktifId={jalur.id}
          ringkas={!pakaiSidebar}
          onPilih={(id) => router.setParams({ jalur: id })}
        />
      </View>

      <View style={s.bagian}>
        <Teks varian="h2">{T.pilihanJudul}</Teks>
        <GridResponsifV2 maksKolom={2} jarak={ruang.r2} rataTinggi>
          {jalur.pilihan.map((p) => (
            <View
              key={p.id}
              style={StyleSheet.flatten([
                s.kartuPilihan, pakaiSidebar && s.kartuPilihanLebar,
                bayangan,
                { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
              ])}
            >
              <View style={s.isiKartuPilihan}>
                <Teks varian="judulKecil">{p.judul}</Teks>
                <UraianPilihan entri={entri} pilihan={p} />
              </View>
              {bisaJadiTujuan ? (
                <View style={StyleSheet.flatten([s.kakiKartuPilihan, { borderTopColor: warna.garisHalus }])}>
                  <Tombol
                    varian="utama"
                    label={T.jadikanTujuan}
                    petunjuk={p.judul}
                    penuh={!pakaiSidebar}
                    onPress={() => router.push({ pathname: '/discover-rencana' as any, params: { pilihan: p.id } })}
                  />
                </View>
              ) : null}
            </View>
          ))}
        </GridResponsifV2>
      </View>

      <View key={jalur.id} style={s.bagian}>
        <GridResponsifV2 maksKolom={3} jarak={ruang.r2}>
          <PanelSeksiBidang judul={T.kelebihanJudul} ikon="centang" nada="sukses">
            <DaftarButir entri={entri} butir={jalur.kelebihan} />
          </PanelSeksiBidang>
          <PanelSeksiBidang judul={T.tantanganJudul} ikon="waspada" nada="peringatan">
            <DaftarButir entri={entri} butir={jalur.tantangan} />
          </PanelSeksiBidang>
          <PanelSeksiBidang judul={T.persiapanJudul} ikon="langkah" nada="info">
            <DaftarButir entri={entri} butir={jalur.persiapan} />
          </PanelSeksiBidang>
        </GridResponsifV2>

        <DaftarSumber
          entri={entri}
          butir={[...jalur.pilihan.flatMap((p) => p.uraian), ...jalur.kelebihan, ...jalur.tantangan, ...jalur.persiapan]}
        />
      </View>
    </View>
  );
}

/** Biarkan pengantar (termasuk batasan rekomendasi) terlihat sebelum siswa membuka rincian. */
function UraianPilihan({ entri, pilihan }: { entri: EntriBidang; pilihan: PilihanBidang }) {
  const [terbuka, setTerbuka] = useState(false);
  const idRincian = `rincian-${pilihan.id}`;
  const { uraian } = pilihan;
  return (
    <View style={s.rapat}>
      <DaftarButir entri={entri} butir={uraian.slice(0, 1)} pengantar />
      {uraian.length > 1 ? (
        <Sentuh peran="button" label={TEKS_JELAJAH_V2.lihatDetail} petunjuk={pilihan.judul}
          terbuka={terbuka} kontrole={idRincian} onPress={() => setTerbuka((lama) => !lama)}
          tekan="tombol"
          gaya={() => s.rincian}>
          <Teks varian="badanKecil" warna="aksen" gaya={s.teksTebal}>{TEKS_JELAJAH_V2.lihatDetail}</Teks>
          <PanahLipat terbuka={terbuka} arah="bawah" warnaIkon="aksen" />
        </Sentuh>
      ) : null}
      <Lipat terbuka={terbuka} nativeID={idRincian}>
        <DaftarButir entri={entri} butir={uraian.slice(1)} />
      </Lipat>
    </View>
  );
}

/** Pernyataan faktual diikuti nomor sumbernya; saran LANJUT tanpa nomor. */
function DaftarButir({ entri, butir, pengantar }: { entri: EntriBidang; butir: readonly Butir[]; pengantar?: boolean }) {
  const { warna } = useTemaV2();
  return (
    <View style={s.daftarButir}>
      {butir.map((b) => {
        const nomor = nomorSumber(entri, b);
        return (
          <View key={b.id} style={s.butir}>
            {!pengantar ? <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              {...(Platform.OS === 'web' ? ({ 'aria-hidden': true } as any) : null)}
              style={StyleSheet.flatten([s.titikButir, { backgroundColor: warna.aksen }])}
            /> : null}
            <View style={s.isi}>
              <Teks varian={pengantar ? 'badanKecil' : 'badan'}>
                {b.teks}
                {nomor.length ? (
                  <Teks varian="keterangan" warna="teksSekunder" angkaTabular>
                    {`\u00A0[${nomor.join(', ')}]`}
                  </Teks>
                ) : null}
              </Teks>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function DaftarSumber({ entri, butir }: { entri: EntriBidang; butir: readonly Butir[] }) {
  const { warna } = useTemaV2();
  const [gagal, setGagal] = useState(false);
  const dipakai = entri.sumber
    .map((sumber, i) => ({ ...sumber, nomor: i + 1 }))
    .filter((sumber) => butir.some((b) => b.sumber.includes(sumber.id)));
  return (
    <PanelSeksiBidang judul={T.sumberJudul} ikon="tautan">
      <View style={s.rapat}>
        <Teks varian="keterangan" warna="teksSekunder" gaya={s.ukurBaca}>
          {T.legendaSumber}
        </Teks>
      </View>

      <View style={s.rapat}>
        {dipakai.map((sumber) => (
          <BarisSumberBidang
            key={sumber.id}
            nomor={sumber.nomor}
            judul={sumber.judul}
            penerbit={sumber.penerbit}
            labelAkses={`${T.sumberJudul} ${sumber.nomor}: ${sumber.judul}, ${sumber.penerbit}`}
            onPress={() => {
              setGagal(false);
              Linking.openURL(sumber.url).catch(() => setGagal(true));
            }}
          />
        ))}
      </View>

      <View style={StyleSheet.flatten([s.kakiSumber, { borderTopColor: warna.garisHalus }])}>
        <Ikon nama="info" ukuran={ukuran.ikonCentang} warna={warna.teksSekunder} />
        <Teks varian="keterangan" warna="teksSekunder">
          {`${T.diperiksaAwalan} ${formatTanggal(entri.review.diperiksaPada)}`}
        </Teks>
      </View>
      {gagal ? <PesanStatus jenis="galat">{T.gagalBukaSumber}</PesanStatus> : null}
    </PanelSeksiBidang>
  );
}

/**
 * `/discover-rencana?pilihan=<id>`: formulir tujuan terisi awal, belum tersimpan.
 * `/discover-rencana?pilihan=<id>&tujuan=<uuid>`: saran langkah untuk tujuan itu.
 */
export function RencanaBidangV2() {
  return <GayaHurufV1><IsiRencanaBidang /></GayaHurufV1>;
}

function IsiRencanaBidang() {
  const { pilihan: idPilihan, tujuan: idTujuan, baru } = useLocalSearchParams<{ pilihan?: string; tujuan?: string; baru?: string }>();
  const temuan = cariPilihan(idPilihan);
  const { jalur, tujuan, keadaan, muatUlang } = useDataJalurSayaV2();
  const wadah = useWadah();

  if (!temuan) return <BelumTersedia />;
  if (keadaan !== 'siap') return <KeadaanNonSiapV2 keadaan={keadaan} onCobaLagi={muatUlang} />;

  if (!idTujuan) {
    return (
      <KeyboardAvoidingView behavior={PERILAKU_PAPAN_KETIK} style={wadah}>
        <TujuanDariPilihan key={temuan.pilihan.id} {...temuan} daftarJalur={jalurDisetujuiSaja(jalur.data)} daftarTujuan={tujuan.data!.tujuan} />
      </KeyboardAvoidingView>
    );
  }

  const milik = tujuan.data!.tujuan.find((t) => t.id === idTujuan && t.status === 'aktif');
  return (
    <KeyboardAvoidingView behavior={PERILAKU_PAPAN_KETIK} style={wadah}>
      {milik ? (
        <LangkahDariPilihan key={milik.id} entri={temuan.entri} pilihan={temuan.pilihan} milik={milik} baruDisimpan={baru === '1'} />
      ) : tujuan.isFetching ? (
        // Tujuan yang baru disimpan belum ikut di data lama; tunggu muat ulang selesai.
        <KerangkaMemuatBidang label={T.langkahJudul} />
      ) : (
        <TujuanHilang />
      )}
    </KeyboardAvoidingView>
  );
}

function KerangkaMemuatBidang({ label }: { label: string }) {
  const { warna } = useTemaV2();
  return (
    <View style={StyleSheet.flatten([s.kartuKerangka, { backgroundColor: warna.permukaan, borderColor: warna.garisHalus }])}>
      <PlaceholderMemuat baris={3} label={label} />
    </View>
  );
}

function TujuanHilang() {
  const router = useRouter();
  return (
    <View style={s.batasKartuStatus}>
      <KeadaanKosong
        judul={T.tujuanHilangJudul}
        teks={T.tujuanHilangTeks}
        aksi={{ label: T.keJelajah, onPress: () => router.replace('/discover' as any) }}
      />
    </View>
  );
}

function TujuanDariPilihan({
  entri,
  jalur,
  pilihan,
  daftarJalur,
  daftarTujuan,
}: {
  entri: EntriBidang;
  jalur: JalurBidang;
  pilihan: PilihanBidang;
  daftarJalur: ReturnType<typeof jalurDisetujuiSaja>;
  daftarTujuan: readonly Tujuan[];
}) {
  const router = useRouter();
  const { warna } = useTemaV2();
  const [buatBaru, setBuatBaru] = useState(false);
  const serupa = tujuanSerupa(daftarTujuan, pilihan.judulTujuan);
  const namaJalur = daftarJalur.find((j) => j.id === jalur.id);
  const batal = () => (router.canGoBack() ? router.back() : router.replace(keBidang(entri.bidang.id, jalur.id)));
  const keLangkah = (idTujuan: string, baru?: boolean) =>
    router.replace({
      pathname: '/discover-rencana' as any,
      params: { pilihan: pilihan.id, tujuan: idTujuan, ...(baru ? { baru: '1' } : {}) },
    });

  if (serupa && !buatBaru) {
    return (
      <View style={s.bagianRencana}>
        <Teks varian="h1">{T.sudahAdaJudul}</Teks>
        <View style={StyleSheet.flatten([s.kartuKonteks, { backgroundColor: warna.permukaan, borderColor: warna.garisHalus }])}>
          <View style={s.barisKonteks}>
            <View style={StyleSheet.flatten([s.lencanaKonteks, { backgroundColor: warna.infoLatar }])}>
              <Ikon nama="info" ukuran={ukuran.ikon} warna={warna.info} />
            </View>
            <Teks varian="judulKecil" gaya={s.isi}>
              {serupa.judul}
            </Teks>
          </View>
        </View>
        <Tombol varian="utama" label={T.pilihLangkah} penuh onPress={() => keLangkah(serupa.id)} />
        <View style={StyleSheet.flatten([s.barisTautanKaki, { borderTopColor: warna.garisHalus }])}>
          <Tombol varian="teks" label={T.buatTujuanBaru} onPress={() => setBuatBaru(true)} />
          <Tombol varian="teks" label={`${T.kembaliAwalan} ${entri.bidang.judul}`} onPress={batal} />
        </View>
      </View>
    );
  }

  return (
    <View style={s.bagianRencana}>
      <Teks varian="h1">{T.jadikanTujuan}</Teks>

      <View style={StyleSheet.flatten([s.kartuKonteks, { backgroundColor: warna.permukaan, borderColor: warna.garisHalus }])}>
        <View style={s.barisKonteks}>
          <View style={StyleSheet.flatten([s.lencanaKonteks, { backgroundColor: warna.permukaanLembut }])}>
            <Ikon nama={ikonJalurBidang(jalur.id)} ukuran={ukuran.ikon} warna={warna.aksen} />
          </View>
          <View style={s.isi}>
            <Teks varian="badanTebal">{`${T.asalPilihanAwalan}: ${pilihan.judul}`}</Teks>
            {namaJalur ? (
              <Teks varian="badanKecil" warna="teksSekunder">
                {`${T.saranJalur} ${labelJalur(namaJalur)}. ${T.saranJalurAkhiran}`}
              </Teks>
            ) : null}
          </View>
        </View>
        <View style={StyleSheet.flatten([s.catatanKonteks, { borderTopColor: warna.garisHalus }])}>
          <Ikon nama="info" ukuran={ukuran.ikonCentang} warna={warna.teksSekunder} />
          <Teks varian="keterangan" warna="teksSekunder" gaya={s.isi}>
            {T.belumTersimpan}
          </Teks>
        </View>
      </View>

      <FormTujuanV2
        daftarJalur={daftarJalur}
        // Hanya jalur resmi yang tersedia; `namaJalur` kosong bila jalur bidang ini belum disetujui.
        jalurAwal={namaJalur?.id ?? null}
        judulAwal={pilihan.judulTujuan}
        onSelesai={(tersimpan) => keLangkah(tersimpan.id, true)}
        onBatal={batal}
      />
    </View>
  );
}

function LangkahDariPilihan({
  entri,
  pilihan,
  milik,
  baruDisimpan,
}: {
  entri: EntriBidang;
  pilihan: PilihanBidang;
  milik: Tujuan;
  baruDisimpan: boolean;
}) {
  const router = useRouter();
  const { warna } = useTemaV2();
  const butir = useButirPribadi();
  const { tujuan, jalur } = useDataJalurSayaV2();
  const simpan = useSimpanButirPribadi();
  const [saran, setSaran] = useState(() => pilihan.saranLangkah.map((teks) => ({ teks, dipilih: false, tersimpan: false })));
  const [galat, setGalat] = useState<string | null>(null);
  const [ditambah, setDitambah] = useState<number | null>(null);
  const [mengirim, setMengirim] = useState(false);
  const kunci = useRef(false);

  if (butir.isPending) return <KerangkaMemuatBidang label={T.langkahJudul} />;
  if (butir.isError) return <KeadaanGalat judul={T.gagalMuatLangkah} pesan={butir.error.message} onCobaLagi={() => void butir.refetch()} />;

  const judulAda = judulLangkahTujuan(butir.data, milik.id);
  const sudah = (i: number) => saran[i].tersimpan || sudahAdaLangkah(judulAda, pilihan.saranLangkah[i]);
  const ubah = (i: number, perubahan: Partial<(typeof saran)[number]>) => {
    setGalat(null);
    setDitambah(null);
    setSaran((lama) => lama.map((x, n) => (n === i ? { ...x, ...perubahan } : x)));
  };

  // Satu per satu karena server hanya menerima satu langkah per permintaan; kunci mencegah ketukan ganda.
  const kirim = async () => {
    if (kunci.current) return;
    const siap = saran.map((x, i) => ({ teks: x.teks, dipilih: x.dipilih && !sudah(i) }));
    const { badan, galat: salah } = langkahUntukDisimpan(siap, milik.id, judulAda);
    if (salah) {
      setGalat(salah === 'belum_pilih' ? T.belumPilih : T.teksKosong);
      return;
    }
    kunci.current = true;
    setMengirim(true);
    setGalat(null);
    const beres = new Set<string>();
    let baru = 0;
    for (const isi of badan) {
      try {
        await simpan.mutateAsync(isi);
        baru += 1;
        beres.add((isi as { judul: string }).judul);
      } catch (e) {
        if ((e as ApiError).kode === 'LANGKAH_SUDAH_ADA') beres.add((isi as { judul: string }).judul);
        else setGalat(T.gagalSimpan);
      }
    }
    setSaran((lama) => lama.map((x) => (x.dipilih && beres.has(x.teks.trim()) ? { ...x, dipilih: false, tersimpan: true } : x)));
    setDitambah(beres.size ? baru : null);
    setMengirim(false);
    kunci.current = false;
  };

  const fokus = pilihTujuanFokus(tujuan.data?.tujuan, butir.data, { daftar: jalur.data });
  const semuaSudah = saran.every((_, i) => sudah(i));

  return (
    <View style={s.bagianRencana}>
      {baruDisimpan && ditambah === null ? <PesanStatus jenis="sukses" berlatar>{T.tujuanTersimpan}</PesanStatus> : null}

      <Teks varian="h1">{T.langkahJudul}</Teks>

      <View style={StyleSheet.flatten([s.kartuKonteks, { backgroundColor: warna.permukaan, borderColor: warna.garisHalus }])}>
        <View style={s.barisKonteks}>
          <View style={StyleSheet.flatten([s.lencanaKonteks, { backgroundColor: warna.permukaanLembut }])}>
            <Ikon nama="langkah" ukuran={ukuran.ikon} warna={warna.aksen} />
          </View>
          <View style={s.isi}>
            <Teks varian="badanTebal">{`${T.untukTujuan}: ${milik.judul}`}</Teks>
            <Teks varian="badanKecil" warna="teksSekunder">
              {T.langkahPengantar}
            </Teks>
          </View>
        </View>
      </View>

      <View style={s.daftarSaran}>
        {saran.map((x, i) =>
          sudah(i) ? (
            <View
              key={i}
              style={StyleSheet.flatten([
                s.kartuSaran,
                { backgroundColor: warna.nonaktifLatar, borderColor: warna.garisHalus },
              ])}
            >
              <Sentuh
                peran="checkbox"
                label={x.teks}
                petunjuk={T.sudahDitambahkan}
                dicentang
                nonaktif
                onPress={() => {}}
                gaya={() => s.barisCentangSaran}
              >
                <View
                  style={StyleSheet.flatten([
                    s.kotakCentang,
                    { backgroundColor: warna.nonaktifLatar, borderColor: warna.nonaktifTeks },
                  ])}
                >
                  <Ikon nama="centang" ukuran={ukuran.ikonCentang} warna={warna.nonaktifTeks} />
                </View>
                <View style={s.isiSaran}>
                  <Teks varian="badan" warna="nonaktifTeks">
                    {x.teks}
                  </Teks>
                  <View style={StyleSheet.flatten([s.lencanaSudahAda, { backgroundColor: warna.suksesLatar }])}>
                    <Ikon nama="centang" ukuran={ukuran.ikonCentang} warna={warna.sukses} />
                    <Teks varian="keterangan" warna="sukses" gaya={s.teksTebal}>
                      {T.sudahDitambahkan}
                    </Teks>
                  </View>
                </View>
              </Sentuh>
            </View>
          ) : (
            <View
              key={i}
              style={StyleSheet.flatten([
                s.kartuSaran,
                {
                  backgroundColor: x.dipilih ? warna.permukaanLembut : warna.permukaan,
                  borderColor: x.dipilih ? warna.aksen : warna.garisHalus,
                  borderWidth: x.dipilih ? garis.fokus : garis.tipis,
                },
              ])}
            >
              <Sentuh
                peran="checkbox"
                label={`${T.pakaiAwalan} ${i + 1}`}
                petunjuk={x.dipilih ? undefined : x.teks}
                dicentang={x.dipilih}
                nonaktif={mengirim}
                onPress={() => ubah(i, { dipilih: !x.dipilih })}
                gaya={({ ditekan, hover }) => [
                  s.barisCentangSaran,
                  (ditekan || hover) && !mengirim && { backgroundColor: warna.permukaanLembut },
                ]}
              >
                <View
                  style={StyleSheet.flatten([
                    s.kotakCentang,
                    { borderColor: x.dipilih ? warna.aksen : warna.garisKontrol },
                    x.dipilih && { backgroundColor: warna.aksen },
                    !x.dipilih && { backgroundColor: warna.halaman },
                  ])}
                >
                  {x.dipilih ? <Ikon nama="centang" ukuran={ukuran.ikonCentang} warna={warna.teksPadaAksen} /> : null}
                </View>
                <View style={s.isiSaran}>
                  <Teks varian="keterangan" warna={x.dipilih ? 'aksen' : 'teksSekunder'} gaya={x.dipilih ? s.teksTebal : undefined}>
                    {`${T.pakaiAwalan} ${i + 1}`}
                  </Teks>
                  {x.dipilih ? null : <Teks varian="badan">{x.teks}</Teks>}
                </View>
              </Sentuh>
              {x.dipilih ? (
                <View style={StyleSheet.flatten([s.editorSaran, { borderTopColor: warna.garisHalus }])}>
                  <Isian
                    label={`${T.teksAwalan} ${i + 1}`}
                    nilai={x.teks}
                    onUbah={(teks) => ubah(i, { teks })}
                    maksPanjang={BATAS_JUDUL_LANGKAH}
                    nonaktif={mengirim}
                    barisGanda
                  />
                </View>
              ) : null}
            </View>
          )
        )}
      </View>

      {galat ? <PesanStatus jenis="galat">{galat}</PesanStatus> : null}
      {ditambah !== null ? (
        <PesanStatus jenis="sukses" berlatar>
          {ditambah > 0 ? `${ditambah} ${T.berhasilAkhiran}` : T.tanpaLangkahBaru}
        </PesanStatus>
      ) : null}

      <View style={s.aksiRencana}>
        {semuaSudah ? null : (
          <Tombol varian="utama" label={T.tambahTerpilih} penuh memuat={mengirim} onPress={() => void kirim()} />
        )}

        {fokus && fokus.id !== milik.id ? (
          <View style={StyleSheet.flatten([s.infoFokus, { backgroundColor: warna.infoLatar, borderColor: warna.garisHalus }])}>
            <Ikon nama="info" ukuran={ukuran.ikon} warna={warna.info} />
            <Teks varian="badanKecil" warna="teks" gaya={s.isi}>
              {`${T.fokusLain} ${fokus.judul}. ${T.fokusLainCara}`}
            </Teks>
          </View>
        ) : null}

        <Tombol
          varian={ditambah !== null || semuaSudah ? 'utama' : 'sekunder'}
          label={T.lihatArahSaya}
          penuh
          onPress={() => router.replace('/arah-saya' as any)}
        />
      </View>

      <View style={StyleSheet.flatten([s.barisTautanKaki, { borderTopColor: warna.garisHalus }])}>
        <Tombol varian="teks" label={T.bukaLangkahSaya} onPress={() => router.push('/langkah-saya' as any)} />
        <Tombol
          varian="teks"
          label={`${T.kembaliAwalan} ${entri.bidang.judul}`}
          onPress={() => router.replace(keBidang(entri.bidang.id))}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wadah: {
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r2,
    gap: ruang.r2,
  },
  wadahDesktop: {
    paddingVertical: ruang.r4,
    gap: ruang.r3,
  },
  bagian: {
    gap: ruang.r2,
  },
  bagianRencana: {
    gap: ruang.r3,
  },
  rapat: {
    gap: ruang.r1,
  },
  isi: {
    flex: 1,
    minWidth: 0,
  },
  teksTebal: {
    fontFamily: keluargaHuruf.badanTebal,
  },
  ukurBaca: {
    maxWidth: 680,
  },
  batasKartuStatus: {
    maxWidth: 560,
    width: '100%',
  },
  kartuKerangka: {
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    padding: ruang.r3,
  },
  kartuHero: { borderRadius: radius.besar, padding: ruang.r2, gap: ruang.r1 },
  kartuHeroDesktop: { padding: ruang.r3 },
  barisKepalaHero: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2 },
  kepalaTeksHero: { flex: 1, minWidth: 0, gap: ruang.r1 },
  rincian: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: ruang.r1, borderRadius: radius.kecil },
  panahAtas: { transform: [{ rotate: '180deg' }] },
  daftarButir: {
    gap: JARAK_SEDANG,
  },
  butir: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: JARAK_SEDANG,
  },
  titikButir: {
    width: DIAMETER_BUTIR,
    height: DIAMETER_BUTIR,
    borderRadius: radius.pil,
    marginTop: (tipografiPoppins.badan.lineHeight - DIAMETER_BUTIR) / 2,
    flexShrink: 0,
  },
  daftarJalur: { gap: JARAK_SEDANG },
  sejajar: { flexDirection: 'row', gap: ruang.r2 },
  kartuJalur: {
    borderRadius: radius.besar, borderWidth: garis.tipis,
    padding: ruang.r2, gap: JARAK_SEDANG,
  },
  jalurRingkas: { flexDirection: 'row', alignItems: 'center', paddingVertical: JARAK_SEDANG },
  // Seluler: tiga jalur setara dalam satu permukaan berkelompok (garis tipis), bukan tiga kotak bertumpuk.
  kelompokJalur: { gap: 0, borderRadius: radius.besar, borderWidth: garis.tipis, overflow: 'hidden' },
  // Sorotan tekan membulat dan menjorok sedikit dari tepi kelompok, isi tetap sejajar bantalan kartu lain.
  barisJalurKelompok: { borderWidth: 0, borderRadius: radius.sedang, marginHorizontal: ruang.r1, paddingHorizontal: ruang.r1, paddingVertical: ruang.r1 + SETENGAH_UNIT },
  pemisahJalur: { borderTopWidth: garis.tipis },
  jalurLebar: { flex: 1, minWidth: 0 },
  jalurLebarIsi: { flex: 1, minWidth: 0, padding: ruang.r3, gap: ruang.r2 },
  gambarSejajar: { height: ukuran.lingkaranIkon + ukuran.ikon, justifyContent: 'center' },
  isiJalur: { gap: SETENGAH_UNIT },
  panah: { width: ukuran.ikonBesar, height: ukuran.ikonBesar, borderRadius: radius.pil, alignItems: 'center', justifyContent: 'center' },
  panahLebar: { position: 'absolute', right: ruang.r2, top: ruang.r2 },
  kartuPilihan: {
    borderRadius: radius.besar, borderWidth: garis.tipis, padding: ruang.r2,
    gap: ruang.r2, justifyContent: 'space-between',
  },
  kartuPilihanLebar: { flex: 1, padding: ruang.r3 },
  isiKartuPilihan: {
    gap: ruang.r1,
  },
  kakiKartuPilihan: {
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r2,
  },
  kakiSumber: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r2,
  },
  kartuKonteks: {
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    padding: ruang.r2,
    gap: ruang.r2,
  },
  barisKonteks: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r2,
  },
  lencanaKonteks: {
    width: ukuran.ikon + ruang.r2,
    height: ukuran.ikon + ruang.r2,
    borderRadius: radius.kecil,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  catatanKonteks: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r1,
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r1,
  },
  daftarSaran: {
    gap: ruang.r2,
  },
  kartuSaran: {
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  barisCentangSaran: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r2,
    padding: ruang.r2,
    minHeight: ukuran.sentuhMin,
    borderRadius: radius.sedang,
  },
  kotakCentang: {
    width: UKURAN_CENTANG,
    height: UKURAN_CENTANG,
    borderRadius: radius.kecil,
    borderWidth: garis.fokus,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: garis.fokus,
    flexShrink: 0,
  },
  isiSaran: {
    flex: 1,
    minWidth: 0,
    gap: SETENGAH_UNIT,
  },
  lencanaSudahAda: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: ruang.r1,
    paddingVertical: garis.fokus,
    paddingHorizontal: ruang.r1,
    borderRadius: radius.pil,
    marginTop: SETENGAH_UNIT,
  },
  editorSaran: {
    borderTopWidth: garis.tipis,
    padding: ruang.r2,
  },
  aksiRencana: {
    gap: ruang.r2,
  },
  infoFokus: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r2,
    padding: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
  },
  barisTautanKaki: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ruang.r2,
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r2,
  },
});
