"""
Menurunkan varian wordmark LANJUT untuk MODE TERANG: transparan, tanpa kapsul, huruf biru tua.
Sumber: aset resmi (huruf putih, "L" biru, bayangan abu-abu menyatu di piksel). Tidak ada gambar baru yang dibuat dari nol,
hanya pemetaan warna piksel dari aset resmi (kelinci, topi, dan bentuk huruf tetap utuh).

Pakai: python turunkan.py <sumber.png> <tujuan.png> [--uji]
"""
import sys
import numpy as np
from PIL import Image

HURUF = np.array([47, 82, 115], dtype=np.float32)        # biruMalam #2F5273, sama dengan warna aksen mode terang
GARIS = np.array([205, 226, 240], dtype=np.float32)      # garis halus di dalam bentuk (garis topi, garis kelinci)
LBIRU = np.array([62, 120, 174], dtype=np.float32)       # "L" dituakan dari #78A4CB agar >= 3:1 di atas #B4E1EB


def turunkan(sumber: str, tujuan: str) -> None:
    im = Image.open(sumber).convert('RGBA')
    a = np.asarray(im).astype(np.float32)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3] / 255.0
    lum = (r + g + b) / 3.0 / 255.0

    biru = (b - r > 28) & (al > 0.02)                    # "L" dan tepinya
    netral = ~biru
    bayangan = netral & (al < 0.62) & (lum < 0.62)        # bayangan jatuh yang menyatu di aset: dibuang

    hasil = np.zeros_like(a)
    # "L": warna dituakan, alfa asli (tepi halus tetap)
    hasil[biru, 0:3] = LBIRU
    hasil[biru, 3] = al[biru] * 255.0
    # Netral: terang -> huruf biru tua, gelap (garis dalam) -> garis pucat; alfa asli
    t = np.clip((lum - 0.30) / 0.60, 0.0, 1.0)            # 0 = garis, 1 = huruf
    t = t * t * (3.0 - 2.0 * t)
    warna = GARIS[None, None, :] * (1.0 - t[..., None]) + HURUF[None, None, :] * t[..., None]
    hasil[netral, 0:3] = warna[netral]
    hasil[netral, 3] = al[netral] * 255.0
    hasil[bayangan, 3] = 0.0

    Image.fromarray(np.clip(hasil, 0, 255).astype(np.uint8), 'RGBA').save(tujuan, optimize=True)


def luminans(c):
    c = np.array(c, dtype=np.float64) / 255.0
    c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def kontras(a, b):
    la, lb = luminans(a), luminans(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


if __name__ == '__main__':
    turunkan(sys.argv[1], sys.argv[2])
    if '--uji' in sys.argv:
        permukaan = {
            'halaman #F4F7FB': (244, 247, 251), 'putih #FFFFFF': (255, 255, 255), 'app bar #B4E1EB': (180, 225, 235),
            'langit atas #D4EEFE': (212, 238, 254), 'biru muda #E4F3F7': (228, 243, 247), 'biru #95BDD7': (149, 189, 215),
        }
        print('huruf biru tua #2F5273 / "L" #3E78AE terhadap permukaan terang:')
        for n, bg in permukaan.items():
            print(f'  {n:22s} huruf {kontras(HURUF, bg):5.2f}:1   L {kontras(LBIRU, bg):5.2f}:1')
