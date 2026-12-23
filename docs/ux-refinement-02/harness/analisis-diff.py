"""Analisis piksel investigasi artefak tekan (UX Refinement 02).
Memakai: python analisis-diff.py <folder-keluaran> <berkas-json> [awalan-montase]
Menghasilkan <folder>/montase/<id>.png (diam | hover | tekan+selisih merah | batal), <folder>/analisis-<mode>.json dan ringkasan di stdout.
Ambang selisih: jumlah selisih kanal RGB > 18 (menghindari derau antialias).
"""
import json, sys, os
import numpy as np
from PIL import Image, ImageDraw

folder, berkas = sys.argv[1], sys.argv[2]
data = json.load(open(os.path.join(folder, berkas), encoding='utf8'))
os.makedirs(os.path.join(folder, 'montase'), exist_ok=True)
DPR = 2
AMBANG = 18


def muat(nama):
    p = os.path.join(folder, nama)
    return np.array(Image.open(p).convert('RGB')).astype(int) if os.path.exists(p) else None


def selisih(a, b):
    if a is None or b is None or a.shape != b.shape:
        return None
    return np.abs(a - b).sum(axis=2) > AMBANG


def kotak_isi(m):
    if m is None or not m.any():
        return None
    ys, xs = np.where(m)
    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def label(gambar, teks):
    g = gambar.copy()
    d = ImageDraw.Draw(g)
    d.rectangle([0, 0, g.width, 13], fill=(30, 30, 30))
    d.text((3, 1), teks, fill=(255, 255, 255))
    return g


