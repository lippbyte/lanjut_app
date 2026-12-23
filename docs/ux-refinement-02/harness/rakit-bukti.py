# Merakit bukti UX Refinement 02 dari scratchpad ke docs/ux-refinement-02/bukti (dijalankan dari folder ux02 harness).
#   python rakit-bukti.py <repo>/docs/ux-refinement-02 [bagian ...]
# Bagian: artefak, uji, matriks, wordmark, transisi, jalan  (tanpa argumen = semuanya yang berkasnya ada)
# Hanya menyalin hasil ukur dan gambar. Tidak ada berkas akun/sesi/kredensial yang disalin.
import os, sys, glob, json, shutil
from PIL import Image, ImageDraw, ImageFont

akar = sys.argv[1]
bagian = sys.argv[2:] or ['artefak', 'uji', 'matriks', 'wordmark', 'transisi', 'jalan', 'keadaan', 'bersama']
SHOT = os.environ.get('SHOT', 'shot')


def buat(*p):
    d = os.path.join(akar, 'bukti', *p); os.makedirs(d, exist_ok=True); return d


def salin(src, dst):
    if os.path.exists(src):
        shutil.copyfile(src, dst); return 1
    print('  tidak ada:', src); return 0


def jpeg(src, dst, q=84, skala=1.0):
    im = Image.open(src).convert('RGB')
    if skala != 1.0: im = im.resize((int(im.width * skala), int(im.height * skala)), Image.LANCZOS)
    im.save(dst, 'JPEG', quality=q, optimize=True)


def font(ukuran):
    for nama in ('C:/Windows/Fonts/arial.ttf', 'arial.ttf', 'C:/Windows/Fonts/segoeui.ttf'):
        try: return ImageFont.truetype(nama, ukuran)
        except Exception: pass
    return ImageFont.load_default()


def banding(a, b, keluar, judul=''):
    if not (os.path.exists(a) and os.path.exists(b)): print('  lewati', keluar); return 0
    ia = Image.open(a).convert('RGB'); ib = Image.open(b).convert('RGB')
    tinggi = max(ia.height, ib.height); kepala = 34
    c = Image.new('RGB', (ia.width + ib.width + 36, tinggi + kepala + 12), (235, 237, 242)); d = ImageDraw.Draw(c); f = font(18)
    d.text((12, 8), 'SEBELUM (UX-01)' + (f'  {judul}' if judul else ''), fill=(120, 30, 30), font=f)
    d.text((ia.width + 24, 8), 'SESUDAH (UX-02)', fill=(20, 90, 50), font=f)
    c.paste(ia, (12, kepala)); c.paste(ib, (ia.width + 24, kepala))
    c.save(keluar, 'JPEG', quality=82, optimize=True); return 1


def tumpuk(atas, bawah, keluar, lebar=1700):
    """SEBELUM di atas, SESUDAH di bawah (strip montase empat panel: diam | hover | tekan | sesudah batal)."""
    if not (os.path.exists(atas) and os.path.exists(bawah)): print('  lewati', keluar); return 0
    ia = Image.open(atas).convert('RGB'); ib = Image.open(bawah).convert('RGB')
    def sesuaikan(im):
        return im.resize((lebar, max(1, int(im.height * lebar / im.width))), Image.LANCZOS)
    ia, ib = sesuaikan(ia), sesuaikan(ib)
    kepala = 26; c = Image.new('RGB', (lebar, ia.height + ib.height + kepala * 2 + 14), (235, 237, 242)); d = ImageDraw.Draw(c); f = font(17)
    d.text((8, 4), 'SEBELUM (UX-01):  diam | hover | tekan (selisih piksel merah) | sesudah batal', fill=(120, 30, 30), font=f)
    c.paste(ia, (0, kepala))
    y2 = kepala + ia.height + 8
    d.text((8, y2 + 4), 'SESUDAH (UX-02)', fill=(20, 90, 50), font=f)
    c.paste(ib, (0, y2 + kepala))
    c.save(keluar, 'JPEG', quality=84, optimize=True); return 1


