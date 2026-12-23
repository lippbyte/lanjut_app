# UX Refinement 01: sebelum dan sesudah

Perbandingan layar nyata dari aplikasi yang berjalan di `http://localhost:8081` dengan backend dev nyata (bukan mockup, bukan data tiruan). Setiap gambar di `banding/` memuat SEBELUM di kiri dan SESUDAH di kanan, pada akun sintetis dengan keadaan data yang sama.

Cara membaca:

- Folder `banding/`: pasangan sebelum-sesudah. `390x844` adalah ukuran acuan; `360x640` ukuran terkecil; `430x932`, `768x1024`, `1280x800` untuk lebar lain bila tangkapan SEBELUM-nya sah.
- Folder `sesudah/`: seluruh matriks SESUDAH, 10 halaman x 5 viewport x terang dan gelap (100 gambar).
- Folder `sebelum/`: tangkapan SEBELUM yang sah.
- Folder `bukti/`: bukti artefak "kotak statis" dan hasil ukur (JSON).
- Folder `rekaman/`: klip interaksi pendek.

## Catatan kejujuran tentang bukti SEBELUM

Tangkapan SEBELUM untuk mode gelap, 768x1024, dan 1280x800 **tidak sah** dan tidak dipakai. API dev membatasi 300 permintaan per 15 menit per IP; pengambilan matriks SEBELUM yang cepat melampauinya, sehingga banyak halaman menampilkan keadaan galat ("Belum bisa memuat data") yang sebenarnya bukan tampilan produk. Kode SEBELUM sudah berubah di pohon kerja (perubahan lokal sebelumnya belum di-commit, jadi tidak bisa dipulihkan dari git), sehingga tangkapan itu tidak bisa diulang. Yang sah: mode terang 360x640, 390x844, 430x932 untuk semua halaman (kecuali Jalur Saya dan Jejak Waktu di 430x932), dan Akun di semua ukuran. Tangkapan SESUDAH diambil dengan mekanisme yang sadar batas laju, dan tidak ada satu pun yang menampilkan keadaan galat (diperiksa otomatis dan dengan mata). Mode gelap dan lebar tablet/desktop karena itu hanya punya sisi SESUDAH.

Perbedaan keadaan data: akun sintetis SEBELUM dan SESUDAH dikembalikan ke keadaan yang sama (satu tujuan "Bekerja di dapur", 1 dari 2 langkah selesai) kecuali dicatat lain.

## Arah Saya

![Arah Saya dengan tujuan, sebelum dan sesudah](banding/arah-saya-data__390x844__light.jpg)

- **Satu titik fokus.** Kartu tujuan dan kartu "Langkah berikutnya" yang terpisah (dua permukaan, sekitar 240 pt) menjadi satu panel dengan dua wilayah sentuh: tujuan di atas, langkah berikutnya di bawah garis tipis, dan tombol panah bulat sebagai ajakan. Tindakan utama naik dari y sekitar 710 (setengahnya tertutup bilah tab) ke y sekitar 465, di atas lipatan.
- **Hero lebih ringkas.** Kelinci 156 menjadi 136 pt; langit dari sekitar 298 ke 281 pt di lebar 390.
- **Kurang kotak.** Kartu "Masih eksplorasi" menjadi satu kalimat dan dua tautan teks. Tiga ubin pintasan persegi menjadi satu daftar berkelompok dengan baris berikon.
- **Tanpa tujuan:** satu-satunya permukaan penuh warna adalah "Langkah berikutnya".

![Arah Saya tanpa tujuan](banding/arah-saya-segar__390x844__light.jpg)

Desktop (1280x800, hanya SESUDAH): dua kolom tidak setara 3:2 (fokus di kiri, arah dan pintasan di kanan), tidak lagi tumpukan satu kolom yang dilebarkan.

![Arah Saya desktop](sesudah/arah-saya-data__1280x800__light.jpg)

## Jelajah dan Detail Bidang

![Jelajah](banding/jelajah__390x844__light.jpg)

- Kartu bidang di seluler menjadi satu sampul: judul, ringkasan, ilustrasi, dan tiga jalur setara dalam satu baris dengan tombol panah bulat. Tinggi sekitar 348 pt menjadi sekitar 230 pt (sekitar 34 persen lebih rendah).
- Label "Bidang" dan teks tombol "Lihat bidang ini" tidak lagi tampil; kartunya sendiri adalah kontrolnya dan ajakannya tetap dibacakan pembaca layar.
- Versi desktop tetap kartu lebar.

![Detail Bidang](banding/bidang-kuliner__390x844__light.jpg)

- Tiga jalur (Melanjutkan, Bekerja, Wirausaha) menjadi satu permukaan berkelompok dengan garis tipis, bukan tiga kartu terpisah. Ketiganya tetap memakai satu komponen dan satu gaya (kesetaraan jalur dijaga tes). Bagian "Tentang bidang ini" terlihat tanpa menggulir.

