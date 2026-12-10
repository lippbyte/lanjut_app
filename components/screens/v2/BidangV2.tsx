import React, { useRef, useState } from 'react';
import Constants from 'expo-constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardAvoidingView, Linking, Platform, StyleSheet, View } from 'react-native';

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
import type { Butir, JalurBidang, PilihanBidang } from '../../../lib/konten/kuliner';
import { formatTanggal } from '../../../lib/linimasa';
import { radius, ruang, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Centang, Ikon, Isian, Kartu, KeadaanGalat, KeadaanKosong, PesanStatus, PlaceholderMemuat, Sentuh, Teks, Tombol } from '../../v2';
import { GridResponsifV2 } from './GridResponsifV2';
import { FormTujuanV2, KeadaanNonSiapV2 } from './JalurSayaV2';

const PERILAKU_PAPAN_KETIK = Platform.OS === 'ios' ? 'padding' : undefined;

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
  return jalur ? <RincianJalur entri={entri} jalur={jalur} /> : <GambaranBidang entri={entri} />;
}

function BelumTersedia() {
  const router = useRouter();
  return (
    <View style={useWadah()}>
      <KeadaanKosong
        judul={T.belumTersediaJudul}
        teks={T.belumTersediaTeks}
        aksi={{ label: T.keJelajah, onPress: () => router.replace('/discover' as any) }}
      />
    </View>
  );
}

function GambaranBidang({ entri }: { entri: EntriBidang }) {
  const router = useRouter();
  const { bidang } = entri;
  return (
    <View style={useWadah()}>
      <View style={s.rapat}>
        <Teks varian="h1">{bidang.judul}</Teks>
        <Teks varian="keterangan" warna="teksSekunder">
          {T.catatanDraf}
        </Teks>
      </View>
      <Bagian judul={T.tentangJudul}>
        <Teks varian="badan">{bidang.gambaran}</Teks>
      </Bagian>
      <GridResponsifV2 maksKolom={2} jarak={ruang.r3}>
        <Bagian judul={T.kegiatanJudul}>
          <DaftarButir entri={entri} butir={bidang.kegiatan} />
        </Bagian>
        <Bagian judul={T.keterampilanJudul}>
          <DaftarButir entri={entri} butir={bidang.keterampilan} />
        </Bagian>
      </GridResponsifV2>
      <Bagian judul={T.jalurJudul}>
        <Teks varian="badanKecil" warna="teksSekunder">
          {T.jalurPetunjuk}
        </Teks>
        <GridResponsifV2 maksKolom={3} jarak={ruang.r2}>
          {bidang.jalur.map((j) => (
            <Kartu key={j.id} judul={j.judul} keterangan={j.ringkas} onPress={() => router.push(keBidang(bidang.id, j.id))} />
          ))}
        </GridResponsifV2>
      </Bagian>
      <DaftarSumber entri={entri} butir={[...bidang.kegiatan, ...bidang.keterampilan]} />
    </View>
  );
}

function RincianJalur({ entri, jalur }: { entri: EntriBidang; jalur: JalurBidang }) {
  const router = useRouter();
  const bisaJadiTujuan = jalurTujuanAktif(Constants.expoConfig?.extra);
  return (
    <View style={useWadah()}>
      <View style={s.rapat}>
        <Teks varian="h1">{`${entri.bidang.judul}: ${jalur.judul}`}</Teks>
        <Teks varian="badan" warna="teksSekunder">
          {jalur.ringkas}
        </Teks>
      </View>

      <Bagian judul={T.pilihanJudul}>
        <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
          {jalur.pilihan.map((p) => (
            <Kartu key={p.id} judul={p.judul}>
              <DaftarButir entri={entri} butir={p.uraian} />
              {bisaJadiTujuan ? (
                <Tombol
                  varian="utama"
                  label={T.jadikanTujuan}
                  petunjuk={p.judul}
                  onPress={() => router.push({ pathname: '/discover-rencana' as any, params: { pilihan: p.id } })}
                />
              ) : null}
            </Kartu>
          ))}
        </GridResponsifV2>
      </Bagian>

      <GridResponsifV2 maksKolom={3} jarak={ruang.r3}>
        <Bagian judul={T.kelebihanJudul}>
          <DaftarButir entri={entri} butir={jalur.kelebihan} />
        </Bagian>
        <Bagian judul={T.tantanganJudul}>
          <DaftarButir entri={entri} butir={jalur.tantangan} />
        </Bagian>
        <Bagian judul={T.persiapanJudul}>
          <DaftarButir entri={entri} butir={jalur.persiapan} />
        </Bagian>
      </GridResponsifV2>

      <DaftarSumber
        entri={entri}
        butir={[...jalur.pilihan.flatMap((p) => p.uraian), ...jalur.kelebihan, ...jalur.tantangan, ...jalur.persiapan]}
      />
    </View>
  );
}

