import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import * as authApi from '../../../api/auth';
import type { DataDaftar } from '../../../api/auth';
import { ApiError } from '../../../api/client';
import { useAuth } from '../../../hooks/useAuth';
import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useProdi } from '../../../hooks/useProdi';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import {
  BELUM_PRODI,
  KELAS_PER_JENJANG,
  LANGKAH_MEDAN,
  TEKS_DAFTAR,
  TEKS_MASUK,
  TEKS_V1,
  bentukKirimanDaftar,
  indeksLangkahAman,
  langkahDaftar,
  nomorLangkahDaftar,
  periksaLangkah,
  type IsianDaftar,
  type Jenjang,
  type LangkahDaftar,
  type StatusUsia,
} from '../../../lib/alurMasukV2';
import { JENIS_SEKOLAH_MENENGAH, LABEL_JENIS_SEKOLAH, type JenisSekolahMenengah, type Kelas } from '../../../lib/jenjang';
import { RINGKASAN_KEBIJAKAN, VERSI_KEBIJAKAN } from '../../../lib/kebijakanPrivasi';
import { PENANDA_STATUS_SINGKAT_KEBIJAKAN } from '../../../lib/kebijakanPrivasi';
import { garis, ruang, tataLetak } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';
import { Centang, HeaderLayar, Ikon, Sentuh, IndikatorLangkah, Isian, Kartu, PesanStatus, Pilihan, Teks, Tombol, type RefTeksIsian } from '../../v2';
import { DialogV2 } from './DialogV2';
import { IsiKebijakanV2 } from './KebijakanV2';
import { KerangkaV2, useKembaliMasuk } from './KerangkaV2';

/**
 * Daftar v2 (LANJUT_030): formulir Daftar v1 dipecah per langkah, satu keputusan per layar.
 *   - Payload ke server SAMA PERSIS dengan v1 (bentukKirimanDaftar; tes kontrak membandingkannya
 *     dengan kode RegisterScreen v1). Tidak ada kolom baru.
 *   - Persetujuan kebijakan privasi (ringkasan dan teks lengkap dari lib/kebijakan-privasi.json, tidak
 *     diubah) diminta SEBELUM akun dibuat, sama dengan v1, dan tetap tindakan eksplisit (centang).
 *   - Dengan email: kode dulu, akun dibuat setelah kode benar (alur v1 LANJUT_083c).
 *   - Kata sandi hanya di state layar; tidak pernah ditulis ke penyimpanan mana pun.
 */
