import sys
from PIL import Image
import numpy as np
src = sys.argv[1]
im = Image.open(src).convert('RGBA'); a = np.array(im).astype(float)
print(src, im.size)
R,G,B,A = a[...,0],a[...,1],a[...,2],a[...,3]
opaque = A > 250
white = opaque & (R>245)&(G>245)&(B>245)
blue = opaque & (B>R+30)
print('piksel opak:', int(opaque.sum()), ' putih opak:', int(white.sum()), ' biru opak:', int(blue.sum()))
partial = (A>5)&(A<=250)
print('piksel parsial (bayangan/tepi):', int(partial.sum()))
# warna rata-rata bagian parsial yang abu-abu
g = partial & (abs(R-G)<12)&(abs(G-B)<12)&(R<235)
print('parsial abu-abu:', int(g.sum()), ' rata-rata RGB', (R[g].mean() if g.sum() else 0), ' rata-rata alfa', (A[g].mean() if g.sum() else 0))
# warna L
print('warna L (median biru):', [int(np.median(c[blue])) for c in (R,G,B)])
def lum(c):
    c = np.array(c)/255.0
    c = np.where(c<=0.03928, c/12.92, ((c+0.055)/1.055)**2.4)
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def kontras(a,b):
    la,lb = lum(a),lum(b); hi,lo = max(la,lb),min(la,lb); return (hi+0.05)/(lo+0.05)
for nama, bg in [('halaman #F4F7FB',(244,247,251)),('putih #FFFFFF',(255,255,255)),('biruMuda #B4E1EB',(180,225,235)),('kepalaBerandaAtas?',(214,236,248)),('biru100 #E4F3F7',(228,243,247)),('navy #2F5273',(47,82,115)),('gelap #16294A',(22,41,74))]:
    print(f'  putih vs {nama:22s}: {kontras((255,255,255),bg):.2f}:1   biru L #78A4CB vs {nama}: {kontras((120,164,203),bg):.2f}:1')
