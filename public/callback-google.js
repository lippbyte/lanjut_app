// Ambil respons sebelum Expo Router menyusun riwayat, termasuk saat halaman
// callback yang sudah terbuka menerima fragmen baru melalui popstate.
(() => {
  const tangkap = () => {
    if (!/^\/masuk-google\/?$/.test(location.pathname)) return;
    const sumber = location.hash || location.search;
    if (!sumber) return;
    history.replaceState(history.state, '', location.pathname);

    // Hanya tiga medan alur ID token, sekali baca tanpa storage.
    const param = new URLSearchParams(sumber.slice(1));
    window.ambilHasilGoogleSekali?.();
    let hasil = {
      id_token: param.get('id_token'),
      state: param.get('state'),
      error: param.get('error'),
    };
    const hapus = () => {
      hasil = null;
      delete window.ambilHasilGoogleSekali;
      window.removeEventListener('pagehide', hapus);
      clearTimeout(batas);
    };
    const batas = setTimeout(hapus, 60000);
    window.addEventListener('pagehide', hapus);
    window.ambilHasilGoogleSekali = () => {
      const data = hasil;
      hapus();
      return data;
    };
  };
  tangkap();
  window.addEventListener('popstate', tangkap, true);
})();
