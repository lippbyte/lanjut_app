import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { TEKS_AKUN_PRIVASI_V2 } from '../../../lib/akunPrivasiV2';
import { TEKS_MODE_TAMPILAN, type OpsiModeTampilan } from '../../../lib/modeTampilan';
import { garis, keluargaHuruf, radius, ruang, ukuran, warnaGelap, warnaTerang } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Ikon, Sentuh, Teks } from '../../v2';

/** Dua permukaan pada pilihan sistem memperlihatkan kedua kemungkinan tanpa bergantung pada warna saja. */
function Pratinjau({ opsi }: { opsi: OpsiModeTampilan }) {
  const gelap = opsi.nilai === 'gelap';
  return (
    <View style={[s.contoh, { backgroundColor: gelap ? warnaGelap.halaman : warnaTerang.kepalaBerandaAtas }]}>
      {opsi.nilai === 'sistem' ? <View style={[s.separuh, { backgroundColor: warnaGelap.halaman }]} /> : null}
      <View style={[s.ikon, { backgroundColor: gelap ? warnaGelap.permukaan : warnaTerang.halaman }]}>
        <Ikon nama={opsi.ikon} warna={gelap ? warnaGelap.aksen : warnaTerang.aksen} bobot="fill" />
      </View>
    </View>
  );
}

/** Pilihan langsung berlaku di perangkat melalui provider yang sama dengan menu sebelumnya. */
export function PilihModeTampilanV2() {
  const { warna, pilihan, ubahPilihan, saklarAktif } = useTemaV2();
  const [pengumumanStatus, setPengumumanStatus] = useState('');
  const pilihanAwalRef = useRef(pilihan);
  const { fontScale, width } = useWindowDimensions();
  const bertumpuk = width < 350 || fontScale > 1.1;

  useEffect(() => {
    if (pilihan !== pilihanAwalRef.current) {
      pilihanAwalRef.current = pilihan;
      const label = TEKS_MODE_TAMPILAN.opsi.find((o) => o.nilai === pilihan)?.label;
      setPengumumanStatus(`${TEKS_AKUN_PRIVASI_V2.statusTemaBerubah} ${label}`);
    }
  }, [pilihan]);

  if (!saklarAktif) return null;

  return (
    <View style={s.bagian}>
      <Teks varian="h2">{TEKS_MODE_TAMPILAN.judul}</Teks>
      <Teks varian="badanKecil" warna="teksSekunder">{TEKS_MODE_TAMPILAN.ringkasan}</Teks>
      {Platform.OS === 'web' ? (
        <View nativeID="status-pilih-mode" style={s.srOnlyWeb} role="status" aria-live="polite">
          <Teks varian="keterangan">{pengumumanStatus}</Teks>
        </View>
      ) : null}
      <View
        style={[s.daftar, !bertumpuk && s.sejajar]}
        accessibilityRole="radiogroup"
        accessibilityLabel={TEKS_MODE_TAMPILAN.judul}
      >
        {TEKS_MODE_TAMPILAN.opsi.map((o) => {
          const aktif = pilihan === o.nilai;
          return (
            <Sentuh
              key={o.nilai}
              peran="radio"
              label={o.label}
              terpilih={aktif}
              dicentang={aktif}
              onPress={() => ubahPilihan(o.nilai)}
              gaya={({ ditekan, hover }) => [
                s.opsi,
                bertumpuk ? s.baris : s.kolom,
                {
                  backgroundColor: aktif || ditekan || hover ? warna.permukaanLembut : warna.halaman,
                  borderColor: aktif || hover ? warna.aksen : warna.garisKontrol,
                  borderWidth: aktif ? garis.fokus : garis.tipis,
                  padding: ruang.r1 - (aktif ? garis.fokus : garis.tipis),
                },
              ]}
            >
              <View style={bertumpuk ? s.contohBaris : s.lebar}>
                <Pratinjau opsi={o} />
              </View>
              <Teks
                varian="keterangan"
                rata={bertumpuk ? 'left' : 'center'}
                gaya={[bertumpuk ? s.kolom : s.lebar, aktif && s.labelAktif]}
              >
                {o.label}
              </Teks>
              <View style={[s.centang, !bertumpuk && s.sudut, aktif && { backgroundColor: warna.aksen }]}>
                {aktif ? <Ikon nama="centang" ukuran={ukuran.ikonCentang} warna={warna.teksPadaAksen} /> : null}
              </View>
            </Sentuh>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bagian: { gap: ruang.r1 },
  daftar: { gap: ruang.r1, paddingTop: ruang.r1 / 2 },
  sejajar: { flexDirection: 'row' },
  kolom: { flex: 1, minWidth: 0 },
  lebar: { width: '100%' },
  baris: { flexDirection: 'row' },
  srOnlyWeb: { position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' },
  opsi: { alignItems: 'center', gap: ruang.r1, borderRadius: radius.sedang },
  contohBaris: { width: ukuran.lingkaranIkon },
  contoh: { height: ukuran.sentuhMin, borderRadius: radius.kecil, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  separuh: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%' },
  ikon: { width: ukuran.ikonBesar, height: ukuran.ikonBesar, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pil },
  centang: { width: ruang.r3, height: ruang.r3, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pil },
  sudut: { position: 'absolute', top: ruang.r1 / 2, right: ruang.r1 / 2 },
  labelAktif: { fontFamily: keluargaHuruf.judulTebal },
});
