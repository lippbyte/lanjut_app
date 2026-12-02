import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { KUNCI_TUNDA_KEBIJAKAN, tandaSesiNonReversibel } from '../lib/sesiAman';
import { useSesi } from '../providers/AuthProvider';

// LANJUT_048 — "Nanti saja" di prompt kebijakan berlaku untuk SATU sesi login:
// prompt tidak muncul lagi selama sesi itu (termasuk setelah app/halaman
// dimuat ulang), lalu muncul lagi di login berikutnya. Sesi dikenali lewat
// sidik jari searah (non-reversibel) di lib/sesiAman.ts agar tidak menyimpan potongan token mentah
// di browser, dan tetap dibersihkan oleh hapusSesiLokal() saat keluar/401/hapus akun.
export { KUNCI_TUNDA_KEBIJAKAN, tandaSesiNonReversibel };

export function useTundaKebijakan() {
  const { token } = useSesi();
  const [ditunda, setDitunda] = useState<boolean | null>(null); // null = belum dibaca

  useEffect(() => {
    let batal = false;
    setDitunda(null);
    AsyncStorage.getItem(KUNCI_TUNDA_KEBIJAKAN)
      .then((v) => !batal && setDitunda(!!token && v === tandaSesiNonReversibel(token)))
      .catch(() => !batal && setDitunda(false));
    return () => {
      batal = true;
    };
  }, [token]);

  const tunda = useCallback(() => {
    setDitunda(true);
    if (token) AsyncStorage.setItem(KUNCI_TUNDA_KEBIJAKAN, tandaSesiNonReversibel(token)).catch(() => {});
  }, [token]);

  return { siap: ditunda !== null, ditunda: ditunda === true, tunda };
}
