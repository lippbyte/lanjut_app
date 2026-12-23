"""Memeriksa bahwa setiap jalur berkas yang ditulis dalam tanda kutip balik di dokumen UX-02 benar-benar ada.
  python cek-rujukan.py <akar-repo>
Jalur diuji relatif terhadap docs/ux-refinement-02/ dan terhadap akar repositori; pola dengan * atau <...> diuji dengan glob longgar."""
import sys, os, re, glob

akar = sys.argv[1]
dok = os.path.join(akar, 'docs', 'ux-refinement-02')
berkas = [os.path.join(dok, f) for f in ('02-IMPLEMENTATION-REPORT.md', 'SEAMLESS-COMPANION-STANDARD.md', 'UAT-FEEDBACK-TRACEABILITY.md', 'BEFORE-AFTER.md') if os.path.exists(os.path.join(dok, f))]
berkas += glob.glob(os.path.join(dok, 'harness', 'README.md')) + glob.glob(os.path.join(dok, 'bukti', '**', '*.md'), recursive=True)
ekstensi = ('.md', '.js', '.ts', '.tsx', '.py', '.sh', '.json', '.png', '.jpg', '.mp4', '.webm', '.txt', '.log', '.webp')
awal = ('bukti/', 'banding/', 'sebelum/', 'sesudah/', 'rekaman/', 'harness/', 'components/', 'lib/', 'hooks/', 'theme/', 'server/', 'scripts/', 'assets/', 'docs/', 'app/', 'wordmark/')
hilang = {}
for f in berkas:
    tek = open(f, encoding='utf-8').read()
    for m in re.finditer(r'`([^`\n]+)`', tek):
        t = m.group(1).strip()
        # buang akhiran seperti ":123" atau " (..." dan ambil token pertama yang tampak seperti jalur
        t = re.split(r'\s', t)[0].rstrip(',.;:')
        if not t.endswith(ekstensi) or '/' not in t and not t.endswith(ekstensi): continue
        if not (t.startswith(awal) or '/' not in t): continue
        if '/' not in t: continue
        kandidat = [os.path.join(dok, t), os.path.join(akar, t)]
        if any(c in t for c in '*<>'):
            pola = re.sub(r'<[^>]+>', '*', t)
            ok = any(glob.glob(p) for p in [os.path.join(dok, pola), os.path.join(akar, pola)])
        else:
            ok = any(os.path.exists(c) for c in kandidat)
        if not ok: hilang.setdefault(os.path.relpath(f, akar), set()).add(t)
# gambar/tautan markdown ![](...) dan [](...)
for f in berkas:
    tek = open(f, encoding='utf-8').read()
    for m in re.finditer(r'\]\(([^)\s]+)\)', tek):
        t = m.group(1)
        if t.startswith(('http', '#', 'mailto')): continue
        p = os.path.normpath(os.path.join(os.path.dirname(f), t))
        if not os.path.exists(p): hilang.setdefault(os.path.relpath(f, akar), set()).add('(tautan) ' + t)
n = sum(len(v) for v in hilang.values())
print(f'rujukan hilang: {n}')
for f, v in hilang.items():
    print(' ', f)
    for t in sorted(v): print('     -', t)
