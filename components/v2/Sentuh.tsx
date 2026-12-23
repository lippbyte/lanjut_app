import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';

import { useKurangiGerak } from '../../hooks/useKurangiGerak';
import { gerakBoleh } from '../../lib/kurangiGerak';
import {
  fokusTerlihat,
  jedaUmpanTekan,
  sisaTampilUmpan,
  skalaTekanUntukLebar,
  sudutLapisan,
  tanpaSudut,
  watakTekan,
  type JenisTekan,
} from '../../lib/umpanSentuh';
import {
  indeksSasaranPanahRadio,
  indeksSasaranPanahTab,
  nilaiAriaCheckedV2,
  nilaiAriaSelectedV2,
  perluAktivasiEnterLink,
  perluAktivasiSpasiKustom,
} from '../../lib/aksesibilitasKeyboardV2';
import { garis, gerak, radius, ukuran } from '../../theme/v2';
import { useTemaV2 } from '../../theme/v2/konteks';

/**
 * Dasar semua kontrol yang bisa ditekan di komponen v2 (LANJUT_029, dua mode LANJUT_031b).
 * Satu-satunya pemakai Pressable di folder ini, supaya aturan berikut tidak bisa terlewat:
 *   - target sentuh minimal ukuran.sentuhMin (48) ke dua arah;
 *   - peran (accessibilityRole) dan label wajib;
 *   - keadaan nonaktif, sibuk, terpilih, dan terbuka dibacakan lewat accessibilityState;
 *   - cincin fokus terlihat saat dijangkau papan ketik atau pembaca layar (bukan hanya warna:
 *     garis 2 pt di luar kontrol). UX Refinement 01: cincin TIDAK muncul karena ketukan atau klik
 *     (di web diputuskan oleh `:focus-visible`), sebab bingkai yang menempel setelah disentuh terbaca
 *     sebagai kotak seleksi statis, bukan umpan balik.
 *
 * UX Refinement 02 ("Seamless Companion"): umpan mengikuti BENTUK YANG TERLIHAT, bukan kotak area sentuh.
 * Penyelidikan di aplikasi nyata (mouse, sentuh, papan ketik) menemukan akar "persegi yang tidak diinginkan":
 *   1. teks di dalam kontrol terseleksi saat tekan-seret atau tekan-tahan (kotak biru milik peramban), karena
 *      `user-select` tidak dimatikan. Sekarang dimatikan di akar kontrol (web);
 *   2. lapisan keadaan menutup seluruh area sentuh walau kontrolnya hanya teks, ikon kecil, atau gambar bebas,
 *      jadi muncul persegi/kapsul berwarna yang bukan bentuk apa pun di halaman. Sekarang tiap `tekan` punya
 *      bentuk umpan sendiri (lihat `JenisTekan` di lib/umpanSentuh.ts): lapisan hanya untuk permukaan yang
 *      memang terlihat, bulatan halo untuk ikon, isi meredup untuk baris dan tautan, skala untuk gambar bebas;
 *   3. permukaan lebar ikut mengecil (skala). Hanya kontrol kecil yang mengecil sekarang;
 *   4. cincin fokus pada kontrol tanpa sudut berupa persegi tajam, dan terpotong di dalam wadah `overflow`.
 *      Sekarang cincinnya bersudut radius.sedang dan bisa digambar di dalam (`cincin="dalam"`).
 *
 * Umpan lain yang tetap dari UX Refinement 01:
 *   - lapisan keadaan memudar (opacity) dan skala (transform) berjalan di thread native; lapisan mengikuti sudut
 *     kontrolnya. Perubahan warna latar/garis dari `gaya` dihaluskan lewat transisi CSS di web;
 *   - kontrol tanpa sudut tidak berganti latar saat ditekan atau di-hover (sisa pola lama di `gaya` layar);
 *   - "Kurangi gerakan": tanpa skala dan tanpa transisi; umpan berganti seketika (tetap memberi tanda).
 *
 * Waktu: tekan yang lebih singkat dari `gerak.tekan.tampilMin` tetap terlihat sekilas; di layar sentuh umpan
 * menunggu `gerak.tekan.jedaSentuh` supaya jari yang mulai menggulir tidak membuat sorotan berkedip.
 */
