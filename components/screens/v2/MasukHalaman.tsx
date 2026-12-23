import { createContext, useContext } from 'react';
import { Animated } from 'react-native';

/**
 * Masuknya halaman saat rute berganti (UX Refinement 02, Seamless Companion).
 *
 * Satu nilai 0 ke 1 dimiliki shell (`useTransisiHalaman`). Shell tidak lagi memudarkan seluruh layar: app bar, tab bar,
 * dan kepala langit tetap diam, dan hanya isi yang masuk. Halaman berlangit meneruskan nilai itu ke lembarnya lewat
 * konteks ini (`LembarBeranda`); halaman tanpa langit dipudarkan seluruhnya oleh shell memakai `gayaMasuk`.
 * Hanya opacity dan transform. Tanpa shell (uji, v1) konteks kosong dan lembar tidak bergerak.
 */
export const MasukHalamanKonteks = createContext<Animated.Value | null>(null);

/** Naik sedikit sambil memudar masuk; cukup supaya terasa mendarat, tidak cukup untuk menggeser bacaan. */
const JARAK_MASUK = 6;

/** Gaya animasi masuk dari nilai 0 ke 1. */
export function gayaMasuk(nilai: Animated.Value) {
  return {
    opacity: nilai,
    transform: [{ translateY: nilai.interpolate({ inputRange: [0, 1], outputRange: [JARAK_MASUK, 0] }) }],
  };
}

/** Nilai masuk dari shell, atau null bila halaman tidak berada di dalam shell v2 yang menyalurkannya. */
export function useMasukHalaman(): Animated.Value | null {
  return useContext(MasukHalamanKonteks);
}

/**
 * Penanda masuknya halaman. Bagian halaman yang terpasang bersamaan dengan perpindahan rute tidak perlu memudar sendiri
 * lagi (lembarnya sudah masuk); dua pemudaran bertumpuk terasa gagap. Bagian yang terpasang sesudah masuknya selesai,
 * misalnya saat data tiba setelah kerangka, tetap boleh memudar masuk. Berdasar selesainya animasi, bukan jam, karena
 * animasi baru mulai setelah bingkai berat pertama (render dan tata letak) lewat.
 */
let sedangMasuk = false;

export function tandaiPindahHalaman(): void {
  sedangMasuk = true;
}

export function tandaiMasukSelesai(): void {
  sedangMasuk = false;
}

export function halamanSedangMasuk(): boolean {
  return sedangMasuk;
}
