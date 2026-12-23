import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../../lib/kurangiGerak';
import { garis, gerak, radius, ruang, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon } from '../../v2';

/**
 * Jejak progres (UX Refinement 02). Kemajuan digambar sebagai jalan setapak dari titik awal ke bendera tujuan, satu
 * simpul per langkah: simpul selesai berisi centang, simpul berikutnya diberi jejak kaki kelinci, sisanya cincin
 * kosong. Menggantikan batang tipis yang tidak berkata apa-apa. Murni gambar: nilai tetap dibacakan lewat label
 * teks pembungkusnya (`BilahProgres`), jadi seluruhnya disembunyikan dari pembaca layar.
 *
 * - Sampai `MAKS_SIMPUL` langkah: satu simpul per langkah. Lebih banyak: satu garis dengan penanda posisi.
 * - Tanpa langkah (`total` 0): jalan kosong menuju bendera ("belum ada tujuan atau langkah").
 * - Gerak hanya saat jumlah selesai berubah sesudah terpasang (garis terisi, simpul muncul membesar dari 0,6) atau
 *   sekali untuk simpul terbaru bila `rayakan` (kembali ke layar sesudah menyelesaikan langkah). Seketika bila
 *   "Kurangi gerakan" menyala. Tidak ada gerak berulang.
 * - Bendera berganti ke bentuk terisi dan hijau (`sukses`) hanya bila SEMUA langkah selesai. Itu tanda jalan setapaknya
 *   tuntas, bukan klaim bahwa tujuannya tercapai (tujuan bisa butuh langkah lain); kabarnya tetap teks di sekitarnya.
 */
export const MAKS_SIMPUL = 7;

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const KURVA = Easing.bezier(x1, y1, x2, y2);
const SIMPUL = ruang.r3; // 24
const TITIK = ruang.r1 + garis.fokus; // 10
const JALUR = ruang.r1 / 2; // 4
const IKON_CENTANG = ukuran.ikonCentang - garis.fokus; // 14
const IKON_JEJAK = ukuran.ikonCentang - ruang.r1 / 2; // 12
const SKALA_AWAL = 0.6;
/** Simpul terbaru baru muncul sesudah halaman tenang, supaya terlihat sebagai kabar, bukan bagian dari muatan awal. */
const JEDA_RAYAKAN = gerak.durasi.lambat;

/** Bilangan bulat 0..maks dari nilai apa pun (NaN, negatif, pecahan). */
const jepit = (n: number, maks: number) => Math.min(Math.max(0, Math.floor(Number.isFinite(n) ? n : 0)), maks);

/**
 * 0..1 mengikuti `nilai`. Tidak bergerak saat pertama dipasang kecuali `dariKosong` (rayakan); sesudahnya setiap
 * perubahan dianimasikan. Seketika bila gerak tidak diizinkan.
 */
function useIsi(nilai: boolean, dariKosong: boolean, boleh: boolean, native: boolean) {
  const awal = nilai && !(dariKosong && boleh) ? 1 : 0;
  const anim = useRef(new Animated.Value(awal)).current;
  const terakhir = useRef(awal);
  const pertama = useRef(true);
  useEffect(() => {
    const target = nilai ? 1 : 0;
    const jeda = pertama.current && dariKosong && nilai ? JEDA_RAYAKAN : 0;
    pertama.current = false;
    if (!boleh) {
      anim.setValue(target);
      terakhir.current = target;
      return;
    }
    if (terakhir.current === target && jeda === 0) return;
    terakhir.current = target;
    const a = Animated.timing(anim, {
      toValue: target,
      duration: nilai ? gerak.durasi.lambat : gerak.durasi.cepat,
      delay: jeda,
      easing: KURVA,
      useNativeDriver: native,
    });
    a.start();
    return () => a.stop();
  }, [nilai, dariKosong, boleh, native, anim]);
  return anim;
}

