import React, { useEffect, useRef, useState } from 'react';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { pesanUntuk } from '../../../api/auth';
import { usePersetujuan } from '../../../hooks/usePersetujuan';
import { useProdi } from '../../../hooks/useProdi';
import { useProgresDaftarPeriksa, useSaringDaftarPeriksa } from '../../../hooks/useProgresDaftarPeriksa';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { TEKS_AKUN_PRIVASI_V2 as T, TEKS_PROFIL_AKUN_V2 as P } from '../../../lib/akunPrivasiV2';
import { alatBelajarAktif, discoverAktif } from '../../../lib/fiturApp';
import { GAYA_BELAJAR, labelGayaBelajar } from '../../../lib/gayaBelajar';
import { JENIS_SEKOLAH_MENENGAH, KELAS_OPSI, LABEL_JENIS_SEKOLAH } from '../../../lib/jenjang';
import { tampilPintuJalurSaya, teksKemajuanDataAkun } from '../../../lib/jenjangSaya';
import { keadaanKebijakan, perluTerimaUlang } from '../../../lib/kebijakanPrivasi';
import { garis, keluargaHuruf, radius, ruang, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Isian, PesanStatus, PlaceholderMemuat, Sentuh, Teks, Tombol, type NamaIkonV2, type RefTeksIsian } from '../../v2';
import { LANGIT } from '../../v2/aset';
import { useFormJalur, type IsiAkun } from '../AkunScreen';
import { BELUM } from '../auth/AuthUI';
import { useUntukKelas12 } from '../KhususKelas12';
import { AjakanVerifikasiEmail, type IsiVerifikasiEmail } from '../VerifikasiEmail';
import { DialogV2 } from './DialogV2';
import { PilihModeTampilanV2 } from './PilihModeTampilanV2';

const ALAT_BELAJAR = alatBelajarAktif(Constants.expoConfig?.extra);
const DISCOVER = discoverAktif(Constants.expoConfig?.extra);
const CATATAN_KELUAR = 'Catatan yang sudah tersimpan ke akunmu tetap ada setelah keluar.';

