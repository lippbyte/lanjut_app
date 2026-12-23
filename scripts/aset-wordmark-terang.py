"""Menurunkan varian wordmark LANJUT untuk MODE TERANG: transparan, tanpa kapsul, huruf biru tua.

[USULAN VARIAN, perlu persetujuan brand dan Product Owner]
Aset resmi (`assets/lanjut-wordmark.png`, `assets/logo/lanjut-wordmark-trimmed.png`) hanya punya huruf PUTIH dan "L"
biru muda #78A4CB dengan bayangan abu-abu yang menyatu di piksel. Di atas permukaan terang aset itu hampir tak
terbaca (UX Refinement 02, bagian 6; temuan VIS03-02):

    permukaan terang        putih   "L" #78A4CB
    permukaan #F4F7FB       1,07:1  2,45:1
    halaman #FFFFFF         1,00:1  2,63:1
    app bar #B4E1EB         1,41:1  1,87:1
    langit atas #D4EEFE     1,22:1  2,10:1
    navy #2F5273 (kapsul)   8,15:1  3,10:1      <- inilah sebabnya kapsul navy dipakai sementara (opsi D)

PO meminta kapsul dihapus. Varian ini tidak menggambar ulang apa pun: ia hanya memetakan WARNA piksel aset resmi
(bentuk huruf, topi wisuda, dan kelinci tetap persis). Aturan pemetaan:
  - huruf dan benda putih  -> biru malam #2F5273 (sama dengan warna aksen mode terang);
  - garis dalam yang gelap (garis topi, garis kelinci) -> biru pucat, supaya detail tetap terbaca di atas biru malam;
  - "L" biru muda          -> #3E78AE (dituakan agar >= 3:1 di atas #B4E1EB; masih biru pembeda dari huruf lain);
  - bayangan jatuh bawaan  -> dibuang (di atas permukaan terang ia hanya mengotori tepi huruf).
Kontras hasilnya (median huruf; "L" = persentil ke-10): app bar #B4E1EB 5,79:1 ("L" 3,31:1), langit atas #D4EEFE 6,78:1
(3,88:1), permukaan #F4F7FB 7,59:1 (4,34:1), halaman #FFFFFF 8,15:1 (4,66:1).

Mode gelap tetap memakai aset resmi (huruf putih di atas permukaan gelap). Aset asli tidak diubah.

Pakai:  python scripts/aset-wordmark-terang.py          (butuh Pillow dan numpy, hanya untuk membuat ulang aset)
        python scripts/aset-wordmark-terang.py --uji   (juga mencetak tabel kontras)
"""
import pathlib
import sys

import numpy as np
from PIL import Image

AKAR = pathlib.Path(__file__).resolve().parent.parent
BERKAS = {
    AKAR / 'assets' / 'lanjut-wordmark.png': AKAR / 'assets' / 'lanjut-wordmark-terang.png',
    AKAR / 'assets' / 'logo' / 'lanjut-wordmark-trimmed.png': AKAR / 'assets' / 'logo' / 'lanjut-wordmark-trimmed-terang.png',
}

HURUF = np.array([47, 82, 115], dtype=np.float32)    # biruMalam #2F5273
GARIS = np.array([205, 226, 240], dtype=np.float32)  # garis dalam bentuk
LBIRU = np.array([62, 120, 174], dtype=np.float32)   # "L" #3E78AE


def turunkan(sumber: pathlib.Path, tujuan: pathlib.Path) -> None:
    gambar = Image.open(sumber).convert('RGBA')
    a = np.asarray(gambar).astype(np.float32)
    r, g, b, alfa = a[..., 0], a[..., 1], a[..., 2], a[..., 3] / 255.0
    terang = (r + g + b) / 3.0 / 255.0

    biru = (b - r > 28) & (alfa > 0.02)                   # "L" dan tepinya
    netral = ~biru
    bayangan = netral & (alfa < 0.62) & (terang < 0.62)   # bayangan jatuh yang menyatu di aset

    hasil = np.zeros_like(a)
    hasil[biru, 0:3] = LBIRU
    hasil[biru, 3] = alfa[biru] * 255.0
    t = np.clip((terang - 0.30) / 0.60, 0.0, 1.0)          # 0 = garis dalam, 1 = huruf
    t = t * t * (3.0 - 2.0 * t)
    warna = GARIS[None, None, :] * (1.0 - t[..., None]) + HURUF[None, None, :] * t[..., None]
    hasil[netral, 0:3] = warna[netral]
    hasil[netral, 3] = alfa[netral] * 255.0
    hasil[bayangan, 3] = 0.0

    Image.fromarray(np.clip(hasil, 0, 255).astype(np.uint8), 'RGBA').save(tujuan, optimize=True)
    print(f'{sumber.relative_to(AKAR)} -> {tujuan.relative_to(AKAR)}')


def luminans(c):
    c = np.array(c, dtype=np.float64) / 255.0
    c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def kontras(a, b):
    la, lb = luminans(a), luminans(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


if __name__ == '__main__':
    for sumber, tujuan in BERKAS.items():
        turunkan(sumber, tujuan)
    if '--uji' in sys.argv:
        permukaan = {
            'halaman #F4F7FB': (244, 247, 251), 'putih #FFFFFF': (255, 255, 255), 'app bar #B4E1EB': (180, 225, 235),
            'langit atas #D4EEFE': (212, 238, 254), 'biru muda #E4F3F7': (228, 243, 247),
        }
        for nama, bg in permukaan.items():
            print(f'  {nama:22s} huruf {kontras(HURUF, bg):5.2f}:1   L {kontras(LBIRU, bg):5.2f}:1')
