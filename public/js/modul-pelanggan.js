// public/js/modul-pelanggan.js
// UAS Milestone 1 - Frontend modul Pelanggan (Vanilla JS ES6+ & DOM). Tanpa Fetch / REST API.
// Dipakai di: views/pelanggan/index.ejs, tambah.ejs, edit.ejs
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const buatEl = (tag, teks, kelas) => {
    const el = document.createElement(tag);
    if (teks !== undefined) el.textContent = teks; // textContent = anti-XSS
    if (kelas) el.className = kelas;
    return el;
  };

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
   * HALAMAN DAFTAR PELANGGAN (index.ejs)
   * ===================================================================== */
  // Notifikasi hasil aksi server (?pesan=...) -> toast (juga saat tabel kosong)
  const flash = $('flash-data');
  if (flash && flash.dataset.pesan) {
    const pesan = flash.dataset.pesan;
    toast(pesan, /tidak/i.test(pesan) ? 'error' : 'success');
    const url = new URL(location.href);
    url.searchParams.delete('pesan'); // supaya tidak muncul lagi saat refresh
    history.replaceState(null, '', url);
  }

  const tbody = $('tbody-pelanggan');
  if (tbody) {
    /* ---------------------------------------------------------------
     * 2. EVENT DELEGATION: satu listener di <tbody>,
     *    tombol Hapus / Detail ditangkap dengan closest().
     * --------------------------------------------------------------- */
    const isiDetail = (tr) => {
      const isi = $('detail-isi');
      isi.textContent = '';
      $('detail-judul').textContent = 'Detail Pelanggan';

      const dl = buatEl('dl', undefined, 'detail-list');
      const tambah = (label, nilai) => {
        dl.appendChild(buatEl('dt', label));
        dl.appendChild(buatEl('dd', nilai || '-'));
      };
      tambah('Nama', tr.dataset.nama);
      tambah('Nomor HP', tr.dataset.hp);
      tambah('Email', tr.dataset.email);
      tambah('Alamat', tr.dataset.alamat);
      isi.appendChild(dl);
    };

    tbody.addEventListener('click', (event) => {
      const tombol = event.target.closest('[data-action]');
      if (!tombol || !tbody.contains(tombol)) return;
      const tr = tombol.closest('tr');
      if (!tr) return;

      switch (tombol.dataset.action) {
        case 'hapus': {
          event.preventDefault(); // cegah submit langsung, tampilkan modal dulu
          const form = tombol.closest('form');
          bukaKonfirmasi(
            `Hapus pelanggan "${tr.dataset.nama}"? Tindakan ini tidak dapat dibatalkan.`,
            () => form.submit() // POST biasa ke /pelanggan/:id/hapus (tanpa Fetch)
          );
          break;
        }
        case 'detail':
          isiDetail(tr);
          bukaOverlay(modalDetail);
          break;
      }
    });

    /* ---------------------------------------------------------------
     * 4. LIVE SEARCH + PENGHITUNG DATA (tanpa reload halaman)
     * --------------------------------------------------------------- */
    const inputCari = $('cari-pelanggan');
    const formCari = $('form-cari');
    const counter = $('jumlah-tampil');
    const barisKosong = $('baris-kosong');
    const rows = [...tbody.querySelectorAll('tr[data-nama]')];

    const terapkanFilter = () => {
      const kata = inputCari.value.trim().toLowerCase();
      let tampil = 0;

      rows.forEach((tr) => {
        const gabungan = [
          tr.dataset.nama,
          tr.dataset.hp,
          tr.dataset.email,
          tr.dataset.alamat,
        ].join(' ').toLowerCase();
        const cocok = gabungan.includes(kata);
        tr.classList.toggle('hidden', !cocok);
        if (cocok) {
          tampil += 1;
          tr.querySelector('.col-no').textContent = tampil; // nomor urut ulang
        }
      });

      counter.textContent = `Menampilkan ${tampil} dari ${rows.length} data pelanggan`;
      barisKosong.classList.toggle('hidden', tampil !== 0);
    };

    inputCari.addEventListener('input', terapkanFilter);
    formCari.addEventListener('submit', (e) => {
      e.preventDefault(); // pencarian dilakukan di sisi klien
      terapkanFilter();
    });
    terapkanFilter();
  }

  /* =====================================================================
   * HALAMAN FORM TAMBAH / EDIT (tambah.ejs, edit.ejs)
   * ===================================================================== */
  const form = $('form-pelanggan');
  if (form) {
    /* ---------------------------------------------------------------
     * 3. VALIDASI REAL-TIME BERBASIS REGEX (event input & submit)
     * --------------------------------------------------------------- */
    const ATURAN = {
      nama: {
        wajib: true,
        re: /^\p{L}[\p{L}\s.,'-]{1,99}$/u,
        pesan: 'Nama 2-100 karakter, hanya huruf, spasi, dan tanda . , \' -',
      },
      no_hp: {
        wajib: true,
        re: /^(?:\+62|62|0)8[1-9]\d{6,10}$/,
        pesan: 'Nomor HP tidak valid. Contoh: 081234567890 atau +6281234567890.',
      },
      email: {
        wajib: false,
        re: /^(?=.{1,100}$)[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
        pesan: 'Format email tidak valid. Contoh: nama@email.com',
      },
      alamat: {
        wajib: false,
        re: /^[^<>]{0,500}$/,
        pesan: 'Alamat maksimal 500 karakter dan tidak boleh memuat < atau >.',
      },
    };

    const setStatus = (input, valid, pesan) => {
      input.classList.toggle('is-valid', valid === true);
      input.classList.toggle('is-invalid', valid === false);
      const grup = input.closest('.form-group');
      const err = grup && grup.querySelector('.error-msg');
      if (err) err.textContent = valid === false ? pesan : ''; // textContent = anti-XSS
    };

    const validasiField = (input) => {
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

    const semuaField = [...form.querySelectorAll('[name]')].filter((el) => ATURAN[el.name]);

    // validasi saat mengetik / mengubah isian
    form.addEventListener('input', (e) => {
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
     * 4. LIVE PREVIEW kartu pelanggan sebelum submit + hitung karakter
     * --------------------------------------------------------------- */
    const pasangan = [
      ['nama', 'pv-nama'],
      ['no_hp', 'pv-hp'],
      ['email', 'pv-email'],
      ['alamat', 'pv-alamat'],
    ];
    const hitungAlamat = $('hitung-alamat');

    const updatePreview = () => {
      pasangan.forEach(([name, idPreview]) => {
        const input = form.elements[name];
        const target = $(idPreview);
        if (input && target) target.textContent = input.value.trim() || '-';
      });
      const alamat = form.elements.alamat;
      if (alamat && hitungAlamat) {
        hitungAlamat.textContent = `${alamat.value.length}/500`;
        hitungAlamat.classList.toggle('over', alamat.value.length > 500);
      }
    };

    form.addEventListener('input', updatePreview);
    updatePreview();
  }
});