/** Presentasi AkunScreen di shell pilot. Sesi, verifikasi, dan formulir tetap milik alur lama. */
export function TampilanAkunV2({ pengguna, proses, onKeluar, penjelasPersetujuan }: IsiAkun) {
  const { warna, mode } = useTemaV2();
  const { pakaiSidebar, adalahDesktop } = useResponsifV2();
  const { fontScale } = useWindowDimensions();
  const router = useRouter();
  const prodi = useProdi();
  const kelas12 = useUntukKelas12();
  const [edit, setEdit] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [tersimpan, setTersimpan] = useState(false);
  const [lihatKontak, setLihatKontak] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [gagalKeluar, setGagalKeluar] = useState(false);
  const duaKolom = adalahDesktop && fontScale <= 1.15;
  const namaProdi = pengguna.prodi_impian
    ? prodi.data?.find((p) => p.id === pengguna.prodi_impian)?.nama ?? (prodi.isPending ? P.memuatProdi : P.prodiTersimpan)
    : P.belumDiisi;
  const sekolah = pengguna.jenis_sekolah ? LABEL_JENIS_SEKOLAH[pengguna.jenis_sekolah] : P.belumDiisi;
  const tutupEdit = (diubah: boolean) => {
    setMenyimpan(false);
    setEdit(false);
    setTersimpan(diubah);
  };
  const keluar = async () => {
    setGagalKeluar(false);
    try {
      await onKeluar();
    } catch {
      setGagalKeluar(true);
    }
  };

  return (
    <GayaHurufV1>
      <View style={[s.halaman, !pakaiSidebar && s.mobile]}>
        <Teks varian="h1">{T.judul}</Teks>
        <View style={[s.kolom, duaKolom && s.sejajar]}>
          <View style={[s.kolom, duaKolom && s.fleks]}>
            <View style={[s.identitas, { backgroundColor: warna.permukaan, borderColor: warna.garisHalus }]}>
              <View style={[s.langit, { backgroundColor: warna.kepalaBerandaAtas }]}>
                <View style={[s.fleks, s.nama]}>
                  <Teks varian="h2">{pengguna.nama_tampilan}</Teks>
                  <Teks varian="badanKecil">{`Kelas ${pengguna.kelas ?? P.belumDiisi} · ${sekolah}`}</Teks>
                </View>
                {fontScale <= 1.3 && pengguna.nama_tampilan.length * fontScale <= 32 ? (
                  <Image source={LANGIT.sekolah.sumber} accessible={false} aria-hidden resizeMode="contain"
                    style={[s.sekolah, mode === 'gelap' && s.redup]} />
                ) : null}
              </View>
              <View style={s.data}>
                <Nilai label="Target prodi" nilai={namaProdi} />
                <Nilai label={P.labelGayaBelajar} nilai={labelGayaBelajar(pengguna.gaya_belajar) ?? P.belumDiisi} />
                <Tombol
                  label={pengguna.prodi_impian && pengguna.kelas ? 'Ubah' : 'Lengkapi jalurmu'}
                  onPress={() => { setTersimpan(false); setEdit(true); }}
                  penuh
                />
              </View>
            </View>
            {tersimpan ? <PesanStatus jenis="sukses">{P.berhasilSimpan}</PesanStatus> : null}
            <AjakanVerifikasiEmail tampilan={VerifikasiEmail} />
            <View style={s.kelompok}>
              {ALAT_BELAJAR && tampilPintuJalurSaya(pengguna.kelas) ? (
                <BarisAksi ikon="tujuan" label="Profil Saya" onPress={() => router.push('/cek-posisi')} />
              ) : DISCOVER ? (
                <BarisAksi ikon="profil" label="Profil Saya" onPress={() => router.push('/discover-profil')} />
              ) : null}
              <BarisAksi ikon="lihat" label="Nama pengguna dan email" terbuka={lihatKontak}
                kontrole={lihatKontak ? 'kontak-akun-v2' : undefined}
                onPress={() => setLihatKontak((v) => !v)} />
              {lihatKontak ? (
                <View nativeID="kontak-akun-v2" style={[s.kontak, { backgroundColor: warna.permukaan }]}>
                  <Nilai label="Nama pengguna" nilai={pengguna.nama_pengguna} />
                  <Nilai label={T.labelEmail} nilai={pengguna.email || T.emailKosong} />
                </View>
              ) : null}
            </View>
            {duaKolom ? <Kemajuan kelas12={kelas12} pengguna={pengguna} /> : null}
          </View>
          <View style={[s.kolom, duaKolom && s.fleks]}>
            <PilihModeTampilanV2 />
            {!duaKolom ? <Kemajuan kelas12={kelas12} pengguna={pengguna} /> : null}
            <Privasi penjelas={penjelasPersetujuan} />
            <View style={s.kelompok}>
              <Teks varian="keterangan" warna="teksSekunder">{CATATAN_KELUAR}</Teks>
              <BarisAksi label={T.keluar} ikon="keluar" onPress={() => { setGagalKeluar(false); setKonfirmasi(true); }} />
            </View>
          </View>
        </View>
      </View>
      <DialogV2 terbuka={edit} label={P.judulModal} onTutup={() => tutupEdit(false)} amanTutup={!menyimpan}>
        {edit ? <UbahAkun pengguna={pengguna} onSibuk={setMenyimpan} onSelesai={tutupEdit} /> : null}
      </DialogV2>
      <DialogV2 terbuka={konfirmasi} label={T.keluar} amanTutup={!proses} tinggiOtomatis onTutup={() => setKonfirmasi(false)}>
        <ScrollView contentContainerStyle={s.konfirmasi}>
          <Ikon nama="keluar" ukuran={ukuran.ikonBesar} />
          <Teks varian="h2">Keluar dari akun?</Teks>
          <Teks>{CATATAN_KELUAR}</Teks>
          {gagalKeluar ? <PesanStatus jenis="galat">Belum bisa keluar. Coba lagi.</PesanStatus> : null}
          <Tombol penuh varian="sekunder" label={T.batal} onPress={() => setKonfirmasi(false)} nonaktif={proses} />
          <Tombol penuh label={proses ? T.keluarProses : T.keluar} onPress={keluar} memuat={proses} />
        </ScrollView>
      </DialogV2>
    </GayaHurufV1>
  );
}

