/**
 * Aturan aksesibilitas papan ketik Web untuk komponen interaktif v2 (LANJUT_048 / UX-047-004).
 * Modul murni (tanpa React/DOM/RN) agar dapat diuji langsung di server/tests.
 */

export type PeranInteraktifV2 = 'button' | 'link' | 'radio' | 'checkbox' | 'switch' | 'tab';

const PERAN_AKTIVASI_SPASI_KUSTOM: ReadonlySet<PeranInteraktifV2> = new Set([
  'radio',
  'checkbox',
  'switch',
  'tab',
]);

const PERAN_ARIA_CHECKED: ReadonlySet<PeranInteraktifV2> = new Set([
  'radio',
  'checkbox',
  'switch',
]);

export function adalahTombolSpasi(kunci: string | undefined): boolean {
  return kunci === ' ' || kunci === 'Spacebar';
}

/**
 * React Native Web PressResponder memanggil `onPress` pada `Enter` untuk semua peran,
 * namun hanya memicu `Space` untuk elemen `button`. Agar tidak terjadi double-toggle dan
 * tidak menggulir halaman pada `Space`, hanya peran non-button tertentu yang ditangani kustom.
 */
export function perluAktivasiSpasiKustom(opsi: {
  peran: PeranInteraktifV2;
  kunci: string | undefined;
  mati?: boolean;
  berulang?: boolean;
}): boolean {
  if (opsi.mati || opsi.berulang) return false;
  return PERAN_AKTIVASI_SPASI_KUSTOM.has(opsi.peran) && adalahTombolSpasi(opsi.kunci);
}

/**
 * React Native Web PressResponder mengabaikan Enter pada role="link" (<div role="link"> tanpa href)
 * karena menganggapnya native link; aktifkan Enter eksplisit agar link v2 keyboard-accessible.
 */
export function perluAktivasiEnterLink(opsi: {
  peran: PeranInteraktifV2;
  kunci: string | undefined;
  mati?: boolean;
  berulang?: boolean;
}): boolean {
  if (opsi.mati || opsi.berulang) return false;
  return opsi.peran === 'link' && opsi.kunci === 'Enter';
}

/** Menghitung indeks fokus/pilihan berikutnya pada kelompok tab horizontal (melingkar). */
export function indeksSasaranPanahTab(
  indeksSaatIni: number,
  jumlah: number,
  kunci: string | undefined
): number | null {
  if (jumlah <= 0 || indeksSaatIni < 0 || indeksSaatIni >= jumlah) return null;
  if (kunci === 'ArrowRight') return (indeksSaatIni + 1) % jumlah;
  if (kunci === 'ArrowLeft') return (indeksSaatIni - 1 + jumlah) % jumlah;
  if (kunci === 'Home') return 0;
  if (kunci === 'End') return jumlah - 1;
  return null;
}

/** Menghitung indeks fokus/pilihan berikutnya pada radiogroup (melingkar). */
export function indeksSasaranPanahRadio(
  indeksSaatIni: number,
  jumlah: number,
  kunci: string | undefined
): number | null {
  if (jumlah <= 0 || indeksSaatIni < 0 || indeksSaatIni >= jumlah) return null;
  if (kunci === 'ArrowDown' || kunci === 'ArrowRight') return (indeksSaatIni + 1) % jumlah;
  if (kunci === 'ArrowUp' || kunci === 'ArrowLeft') return (indeksSaatIni - 1 + jumlah) % jumlah;
  if (kunci === 'Home') return 0;
  if (kunci === 'End') return jumlah - 1;
  return null;
}

/** Menentukan nilai `aria-selected` yang sah menurut WAI-ARIA (hanya `tab`, bukan `radio`/`link`). */
export function nilaiAriaSelectedV2(
  peran: PeranInteraktifV2,
  terpilih: boolean | undefined
): boolean | undefined {
  return peran === 'tab' ? terpilih : undefined;
}

/** Menentukan nilai `aria-checked` yang sah menurut WAI-ARIA (`radio`, `checkbox`, `switch`). */
export function nilaiAriaCheckedV2(
  peran: PeranInteraktifV2,
  dicentang: boolean | undefined,
  terpilih: boolean | undefined
): boolean | undefined {
  if (!PERAN_ARIA_CHECKED.has(peran)) return undefined;
  return dicentang ?? (peran === 'radio' ? terpilih : undefined);
}
