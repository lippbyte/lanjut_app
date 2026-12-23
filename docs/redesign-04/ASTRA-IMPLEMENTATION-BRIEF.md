# Brief Astra High 04B

Baca [inventaris](INVENTARIS.md), [keselamatan Git](GIT-ISOLATION-PLAN.md), [Jelajah 01](../jelajah-01/LAPORAN.md) dan source aktual. Ini persiapan teknis. Jangan menganggap angka atau status konten pada laporan lama sebagai data server terkini.

| Layar | Tujuan dan keadaan | Aksi, dependensi dan risiko |
|---|---|---|
| Jelajah | Menemukan bidang dan kartu yang disetujui. Memuat, kosong, kebijakan dan galat memiliki tampilan masing-masing. | Buka bidang, rincian kartu, refleksi atau profil. `JelajahV2`, `JelajahUI`, `useDiscover`, data akun dan flag. Jangan tampilkan draf sebagai konten disetujui. |
| Gambaran bidang | Memahami kegiatan, keterampilan dan tiga jalur. Parameter tak dikenal menampilkan belum tersedia. | Buka jalur dan kembali. `BidangV2`, `GridResponsifV2`, registry bidang. Pertahankan penanda draf dan sumber. |
| Rincian jalur | Menjelajahi pilihan dan sumber dalam konteks bidang. | Berpindah tab, membuka sumber dan rencana. `TabJalurBidang`, `PanelSeksiBidang`, `BarisSumberBidang`. Jaga deep link dan validasi ID. |
| Rencana bidang | Menghubungkan pilihan ke tujuan dan langkah, dengan deteksi tujuan serupa. Memuat dan galat berasal dari data akun. | Pilih tujuan atau buat, pilih langkah, simpan, buka Arah Saya atau Langkah Saya. Jaga deduplikasi, payload dan state parsial. |
| Refleksi dan profil | Mencatat ketertarikan serta melihat rangkuman dan riwayat. Ada validasi, loading, kosong dan galat. | Simpan, hapus atau perbarui. Jaga privasi, izin dan konfirmasi yang ada. |

Gunakan aset resmi di `components/v2/aset.ts` sesuai konteks dan theme token. Mulai dari bukti yang tersedia, gunakan satu titik fokus, uji mobile, desktop, terang, gelap dan target sentuh. Jangan ubah kontrak data, status persetujuan, flag atau empat file yang dilindungi sampai scope 04B secara eksplisit mengizinkannya. Periksa dampak integrasi ke Tulis Tujuan dan Arah Saya. Native dan OAuth asli belum diverifikasi.

VIS03-02 masih terbuka setelah kapsul dihapus atas arahan PO. Minta keputusan visual yang mempertahankan keterbacaan sebagai pekerjaan tersendiri, tanpa mengasumsikan penerimaan 03B.