export type PeranSentuh = Extract<AccessibilityRole, 'button' | 'link' | 'radio' | 'checkbox' | 'switch' | 'tab'>;

export type KeadaanSentuh = { ditekan: boolean; fokus: boolean; hover: boolean };

export type { JenisTekan };
/**
 * Warna lapisan keadaan: `aksen` untuk permukaan netral, `padaAksen` untuk permukaan berlatar aksen, `permukaan` untuk
 * ubin yang belum punya bentuk saat diam (lapisannya memperlihatkan permukaan yang akan ia jadi, bukan bayangan).
 */
export type WarnaLapisan = 'aksen' | 'padaAksen' | 'permukaan';
/** Letak cincin fokus: `luar` (bawaan) atau `dalam` untuk kontrol di wadah yang memotong tepinya (`overflow`). */
export type LetakCincin = 'luar' | 'dalam';

const NATIVE = Platform.OS !== 'web';
const [x1, y1, x2, y2] = gerak.kurva.standar;
const KURVA = Easing.bezier(x1, y1, x2, y2);
const PressableAnimasi = Animated.createAnimatedComponent(Pressable);
const SKALA = {
  tombol: gerak.tekan.skalaTombol,
  ikon: gerak.tekan.skalaIkon,
  bebas: gerak.tekan.skalaBebas,
  tanpa: 1,
} as const;
const TRANSISI_WEB = {
  transitionProperty: 'background-color, border-color, box-shadow, color',
  transitionDuration: `${gerak.durasi.cepat}ms`,
  transitionTimingFunction: `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`,
} as unknown as ViewStyle;
// Teks di dalam kontrol bukan bacaan: menyeret atau menahan jari/mouse di atasnya tidak boleh memilih teks.
const TANPA_PILIH_WEB = {
  userSelect: 'none',
  WebkitUserSelect: 'none',
  WebkitTouchCallout: 'none',
} as const;

