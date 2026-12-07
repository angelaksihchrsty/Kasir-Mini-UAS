CREATE DATABASE IF NOT EXISTS pos_inventory
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pos_inventory;

CREATE TABLE IF NOT EXISTS users (
  id_user INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'kasir') NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id_category INT AUTO_INCREMENT PRIMARY KEY,
  nama_category VARCHAR(100) NOT NULL UNIQUE,
  deskripsi TEXT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id_product INT AUTO_INCREMENT PRIMARY KEY,
  id_category INT NULL,
  nama_product VARCHAR(100) NOT NULL,
  barcode VARCHAR(50) NULL UNIQUE,
  harga DECIMAL(12,2) NOT NULL,
  stok INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_products_category FOREIGN KEY (id_category)
    REFERENCES categories(id_category) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_product_price CHECK (harga >= 0),
  CONSTRAINT chk_product_stock CHECK (stok >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id_transaction INT AUTO_INCREMENT PRIMARY KEY,
  id_user INT NOT NULL,
  nomor_invoice VARCHAR(50) NOT NULL UNIQUE,
  tanggal DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total DECIMAL(12,2) NOT NULL,
  pembayaran DECIMAL(12,2) NOT NULL,
  kembalian DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_transactions_user FOREIGN KEY (id_user)
    REFERENCES users(id_user) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transaction_details (
  id_detail INT AUTO_INCREMENT PRIMARY KEY,
  id_transaction INT NOT NULL,
  id_product INT NOT NULL,
  jumlah INT NOT NULL,
  harga DECIMAL(12,2) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_details_transaction FOREIGN KEY (id_transaction)
    REFERENCES transactions(id_transaction) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_details_product FOREIGN KEY (id_product)
    REFERENCES products(id_product) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_detail_quantity CHECK (jumlah > 0)
) ENGINE=InnoDB;

-- Akun demo dibuat melalui scripts/createAdmin.js agar password di-hash dengan bcrypt.
INSERT IGNORE INTO categories (nama_category, deskripsi)
VALUES ('Makanan', 'Produk makanan'), ('Minuman', 'Produk minuman');
