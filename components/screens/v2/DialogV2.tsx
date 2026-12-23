import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKurangiGerak } from '../../../hooks/useKurangiGerak';
import { useResponsifV2 } from '../../../hooks/useResponsifV2';
import { tinggiDialogDesktop } from '../../../lib/responsifV2';
import { elevasi, garis, radius, ruang } from '../../../theme/v2';
import { useTemaV2 } from '../../../theme/v2/konteks';

const DialogKonteks = createContext(false);

/** True bila komponen sedang dirender di dalam `DialogV2` (mencegah kartu-di-dalam-kartu di desktop). */
export function useDalamDialogV2(): boolean {
  return useContext(DialogKonteks);
}

/** Mengambil seluruh elemen interaktif yang dapat menerima fokus di dalam kontainer dialog Web. */
function ambilTargetFokus(akar: Element): HTMLElement[] {
  const seleksi =
    'a[href], button:not([disabled]):not([aria-disabled="true"]), input:not([disabled]):not([aria-disabled="true"]), select:not([disabled]):not([aria-disabled="true"]), textarea:not([disabled]):not([aria-disabled="true"]), [tabindex]:not([tabindex="-1"]):not([aria-disabled="true"]), [role="button"]:not([aria-disabled="true"]), [role="radio"]:not([aria-disabled="true"]), [role="checkbox"]:not([aria-disabled="true"]), [role="switch"]:not([aria-disabled="true"]), [role="tab"]:not([aria-disabled="true"]), [role="link"]:not([aria-disabled="true"])';
  return Array.from(akar.querySelectorAll(seleksi)).filter((el): el is HTMLElement => {
    if (el.closest('[aria-hidden="true"], [inert]')) return false;
    const html = el as HTMLElement;
    const style = typeof window !== 'undefined' ? window.getComputedStyle(html) : null;
    if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
    return html.getClientRects().length > 0;
  });
}

/**
 * Pembungkus Modal responsif v2 (LANJUT_045, diperbarui LANJUT_049):
 * - Mobile (< 768 px): layar penuh.
 * - Tablet & Desktop (>= 768 px): dialog terpusat (`maxWidth: 540–580 px`).
 * - Di Web: animasi overlay dimatikan agar tak menyisakan lapisan bayangan saat tutup,
 *   tidak menggandakan `role="dialog"`, mendukung Escape, fokus awal + trap `Tab`,
 *   serta mengembalikan fokus ke elemen pemicu ketika dialog ditutup.
 */
type MetaIsolasiLatar = {
  inertSebelumnya: boolean;
  ariaHiddenSebelumnya: string | null;
};

let jumlahDialogTerbukaWeb = 0;
let overflowBodySebelumnyaWeb = '';
const latarTerkunciWeb = new Map<Element, MetaIsolasiLatar>();

function pulihkanSemuaLatarWeb() {
  for (const [el, meta] of latarTerkunciWeb.entries()) {
    if (el instanceof HTMLElement && 'inert' in el) {
      el.inert = meta.inertSebelumnya;
    }
    if (meta.ariaHiddenSebelumnya === null) {
      el.removeAttribute('aria-hidden');
    } else {
      el.setAttribute('aria-hidden', meta.ariaHiddenSebelumnya);
    }
  }
  latarTerkunciWeb.clear();
}

function sinkronkanIsolasiLatarWeb() {
  if (typeof document === 'undefined') return;
  if (jumlahDialogTerbukaWeb <= 0) {
    pulihkanSemuaLatarWeb();
    document.body.style.overflow = overflowBodySebelumnyaWeb;
    return;
  }

  const portals = Array.from(document.querySelectorAll('[role="dialog"]'));
  const topPortal = portals[portals.length - 1] ?? null;
  if (!topPortal) return;

  const activeHost =
    Array.from(document.body.children).find((el) => el === topPortal || el.contains(topPortal)) ?? null;

  for (const [el, meta] of latarTerkunciWeb.entries()) {
    if (!el.isConnected || el === activeHost) {
      if (el instanceof HTMLElement && 'inert' in el) {
        el.inert = meta.inertSebelumnya;
      }
      if (meta.ariaHiddenSebelumnya === null) {
        el.removeAttribute('aria-hidden');
      } else {
        el.setAttribute('aria-hidden', meta.ariaHiddenSebelumnya);
      }
      latarTerkunciWeb.delete(el);
    }
  }

  for (const el of Array.from(document.body.children)) {
    if (el === activeHost) continue;
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'LINK') continue;
    if (latarTerkunciWeb.has(el)) continue;
    latarTerkunciWeb.set(el, {
      inertSebelumnya: el instanceof HTMLElement && 'inert' in el ? Boolean(el.inert) : false,
      ariaHiddenSebelumnya: el.getAttribute('aria-hidden'),
    });
    if (el instanceof HTMLElement && 'inert' in el) {
      el.inert = true;
    }
    el.setAttribute('aria-hidden', 'true');
  }
}

