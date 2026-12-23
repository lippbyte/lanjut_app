"""Mendeteksi indikator Fast Refresh bawaan Expo (kotak #1B1D1E 40x40 di kiri bawah, 8 px dari tepi) pada tangkapan layar.
  python cek-indikator.py <folder> [<folder> ...]
Hanya membaca gambar. Mengeluarkan daftar berkas yang terdeteksi (indikator itu bukan UI produk; hanya ada di mode dev)."""
import sys, glob, os, re
import numpy as np
from PIL import Image

WARNA = np.array([27, 29, 30], dtype=np.int16)

def ada(path):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(np.int16)
    h, w = a.shape[:2]
    m = re.search(r'(\d+)x(\d+)', os.path.basename(path))
    skala = 1
    if m and int(m.group(1)) * 2 == w: skala = 2
    x0, x1, y0, y1 = 8 * skala, 48 * skala, h - 48 * skala, h - 8 * skala
    if y0 < 0 or x1 > w: return False
    blok = a[y0:y1, x0:x1]
    dekat = (np.abs(blok - WARNA).max(axis=2) <= 3)
    pecahan = dekat.mean()
    # di luar kotak (kiri, 4 px dari tepi) tidak boleh warna yang sama bila itu indikator sungguhan
    luar = a[h - 28 * skala, 3 * skala]
    luar_sama = (np.abs(luar - WARNA).max() <= 3)
    return pecahan >= 0.70 and not luar_sama

total = 0; kena = []
for folder in sys.argv[1:]:
    for f in sorted(glob.glob(os.path.join(folder, '**', '*.png'), recursive=True)):
        total += 1
        try:
            if ada(f): kena.append(f)
        except Exception as e:
            print('galat', f, e)
print(f'diperiksa {total} gambar; terdeteksi indikator pada {len(kena)}')
for f in kena: print(' ', f)