function VerifikasiEmail({ tahap, kode, ubahKode, proses, galat, info, mintaKode, verifikasi }: IsiVerifikasiEmail) {
  return (
    <View style={s.kelompok}>
      <Teks varian="h2">Email belum terverifikasi</Teks>
      <Teks varian="badanKecil" warna="teksSekunder">
        Kami kirim kode ke email di akunmu untuk memastikan email itu milikmu. Akunmu tetap bisa dipakai seperti biasa.
      </Teks>
      {tahap === 'kode' ? (
        <>
          <Isian label="Kode dari email" jenis="kode" fokusAwal kunciKirim="go"
            nilai={kode} onUbah={ubahKode} nonaktif={proses} galat={galat ?? undefined} onKirim={verifikasi} />
          {info ? <PesanStatus jenis="sukses">{info}</PesanStatus> : null}
          <Tombol label="Verifikasi" penuh memuat={proses} onPress={verifikasi} />
          <Tombol label="Kirim ulang kode" penuh varian="teks" nonaktif={proses} onPress={() => mintaKode(true)} />
        </>
      ) : (
        <Tombol label="Kirim kode" penuh varian="sekunder" galat={galat ?? undefined}
          memuat={proses} onPress={() => mintaKode(false)} />
      )}
    </View>
  );
}

function Nilai({ label, nilai }: { label: string; nilai: string }) {
  return (
    <View style={s.nilai}>
      <Teks varian="badanKecil" warna="teksSekunder">{label}</Teks>
      <Teks varian="badanKecil" gaya={s.tebal}>{nilai}</Teks>
    </View>
  );
}

function BarisAksi({ ikon, label, terbuka, kontrole, onPress }: {
  ikon: NamaIkonV2; label: string; terbuka?: boolean; kontrole?: string; onPress: () => void;
}) {
  const { warna } = useTemaV2();
  const keluar = ikon === 'keluar';
  return (
    <Sentuh
      peran={terbuka === undefined && !keluar ? 'link' : 'button'}
      label={label}
      terbuka={terbuka}
      kontrole={kontrole}
      onPress={onPress}
      // Baris selebar layar: umpan dari lapisan keadaan (tanpa skala, tanpa latar persegi yang berganti).
      tekan="baris"
      gaya={() => [s.baris, { borderBottomColor: warna.garisHalus }]}
    >
      <Ikon nama={ikon} warna={keluar ? warna.bahaya : warna.aksen} />
      <Teks varian="badanTebal" warna={keluar ? 'bahaya' : 'teks'} gaya={s.fleks}>{label}</Teks>
      {!keluar ? <Ikon nama={terbuka ? 'bawah' : 'panah'} /> : null}
    </Sentuh>
  );
}

function Kemajuan({ kelas12, pengguna }: { kelas12: boolean; pengguna: IsiAkun['pengguna'] }) {
  const router = useRouter();
  return (
    <View style={s.kelompok}>
      <Teks varian="h2">Kemajuan</Teks>
      {kelas12 ? <KemajuanKelas12 /> : (
        <Teks varian="badanKecil" warna="teksSekunder">{teksKemajuanDataAkun(pengguna.kelas)}</Teks>
      )}
      <BarisAksi ikon="langkah" label="Buka Daftar Periksa" onPress={() => router.push('/daftar-periksa')} />
    </View>
  );
}

