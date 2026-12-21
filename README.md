# Aplikasi Pemesanan Paket Katering

UAS Pemrograman Web - Milestone 1: Modernisasi Frontend Interaktif (ES6+ & DOM).
Pengembangan dari proyek UTS: Express, EJS (SSR), MySQL, arsitektur MVC.

Repositori: https://github.com/zintiaadella07/pemweb-uas-kelompok-04

## 1. Identitas Proyek & Tim

- **Judul aplikasi:** Aplikasi Pemesanan Paket Katering
- **Kelompok:** 4
- **Mata kuliah:** Pemrograman Web, Semester Ganjil 2026/2027

| No | Nama Lengkap | NIM |
|---|---|---|
| 1 | Zintia Adella | 42530036 |
| 2 | Refi Wula Dari | 42530021 |
| 3 | Maria Stefania Missa | 42530037 |
| 4 | Adelia Surya Putri | 42530038 |

## 2. Pembagian Modul Frontend Anggota

| Anggota | Modul | Berkas JS | Fitur Interaktivitas DOM / Regex |
|---|---|---|---|
| Maria Stefania Missa | Menu | `public/js/modul-menu.js` | Custom modal hapus & detail (`classList`; tutup via Batal, klik luar, Escape), toast, event delegation `<tbody>` dengan `closest()`, validasi Regex real-time (`input` & `submit`, pesan galat via `textContent`), live search + filter kategori + penghitung data, live preview harga/gambar/jumlah karakter |
| Refi Wula Dari | Pemesanan | `public/js/modul-pemesanan.js` | Custom modal, event delegation dengan `closest()`, validasi Regex real-time (`input` & `submit`, `textContent`), live search, pratinjau pesanan |
| Adelia Surya Putri | Paket | `public/js/modul-paket.js` | Custom modal, event delegation dengan `closest()`, validasi Regex real-time (`input` & `submit`, `textContent`), live search |
| Zintia Adella | Pelanggan | `public/js/modul-pelanggan.js` | Custom modal hapus & detail (`classList`; tutup via Batal, klik luar, Escape), toast, event delegation `<tbody>` dengan `closest()`, validasi Regex real-time pada form tambah/edit (`input` & `submit`, pesan galat via `textContent`), live search (nama, HP, email, alamat) + penghitung data tampil, live preview kartu pelanggan + penghitung karakter alamat |

Berkas bersama: `public/css/ui-kit.css` (gaya modal, toast, validasi) dan `views/partials/ui-modal.ejs` (markup modal & toast).

## 3. Panduan Instalasi Lokal

1. Clone repositori, lalu masuk ke foldernya.
2. Pasang dependensi: `npm install`
3. Salin `.env.example` menjadi `.env`, lalu isi `DB_USER` dan `DB_PASSWORD` sesuai MySQL lokal.
4. Impor database: `mysql -u root -p < database.sql` (tanpa `-p` jika root tidak memakai password).
5. Jalankan: `npm run dev` (atau `npm start`), lalu buka http://localhost:3000

## Struktur proyek

- `config/` koneksi MySQL (connection pool)
- `controllers/` logika tiap modul
- `models/` query SQL (prepared statement)
- `routes/` pemetaan URL
- `views/` tampilan EJS (`partials/` untuk header, navbar, footer, modal)
- `public/` CSS, JavaScript sisi klien (`public/js/`), dan gambar
- `docs/` ERD
- `database.sql` skema tabel dan data sampel

## Alur kerja Git

- Cabang: `main` (stabil), `development` (integrasi), dan `feature/frontend-[modul]-[nama-anggota]` per anggota.
- Semua perubahan masuk ke `development` lewat Pull Request, tidak langsung ke `main`.
- Pesan commit memakai Conventional Commits, contoh: `feat(menu): add custom delete modal`.
- Jangan commit `.env` dan `node_modules/`.