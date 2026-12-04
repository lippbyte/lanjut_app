// Validator skema metadata konten (LANJUT_092), read-only.
//
// Memeriksa kelengkapan field dan kosakata nilai untuk setiap entri berkas
// `server/data-konten/*.json`, sesuai docs/skema-metadata-konten.md. Modul ini
// TIDAK membuka basis data, TIDAK menulis berkas, dan TIDAK menetapkan
// `terverifikasi`. Ia hanya memeriksa kelengkapan dan kosakata; kebenaran
// sumber tetap dinilai manusia.
//
// Pemakaian (dari folder LANJUT_App/server):
//   npm run periksa-skema-konten

const fs = require('fs');
const path = require('path');

const STATUS = ['draf', 'belum_diverifikasi', 'terverifikasi', 'kedaluwarsa'];
const CAKUPAN = ['nasional', 'provinsi', 'kota'];
const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

function tanggalValid(nilai) {
  if (typeof nilai !== 'string' || !POLA_TANGGAL.test(nilai)) return false;
  const d = new Date(`${nilai}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(nilai);
}

function urlValid(nilai) {
  if (typeof nilai !== 'string') return false;
  try {
    return new URL(nilai).protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Periksa satu entri. Mengembalikan daftar galat (kosong = lolos).
 * `hariIni` (opsional, "YYYY-MM-DD") dipakai untuk menandai entri yang
 * `berlaku_sampai`-nya sudah lewat sebagai galat kedaluwarsa.
 */
function periksaEntri(entri, hariIni) {
  const galat = [];
  if (!entri || typeof entri !== 'object') return ['entri bukan objek'];

  if (typeof entri.id !== 'string' || !entri.id.trim()) galat.push('id wajib diisi');

  // Sumber: salah satu dari url_sumber atau sumber harus ada.
  if (!('url_sumber' in entri) && !('sumber' in entri)) {
    galat.push('url_sumber atau sumber wajib ada');
  }
  const url = 'url_sumber' in entri ? entri.url_sumber : entri.sumber;

  // Status.
  if (!STATUS.includes(entri.status)) {
    galat.push(`status "${entri.status}" tidak dikenal (pilihan: ${STATUS.join(', ')})`);
  }

  // Tanggal cek manusia.
  if (!('diperiksa_pada' in entri)) {
    galat.push('diperiksa_pada wajib ada (null hanya untuk status draf)');
  } else if (entri.diperiksa_pada === null) {
    if (entri.status !== 'draf') galat.push('diperiksa_pada null hanya boleh untuk status draf');
  } else if (!tanggalValid(entri.diperiksa_pada)) {
    galat.push(`diperiksa_pada "${entri.diperiksa_pada}" bukan tanggal YYYY-MM-DD yang valid`);
  }

  // Periode berlaku: kunci wajib ada, nilai boleh null.
  for (const kunci of ['berlaku_dari', 'berlaku_sampai']) {
    if (!(kunci in entri)) {
      galat.push(`${kunci} wajib ada (isi null bila tidak diketahui)`);
    } else if (entri[kunci] !== null && !tanggalValid(entri[kunci])) {
      galat.push(`${kunci} "${entri[kunci]}" bukan tanggal YYYY-MM-DD yang valid`);
    }
  }
  if (tanggalValid(entri.berlaku_dari) && tanggalValid(entri.berlaku_sampai) && entri.berlaku_dari > entri.berlaku_sampai) {
    galat.push('berlaku_dari melewati berlaku_sampai');
  }

  // Cakupan.
  if (!CAKUPAN.includes(entri.cakupan)) {
    galat.push(`cakupan "${entri.cakupan}" tidak dikenal (pilihan: ${CAKUPAN.join(', ')})`);
  }

  // Lisensi: wajib ada, berupa teks tidak kosong.
  if (!('lisensi' in entri)) {
    galat.push('lisensi wajib ada (isi tidak_berlaku bila tidak relevan)');
  } else if (typeof entri.lisensi !== 'string' || !entri.lisensi.trim()) {
    galat.push('lisensi harus teks tidak kosong');
  }

  // Aturan sumber untuk status terverifikasi.
  if (entri.status === 'terverifikasi') {
    if (!urlValid(url)) galat.push('status terverifikasi wajib punya url_sumber https yang valid');
    if (entri.diperiksa_pada === null || entri.diperiksa_pada === undefined) {
      galat.push('status terverifikasi wajib punya diperiksa_pada');
    }
  }

  // Kedaluwarsa berdasarkan tanggal (opsional).
  if (hariIni && tanggalValid(hariIni) && tanggalValid(entri.berlaku_sampai) && entri.berlaku_sampai < hariIni) {
    if (entri.status === 'terverifikasi') {
      galat.push(`berlaku_sampai ${entri.berlaku_sampai} sudah lewat; status seharusnya kedaluwarsa`);
    }
  }

  return galat;
}

/** Ambil daftar entri dari isi berkas: array langsung, atau properti `data`. */
function ambilEntri(isi) {
  if (Array.isArray(isi)) return isi;
  if (isi && Array.isArray(isi.data)) return isi.data;
  return null;
}

/**
 * Periksa seluruh berkas di folder (default: server/data-konten). Tidak menulis
 * apa pun. Mengembalikan laporan per berkas.
 */
function periksaFolder(folder, hariIni) {
  const dasar = folder || path.join(__dirname, '..', '..', '..', 'data-konten');
  const berkas = fs.readdirSync(dasar).filter((n) => n.endsWith('.json')).sort();
  return berkas.map((nama) => {
    const isi = JSON.parse(fs.readFileSync(path.join(dasar, nama), 'utf8'));
    const entri = ambilEntri(isi);
    if (!entri) return { berkas: nama, lewati: true, galat: [] };
    const galat = [];
    entri.forEach((e, i) => {
      for (const pesan of periksaEntri(e, hariIni)) {
        galat.push({ id: e && e.id !== undefined ? e.id : `#${i}`, pesan });
      }
    });
    return { berkas: nama, jumlah: entri.length, galat };
  });
}

module.exports = { STATUS, CAKUPAN, periksaEntri, periksaFolder, ambilEntri };

// CLI: hanya membaca dan mencetak laporan. Keluar dengan kode 1 bila ada galat.
if (require.main === module) {
  const laporan = periksaFolder(null, new Date().toISOString().slice(0, 10));
  let total = 0;
  for (const b of laporan) {
    if (b.lewati) {
      console.log(`- ${b.berkas}: dilewati (tidak ada daftar entri)`);
      continue;
    }
    console.log(`- ${b.berkas}: ${b.jumlah} entri, ${b.galat.length} galat`);
    for (const g of b.galat) console.log(`    [${g.id}] ${g.pesan}`);
    total += b.galat.length;
  }
  console.log(total ? `\nSelesai: ${total} galat. Tidak ada berkas yang diubah.` : '\nSemua entri lolos skema.');
  process.exitCode = total ? 1 : 0;
}
