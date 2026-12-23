import React, { useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import type { ProfilEksplorasi } from '../../../api/types';
import {
  useHapusCatatanProfilV2,
  usePerbaruiProfilV2,
  useProfilEksplorasiV2,
  useRiwayatProfilV2,
} from '../../../hooks/useJelajahV2';
import { useDaftarJalurV2 } from '../../../hooks/useJalurSayaV2';
import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import {
  BATAS_DISCOVER,
  GALAT_ISIAN_DISCOVER,
  TEKS_JELAJAH_V2 as T,
  TEKS_PRIVASI_JELAJAH,
  blokProfil,
  daftarLabelJalurProfilV2,
  hitungBatasKarakter,
  keadaanData,
  periksaCatatanProfilV2,
  pesanGalatDiscover,
  teksDisembunyikan,
  teksVersi,
} from '../../../lib/jelajahV2';
import { garis, radius, ruang, tataLetak } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Isian, PesanStatus, PlaceholderMemuat, Sentuh, Teks, Tombol, type RefTeksIsian } from '../../v2';
import { OBJEK } from '../../v2/aset';
import { DialogV2 } from './DialogV2';
import { KeadaanNonSiapJelajahV2 } from './JelajahV2';

const PERILAKU_PAPAN_KETIK = Platform.OS === 'ios' ? 'padding' : undefined;

/**
 * Layar Profil Eksplorasi v2 (`/discover-profil`, dibuka dari tab "Profil Saya", LANJUT_034).
 * - Tautan "Akun & Privasi" di bawah profil disediakan oleh AppShellV2.
 * - Menampilkan seluruh isian siswa apa adanya tanpa tafsiran (K44), memakai `labelJalur` untuk
 *   daftar jalur agar id mentah tidak pernah tampil.
 * - Tombol "Ubah" membuka isian catatan berbatas 500 karakter dengan penghitung sisa karakter.
 * - Riwayat versi terlipat ("Lihat perubahan"), bernomor dan berjam (`Versi ke-N · <tanggal> pukul <jam>`).
 */
export function ProfilEksplorasiV2() {
  return <GayaHurufV1><HalamanProfil /></GayaHurufV1>;
}

