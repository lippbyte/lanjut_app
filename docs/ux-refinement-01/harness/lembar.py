# Lembar kontak: python lembar.py <keluar.png> <skala> <file1> <file2> ...
import sys
from PIL import Image, ImageDraw
keluar, skala, *berkas = sys.argv[1:]
skala = float(skala)
ims = []
for b in berkas:
    im = Image.open(b).convert('RGB')
    im = im.resize((int(im.width*skala), int(im.height*skala)), Image.LANCZOS)
    ims.append(im)
w = sum(i.width for i in ims) + 8*(len(ims)+1); h = max(i.height for i in ims) + 16
c = Image.new('RGB', (w, h), (120,120,120)); x = 8
for i in ims:
    c.paste(i, (x, 8)); x += i.width + 8
c.save(keluar); print(keluar, c.size)
