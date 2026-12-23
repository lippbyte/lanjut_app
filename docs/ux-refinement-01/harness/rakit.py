# Merakit aset dokumentasi UX Refinement 01 dari tangkapan scratchpad.
#   python rakit.py <repo>/docs/ux-refinement-01
# Menghasilkan: sebelum/, sesudah/ (JPEG q80), banding/ (sebelum|sesudah berdampingan, 390x844 terang+gelap, dan
# semua viewport untuk halaman inti), bukti/ (artefak tekan), rekaman/ (diisi terpisah).
import sys, os, glob, shutil
from PIL import Image, ImageDraw, ImageFont

akar = sys.argv[1]
SEB = 'shot/sebelum'; SES = 'shot/sesudah'
os.makedirs(f'{akar}/sebelum', exist_ok=True); os.makedirs(f'{akar}/sesudah', exist_ok=True); os.makedirs(f'{akar}/banding', exist_ok=True)

def galat(f):
    # Tangkapan yang memperlihatkan keadaan galat API (mis. 429 batas laju) tidak dipakai sebagai bukti.
    im = Image.open(f).convert('RGB'); w, h = im.size
    px = list(im.resize((w // 4, h // 4)).getdata()); gelap = 'dark' in f; k = 0
    for r, g, b in px:
        if (not gelap and r > 225 and r - g >= 10 and r - b >= 8 and g < 245) or (gelap and 45 < r < 140 and r - g >= 18 and r - b >= 12): k += 1
    return 100 * k / len(px) > 5

def simpan_jpeg(src, dst, skala=1.0):
    im = Image.open(src).convert('RGB')
    if skala != 1.0:
        im = im.resize((int(im.width * skala), int(im.height * skala)), Image.LANCZOS)
    im.save(dst, 'JPEG', quality=80, optimize=True)

n = 0
for sumber, tujuan in ((SEB, 'sebelum'), (SES, 'sesudah')):
    for f in sorted(glob.glob(f'{sumber}/*__*x*__*.png')):
        if galat(f):
            print('lewati (galat API pada tangkapan):', f); continue
        simpan_jpeg(f, f'{akar}/{tujuan}/' + os.path.basename(f).replace('.png', '.jpg')); n += 1
print('jpeg', n)

def font(ukuran):
    for nama in ('arial.ttf', 'C:/Windows/Fonts/arial.ttf', 'C:/Windows/Fonts/segoeui.ttf'):
        try:
            return ImageFont.truetype(nama, ukuran)
        except Exception:
            pass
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
    d.text((12, 8), 'SEBELUM' + (f'  {judul}' if judul else ''), fill=(120, 30, 30), font=f)
    d.text((ia.width + 24, 8), 'SESUDAH', fill=(20, 90, 50), font=f)
    c.paste(ia, (12, kepala)); c.paste(ib, (ia.width + 24, kepala))
    c.save(keluar, 'JPEG', quality=82, optimize=True); return True

HAL = ['arah-saya-segar', 'arah-saya-data', 'jelajah', 'bidang-kuliner', 'langkah-saya', 'jalur-saya', 'jejak-waktu', 'tulis-tujuan', 'akun']
m = 0
for h in HAL:
    for mode in ('light', 'dark'):
        if banding(f'{SEB}/{h}__390x844__{mode}.png', f'{SES}/{h}__390x844__{mode}.png', f'{akar}/banding/{h}__390x844__{mode}.jpg', 1.0): m += 1
    # viewport lain: hanya terang, skala kecil agar berkas ringan
    for vp, sk in (('360x640', 1.0), ('430x932', 0.8), ('768x1024', 0.6), ('1280x800', 0.5)):
        if banding(f'{SEB}/{h}__{vp}__light.png', f'{SES}/{h}__{vp}__light.png', f'{akar}/banding/{h}__{vp}__light.jpg', sk): m += 1
print('banding', m)
