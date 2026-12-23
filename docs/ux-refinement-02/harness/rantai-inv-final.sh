#!/bin/bash
# Mengulang investigasi artefak tekan pada KODE AKHIR (sesudah perubahan terakhir pada Sentuh: delayPressIn selalu diisi).
# Dijalankan setelah rantai-ux02.sh selesai. Akun B (390x844), backend dev nyata. Tidak ada klik yang berhasil, jadi data tidak berubah.
cd "C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/ux02" || exit 1
export MSYS_NO_PATHCONV=1
export NODE_PATH="C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/pw/node_modules"
LOG=shot/rantai-inv-final.log
catat() { echo "[$(date +%H:%M:%S)] $*" | tee -a "$LOG"; }
node balik-b.js >> "$LOG" 2>&1

catat "== investigasi pada kode akhir =="
for M in mouse sentuh; do
  rm -rf shot/inv-akhir-$M
  node jatah.js 130 >> "$LOG" 2>&1
  MODE=$M AKUN=b KELUAR=shot/inv-akhir-$M node investigasi.js > shot/inv-akhir-$M.log 2>&1; catat "investigasi $M keluar=$?"
  python analisis-diff.py shot/inv-akhir-$M investigasi-$M-b-390x844.json > shot/inv-akhir-$M-analisis.txt 2>&1; catat "analisis $M keluar=$?"
done
rm -rf shot/inv-akhir-papan
node jatah.js 130 >> "$LOG" 2>&1
MODE=papan AKUN=b KELUAR=shot/inv-akhir-papan node investigasi.js > shot/inv-akhir-papan.log 2>&1; catat "investigasi papan keluar=$?"
python analisis-papan.py shot/inv-akhir-papan investigasi-papan-b-390x844.json > shot/inv-akhir-papan-analisis.txt 2>&1; catat "analisis papan keluar=$?"

catat "== kontrol tepi layar (app bar dan bilah tab) =="
for M in mouse sentuh; do
  rm -rf shot/inv-akhir-bar-$M
  node jatah.js 60 >> "$LOG" 2>&1
  BAR=1 MODE=$M AKUN=b KELUAR=shot/inv-akhir-bar-$M node investigasi.js > shot/inv-akhir-bar-$M.log 2>&1; catat "tepi $M keluar=$?"
  python analisis-diff.py shot/inv-akhir-bar-$M investigasi-$M-bar-b-390x844.json > shot/inv-akhir-bar-$M-analisis.txt 2>&1; catat "analisis tepi $M keluar=$?"
done
rm -rf shot/inv-akhir-bar-papan
node jatah.js 60 >> "$LOG" 2>&1
BAR=1 MODE=papan AKUN=b KELUAR=shot/inv-akhir-bar-papan node investigasi.js > shot/inv-akhir-bar-papan.log 2>&1; catat "tepi papan keluar=$?"
python analisis-papan.py shot/inv-akhir-bar-papan investigasi-papan-bar-b-390x844.json > shot/inv-akhir-bar-papan-analisis.txt 2>&1; catat "analisis tepi papan keluar=$?"

catat "== gerak gulir =="
rm -rf shot/gulir-akhir
node jatah.js 30 >> "$LOG" 2>&1
AKUN=b FASE=sesudah KELUAR=shot/gulir-akhir node gulir.js > shot/gulir-akhir.log 2>&1; catat "gulir keluar=$?"
node balik-b.js >> "$LOG" 2>&1
catat "== SELESAI =="
