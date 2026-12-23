"""Analisis cincin fokus papan ketik (UX Refinement 02). Memakai: python analisis-papan.py <folder> <berkas-json>
Untuk tiap kontrol: ada cincin (outline) terhitung? Apakah cincin terlihat di keempat sisi (tidak terpotong wadah)?
Selisih piksel antara crop 'diam' dan 'fokus', dibaca per sisi pada pita di sekitar tepi kontrol."""
import json, sys, os
import numpy as np
from PIL import Image

folder, berkas = sys.argv[1], sys.argv[2]
data = json.load(open(os.path.join(folder, berkas), encoding='utf8'))
DPR = 2
AMBANG = 18


def muat(n):
    p = os.path.join(folder, n)
    return np.array(Image.open(p).convert('RGB')).astype(int) if os.path.exists(p) else None


hasil = []
for r in data['kontrol']:
    if r.get('dilewati') or r.get('galat') or 'fokus' not in r:
        continue
    diam, fokus = muat(r['id'] + '__1-diam.png'), muat(r['id'] + '__2-fokus.png')
    if diam is None or fokus is None or diam.shape != fokus.shape:
        continue
    m = np.abs(diam - fokus).sum(axis=2) > AMBANG
    k, kl = r['kotak'], r['klip']
    ex, ey = int((k['x'] - kl['x']) * DPR), int((k['y'] - kl['y']) * DPR)
    ew, eh = int(k['width'] * DPR), int(k['height'] * DPR)
    H, W = m.shape
    # Keabsahan tangkapan: bagian dalam kontrol (lebih dari 8 pt dari tepi) tidak boleh berubah antara 'diam' dan 'fokus'.
    # Bila berubah banyak, halaman bergeser di antara dua tangkapan dan selisihnya bukan cincin.
    ins = 8 * DPR
    dalam = m[max(0, ey + ins):max(0, ey + eh - ins), max(0, ex + ins):max(0, ex + ew - ins)]
    ruid = float(dalam.mean()) if dalam.size else 0.0
    if ruid > 0.03:
        hasil.append({'rute': r['rute'], 'label': r['label'], 'peran': r['peran'], 'w': r['w'], 'h': r['h'], 'outline': (r.get('fokus') or {}).get('outline'), 'sisi': {}, 'hilang': [], 'cincinTerhitung': False, 'tidakSah': round(ruid, 3)})
        continue
    pita = 12 * DPR  # sampai 12 pt di luar dan di dalam tepi
    sisa = 10 * DPR
    def ada(y0, y1, x0, x1):
        y0, y1, x0, x1 = max(0, y0), min(H, y1), max(0, x0), min(W, x1)
        return int(m[y0:y1, x0:x1].sum()) if y1 > y0 and x1 > x0 else 0
    sisi = {
        'atas': ada(ey - pita, ey + 6 * DPR, ex + sisa, ex + ew - sisa),
        'bawah': ada(ey + eh - 6 * DPR, ey + eh + pita, ex + sisa, ex + ew - sisa),
        'kiri': ada(ey + sisa, ey + eh - sisa, ex - pita, ex + 6 * DPR),
        'kanan': ada(ey + sisa, ey + eh - sisa, ex + ew - 6 * DPR, ex + ew + pita),
    }
    # sisi dianggap ada bila tersentuh >= separuh panjang sisi * lebar cincin minimal 1 px
    panjang = {'atas': ew - 2 * sisa, 'bawah': ew - 2 * sisa, 'kiri': eh - 2 * sisa, 'kanan': eh - 2 * sisa}
    lengkap = {s: sisi[s] >= max(4, panjang[s] * 0.5) for s in sisi}
    # tepi crop: kontrol yang menempel tepi layar tidak bisa dinilai pada sisi yang terpotong crop
    kena_tepi = {'atas': ey - pita < 0, 'bawah': ey + eh + pita > H, 'kiri': ex - pita < 0, 'kanan': ex + ew + pita > W}
    hilang = [s for s in lengkap if not lengkap[s] and not kena_tepi[s]]
    f = r.get('fokus') or {}
    hasil.append({'rute': r['rute'], 'label': r['label'], 'peran': r['peran'], 'w': r['w'], 'h': r['h'], 'outline': f.get('outline'), 'sisi': lengkap, 'hilang': hilang,
                  'cincinTerhitung': (f.get('outline') or '').startswith('solid')})
json.dump(hasil, open(os.path.join(folder, 'analisis-papan-cincin.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
ada_cincin = [h for h in hasil if h['cincinTerhitung']]
tidak_sah = [h for h in hasil if h.get('tidakSah') is not None]
print('kontrol dinilai:', len(hasil) - len(tidak_sah), '| cincin terhitung (outline solid):', len([h for h in ada_cincin]), '| tangkapan tidak sah (halaman bergeser):', len(tidak_sah))
for h in tidak_sah:
    print(f"  ! tidak sah: {h['rute']} {h['label'][:40]!r} ruid={h['tidakSah']}")
print('cincin terpotong di sisi tertentu:')
for h in hasil:
    if h.get('tidakSah') is None and (h['hilang'] or not h['cincinTerhitung']):
        print(f"  - {h['rute']} {h['label'][:40]!r} [{h['peran']} {h['w']}x{h['h']}] outline={h['outline']} sisi hilang={h['hilang']}")
