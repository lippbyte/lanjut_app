import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ragamPeristiwa, type NadaPeristiwa } from '../../../lib/riwayatPerjalanan';
import { garis, radius, ruang, ukuran } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Teks } from '../../v2';

/**
 * Garis waktu terpadu (UX Refinement 02): satu rel di kiri, satu simpul berikon per peristiwa, tanggal kecil di atas
 * kalimatnya. Dipakai Jejak Waktu ("Perkembangan terbaru") dan Jalur Saya ("Perjalananmu") supaya riwayat terbaca
 * sama di kedua tempat. Ikon dan warna simpul hanya penanda jenis (dekoratif, disembunyikan dari pembaca layar);
 * maknanya tetap ada di kalimat. Tanpa kotak, tanpa garis pemisah antarbaris: rel itu sendiri yang menyambungkan.
 * Rel memakai `garisHalus` (dekoratif, seperti pemisah lain): garis yang lebih tegas dari simpulnya menarik mata
 * dari kalimat, padahal rel hanya menyambungkan.
 */
export type ButirGarisWaktu = {
  id: string;
  teks: string;
  tanggal: string;
  /** Jenis peristiwa server (`langkah_selesai`, `jalur_dipilih`, dst.). Tanpa jenis: simpul netral. */
  jenis?: string | null;
  jalurId?: string | null;
};

const SIMPUL = ruang.r3 + ruang.r1 / 2; // 28
const IKON_SIMPUL = ukuran.ikonCentang; // 16

export function GarisWaktuV2({ butir }: { butir: readonly ButirGarisWaktu[] }) {
  return (
    <View style={s.daftar} role="list">
      {butir.map((item, indeks) => (
        <BarisGarisWaktu key={item.id} item={item} terakhir={indeks === butir.length - 1} />
      ))}
    </View>
  );
}

function BarisGarisWaktu({ item, terakhir }: { item: ButirGarisWaktu; terakhir: boolean }) {
  const { warna } = useTemaV2();
  const ragam = ragamPeristiwa(item.jenis, item.jalurId);
  const nada: Record<NadaPeristiwa, { latar: string; isi: string }> = {
    aksen: { latar: warna.permukaanLembut, isi: warna.aksen },
    sukses: { latar: warna.suksesLatar, isi: warna.sukses },
    netral: { latar: warna.permukaanLembut, isi: warna.teksSekunder },
  };
  const { latar, isi } = nada[ragam.nada];

  return (
    <View style={s.baris} role="listitem">
      <View style={s.rel}>
        <View
          style={StyleSheet.flatten([s.simpul, { backgroundColor: latar }])}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          aria-hidden
        >
          <Ikon nama={ragam.ikon} ukuran={IKON_SIMPUL} warna={isi} />
        </View>
        {!terakhir ? <View style={StyleSheet.flatten([s.penghubung, { backgroundColor: warna.garisHalus }])} /> : null}
      </View>
      <View style={StyleSheet.flatten([s.isi, !terakhir && s.jeda])}>
        <Teks varian="keterangan" warna="teksSekunder">
          {item.tanggal}
        </Teks>
        <Teks varian="badanKecil">{item.teks}</Teks>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  daftar: {},
  baris: { flexDirection: 'row', gap: ruang.r2 },
  rel: { alignItems: 'center', width: SIMPUL },
  simpul: {
    width: SIMPUL,
    height: SIMPUL,
    borderRadius: radius.pil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  penghubung: { flex: 1, width: garis.fokus, marginVertical: ruang.r1 / 2 },
  isi: { flex: 1, minWidth: 0, gap: ruang.r1 / 2, paddingTop: ruang.r1 / 2 },
  jeda: { paddingBottom: ruang.r2 },
});