function KemajuanKelas12() {
  const { warna } = useTemaV2();
  const saring = useSaringDaftarPeriksa();
  const hasil = useProgresDaftarPeriksa(saring);
  if (saring.isPending || hasil.isPending) return <PlaceholderMemuat label="Kemajuan" baris={1} />;
  if (!hasil.siap) return <Teks varian="badanKecil" warna="teksSekunder">Pilih kelas dan jalurmu di Daftar Periksa untuk melihat kemajuanmu.</Teks>;
  // Galat tidak menampilkan angka palsu; Coba lagi memuat ulang sumber Daftar Periksa (Task 05C.1).
  if (hasil.isError || !hasil.data) {
    return (
      <>
        <PesanStatus jenis="galat">Kemajuan belum bisa dimuat. Coba lagi sebentar lagi.</PesanStatus>
        <Tombol varian="sekunder" label="Coba lagi" onPress={hasil.muatUlang} />
      </>
    );
  }
  const { selesai, total } = hasil.data.progres;
  return (
    <>
      <Teks varian="badanKecil">{selesai} dari {total} langkah Daftar Periksa selesai</Teks>
      <View style={[s.progres, { backgroundColor: warna.garisHalus }]} accessibilityRole="progressbar"
        accessibilityLabel="Kemajuan daftar periksa" accessibilityValue={{ min: 0, max: total, now: selesai }}>
        <View style={[s.progres, { backgroundColor: warna.aksen, width: `${total ? selesai / total * 100 : 0}%` }]} />
      </View>
      <Teks varian="keterangan" warna="teksSekunder">Kelas {saring.kelas} · {saring.jalur_seleksi}</Teks>
    </>
  );
}

function Privasi({ penjelas }: { penjelas: string }) {
  const router = useRouter();
  const status = usePersetujuan();
  const { data, isPending, isError } = status;
  const keadaan = data && keadaanKebijakan(data);
  const kebijakan = isPending ? '…' : isError || !data ? 'Belum bisa dimuat'
    : keadaan === 'diterima' ? `Diterima (versi ${data.kebijakan_privasi?.versi})`
    : perluTerimaUlang(data) ? 'Perlu diterima ulang' : 'Belum diterima';
  const wali = isPending ? '…' : isError || !data ? 'Belum bisa dimuat' : data.ortu_wali_aktif ? 'Sudah' : 'Belum';
  return (
    <View style={s.kelompok}>
      <Teks varian="h2">Privasi</Teks>
      <Nilai label={T.kebijakanPrivasi} nilai={kebijakan} />
      <Nilai label={P.labelIzinPendamping} nilai={wali} />
      <Teks varian="badanKecil" warna="teksSekunder">{penjelas}</Teks>
      {isError ? <Tombol label={T.cobaLagi} varian="sekunder" onPress={() => void status.refetch()} /> : null}
      {data && keadaan !== 'diterima' && keadaan !== 'tidak_tersedia' ? (
        <Tombol label={keadaan === 'versi_app_berbeda' ? 'Lihat status kebijakan' : T.terimaKebijakan}
          penuh onPress={() => router.push('/terima-kebijakan')} />
      ) : null}
      <BarisAksi ikon="akun" label="Baca kebijakan privasi" onPress={() => router.push('/kebijakan-privasi')} />
    </View>
  );
}

