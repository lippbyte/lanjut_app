import React, { useEffect, useId, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import {
  NAMA_BULAN,
  TEKS_PEMILIH_TANGGAL as T,
  hariDalamBulan,
  rentangTahun,
  susunTanggalIso,
  uraiTanggalIso,
} from '../../lib/pemilihTanggal';
import { formatTanggal, hariIniWib } from '../../lib/linimasa';
import { garis, radius, ruang, ukuran } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';
import { Ikon } from './IkonV2';
import { PesanStatus } from './PesanStatus';
import { Sentuh } from './Sentuh';
import { Teks } from './Teks';
import { Tombol } from './Tombol';

/**
 * Pemilih tanggal v2: satu tombol berisi tanggal terpilih yang membuka panel Tahun, Bulan, Tanggal.
 * Tanpa dependensi dan tanpa Date lokal: nilai "YYYY-MM-DD" dirakit dari angka (lib/pemilihTanggal.ts),
 * jadi tidak ada pergeseran zona waktu. Nilai kosong ('') = tanggal tidak diisi; aksi `kosongkanLabel`
 * mengosongkannya. Semua kontrol berupa tombol ≥ 44 pt yang terbaca pembaca layar dan papan ketik.
 */
export function PemilihTanggal({
  label,
  petunjuk,
  nilai,
  onUbah,
  kosongkanLabel,
  galat,
  nonaktif = false,
}: {
  label: string;
  petunjuk?: string;
  nilai: string;
  onUbah: (iso: string) => void;
  kosongkanLabel: string;
  galat?: string;
  nonaktif?: boolean;
}) {
  const { warna } = useTemaV2();
  const idDasar = useId();
  const idPanel = `${idDasar}-panel`;
  const idPetunjuk = `${idDasar}-petunjuk`;
  const tahunIni = new Date(hariIniWib()).getUTCFullYear();
  const terpilih = uraiTanggalIso(nilai);
  const idPemicu = `${idDasar}-pemicu`;
  const [terbuka, setTerbuka] = useState(false);
  const fokusPemicuRef = useRef(false);
  // Panel yang menutup tidak boleh meninggalkan fokus papan ketik di udara: kembali ke tombol pemicu.
  useEffect(() => {
    if (terbuka || !fokusPemicuRef.current) return;
    fokusPemicuRef.current = false;
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.getElementById(idPemicu)?.focus({ preventScroll: true });
  }, [terbuka, idPemicu]);
  const tutup = () => {
    fokusPemicuRef.current = true;
    setTerbuka(false);
  };
  // Tahun dan bulan yang sedang dilihat; hari baru "jadi" saat satu tanggal diketuk.
  const [lihatTahun, setLihatTahun] = useState(terpilih?.tahun ?? tahunIni);
  const [lihatBulan, setLihatBulan] = useState(terpilih?.bulan ?? new Date(hariIniWib()).getUTCMonth() + 1);

  const { min, maks } = rentangTahun(tahunIni, terpilih?.tahun);
  const teksNilai = terpilih ? formatTanggal(susunTanggalIso(terpilih)) : T.belumDipilih;
  const jumlahHari = hariDalamBulan(lihatTahun, lihatBulan);
  const adaNilai = nilai.trim().length > 0;

  const buka = () => {
    if (!terbuka && terpilih) {
      setLihatTahun(terpilih.tahun);
      setLihatBulan(terpilih.bulan);
    }
    setTerbuka((v) => !v);
  };

  return (
    <View style={s.wadah}>
      <Teks varian="label" warna={nonaktif ? 'nonaktifTeks' : 'teks'}>
        {label}
      </Teks>
      {petunjuk ? (
        <Teks varian="keterangan" nativeID={idPetunjuk} warna={nonaktif ? 'nonaktifTeks' : 'teksSekunder'}>
          {petunjuk}
        </Teks>
      ) : null}

      <Sentuh
        peran="button"
        label={`${label}: ${teksNilai}`}
        terbuka={terbuka}
        nativeID={idPemicu}
        kontrole={idPanel}
        dijelaskanOleh={petunjuk ? idPetunjuk : undefined}
        nonaktif={nonaktif}
        onPress={buka}
        gaya={({ ditekan, hover }) => [
          s.pemicu,
          {
            backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.permukaan,
            borderColor: galat ? warna.galat : warna.garisKontrol,
          },
        ]}
      >
        <Ikon nama="waktu" ukuran={ukuran.ikon} warna={warna.teksSekunder} />
        <Teks varian="badan" warna={terpilih ? 'teks' : 'teksSekunder'} gaya={s.isiPemicu}>
          {teksNilai}
        </Teks>
        <Ikon nama={terbuka ? 'bawah' : 'panah'} ukuran={ukuran.ikon} warna={warna.teksSekunder} />
      </Sentuh>

      {galat ? <PesanStatus jenis="galat">{galat}</PesanStatus> : null}

      {terbuka ? (
        <View
          nativeID={idPanel}
          style={StyleSheet.flatten([s.panel, { backgroundColor: warna.permukaan, borderColor: warna.garisHalus }])}
        >
          <View style={s.kelompok}>
            <Teks varian="judulKecil">{T.tahun}</Teks>
            <View style={s.barisTahun}>
              <Sentuh
                peran="button"
                label={T.tahunSebelumnya}
                nonaktif={lihatTahun <= min}
                onPress={() => setLihatTahun((t) => Math.max(min, t - 1))}
                gaya={({ ditekan, hover }) => [s.langkahTahun, { borderColor: warna.garisKontrol, backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.permukaan }]}
              >
                <Ikon nama="kembali" ukuran={ukuran.ikon} warna={lihatTahun <= min ? warna.nonaktifTeks : warna.aksen} />
              </Sentuh>
              <View accessibilityLiveRegion="polite" aria-live="polite" style={s.nilaiTahun}>
                <Teks varian="judulKecil" angkaTabular>
                  {String(lihatTahun)}
                </Teks>
              </View>
              <Sentuh
                peran="button"
                label={T.tahunBerikutnya}
                nonaktif={lihatTahun >= maks}
                onPress={() => setLihatTahun((t) => Math.min(maks, t + 1))}
                gaya={({ ditekan, hover }) => [s.langkahTahun, { borderColor: warna.garisKontrol, backgroundColor: ditekan || hover ? warna.permukaanLembut : warna.permukaan }]}
              >
                <Ikon nama="panah" ukuran={ukuran.ikon} warna={lihatTahun >= maks ? warna.nonaktifTeks : warna.aksen} />
              </Sentuh>
            </View>
          </View>

          <View style={s.kelompok}>
            <Teks varian="judulKecil">{T.bulan}</Teks>
            <View style={s.grid} accessibilityRole="radiogroup">
              {NAMA_BULAN.map((nama, i) => (
                <KotakPilih
                  key={nama}
                  lebar="25%"
                  label={nama}
                  teks={nama.slice(0, 3)}
                  aktif={lihatBulan === i + 1}
                  onPilih={() => setLihatBulan(i + 1)}
                />
              ))}
            </View>
          </View>

          <View style={s.kelompok}>
            <Teks varian="judulKecil">{T.tanggal}</Teks>
            <View style={s.grid} accessibilityRole="radiogroup">
              {Array.from({ length: jumlahHari }, (_, i) => i + 1).map((hari) => {
                const iso = susunTanggalIso({ tahun: lihatTahun, bulan: lihatBulan, hari });
                return (
                  <KotakPilih
                    key={hari}
                    lebar="16.6667%"
                    label={formatTanggal(iso)}
                    teks={String(hari)}
                    aktif={nilai === iso}
                    onPilih={() => {
                      onUbah(iso);
                      tutup();
                    }}
                  />
                );
              })}
            </View>
          </View>

          <View style={s.aksi}>
            {adaNilai ? (
              <Tombol
                varian="teks"
                label={kosongkanLabel}
                onPress={() => {
                  onUbah('');
                  tutup();
                }}
              />
            ) : null}
            <Tombol varian="teks" label={T.tutup} onPress={tutup} />
          </View>
        </View>
      ) : adaNilai ? (
        <View style={s.aksiKiri}>
          <Tombol varian="teks" label={kosongkanLabel} onPress={() => onUbah('')} />
        </View>
      ) : null}
    </View>
  );
}

function KotakPilih({
  label,
  teks,
  aktif,
  lebar,
  onPilih,
}: {
  label: string;
  teks: string;
  aktif: boolean;
  lebar: `${number}%`;
  onPilih: () => void;
}) {
  const { warna } = useTemaV2();
  return (
    <View style={{ width: lebar, padding: ruang.r1 / 4 }}>
      <Sentuh
        peran="radio"
        label={label}
        terpilih={aktif}
        dicentang={aktif}
        onPress={onPilih}
        gaya={({ ditekan, hover }) => [
          s.kotak,
          {
            backgroundColor: aktif ? warna.aksen : ditekan || hover ? warna.permukaanLembut : warna.permukaan,
            borderColor: aktif ? warna.aksen : warna.garisKontrol,
          },
        ]}
      >
        <Teks varian="badanKecil" warna={aktif ? 'teksPadaAksen' : 'teks'} angkaTabular>
          {teks}
        </Teks>
      </Sentuh>
    </View>
  );
}

const s = StyleSheet.create({
  wadah: { gap: ruang.r1 },
  pemicu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ruang.r2,
    paddingHorizontal: ruang.r2,
    borderRadius: radius.kecil,
    borderWidth: garis.fokus,
  },
  isiPemicu: { flex: 1, minWidth: 0 },
  panel: { gap: ruang.r3, padding: ruang.r2, borderRadius: radius.sedang, borderWidth: garis.tipis },
  kelompok: { gap: ruang.r1 },
  barisTahun: { flexDirection: 'row', alignItems: 'center', gap: ruang.r2 },
  nilaiTahun: { minWidth: ukuran.sentuhMin * 2, alignItems: 'center' },
  langkahTahun: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.kecil,
    borderWidth: garis.tipis,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -ruang.r1 / 4 },
  kotak: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.kecil,
    borderWidth: garis.tipis,
  },
  aksi: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: ruang.r2 },
  aksiKiri: { flexDirection: 'row', justifyContent: 'flex-start' },
});
