// public/js/modul-menu.js
// UAS Milestone 1 - Frontend (Vanilla JS ES6+ & DOM). Tanpa Fetch / REST API.
// Dipakai di: views/menu/index.ejs, tambah.ejs, edit.ejs
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const buatEl = (tag, teks, kelas) => {
    const el = document.createElement(tag);
    if (teks !== undefined) el.textContent = teks; // textContent = anti-XSS
    if (kelas) el.className = kelas;
    return el;
  };
  const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');
  const URL_AMAN = /^(https?:\/\/|\/uploads\/menu\/)/i; // cegah javascript: URL

  /* =====================================================================
   * 1. CUSTOM MODAL + TOAST (pengganti alert() & confirm())
   *    Memakai classList add/remove/toggle. Tutup: tombol Batal,
   *    klik area luar, dan tombol Escape.
   * ===================================================================== */
  const modalKonfirmasi = $('modal-konfirmasi');
  const modalDetail = $('modal-detail');
  const toastBox = $('toast-container');
  let onConfirm = null;

  const bukaOverlay = (el) => {
    el.classList.add('show');
    el.setAttribute('aria-hidden', 'false');
  };
  const tutupOverlay = (el) => {
    el.classList.remove('show');
    el.setAttribute('aria-hidden', 'true');
  };

  const bukaKonfirmasi = (pesan, callback) => {
    $('modal-pesan').textContent = pesan;
    onConfirm = callback;
    bukaOverlay(modalKonfirmasi);
    $('modal-batal').focus();
  };

  if (modalKonfirmasi) {
    $('modal-ya').addEventListener('click', () => {
      const cb = onConfirm;
      onConfirm = null;
      tutupOverlay(modalKonfirmasi);
      if (typeof cb === 'function') cb();
    });
    $('modal-batal').addEventListener('click', () => {
      onConfirm = null;
      tutupOverlay(modalKonfirmasi);
    });
  }
  if (modalDetail) {
    $('detail-tutup').addEventListener('click', () => tutupOverlay(modalDetail));
  }

  // klik area gelap di luar kotak modal
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        onConfirm = null;
        tutupOverlay(overlay);
      }
    });
  });
  // tombol Escape
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    onConfirm = null;
    document.querySelectorAll('.modal-overlay.show').forEach(tutupOverlay);
  });

  const toast = (pesan, tipe = 'success') => {
    if (!toastBox) return;
    const el = buatEl('div', pesan, `toast ${tipe}`);
    toastBox.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, 3500);
  };

  /* =====================================================================
   * HALAMAN DAFTAR MENU (index.ejs)
   * ===================================================================== */
  // Notifikasi hasil aksi server (?status=...) -> toast (juga saat tabel kosong)
  const flash = $('flash-data');
  if (flash && flash.dataset.pesan) {
    const status = new URLSearchParams(location.search).get('status');
    toast(flash.dataset.pesan, status === 'dipakai' ? 'error' : 'success');
    const url = new URL(location.href);
    url.searchParams.delete('status'); // supaya tidak muncul lagi saat refresh
    history.replaceState(null, '', url);
  }

  const tbody = $('tbody-menu');
  if (tbody) {
    /* ---------------------------------------------------------------
     * 2. EVENT DELEGATION: satu listener di <tbody>,
     *    tombol Hapus / Detail / Pratinjau ditangkap dgn closest().
     * --------------------------------------------------------------- */
    const isiDetail = (tr, hanyaGambar) => {
      const isi = $('detail-isi');
      isi.textContent = '';
      const src = tr.dataset.gambar;

      if (src && URL_AMAN.test(src)) {
        const img = buatEl('img', undefined, 'detail-img');
        img.src = src;
        img.alt = tr.dataset.nama;
        isi.appendChild(img);
      }
      $('detail-judul').textContent = hanyaGambar ? tr.dataset.nama : 'Detail Menu';
      if (hanyaGambar) return;

      const dl = buatEl('dl', undefined, 'detail-list');
      const tambah = (label, nilai) => {
        dl.appendChild(buatEl('dt', label));
        dl.appendChild(buatEl('dd', nilai));
      };
      tambah('Nama', tr.dataset.nama);
      tambah('Kategori', tr.dataset.kategori);
      tambah('Harga', rupiah(tr.dataset.harga));
      tambah('Stok', Number(tr.dataset.stok) === 0 ? 'Habis' : tr.dataset.stok);
      tambah('Deskripsi', tr.dataset.deskripsi || '-');
      isi.appendChild(dl);
    };

    tbody.addEventListener('click', (event) => {
      const tombol = event.target.closest('[data-action]');
      if (!tombol || !tbody.contains(tombol)) return;
      const tr = tombol.closest('tr');
      if (!tr) return;

      switch (tombol.dataset.action) {
        case 'hapus': {
          const form = tombol.closest('form');
          bukaKonfirmasi(
            `Hapus menu "${tr.dataset.nama}"? Tindakan ini tidak dapat dibatalkan.`,
            () => form.submit() // POST biasa ke /menu/hapus/:id (tanpa Fetch)
          );
          break;
        }
        case 'detail':
          isiDetail(tr, false);
          bukaOverlay(modalDetail);
          break;
        case 'pratinjau':
          isiDetail(tr, true);
          bukaOverlay(modalDetail);
          break;
      }
    });

    /* ---------------------------------------------------------------
     * 4. LIVE SEARCH + FILTER KATEGORI + PENGHITUNG (tanpa reload)
     * --------------------------------------------------------------- */
    const inputCari = $('cari-menu');
    const selectKategori = $('filter-kategori');
    const formFilter = $('form-filter');
    const counter = $('jumlah-tampil');
    const barisKosong = $('baris-kosong');
    const rows = [...tbody.querySelectorAll('tr[data-nama]')];

    const terapkanFilter = () => {
      const kata = inputCari.value.trim().toLowerCase();
      const kategori = selectKategori.value;
      let tampil = 0;

      rows.forEach((tr) => {
        const cocok =
          tr.dataset.nama.toLowerCase().includes(kata) &&
          (!kategori || tr.dataset.kategori === kategori);
        tr.classList.toggle('hidden', !cocok);
        if (cocok) {
          tampil += 1;
          tr.querySelector('.col-no').textContent = tampil; // nomor urut ulang
        }
      });

      counter.textContent = `Menampilkan ${tampil} dari ${rows.length} menu`;
      barisKosong.classList.toggle('hidden', tampil !== 0);
    };

    inputCari.addEventListener('input', terapkanFilter);
    selectKategori.addEventListener('change', terapkanFilter);
    formFilter.addEventListener('submit', (e) => {
      e.preventDefault(); // filter dilakukan di sisi klien
      terapkanFilter();
    });
    terapkanFilter();
  }

  /* =====================================================================
   * HALAMAN FORM TAMBAH / EDIT (tambah.ejs, edit.ejs)
   * ===================================================================== */
  const form = $('form-menu');
  if (form) {
    /* ---------------------------------------------------------------
     * 3. VALIDASI REAL-TIME BERBASIS REGEX (event input & submit)
     * --------------------------------------------------------------- */
    const BATAS_GAMBAR = 2 * 1024 * 1024; // 2 MB (sama dengan middleware upload)
    const ATURAN = {
      nama_menu: {
        wajib: true,
        re: /^[\p{L}\p{N}][\p{L}\p{N}\s.,'&()\/-]{0,99}$/u,
        pesan: 'Nama menu wajib diisi, 1-100 karakter (huruf, angka, dan tanda baca umum).',
      },
      kategori: {
        wajib: true,
        re: /^(Makanan|Minuman)$/,
        pesan: 'Pilih kategori Makanan atau Minuman.',
      },
      harga: {
        wajib: true,
        re: /^[1-9]\d{0,7}$/,
        pesan: 'Harga harus berupa angka bulat lebih dari 0.',
      },
      stok: {
        wajib: true,
        re: /^(0|[1-9]\d{0,5})$/,
        pesan: 'Stok harus berupa bilangan bulat 0 atau lebih.',
      },
      deskripsi: {
        wajib: false,
        re: /^[^<>]{0,500}$/,
        pesan: 'Deskripsi maksimal 500 karakter dan tidak boleh memuat < atau >.',
      },
    };

    const setStatus = (input, valid, pesan) => {
      input.classList.toggle('is-valid', valid === true);
      input.classList.toggle('is-invalid', valid === false);
      const err = input.closest('p').querySelector('.error-msg');
      if (err) err.textContent = valid === false ? pesan : ''; // textContent = anti-XSS
    };

    const validasiFile = (input) => {
      const file = input.files[0];
      if (!file) {
        setStatus(input, null, ''); // gambar opsional
        return true;
      }
      if (!/\.(jpe?g|png)$/i.test(file.name)) {
        setStatus(input, false, 'Gambar harus berformat JPG atau PNG.');
        return false;
      }
      if (file.size > BATAS_GAMBAR) {
        setStatus(input, false, 'Ukuran gambar maksimal 2 MB.');
        return false;
      }
      setStatus(input, true, '');
      return true;
    };

    const validasiField = (input) => {
      if (input.type === 'file') return validasiFile(input);
      const aturan = ATURAN[input.name];
      if (!aturan) return true;

      const nilai = input.value.trim();
      if (nilai === '' && !aturan.wajib) {
        setStatus(input, null, '');
        return true;
      }
      if (nilai === '') {
        setStatus(input, false, `${input.dataset.label || 'Kolom ini'} wajib diisi.`);
        return false;
      }
      const ok = aturan.re.test(nilai);
      setStatus(input, ok, aturan.pesan);
      return ok;
    };

    const semuaField = [...form.querySelectorAll('[name]')];

    // validasi saat mengetik / mengubah isian
    form.addEventListener('input', (e) => {
      if (e.target.matches('[name]')) validasiField(e.target);
    });
    form.addEventListener('change', (e) => {
      if (e.target.matches('[name]')) validasiField(e.target);
    });

    // validasi saat tombol simpan ditekan
    form.addEventListener('submit', (event) => {
      const hasil = semuaField.map(validasiField); // map dulu agar semua field ditandai
      const pertamaSalah = semuaField.find((_, i) => !hasil[i]);
      if (pertamaSalah) {
        event.preventDefault();
        pertamaSalah.focus();
        toast('Periksa kembali isian formulir.', 'error');
        return;
      }
      const tombol = form.querySelector('button[type="submit"]');
      if (tombol) tombol.disabled = true; // cegah klik ganda
    });

    /* ---------------------------------------------------------------
     * 4. LIVE PREVIEW sebelum submit
     * --------------------------------------------------------------- */
    // a. Format rupiah langsung saat mengetik harga
    const inputHarga = $('harga');
    const previewHarga = $('preview-harga');
    const updateHarga = () => {
      const v = inputHarga.value.trim();
      previewHarga.textContent = /^[1-9]\d{0,7}$/.test(v) ? `= ${rupiah(v)}` : '';
    };
    inputHarga.addEventListener('input', updateHarga);
    updateHarga();

    // b. Penghitung karakter deskripsi
    const inputDeskripsi = $('deskripsi');
    const hitung = $('hitung-deskripsi');
    const updateHitung = () => {
      hitung.textContent = `${inputDeskripsi.value.length}/500`;
      hitung.classList.toggle('over', inputDeskripsi.value.length > 500);
    };
    inputDeskripsi.addEventListener('input', updateHitung);
    updateHitung();

    // c. Pratinjau gambar yang baru dipilih
    const inputGambar = $('gambar');
    const previewGambar = $('preview-gambar');
    let urlSementara = null;
    inputGambar.addEventListener('change', () => {
      if (urlSementara) {
        URL.revokeObjectURL(urlSementara);
        urlSementara = null;
      }
      const file = inputGambar.files[0];
      if (file && /\.(jpe?g|png)$/i.test(file.name) && file.size <= BATAS_GAMBAR) {
        urlSementara = URL.createObjectURL(file);
        previewGambar.src = urlSementara;
        previewGambar.classList.remove('hidden');
      } else {
        previewGambar.removeAttribute('src');
        previewGambar.classList.add('hidden');
      }
    });
  }
});