![Pilih jalur Bekerja](sesudah/bidang-jalur-bekerja__390x844__light.jpg)

- "Lihat detail" membuka dengan gerak (tinggi dan panah berputar), bukan melompat.

## Langkah Saya

![Langkah Saya](banding/langkah-saya__390x844__light.jpg)

- Tanpa kartu pembungkus kelompok. Daftar terbuka dengan garis tipis.
- "Tunda" dan "Hapus" tidak lagi muncul di setiap langkah; keduanya di balik tombol "⋯" yang membuka dengan gerak. Konfirmasi hapus tetap ada.
- Kotak centang hidup: isi mengisi dan tanda muncul 200 ms, disusul percikan kecil sekali (tidak dipasang bila "Kurangi gerakan" menyala).
- Progres terbuka (judul, batang, satu kalimat). Saat semua langkah selesai, bagian itu menjadi panel hijau dengan kelinci berpiala yang masuk sekali.

Keadaan semua selesai (SESUDAH, setelah langkah kedua diselesaikan):

![Semua langkah selesai](sesudah/langkah-saya__390x844__dark.jpg)

## Jejak Waktu

![Jejak Waktu](banding/jejak-waktu__390x844__light.jpg)

- Peristiwa tampil sebagai garis waktu (titik, penghubung, tanggal, kalimat), bukan kotak berbingkai berisi baris bergaris.
- Keadaan kosong jujur ("Belum ada target waktu") tetap tampil, tetapi sebagai baris terbuka (ilustrasi di kiri, kalimat di kanan) sehingga riwayat tidak terdorong ke bawah layar. Tombolnya sekunder; teksnya tidak berubah.
- Di gambar SEBELUM terlihat bingkai tebal di sekitar "Perkembangan terbaru" setelah diklik. Itu cincin fokus yang menempel (akar masalah, lihat di bawah). Di SESUDAH tidak ada.
- Ini bukan log audit; yang tampil adalah lima peristiwa terbaru dari data saat ini (tidak berubah).

## Jalur Saya

![Jalur Saya](banding/jalur-saya__390x844__light.jpg)

- Kartu tujuan: enam tombol teks yang menumpuk di tiga baris tidak rata menjadi tiga kontrol (Ubah, Langkah, Pilih jalur ini bila perlu) dan satu tombol "⋯" untuk Fokus, Selesai, dan Hentikan. Konfirmasi tetap muncul di kartu yang sama.
- Ubin tiga jalur di bagian atas belum diubah (lihat "Pekerjaan tersisa" di laporan).

## Halaman yang hanya mendapat umpan sentuh baru

Tulis Tujuan, Akun dan Privasi, serta layar masuk dan onboarding memakai kontrol berbasis `Sentuh`, jadi umpan tekan, hover, dan fokus barunya ikut, tetapi komposisinya belum diubah.

![Tulis Tujuan](banding/tulis-tujuan__390x844__light.jpg)
![Akun](banding/akun__390x844__light.jpg)

## Akar masalah "kotak statis" (bukti)

Satu kontrol yang sama, empat keadaan: diam, hover, ditekan, dan sesudah penekanan dibatalkan (pointer digeser keluar sebelum dilepas). Di SEBELUM, kontrol meninggalkan bingkai garis 2 pt yang menempel setelah penekanan dibatalkan. Di SESUDAH, tidak ada bingkai tersisa, dan tekan menampilkan skala kecil dengan lapisan yang mengikuti sudut kontrol.

SEBELUM (kartu langkah berikutnya, seluler):

| diam | hover | tekan | sesudah batal |
|---|---|---|---|
| ![](bukti/sebelum-artefak-seluler-kartu-langkah-utama-1-diam.png) | ![](bukti/sebelum-artefak-seluler-kartu-langkah-utama-2-hover.png) | ![](bukti/sebelum-artefak-seluler-kartu-langkah-utama-3-tekan.png) | ![](bukti/sebelum-artefak-seluler-kartu-langkah-utama-4-sesudah-batal.png) |

SESUDAH:

| diam | hover | tekan | sesudah batal | papan ketik (Tab) |
|---|---|---|---|---|
| ![](bukti/artefak-seluler-kartu-langkah-utama-1-diam.png) | ![](bukti/artefak-seluler-kartu-langkah-utama-2-hover.png) | ![](bukti/artefak-seluler-kartu-langkah-utama-3-tekan.png) | ![](bukti/artefak-seluler-kartu-langkah-utama-4-sesudah-batal.png) | ![](bukti/artefak-seluler-kartu-langkah-utama-5-papan-ketik.png) |