function Bagian({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <View style={s.bagian}>
      <Teks varian="h2">{judul}</Teks>
      {children}
    </View>
  );
}

/** Pernyataan faktual diikuti nomor sumbernya; saran LANJUT tanpa nomor. */
function DaftarButir({ entri, butir }: { entri: EntriBidang; butir: readonly Butir[] }) {
  return (
    <View style={s.rapat}>
      {butir.map((b) => {
        const nomor = nomorSumber(entri, b);
        return (
          <View key={b.id} style={s.butir}>
            <Teks varian="badan" warna="teksSekunder">
              •
            </Teks>
            <View style={s.isi}>
              <Teks varian="badan">
                {b.teks}
                {nomor.length ? ` [${nomor.join(', ')}]` : ''}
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
    <Bagian judul={T.sumberJudul}>
      <Teks varian="keterangan" warna="teksSekunder">
        {T.legendaSumber}
      </Teks>
      {dipakai.map((sumber) => (
        <Sentuh
          key={sumber.id}
          peran="link"
          label={`${T.sumberJudul} ${sumber.nomor}: ${sumber.judul}, ${sumber.penerbit}`}
          onPress={() => {
            setGagal(false);
            Linking.openURL(sumber.url).catch(() => setGagal(true));
          }}
          gaya={({ ditekan, hover }) => [s.tautan, (ditekan || hover) && { backgroundColor: warna.permukaanLembut }]}
        >
          <Ikon nama="tautan" ukuran={ukuran.ikon} warna={warna.aksen} />
          <View style={s.isi}>
            <Teks varian="badanKecil" warna="aksen" garisBawah>
              {`[${sumber.nomor}] ${sumber.judul}`}
            </Teks>
            <Teks varian="keterangan" warna="teksSekunder">
              {sumber.penerbit}
            </Teks>
          </View>
        </Sentuh>
      ))}
      <Teks varian="keterangan" warna="teksSekunder">
        {`${T.diperiksaAwalan} ${formatTanggal(entri.review.diperiksaPada)}`}
      </Teks>
      {gagal ? <PesanStatus jenis="galat">{T.gagalBukaSumber}</PesanStatus> : null}
    </Bagian>
  );
}

/**
 * `/discover-rencana?pilihan=<id>`: formulir tujuan terisi awal, belum tersimpan.
 * `/discover-rencana?pilihan=<id>&tujuan=<uuid>`: saran langkah untuk tujuan itu.
 */
export function RencanaBidangV2() {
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
        <PlaceholderMemuat baris={3} label={T.langkahJudul} />
      ) : (
        <TujuanHilang />
      )}
    </KeyboardAvoidingView>
  );
}

function TujuanHilang() {
  const router = useRouter();
  return (
    <KeadaanKosong
      judul={T.tujuanHilangJudul}
      teks={T.tujuanHilangTeks}
      aksi={{ label: T.keJelajah, onPress: () => router.replace('/discover' as any) }}
    />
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
      <View style={s.bagian}>
        <Teks varian="h1">{T.sudahAdaJudul}</Teks>
        <Teks varian="badan">{serupa.judul}</Teks>
        <Tombol varian="utama" label={T.pilihLangkah} penuh onPress={() => keLangkah(serupa.id)} />
        <Tombol varian="teks" label={T.buatTujuanBaru} onPress={() => setBuatBaru(true)} />
        <Tombol varian="teks" label={`${T.kembaliAwalan} ${entri.bidang.judul}`} onPress={batal} />
      </View>
    );
  }

  return (
    <View style={s.bagian}>
      <Teks varian="h1">{T.jadikanTujuan}</Teks>
      <Teks varian="badan">{`${T.asalPilihanAwalan}: ${pilihan.judul}`}</Teks>
      {namaJalur ? (
        <Teks varian="badanKecil" warna="teksSekunder">
          {`${T.saranJalur} ${labelJalur(namaJalur)}. ${T.saranJalurAkhiran}`}
        </Teks>
      ) : null}
      <Teks varian="badanKecil" warna="teksSekunder">
        {T.belumTersimpan}
      </Teks>
      <FormTujuanV2
        daftarJalur={daftarJalur}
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
  const butir = useButirPribadi();
  const { tujuan, jalur } = useDataJalurSayaV2();
  const simpan = useSimpanButirPribadi();
  const [saran, setSaran] = useState(() => pilihan.saranLangkah.map((teks) => ({ teks, dipilih: false, tersimpan: false })));
  const [galat, setGalat] = useState<string | null>(null);
  const [ditambah, setDitambah] = useState<number | null>(null);
  const [mengirim, setMengirim] = useState(false);
  const kunci = useRef(false);

  if (butir.isPending) return <PlaceholderMemuat baris={3} label={T.langkahJudul} />;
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
    <View style={s.bagian}>
      {baruDisimpan && ditambah === null ? <PesanStatus jenis="sukses" berlatar>{T.tujuanTersimpan}</PesanStatus> : null}
      <Teks varian="h1">{T.langkahJudul}</Teks>
      <Teks varian="badan">{`${T.untukTujuan}: ${milik.judul}`}</Teks>
      <Teks varian="badanKecil" warna="teksSekunder">
        {T.langkahPengantar}
      </Teks>

      {saran.map((x, i) =>
        sudah(i) ? (
          <Centang key={i} label={x.teks} keterangan={T.sudahDitambahkan} dicentang nonaktif onUbah={() => {}} />
        ) : (
          <View key={i} style={s.rapat}>
            <Centang
              label={`${T.pakaiAwalan} ${i + 1}`}
              keterangan={x.dipilih ? undefined : x.teks}
              dicentang={x.dipilih}
              nonaktif={mengirim}
              onUbah={(dipilih) => ubah(i, { dipilih })}
            />
            {x.dipilih ? (
              <Isian
                label={`${T.teksAwalan} ${i + 1}`}
                nilai={x.teks}
                onUbah={(teks) => ubah(i, { teks })}
                maksPanjang={BATAS_JUDUL_LANGKAH}
                nonaktif={mengirim}
                barisGanda
              />
            ) : null}
          </View>
        )
      )}

      {galat ? <PesanStatus jenis="galat">{galat}</PesanStatus> : null}
      {ditambah !== null ? (
        <PesanStatus jenis="sukses" berlatar>
          {ditambah > 0 ? `${ditambah} ${T.berhasilAkhiran}` : T.tanpaLangkahBaru}
        </PesanStatus>
      ) : null}
      {semuaSudah ? null : (
        <Tombol varian="utama" label={T.tambahTerpilih} penuh memuat={mengirim} onPress={() => void kirim()} />
      )}

      {fokus && fokus.id !== milik.id ? (
        <Teks varian="badanKecil" warna="teksSekunder">
          {`${T.fokusLain} ${fokus.judul}. ${T.fokusLainCara}`}
        </Teks>
      ) : null}
      <Tombol
        varian={ditambah !== null || semuaSudah ? 'utama' : 'sekunder'}
        label={T.lihatArahSaya}
        penuh
        onPress={() => router.replace('/arah-saya' as any)}
      />
      <Tombol varian="teks" label={T.bukaLangkahSaya} onPress={() => router.push('/langkah-saya' as any)} />
      <Tombol
        varian="teks"
        label={`${T.kembaliAwalan} ${entri.bidang.judul}`}
        onPress={() => router.replace(keBidang(entri.bidang.id))}
      />
    </View>
  );
}

const s = StyleSheet.create({
  wadah: { paddingHorizontal: ruang.tepi, paddingVertical: ruang.r3, gap: ruang.r3 },
  wadahDesktop: { paddingVertical: ruang.r4, gap: ruang.r3 },
  bagian: { gap: ruang.r2 },
  rapat: { gap: ruang.r1 },
  butir: { flexDirection: 'row', gap: ruang.r1 },
  isi: { flex: 1, minWidth: 0 },
  tautan: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r1,
    paddingVertical: ruang.r1,
    borderRadius: radius.kecil,
    minHeight: ukuran.sentuhMin,
  },
});