if 'artefak' in bagian:
    d = buat('artefak'); n = 0
    # Analisis per putaran. SEBELUM = kode UX-01; SESUDAH = kode akhir UX-02 (putaran terakhir, setelah perubahan terakhir pada Sentuh);
    # "antara" = putaran perbaikan sebelum itu, disimpan agar jejaknya terlihat.
    peta = [
        ('inv-sebelum/analisis-investigasi-mouse-b-390x844.json', 'mouse-sebelum.json'),
        ('inv-akhir-mouse/analisis-investigasi-mouse-b-390x844.json', 'mouse-sesudah.json'),
        ('inv-sebelum-sentuh/analisis-investigasi-sentuh-b-390x844.json', 'sentuh-sebelum.json'),
        ('inv-akhir-sentuh/analisis-investigasi-sentuh-b-390x844.json', 'sentuh-sesudah.json'),
        ('inv-sebelum-papan/analisis-papan-cincin.json', 'papan-sebelum.json'),
        ('inv-akhir-papan/analisis-papan-cincin.json', 'papan-sesudah.json'),
        ('inv-akhir-bar-mouse/analisis-investigasi-mouse-bar-b-390x844.json', 'tepi-mouse-sesudah.json'),
        ('inv-akhir-bar-sentuh/analisis-investigasi-sentuh-bar-b-390x844.json', 'tepi-sentuh-sesudah.json'),
        ('inv-akhir-bar-papan/analisis-papan-cincin.json', 'tepi-papan-sesudah.json'),
        ('gulir/gulir-sebelum.json', 'gulir-sebelum.json'),
        ('gulir-akhir/gulir-sesudah.json', 'gulir-sesudah.json'),
        # Pengukuran mentah (keadaan piksel dan gaya terhitung per kontrol) untuk yang mau memeriksa ulang angkanya
        ('inv-sebelum/investigasi-mouse-b-390x844.json', 'mentah/mouse-sebelum.json'),
        ('inv-akhir-mouse/investigasi-mouse-b-390x844.json', 'mentah/mouse-sesudah.json'),
        ('inv-sebelum-sentuh/investigasi-sentuh-b-390x844.json', 'mentah/sentuh-sebelum.json'),
        ('inv-akhir-sentuh/investigasi-sentuh-b-390x844.json', 'mentah/sentuh-sesudah.json'),
        ('inv-sebelum-papan/investigasi-papan-b-390x844.json', 'mentah/papan-sebelum.json'),
        ('inv-akhir-papan/investigasi-papan-b-390x844.json', 'mentah/papan-sesudah.json'),
        # Putaran antara (sebelum perubahan terakhir pada Sentuh, atau putaran perbaikan pertama dan kedua): hanya analisis
        ('inv-sesudah/analisis-investigasi-mouse-b-390x844.json', 'antara/mouse-sebelum-patch-akhir.json'),
        ('inv-sesudah-awal/analisis-investigasi-mouse-b-390x844.json', 'antara/mouse-putaran1.json'),
        ('inv-sesudah-sentuh/analisis-investigasi-sentuh-b-390x844.json', 'antara/sentuh-sebelum-patch-akhir.json'),
        ('inv-sesudah-sentuh-awal/analisis-investigasi-sentuh-b-390x844.json', 'antara/sentuh-putaran1.json'),
        ('inv-sesudah-papan/analisis-papan-cincin.json', 'antara/papan-sebelum-patch-akhir.json'),
        ('inv-sesudah-papan-lama/analisis-papan-cincin.json', 'antara/papan-putaran1.json'),
        ('inv-sesudah-papan-b/analisis-papan-cincin.json', 'antara/papan-putaran2.json'),
        ('inv-sesudah-bar-mouse/analisis-investigasi-mouse-bar-b-390x844.json', 'antara/tepi-mouse-sebelum-patch-akhir.json'),
        ('inv-sesudah-bar-sentuh/analisis-investigasi-sentuh-bar-b-390x844.json', 'antara/tepi-sentuh-sebelum-patch-akhir.json'),
        ('inv-sesudah-bar-papan/analisis-papan-cincin.json', 'antara/tepi-papan-sebelum-patch-akhir.json'),
        ('inv-sesudah-bar-papan-b/analisis-papan-cincin.json', 'antara/tepi-papan-putaran1.json'),
        ('gulir/gulir-sesudah.json', 'antara/gulir-sebelum-patch-akhir.json'),
    ]
    os.makedirs(os.path.join(d, 'mentah'), exist_ok=True); os.makedirs(os.path.join(d, 'antara'), exist_ok=True)
    for s_, t in peta: n += salin(f'{SHOT}/{s_}', os.path.join(d, t))
    # Montase: strip empat panel per kontrol, dipotong di sekitar kontrol: diam | hover | tekan (selisih piksel ditandai merah) | sesudah batal
    for s_, t in [('inv-sebelum', 'mouse-sebelum'), ('inv-akhir-mouse', 'mouse-sesudah'),
                  ('inv-sebelum-sentuh', 'sentuh-sebelum'), ('inv-akhir-sentuh', 'sentuh-sesudah'),
                  ('inv-akhir-bar-mouse', 'tepi-mouse-sesudah'), ('inv-akhir-bar-sentuh', 'tepi-sentuh-sesudah')]:
        md = os.path.join(d, 'montase', t); os.makedirs(md, exist_ok=True)
        for f in sorted(glob.glob(f'{SHOT}/{s_}/montase/*.png')):
            jpeg(f, os.path.join(md, os.path.basename(f).replace('.png', '.jpg')), q=86); n += 1
    # Pasangan sebelum/sesudah yang sama persis (nama kontrol sama) ditumpuk menjadi satu gambar
    pasang = [('inv-sebelum', 'inv-akhir-mouse', 'mouse'), ('inv-sebelum-sentuh', 'inv-akhir-sentuh', 'sentuh')]
    td = os.path.join(d, 'montase-banding'); os.makedirs(td, exist_ok=True)
    for sb, ss, mode in pasang:
        for f in sorted(glob.glob(f'{SHOT}/{sb}/montase/*.png')):
            nama = os.path.basename(f)
            g = f'{SHOT}/{ss}/montase/{nama}'
            if os.path.exists(g): n += tumpuk(f, g, os.path.join(td, f'{mode}__' + nama.replace('.png', '.jpg')))
    print('artefak:', n, 'berkas')