Nilai terhitung (gaya CSS) untuk keadaan-keadaan itu, sebelum dan sesudah, ada di `bukti/sebelum-artefak-*.json` (kode lama) dan `bukti/artefak-*.json` (kode sekarang).

### Persegi yang tersisa pada kontrol tanpa sudut: baris "Keluar" di Akun (seluler)

Perbaikan pertama (cincin fokus hanya dari papan ketik, lapisan keadaan, transisi) belum cukup. Memeriksa ulang artefak sesudahnya menemukan penyebab kedua pada baris yang tidak punya sudut: gaya layarnya masih menukar latar menjadi `permukaanLembut` saat ditekan atau di-hover, sehingga persegi biru muda bersudut tajam muncul di bawah lapisan yang membulat, dan baris selebar layar ikut menciut. Tiga keadaan baris yang sama, tekan tanpa melepas:

| Keadaan kode | latar saat ditekan | skala | cincin sesudah batal | gambar (tekan) |
|---|---|---|---|---|
| Kode lama | `rgb(228, 243, 247)` persegi (r = 0) | tanpa skala; transisi `all 0s` | **`solid 2px` menempel** | ![](bukti/sebelum-artefak-seluler-baris-daftar-akun-3-tekan.png) |
| Sesudah perbaikan pertama | `rgb(228, 243, 247)` persegi tetap muncul | 0,975 (baris menciut) | tidak ada | ![](bukti/perbaikan-pertama-artefak-seluler-baris-daftar-akun-3-tekan.png) |
| Sekarang | `rgba(0, 0, 0, 0)`, tidak berganti | 1 | tidak ada | ![](bukti/artefak-seluler-baris-keluar-3-tekan.png) |

Sekarang, lima keadaan baris "Keluar":

| diam | hover | tekan | sesudah batal | papan ketik (Tab) |
|---|---|---|---|---|
| ![](bukti/artefak-seluler-baris-keluar-1-diam.png) | ![](bukti/artefak-seluler-baris-keluar-2-hover.png) | ![](bukti/artefak-seluler-baris-keluar-3-tekan.png) | ![](bukti/artefak-seluler-baris-keluar-4-sesudah-batal.png) | ![](bukti/artefak-seluler-baris-keluar-5-papan-ketik.png) |

Desktop (1280 x 800), baris yang sama:

| diam | hover | tekan | sesudah batal | papan ketik (Tab) |
|---|---|---|---|---|
| ![](bukti/artefak-desktop-baris-keluar-1-diam.png) | ![](bukti/artefak-desktop-baris-keluar-2-hover.png) | ![](bukti/artefak-desktop-baris-keluar-3-tekan.png) | ![](bukti/artefak-desktop-baris-keluar-4-sesudah-batal.png) | ![](bukti/artefak-desktop-baris-keluar-5-papan-ketik.png) |

Perbaikannya bukan menambal satu baris: `Sentuh` sekarang mempertahankan latar diam pada setiap kontrol tanpa sudut dan memperlakukannya sebagai baris (tanpa skala). Audit browser menekan semua kontrol tanpa sudut di halaman inti (hasil di `bukti/uji/hasil-persegi-*.json`, ringkasan di laporan bagian 10).

## Rekaman interaksi (sesudah)

Gambar diam tidak bisa menunjukkan gerak. Empat klip pendek (390 x 844, akun sintetis, backend nyata; titik berwarna menandai penunjuk) ada di `rekaman/`. Tidak ada rekaman SEBELUM: kode lama tidak dapat dipulihkan, jadi perbandingan gerak lama hanya lewat nilai terhitung di `bukti/sebelum-artefak-*.json` (transisi `all 0s`, cincin fokus yang menempel).

| Klip | Yang terlihat |
|---|---|
| [`rekaman/klip-tekan.mp4`](rekaman/klip-tekan.mp4) | Tekan-tahan lalu geser keluar pada panel fokus dan baris pintasan: lapisan lembut memudar masuk dan keluar, tidak ada bingkai yang menempel. Lalu Tab memunculkan cincin fokus (hanya dari papan ketik). |
| [`rekaman/klip-tab.mp4`](rekaman/klip-tab.mp4) | Berpindah antar kelima tab: ikon mengecil sedikit saat ditekan, pil tab aktif tetap membulat. |
| [`rekaman/klip-jelajah.mp4`](rekaman/klip-jelajah.mp4) | Jelajah, sampul bidang Kuliner, tiga jalur setara dalam satu permukaan, "Lihat detail" membuka dan menutup dengan gerak. |
| [`rekaman/klip-langkah.mp4`](rekaman/klip-langkah.mp4) | Langkah Saya: "⋯" membuka dan menutup, centang langkah dengan percikan dan progres, lalu panel selesai dengan kelinci berpiala. |
