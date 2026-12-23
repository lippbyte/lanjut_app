"""Membuat aset ilustrasi WebP yang dipakai aplikasi dari berkas master (master tidak diubah).

Pakai:  python scripts/aset-ilustrasi.py "<folder>/LANJUT-Assets/LANJUT"
Butuh Pillow dan numpy (hanya untuk membuat ulang aset; aplikasi tidak memerlukannya).

Yang dilakukan, tanpa menggambar ulang apa pun:
1. Alfa dibersihkan: sisa kabut (1 sampai 8) jadi transparan, hampir padat (247 ke atas) jadi padat.
2. Dipotong ke isi (dengan sedikit napas) lalu diperkecil ke ukuran tampil terbesar.
3. `sekolah`: bagian kanan ilustrasi lanskap (tanpa kelinci), tepi kiri dan bawah dipudarkan supaya menyatu
   dengan langit. Kelinci pendamping tampil terpisah, jadi tidak pernah ada dua kelinci.
"""
import pathlib
import sys

import numpy as np
from PIL import Image

AKAR = pathlib.Path(__file__).resolve().parent.parent
KELUARAN = AKAR / 'assets' / 'ilustrasi'
NAPAS = 6  # piksel transparan di sekeliling isi
MUTU = 86

# keluaran: (master, sisi yang dibatasi, batas piksel)
ASET = {
    'kelinci/menyapa': ('Kelinci/menyapa.png', 'tinggi', 600),
    'kelinci/eksplorasi': ('Kelinci/eksplorasi.png', 'tinggi', 600),
    'kelinci/membaca': ('Kelinci/membaca.png', 'tinggi', 600),
    'kelinci/folder': ('Kelinci/folder.png', 'tinggi', 600),
    'kelinci/piala': ('Kelinci/piala.png', 'tinggi', 600),
    'langit/awan': ('Ilustrasi/awan.png', 'lebar', 1080),
    'langit/kelinci-menuju-sekolah': ('Ilustrasi/kelinci-menuju-sekolah.png', 'lebar', 1200),
    'objek/laptop-kode': ('Objek-B/D1-laptop-kode.png', 'lebar', 360),
    'objek/buku': ('Objek-B/D2-buku.png', 'lebar', 360),
    'objek/toko-digital': ('Objek-B/D3-toko-digital.png', 'lebar', 360),
    'objek/kuliner': ('Objek-B/D4-kuliner.png', 'lebar', 360),
    'objek/tablet-pena': ('Objek-B/D5-tablet-pena.png', 'lebar', 360),
    'objek/sertifikat-medali': ('Objek-B/D6-sertifikat-medali.png', 'lebar', 360),
    'objek/folder-dokumen': ('Objek-B/D7-folder-dokumen.png', 'lebar', 360),
    'objek/kalender-checklist': ('Objek-B/D8-kalender-checklist.png', 'lebar', 360),
}
# Potongan lanskap tanpa kelinci: kotak pada master, lalu lebar pudar kiri dan bawah (piksel master).
SEKOLAH = ('Ilustrasi/kelinci-menuju-sekolah.png', (590, 325, 1434, 1037), 190, 130)


def bersihkan(im: Image.Image) -> Image.Image:
    a = np.array(im.convert('RGBA'))
    alfa = a[:, :, 3]
    alfa[alfa <= 8] = 0
    alfa[alfa >= 247] = 255
    a[alfa == 0] = 0  # warna di piksel tak terlihat tidak perlu disimpan
    return Image.fromarray(a, 'RGBA')


def potong_ke_isi(im: Image.Image) -> Image.Image:
    kotak = im.getchannel('A').getbbox()
    kiri, atas, kanan, bawah = kotak
    return im.crop((max(0, kiri - NAPAS), max(0, atas - NAPAS), min(im.width, kanan + NAPAS), min(im.height, bawah + NAPAS)))


def perkecil(im: Image.Image, sisi: str, batas: int) -> Image.Image:
    kini = im.height if sisi == 'tinggi' else im.width
    if kini <= batas:
        return im
    skala = batas / kini
    return im.resize((round(im.width * skala), round(im.height * skala)), Image.LANCZOS)


def pudarkan(im: Image.Image, kiri: int, bawah: int) -> Image.Image:
    a = np.array(im).astype(np.float32)
    tinggi, lebar = a.shape[:2]

    def mulus(t):
        t = np.clip(t, 0, 1)
        return t * t * (3 - 2 * t)

    topeng = mulus(np.arange(lebar) / kiri)[None, :] * mulus((tinggi - 1 - np.arange(tinggi)) / bawah)[:, None]
    a[:, :, 3] *= topeng
    return Image.fromarray(a.round().astype(np.uint8), 'RGBA')


def simpan(im: Image.Image, nama: str) -> pathlib.Path:
    tujuan = KELUARAN / f'{nama}.webp'
    tujuan.parent.mkdir(parents=True, exist_ok=True)
    im.save(tujuan, 'WEBP', quality=MUTU, alpha_quality=90, method=6)
    return tujuan


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    master = pathlib.Path(sys.argv[1])
    total_asal = total_hasil = 0
    for nama, (asal, sisi, batas) in ASET.items():
        hasil = simpan(perkecil(potong_ke_isi(bersihkan(Image.open(master / asal))), sisi, batas), nama)
        total_asal += (master / asal).stat().st_size
        total_hasil += hasil.stat().st_size
        with Image.open(hasil) as h:
            print(f'{nama:32s} {h.width}x{h.height} {(master / asal).stat().st_size / 1024:7.1f} KB -> {hasil.stat().st_size / 1024:6.1f} KB')
    asal, kotak, pudar_kiri, pudar_bawah = SEKOLAH
    hasil = simpan(pudarkan(bersihkan(Image.open(master / asal)).crop(kotak), pudar_kiri, pudar_bawah), 'langit/sekolah')
    with Image.open(hasil) as h:
        print(f"{'langit/sekolah (turunan)':32s} {h.width}x{h.height} {'':10s} -> {hasil.stat().st_size / 1024:6.1f} KB")
    print(f'total master {total_asal / 1024:.0f} KB -> {total_hasil / 1024:.0f} KB (tanpa turunan sekolah)')


if __name__ == '__main__':
    main()