export function DialogV2({
  terbuka,
  onTutup,
  label = 'Jendela dialog',
  animationType,
  tinggiOtomatis = false,
  tutupSaatKlikLatar = true,
  amanTutup = true,
  cegahGulirAwal = false,
  children,
}: {
  terbuka: boolean;
  onTutup: () => void;
  label?: string;
  animationType?: 'none' | 'slide' | 'fade';
  tinggiOtomatis?: boolean;
  tutupSaatKlikLatar?: boolean;
  amanTutup?: boolean;
  /** Untuk bacaan panjang, tombol pertama bisa jauh di bawah judul. */
  cegahGulirAwal?: boolean;
  children: React.ReactNode;
}) {
  const { mode, warna } = useTemaV2();
  const { pakaiSidebar, tinggi, lebarKonten } = useResponsifV2();
  const insets = useSafeAreaInsets();
  const kurangiGerak = useKurangiGerak();
  const pemicuSebelumnyaRef = useRef<HTMLElement | null>(null);
  const pernahTerbukaRef = useRef(false);
  const kontainerRef = useRef<View>(null);
  const onTutupRef = useRef(onTutup);
  onTutupRef.current = onTutup;
  const amanTutupRef = useRef(amanTutup);
  amanTutupRef.current = amanTutup;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (terbuka) {
      pernahTerbukaRef.current = true;
      pemicuSebelumnyaRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (jumlahDialogTerbukaWeb === 0) {
        overflowBodySebelumnyaWeb = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      }
      jumlahDialogTerbukaWeb += 1;

      let aktif = true;
      const timer = setTimeout(() => {
        if (!aktif) return;
        sinkronkanIsolasiLatarWeb();
        const dialogEl = kontainerRef.current as unknown as HTMLElement | null;
        const portals = Array.from(document.querySelectorAll('[role="dialog"]'));
        const portal =
          (dialogEl?.closest?.('[role="dialog"]') as HTMLElement | null) ??
          portals[portals.length - 1] ??
          dialogEl;
        if (portal) {
          const aktifSaatIni = document.activeElement;
          if (
            aktifSaatIni instanceof HTMLElement &&
            portal.contains(aktifSaatIni) &&
            aktifSaatIni !== portal
          ) {
            return;
          }
          const kontainerTarget =
            dialogEl instanceof HTMLElement && portal.contains(dialogEl) ? dialogEl : portal;
          const targets = ambilTargetFokus(kontainerTarget);
          const pertama = targets[0];
          if (pertama && typeof pertama.focus === 'function') {
            pertama.focus({ preventScroll: cegahGulirAwal });
          } else {
            const cadanganFokus =
              dialogEl instanceof HTMLElement
                ? dialogEl
                : portal instanceof HTMLElement
                  ? portal
                  : null;
            if (cadanganFokus) {
              if (!cadanganFokus.hasAttribute('tabindex')) {
                cadanganFokus.setAttribute('tabindex', '-1');
              }
              cadanganFokus.focus();
            }
          }
        }
      }, 20);

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.isComposing) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (e.repeat) return;
          if (amanTutupRef.current) {
            onTutupRef.current();
          }
          return;
        }
        if (e.key === 'Tab') {
          const portals = Array.from(document.querySelectorAll('[role="dialog"]'));
          const portal = portals[portals.length - 1];
          if (!portal) return;
          const dialogEl = kontainerRef.current as unknown as HTMLElement | null;
          const kontainerTarget =
            dialogEl instanceof HTMLElement && portal.contains(dialogEl) ? dialogEl : portal;
          const targets = ambilTargetFokus(kontainerTarget);
          if (targets.length === 0) {
            e.preventDefault();
            const cadanganFokus =
              kontainerTarget instanceof HTMLElement
                ? kontainerTarget
                : portal instanceof HTMLElement
                  ? portal
                  : null;
            if (cadanganFokus) {
              if (!cadanganFokus.hasAttribute('tabindex')) {
                cadanganFokus.setAttribute('tabindex', '-1');
              }
              cadanganFokus.focus();
            }
            return;
          }
          const pertama = targets[0];
          const terakhir = targets[targets.length - 1];
          const aktifEl = document.activeElement as HTMLElement | null;
          if (!aktifEl || aktifEl === kontainerTarget || !kontainerTarget.contains(aktifEl)) {
            e.preventDefault();
            (e.shiftKey ? terakhir : pertama).focus();
            return;
          }
          if (e.shiftKey && aktifEl === pertama) {
            e.preventDefault();
            terakhir.focus();
          } else if (!e.shiftKey && aktifEl === terakhir) {
            e.preventDefault();
            pertama.focus();
          }
        }
      };
      window.addEventListener('keydown', onKeyDown, true);
      return () => {
        aktif = false;
        clearTimeout(timer);
        window.removeEventListener('keydown', onKeyDown, true);
        jumlahDialogTerbukaWeb = Math.max(0, jumlahDialogTerbukaWeb - 1);
        sinkronkanIsolasiLatarWeb();
        if (jumlahDialogTerbukaWeb > 0) {
          requestAnimationFrame(() => sinkronkanIsolasiLatarWeb());
        }
      };
    }

    if (pernahTerbukaRef.current) {
      pernahTerbukaRef.current = false;
      const pemicu = pemicuSebelumnyaRef.current;
      pemicuSebelumnyaRef.current = null;
      requestAnimationFrame(() => {
        if (document.querySelector('[role="dialog"]')) return;
        if (pemicu && pemicu.isConnected && typeof pemicu.focus === 'function') {
          pemicu.focus();
          return;
        }
        const utama = document.getElementById('konten-utama');
        if (utama instanceof HTMLElement) {
          utama.focus();
        }
      });
    }
  }, [terbuka, cegahGulirAwal]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined' || !terbuka || !label) return;
    const dialogEl = kontainerRef.current as unknown as HTMLElement | null;
    const portal =
      (dialogEl?.closest?.('[role="dialog"]') as HTMLElement | null) ??
      Array.from(document.querySelectorAll('[role="dialog"]')).slice(-1)[0];
    if (portal && portal.getAttribute('aria-label') !== label) {
      portal.setAttribute('aria-label', label);
    }
  }, [terbuka, label]);

  const animasiWebAman = Platform.OS === 'web' || kurangiGerak ? 'none' : (animationType ?? 'slide');
  const tanganiTutupModal = () => {
    if (amanTutupRef.current) {
      onTutupRef.current();
    }
  };
  // Di Web Escape sudah ditangani saat keydown. React Native Web juga memanggil
  // onRequestClose saat keyup, yang bisa menutup dua tahap dalam satu tekanan.
  const mintaTutupNative = Platform.OS === 'web' ? undefined : tanganiTutupModal;

  if (!pakaiSidebar) {
    return (
      <Modal
        visible={terbuka}
        accessibilityLabel={label}
        animationType={animasiWebAman}
        onRequestClose={mintaTutupNative}
      >
        <View
          ref={kontainerRef}
          accessibilityViewIsModal
          style={StyleSheet.flatten([
            s.lapisMobile,
            {
              backgroundColor: warna.halaman,
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
            },
            Platform.OS === 'web' && s.overscrollContain,
          ])}
        >
          {children}
        </View>
      </Modal>
    );
  }

  const ruangAmanVertikal = ruang.r3 * 2 + garis.tipis * 2;
  const tinggiMaks = Math.min(tinggiDialogDesktop(tinggi), Math.max(220, tinggi - ruangAmanVertikal));

  return (
    <Modal
      visible={terbuka}
      transparent
      accessibilityLabel={label}
      animationType={Platform.OS === 'web' || kurangiGerak ? 'none' : 'fade'}
      onRequestClose={mintaTutupNative}
    >
      <View style={s.lapisDesktop}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          onStartShouldSetResponder={() => Boolean(tutupSaatKlikLatar && amanTutup)}
          onResponderRelease={tutupSaatKlikLatar ? tanganiTutupModal : undefined}
          style={StyleSheet.flatten([
            StyleSheet.absoluteFill,
            {
              backgroundColor: mode === 'gelap' ? warna.halaman : warna.teks,
              opacity: mode === 'gelap' ? 0.8 : 0.48,
            },
          ])}
          {...(Platform.OS === 'web'
            ? ({
                onClick: tutupSaatKlikLatar ? tanganiTutupModal : undefined,
                'aria-hidden': true,
              } as any)
            : null)}
        />
        <View
          ref={kontainerRef}
          accessibilityViewIsModal
          style={StyleSheet.flatten([
            s.dialogKartu,
            Platform.OS === 'web' && s.overscrollContain,
            mode === 'terang' ? elevasi.angkat : elevasi.datar,
            tinggiOtomatis ? { maxHeight: tinggiMaks } : { height: tinggiMaks },
            {
              maxWidth: lebarKonten('modal'),
              backgroundColor: warna.halaman,
              borderColor: warna.garisHalus,
            },
          ])}
        >
          <DialogKonteks.Provider value={true}>{children}</DialogKonteks.Provider>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  lapisMobile: {
    flex: 1,
  },
  lapisDesktop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: ruang.r3,
  },
  dialogKartu: {
    width: '100%',
    borderRadius: radius.besar,
    borderWidth: garis.tipis,
    overflow: 'hidden',
  },
  overscrollContain: {
    overscrollBehavior: 'contain',
  } as any,
});