function UbahAkun({ pengguna, onSibuk, onSelesai }: {
  pengguna: IsiAkun['pengguna'];
  onSibuk: (sibuk: boolean) => void;
  onSelesai: (diubah: boolean) => void;
}) {
  const { warna } = useTemaV2();
  const f = useFormJalur(pengguna, onSelesai);
  const daftar = useProdi();
  const namaRef = useRef<RefTeksIsian>(null);
  const gulir = useRef<ScrollView>(null);
  const batal = () => onSelesai(false);
  const sibuk = f.simpan.isPending;
  const hapusGalatServer = () => {
    if (f.simpan.isError) f.simpan.reset();
  };
  useEffect(() => onSibuk(sibuk), [onSibuk, sibuk]);
  // Beri DialogV2 waktu merekam pemicu sebelum fokus beralih ke isian.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const frame = requestAnimationFrame(() => namaRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (f.galatNama || f.medan?.nama_tampilan) namaRef.current?.focus();
    if (f.galatNama || f.galatJenis || f.medan?.nama_tampilan || f.medan?.kelas || f.medan?.jenis_sekolah) {
      gulir.current?.scrollTo({ y: 0, animated: false });
    } else if (f.simpan.isError) {
      const frame = requestAnimationFrame(() => gulir.current?.scrollToEnd({ animated: false }));
      return () => cancelAnimationFrame(frame);
    }
  }, [f.galatNama, f.galatJenis, f.medan, f.simpan.isError]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.fleks}>
      <View style={[s.bilah, { borderBottomColor: warna.garisHalus }]}>
        <Teks varian="h2" gaya={s.fleks}>{P.judulModal}</Teks>
        <Tombol label={T.batal} varian="teks" onPress={batal} nonaktif={sibuk} />
      </View>
      <ScrollView ref={gulir} contentContainerStyle={s.form} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <Isian label={P.labelNama} nilai={f.nama} wajib maksPanjang={60} fokusAwal={Platform.OS !== 'web'} inputRef={namaRef}
          galat={f.galatNama ?? f.medan?.nama_tampilan} nonaktif={sibuk} kunciKirim="done"
          onUbah={(nama) => { hapusGalatServer(); f.setNama(nama); f.setGalatNama(null); }} />
        <Opsi label={P.modalKelas} nilai={f.kelas} galat={f.medan?.kelas} nonaktif={sibuk}
          opsi={KELAS_OPSI.map((k) => ({ id: k, label: `Kelas ${k}` }))}
          pilih={(k) => { hapusGalatServer(); f.setKelas(k); f.setGalatJenis(null); }} />
        {f.tanyaJenis ? (
          <Opsi label={P.modalJenisSekolah} nilai={f.jenis} galat={f.galatJenis ?? f.medan?.jenis_sekolah}
            opsi={JENIS_SEKOLAH_MENENGAH.map((j) => ({ id: j, label: LABEL_JENIS_SEKOLAH[j] }))}
            nonaktif={sibuk} pilih={(j) => { hapusGalatServer(); f.setJenis(j); f.setGalatJenis(null); }} />
        ) : null}
        <Opsi label="Target prodi" nilai={f.prodi} galat={f.medan?.prodi_impian} nonaktif={sibuk}
          opsi={[{ id: BELUM, label: 'Belum, aku belum tahu' }, ...(daftar.data ?? []).map((p) => ({ id: p.id, label: p.nama }))]}
          pilih={(id) => { hapusGalatServer(); f.setProdi(id); }} />
        {daftar.isPending ? <PlaceholderMemuat baris={1} label={P.memuatProdi} /> : null}
        {daftar.isError ? (
          <Tombol label={T.cobaLagi} galat={P.galatMuatProdi} varian="sekunder" onPress={() => void daftar.refetch()} />
        ) : null}
        <Opsi label={P.labelGayaBelajar} nilai={f.gayaBelajar} galat={f.medan?.gaya_belajar}
          nonaktif={sibuk} opsi={GAYA_BELAJAR} pilih={(id) => { hapusGalatServer(); f.setGayaBelajar(id); }} />
        {f.simpan.isError ? <PesanStatus jenis="galat" berlatar>{pesanUntuk(f.simpan.error)}</PesanStatus> : null}
        <Tombol label={sibuk ? P.menyimpan : 'Simpan'} penuh memuat={sibuk} onPress={f.kirim} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Opsi<K extends string>({ label, nilai, opsi, pilih, galat, nonaktif }: {
  label: string;
  nilai: K | null;
  opsi: { id: K; label: string }[];
  pilih: (id: K) => void;
  galat?: string;
  nonaktif: boolean;
}) {
  const { warna } = useTemaV2();
  return (
    <View style={s.kelompok}>
      <Teks varian="label">{label}</Teks>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={s.opsi}>
        {opsi.map((o) => {
          const aktif = o.id === nilai;
          return (
            <Sentuh key={o.id} peran="radio" label={o.label} dicentang={aktif} nonaktif={nonaktif}
              onPress={() => pilih(o.id)}
              gaya={({ ditekan, hover }) => [
                s.pil,
                {
                  backgroundColor: aktif || ditekan || hover ? warna.permukaanLembut : warna.halaman,
                  borderColor: aktif ? warna.aksen : warna.garisKontrol,
                },
              ]}>
              <View style={[s.indikator, { borderColor: aktif ? warna.aksen : warna.garisKontrol }]}>
                {aktif ? <Ikon nama="centang" ukuran={ukuran.ikonCentang} /> : null}
              </View>
              <Teks varian="badanKecil" warna={aktif ? 'aksen' : 'teks'} gaya={s.susut}>{o.label}</Teks>
            </Sentuh>
          );
        })}
      </View>
      {galat ? <PesanStatus jenis="galat">{galat}</PesanStatus> : null}
    </View>
  );
}

