import React, { useId, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useJejakWaktuV2 } from '../../../hooks/useJejakWaktuV2';
import {
  TEKS_JEJAK_WAKTU,
  adaJadwalAktif,
  keadaanKosongJejakWaktu,
  type ButirJejakWaktu,
} from '../../../lib/jejakWaktuV2';
import { STATUS_JADWAL_BERIKUTNYA } from '../../../lib/linimasa';
import { garis, keluargaHuruf, ruang } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { KeadaanGalat, Lipat, PanahLipat, PlaceholderMemuat, Sentuh, Teks, Tombol } from '../../v2';
import { GarisWaktuV2 } from './GarisWaktuV2';
import { GridResponsifV2 } from './GridResponsifV2';
import { HalamanLangit, IlustrasiKosong } from './HalamanLangit';

/**
 * Layar Jejak Waktu v2 (`/jejak-waktu`, LANJUT_032, diperbarui LANJUT_042, saklar EXPO_PUBLIC_NAVIGASI_V2).
 * - Mengelompokkan jadwal menjadi Segera, Berikutnya, dan Sudah lewat (terlipat bawaan).
 * - Bila tidak ada jadwal aktif (`segera` & `berikutnya` kosong), selalu menampilkan keadaan kosong jujur
 *   sesuai jenjang (tanggal periksa kelas 12 dibaca dari data, tidak ditulis tetap di komponen),
 *   sekalipun masih ada riwayat di bagian `Sudah lewat`.
 * - Jarak waktu ditampilkan sebagai angka hari statis tanpa pewaktu berdetak.
 * - Tenggat mendekat dibedakan lewat bobot huruf dan penanda teks "Segera", tanpa merah/oranye.
 * - Ilustrasi keadaan kosong mendampingi satu kelinci di kepala halaman.
 */