if 'uji' in bagian:
    d = buat('uji'); n = 0
    for f in sorted(glob.glob(f'{SHOT}/uji/hasil-*.json')) + sorted(glob.glob(f'{SHOT}/uji/cek-*.json')):
        n += salin(f, os.path.join(d, os.path.basename(f)))
    for f in sorted(glob.glob(f'{SHOT}/uji/*-log.txt')):
        n += salin(f, os.path.join(d, os.path.basename(f)))
    fd = os.path.join(d, 'font130'); os.makedirs(fd, exist_ok=True)
    for f in sorted(glob.glob(f'{SHOT}/uji/font130-*.png')) + sorted(glob.glob(f'{SHOT}/uji/cek-segar130-*.png')):
        jpeg(f, os.path.join(fd, os.path.basename(f).replace('.png', '.jpg')), q=84); n += 1
    # Hasil pemindai independen untuk tiga tes baseline alur-masuk-v2 (semua pelanggar, bukan hanya yang pertama)
    n += salin(f'{SHOT}/pindai-alur-masuk.txt', os.path.join(d, 'pindai-alur-masuk-v2.txt'))
    # Putaran awal teks 130 persen (sebelum tambalan indikator dev dan perubahan Sentuh terakhir): hanya JSON dan log, sebagai jejak
    fa = os.path.join(fd, 'antara'); os.makedirs(fa, exist_ok=True)
    n += salin(f'{SHOT}/uji-font130-lama/hasil-font130.json', os.path.join(fa, 'hasil-font130-putaran-awal.json'))
    n += salin(f'{SHOT}/uji-font130-lama/font130-log.txt', os.path.join(fa, 'font130-log-putaran-awal.txt'))
    # Perintah dan daftar berkas tes yang sebenarnya dijalankan
    daftar = open(f'{SHOT}/daftar-terarah.txt', encoding='utf8').read().split()
    dua_belas = daftar[:12]
    with open(os.path.join(d, 'daftar-tes.txt'), 'w', encoding='utf8') as f:
        f.write('# Perintah dan daftar berkas tes UX Refinement 02. Dijalankan dari folder server/ pada kode akhir.\n')
        f.write('# NODE_ENV=test dan OPENROUTER_API_KEY= (kosong) pada semuanya; DB_NAME=lanjut_test (basis data uji terisolasi) bila tes memakai basis data.\n')
        f.write('# Gerbang isolasi (dari akar repo): DB_NAME=lanjut_test node docs/redesign-05/05D-harness/gerbang.js\n')
        f.write('# TypeScript (dari akar repo): npx tsc --noEmit\n\n')
        f.write('## Suite lintas layar 12 berkas (05C)\nnode --test ' + ' '.join(dua_belas) + '\n\n')
        f.write('## Suite terarah 32 berkas\nnode --test ' + ' '.join(daftar) + '\n\n')
        f.write('## Suite server penuh\nNODE_ENV=test DB_NAME=lanjut_test OPENROUTER_API_KEY= node --test --test-reporter=spec tests/*.test.js\n')
    n += 1
    print('uji:', n, 'berkas')

