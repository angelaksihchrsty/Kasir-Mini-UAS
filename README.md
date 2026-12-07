# POS Inventaris Toko

Starter project aplikasi inventaris dan kasir berbasis Node.js, Express, dan MySQL dengan pola MVC.

## Persiapan
- Node.js versi LTS
- XAMPP (MySQL aktif)
- SQLyog (opsional, untuk menjalankan SQL)

## Instalasi
1. Ekstrak folder proyek.
2. Buka folder `pos-inventory` di VS Code.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`, lalu sesuaikan konfigurasi MySQL.
5. Jalankan isi `database/pos_inventory.sql` melalui SQLyog.
6. Buat akun admin:
   `node scripts/createAdmin.js admin admin123 "Administrator"`
7. Buat akun kasir:
   `node scripts/createCashier.js kasir kasir123 "Kasir Toko"`
8. Jalankan server:
   `npm start`
9. Buka `http://localhost:3000`.

## Akun awal
- Admin: `admin` / `admin123`
- Kasir: `kasir` / `kasir123`

Ganti password demo setelah penggunaan awal.

## Endpoint utama
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/products`
- `POST /api/products` (Admin)
- `PUT /api/products/:id` (Admin)
- `DELETE /api/products/:id` (Admin)
- `GET /api/categories`
- `POST /api/categories` (Admin)
- `GET /api/transactions`
- `POST /api/transactions` (Kasir)
- `GET /api/transactions/:id/receipt`

## Catatan
- Tabel transaksi menggunakan InnoDB agar checkout dapat memakai COMMIT/ROLLBACK.
- Password disimpan dalam bentuk bcrypt hash.
- Session store memakai tabel `sessions` yang dibuat otomatis oleh MySQL session store.
- Starter UI ini masih sederhana. Form edit kategori/produk, pengaturan stok terpisah, filter laporan, dan cetak struk lengkap dapat dikembangkan berikutnya.
- Untuk produksi, aktifkan HTTPS, gunakan secret session yang kuat, atur cookie `secure: true`, tambahkan CSRF protection, rate limiting, dan validasi input yang lebih lengkap.
