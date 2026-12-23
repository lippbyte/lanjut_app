#!/bin/bash
# Rantai verifikasi UX-01, bagian 7 (kode final): audit kontrol tanpa sudut per akun dan viewport, uji sentuh, empat klip video.
export MSYS_NO_PATHCONV=1
export NODE_PATH="C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/pw/node_modules"
export PLAYWRIGHT_BROWSERS_PATH="C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/ux01/pwb"
cd "C:/Users/ADVAN AI GEN/AppData/Local/Temp/claude/s/204729979971/scratchpad/ux01"
tahap() { echo "=== $(date +%H:%M:%S) TAHAP $1"; }
tahap "balik-b-1";            node jatah.js 25 && node balik-b.js
tahap "audit-a-seluler";      node jatah.js 40 && AKUN=a VIEWPORT=390x844 BUKA=1 KELUAR=shot/uji node audit-persegi.js 2>&1 | grep -E "^/|ringkas|FATAL" | cut -c1-200
tahap "audit-b-seluler";      node jatah.js 40 && AKUN=b VIEWPORT=390x844 BUKA=1 KELUAR=shot/uji node audit-persegi.js 2>&1 | grep -E "^/|ringkas|FATAL|XX" | cut -c1-260
tahap "audit-a-desktop";      node jatah.js 40 && AKUN=a VIEWPORT=1280x800 RUTE_PILIH=/arah-saya,/discover,/akun BUKA=1 KELUAR=shot/uji node audit-persegi.js 2>&1 | grep -E "^/|ringkas|FATAL|XX" | cut -c1-260
tahap "audit-b-desktop";      node jatah.js 40 && AKUN=b VIEWPORT=1280x800 RUTE_PILIH=/arah-saya,/langkah-saya,/jejak-waktu,/jalur-tujuan BUKA=1 KELUAR=shot/uji node audit-persegi.js 2>&1 | grep -E "^/|ringkas|FATAL|XX" | cut -c1-260
tahap "uji-sentuh";           node jatah.js 30 && MODUL=sentuh KELUAR=shot/uji node uji.js 2>&1 | cut -c1-200
tahap "rekam-tekan";          node jatah.js 30 && KLIP=tekan KELUAR=shot/video node rekam.js 2>&1 | cut -c1-200
tahap "rekam-tab";            node jatah.js 30 && KLIP=tab KELUAR=shot/video node rekam.js 2>&1 | cut -c1-200
tahap "rekam-jelajah";        node jatah.js 30 && KLIP=jelajah KELUAR=shot/video node rekam.js 2>&1 | cut -c1-200
tahap "balik-b-2";            node jatah.js 25 && node balik-b.js
tahap "rekam-langkah";        node jatah.js 30 && KLIP=langkah KELUAR=shot/video node rekam.js 2>&1 | cut -c1-200
tahap "balik-b-3";            node jatah.js 25 && node balik-b.js
tahap "selesai"