/** Penunjuk kasar (layar sentuh) di web; dibaca sekali saat kontrol dipasang. */
function penunjukKasar(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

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
  tekan,
  lapisan = 'aksen',
  cincin = 'luar',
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
  /** Watak umpan tekan (lihat JenisTekan). Bawaan: `baris` bila kontrol tanpa sudut, selain itu `kartu`. */
  tekan?: JenisTekan;
  lapisan?: WarnaLapisan;
  cincin?: LetakCincin;
  gaya?: (k: KeadaanSentuh) => StyleProp<ViewStyle>;
  children: React.ReactNode | ((k: KeadaanSentuh) => React.ReactNode);
}) {
  const { warna } = useTemaV2();
  const kurangiGerak = useKurangiGerak();
  const [fokus, setFokus] = useState(false);
  const [tekanMentah, setTekanMentah] = useState(false);
  const [hoverMentah, setHoverMentah] = useState(false);
  const mati = nonaktif || sibuk;
  const ditekan = tekanMentah && !mati;
  const hover = hoverMentah && !mati;
  const boleh = gerakBoleh(kurangiGerak);
  // Gaya diam kontrol (tanpa tekan, fokus, hover): dasar sudut lapisan keadaan dan penentu watak umpan bawaan.
  const diam = useMemo(
    () => StyleSheet.flatten(gaya?.({ ditekan: false, fokus: false, hover: false })) as ViewStyle | undefined,
    [gaya]
  );
  const persegi = tanpaSudut(diam);
  const jenis: JenisTekan = tekan ?? (persegi ? 'baris' : 'kartu');
  const watak = watakTekan(jenis);
  const skala = useRef(new Animated.Value(1)).current;
  const lapis = useRef(new Animated.Value(0)).current;
  const redam = useRef(new Animated.Value(1)).current;
  // Lebar kontrol (dibaca saat tekan): tombol lebar nyaris tidak mengecil, supaya tidak terbaca sebagai kotak yang mengempis.
  const lebarKontrol = useRef(0);
  const kuatTekan = lapisan === 'permukaan' ? gerak.tekan.lapisanPermukaanTekan : gerak.tekan.lapisanTekan;
  const kuatHover = lapisan === 'permukaan' ? gerak.tekan.lapisanPermukaanHover : gerak.tekan.lapisanHover;
  useEffect(() => {
    const targetLapis = ditekan ? kuatTekan : hover ? kuatHover : 0;
    const targetRedam = ditekan ? gerak.tekan.redamTekan : hover ? gerak.tekan.redamHover : 1;
    const skalaTekan =
      watak.skala === 'tombol'
        ? skalaTekanUntukLebar(SKALA.tombol, lebarKontrol.current, gerak.tekan.susutMaks)
        : SKALA[watak.skala];
    const targetSkala = ditekan ? skalaTekan : 1;
    if (!gerakBoleh(kurangiGerak)) {
      // "Kurangi gerakan": umpan tetap memberi tanda, tetapi berganti seketika dan tanpa skala.
      lapis.setValue(targetLapis);
      redam.setValue(targetRedam);
      skala.setValue(1);
      return;
    }
    const durasi = ditekan ? gerak.tekan.masuk : gerak.tekan.keluar;
    const anim = Animated.parallel([
      Animated.timing(lapis, { toValue: targetLapis, duration: durasi, easing: KURVA, useNativeDriver: NATIVE }),
      Animated.timing(redam, { toValue: targetRedam, duration: durasi, easing: KURVA, useNativeDriver: NATIVE }),
      Animated.timing(skala, { toValue: targetSkala, duration: durasi, easing: KURVA, useNativeDriver: NATIVE }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [ditekan, hover, kurangiGerak, watak.skala, kuatTekan, kuatHover, lapis, redam, skala]);

  // Tekan yang sangat singkat (klik cepat) tetap terlihat sekilas; sesudahnya umpan memudar lembut.
  const mulaiTekan = useRef(0);
  const tundaLepas = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (tundaLepas.current) clearTimeout(tundaLepas.current);
    },
    []
  );
  const saatTekan = () => {
    if (tundaLepas.current) {
      clearTimeout(tundaLepas.current);
      tundaLepas.current = null;
    }
    mulaiTekan.current = Date.now();
    setTekanMentah(true);
  };
  const saatLepas = () => {
    const sisa = gerakBoleh(kurangiGerak) ? sisaTampilUmpan(mulaiTekan.current, Date.now(), gerak.tekan.tampilMin) : 0;
    if (sisa > 0) {
      tundaLepas.current = setTimeout(() => {
        tundaLepas.current = null;
        setTekanMentah(false);
      }, sisa);
    } else {
      setTekanMentah(false);
    }
  };
  const jeda = useMemo(() => jedaUmpanTekan(Platform.OS === 'web', penunjukKasar(), gerak.tekan.jedaSentuh), []);

  // Web: tanpa pilih-teks dan tanpa sorotan ketuk bawaan browser (warna dari token, bukan literal).
  const tanpaPilih = useMemo(
    () => ({ ...TANPA_PILIH_WEB, WebkitTapHighlightColor: warna.transparan }) as unknown as ViewStyle,
    [warna]
  );

  const s = useMemo(
    () =>
      StyleSheet.create({
        dasar: { minHeight: ukuran.sentuhMin, minWidth: ukuran.sentuhMin },
        // Outline mengikuti radius kontrolnya sendiri, jadi radius tidak ditimpa di sini.
        // zIndex: cincin kontrol yang difokus tidak boleh tertutup latar saudara berikutnya (urutan lukis mengikuti urutan pohon).
        fokus: { outlineColor: warna.fokus, outlineWidth: garis.fokus, outlineStyle: 'solid', outlineOffset: garis.fokus, zIndex: 1 },
        // Kontrol tanpa sudut: cincin tetap bersudut (bukan persegi tajam). Di wadah yang memotong tepi: cincin di dalam.
        fokusSudut: { borderRadius: radius.sedang },
        fokusDalam: { outlineOffset: -garis.fokus * 2 },
        wadahHalo: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
        halo: { width: ukuran.halo, height: ukuran.halo, borderRadius: radius.pil },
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
          // Selalu diisi, termasuk 0 untuk mouse: react-native-web menganggap `delayPressIn` yang tidak diisi sebagai
          // 50 ms (DEFAULT_PRESS_DELAY_MS di PressResponder), sehingga umpan tekan mouse baru mulai ~90 ms sesudah klik.
          delayPressIn: jeda,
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

  const sudut = useMemo(() => sudutLapisan(diam, radius.sedang), [diam]);
  const warnaLapisan = lapisan === 'padaAksen' ? warna.teksPadaAksen : lapisan === 'permukaan' ? warna.permukaan : warna.aksen;
  const adaUmpan = jenis !== 'tanpa';
  // Kontrol tanpa sudut: latar diamnya dipertahankan; umpan datang dari bentuk umpannya, bukan pergantian latar persegi.
  const tahanLatar = adaUmpan && persegi && (ditekan || hover);

  return (
    <PressableAnimasi
      nativeID={nativeID}
      onPress={mati ? undefined : onPress}
      disabled={nonaktif}
      onPressIn={saatTekan}
      onPressOut={saatLepas}
      onLayout={(e) => {
        lebarKontrol.current = e.nativeEvent.layout.width;
      }}
      onHoverIn={() => setHoverMentah(true)}
      onHoverOut={() => setHoverMentah(false)}
      onFocus={(e: unknown) => setFokus(fokusTerlihat(e as { target?: unknown; currentTarget?: unknown }, Platform.OS === 'web'))}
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
      style={[
        StyleSheet.flatten([gaya?.({ ditekan, fokus, hover }), s.dasar, fokus && s.fokus]),
        fokus && persegi ? s.fokusSudut : null,
        fokus && cincin === 'dalam' ? s.fokusDalam : null,
        tahanLatar ? { backgroundColor: diam?.backgroundColor ?? warna.transparan } : null,
        Platform.OS === 'web' ? tanpaPilih : null,
        Platform.OS === 'web' && boleh ? TRANSISI_WEB : null,
        watak.skala !== 'tanpa' ? { transform: [{ scale: skala }] } : null,
        watak.redam ? { opacity: redam } : null,
      ]}
    >
      {typeof children === 'function' ? children({ ditekan, fokus, hover }) : children}
      {watak.lapisan === 'kontrol' ? (
        // Lapisan keadaan di atas isi (urutan DOM terakhir) supaya tetap terlihat pada isi yang tidak tembus
        // (gradasi, gambar); tidak menangkap sentuhan, dan seluruhnya mengikuti sudut kontrol.
        <Animated.View
          pointerEvents="none"
          aria-hidden={Platform.OS === 'web' ? true : undefined}
          style={[StyleSheet.absoluteFill, sudut, { backgroundColor: warnaLapisan, opacity: lapis }]}
        />
      ) : watak.lapisan === 'halo' ? (
        // Ikon: bulatan yang memeluk simbol, di tengah area sentuh 48 (bukan persegi 48).
        <Animated.View pointerEvents="none" aria-hidden={Platform.OS === 'web' ? true : undefined} style={s.wadahHalo}>
          <Animated.View style={[s.halo, { backgroundColor: warnaLapisan, opacity: lapis }]} />
        </Animated.View>
      ) : null}
    </PressableAnimasi>
  );
}
