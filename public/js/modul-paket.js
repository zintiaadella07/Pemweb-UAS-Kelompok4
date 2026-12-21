'use strict';
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('modal-konfirmasi');
  let formHapus = null;

  // 1. Custom modal
  const tutup = () => {
    formHapus = null;
    modal.classList.remove('show');
  };
  document.getElementById('modal-batal').addEventListener('click', tutup);
  document.getElementById('modal-ya').addEventListener('click', () => { if (formHapus) formHapus.submit(); });
  modal.addEventListener('click', (e) => { if (e.target === modal) tutup(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tutup(); });

  // 2. Event delegation + 4. live search
  const tbody = document.querySelector('tbody');
  if (tbody) {
    tbody.addEventListener('click', (e) => {
      const tombol = e.target.closest('[data-action="hapus"]');
      if (!tombol) return;
      formHapus = tombol.closest('form');
      const nama = tombol.closest('tr').cells[2].textContent.trim();
      document.getElementById('modal-pesan').textContent = `Hapus paket "${nama}"?`;
      modal.classList.add('show');
    });

    const cari = document.createElement('input');
    cari.type = 'search';
    cari.placeholder = 'Cari nama paket';
    const jumlah = document.createElement('p');
    tbody.closest('table').before(cari, jumlah);
    const rows = [...tbody.rows];
    const saring = () => {
      const kata = cari.value.trim().toLowerCase();
      let tampil = 0;
      rows.forEach((tr) => {
        const cocok = tr.cells[2].textContent.toLowerCase().includes(kata);
        tr.classList.toggle('hidden', !cocok);
        if (cocok) tr.cells[0].textContent = ++tampil;
      });
      jumlah.textContent = `Menampilkan ${tampil} dari ${rows.length} paket`;
    };
    cari.addEventListener('input', saring);
    saring();
  }

  // 3. Validasi regex (halaman tambah dan edit)
  const namaPaket = document.querySelector('[name="nama_paket"]');
  if (!namaPaket) return;
  const form = namaPaket.form;
  form.noValidate = true;
  const aturan = {
    nama_paket: [/^\s*\S.{0,99}$/, 'Nama paket wajib diisi, maksimal 100 karakter.'],
    deskripsi: [/^[^<>]*$/, 'Deskripsi tidak boleh memuat < atau >.'],
    harga: [/^[1-9]\d{0,7}(\.00)?$/, 'Harga harus angka lebih dari 0.'],
    kapasitas: [/^[1-9]\d{0,4}$/, 'Kapasitas harus angka bulat minimal 1.'],
  };
  const cek = (input) => {
    const [pola, pesan] = aturan[input.name];
    const valid = pola.test(input.value);
    let kotak = input.nextElementSibling;
    if (!kotak || !kotak.classList.contains('error-msg')) {
      kotak = document.createElement('small');
      kotak.className = 'error-msg';
      input.after(kotak);
    }
    kotak.textContent = valid ? '' : pesan;
    input.classList.toggle('is-invalid', !valid);
    input.classList.toggle('is-valid', valid);
    return valid;
  };
  form.addEventListener('input', (e) => { if (aturan[e.target.name]) cek(e.target); });
  form.addEventListener('submit', (e) => {
    const hasil = Object.keys(aturan).map((n) => cek(form.elements[n]));
    if (hasil.includes(false)) e.preventDefault();
  });
});