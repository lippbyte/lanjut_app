#!/bin/bash
# Merakit bukti akhir UX Refinement 02 ke docs/ux-refinement-02 (tanpa kredensial): banding/sebelum/sesudah, folder bukti, klip mp4.
# Dijalankan dari folder ux02 sesudah rantai verifikasi selesai.
cd "C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/ux02" || exit 1
export MSYS_NO_PATHCONV=1 PYTHONIOENCODING=utf8
DOCS="d:/DATA ALIF/Project - Profesional/EDILAKSO Group/LANJUT - Project/LANJUT - App/docs/ux-refinement-02"
FFMPEG="C:/Users/ADVAN AI GEN/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe"
mkdir -p "$DOCS/rekaman"
echo "== sebelum/ sesudah/ banding/ =="
SES=shot/r5 python rakit02.py "$DOCS" || echo "rakit02 GAGAL"
echo "== bukti/ =="
python rakit-bukti.py "$DOCS" || echo "rakit-bukti GAGAL"
echo "== klip mp4 =="
for f in shot/video02/klip-*.webm; do
  [ -f "$f" ] || continue
  nama=$(basename "$f" .webm)
  "$FFMPEG" -y -loglevel error -i "$f" -c:v libx264 -pix_fmt yuv420p -crf 26 -preset medium -movflags +faststart -an "$DOCS/rekaman/$nama.mp4" && echo "mp4: $nama"
done
du -sh "$DOCS"/* | sort -h | tail -12
