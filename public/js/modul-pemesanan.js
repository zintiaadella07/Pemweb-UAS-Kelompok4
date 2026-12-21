'use strict';
document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const modal = $('modal-konfirmasi');
  const detail = $('modal-detail');
  let formHapus = null;

  // 1. Custom modal
  const tutup = () => {
    formHapus = null;
    [modal, detail].forEach((m) => m.classList.remove('show'));
  };
  $('modal-batal').addEventListener('click', tutup);
  $('detail-tutup').addEventListener('click', tutup);
  $('modal-ya').addEventListener('click', () => { if (formHapus) formHapus.submit(); });
  [modal, detail].forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) tutup(); }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tutup(); });

  // 2. Event delegation + 4. live search
  const tbody = $('tbody-pemesanan');
  if (tbody) {
    tbody.addEventListener('click', (e) => {
      const tombol = e.target.closest('[data-action]');
      if (!tombol) return;
      const tr = tombol.closest('tr');
      if (tombol.dataset.action === 'hapus') {
        formHapus = tombol.closest('form');
        $('modal-pesan').textContent = `Hapus pemesanan milik ${tr.dataset.nama}?`;
        modal.classList.add('show');
      } else {
        $('detail-judul').textContent = 'Pratinjau Pemesanan';
        const isi = $('detail-isi');
        isi.textContent = '';
        ['Pelanggan', 'Paket', 'Tanggal acara', 'Jumlah', 'Total', 'Status'].forEach((label, i) => {
          const p = document.createElement('p');
          p.textContent = `${label}: ${tr.cells[i + 1].textContent.trim()}`;
          isi.appendChild(p);
        });
        detail.classList.add('show');
      }
    });

    const cari = $('cari-pemesanan');
    const status = $('filter-status');
    const rows = [...tbody.querySelectorAll('tr[data-nama]')];
    const saring = () => {
      const kata = cari.value.trim().toLowerCase();
      let tampil = 0;
      rows.forEach((tr) => {
        const cocok = tr.dataset.nama.toLowerCase().includes(kata) &&
                    (!status.value || tr.dataset.status === status.value);
        tr.classList.toggle('hidden', !cocok);
        if (cocok) tr.cells[0].textContent = ++tampil;
      });
      $('jumlah-tampil').textContent = `Menampilkan ${tampil} dari ${rows.length} pemesanan`;
    };
    cari.addEventListener('input', saring);
    status.addEventListener('change', saring);
    saring();
  }

  // 3. Validasi regex
  const paket = $('id_paket');
  if (!paket) return;
  const form = paket.form;
  form.noValidate = true;
  const TANGGAL = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  const aturan = {
    id_pelanggan: [/^\d+$/, 'Pelanggan wajib dipilih.'],
    id_paket: [/^\d+$/, 'Paket wajib dipilih.'],
    tanggal_acara: [TANGGAL, 'Tanggal acara wajib diisi.'],
    jumlah_paket: [/^[1-9]\d{0,3}$/, 'Jumlah harus angka bulat 1 sampai 9999.'],
    metode_pembayaran: [/^(transfer|tunai|e-wallet)?$/, 'Metode tidak valid.'],
  };
  const cek = (input) => {
    const [pola, pesan] = aturan[input.name];
    let galat = pola.test(input.value) ? '' : pesan;
    if (!galat && input.name === 'tanggal_acara' && input.min && input.value < input.min) {
      galat = 'Tanggal acara tidak boleh sebelum hari ini.';
    }
    if (input.name === 'metode_pembayaran' && !input.value && $('status_pembayaran').value === 'lunas') {
      galat = 'Metode wajib diisi jika status lunas.';
    }
    let kotak = input.parentElement.querySelector('.error-msg');
    if (!kotak) {
      kotak = document.createElement('small');
      kotak.className = 'error-msg';
      input.parentElement.appendChild(kotak);
    }
    kotak.textContent = galat;
    input.classList.toggle('is-invalid', Boolean(galat));
    input.classList.toggle('is-valid', !galat);
    return !galat;
  };

  // 4. Live preview estimasi total
  const hitung = () => {
    const harga = Number(paket.options[paket.selectedIndex].dataset.harga || 0);
    const n = Number($('jumlah_paket').value);
    $('estimasi').textContent = harga && n > 0 ? `Rp ${(harga * n).toLocaleString('id-ID')}` : '-';
  };

  form.addEventListener('input', (e) => {
    if (aturan[e.target.name]) cek(e.target);
    if (e.target.name === 'status_pembayaran') cek($('metode_pembayaran'));
    hitung();
  });
  form.addEventListener('submit', (e) => {
    const hasil = Object.keys(aturan).map((nama) => cek($(nama)));
    if (hasil.includes(false)) e.preventDefault();
  });
  hitung();
});