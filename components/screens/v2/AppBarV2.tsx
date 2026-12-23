import React, { useLayoutEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, View } from 'react-native';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { TEKS_ARAH_SAYA } from '../../../lib/arahSaya';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { elevasi, garis, gerak, radius, ruang, tataLetak, tipografi, ukuran } from '../../../theme/v2';
import { GayaHurufV1, useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Sentuh, Teks } from '../../v2';
import { wordmarkUntukMode } from '../../v2/aset';
import { tandaiMasukSelesai, tandaiPindahHalaman } from './MasukHalaman';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const GUTTER = ruang.r2 + ruang.r1 / 2; // 20 pt, sama dengan v1
const SKALA_TEKAN = 0.97;

/** Tinggi app bar tanpa baris judul anak: dipakai kepala Arah Saya yang berada di bawah app bar transparan. */
export const tinggiAppBar = (atas: number) => atas + ruang.r1 + ukuran.sentuhMin + ruang.r1;

/**
 * App bar mobile bergaya v1 (restore v1, 15 Des 2026): wordmark kiri, profil kanan di atas biru muda; halaman
 * anak mendapat baris judul putih dengan tombol kembali di bawahnya (.pagebar v1). Tanpa maskot (keputusan PO
 * 15 Des 2026, redesain 01B): satu-satunya maskot pendamping ada di kepala Arah Saya.
 * `menyatu` (Arah Saya): melayang transparan di atas langit, wordmark di tengah seperti acuan; setelah halaman
 * digulir (`tergulir`) berlatar warna ujung atas langit supaya isi tidak menabrak wordmark.
 * Wordmark putih di atas biru muda adalah apa adanya v1; logo dikecualikan dari ambang kontras teks.
 */