export function JejakWaktuV2() {
  const { warna } = useTemaV2();
  const router = useRouter();
  const data = useJejakWaktuV2();
  // `buka` datang dari kartu "Langkah berikutnya": rinciannya langsung terbuka.
  const { buka } = useLocalSearchParams<{ buka?: string }>();
  const [terbukaId, setTerbukaId] = useState<string | null>(buka ?? null);
  const [lewatTerbuka, setLewatTerbuka] = useState(false);
  // Perkembangan terbaru langsung terbuka: itu jejak nyata siswa dan paling banyak lima baris pendek.
  const [perjalananTerbuka, setPerjalananTerbuka] = useState(true);

  const alihRincian = (id: string) => setTerbukaId((kini) => (kini === id ? null : id));
  const keLangkah = () => router.push('/langkah-saya' as any);

  const labelLipatLewat = `${TEKS_JEJAK_WAKTU.sudahLewatJudul} (${data.jadwal.sudahLewat.length})`;
  const labelLipatPerjalanan = `${TEKS_JEJAK_WAKTU.perjalananJudul} (${data.perjalananTerbaru.length})`;
  const punyaJadwalAktif = adaJadwalAktif(data.jadwal);
  const kosong = keadaanKosongJejakWaktu(
    data.kelas,
    STATUS_JADWAL_BERIKUTNYA,
    data.jalurAktifIds,
    data.prodiImpian
  );

  return (
    <HalamanLangit judul={TEKS_JEJAK_WAKTU.judul} ringkasan={TEKS_JEJAK_WAKTU.ringkasan} pose="folder">

      {data.memuat ? (
        <View style={s.seksi}>
          <PlaceholderMemuat baris={2} label={TEKS_JEJAK_WAKTU.memuatLabel} />
          <PlaceholderMemuat baris={3} label={TEKS_JEJAK_WAKTU.memuatLabel} />
        </View>
      ) : data.galatJaringan ? (
        <KeadaanGalat
          judul={TEKS_JEJAK_WAKTU.galatJudul}
          pesan={TEKS_JEJAK_WAKTU.galatPesan}
          onCobaLagi={data.muatUlang}
        />
      ) : (
        <>
          {!punyaJadwalAktif ? (
            <View style={s.kosongBaris}>
              <IlustrasiKosong objek="kalenderChecklist" />
              <View style={s.kosongTeks}>
                <Teks varian="h2">{kosong.judul}</Teks>
                <Teks varian="badanKecil" warna="teksSekunder">
                  {kosong.teks}
                </Teks>
                {kosong.metaPeriksa ? (
                  <Teks varian="keterangan" warna="teksSekunder">
                    {kosong.metaPeriksa}
                  </Teks>
                ) : null}
                <View style={s.aksiKosong}>
                  <Tombol
                    varian="sekunder"
                    label={kosong.tombolLabel}
                    onPress={() => router.push(kosong.tombolHref as any)}
                  />
                </View>
              </View>
            </View>
          ) : null}

          {data.jadwal.segera.length > 0 ? (
            <View style={s.seksi}>
              <Teks varian="h2">{TEKS_JEJAK_WAKTU.segeraJudul}</Teks>
              <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
                {data.jadwal.segera.map((b) => (
                  <KartuButirWaktu
                    key={b.id}
                    butir={b}
                    segera
                    terbuka={terbukaId === b.id}
                    onTekan={() => alihRincian(b.id)}
                    onBukaLangkah={keLangkah}
                  />
                ))}
              </GridResponsifV2>
            </View>
          ) : null}

          {data.jadwal.berikutnya.length > 0 ? (
            <View style={s.seksi}>
              <Teks varian="h2">{TEKS_JEJAK_WAKTU.berikutnyaJudul}</Teks>
              <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
                {data.jadwal.berikutnya.map((b) => (
                  <KartuButirWaktu
                    key={b.id}
                    butir={b}
                    segera={false}
                    terbuka={terbukaId === b.id}
                    onTekan={() => alihRincian(b.id)}
                    onBukaLangkah={keLangkah}
                  />
                ))}
              </GridResponsifV2>
            </View>
          ) : null}

          {data.jadwal.sudahLewat.length > 0 ? (
            <View style={s.seksi}>
              <Sentuh
                peran="button"
                label={labelLipatLewat}
                terbuka={lewatTerbuka}
                kontrole="daftar-sudah-lewat-v2"
                onPress={() => setLewatTerbuka((v) => !v)}
                tekan="baris"
                gaya={() => [s.lipatTombol, { borderTopColor: warna.garisHalus }]}
              >
                <Teks varian="judulKecil" warna="teksSekunder" gaya={s.fleks}>
                  {labelLipatLewat}
                </Teks>
                <PanahLipat terbuka={lewatTerbuka} />
              </Sentuh>

              <Lipat terbuka={lewatTerbuka} nativeID="daftar-sudah-lewat-v2">
                <View>
                  <GridResponsifV2 maksKolom={2} jarak={ruang.r2}>
                    {data.jadwal.sudahLewat.map((b) => (
                      <KartuButirWaktu
                        key={b.id}
                        butir={b}
                        segera={false}
                        terbuka={terbukaId === b.id}
                        onTekan={() => alihRincian(b.id)}
                        onBukaLangkah={keLangkah}
                      />
                    ))}
                  </GridResponsifV2>
                </View>
              </Lipat>
            </View>
          ) : null}

          {data.perjalananTerbaru.length > 0 ? (
            <View style={s.seksi}>
              <Sentuh
                peran="button"
                label={labelLipatPerjalanan}
                terbuka={perjalananTerbuka}
                kontrole="daftar-perjalanan-waktu-v2"
                onPress={() => setPerjalananTerbuka((v) => !v)}
                tekan="baris"
                gaya={() => [s.lipatTombol, { borderTopColor: warna.garisHalus }]}
              >
                <Teks varian="judulKecil" warna="teksSekunder" gaya={s.fleks}>
                  {labelLipatPerjalanan}
                </Teks>
                <PanahLipat terbuka={perjalananTerbuka} />
              </Sentuh>

              <Lipat terbuka={perjalananTerbuka} nativeID="daftar-perjalanan-waktu-v2">
                <GarisWaktuV2 butir={data.perjalananTerbaru} />
              </Lipat>
            </View>
          ) : null}
        </>
      )}
    </HalamanLangit>
  );
}

/**
 * Satu butir jadwal sebagai baris terbuka (UX Refinement 02): satu garis tipis di atasnya, tanpa kotak, bayangan,
 * atau lencana berbingkai. "Segera" dibedakan oleh penanda teks beraksen dan jarak hari yang tebal, bukan oleh
 * bingkai. Rinciannya membuka lewat `Lipat` sehingga tinggi baris bergeser halus, bukan melompat.
 */
