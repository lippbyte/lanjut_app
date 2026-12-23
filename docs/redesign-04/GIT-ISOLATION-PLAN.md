# Rencana keselamatan Git

Branch `lanjut-ui-01b-arah-saya`, HEAD `3df9966e3f217168c35c2fbd81d62589eabc6371`. Indeks kosong, diff check lulus. Sebelum penulisan dokumen 04 terdapat 53 berkas tracked berubah dan 578 path untracked. [Daftar path aktual sebelum dokumen](GIT-PATHS.txt) adalah inventaris, bukan penetapan kepemilikan pasti.

| Kelompok | Identifikasi |
|---|---|
| A | Dokumen dan bukti `docs/redesign-01/fase-1d`, `docs/redesign-02`, `docs/redesign-03`, aset ilustrasi, ArahSaya, auth, kebijakan, komponen bersama dan tes terkait. Lihat [baseline hash](../redesign-03/BASELINE-01D-02C.csv) dan [rencana sebelumnya](../redesign-03/RENCANA-CHECKPOINT.md). |
| B | Empat berkas Jelajah dilindungi. Cari pula dependensi dan hunk lain melalui diff dan daftar path. Tidak ada bukti memadai untuk mengklaim empat berkas sebagai keseluruhan pekerjaan B. |
| C | Artefak visual-exploration, perubahan bersama dan path yang asalnya tidak dapat dipastikan. Tinjau dengan PO sebelum mengatribusikan. Dokumen 04 adalah pekerjaan persiapan baru. |

Token, aset, navigasi, shell dan tes dipakai lintas kelompok. Nama file saja tidak cukup untuk memisahkan perubahan. Baseline CSV menyimpan hash, bukan isi yang dapat dipulihkan. Kepemilikan historis tiap hunk belum terbukti.

Sesudah otorisasi terpisah, buat salinan aman seluruh working tree termasuk untracked dan verifikasi hash. Tinjau `git diff -- <path>`, `git diff --no-index <baseline> <path>` bila salinan baseline benar-benar tersedia, dan `git status --short`. Pilih path dan hunk secara eksplisit dengan `git add -p -- <path>` lalu tinjau `git diff --cached`. Perintah add mengubah indeks dan perlu otorisasi commit. Worktree baru dari HEAD tidak membawa perubahan lokal dan dapat menghasilkan implementasi terhadap baseline yang salah. Stash, reset, cherry-pick atau pembersihan dapat menghilangkan konteks atau menimbulkan konflik. Tidak dijalankan.

04B dapat dikerjakan pada working tree saat ini dengan menjaga perubahan yang ada, tetapi edit langsung pada empat file memerlukan penanganan hunk dan persetujuan scope 04B. Isolasi commit belum terbukti aman secara otomatis.
