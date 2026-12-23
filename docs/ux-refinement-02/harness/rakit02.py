# Merakit aset dokumentasi UX Refinement 02 dari tangkapan scratchpad (dijalankan dari folder ux02 harness).
#   python rakit02.py <repo>/docs/ux-refinement-02
# Menghasilkan: sebelum/ dan sesudah/ (JPEG q80, matriks 10 halaman x 5 viewport x terang/gelap), banding/ (sebelum|sesudah
# berdampingan: 390x844 terang dan gelap untuk semua halaman, viewport lain terang untuk halaman inti).
# SEBELUM = kode UX Refinement 01 yang diterima untuk review (tangkapan di shot/sebelum, diambil sebelum perubahan apa pun
# di UX-02); SESUDAH = kode akhir UX-02 (shot/r5). Tangkapan yang memperlihatkan layar galat API tidak dipakai.
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont

akar = sys.argv[1]
SEB = os.environ.get('SEB', 'shot/sebelum'); SES = os.environ.get('SES', 'shot/r5')
for d in ('sebelum', 'sesudah', 'banding'):
    os.makedirs(f'{akar}/{d}', exist_ok=True)

def galat(f):
    # Layar galat API (mis. 429) dikenali dari dominasi warna merah muda pada gambar kecil.
    im = Image.open(f).convert('RGB'); w, h = im.size
    px = list(im.resize((w // 4, h // 4)).getdata()); gelap = 'dark' in f; k = 0
    for r, g, b in px:
        if (not gelap and r > 225 and r - g >= 10 and r - b >= 8 and g < 245) or (gelap and 45 < r < 140 and r - g >= 18 and r - b >= 12): k += 1
    return 100 * k / len(px) > 5

def jpeg(src, dst):
    Image.open(src).convert('RGB').save(dst, 'JPEG', quality=80, optimize=True)

n = 0; lewat = 0
for sumber, tujuan in ((SEB, 'sebelum'), (SES, 'sesudah')):
    for f in sorted(glob.glob(f'{sumber}/*__*x*__*.png')):
        if galat(f):
            print('lewati (galat API pada tangkapan):', f); lewat += 1; continue
        jpeg(f, f'{akar}/{tujuan}/' + os.path.basename(f).replace('.png', '.jpg')); n += 1
print('jpeg', n, 'dilewati', lewat)

def font(ukuran):
    for nama in ('C:/Windows/Fonts/arial.ttf', 'arial.ttf', 'C:/Windows/Fonts/segoeui.ttf'):
        try: return ImageFont.truetype(nama, ukuran)
        except Exception: pass
    return ImageFont.load_default()

def banding(a, b, keluar, skala=1.0, judul=''):
    if not (os.path.exists(a) and os.path.exists(b)) or galat(a) or galat(b):
        print('lewati', keluar); return False
    ia = Image.open(a).convert('RGB'); ib = Image.open(b).convert('RGB')
    if skala != 1.0:
        ia = ia.resize((int(ia.width * skala), int(ia.height * skala)), Image.LANCZOS)
        ib = ib.resize((int(ib.width * skala), int(ib.height * skala)), Image.LANCZOS)
    tinggi = max(ia.height, ib.height); lebar = ia.width + ib.width + 36; kepala = 34
    c = Image.new('RGB', (lebar, tinggi + kepala + 12), (235, 237, 242)); d = ImageDraw.Draw(c); f = font(18)
    d.text((12, 8), 'SEBELUM (UX-01)' + (f'  {judul}' if judul else ''), fill=(120, 30, 30), font=f)
    d.text((ia.width + 24, 8), 'SESUDAH (UX-02)', fill=(20, 90, 50), font=f)
    c.paste(ia, (12, kepala)); c.paste(ib, (ia.width + 24, kepala))
    c.save(keluar, 'JPEG', quality=82, optimize=True); return True

HAL = ['arah-saya-segar', 'arah-saya-data', 'jelajah', 'bidang-kuliner', 'bidang-jalur-bekerja', 'langkah-saya', 'jalur-saya', 'jejak-waktu', 'tulis-tujuan', 'akun']
m = 0
for h in HAL:
    for mode in ('light', 'dark'):
        if banding(f'{SEB}/{h}__390x844__{mode}.png', f'{SES}/{h}__390x844__{mode}.png', f'{akar}/banding/{h}__390x844__{mode}.jpg', 1.0): m += 1
    for vp, sk in (('360x640', 1.0), ('430x932', 0.8), ('768x1024', 0.6), ('1280x800', 0.5)):
        if banding(f'{SEB}/{h}__{vp}__light.png', f'{SES}/{h}__{vp}__light.png', f'{akar}/banding/{h}__{vp}__light.jpg', sk): m += 1
print('banding', m)