hasil = []
for r in data['kontrol']:
    if r.get('dilewati') or r.get('galat') or 'tekan' not in r:
        hasil.append({**{k: r[k] for k in ('rute', 'n', 'label', 'peran') if k in r}, 'catatan': r.get('dilewati') or r.get('galat') or 'tanpa tekan'})
        continue
    id_ = r['id']
    diam, hover, tekan, batal = (muat(f'{id_}__1-diam.png'), muat(f'{id_}__2-hover.png'), muat(f'{id_}__3-tekan.png'), muat(f'{id_}__4-batal.png'))
    k, kl = r['kotak'], r['klip']
    ex, ey = int((k['x'] - kl['x']) * DPR), int((k['y'] - kl['y']) * DPR)
    ew, eh = int(k['width'] * DPR), int(k['height'] * DPR)
    mt = selisih(diam, tekan)
    mb = selisih(diam, batal)
    mh = selisih(diam, hover)
    info = {'rute': r['rute'], 'n': r['n'], 'label': r['label'], 'peran': r['peran'], 'w': r['w'], 'h': r['h'], 'radiusKontrol': r['radius'], 'tanpaBentuk': bool(r['alfaLatar'] < 0.02 and r['tebalGaris'] in ('0px', '0') and not r['bayangan'])}
    if mt is not None:
        total = int(mt.sum())
        bb = kotak_isi(mt)
        luas_el = max(1, ew * eh)
        info['luasSelisihTekan'] = round(total / luas_el, 3)
        if bb:
            bw, bh = bb[2] - bb[0] + 1, bb[3] - bb[1] + 1
            info['isiKotakSelisih'] = round(total / max(1, bw * bh), 3)
            info['kotakSelisih'] = f'{int(bw / DPR)}x{int(bh / DPR)}'
            # Bentuk sorotan: bulatan (halo ikon) memenuhi ~pi/4 kotaknya; persegi panjang hampir penuh. Sudut: cek empat pojok kotak.
            aspek = bw / max(1, bh)
            x0, y0, x1, y1 = bb
            w3 = 3
            pojok = [mt[y0:y0 + w3, x0:x0 + w3].any(), mt[y0:y0 + w3, x1 - w3 + 1:x1 + 1].any(), mt[y1 - w3 + 1:y1 + 1, x0:x0 + w3].any(), mt[y1 - w3 + 1:y1 + 1, x1 - w3 + 1:x1 + 1].any()]
            if 0.85 <= aspek <= 1.18 and 0.66 <= info['isiKotakSelisih'] <= 0.90 and not any(pojok):
                info['bentukSelisih'] = 'bulatan'
            elif all(pojok):
                info['bentukSelisih'] = 'persegi panjang bersudut tajam'
            else:
                info['bentukSelisih'] = 'persegi panjang bersudut membulat'
        # selisih di luar kotak kontrol
        luar = mt.copy()
        luar[max(0, ey):ey + eh, max(0, ex):ex + ew] = False
        info['selisihDiLuarKotak'] = round(int(luar.sum()) / max(1, total), 3) if total else 0
        # isi nyata kontrol tanpa bentuk: piksel yang berbeda dari warna latar tepi crop
        if info['tanpaBentuk'] and diam is not None:
            tepi = np.concatenate([diam[:max(1, ey - 2), :].reshape(-1, 3), diam[ey + eh + 2:, :].reshape(-1, 3), diam[:, :max(1, ex - 2)].reshape(-1, 3), diam[:, ex + ew + 2:].reshape(-1, 3)]) if (ey > 4 and ex > 4) else diam.reshape(-1, 3)
            latar = np.median(tepi, axis=0)
            dalam = diam[ey:ey + eh, ex:ex + ew]
            isi = np.abs(dalam - latar).sum(axis=2) > 60
            bi = kotak_isi(isi)
            if bi:
                info['kotakIsi'] = f'{int((bi[2] - bi[0] + 1) / DPR)}x{int((bi[3] - bi[1] + 1) / DPR)}'
                info['rasioSelisihKeIsi'] = round(((bb[2] - bb[0] + 1) * (bb[3] - bb[1] + 1)) / max(1, (bi[2] - bi[0] + 1) * (bi[3] - bi[1] + 1)), 2) if bb else None
    if mb is not None:
        info['menempelSesudahBatal'] = round(int(mb.sum()) / max(1, ew * eh), 4)
    if mh is not None:
        info['luasSelisihHover'] = round(int(mh.sum()) / max(1, ew * eh), 3)
    tk = r.get('tekan') or {}
    ly = tk.get('lapisan')
    info['lapisanSaatTekan'] = ly
    info['transformSaatTekan'] = tk.get('transform')
    info['outlineSaatTekan'] = tk.get('outline')
    info['pilihanTeks'] = r.get('pilihanTeks')
    bt = r.get('batal') or {}
    info['outlineSesudahBatal'] = bt.get('outline')
    info['transformSesudahBatal'] = bt.get('transform')
    # --- keputusan ---
    temuan = []
    # Warna permukaan tujuan (ubin pilihan belum terpilih): sorotan = pratinjau bentuk yang akan ia jadi, bukan bayangan.
    PERMUKAAN = ('rgb(244, 247, 251)', 'rgb(22, 41, 74)')
    pratinjau = bool(ly) and str(ly.get('latar')) in PERMUKAAN
    info['pratinjauPermukaan'] = pratinjau
    if info['tanpaBentuk'] and ly and ly['opasitas'] > 0.05 and info.get('luasSelisihTekan', 0) > 0.3 and info.get('isiKotakSelisih', 0) > 0.75 and (info.get('rasioSelisihKeIsi') or 0) > 1.6 and not pratinjau and info.get('bentukSelisih') != 'bulatan':
        temuan.append('A: persegi/kotak umpan di atas kontrol tanpa bentuk (lebih besar dari isinya)')
    elif info['tanpaBentuk'] and ly and ly['opasitas'] > 0.05 and info.get('bentukSelisih') != 'bulatan' and info.get('luasSelisihTekan', 0) > 0.3 and info.get('isiKotakSelisih', 0) > 0.75 and (info.get('rasioSelisihKeIsi') or 0) > 1.6 and pratinjau:
        info['catatanPratinjau'] = 'P: sorotan berupa pratinjau permukaan tujuan (bukan bayangan), bersudut membulat'
    if info.get('selisihDiLuarKotak', 0) > 0.12:
        temuan.append('B: umpan meluber di luar kotak kontrol')
    if info.get('menempelSesudahBatal', 0) > 0.01:
        temuan.append('C: bekas umpan menempel sesudah batal')
    tf = info.get('transformSaatTekan')
    if tf not in (None, 'none', 'matrix(1, 0, 0, 1, 0, 0)') and r['w'] >= 280:
        # Susut mendatar total (pt) = lebar * (1 - skala). Sampai 4,5 pt dianggap bergeser sedikit, bukan mengempis.
        import re as _re
        m = _re.match(r'matrix\(([-\d.e]+),', tf or '')
        skala = float(m.group(1)) if m else 1.0
        info['susutMendatarPt'] = round(r['w'] * (1 - skala), 2)
        if info['susutMendatarPt'] > 4.5:
            temuan.append(f"D: permukaan lebar mengecil saat ditekan ({info['susutMendatarPt']} pt)")
    if ly:
        try:
            rl = float(str(ly['radius']).replace('px', '').split(' ')[0])
            rk = float(str(r['radius']).replace('px', '').split(' ')[0])
            if abs(rl - rk) > 4 and ly['opasitas'] > 0.05 and not info['tanpaBentuk']:
                temuan.append(f'E: sudut sorotan ({rl:g}) tidak sama dengan sudut kontrol ({rk:g})')
        except Exception:
            pass
    if (info.get('outlineSesudahBatal') or '').startswith('solid') or (info.get('outlineSaatTekan') or '').startswith('solid'):
        temuan.append('F: cincin fokus tampil pada penunjuk/sentuh')
    if (info.get('pilihanTeks') or 0) > 0:
        temuan.append('G: teks terpilih saat tekan-tahan')
    info['temuan'] = temuan
    hasil.append(info)
    # --- montase ---
    if diam is not None and tekan is not None:
        kerangka = []
        for nama, g in (('diam', diam), ('hover', hover), ('tekan', tekan), ('batal', batal)):
            if g is None:
                continue
            img = Image.fromarray(g.astype('uint8'))
            if nama == 'tekan' and mt is not None:
                lap = np.array(img).copy()
                lap[mt] = (0.45 * lap[mt] + 0.55 * np.array([255, 0, 60])).astype('uint8')
                img = Image.fromarray(lap)
            kerangka.append(label(img, nama + (f" {ly['opasitas']}" if nama == 'tekan' and ly else '')))
        tinggi = max(f.height for f in kerangka)
        lebar = sum(f.width for f in kerangka) + 6 * (len(kerangka) - 1)
        m = Image.new('RGB', (lebar, tinggi), (60, 60, 60))
        x = 0
        for f in kerangka:
            m.paste(f, (x, 0)); x += f.width + 6
        m.save(os.path.join(folder, 'montase', id_ + '.png'))

