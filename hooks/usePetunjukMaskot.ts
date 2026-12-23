import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { adaLangkahBaruSelesai, kunciPetunjukMaskot, petunjukDimatikan } from '../lib/maskotArah';

// Hanya selama aplikasi terbuka: petunjuk yang ditutup tidak muncul lagi saat kembali ke Arah Saya.
const DITUTUP_SESI = new Set<string>();
const SELESAI_TERAKHIR = new Map<string, number>();

/**
 * Pengaturan petunjuk maskot per siswa: "mati" disimpan di perangkat (AsyncStorage, tanpa API),
 * penutupan satu petunjuk hanya berlaku selama sesi. Sebelum pengaturan terbaca, petunjuk dianggap mati
 * supaya tidak berkedip muncul lalu hilang.
 */
export function usePetunjukMaskot(penggunaId: string | null) {
  const [mati, setMati] = useState<boolean | undefined>(undefined);
  const [, perbarui] = useState(0);

  useEffect(() => {
    if (!penggunaId) {
      setMati(false);
      return;
    }
    let batal = false;
    AsyncStorage.getItem(kunciPetunjukMaskot(penggunaId)).then(
      (v) => !batal && setMati(petunjukDimatikan(v)),
      () => !batal && setMati(false)
    );
    return () => {
      batal = true;
    };
  }, [penggunaId]);

  const aturMati = useCallback(
    async (nilai: boolean) => {
      setMati(nilai);
      if (penggunaId) await AsyncStorage.setItem(kunciPetunjukMaskot(penggunaId), nilai ? 'mati' : 'hidup').catch(() => {});
    },
    [penggunaId]
  );

  const tutup = useCallback((id: string) => {
    DITUTUP_SESI.add(id);
    perbarui((n) => n + 1);
  }, []);

  return {
    mati: mati ?? true,
    siap: mati !== undefined,
    aturMati,
    tutup,
    sudahDitutup: (id: string) => DITUTUP_SESI.has(id),
  };
}

/**
 * true bila jumlah langkah selesai pada tujuan bertambah sejak Arah Saya terakhir dilihat di sesi ini
 * (mis. siswa menandai selesai di Langkah Saya lalu kembali). Dihitung dari data, bukan dari tebakan.
 */
export function useLangkahBaruSelesai(tujuanId: string | null, selesai: number): boolean {
  const [naik, setNaik] = useState(false);
  useEffect(() => {
    if (!tujuanId) {
      setNaik(false);
      return;
    }
    setNaik(adaLangkahBaruSelesai(SELESAI_TERAKHIR.get(tujuanId), selesai));
    SELESAI_TERAKHIR.set(tujuanId, selesai);
  }, [tujuanId, selesai]);
  return naik;
}
