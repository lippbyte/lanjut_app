import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';

import {
  indeksSasaranPanahRadio,
  indeksSasaranPanahTab,
  nilaiAriaCheckedV2,
  nilaiAriaSelectedV2,
  perluAktivasiEnterLink,
  perluAktivasiSpasiKustom,
} from '../../lib/aksesibilitasKeyboardV2';
import { garis, ukuran } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';

/**
 * Dasar semua kontrol yang bisa ditekan di komponen v2 (LANJUT_029, dua mode LANJUT_031b).
 * Satu-satunya pemakai Pressable di folder ini, supaya aturan berikut tidak bisa terlewat:
 *   - target sentuh minimal ukuran.sentuhMin (44) ke dua arah;
 *   - peran (accessibilityRole) dan label wajib;
 *   - keadaan nonaktif, sibuk, terpilih, dan terbuka dibacakan lewat accessibilityState;
 *   - cincin fokus terlihat saat dijangkau papan ketik atau pembaca layar (bukan hanya warna:
 *     garis 2 pt di luar kontrol).
 */
export type PeranSentuh = Extract<AccessibilityRole, 'button' | 'link' | 'radio' | 'checkbox' | 'switch' | 'tab'>;

export type KeadaanSentuh = { ditekan: boolean; fokus: boolean; hover: boolean };

export function Sentuh({
  peran,
  label,
  petunjuk,
  onPress,
  nonaktif = false,
  sibuk = false,
  terpilih,
  dicentang,
  terbuka,
  saatIni,
  dijelaskanOleh,
  kontrole,
  tidakSah,
  tabIndexWeb,
  nativeID,
  gaya,
  children,
}: {
  peran: PeranSentuh;
  label: string;
  petunjuk?: string;
  onPress: () => void;
  nonaktif?: boolean;
  sibuk?: boolean;
  terpilih?: boolean;
  dicentang?: boolean;
  terbuka?: boolean;
  /** Menandai tautan navigasi halaman yang sedang aktif (`aria-current="page"`). */
  saatIni?: boolean;
  dijelaskanOleh?: string;
  kontrole?: string;
  tidakSah?: boolean;
  tabIndexWeb?: 0 | -1;
  nativeID?: string;
  gaya?: (k: KeadaanSentuh) => StyleProp<ViewStyle>;
  children: React.ReactNode | ((k: KeadaanSentuh) => React.ReactNode);
}) {
  const { warna } = useTemaV2();
  const [fokus, setFokus] = useState(false);
  const mati = nonaktif || sibuk;
  const s = useMemo(
    () =>
      StyleSheet.create({
        dasar: { minHeight: ukuran.sentuhMin, minWidth: ukuran.sentuhMin },
        // Outline mengikuti radius kontrolnya sendiri, jadi radius tidak ditimpa di sini.
        fokus: { outlineColor: warna.fokus, outlineWidth: garis.fokus, outlineStyle: 'solid', outlineOffset: garis.fokus },
      }),
    [warna]
  );

  const ariaSelected = nilaiAriaSelectedV2(peran, terpilih);
  const ariaChecked = nilaiAriaCheckedV2(peran, dicentang, terpilih);

  const webAksesibilitasProps =
    Platform.OS === 'web'
      ? ({
          tabIndex: tabIndexWeb,
          'aria-describedby': dijelaskanOleh,
          'aria-controls': kontrole,
          'aria-invalid': tidakSah,
          onKeyDown: (e: {
            key?: string;
            repeat?: boolean;
            currentTarget?: {
              closest?: (selector: string) => {
                querySelectorAll: (selector: string) => Iterable<{ focus?: () => void; click?: () => void }>;
              } | null;
            };
            preventDefault?: () => void;
            stopPropagation?: () => void;
          }) => {
            if (perluAktivasiEnterLink({ peran, kunci: e.key, mati, berulang: e.repeat })) {
              e.preventDefault?.();
              e.stopPropagation?.();
              onPress();
              return;
            }
            if (perluAktivasiSpasiKustom({ peran, kunci: e.key, mati, berulang: e.repeat })) {
              e.preventDefault?.();
              e.stopPropagation?.();
              onPress();
              return;
            }
            if (peran === 'tab' && !mati) {
              const grupTab = e.currentTarget?.closest?.('[role="tablist"]');
              if (grupTab) {
                const tabs = Array.from(grupTab.querySelectorAll('[role="tab"]:not([aria-disabled="true"])'));
                const saatIniIdx = tabs.indexOf(e.currentTarget as never);
                const targetIdx = indeksSasaranPanahTab(saatIniIdx, tabs.length, e.key);
                if (targetIdx !== null) {
                  e.preventDefault?.();
                  e.stopPropagation?.();
                  const sasaran = tabs[targetIdx];
                  sasaran?.focus?.();
                  if (sasaran !== e.currentTarget) sasaran?.click?.();
                  return;
                }
              }
            }
            if (peran === 'radio' && !mati) {
              const grup = e.currentTarget?.closest?.('[role="radiogroup"]');
              if (!grup) return;
              const radios = Array.from(grup.querySelectorAll('[role="radio"]:not([aria-disabled="true"])'));
              const saatIniIdx = radios.indexOf(e.currentTarget as never);
              const targetIdx = indeksSasaranPanahRadio(saatIniIdx, radios.length, e.key);
              if (targetIdx === null) return;
              e.preventDefault?.();
              e.stopPropagation?.();
              const sasaran = radios[targetIdx];
              sasaran?.focus?.();
              if (sasaran !== e.currentTarget) sasaran?.click?.();
            }
          },
        } as Record<string, unknown>)
      : {};

  return (
    <Pressable
      nativeID={nativeID}
      onPress={mati ? undefined : onPress}
      disabled={nonaktif}
      onFocus={() => setFokus(true)}
      onBlur={() => setFokus(false)}
      accessibilityRole={peran}
      accessibilityLabel={label}
      accessibilityHint={petunjuk}
      accessibilityState={{ disabled: mati, busy: sibuk, selected: ariaSelected, checked: ariaChecked, expanded: terbuka }}
      // react-native-web 0.21 mengabaikan accessibilityState; aria-* dibaca di web dan di HP.
      aria-disabled={mati}
      aria-busy={sibuk}
      aria-selected={ariaSelected}
      aria-checked={ariaChecked}
      aria-expanded={terbuka}
      aria-current={saatIni ? 'page' : undefined}
      {...webAksesibilitasProps}
      // s.dasar SESUDAH gaya komponen: ukuran minimal tidak bisa ditimpa.
      style={(keadaan) => {
        const hover = !mati && Boolean((keadaan as { hovered?: boolean }).hovered);
        const ditekan = keadaan.pressed && !mati;
        return StyleSheet.flatten([gaya?.({ ditekan, fokus, hover }), s.dasar, fokus && s.fokus]);
      }}
    >
      {(keadaan) => {
        const hover = !mati && Boolean((keadaan as { hovered?: boolean }).hovered);
        const ditekan = keadaan.pressed && !mati;
        return typeof children === 'function' ? children({ ditekan, fokus, hover }) : children;
      }}
    </Pressable>
  );
}