json.dump(hasil, open(os.path.join(folder, 'analisis-' + berkas), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
# ringkasan
jumlah = {}
for h in hasil:
    for t in h.get('temuan', []):
        jumlah[t.split(':')[0]] = jumlah.get(t.split(':')[0], 0) + 1
print('kontrol dianalisis:', sum(1 for h in hasil if 'temuan' in h), ' dilewati:', sum(1 for h in hasil if 'temuan' not in h))
print('jumlah temuan per jenis:', jumlah)
for h in hasil:
    if h.get('temuan'):
        print(f"- {h['rute']} #{h['n']} [{h['peran']} {h['w']}x{h['h']}] {h['label'][:38]!r}: " + ' | '.join(h['temuan']) + f"  (selisih {h.get('kotakSelisih')} {h.get('bentukSelisih')}, isi {h.get('kotakIsi')}, lapisan {h['lapisanSaatTekan']['opasitas'] if h.get('lapisanSaatTekan') else None})")
bulat = [h for h in hasil if h.get('bentukSelisih') == 'bulatan']
pre = [h for h in hasil if h.get('catatanPratinjau')]
print('sorotan bulatan (halo ikon, sesuai rancangan):', len(bulat), '| pratinjau permukaan:', len(pre))
for h in pre:
    print(f"  pratinjau: {h['rute']} {h['label'][:30]!r} -> {h.get('bentukSelisih')}, {h.get('kotakSelisih')}")
