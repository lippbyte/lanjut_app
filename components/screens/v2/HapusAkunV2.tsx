import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { useHapusAkun, useKirimKodeHapus } from '../../../hooks/useDataAkun';
import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import {
  TEKS_AKUN_PRIVASI_V2 as T,
  YANG_IKUT_TERHAPUS_V2,
  bisaPakaiKodeEmail,
  pesanGalatHapusV2,
  siapHapus,
  type MetodeKonfirmasi,
} from '../../../lib/akunPrivasiV2';
import { useSesi } from '../../../providers/AuthProvider';
import { elevasi, garis, keluargaHuruf, radius, ruang, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Isian, PesanStatus, Sentuh, Teks, Tombol, type RefTeksIsian } from '../../v2';

const PERILAKU_PAPAN_KETIK = Platform.OS === 'ios' ? 'padding' : undefined;

/**
 * Layar konfirmasi hapus akun v2 (`/hapus-akun`, LANJUT_037, di balik EXPO_PUBLIC_NAVIGASI_V2
 * bersama EXPO_PUBLIC_KELOLA_DATA_AKUN).
 *
 * - Mempertahankan persis alur keamanan & kontrak API v1 (`useHapusAkun` → `DELETE /pengguna/saya`
 *   dengan `penegasan: 'HAPUS AKUN SAYA'` + konfirmasi identitas ulang, lalu `selesaiHapusAkun()`).
 * - Tidak mengirim permintaan apa pun sebelum kotak paham dicentang DAN identitas ulang terisi.
 * - Tenang, jujur, tanpa membujuk atau menakut-nakuti; tanda bahaya tertulis + ikon waspada.
 */
