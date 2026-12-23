import React, { createContext, useContext } from 'react';

import type { PilihanMode } from '../../lib/modeTampilan';
import { warnaTerang, type ModeTemaAktif, type SetWarnaV2 } from './warna';

export type NilaiTemaV2 = {
  mode: ModeTemaAktif;
  warna: SetWarnaV2;
  pilihan: PilihanMode;
  ubahPilihan: (baru: PilihanMode) => void;
  saklarAktif: boolean;
};

const BAWAAN: NilaiTemaV2 = {
  mode: 'terang',
  warna: warnaTerang,
  pilihan: 'sistem',
  ubahPilihan: () => {},
  saklarAktif: false,
};

/**
 * Konteks tema dua mode v2 (LANJUT_031b). Di luar `TemaV2Provider` (atau saat saklar
 * EXPO_PUBLIC_MODE_GELAP mati), nilainya selalu mode terang.
 */
export const TemaV2Context = createContext<NilaiTemaV2>(BAWAAN);

export function useTemaV2(): NilaiTemaV2 {
  return useContext(TemaV2Context);
}

/**
 * Identitas huruf v1 (restore v1, 15 Des 2026): di dalam `GayaHurufV1`, `Teks` memakai Poppins untuk semua
 * peran. Di luar pembungkus ini tidak ada yang berubah (isi tetap Source Sans 3), jadi layar lain v2
 * baru berganti huruf setelah PO menyetujui layar acuan.
 */
const HurufV1Context = createContext(false);

export function GayaHurufV1({ children }: { children: React.ReactNode }) {
  return <HurufV1Context.Provider value>{children}</HurufV1Context.Provider>;
}

export function useHurufV1(): boolean {
  return useContext(HurufV1Context);
}
