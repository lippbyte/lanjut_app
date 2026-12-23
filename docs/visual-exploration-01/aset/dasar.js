// Prototipe terisolasi. Tidak memanggil API. Setiap tombol menampilkan rute nyata yang akan dibuka di aplikasi.
(function () {
  var q = new URLSearchParams(location.search);
  var keadaan = q.get('keadaan') === 'kosong' ? 'kosong' : 'sudah';
  document.documentElement.dataset.keadaan = keadaan;
  if (q.get('panjang')) document.documentElement.classList.add('panjang');

  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var t;
  function tampil(teks) {
    toast.textContent = teks;
    toast.classList.add('on');
    clearTimeout(t);
    t = setTimeout(function () { toast.classList.remove('on'); }, 1800);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-rute]');
    if (el) tampil('Prototipe: membuka ' + el.dataset.rute);
  });
  window.tampilToast = tampil;
})();