if 'matriks' in bagian:
    d = buat('matriks'); n = 0
    n += salin(f'{SHOT}/sebelum/ringkas-tangkap.json', os.path.join(d, 'ringkas-sebelum.json'))
    n += salin(f'{SHOT}/r5/ringkas-tangkap.json', os.path.join(d, 'ringkas-sesudah.json'))
    n += salin(f'{SHOT}/sebelum-matriks.log', os.path.join(d, 'matriks-sebelum.log'))
    n += salin(f'{SHOT}/r5-matriks.log', os.path.join(d, 'matriks-sesudah.log'))
    # Pengukuran ulang satu butir luapan (layar pembuka yang masih memudar) sesudah layar pembuka selesai
    n += salin(f'{SHOT}/cek-luapan/cek-luapan.json', os.path.join(d, 'cek-luapan-arah-saya-1280.json'))
    for i in (1, 2, 3):
        n += salin(f'{SHOT}/cek-arah-1280-{i}/ringkas-tangkap.json', os.path.join(d, f'cek-luapan-ulang-{i}.json'))
    for nama in ('awal', 'mapan'):
        src = f'{SHOT}/cek-luapan/{nama}.png'
        if os.path.exists(src): jpeg(src, os.path.join(d, f'cek-luapan-arah-saya-1280-{nama}.jpg'), q=84); n += 1
    print('matriks:', n, 'berkas')

if 'wordmark' in bagian:
    d = buat('wordmark'); n = 0
    n += salin('wordmark/kontras-wordmark.txt', os.path.join(d, 'kontras-wordmark.txt'))
    # Halaman publik dan splash, sebelum (kapsul) | sesudah (transparan), 390x844 terang dan gelap
    for hal in ('selamat-datang', 'masuk', 'daftar', 'splash'):
        for mode in ('light', 'dark'):
            n += banding(f'{SHOT}/sebelum-publik/{hal}__{mode}__390x844.png', f'{SHOT}/sesudah-publik/{hal}__{mode}__390x844.png',
                         os.path.join(d, f'banding-{hal}__{mode}__390x844.jpg'), hal)
    # Aset: resmi dan varian di atas tiga permukaan, sebagai bukti visual kontras
    for nama in ('asli-di-abu', 'asli-di-navy', 'terang-di-permukaan', 'terang-penuh', 'trimmed-terang-cek'):
        s = f'wordmark/{nama}.png'
        if os.path.exists(s): jpeg(s, os.path.join(d, f'aset-{nama}.jpg'), q=88); n += 1
    print('wordmark:', n, 'berkas')

if 'transisi' in bagian:
    d = buat('transisi'); n = 0
    for sub in ('transisi-sesudah', 'transisi-sesudah-kurangi'):
        for f in sorted(glob.glob(f'{SHOT}/{sub}/*.json')): n += salin(f, os.path.join(d, os.path.basename(f)))
        for f in sorted(glob.glob(f'{SHOT}/{sub}/*.png')):
            jpeg(f, os.path.join(d, os.path.basename(f).replace('.png', '.jpg')), q=84); n += 1
    print('transisi:', n, 'berkas')

