#!/bin/bash
# Rantai verifikasi akhir UX Refinement 02 (kode final, backend dev nyata). Berurutan, dengan penunggu kuota API antar tahap
# (batas 300 permintaan per 15 menit per IP). Jangan menjalankan pekerjaan peramban lain selama rantai berjalan.
cd "C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/ux02" || exit 1
export MSYS_NO_PATHCONV=1
export NODE_PATH="C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/pw/node_modules"
LOG=shot/rantai-ux02.log
catat() { echo "[$(date +%H:%M:%S)] $*" | tee -a "$LOG"; }
mkdir -p shot/uji shot/jalan2

catat "== 1. perjalanan nyata penuh (akun sintetis baru) =="
[ -f akun-ux02.json ] && mv akun-ux02.json akun-ux02-lama.json
[ -f sesi-ux02.json ] && mv sesi-ux02.json sesi-ux02-lama.json
rm -rf shot/jalan2 && mkdir -p shot/jalan2
node jatah.js 175 >> "$LOG" 2>&1
KELUAR=shot/jalan2 node jalan-ux02.js > shot/jalan2/jalan-log.txt 2>&1; catat "jalan keluar=$?"
[ -f hasil-jalan-ux02.json ] && mv hasil-jalan-ux02.json shot/jalan2/
node db-baca.js akun-ux02.json > shot/jalan2/db-baca.txt 2>&1; catat "db-baca keluar=$?"

catat "== 2. matriks tangkapan (indikator dev Expo disembunyikan oleh ui.js) =="
rm -rf shot/r5 && mkdir -p shot/r5
node jatah.js 265 >> "$LOG" 2>&1
KELUAR=shot/r5 node tangkap2.js > shot/r5-matriks.log 2>&1; catat "matriks keluar=$?"

catat "== 3. transisi pindah tab (normal, lalu Kurangi gerakan) =="
rm -rf shot/transisi-sesudah shot/transisi-sesudah-kurangi
node jatah.js 45 >> "$LOG" 2>&1
KELUAR=shot/transisi-sesudah node transisi.js > shot/transisi-normal-log.txt 2>&1; catat "transisi normal keluar=$?"
node jatah.js 45 >> "$LOG" 2>&1
KURANGI=1 KELUAR=shot/transisi-sesudah-kurangi node transisi.js > shot/transisi-kurangi-log.txt 2>&1; catat "transisi kurangi keluar=$?"

catat "== 4. uji perilaku pada kode final =="
node jatah.js 75 >> "$LOG" 2>&1
MODUL=gerak KELUAR=shot/uji node uji.js > shot/uji/gerak-log.txt 2>&1; catat "gerak keluar=$?"
node balik-b.js >> "$LOG" 2>&1
node jatah.js 55 >> "$LOG" 2>&1
MODUL=papan KELUAR=shot/uji node uji.js > shot/uji/papan-log.txt 2>&1; catat "papan keluar=$?"
node jatah.js 55 >> "$LOG" 2>&1
MODUL=sentuh KELUAR=shot/uji node uji.js > shot/uji/sentuh-log.txt 2>&1; catat "sentuh keluar=$?"
node jatah.js 85 >> "$LOG" 2>&1
MODUL=kinerja KELUAR=shot/uji node uji.js > shot/uji/kinerja-log.txt 2>&1; catat "kinerja keluar=$?"
node balik-b.js >> "$LOG" 2>&1
node jatah.js 45 >> "$LOG" 2>&1
KELUAR=shot/uji node latensi.js > shot/uji/latensi-log.txt 2>&1; catat "latensi keluar=$?"

catat "== 5. rekaman interaksi =="
export PLAYWRIGHT_BROWSERS_PATH="C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/ux01/pwb"
rm -rf shot/video02 && mkdir -p shot/video02
for K in arah tekan papan tab langkah jalur; do
  node jatah.js 40 >> "$LOG" 2>&1
  KLIP=$K KELUAR=shot/video02 node rekam02.js > shot/video02/log-$K.txt 2>&1; catat "klip $K keluar=$?"
done
node balik-b.js >> "$LOG" 2>&1
catat "== SELESAI =="