function HalamanProfil() {
  const { warna } = useTemaV2();
  const { pakaiSidebar, lebarKonten } = useResponsifV2();
  const kurangiGerak = useKurangiGerak();
  const profil = useProfilEksplorasiV2();
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [bukaRiwayat, setBukaRiwayat] = useState(false);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);

  const keadaan = keadaanData({ isPending: profil.isPending, galat: profil.error });
  if (keadaan !== 'siap') {
    return (
      <KeadaanNonSiapJelajahV2
        keadaan={keadaan}
        labelMemuat={T.memuatProfil}
        judulKepala={T.judulProfil}
        ringkasanKepala={T.ringkasanProfil}
        onCobaLagi={() => void profil.refetch()}
      />
    );
  }

  const { profil: terkini, jumlah_versi: jumlahVersi } = profil.data!;
  const judulForm = terkini ? T.formProfilJudulUbah : T.formProfilJudulBaru;
  const tutup = () => {
    if (konfirmasi) setKonfirmasi(false);
    else setModalTerbuka(false);
  };

  return (
    <View style={[pakaiSidebar ? s.wadahDesktop : s.wadah, pakaiSidebar && { maxWidth: lebarKonten('baca') }]}>
      <View style={s.kepala}>
        <Teks varian="h1">{T.judulProfil}</Teks>
        <Teks varian="badan" warna="teksSekunder">
          {T.ringkasanProfil}
        </Teks>
      </View>

      {pesanSukses ? (
        <PesanStatus jenis="sukses" berlatar>
          {pesanSukses}
        </PesanStatus>
      ) : null}

      {terkini ? (
        <View
          style={StyleSheet.flatten([
            s.kartuProfil,
            { backgroundColor: warna.halaman, borderColor: warna.garisHalus },
          ])}
        >
          <View style={[s.barisAtasKartu, { backgroundColor: warna.permukaanLembut }]}>
            <Ikon nama="waktu" />
            <Teks varian="keterangan" warna="teksSekunder" gaya={s.fleks}>
              {teksVersi(terkini.versi_ke, terkini.dibuat_pada)}
            </Teks>
            <Tombol
              varian="utama"
              label={T.ubahProfil}
              onPress={() => {
                setPesanSukses(null);
                setModalTerbuka(true);
              }}
            />
          </View>

          <IsiSatuProfilV2 profil={terkini} />

          {jumlahVersi > 1 ? (
            <View style={StyleSheet.flatten([s.bagianAksiBawah, { borderTopColor: warna.garisHalus }])}>
              <Tombol
                varian="teks"
                terbuka={bukaRiwayat}
                kontrole="riwayat-profil"
                label={bukaRiwayat ? T.tutupRiwayat : T.lihatRiwayat}
                onPress={() => setBukaRiwayat((v) => !v)}
              />
            </View>
          ) : null}
        </View>
      ) : (
        <View style={[s.kosong, { backgroundColor: warna.permukaan, borderColor: warna.garisHalus }]}>
          <Image source={OBJEK.tabletPena.sumber} resizeMode="contain" style={s.ilustrasi} accessible={false} aria-hidden />
          <Teks varian="h2" rata="center">{T.belumAdaProfilJudul}</Teks>
          <Teks varian="badanKecil" warna="teksSekunder" rata="center">{T.belumAdaProfilTeks}</Teks>
          <View style={s.aksiKosong}>
            <Tombol label={T.susunProfil} onPress={() => { setPesanSukses(null); setModalTerbuka(true); }} />
          </View>
        </View>
      )}

      {jumlahVersi > 1 && bukaRiwayat ? <View nativeID="riwayat-profil"><DaftarRiwayatProfilV2 /></View> : null}

      <DialogV2
        terbuka={modalTerbuka}
        amanTutup={!sibuk}
        label={konfirmasi ? T.hapusCatatan : judulForm}
        animationType={kurangiGerak ? 'none' : 'slide'}
        onTutup={tutup}
      >
        <KeyboardAvoidingView
          behavior={PERILAKU_PAPAN_KETIK}
          style={StyleSheet.flatten([s.modalAkar, { backgroundColor: warna.halaman }])}
        >
          <View
            style={StyleSheet.flatten([
              s.modalBilahAtas,
              { backgroundColor: warna.permukaan, borderBottomColor: warna.garisHalus },
            ])}
          >
            <Teks varian="judulKecil" gaya={s.fleks}>
              {konfirmasi ? T.hapusCatatan : judulForm}
            </Teks>
            {!konfirmasi ? <Tombol varian="teks" label={T.batal} nonaktif={sibuk} onPress={tutup} /> : null}
          </View>

          <ScrollView contentContainerStyle={s.modalGulir} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
            <View
              style={StyleSheet.flatten([
                s.modalKolom,
                pakaiSidebar && { maxWidth: lebarKonten('modal') },
              ])}
            >
              <FormProfilV2
                konfirmasi={konfirmasi}
                setKonfirmasi={setKonfirmasi}
                onSibuk={setSibuk}
                key={terkini?.id ?? 'baru'}
                awal={terkini}
                jumlahVersi={jumlahVersi}
                onSelesai={(pesan) => {
                  setSibuk(false);
                  setKonfirmasi(false);
                  setModalTerbuka(false);
                  setPesanSukses(pesan);
                }}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </DialogV2>
    </View>
  );
}