const s = StyleSheet.create({
  halaman: { paddingVertical: ruang.r4, gap: ruang.r3, width: '100%', alignSelf: 'center' },
  mobile: { paddingTop: ruang.r2, paddingHorizontal: ruang.tepi, gap: ruang.r2 },
  kolom: { gap: ruang.r3 },
  sejajar: { flexDirection: 'row', gap: ruang.r4 },
  fleks: { flex: 1, minWidth: 0 },
  susut: { flexShrink: 1 },
  kelompok: { gap: ruang.r1 },
  identitas: { borderRadius: radius.besar, borderWidth: garis.tipis },
  nama: { paddingVertical: ruang.r2 },
  langit: {
    flexDirection: 'row', alignItems: 'center', gap: ruang.r1, paddingLeft: ruang.tepi, paddingRight: ruang.r1, minHeight: 96,
    borderTopLeftRadius: radius.besar, borderTopRightRadius: radius.besar, overflow: 'hidden',
  },
  sekolah: { width: 112, height: 96, alignSelf: 'flex-end', marginBottom: -ruang.r1 },
  redup: { opacity: 0.55 },
  data: { gap: ruang.r1, padding: ruang.r2 },
  nilai: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: ruang.r1, flexWrap: 'wrap' },
  tebal: { fontFamily: keluargaHuruf.judulTebal, maxWidth: '100%' },
  baris: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2, paddingVertical: ruang.r1, borderBottomWidth: garis.tipis },
  kontak: { padding: ruang.r2, borderRadius: radius.sedang, gap: ruang.r1 },
  progres: { height: ruang.r1, borderRadius: radius.pil },
  konfirmasi: { gap: ruang.r2, padding: ruang.r3, flexGrow: 1, justifyContent: 'center' },
  bilah: { flexDirection: 'row', alignItems: 'center', paddingLeft: ruang.tepi, padding: ruang.r1, borderBottomWidth: garis.tipis },
  form: { padding: ruang.tepi, gap: ruang.r3 },
  opsi: { flexDirection: 'row', flexWrap: 'wrap', gap: ruang.r1 },
  indikator: {
    width: ukuran.ikonCentang + 2 * garis.tipis, height: ukuran.ikonCentang + 2 * garis.tipis,
    alignItems: 'center', justifyContent: 'center', borderRadius: radius.pil, borderWidth: garis.tipis,
  },
  pil: {
    flexDirection: 'row', alignItems: 'center', gap: ruang.r1 / 2, maxWidth: '100%',
    borderRadius: radius.pil, borderWidth: garis.tipis, paddingHorizontal: ruang.r1, paddingVertical: ruang.r1,
  },
});