export function DaftarV2() {
  const router = useRouter();
  const { register, registerKode, resetGalat, loading, error, medan } = useAuth();
  const [isian, setIsian] = useState<IsianDaftar>({
    usia: null,
    orangTuaSetuju: false,
    namaPengguna: '',
    kataSandi: '',
    email: '',
    sudahBaca: false,
    kelas: null,
    jenis: null,
    prodi: null,
  });
  const [jenjang, setJenjang] = useState<Jenjang | null>(null);
  const [tetapMasuk, setTetapMasuk] = useState(true);
  const [indeks, setIndeks] = useState(0);
  const [galatLangkah, setGalatLangkah] = useState<Record<string, string>>({});
  const [bukaKebijakan, setBukaKebijakan] = useState(false);
  // Tahap kode (dengan email).
  const [kiriman, setKiriman] = useState<(DataDaftar & { email: string }) | null>(null);
  const [kode, setKode] = useState('');
  const [mengirimKode, setMengirimKode] = useState(false);
  const [galatKirim, setGalatKirim] = useState<string | null>(null);
  const [infoKode, setInfoKode] = useState<string | null>(null);
  const [galatKode, setGalatKode] = useState<string | null>(null);
  const wadahLangkahRef = useRef<View>(null);
  const langkahSebelumnyaRef = useRef<string | null>(null);
  const namaRef = useRef<RefTeksIsian>(null);
  const sandiRef = useRef<RefTeksIsian>(null);
  const emailRef = useRef<RefTeksIsian>(null);
  const kodeRef = useRef<RefTeksIsian>(null);

  const daftarLangkah = langkahDaftar(isian.kelas, isian.usia);
  const indeksAktif = indeksLangkahAman(indeks, isian);
  const langkah = daftarLangkah[indeksAktif];
  const nomorLangkah = nomorLangkahDaftar(langkah);
  const ubah = (sebagian: Partial<IsianDaftar>) => {
    if (error || Object.keys(medan).length > 0) resetGalat();
    setGalatKirim(null);
    setIsian((i) => ({ ...i, ...sebagian }));
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined' || kiriman) return;
    if (langkahSebelumnyaRef.current === null) {
      langkahSebelumnyaRef.current = langkah;
      return;
    }
    if (langkahSebelumnyaRef.current === langkah) return;
    langkahSebelumnyaRef.current = langkah;
    if (langkah === 'akun' || langkah === 'email') return;
    const idRaf = requestAnimationFrame(() => {
      if (document.querySelector('[role="dialog"]')) return;
      const el = wadahLangkahRef.current as unknown as HTMLElement | null;
      el?.focus?.({ preventScroll: true });
    });
    return () => cancelAnimationFrame(idRaf);
  }, [langkah, kiriman]);

  // Galat medan dari server → kembali ke langkah tempat medan itu diisi.
  useEffect(() => {
    const kunci = Object.keys(medan).find((k) => LANGKAH_MEDAN[k]);
    if (!kunci) return;
    const ke = langkahDaftar(isian.kelas, isian.usia).indexOf(LANGKAH_MEDAN[kunci]);
    if (ke >= 0) {
      setKiriman(null);
      setIndeks(indeksLangkahAman(ke, isian));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [medan]);

  // Pesan galat langkah hilang begitu siswa mengubah isian (galat lama tidak tertinggal).
  useEffect(() => setGalatLangkah({}), [isian, jenjang]);

  const lanjut = () => {
    resetGalat();
    // Jenjang tidak dikirim ke server (hanya menyaring pilihan kelas), tetapi tetap wajib dipilih.
    const g = langkah === 'jenjang' && !jenjang ? { jenjang: TEKS_DAFTAR.jenjang.pilihDulu } : periksaLangkah(langkah, isian);
    setGalatLangkah(g);
    if (Object.keys(g).length) {
      if (g.nama_pengguna) namaRef.current?.focus();
      else if (g.kata_sandi) sandiRef.current?.focus();
      return;
    }
    setIndeks(indeksLangkahAman(indeksAktif + 1, isian));
  };

  const kembali = () => {
    resetGalat();
    setGalatKirim(null);
    setGalatLangkah({});
    setIndeks(Math.max(0, indeksAktif - 1));
  };

  const kirimKode = async (data: DataDaftar & { email: string }, ulang: boolean) => {
    setMengirimKode(true);
    setGalatKirim(null);
    setInfoKode(null);
    try {
      await authApi.kirimKodeDaftar(data);
      setKiriman(data);
      setKode('');
      setGalatKode(null);
      if (ulang) setInfoKode(TEKS_DAFTAR.kode.terkirimUlang);
    } catch (err) {
      setGalatKirim(err instanceof ApiError && err.kode === 'OTP_TIDAK_TERSEDIA' ? TEKS_DAFTAR.kode.tidakTersedia : authApi.pesanUntuk(err));
      if (err instanceof ApiError && err.medan) {
        const k = Object.keys(err.medan).find((m) => LANGKAH_MEDAN[m]);
        if (k) setIndeks(indeksLangkahAman(langkahDaftar(isian.kelas, isian.usia).indexOf(LANGKAH_MEDAN[k]), isian));
      }
    } finally {
      setMengirimKode(false);
    }
  };

  const buatAkun = () => {
    if (loading || mengirimKode) return;
    const g = periksaLangkah('siap', isian);
    setGalatLangkah(g);
    if (Object.keys(g).length) {
      const pertama = Object.keys(g).map((k) => daftarLangkah.indexOf(LANGKAH_MEDAN[k])).filter((i) => i >= 0);
      if (pertama.length) setIndeks(indeksLangkahAman(Math.min(...pertama), isian));
      return;
    }
    const k = bentukKirimanDaftar(isian, VERSI_KEBIJAKAN);
    if (!k) return;
    if (k.jalur === 'kode') void kirimKode(k.data, false);
    else register(k.data, { tetapMasuk });
  };

  const verifikasiKode = () => {
    if (!kiriman || loading || mengirimKode) return;
    setInfoKode(null);
    if (!/^\d{6}$/.test(kode.trim())) {
      setGalatKode(TEKS_MASUK.kodeEnamAngka);
      kodeRef.current?.focus();
      return;
    }
    setGalatKode(null);
    registerKode(kiriman.email, kode.trim(), { tetapMasuk });
  };

  const ubahData = () => {
    resetGalat();
    setGalatKirim(null);
    setGalatKode(null);
    setKiriman(null);
  };
  const sibuk = loading || mengirimKode;
  const kembaliTahap = kiriman ? ubahData : indeksAktif > 0 ? kembali : undefined;
  useKembaliMasuk(bukaKebijakan ? undefined : kembaliTahap, sibuk);

  // ---------- Tahap kode ----------
  if (kiriman) {
    const galatTampil = galatKode ?? galatKirim ?? (infoKode ? null : error);
    return (
      <KerangkaV2
        kunciLangkah="kode"
        padatAksi
        aksi={
          <>
            {galatTampil ? <PesanStatus jenis="galat">{galatTampil}</PesanStatus> : null}
            {infoKode && !galatTampil ? <PesanStatus jenis="sukses">{infoKode}</PesanStatus> : null}
            <Tombol label={TEKS_DAFTAR.kode.buatAkun} nonaktif={mengirimKode} penuh memuat={loading} onPress={verifikasiKode} />
            <Tombol varian="sekunder" label={TEKS_DAFTAR.kode.kirimUlang} nonaktif={loading} penuh memuat={mengirimKode} onPress={() => kirimKode(kiriman, true)} />
            <Tombol
              varian="teks"
              label={TEKS_DAFTAR.kode.ubahData}
              penuh
              nonaktif={loading || mengirimKode}
              onPress={ubahData}
            />
          </>
        }
      >
        <HeaderLayar tanpaTepi judul={TEKS_DAFTAR.kode.judul} ringkasan={TEKS_DAFTAR.kode.ringkasan(kiriman.email)} />
        <Isian
          label={TEKS_DAFTAR.kode.label}
          nilai={kode}
          onUbah={(t) => {
            setKode(t.replace(/\D/g, '').slice(0, 6));
            setInfoKode(null);
            setGalatKode(null);
            if (error || medan.kode) resetGalat();
          }}
          jenis="kode"
          galat={medan.kode ? TEKS_MASUK.periksaKode : undefined}
          inputRef={kodeRef}
          kunciKirim="go"
          onKirim={verifikasiKode}
          wajib
          fokusAwal
        />
      </KerangkaV2>
    );
  }

  // ---------- Langkah ----------
  const pertama = indeksAktif === 0;
  const terakhir = langkah === 'siap';
  const tombolLanjutNonaktif =
    (langkah === 'usia' && !isian.usia) || (langkah === 'orang_tua' && !isian.orangTuaSetuju);
  const galatUmum = galatKirim ?? (terakhir ? error : null);
  return (
    <KerangkaV2
      pose={langkah === 'usia' ? 'menyapa' : langkah === 'persetujuan' ? 'membaca' : 'folder'}
      kunciLangkah={langkah}
      padatAksi={langkah === 'persetujuan' || terakhir}
      aksi={
        <>
          {galatUmum ? <PesanStatus jenis="galat">{galatUmum}</PesanStatus> : null}
          {terakhir ? (
            <Tombol label={TEKS_DAFTAR.siap.buatAkun} penuh memuat={loading || mengirimKode} onPress={buatAkun} />
          ) : (
            <Tombol label={TEKS_DAFTAR.lanjut} penuh nonaktif={tombolLanjutNonaktif} onPress={lanjut} />
          )}
          {pertama ? (
            <Tombol varian="teks" label={TEKS_DAFTAR.sudahPunya} penuh onPress={() => router.replace('/masuk')} />
          ) : langkah === 'orang_tua' ? (
            <Tombol varian="teks" label={TEKS_DAFTAR.orangTua.kembaliMasuk} penuh onPress={() => router.replace('/masuk')} />
          ) : null}
        </>
      }
    >
      <View ref={wadahLangkahRef} style={s.langkahWadah} {...(Platform.OS === 'web' ? ({ tabIndex: -1 } as any) : null)}>
        <View style={s.kemajuan}>
          {!pertama ? (
            <Sentuh peran="button" label={TEKS_DAFTAR.kembali} onPress={kembali} nonaktif={sibuk}
              gaya={() => s.kembali}>
              <Ikon nama="kembali" />
            </Sentuh>
          ) : null}
          <View style={s.flexJudul}>
            <IndikatorLangkah ke={nomorLangkah.ke} total={nomorLangkah.total} teks={TEKS_DAFTAR.langkahKe(nomorLangkah.ke, nomorLangkah.total)} />
          </View>
        </View>
        <IsiLangkah
          langkah={langkah}
          isian={isian}
          ubah={ubah}
          jenjang={jenjang}
          setJenjang={setJenjang}
          galat={{ ...galatLangkah, ...medan }}
          tetapMasuk={tetapMasuk}
          setTetapMasuk={setTetapMasuk}
          namaRef={namaRef}
          sandiRef={sandiRef}
          emailRef={emailRef}
          onBacaLengkap={() => setBukaKebijakan(true)}
          onLanjut={lanjut}
        />
      </View>
      <ModalKebijakanV2 buka={bukaKebijakan} onTutup={() => setBukaKebijakan(false)} />
    </KerangkaV2>
  );
}

function IsiLangkah({
  langkah,
  isian,
  ubah,
  jenjang,
  setJenjang,
  galat,
  tetapMasuk,
  setTetapMasuk,
  namaRef,
  sandiRef,
  emailRef,
  onBacaLengkap,
  onLanjut,
}: {
  langkah: LangkahDaftar;
  isian: IsianDaftar;
  ubah: (s: Partial<IsianDaftar>) => void;
  jenjang: Jenjang | null;
  setJenjang: (j: Jenjang) => void;
  galat: Record<string, string>;
  tetapMasuk: boolean;
  setTetapMasuk: (v: boolean) => void;
  namaRef: React.RefObject<RefTeksIsian | null>;
  sandiRef: React.RefObject<RefTeksIsian | null>;
  emailRef: React.RefObject<RefTeksIsian | null>;
  onBacaLengkap: () => void;
  onLanjut: () => void;
}) {
  const t = TEKS_DAFTAR;
  switch (langkah) {
    case 'usia':
      return (
        <>
          <HeaderLayar tanpaTepi judul={t.usia.judul} ringkasan={t.usia.ringkasan} />
          <Pilihan
            judul={t.usia.judul}
            mode="satu"
            judulTersembunyi
            opsi={[
              { nilai: 'ya', label: t.usia.ya },
              { nilai: 'belum', label: t.usia.belum },
            ]}
            terpilih={isian.usia ? [isian.usia] : []}
            galat={galat.usia}
            onUbah={([u]) => ubah({ usia: u as StatusUsia, orangTuaSetuju: false })}
          />
        </>
      );
    case 'orang_tua':
      return (
        <>
          <HeaderLayar tanpaTepi judul={t.orangTua.judul} ringkasan={t.orangTua.ringkasan} />
          <Centang
            label={t.orangTua.setuju}
            dicentang={isian.orangTuaSetuju}
            onUbah={(v) => ubah({ orangTuaSetuju: v })}
            galat={galat.orang_tua}
          />
        </>
      );
    case 'akun':
      return (
        <>
          <HeaderLayar tanpaTepi judul={t.akun.judul} ringkasan={t.akun.ringkasan} />
          <Isian
            label={t.akun.namaPengguna}
            petunjuk={t.akun.namaKet}
            nilai={isian.namaPengguna}
            onUbah={(v) => ubah({ namaPengguna: v })}
            jenis="namaPengguna"
            maksPanjang={32}
            galat={galat.nama_pengguna}
            inputRef={namaRef}
            kunciKirim="next"
            onKirim={() => sandiRef.current?.focus()}
            wajib
            fokusAwal
          />
          <Isian
            label={t.akun.kataSandi}
            petunjuk={t.akun.sandiKet}
            nilai={isian.kataSandi}
            onUbah={(v) => ubah({ kataSandi: v })}
            jenis="sandiBaru"
            galat={galat.kata_sandi}
            inputRef={sandiRef}
            kunciKirim="go"
            onKirim={onLanjut}
            wajib
          />
        </>
      );
    case 'email':
      return (
        <>
          <HeaderLayar tanpaTepi judul={t.email.judul} ringkasan={t.email.ringkasan} />
          <Isian
            label={t.email.label}
            petunjuk={TEKS_V1.petunjukEmail}
            nilai={isian.email}
            onUbah={(v) => ubah({ email: v })}
            jenis="email"
            galat={galat.email}
            inputRef={emailRef}
            kunciKirim="go"
            onKirim={onLanjut}
            fokusAwal
          />
        </>
      );
    case 'persetujuan':
      return (
        <>
          <HeaderLayar tanpaTepi judul={t.persetujuan.judul} />
          {PENANDA_STATUS_SINGKAT_KEBIJAKAN ? (
            <Kartu>
              <Teks varian="keterangan" warna="aksen">
                {PENANDA_STATUS_SINGKAT_KEBIJAKAN}
              </Teks>
            </Kartu>
          ) : null}
          {/* Ringkasan kebijakan dari JSON, apa adanya (tidak diringkas ulang). */}
          <Kartu>
            {RINGKASAN_KEBIJAKAN.map((butir) => (
              <View key={butir} style={s.butirBaris}>
                <Teks varian="badanKecil">{'•'}</Teks>
                <Teks varian="badanKecil" gaya={s.flexJudul}>
                  {butir}
                </Teks>
              </View>
            ))}
          </Kartu>
          <Tombol varian="sekunder" label={t.persetujuan.bacaLengkap} onPress={onBacaLengkap} />
          <Teks varian="keterangan" warna="teksSekunder">
            {TEKS_V1.dataPribadi}
          </Teks>
          <Centang label={TEKS_V1.sudahBaca} dicentang={isian.sudahBaca} onUbah={(v) => ubah({ sudahBaca: v })} galat={galat.versi_kebijakan} />
        </>
      );
    case 'jenjang':
      return (
        <>
          <HeaderLayar tanpaTepi judul={t.jenjang.judul} />
          <Pilihan
            judul={t.jenjang.judul}
            mode="satu"
            judulTersembunyi
            opsi={[{ nilai: 'smp', label: t.jenjang.smp }, { nilai: 'menengah', label: t.jenjang.menengah }]}
            terpilih={jenjang ? [jenjang] : []}
            galat={galat.jenjang}
            onUbah={([j]) => {
              const baru = j as Jenjang;
              setJenjang(baru);
              if (isian.kelas && !KELAS_PER_JENJANG[baru].includes(isian.kelas)) ubah({ kelas: null, jenis: null });
            }}
          />
        </>
      );
    case 'kelas':
      return (
        <>
          <HeaderLayar tanpaTepi judul={t.kelas.judul} />
          <Pilihan
            judul={t.kelas.judul}
            mode="satu"
            judulTersembunyi
            opsi={(jenjang ? KELAS_PER_JENJANG[jenjang] : [...KELAS_PER_JENJANG.smp, ...KELAS_PER_JENJANG.menengah]).map((k) => ({ nilai: k, label: t.kelas.opsi(k) }))}
            terpilih={isian.kelas ? [isian.kelas] : []}
            onUbah={([k]) => ubah({ kelas: k as Kelas })}
            galat={galat.kelas}
          />
        </>
      );
    case 'jenis':
      return (
        <>
          <HeaderLayar tanpaTepi judul={t.jenis.judul} />
          <Pilihan
            judul={t.jenis.judul}
            mode="satu"
            judulTersembunyi
            opsi={JENIS_SEKOLAH_MENENGAH.map((j) => ({ nilai: j, label: LABEL_JENIS_SEKOLAH[j] }))}
            terpilih={isian.jenis ? [isian.jenis] : []}
            onUbah={([j]) => ubah({ jenis: j as JenisSekolahMenengah })}
            galat={galat.jenis_sekolah}
          />
        </>
      );
    case 'prodi':
      return <LangkahProdi isian={isian} ubah={ubah} galat={galat.prodi_impian} />;
    case 'siap':
      return (
        <>
          <HeaderLayar tanpaTepi judul={t.siap.judul} ringkasan={t.siap.ringkasan} />
          <RingkasanIsian isian={isian} />
          <Centang label={TEKS_MASUK.tetapMasuk} keterangan={TEKS_MASUK.tetapMasukKet} dicentang={tetapMasuk} onUbah={setTetapMasuk} />
          {Object.keys(galat).length ? <PesanStatus jenis="galat">{t.siap.pilihDulu}</PesanStatus> : null}
        </>
      );
  }
}

/** Ringkasan isian sebelum akun dibuat. Kata sandi tidak pernah ditampilkan. */
function RingkasanIsian({ isian }: { isian: IsianDaftar }) {
  const prodi = useProdi();
  const t = TEKS_DAFTAR.siap;
  const adaProdi = Boolean(isian.prodi && isian.prodi !== BELUM_PRODI);
  const namaProdi = adaProdi ? prodi.data?.find((p) => p.id === isian.prodi)?.nama ?? isian.prodi ?? '' : '';
  const baris: [string, string][] = [
    [t.labelNama, isian.namaPengguna.trim().toLowerCase()],
    [t.labelEmail, isian.email.trim() || t.tanpaEmail],
    [t.labelKelas, isian.kelas ? TEKS_DAFTAR.kelas.opsi(isian.kelas) : ''],
    ...(isian.jenis && isian.kelas && Number(isian.kelas) >= 10 ? ([[t.labelSekolah, LABEL_JENIS_SEKOLAH[isian.jenis]]] as [string, string][]) : []),
    ...(adaProdi ? ([[t.labelProdi, namaProdi]] as [string, string][]) : []),
  ];
  return (
    <Kartu>
      {baris.map(([label, nilai]) => (
        <View key={label} style={s.barisRingkas}>
          <Teks varian="keterangan" warna="teksSekunder">
            {label}
          </Teks>
          <Teks varian="badan">{nilai}</Teks>
        </View>
      ))}
    </Kartu>
  );
}

function LangkahProdi({ isian, ubah, galat }: { isian: IsianDaftar; ubah: (s: Partial<IsianDaftar>) => void; galat?: string }) {
  const prodi = useProdi();
  const opsi = useMemo(
    () => [{ nilai: BELUM_PRODI, label: TEKS_V1.belumProdi }, ...(prodi.data ?? []).map((p) => ({ nilai: p.id, label: p.nama }))],
    [prodi.data]
  );
  return (
    <>
      <HeaderLayar tanpaTepi judul={TEKS_DAFTAR.prodi.judul} ringkasan={TEKS_DAFTAR.prodi.ringkasan} />
      {prodi.isError ? <PesanStatus jenis="galat">{TEKS_DAFTAR.prodi.gagal}</PesanStatus> : null}
      <Pilihan
        judul={TEKS_DAFTAR.prodi.judul}
        mode="satu"
        judulTersembunyi
        opsi={opsi}
        terpilih={isian.prodi ? [isian.prodi] : []}
        onUbah={([p]) => ubah({ prodi: p })}
        memuat={prodi.isPending}
        galat={galat}
      />
    </>
  );
}

/** Teks kebijakan lengkap dari lib/kebijakan-privasi.json tanpa perubahan; mode gelap memakai token v2 (LANJUT_039, UX-047-014). */
function ModalKebijakanV2({ buka, onTutup }: { buka: boolean; onTutup: () => void }) {
  const { warna } = useTemaV2();
  const { pakaiSidebar, lebarKonten } = useResponsifV2();
  const kurangiGerak = useKurangiGerak();
  return (
    <DialogV2
      terbuka={buka}
      label={TEKS_DAFTAR.persetujuan.judulLengkap}
      animationType={kurangiGerak ? 'none' : 'slide'}
      onTutup={onTutup}
    >
      <View style={StyleSheet.flatten([s.modal, { backgroundColor: warna.halaman }])}>
        <View
          style={StyleSheet.flatten([
            s.modalHeader,
            { backgroundColor: warna.halaman, borderBottomColor: warna.garisHalus },
          ])}
        >
          <View style={StyleSheet.flatten([s.modalHeaderIsi, pakaiSidebar && { maxWidth: lebarKonten('modal') }])}>
            <Teks varian="h1" gaya={s.flexJudul}>
              {TEKS_DAFTAR.persetujuan.judulLengkap}
            </Teks>
            <Tombol varian="teks" label={TEKS_DAFTAR.persetujuan.tutup} onPress={onTutup} />
          </View>
        </View>
        <ScrollView
          style={s.modal}
          contentContainerStyle={StyleSheet.flatten([
            s.modalIsi,
            pakaiSidebar && { maxWidth: lebarKonten('modal') },
          ])}
        >
          <IsiKebijakanV2 />
          <Tombol label={TEKS_DAFTAR.persetujuan.tutup} penuh onPress={onTutup} />
        </ScrollView>
      </View>
    </DialogV2>
  );
}

const s = StyleSheet.create({
  langkahWadah: { gap: ruang.r2 },
  kemajuan: { flexDirection: 'row', alignItems: 'center', gap: ruang.r1 },
  kembali: { alignItems: 'center', justifyContent: 'center', borderRadius: ruang.r3 },
  butirBaris: { flexDirection: 'row', gap: ruang.r1 },
  modal: { flex: 1 },
  modalHeader: { borderBottomWidth: garis.tipis, paddingHorizontal: ruang.tepi, paddingVertical: ruang.r1 },
  modalHeaderIsi: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ruang.r2,
    width: '100%',
    maxWidth: tataLetak.lebarMaks,
    alignSelf: 'center',
  },
  flexJudul: { flex: 1, minWidth: 0 },
  barisRingkas: { gap: ruang.r1 },
  modalIsi: { padding: ruang.tepi, gap: ruang.r2, width: '100%', maxWidth: tataLetak.lebarMaks, alignSelf: 'center' },
});