function IsiSatuProfilV2({ profil, ringkas = false }: { profil: ProfilEksplorasi; ringkas?: boolean }) {
  const { warna } = useTemaV2();
  const blok = blokProfil(profil);
  const mapel = profil.mapel_pilihan.map((m) => m.nama ?? m.id);
  // Daftar jalur resmi (bila sudah dimuat) menentukan nama jalur; tanpa itu hanya nama dari server yang dipakai.
  const jalurResmi = useDaftarJalurV2();
  const jalurAman = daftarLabelJalurProfilV2(profil.jalur, jalurResmi.isSuccess ? jalurResmi.data : undefined);

  return (
    <View style={s.daftarIsi}>
      {blok.map((b, idx) => (
        <View key={idx} style={s.blokRefleksi}>
          <Teks varian="badanTebal">{b.kalimat}</Teks>
          {b.kutipan.map((k) => (
            <View
              key={k.label}
              style={StyleSheet.flatten([s.kutipan, { borderLeftColor: warna.aksen, backgroundColor: warna.permukaan }])}
            >
              <Teks varian="keterangan" warna="teksSekunder">
                {k.label}
              </Teks>
              <Teks varian="badanKecil">{`"${k.teks}"`}</Teks>
            </View>
          ))}
        </View>
      ))}

      {profil.refleksi_disembunyikan > 0 ? (
        <Teks varian="keterangan" warna="teksSekunder">
          {teksDisembunyikan(profil.refleksi_disembunyikan)}
        </Teks>
      ) : null}

      {profil.catatan ? (
        <View style={StyleSheet.flatten([s.blokBagian, { borderTopColor: warna.garisHalus }])}>
          <Teks varian="keterangan" warna="teksSekunder">
            {T.labelCatatanRingkas}
          </Teks>
          <Teks varian="badanKecil">{`"${profil.catatan}"`}</Teks>
        </View>
      ) : null}

      {!ringkas && (profil.minat_rumpun.length > 0 || mapel.length > 0) ? (
        <View style={StyleSheet.flatten([s.blokBagian, { borderTopColor: warna.garisHalus }])}>
          <Teks varian="judulKecil">{T.bagianDataAkun}</Teks>
          {profil.minat_rumpun.length > 0 ? (
            <Teks varian="badanKecil">{`${T.labelMinatRumpun}: ${profil.minat_rumpun.join(', ')}`}</Teks>
          ) : null}
          {mapel.length > 0 ? (
            <Teks varian="badanKecil">{`${T.labelMapelPilihan}: ${mapel.join(', ')}`}</Teks>
          ) : null}
        </View>
      ) : null}

      {!ringkas && (jalurAman.length > 0 || profil.tujuan.length > 0) ? (
        <View style={StyleSheet.flatten([s.blokBagian, { borderTopColor: warna.garisHalus }])}>
          <Teks varian="judulKecil">{T.bagianJalurTujuan}</Teks>
          {jalurAman.length > 0 ? (
            <Teks varian="badanKecil">{`${T.labelJalur}: ${jalurAman.join(', ')}`}</Teks>
          ) : null}
          {profil.tujuan.map((t) => (
            <Teks key={t.id} varian="badanKecil">
              {`${T.labelTujuan}: ${t.judul}`}
            </Teks>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function DaftarRiwayatProfilV2() {
  const { warna } = useTemaV2();
  const riwayat = useRiwayatProfilV2(true);

  if (riwayat.isPending) {
    return <PlaceholderMemuat baris={2} label={T.memuatProfil} />;
  }
  if (riwayat.isError) {
    return (
      <View style={s.daftarRiwayat}>
        <PesanStatus jenis="galat">{pesanGalatDiscover(riwayat.error.kode)}</PesanStatus>
        <Tombol label={T.cobaLagi} varian="sekunder" onPress={() => void riwayat.refetch()} />
      </View>
    );
  }

  const versiLama = riwayat.data.filter((v) => v.status === 'diubah').reverse();
  return (
    <View style={s.daftarRiwayat}>
      {versiLama.map((v) => (
        <View
          key={v.id}
          style={StyleSheet.flatten([
            s.kartuRiwayat,
            { backgroundColor: warna.permukaanLembut, borderColor: warna.garisHalus },
          ])}
        >
          <Teks varian="keterangan" warna="teksSekunder">
            {teksVersi(v.versi_ke, v.dibuat_pada)}
          </Teks>
          <IsiSatuProfilV2 profil={v} ringkas />
        </View>
      ))}
    </View>
  );
}

function FormProfilV2({
  konfirmasi,
  setKonfirmasi,
  onSibuk,
  awal,
  jumlahVersi,
  onSelesai,
}: {
  konfirmasi: boolean;
  setKonfirmasi: (aktif: boolean) => void;
  onSibuk: (sibuk: boolean) => void;
  awal: ProfilEksplorasi | null;
  jumlahVersi: number;
  onSelesai: (pesan: string) => void;
}) {
  const { warna } = useTemaV2();
  const perbarui = usePerbaruiProfilV2();
  const hapusCatatanMut = useHapusCatatanProfilV2();
  const catatanRef = useRef<RefTeksIsian>(null);
  const konfirmasiSebelumnya = useRef(konfirmasi);
  const sibuk = perbarui.isPending || hapusCatatanMut.isPending;
  useEffect(() => onSibuk(sibuk), [onSibuk, sibuk]);
  const [catatan, setCatatan] = useState(awal?.catatan ?? '');
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    if (konfirmasiSebelumnya.current === konfirmasi) return;
    konfirmasiSebelumnya.current = konfirmasi;
    setGalat(null);
    if (Platform.OS !== 'web') return;
    const frame = requestAnimationFrame(() => {
      const target = konfirmasi
        ? document.querySelector<HTMLElement>('#konfirmasi-catatan [role="button"], #konfirmasi-catatan button')
        : document.getElementById('tanya-hapus-catatan');
      target?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [konfirmasi]);

  const infoCatatan = hitungBatasKarakter(catatan, BATAS_DISCOVER.catatan);
  const galatAktif = galat ?? periksaCatatanProfilV2(catatan);
  const bisaHapusCatatan = Boolean(awal?.catatan || jumlahVersi > 1);

  useEffect(() => {
    if (!konfirmasi && galat) catatanRef.current?.focus();
  }, [konfirmasi, galat]);

  const kirim = () => {
    const salah = periksaCatatanProfilV2(catatan);
    if (salah) {
      setGalat(salah);
      return;
    }
    setGalat(null);
    perbarui.mutate(
      { catatan: catatan.trim() || null },
      {
        onSuccess: () => onSelesai(T.berhasilSimpanProfil),
        onError: (err) =>
          setGalat(
            err.kode === 'VALIDASI_GAGAL'
              ? GALAT_ISIAN_DISCOVER.tidakBerubah
              : pesanGalatDiscover(err.kode)
          ),
      }
    );
  };

  const hapusCatatan = () => {
    if (!konfirmasi || sibuk) return;
    setGalat(null);
    hapusCatatanMut.mutate(undefined, {
      onSuccess: () => onSelesai(T.berhasilHapusCatatan),
      onError: (err) => setGalat(pesanGalatDiscover(err.kode)),
    });
  };

  if (konfirmasi) {
    return (
      <View style={s.formWadah} nativeID="konfirmasi-catatan">
        <Ikon nama="hapus" warna={warna.bahaya} ukuran={ruang.r4} />
        <Teks varian="h2">Hapus catatan dari semua versi profil?</Teks>
        <Teks>Catatan di riwayat juga akan dihapus. Tindakan ini tidak bisa dibatalkan.</Teks>
        {galat ? <PesanStatus jenis="galat" berlatar>{galat}</PesanStatus> : null}
        <Tombol label={T.batal} penuh varian="sekunder" nonaktif={sibuk} onPress={() => setKonfirmasi(false)} />
        <Tombol label={T.hapusCatatan} penuh varian="destruktif" memuat={hapusCatatanMut.isPending} onPress={hapusCatatan} />
      </View>
    );
  }

  return (
    <View style={s.formWadah}>
      {awal ? (
        <Teks varian="keterangan" warna="teksSekunder">
          {T.formProfilCatatanVersi}
        </Teks>
      ) : null}

      <View style={s.kolomDenganHitung}>
        <Isian
          label={T.labelCatatan}
          inputRef={catatanRef}
          nilai={catatan}
          onUbah={(v) => {
            setCatatan(v);
            setGalat(null);
          }}
          barisGanda
          nonaktif={sibuk}
          galat={galatAktif ?? undefined}
        />
        <Teks
          varian="keterangan"
          warna={infoCatatan.melewati ? 'galat' : 'teksSekunder'}
          gaya={s.penghitung}
        >
          {infoCatatan.teksRingkas}
        </Teks>
      </View>

      <Teks varian="keterangan" warna="teksSekunder">
        {TEKS_PRIVASI_JELAJAH}
      </Teks>

      <View style={StyleSheet.flatten([s.barisSimpanForm, { borderTopColor: warna.garisHalus }])}>
        <Tombol
          varian="utama"
          label={T.simpan}
          penuh
          memuat={perbarui.isPending}
          nonaktif={hapusCatatanMut.isPending}
          onPress={kirim}
        />
        {bisaHapusCatatan ? (
          <Sentuh nativeID="tanya-hapus-catatan" peran="button" label={T.hapusCatatan} nonaktif={sibuk}
            onPress={() => setKonfirmasi(true)}
            gaya={({ ditekan, hover }) => [s.hapus, (ditekan || hover) && { backgroundColor: warna.permukaanLembut }]}>
            <Ikon nama="hapus" warna={warna.bahaya} />
            <Teks varian="badanTebal" warna="bahaya">{T.hapusCatatan}</Teks>
          </Sentuh>
        ) : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wadah: {
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r3,
    gap: ruang.r3,
  },
  kosong: {
    alignItems: 'center', gap: ruang.r1, padding: ruang.r3, borderRadius: radius.besar, borderWidth: garis.tipis,
  },
  ilustrasi: { width: 120, height: 105, marginBottom: ruang.r1 },
  aksiKosong: { marginTop: ruang.r2, maxWidth: '100%' },
  hapus: { flexDirection: 'row', gap: ruang.r1, alignItems: 'center', borderRadius: radius.pil, paddingHorizontal: ruang.r1 },
  wadahDesktop: {
    width: '100%',
    alignSelf: 'center',
    paddingVertical: ruang.r4,
    gap: ruang.r3,
  },
  kepala: {
    gap: ruang.r1,
  },
  fleks: {
    flex: 1,
    minWidth: 0,
  },
  kartuProfil: {
    padding: ruang.tepi,
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  barisAtasKartu: {
    marginTop: -ruang.tepi,
    marginHorizontal: -ruang.tepi,
    padding: ruang.r2,
    borderTopLeftRadius: radius.besar,
    borderTopRightRadius: radius.besar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ruang.r2,
  },
  daftarIsi: {
    gap: ruang.r2,
  },
  blokRefleksi: {
    gap: ruang.r1,
  },
  kutipan: {
    borderLeftWidth: garis.fokus,
    borderTopRightRadius: radius.sedang,
    borderBottomRightRadius: radius.sedang,
    padding: ruang.r2,
    gap: ruang.r1,
  },
  blokBagian: {
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r2,
    gap: ruang.r1,
  },
  bagianAksiBawah: {
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r1,
    alignItems: 'center',
  },
  daftarRiwayat: {
    gap: ruang.r2,
  },
  kartuRiwayat: {
    padding: ruang.r2,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  modalAkar: {
    flex: 1,
  },
  modalBilahAtas: {
    minHeight: ruang.r6 + 2 * ruang.r1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ruang.r2,
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r1,
    borderBottomWidth: garis.tipis,
  },
  modalGulir: {
    flexGrow: 1,
  },
  modalKolom: {
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
    paddingHorizontal: ruang.tepi,
    paddingVertical: ruang.r3,
  },
  formWadah: {
    gap: ruang.r2,
  },
  kolomDenganHitung: {
    gap: ruang.r1,
  },
  penghitung: {
    alignSelf: 'flex-end',
  },
  barisSimpanForm: {
    alignItems: 'flex-start',
    gap: ruang.r2,
    borderTopWidth: garis.tipis,
    paddingTop: ruang.r2,
  },
});