function KartuButirWaktu({
  butir,
  segera,
  terbuka,
  onTekan,
  onBukaLangkah,
}: {
  butir: ButirJejakWaktu;
  segera: boolean;
  terbuka: boolean;
  onTekan: () => void;
  onBukaLangkah: () => void;
}) {
  const { warna } = useTemaV2();
  const idRincian = useId();
  const labelSentuh = `${butir.judul}, ${butir.tanggalTampil}`;
  const petunjukSentuh = terbuka ? TEKS_JEJAK_WAKTU.tutupRincian : TEKS_JEJAK_WAKTU.lihatRincian;

  const metaRingkas = [
    butir.jenisLabel,
    butir.terverifikasi ? TEKS_JEJAK_WAKTU.labelTerverifikasi : null,
    butir.diperiksaTeks,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={StyleSheet.flatten([s.butir, { borderTopColor: warna.garisHalus }])}>
      <Sentuh
        peran="button"
        label={labelSentuh}
        petunjuk={petunjukSentuh}
        terbuka={terbuka}
        kontrole={idRincian}
        onPress={onTekan}
        tekan="baris"
        gaya={() => s.sentuhButir}
      >
        <View style={s.isiButir}>
          <View style={s.barisAtas}>
            <View style={s.barisLencana}>
              {segera ? (
                <Teks varian="keterangan" warna="aksen" gaya={s.teksTebal}>
                  {TEKS_JEJAK_WAKTU.lencanaSegera}
                </Teks>
              ) : null}
              <Teks varian="keterangan" warna="teksSekunder">
                {metaRingkas}
              </Teks>
            </View>
            {butir.jarakTeks ? (
              <Teks
                varian="keterangan"
                warna={segera ? 'aksen' : 'teksSekunder'}
                angkaTabular
                gaya={segera ? s.teksTebal : undefined}
              >
                {butir.jarakTeks}
              </Teks>
            ) : null}
          </View>

          <Teks varian={segera ? 'judulKecil' : 'badan'} warna="teks" gaya={segera ? undefined : s.teksTebal}>
            {butir.judul}
          </Teks>

          <Teks varian="badanKecil" warna="teksSekunder">
            {butir.tanggalTampil}
          </Teks>
        </View>

        <PanahLipat terbuka={terbuka} warnaIkon={segera ? 'aksen' : 'teksSekunder'} />
      </Sentuh>

      <Lipat terbuka={terbuka} nativeID={idRincian}>
        <View style={s.rincianWadah}>
          {butir.jalurSeleksi ? (
            <Teks varian="keterangan" warna="teksSekunder">
              {`${TEKS_JEJAK_WAKTU.awalanJalurSeleksi} ${butir.jalurSeleksi}`}
            </Teks>
          ) : null}
          {butir.sumberTeks ? (
            <Teks varian="keterangan" warna="teksSekunder">
              {`${TEKS_JEJAK_WAKTU.awalanSumber} ${butir.sumberTeks}`}
            </Teks>
          ) : null}
          {butir.catatanRincian ? (
            <Teks varian="badanKecil" warna="teks">
              {butir.catatanRincian}
            </Teks>
          ) : null}
          <View style={s.barisAksiRincian}>
            <Tombol varian="teks" label={TEKS_JEJAK_WAKTU.bukaLangkah} petunjuk={butir.judul} onPress={onBukaLangkah} />
          </View>
        </View>
      </Lipat>
    </View>
  );
}

const s = StyleSheet.create({
  seksi: {
    gap: ruang.r2,
  },
  fleks: {
    flex: 1,
    minWidth: 0,
  },
  teksTebal: {
    fontFamily: keluargaHuruf.badanTebal,
  },
  // Keadaan kosong tanpa bingkai: ilustrasi di kiri, kalimat di kanan, supaya tidak mendorong riwayat ke bawah layar.
  kosongBaris: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2, paddingVertical: ruang.r1 },
  kosongTeks: { flex: 1, minWidth: 0, gap: ruang.r1 },
  aksiKosong: { alignItems: 'center', maxWidth: '100%', alignSelf: 'flex-start', paddingTop: ruang.r1 },
  butir: {
    borderTopWidth: garis.tipis,
  },
  sentuhButir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r2,
  },
  isiButir: {
    flex: 1,
    minWidth: 0,
    gap: ruang.r1,
  },
  barisAtas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: ruang.r1,
  },
  barisLencana: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: ruang.r1,
    flex: 1,
    minWidth: 0,
  },
  rincianWadah: {
    paddingBottom: ruang.r2,
    gap: ruang.r1,
  },
  barisAksiRincian: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  // Pembuka-lipat: baris terbuka dengan satu garis tipis di atasnya, bukan kotak berbingkai.
  lipatTombol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingVertical: ruang.r1,
    borderTopWidth: garis.tipis,
  },
});
