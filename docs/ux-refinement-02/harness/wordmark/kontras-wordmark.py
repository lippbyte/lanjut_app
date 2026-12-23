"""Mengukur kontras wordmark LANJUT per piksel terhadap permukaan di belakangnya (hanya membaca aset, tidak menulis apa pun).

  python kontras-wordmark.py <akar-repo>

Aset resmi  : assets/lanjut-wordmark.png          (huruf putih, "L" biru muda #78A4CB, bayangan abu-abu menyatu)
Varian      : assets/lanjut-wordmark-terang.png   (turunan resmi, transparan, huruf biru malam)  [USULAN, perlu persetujuan]

Kelas piksel (alfa >= 250, yaitu bagian padat dari bentuk):
  aset resmi : L = biru (b - r > 28); huruf = bukan biru dan terang (putih); garis = bukan biru dan gelap
  varian     : huruf = #2F5273, L = #3E78AE, garis dalam = #CDE2F0 (masing-masing toleransi 12 per kanal; piksel campuran di tepi diabaikan)
Dilaporkan: median kontras kelas "huruf" dan persentil ke-10 kelas "L" (angka terburuk yang masih mewakili bentuk).
Standar rujukan: 4,5:1 untuk teks biasa, 3:1 untuk teks besar dan grafik (WCAG 2.2, 1.4.3 dan 1.4.11).
"""
import sys
import numpy as np
from PIL import Image

akar = sys.argv[1] if len(sys.argv) > 1 else '.'
PERMUKAAN = {
    'app bar (biruMuda) #B4E1EB': (180, 225, 235),
    'langit atas (kepalaBerandaAtas) #D4EEFE': (212, 238, 254),
    'langit bawah (kepalaBerandaBawah) #E4F3F7': (228, 243, 247),
    'halaman #F4F7FB': (244, 247, 251),
    'putih #FFFFFF': (255, 255, 255),
    'biru malam #2F5273 (bekas kapsul)': (47, 82, 115),
    # Permukaan mode gelap yang benar-benar berada di belakang wordmark (theme/v2/warna.ts, warnaGelap)
    'gelap: app bar (kepalaAtas) #1E3761': (30, 55, 97),
    'gelap: permukaan (sidebar) #16294A': (22, 41, 74),
    'gelap: halaman (splash) #0C1B33': (12, 27, 51),
}


def lum(c):
    c = np.asarray(c, dtype=np.float64) / 255.0
    c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def kontras(a, bg):
    la, lb = lum(a), lum(bg)
    hi, lo = np.maximum(la, lb), np.minimum(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def ukur(berkas, varian=False):
    a = np.asarray(Image.open(berkas).convert('RGBA')).astype(np.float64)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    padat = al >= 250
    if varian:
        # Varian: huruf = biru malam (#2F5273), "L" = #3E78AE, garis dalam = #CDE2F0; piksel campuran di tepi diabaikan.
        def dekat(c, tol=12):
            return padat & (np.abs(r - c[0]) <= tol) & (np.abs(g - c[1]) <= tol) & (np.abs(b - c[2]) <= tol)
        huruf, biru, garis = dekat((47, 82, 115)), dekat((62, 120, 174)), dekat((205, 226, 240))
    else:
        biru = padat & ((b - r) > 28)
        rata = (r + g + b) / 3.0
        huruf = padat & ~biru & (rata > 150)
        garis = padat & ~biru & (rata <= 150)
    return {'L': a[biru][:, :3], 'huruf': a[huruf][:, :3], 'garis': a[garis][:, :3], 'ukuran': Image.open(berkas).size}


def baris(nama, k, bg):
    keluar = {}
    for kelas in ('huruf', 'L'):
        px = k[kelas]
        if len(px) == 0:
            keluar[kelas] = None
            continue
        c = kontras(px, np.array(bg, dtype=np.float64))
        keluar[kelas] = (float(np.median(c)), float(np.percentile(c, 10)), len(px))
    return keluar


resmi = ukur(f'{akar}/assets/lanjut-wordmark.png')
varian = ukur(f'{akar}/assets/lanjut-wordmark-terang.png', varian=True)
print('Aset resmi  :', resmi['ukuran'], {k: len(v) for k, v in resmi.items() if k != 'ukuran'}, '(jumlah piksel padat per kelas)')
print('Varian      :', varian['ukuran'], {k: len(v) for k, v in varian.items() if k != 'ukuran'})
print()
print(f'{"permukaan":44s} | {"resmi: huruf med":>16s} {"resmi: L p10":>13s} | {"varian: huruf med":>17s} {"varian: L p10":>14s}')
print('-' * 112)
for nama, bg in PERMUKAAN.items():
    a = baris('resmi', resmi, bg)
    v = baris('varian', varian, bg)
    f = lambda x, i: ('%.2f:1' % x[i]) if x else '-'
    print(f'{nama:44s} | {f(a["huruf"], 0):>16s} {f(a["L"], 1):>13s} | {f(v["huruf"], 0):>17s} {f(v["L"], 1):>14s}')
print()
print('Catatan: pada permukaan terang aset resmi (huruf putih) tidak mencapai 3:1; di atas biru malam (bekas kapsul) ia mencapai 8,15:1 tetapi kapsul dihapus atas permintaan PO. Mode gelap memakai aset resmi di atas permukaan yang lebih gelap lagi (baris "gelap:").')