export function HapusAkunV2() {
  const { pengguna } = useSesi();
  const { pakaiSidebar } = useResponsifV2();
  const router = useRouter();
  const { mode, warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const hapus = useHapusAkun();
  const kirimKode = useKirimKodeHapus();
  const [paham, setPaham] = useState(false);
  const [metode, setMetode] = useState<MetodeKonfirmasi>('sandi');
  const [kataSandi, setKataSandi] = useState('');
  const [kodeEmail, setKodeEmail] = useState('');
  const [belumLengkap, setBelumLengkap] = useState(false);
  const [pengumumanStatus, setPengumumanStatus] = useState('');
  const sandiRef = useRef<RefTeksIsian | null>(null);
  const kodeRef = useRef<RefTeksIsian | null>(null);

  useEffect(() => {
    if (!hapus.isError) return;
    if (metode === 'sandi' && hapus.error.kode === 'KREDENSIAL_SALAH') {
      sandiRef.current?.focus?.();
    } else if (metode === 'kode' && (hapus.error.kode === 'KODE_SALAH' || hapus.error.kode === 'KODE_KEDALUWARSA')) {
      kodeRef.current?.focus?.();
    }
  }, [hapus.isError, hapus.error?.kode, metode]);

  useEffect(() => {
    if (kirimKode.isSuccess) setPengumumanStatus(T.kodeTerkirim);
  }, [kirimKode.isSuccess]);

  if (!pengguna) return null;

  const bayangan = mode === 'terang' ? elevasi.angkat : elevasi.datar;
  const kembali = () => (router.canGoBack() ? router.back() : router.replace('/akun' as any));
  const alihMetode = (baru: MetodeKonfirmasi) => {
    setMetode(baru);
    setBelumLengkap(false);
    hapus.reset();
    setPengumumanStatus(baru === 'kode' ? T.alihKeKode : T.alihKeSandi);
  };

  const fokusMedanGalat = () => {
    if (!paham) {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const cb = document.getElementById('centang-paham-hapus');
        if (cb instanceof HTMLElement && typeof cb.focus === 'function') {
          cb.focus({ preventScroll: true });
        }
      }
      return;
    }
    if (metode === 'sandi' && !kataSandi.trim()) {
      sandiRef.current?.focus?.();
    } else if (metode === 'kode' && kodeEmail.trim().length < 6) {
      kodeRef.current?.focus?.();
    }
  };

  const kirim = () => {
    if (!siapHapus({ paham, metode, kataSandi, kodeEmail })) {
      setBelumLengkap(true);
      return;
    }
    setBelumLengkap(false);
    hapus.mutate({ metode, kataSandi, kodeEmail });
  };

  const tekanHapus = () => {
    if (!siapHapus({ paham, metode, kataSandi, kodeEmail })) {
      fokusMedanGalat();
    }
    kirim();
  };

  const galatPaham = belumLengkap && !paham;
  const galatSandi =
    (belumLengkap && metode === 'sandi' && !kataSandi.trim() ? T.galatSandiKosong : undefined) ??
    (hapus.isError && metode === 'sandi' && hapus.error.kode === 'KREDENSIAL_SALAH'
      ? pesanGalatHapusV2(hapus.error.kode)
      : undefined);
  const galatKode =
    (belumLengkap && metode === 'kode' && kodeEmail.trim().length < 6 ? T.galatKodeKosong : undefined) ??
    (hapus.isError && metode === 'kode' && (hapus.error.kode === 'KODE_SALAH' || hapus.error.kode === 'KODE_KEDALUWARSA')
      ? pesanGalatHapusV2(hapus.error.kode)
      : undefined);

  return (
    <KeyboardAvoidingView behavior={PERILAKU_PAPAN_KETIK} style={pakaiSidebar ? s.wadahDesktop : s.wadah}>
      {Platform.OS === 'web' ? (
        <View
          nativeID="status-hapus-akun"
          style={s.srOnlyWeb}
          accessibilityLiveRegion="polite"
          {...({ tabIndex: -1, role: 'status', 'aria-live': 'polite' } as any)}
        >
          <Teks varian="keterangan">{pengumumanStatus}</Teks>
        </View>
      ) : null}

      <View style={s.kepala}>
        <View style={s.barisPeringatan}>
          <Ikon nama="waspada" ukuran={ukuran.ikon} warna={warna.galat} />
          <Teks varian="keterangan" warna="galat" gaya={s.teksTebal}>
            {T.tidakBisaBatal}
          </Teks>
        </View>
        <Teks varian="h1">{T.kartuHapus}</Teks>
      </View>

      {/* Ringkasan hal yang ikut terhapus */}
      <View
        style={StyleSheet.flatten([
          s.kartu,
          bayangan,
          { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
        ])}
      >
        <Teks varian="h2">{T.judulHilang}</Teks>
        <View style={s.daftar}>
          {YANG_IKUT_TERHAPUS_V2.map((butir) => (
            <View key={butir} style={s.barisButirDaftar}>
              <Teks varian="badanKecil" warna="teksSekunder">
                {'•'}
              </Teks>
              <View style={s.fleks}>
                <Teks varian="badanKecil" warna="teksSekunder">
                  {butir}
                </Teks>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Penegasan eksplisit & identitas ulang */}
      <View
        style={StyleSheet.flatten([
          s.kartu,
          bayangan,
          { backgroundColor: warna.permukaan, borderColor: warna.garisHalus },
        ])}
      >
        <View style={s.blokPaham}>
          <Sentuh
            nativeID="centang-paham-hapus"
            peran="checkbox"
            label={T.paham}
            dicentang={paham}
            tidakSah={galatPaham}
            dijelaskanOleh={galatPaham ? 'galat-paham-hapus' : undefined}
            onPress={() => {
              setPaham((v) => !v);
              setBelumLengkap(false);
            }}
            gaya={({ ditekan, hover }) => [
              s.barisCentang,
              {
                backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.transparan,
                borderColor: galatPaham ? warna.galat : warna.transparan,
              },
            ]}
          >
            <View
              style={StyleSheet.flatten([
                s.kotakCentang,
                {
                  borderColor: paham ? warna.aksen : galatPaham ? warna.galat : warna.garisKontrol,
                  backgroundColor: paham ? warna.aksen : warna.halaman,
                },
              ])}
            >
              {paham ? <Ikon nama="centang" ukuran={ukuran.ikon} warna={warna.teksPadaAksen} /> : null}
            </View>
            <View style={s.fleks}>
              <Teks varian="badanKecil">{T.paham}</Teks>
            </View>
          </Sentuh>
          {galatPaham ? (
            <View nativeID="galat-paham-hapus">
              <PesanStatus jenis="galat">{T.galatPaham}</PesanStatus>
            </View>
          ) : null}
        </View>

        {metode === 'sandi' ? (
          <Isian
            label={T.labelSandi}
            wajib
            jenis="sandi"
            nilai={kataSandi}
            galat={galatSandi}
            inputRef={sandiRef}
            onUbah={(v) => {
              setKataSandi(v);
              setBelumLengkap(false);
              if (hapus.isError) hapus.reset();
            }}
            onKirim={tekanHapus}
            kunciKirim="done"
          />
        ) : (
          <View style={s.blokKode}>
            <Tombol
              varian="sekunder"
              label={kirimKode.isPending ? T.kirimKodeProses : kirimKode.isSuccess ? T.kirimKodeLagi : T.kirimKode}
              memuat={kirimKode.isPending}
              penuh
              onPress={() => kirimKode.mutate()}
            />
            {kirimKode.isSuccess ? <PesanStatus jenis="sukses">{T.kodeTerkirim}</PesanStatus> : null}
            {kirimKode.isError ? (
              <PesanStatus jenis="galat" berlatar>
                {pesanGalatHapusV2(kirimKode.error.kode)}
              </PesanStatus>
            ) : null}
            <Isian
              label={T.labelKode}
              wajib
              jenis="kode"
              nilai={kodeEmail}
              galat={galatKode}
              inputRef={kodeRef}
              onUbah={(v) => {
                setKodeEmail(v.replace(/\D/g, '').slice(0, 6));
                setBelumLengkap(false);
                if (hapus.isError) hapus.reset();
              }}
              onKirim={tekanHapus}
              kunciKirim="done"
            />
          </View>
        )}

        {bisaPakaiKodeEmail(pengguna) ? (
          <Tombol
            varian="teks"
            label={metode === 'sandi' ? T.alihKeKode : T.alihKeSandi}
            nonaktif={hapus.isPending}
            onPress={() => alihMetode(metode === 'sandi' ? 'kode' : 'sandi')}
          />
        ) : null}

        {belumLengkap && !galatPaham && !galatSandi && !galatKode ? (
          <PesanStatus jenis="galat" berlatar>
            {T.belumLengkap}
          </PesanStatus>
        ) : null}
        {hapus.isError && !galatSandi && !galatKode ? (
          <PesanStatus jenis="galat" berlatar>
            {pesanGalatHapusV2(hapus.error.kode)}
          </PesanStatus>
        ) : null}
      </View>

      {/* Aksi: Batal dulu, lalu pemisah dan tombol destruktif tenang di bawah */}
      <Tombol varian="sekunder" label={T.batal} penuh nonaktif={hapus.isPending} onPress={kembali} />

      <View style={StyleSheet.flatten([s.pemisahBahaya, { borderTopColor: warna.garisHalus }])}>
        <Sentuh
          peran="button"
          label={hapus.isPending ? T.tombolHapusProses : T.tombolHapus}
          sibuk={hapus.isPending}
          onPress={tekanHapus}
          gaya={({ ditekan, hover }) => [
            s.tombolBahaya,
            {
              backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.galatLatar,
              borderColor: warna.galat,
            },
          ]}
        >
          {hapus.isPending ? (
            <View
              aria-hidden={Platform.OS === 'web' ? true : undefined}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {kurangiGerak ? (
                <Teks varian="tombol" warna="galat">
                  …
                </Teks>
              ) : (
                <ActivityIndicator color={warna.galat} />
              )}
            </View>
          ) : (
            <Ikon nama="waspada" ukuran={ukuran.ikon} warna={warna.galat} />
          )}
          <Teks varian="tombol" warna="galat" rata="center">
            {hapus.isPending ? T.tombolHapusProses : T.tombolHapus}
          </Teks>
        </Sentuh>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  wadah: {
    paddingHorizontal: ruang.tepi,
    paddingTop: ruang.r2,
    paddingBottom: ruang.r5,
    gap: ruang.r2,
  },
  wadahDesktop: {
    paddingVertical: ruang.r4,
    gap: ruang.r3,
  },
  kepala: {
    gap: ruang.r1,
  },
  barisPeringatan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
  },
  teksTebal: {
    fontFamily: keluargaHuruf.badanTebal,
  },
  kartu: {
    padding: ruang.r3,
    borderRadius: radius.sedang,
    borderWidth: garis.tipis,
    gap: ruang.r2,
  },
  daftar: {
    gap: ruang.r1,
  },
  srOnlyWeb: {
    position: 'absolute',
    left: -9999,
    width: garis.tipis,
    height: garis.tipis,
    overflow: 'hidden',
  },
  barisButirDaftar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ruang.r1,
  },
  blokPaham: {
    gap: ruang.r1,
  },
  barisCentang: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r1,
    borderRadius: radius.kecil,
    borderWidth: garis.tipis,
  },
  kotakCentang: {
    width: ukuran.ikonBesar,
    height: ukuran.ikonBesar,
    borderRadius: radius.kecil,
    borderWidth: garis.tipis,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fleks: {
    flex: 1,
    minWidth: 0,
  },
  blokKode: {
    gap: ruang.r2,
  },
  pemisahBahaya: {
    paddingTop: ruang.r2,
    borderTopWidth: garis.tipis,
  },
  tombolBahaya: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ruang.r1,
    paddingVertical: ruang.r1,
    paddingHorizontal: ruang.r3,
    borderRadius: radius.pil,
    borderWidth: garis.tipis,
  },
});
