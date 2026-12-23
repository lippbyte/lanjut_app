"""Merangkum angka akhir dari semua keluaran verifikasi (hanya membaca). python angka-akhir.py > angka-akhir.txt"""
import json, glob, os, re, collections
S = 'shot'

def muat(p):
    try: return json.load(open(p, encoding='utf-8'))
    except Exception as e: return None

def judul(t): print('\n=== ' + t)

# --- matriks
for nama, folder in (('SEBELUM (UX-01)', 'sebelum'), ('SESUDAH (UX-02, kode akhir)', 'r5')):
    judul('Matriks ' + nama)
    d = muat(f'{S}/{folder}/ringkas-tangkap.json')
    if not d: print('  (tidak ada)'); continue
    r = d['ringkas']
    cls = [x['cls'] for x in r if x.get('cls') is not None]
    print('  halaman x viewport:', len(r), '| luapan terang>0:', sum(1 for x in r if x['luapanTerang']), '| luapan gelap>0:', sum(1 for x in r if x['luapanGelap']),
          '| CLS maks %.4f rata %.4f' % (max(cls), sum(cls) / len(cls)), '| layar galat API:', len(d['galat']), '| permintaan API:', d['permintaanApi'])
    pngs = glob.glob(f'{S}/{folder}/*.png'); print('  gambar:', len(pngs))

# --- latensi
for nama in ('hasil-latensi-sebelum', 'hasil-latensi'):
    judul(nama); d = muat(f'{S}/uji/{nama}.json')
    if d:
        for x in d:
            t = x.get('umpanPertamaMs')
            print('  %-58s umpan pertama %s | bingkai %s | pada 100 ms: %s' % (x['kontrol'], ('%6.1f ms' % t) if isinstance(t, (int, float)) else 'tidak terlihat', x.get('bingkai'), json.dumps(x.get('di100ms'))))
# --- kinerja
judul('kinerja'); d = muat(f'{S}/uji/hasil-kinerja.json')
if d:
    for k, v in d.items(): print('  %-34s bingkai %3d  p50 %.1f  p95 %.1f  maks %.1f  >33ms: %d  >50ms: %d' % (k, v['bingkai'], v['p50'], v['p95'], v['maks'], v['lebih33'], v['lebih50']))
# --- gerak
judul('gerak'); d = muat(f'{S}/uji/hasil-gerak.json')
if d:
    for mode, v in d.items():
        print(' ', mode, '| tekan:', json.dumps(v.get('tekan'))[:300], '| lipat:', json.dumps(v.get('lipat')))
# --- sentuh/papan
judul('sentuh'); d = muat(f'{S}/uji/hasil-sentuh.json')
if d:
    for k, v in d.items():
        if k == 'pageerror': print('  pageerror:', v); continue
        print('  %-28s batalTidakMengaktifkan=%s ketukMengaktifkan=%s | ditekan: %s | sesudahBatal: %s' % (k, v.get('batalTidakMengaktifkan'), v.get('ketukMengaktifkan'), json.dumps(v['umpan'].get('ditekan')), json.dumps(v['umpan'].get('sesudahBatal'))))
judul('papan'); d = muat(f'{S}/uji/hasil-papan.json')
if d:
    ada = [x for x in d['urutanTab'] if x]
    print('  setelah klik mouse:', d['setelahKlik']['outline'], '| pemberhentian Tab:', len(d['urutanTab']), '(%d berfokus)' % len(ada), '| tanpa cincin 2px:', [x['label'] for x in ada if 'solid 2px' not in (x.get('outline') or '')])
    print('  lipatPapan:', json.dumps(d.get('lipatPapan'))[:300]); print('  isiLipat:', json.dumps(d.get('isiLipat'))[:200]); print('  pageerror:', d.get('pageerror'))
# --- transisi
for nama, folder in (('normal', 'transisi-sesudah'), ('kurangi gerakan', 'transisi-sesudah-kurangi')):
    judul('transisi ' + nama)
    for f in sorted(glob.glob(f'{S}/{folder}/*.json')):
        d = muat(f)
        if d:
            print(' ', os.path.basename(f), 'pageerror', d.get('pageerror'))
            for x in d['hasil']: print('    ke %-14s bingkai %3d  maks %7.1f  >33ms %d | min: langit %s appbar %s tabbar %s lembar %s' % (x['ke'], x['bingkai'], x['maks'], x['lebih33'], x['langitMin'], x['appbarMin'], x['tabbarMin'], x['lembarMin']))
# --- investigasi
def cacah(p, papan=False):
    d = muat(p)
    if d is None: return None
    if papan:
        n = len(d); bad = [x for x in d if x.get('hilang') or not x.get('cincinTerhitung')]
        return n, len(bad), [x['label'] for x in bad]
    ev = [x for x in d if 'temuan' in x]; kena = [x for x in ev if x['temuan']]
    kat = collections.Counter(t.split(':')[0] for x in kena for t in x['temuan'])
    return len(d), len(ev), len(kena), dict(kat), [(x['label'], x['temuan']) for x in kena]
judul('investigasi (kode akhir lawan antara lawan sebelum)')
for nama, pola, papan in (
    ('mouse', ('inv-sebelum/analisis-investigasi-mouse-b-390x844.json', 'inv-sesudah/analisis-investigasi-mouse-b-390x844.json', 'inv-akhir-mouse/analisis-investigasi-mouse-b-390x844.json'), False),
    ('sentuh', ('inv-sebelum-sentuh/analisis-investigasi-sentuh-b-390x844.json', 'inv-sesudah-sentuh/analisis-investigasi-sentuh-b-390x844.json', 'inv-akhir-sentuh/analisis-investigasi-sentuh-b-390x844.json'), False),
    ('papan', ('inv-sebelum-papan/analisis-papan-cincin.json', 'inv-sesudah-papan/analisis-papan-cincin.json', 'inv-akhir-papan/analisis-papan-cincin.json'), True),
    ('tepi mouse', (None, 'inv-sesudah-bar-mouse/analisis-investigasi-mouse-bar-b-390x844.json', 'inv-akhir-bar-mouse/analisis-investigasi-mouse-bar-b-390x844.json'), False),
    ('tepi sentuh', (None, 'inv-sesudah-bar-sentuh/analisis-investigasi-sentuh-bar-b-390x844.json', 'inv-akhir-bar-sentuh/analisis-investigasi-sentuh-bar-b-390x844.json'), False),
    ('tepi papan', (None, 'inv-sesudah-bar-papan/analisis-papan-cincin.json', 'inv-akhir-bar-papan/analisis-papan-cincin.json'), True)):
    for etiket, p in zip(('sebelum', 'antara', 'AKHIR'), pola):
        if not p: continue
        r = cacah(f'{S}/{p}', papan)
        print('  %-11s %-8s %s' % (nama, etiket, r if r is None else (r if papan else r[:4]) if True else r))
        if r and not papan and etiket == 'AKHIR' and r[2]: print('      temuan akhir:', r[4])
        if r and papan and etiket == 'AKHIR' and r[1]: print('      cincin bermasalah:', r[2])
# --- gulir
judul('gulir')
for nama in ('gulir/gulir-sebelum.json', 'gulir/gulir-sesudah.json', 'gulir-akhir/gulir-sesudah.json'):
    d = muat(f'{S}/{nama}')
    if d: print(' ', nama, 'target:', [x['label'] for x in d], '| halaman bergulir (skrolTop maks):', [max(t['skrolTop'] for t in x['titik']) for x in d])
