#!/bin/bash
# Menyalin hasil uji, tangkapan teks 130 persen, dan klip video ke docs/ux-refinement-01 (tanpa kredensial).
cd "C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/ux01"
DOCS="d:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App/docs/ux-refinement-01"
FFMPEG="C:/Users/ADVAN AI GEN/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe"
mkdir -p "$DOCS/bukti/uji" "$DOCS/rekaman"
for f in shot/uji/hasil-*.json; do [ -f "$f" ] && cp "$f" "$DOCS/bukti/uji/$(basename "$f")"; done
PYTHONIOENCODING=utf8 python - <<'EOF'
import glob, os
from PIL import Image
dest = "d:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App/docs/ux-refinement-01/bukti/uji"
n = 0
for f in sorted(glob.glob('shot/uji/font130-*.png')):
    Image.open(f).convert('RGB').save(os.path.join(dest, os.path.basename(f).replace('.png', '.jpg')), 'JPEG', quality=80, optimize=True); n += 1
print('jpeg font130:', n)
EOF
for f in shot/video/klip-*.webm; do
  [ -f "$f" ] || continue
  nama=$(basename "$f" .webm)
  "$FFMPEG" -y -loglevel error -i "$f" -c:v libx264 -pix_fmt yuv420p -crf 26 -preset medium -movflags +faststart -an "$DOCS/rekaman/$nama.mp4" && echo "mp4: $nama"
done
ls -la "$DOCS/rekaman" "$DOCS/bukti/uji" | awk '{print $5, $NF}' | head -60
