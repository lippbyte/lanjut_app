// Pembantu transaksi berseri per akun (LANJUT Task 052).
// Mengunci baris pengguna (`FOR UPDATE`) agar pengecekan keunikan + penulisan berlangsung atomik
// tanpa mengubah skema tabel. Berada di `src/db/` bersama `koneksi.js` agar tidak menduplikasi
// kerangka begin/commit/rollback antar-repositori.

const pool = require('./koneksi');

/** Menjalankan `kerja(koneksi)` di bawah kunci transaksi per `penggunaId`. */
async function denganKunciPengguna(penggunaId, kerja) {
  const koneksi = await pool.getConnection();
  try {
    await koneksi.beginTransaction();
    await koneksi.execute('SELECT id FROM pengguna WHERE id = ? FOR UPDATE', [penggunaId]);
    const hasil = await kerja(koneksi);
    if (hasil === 'duplikat' || hasil === 'tidak_ada' || hasil === 'bukan_terkini' || hasil === false) {
      await koneksi.rollback();
      return hasil;
    }
    await koneksi.commit();
    return hasil;
  } catch (galat) {
    await koneksi.rollback();
    throw galat;
  } finally {
    koneksi.release();
  }
}

module.exports = { denganKunciPengguna };