function Segmen({ terisi, dariKosong, boleh }: { terisi: boolean; dariKosong: boolean; boleh: boolean }) {
  const { warna } = useTemaV2();
  const isi = useIsi(terisi, dariKosong, boleh, false); // lebar: hanya lewat JS
  return (
    <View style={[s.segmen, { backgroundColor: warna.kerangka }]}>
      <Animated.View
        style={[s.segmenIsi, { backgroundColor: warna.aksen, width: isi.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
      />
    </View>
  );
}

type JenisSimpul = 'selesai' | 'berikut' | 'nanti';

function Simpul({ jenis, dariKosong, boleh }: { jenis: JenisSimpul; dariKosong: boolean; boleh: boolean }) {
  const { warna } = useTemaV2();
  const isi = useIsi(jenis === 'selesai', dariKosong, boleh, NATIVE);
  return (
    <View style={s.simpul}>
      <View style={[s.cincin, { borderColor: jenis === 'berikut' ? warna.aksen : warna.kerangka, backgroundColor: warna.halaman }]}>
        {jenis === 'berikut' ? <Ikon nama="jejak" ukuran={IKON_JEJAK} warna={warna.aksen} bobot="fill" /> : null}
      </View>
      <Animated.View
        style={[
          s.penuh,
          s.bulat,
          { backgroundColor: warna.aksen, opacity: isi, transform: [{ scale: isi.interpolate({ inputRange: [0, 1], outputRange: [SKALA_AWAL, 1] }) }] },
        ]}
      >
        <Ikon nama="centang" ukuran={IKON_CENTANG} warna={warna.teksPadaAksen} />
      </Animated.View>
    </View>
  );
}

/** Garis tunggal bersimpul penanda untuk jumlah langkah yang banyak; penanda dan isi bergerak bersama. */
function JejakPadat({ selesai, total, dariKosong, boleh }: { selesai: number; total: number; dariKosong: boolean; boleh: boolean }) {
  const { warna } = useTemaV2();
  const target = total > 0 ? selesai / total : 0;
  const anim = useRef(new Animated.Value(dariKosong && boleh ? 0 : target)).current;
  useEffect(() => {
    if (!boleh) {
      anim.setValue(target);
      return;
    }
    const a = Animated.timing(anim, {
      toValue: target,
      duration: gerak.durasi.lambat,
      delay: dariKosong ? JEDA_RAYAKAN : 0,
      easing: KURVA,
      useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
    // `dariKosong` hanya berlaku untuk perubahan pertama.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, boleh, anim]);
  const posisi = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View style={s.padat}>
      <View style={[s.lintasanPadat, { backgroundColor: warna.kerangka }]} />
      <Animated.View style={[s.isiPadat, { backgroundColor: warna.aksen, width: posisi }]} />
      <Animated.View style={[s.penanda, { left: posisi }]}>
        <View style={[s.cincin, { borderColor: warna.aksen, backgroundColor: warna.halaman }]}>
          <Ikon nama="jejak" ukuran={IKON_JEJAK} warna={warna.aksen} bobot="fill" />
        </View>
      </Animated.View>
    </View>
  );
}

export function JejakProgres({ selesai, total, rayakan = false }: { selesai: number; total: number; rayakan?: boolean }) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const boleh = gerakBoleh(kurangiGerak);
  const n = jepit(total, Number.MAX_SAFE_INTEGER);
  const sudah = jepit(selesai, n);
  const tuntas = n > 0 && sudah >= n;
  const bendera = <Ikon nama="bendera" ukuran={SIMPUL} warna={tuntas ? warna.sukses : warna.aksen} bobot={tuntas ? 'fill' : 'regular'} />;

  return (
    <View
      style={s.baris}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden={Platform.OS === 'web' ? true : undefined}
    >
      <View style={[s.titik, { backgroundColor: warna.aksen }]} />
      {n === 0 ? (
        <Segmen terisi={false} dariKosong={false} boleh={boleh} />
      ) : n > MAKS_SIMPUL ? (
        <JejakPadat selesai={sudah} total={n} dariKosong={rayakan} boleh={boleh} />
      ) : (
        Array.from({ length: n }, (_, i) => {
          const nomor = i + 1;
          const jenis: JenisSimpul = nomor <= sudah ? 'selesai' : nomor === sudah + 1 ? 'berikut' : 'nanti';
          // Hanya simpul terbaru yang selesai yang dirayakan (dan garis menuju ke sana).
          const baru = rayakan && nomor === sudah;
          return (
            <React.Fragment key={nomor}>
              <Segmen terisi={nomor <= sudah} dariKosong={baru} boleh={boleh} />
              <Simpul jenis={jenis} dariKosong={baru} boleh={boleh} />
            </React.Fragment>
          );
        })
      )}
      {n > 0 && n <= MAKS_SIMPUL ? <Segmen terisi={false} dariKosong={false} boleh={boleh} /> : null}
      {n > MAKS_SIMPUL ? <View style={s.ruangBendera} /> : null}
      {bendera}
    </View>
  );
}

const s = StyleSheet.create({
  baris: { flexDirection: 'row', alignItems: 'center', minHeight: SIMPUL },
  titik: { width: TITIK, height: TITIK, borderRadius: radius.pil },
  segmen: { flex: 1, minWidth: ruang.r1, height: JALUR, borderRadius: radius.pil, overflow: 'hidden' },
  segmenIsi: { height: JALUR, borderRadius: radius.pil },
  simpul: { width: SIMPUL, height: SIMPUL },
  cincin: {
    width: SIMPUL,
    height: SIMPUL,
    borderRadius: radius.pil,
    borderWidth: garis.fokus,
    alignItems: 'center',
    justifyContent: 'center',
  },
  penuh: { ...StyleSheet.absoluteFill },
  bulat: { borderRadius: radius.pil, alignItems: 'center', justifyContent: 'center' },
  padat: { flex: 1, height: SIMPUL, marginHorizontal: SIMPUL / 2, justifyContent: 'center' },
  lintasanPadat: { position: 'absolute', left: 0, right: 0, height: JALUR, borderRadius: radius.pil },
  isiPadat: { position: 'absolute', left: 0, height: JALUR, borderRadius: radius.pil },
  penanda: { position: 'absolute', top: 0, marginLeft: -SIMPUL / 2, width: SIMPUL, height: SIMPUL },
  ruangBendera: { width: 0 },
});