export function AppBarV2({
  top,
  judulAnak,
  menyatu,
  ringkas = false,
  tergulir = false,
  diAreaAkun,
  labelAkun,
  onAkun,
  onKembali,
}: {
  top: number;
  judulAnak: string | null | undefined;
  menyatu: boolean;
  ringkas?: boolean;
  tergulir?: boolean;
  diAreaAkun: boolean;
  labelAkun: string;
  onAkun: () => void;
  onKembali: () => void;
}) {
  const { mode, warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const boleh = gerakBoleh(kurangiGerak);
  const satuBaris = menyatu || ringkas;
  return (
    <GayaHurufV1>
      <View
        role={Platform.OS === 'web' ? ('banner' as any) : undefined}
        style={[
          s.bar,
          { backgroundColor: warna.kepalaAtas, paddingTop: top + ruang.r1 },
          !menyatu && [s.barGaris, { borderBottomColor: warna.garisHalus }],
          ringkas && { backgroundColor: warna.kepalaBerandaAtas, ...elevasi.datar },
          menyatu && [s.barMelayang, { backgroundColor: tergulir ? warna.kepalaBerandaAtas : warna.transparan }],
        ]}
      >
        <View style={[s.baris, satuBaris && s.barisTengah]}>
          {/* Halaman anak berlangit (Tulis Tujuan): kembali sebagai tombol bundar di kiri; judulnya h1 di kepala langit. */}
          {satuBaris && judulAnak ? (
            <Sentuh
              peran="button"
              label={TEKS_ARAH_SAYA.kembali}
              onPress={onKembali}
              tekan="ikon"
              gaya={() => [s.sasaran, s.kembaliKiri]}
            >
              <View style={[s.cakram, { backgroundColor: warna.halaman }]}>
                <Ikon nama="kembali" ukuran={ukuran.ikon} warna={warna.aksen} />
              </View>
            </Sentuh>
          ) : null}
          {/* UX Refinement 02: wordmark transparan tanpa kapsul. Mode terang memakai varian turunan [USULAN VARIAN, perlu persetujuan brand/PO]; mode gelap aset resmi putih. */}
          <Image
            source={wordmarkUntukMode(mode)}
            style={s.wordmark}
            resizeMode="contain"
            accessibilityLabel="LANJUT"
          />
          <Sentuh
            peran="link"
            label={labelAkun}
            saatIni={diAreaAkun}
            onPress={onAkun}
            tekan="ikon"
            lapisan={diAreaAkun ? 'padaAksen' : 'aksen'}
            gaya={() => [s.sasaran, satuBaris ? s.profilKanan : s.profilBaris]}
          >
            {/* Cakram terlihat 40 pt di dalam area sentuh 48: tepi kanan cakram sejajar dengan tepi isi halaman. */}
            <View style={[s.cakram, { backgroundColor: diAreaAkun ? warna.aksen : warna.halaman }]}>
              <Ikon
                nama="profil"
                ukuran={ukuran.ikon}
                warna={diAreaAkun ? warna.teksPadaAksen : warna.aksen}
                bobot={diAreaAkun ? 'fill' : 'regular'}
              />
            </View>
          </Sentuh>
        </View>
      </View>

      {judulAnak && !satuBaris ? (
        <View style={[s.barHalaman, { backgroundColor: warna.halaman, borderBottomColor: warna.garisHalus }]}>
          <View style={s.barisHalaman}>
            <Sentuh
              peran="button"
              label={TEKS_ARAH_SAYA.kembali}
              onPress={onKembali}
              tekan="ikon"
              gaya={() => s.kembali}
            >
              <Ikon nama="kembali" ukuran={ukuran.ikon} warna={warna.teks} />
            </Sentuh>
            <Teks varian="label" baris={1} gaya={s.judulHalaman}>
              {judulAnak}
            </Teks>
          </View>
        </View>
      ) : null}
    </GayaHurufV1>
  );
}

/** Selisih bingkai yang masih dianggap sehat (sedikit di atas 16,7 ms); lebih dari itu berarti bingkai itu berat. */
const BINGKAI_SEHAT = 26;
/** Paling lama menunggu bingkai sehat sebelum animasi dimulai juga. */
const MAKS_TUNGGU_BINGKAI = 8;

/**
 * Menyiapkan masuknya isi halaman setiap rute berganti; nilai 0 ke 1, mati bila gerak dikurangi. Dua hal supaya
 * masuknya mulus:
 * 1. Berjalan sebagai layout effect: nilai kembali ke 0 sebelum lukisan pertama rute baru, jadi isi tidak sempat tampak
 *    penuh lalu berkedip hilang.
 * 2. Jam animasi baru mulai sesudah bingkai berat pertama (render, tata letak, dekode gambar rute baru) lewat. Bila
 *    dimulai di tengahnya, animasi 200 ms sudah terpakai 150 ms saat bingkai berikutnya tiba, jadi isi hanya melompat.
 * Nilainya tidak dipakai memudarkan seluruh layar; lihat MasukHalaman (lembar halaman saja yang masuk).
 */
export function useTransisiHalaman(kunci: string): Animated.Value {
  const kurangiGerak = useKurangiGerak();
  const nilai = useRef(new Animated.Value(1)).current;
  useLayoutEffect(() => {
    if (!gerakBoleh(kurangiGerak)) {
      nilai.setValue(1);
      tandaiMasukSelesai();
      return;
    }
    tandaiPindahHalaman();
    nilai.setValue(0);
    const anim = Animated.timing(nilai, {
      toValue: 1,
      duration: gerak.durasi.standar,
      easing: Easing.bezier(x1, y1, x2, y2),
      useNativeDriver: NATIVE,
    });
    let batal = false;
    let id = 0;
    let terakhir = 0;
    let hitung = 0;
    const tunggu = (kini: number) => {
      if (batal) return;
      const selisih = terakhir ? kini - terakhir : 0;
      terakhir = kini;
      hitung += 1;
      if ((hitung >= 2 && selisih <= BINGKAI_SEHAT) || hitung >= MAKS_TUNGGU_BINGKAI) {
        anim.start(() => tandaiMasukSelesai());
        return;
      }
      id = requestAnimationFrame(tunggu);
    };
    id = requestAnimationFrame(tunggu);
    return () => {
      batal = true;
      cancelAnimationFrame(id);
      anim.stop();
    };
    // Hanya saat layar atau tab berganti.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);
  return nilai;
}

const s = StyleSheet.create({
  bar: { paddingBottom: ruang.r1, paddingHorizontal: GUTTER },
  barGaris: { borderBottomWidth: garis.tipis, ...elevasi.angkat, zIndex: 2 },
  barMelayang: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  barisTengah: { justifyContent: 'center' },
  // Area sentuh 48 pt dengan cakram 40 pt di dalamnya: ikon tampak ringan, jari tetap punya sasaran penuh.
  profilKanan: { position: 'absolute', right: -ruang.r1 / 2 },
  profilBaris: { marginRight: -ruang.r1 / 2 },
  kembaliKiri: { position: 'absolute', left: -ruang.r1 / 2, zIndex: 1 },
  sasaran: {
    width: ukuran.sentuhMin,
    height: ukuran.sentuhMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cakram: {
    width: ukuran.halo,
    height: ukuran.halo,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  baris: {
    minHeight: ukuran.sentuhMin,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  // Tanpa kapsul wordmark tampil langsung di atas langit: sedikit lebih besar dari v1 (93 x 32) supaya bobot mereknya cukup.
  wordmark: { height: ukuran.ikonBesar + ruang.r1, width: ukuran.lingkaranIkon + ukuran.ikonBesar + ruang.r2 + ruang.r1 },
  barHalaman: { borderBottomWidth: garis.tipis, paddingHorizontal: GUTTER, paddingVertical: ruang.r1 / 2 },
  barisHalaman: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r1,
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  kembali: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pil,
    marginLeft: -ruang.r1 - ruang.r1 / 2,
  },
  judulHalaman: { flex: 1, ...tipografi.h2 },
});