if 'jalan' in bagian:
    d = buat('jalan'); n = 0
    n += salin(f'{SHOT}/jalan2/hasil-jalan-ux02.json', os.path.join(d, 'hasil-jalan-ux02.json'))
    for f in sorted(glob.glob(f'{SHOT}/jalan2/*.png')):
        jpeg(f, os.path.join(d, os.path.basename(f).replace('.png', '.jpg')), q=84); n += 1
    for f in sorted(glob.glob(f'{SHOT}/jalan2/*.txt')) + sorted(glob.glob(f'{SHOT}/jalan2/*.log')): n += salin(f, os.path.join(d, os.path.basename(f)))
    # Dua kegagalan awal yang disebabkan skrip (bukan kode produk): log dan tangkapan, supaya jejaknya terlihat
    pa = os.path.join(d, 'percobaan-awal'); os.makedirs(pa, exist_ok=True)
    n += salin(f'{SHOT}/jalan2-percobaan1/jalan-log.txt', os.path.join(pa, 'jalan-log-percobaan1.txt'))
    for nama, src in (('gagal-11', f'{SHOT}/jalan2-percobaan1/gagal-11.png'), ('gagal-14', f'{SHOT}/jalan2-l14-uji/gagal-14.png')):
        if os.path.exists(src): jpeg(src, os.path.join(pa, nama + '.jpg'), q=84); n += 1
    # Urutan penyelesaian langkah: potongan 390x150 di sekitar kotak sebelum dan sesudah ketukan
    bingkai = [('12a-selesai-t0', 'sebelum ketukan'), ('12b-selesai-t1', '>= 70 ms'), ('12b-selesai-t2', '>= 160 ms'),
               ('12b-selesai-t3', '>= 300 ms'), ('12b-selesai-t4', '>= 600 ms'), ('12b-selesai-t5', '>= 1400 ms')]
    ada = [(f'{SHOT}/jalan2/{k}.png', e) for k, e in bingkai if os.path.exists(f'{SHOT}/jalan2/{k}.png')]
    if ada:
        ims = [(Image.open(f).convert('RGB'), e) for f, e in ada]
        w, h = ims[0][0].size; kol = 2; baris = (len(ims) + kol - 1) // kol; kepala = 24
        lembar = Image.new('RGB', (kol * (w + 12) + 12, baris * (h + kepala + 10) + 10), (235, 237, 242)); dr = ImageDraw.Draw(lembar); ft = font(16)
        for i, (im, e) in enumerate(ims):
            x = 12 + (i % kol) * (w + 12); y = 10 + (i // kol) * (h + kepala + 10)
            dr.text((x, y + 2), e, fill=(40, 60, 90), font=ft); lembar.paste(im, (x, y + kepala))
        lembar.save(os.path.join(d, 'urutan-penyelesaian.jpg'), 'JPEG', quality=86, optimize=True); n += 1
    print('jalan:', n, 'berkas')

if 'bersama' in bagian:
    # Komponen bersama v2 di layar di luar halaman v2 (rute tak dikenal, masuk-google tanpa parameter)
    d = buat('bersama'); n = 0
    for f in sorted(glob.glob(f'{SHOT}/bersama/*.png')):
        jpeg(f, os.path.join(d, os.path.basename(f).replace('.png', '.jpg')), q=84); n += 1
    n += salin(f'{SHOT}/bersama/hasil-bersama.json', os.path.join(d, 'hasil-bersama.json'))
    print('bersama:', n, 'berkas')

if 'keadaan' in bagian:
    # Keadaan memuat, galat, dan pemulihan pada backend nyata (harness/galat.js): jaringan diperlambat lewat CDP,
    # kuota API nyata dihabiskan sampai server menjawab 429, "Coba lagi" ditekan sesudah jendela kuota berganti.
    d = buat('keadaan'); n = 0
    for f in sorted(glob.glob(f'{SHOT}/galat/*.png')):
        jpeg(f, os.path.join(d, os.path.basename(f).replace('.png', '.jpg')), q=84); n += 1
    for f in sorted(glob.glob(f'{SHOT}/galat/*.json')) + sorted(glob.glob(f'{SHOT}/galat/*-log.txt')):
        n += salin(f, os.path.join(d, os.path.basename(f)))
    # Pemeriksaan ulang luapan sesaat pada galat Jalur Saya (API diblokir di peramban, tanpa memakai kuota)
    n += salin(f'{SHOT}/cek-luapan-galat/cek-luapan-galat.json', os.path.join(d, 'cek-luapan-galat-jalur-saya.json'))
    for nama in ('awal', 'mapan'):
        src = f'{SHOT}/cek-luapan-galat/{nama}.png'
        if os.path.exists(src): jpeg(src, os.path.join(d, f'cek-luapan-galat-jalur-saya-{nama}.jpg'), q=84); n += 1
    print('keadaan:', n, 'berkas')

